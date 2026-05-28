
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AppState, Song, VoiceType, UserRole, PracticeRecording, SongAssignment } from '../types';
import { 
  Music, 
  Mic, 
  BookOpen, 
  ArrowLeft,
  Timer,
  CheckCircle2,
  Clock,
  Square,
  Zap,
  Activity,
  Award,
  Play,
  Pause,
  Edit3,
  Sliders,
  FileMusic,
  Save,
  ChevronRight,
  Search,
  X,
  PlusCircle,
  ClipboardList,
  Target,
  Users,
  Settings2,
  Calendar
} from 'lucide-react';
import Metronome from '../components/Metronome';
import VirtualPiano from '../components/VirtualPiano';
import DOMPurify from 'dompurify';
import { getPitch, calculateCentsOff, noteToFreq, freqToNote } from '../utils/pitchDetector';
import { getOfflineAudio, getAllOfflineSongs } from '../utils/offlineStorage';

interface TrainingProps {
  state: AppState;
  onUpdateState: (newState: Partial<AppState>) => void;
  onUpdateSongs: (songs: Song[]) => void;
}

export default function Training({ state, onUpdateState, onUpdateSongs }: TrainingProps) {
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [showTools, setShowTools] = useState<'piano' | 'metronome' | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [activeVoice, setActiveVoice] = useState<VoiceType | 'FULL'>(state.currentUser?.voiceType || 'FULL');
  const [audioPrepped, setAudioPrepped] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Assignment States
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showManageAssignments, setShowManageAssignments] = useState(false);

  // Tab Management
  const [activeTab, setActiveTab] = useState<'lyrics' | 'score' | 'mixer'>('lyrics');
  const [isEditingScore, setIsEditingScore] = useState(false);
  const [notationDraft, setNotationDraft] = useState('');

  // Pitch Analysis States
  const [currentPitch, setCurrentPitch] = useState<number | null>(null);
  const [centsOff, setCentsOff] = useState<number>(0);
  const [averageAccuracy, setAverageAccuracy] = useState<number>(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Audio Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const isTrainer = state.currentUser?.role === UserRole.TRAINER || state.currentUser?.role === UserRole.ADMIN;

  const filteredSongs = useMemo(() => {
    if (!searchQuery.trim()) return state.songs;
    const query = searchQuery.toLowerCase();
    return state.songs.filter(s => 
      s.title.toLowerCase().includes(query) || 
      s.description.toLowerCase().includes(query) ||
      s.defaultKey.toLowerCase().includes(query)
    );
  }, [state.songs, searchQuery]);

  // Member's active assignments
  const memberAssignments = useMemo(() => {
    if (!state.currentUser) return [];
    return state.assignments.filter(a => 
      a.targetVoices.includes('FULL') || a.targetVoices.includes(state.currentUser!.voiceType)
    );
  }, [state.assignments, state.currentUser]);

  useEffect(() => {
    if (selectedSong) {
      setNotationDraft(selectedSong.notation || '');
    }
  }, [selectedSong]);

  const startPitchAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;
      const buffer = new Float32Array(analyser.fftSize);
      const targetFreq = noteToFreq(selectedSong?.defaultKey || 'C4');
      const analyze = () => {
        analyser.getFloatTimeDomainData(buffer);
        const pitch = getPitch(buffer, audioCtx.sampleRate);
        if (pitch) {
          setCurrentPitch(pitch);
          const cents = calculateCentsOff(pitch, targetFreq);
          setCentsOff(cents);
          const acc = Math.max(0, 100 - Math.abs(cents) / 2);
          setAverageAccuracy(prev => (prev * 9 + acc) / 10);
        } else { setCurrentPitch(null); }
        animationFrameRef.current = requestAnimationFrame(analyze);
      };
      analyze();
    } catch (err) { console.error(err); }
  };

  const stopPitchAnalysis = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(t => t.stop());
    if (audioContextRef.current) audioContextRef.current.close();
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      stopPitchAnalysis();
      handleSavePractice();
    } else {
      setIsRecording(true);
      setAverageAccuracy(0);
      startPitchAnalysis();
    }
  };

  const handleSavePractice = () => {
    if (!selectedSong || !state.currentUser) return;
    const newRecording: PracticeRecording = {
      id: Math.random().toString(36).substr(2, 9),
      userId: state.currentUser.id,
      songId: selectedSong.id,
      voiceType: (activeVoice === 'FULL' ? state.currentUser.voiceType : activeVoice) as VoiceType,
      audioBlob: null,
      submittedAt: new Date().toISOString(),
      reviewed: false,
      pitchScore: Math.round(averageAccuracy)
    };
    onUpdateState({ recordings: [...state.recordings, newRecording] });
    alert(`Recording analyzed! Your Pitch Accuracy: ${Math.round(averageAccuracy)}%`);
  };

  const loadAudioSource = async () => {
    if (selectedSong) {
      try {
        const localBlob = await getOfflineAudio(selectedSong.id, activeVoice);
        const url = localBlob ? URL.createObjectURL(localBlob) : selectedSong.voiceTracks[activeVoice];
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.load();
          setAudioPrepped(true);
        }
      } catch (err) { console.error(err); }
    }
  };

  const togglePlay = async () => {
    if (!audioRef.current) return;
    if (!audioPrepped) await loadAudioSource();
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play().catch(e => console.error(e));
    setIsPlaying(!isPlaying);
  };

  const handleSaveNotation = () => {
    if (!selectedSong) return;
    const updatedSongs = state.songs.map(s => 
      s.id === selectedSong.id ? { ...s, notation: notationDraft } : s
    );
    onUpdateSongs(updatedSongs);
    setIsEditingScore(false);
  };

  const handleCreateAssignment = (assignment: Omit<SongAssignment, 'id' | 'choirId' | 'assignedBy' | 'assignedAt'>) => {
    if (!state.currentUser) return;
    const newAssignment: SongAssignment = {
      ...assignment,
      id: Math.random().toString(36).substr(2, 9),
      choirId: state.currentUser.choirId,
      assignedBy: state.currentUser.id,
      assignedAt: new Date().toISOString()
    };
    onUpdateState({ assignments: [...state.assignments, newAssignment] });
    setShowAssignmentModal(false);
  };

  // Assign Modal Sub-Component
  const AssignmentModal = () => {
    const [songId, setSongId] = useState(state.songs[0]?.id || '');
    const [targetVoices, setTargetVoices] = useState<(VoiceType | 'FULL')[]>(['FULL']);
    const [key, setKey] = useState('C4');
    const [tempo, setTempo] = useState(80);
    const [notes, setNotes] = useState('');

    const toggleVoice = (v: VoiceType | 'FULL') => {
      setTargetVoices(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v]);
    };

    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md animate-in fade-in">
        <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] p-10 shadow-2xl border border-white/10 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto scrollbar-hide">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">New Assignment</h3>
            <button onClick={() => setShowAssignmentModal(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400"><X size={20} /></button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Select Song</label>
              <select value={songId} onChange={(e) => setSongId(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 font-bold outline-none">
                {state.songs.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Assign To</label>
              <div className="flex flex-wrap gap-2">
                {['FULL', VoiceType.SOPRANO, VoiceType.ALTO, VoiceType.TENOR, VoiceType.BASS].map(v => (
                  <button key={v} onClick={() => toggleVoice(v as any)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${targetVoices.includes(v as any) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400'}`}>
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Target Key</label>
                  <input type="text" value={key} onChange={(e) => setKey(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 font-bold text-sm" placeholder="e.g. G4" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Target Tempo</label>
                  <input type="number" value={tempo} onChange={(e) => setTempo(parseInt(e.target.value))} className="w-full bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 font-bold text-sm" />
               </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Instructions (Optional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full h-24 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 font-bold text-sm resize-none" placeholder="Master the bridge section..." />
            </div>

            <button 
              onClick={() => handleCreateAssignment({ songId, targetVoices, assignedKey: key, assignedTempo: tempo, notes })} 
              className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              <PlusCircle size={18} /> Publish Assignment
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (selectedSong) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
        <audio 
          ref={audioRef}
          onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
          onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
          onEnded={() => { setIsPlaying(false); setCurrentTime(0); }}
        />

        <div className="flex items-center justify-between">
          <button onClick={() => { setIsPlaying(false); setSelectedSong(null); stopPitchAnalysis(); }} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors font-medium">
            <ArrowLeft size={20} /> Library
          </button>
          <div className="flex gap-2">
            <button onClick={() => setShowTools(showTools === 'piano' ? null : 'piano')} className={`p-3 rounded-2xl transition-all shadow-sm flex items-center gap-2 font-bold text-xs ${showTools === 'piano' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700'}`}>
              <Zap size={18} /> <span className="hidden sm:inline">PIANO</span>
            </button>
            <button onClick={() => setShowTools(showTools === 'metronome' ? null : 'metronome')} className={`p-3 rounded-2xl transition-all shadow-sm flex items-center gap-2 font-bold text-xs ${showTools === 'metronome' ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700'}`}>
              <Timer size={18} /> <span className="hidden sm:inline">TEMPO</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
              
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mb-8 w-fit">
                <button onClick={() => setActiveTab('lyrics')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'lyrics' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Lyrics</button>
                <button onClick={() => setActiveTab('score')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'score' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Score Sheet</button>
                <button onClick={() => setActiveTab('mixer')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'mixer' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Voice Mixer</button>
              </div>

              {activeTab === 'lyrics' && (
                <div className="space-y-4 animate-in fade-in duration-300">
                  <div className="lyrics-content p-8 bg-slate-50 dark:bg-slate-800/30 rounded-3xl whitespace-pre-wrap font-serif text-xl text-slate-800 dark:text-slate-200 leading-relaxed border border-slate-100 dark:border-slate-800"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedSong.lyrics) }} />
                </div>
              )}

              {activeTab === 'score' && (
                <div className="animate-in fade-in duration-300">
                   <div className="flex justify-between items-center mb-6">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2"><FileMusic size={14} /> Musical Notation</h4>
                      {isTrainer && !isEditingScore && (
                        <button onClick={() => setIsEditingScore(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 dark:border-indigo-800">
                          <Edit3 size={14} /> Edit Score
                        </button>
                      )}
                   </div>
                   
                   {isEditingScore ? (
                     <div className="space-y-4">
                        <textarea 
                          value={notationDraft}
                          onChange={(e) => setNotationDraft(e.target.value)}
                          className="w-full h-64 p-6 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl font-mono text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none"
                          placeholder="Enter ABC notation here..."
                        />
                        <div className="flex justify-end gap-3">
                          <button onClick={() => setIsEditingScore(false)} className="px-6 py-2.5 text-[10px] font-black uppercase text-slate-400">Cancel</button>
                          <button onClick={handleSaveNotation} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                             <Save size={14} /> Update Notation
                          </button>
                        </div>
                     </div>
                   ) : (
                     <div className="p-10 bg-white border border-slate-100 dark:border-slate-800 rounded-3xl overflow-x-auto shadow-inner">
                        <div className="min-w-[400px] text-slate-900 dark:text-white font-serif italic text-lg leading-[3rem] border-l-4 border-slate-200 dark:border-slate-700 pl-8">
                           {selectedSong.notation ? (
                             selectedSong.notation.split('\n').map((line, i) => (
                               <div key={i} className="border-b border-slate-100 dark:border-slate-800 last:border-none">
                                 {line}
                               </div>
                             ))
                           ) : (
                             <p className="text-slate-300 py-10 text-center uppercase tracking-widest font-sans font-black text-xs">No notation provided for this song.</p>
                           )}
                        </div>
                     </div>
                   )}
                </div>
              )}

              {activeTab === 'mixer' && (
                <div className="animate-in fade-in duration-300">
                   <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 mb-8"><Sliders size={14} /> Section Playback Control</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['FULL', VoiceType.SOPRANO, VoiceType.ALTO, VoiceType.TENOR, VoiceType.BASS].map((voice) => (
                        <button
                          key={voice}
                          onClick={async () => {
                            setActiveVoice(voice as any);
                            setAudioPrepped(false);
                            if (isPlaying) {
                              audioRef.current?.pause();
                              setIsPlaying(false);
                            }
                          }}
                          className={`flex items-center justify-between p-6 rounded-3xl border transition-all ${
                            activeVoice === voice 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-none' 
                            : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                             <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${activeVoice === voice ? 'bg-white/20' : 'bg-slate-50 dark:bg-slate-900'}`}>
                                <Music size={18} />
                             </div>
                             <span className="font-black text-xs uppercase tracking-widest">{voice} TRACK</span>
                          </div>
                          {activeVoice === voice && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                        </button>
                      ))}
                   </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
             <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden text-center group">
                <div className="absolute top-0 right-0 p-4 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-700"><Mic size={160} /></div>
                <div className="relative z-10">
                   <h3 className="text-2xl font-black mb-2 uppercase tracking-tight">Active Session</h3>
                   <div className="w-16 h-1 bg-indigo-500 mx-auto mb-10 rounded-full" />
                   
                   <div className="flex justify-center mb-10">
                      <button onClick={togglePlay} className="w-20 h-20 bg-white text-slate-900 rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-transform active:scale-95">
                        {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} className="ml-1" fill="currentColor" />}
                      </button>
                   </div>

                   {!isRecording ? (
                     <button onClick={handleToggleRecording} className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-900/20 text-[10px] uppercase tracking-[0.2em]">
                       <Mic size={20} /> START RECORDING
                     </button>
                   ) : (
                     <div className="space-y-4">
                        <div className="flex items-center justify-center p-6 bg-white/10 rounded-2xl border border-white/20 animate-pulse">
                           <span className="font-mono text-3xl font-black">ANALYZING ●</span>
                        </div>
                        <button onClick={handleToggleRecording} className="w-full py-5 bg-rose-500 text-white rounded-3xl font-black flex items-center justify-center gap-3 hover:bg-rose-600 transition-all text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-rose-900/40">
                          <Square size={20} fill="currentColor" /> STOP & SUBMIT
                        </button>
                     </div>
                   )}
                </div>
             </div>

             {isRecording && (
                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 animate-in zoom-in-95">
                   <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-2">
                         <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl"><Activity size={16} /></div>
                         <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Accuracy</h4>
                      </div>
                      <span className="text-2xl font-black text-indigo-600">{Math.round(averageAccuracy)}%</span>
                   </div>
                   <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                      <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700 z-10" />
                      <div className={`h-full transition-all duration-75 ${Math.abs(centsOff) < 15 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: '10px', marginLeft: `${50 + (centsOff / 2)}%` }} />
                   </div>
                </div>
             )}
          </div>
        </div>
        
        {showTools && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowTools(null)}>
            <div className="w-full max-w-4xl" onClick={e => e.stopPropagation()}>
              {showTools === 'piano' ? <VirtualPiano /> : <Metronome initialBpm={selectedSong.defaultTempo} />}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800">
         <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-2">Music Library</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Master your voice with Smart Scores</p>
         </div>
         <div className="flex gap-3 w-full md:w-auto">
            <div className="flex-1 md:w-64 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search repertoire..."
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl pl-12 pr-10 py-4 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-sm transition-all"
                />
            </div>
            {isTrainer && (
              <button 
                onClick={() => setShowAssignmentModal(true)}
                className="p-4 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
              >
                <PlusCircle size={24} />
              </button>
            )}
         </div>
      </div>

      {/* Member Assignments - Priority Section */}
      {memberAssignments.length > 0 && (
        <section className="space-y-4">
           <div className="flex items-center gap-3 px-2">
              <ClipboardList size={18} className="text-indigo-600" />
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Required Tasks</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberAssignments.map(assignment => {
                const song = state.songs.find(s => s.id === assignment.songId);
                if (!song) return null;
                return (
                  <button 
                    key={assignment.id}
                    onClick={() => {
                      setSelectedSong(song);
                      setActiveVoice(state.currentUser?.voiceType || 'FULL');
                    }}
                    className="bg-indigo-600 text-white p-6 rounded-[2rem] flex items-center justify-between text-left group hover:scale-[1.02] transition-all shadow-xl shadow-indigo-100/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                        <Target size={24} />
                      </div>
                      <div>
                        <h4 className="font-black text-sm uppercase leading-tight mb-1">{song.title}</h4>
                        <div className="flex gap-3">
                           <span className="text-[8px] font-black uppercase tracking-widest opacity-70 flex items-center gap-1"><Music size={10} /> Key: {assignment.assignedKey}</span>
                           <span className="text-[8px] font-black uppercase tracking-widest opacity-70 flex items-center gap-1"><Timer size={10} /> {assignment.assignedTempo} BPM</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                  </button>
                );
              })}
           </div>
        </section>
      )}

      {/* Main Song Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredSongs.map(song => {
          const hasAssignment = state.assignments.some(a => a.songId === song.id);
          const bestScore = Math.max(0, ...state.recordings.filter(r => r.songId === song.id).map(r => r.pitchScore || 0));
          
          return (
            <div key={song.id} onClick={() => setSelectedSong(song)} className="group bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all cursor-pointer overflow-hidden flex flex-col hover:scale-[1.02]">
              <div className="p-10 flex-1">
                <div className="flex justify-between items-start mb-8">
                  <div className={`p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors`}>
                    <Music size={24} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {hasAssignment && (
                      <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100">
                        Assigned
                      </span>
                    )}
                    {bestScore > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-900">
                         <Activity size={12} />
                         <span className="text-[10px] font-black">{bestScore}% Accuracy</span>
                      </div>
                    )}
                  </div>
                </div>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-2 leading-tight tracking-tight">{song.title}</h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">{song.description}</p>
              </div>
              <div className="px-10 py-5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{song.defaultKey} • {song.defaultTempo} BPM</span>
                <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {showAssignmentModal && <AssignmentModal />}
    </div>
  );
}
