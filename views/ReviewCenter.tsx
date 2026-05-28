
import React, { useState } from 'react';
import { AppState, PracticeRecording, VoiceType, UserRole } from '../types';
import { 
  Play, 
  Pause, 
  MessageSquare, 
  CheckCircle, 
  RotateCcw, 
  Clock, 
  Filter,
  User,
  Music,
  ChevronRight,
  Send,
  X,
  ArrowLeft
} from 'lucide-react';

interface ReviewCenterProps {
  state: AppState;
  onUpdateRecording: (recordingId: string, updates: Partial<PracticeRecording>) => void;
}

const ReviewCenter: React.FC<ReviewCenterProps> = ({ state, onUpdateRecording }) => {
  const [selectedRecordingId, setSelectedRecordingId] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'RETRY'>('PENDING');

  const selectedRecording = state.recordings.find(r => r.id === selectedRecordingId);
  const selectedUser = state.users.find(u => u.id === selectedRecording?.userId);
  const selectedSong = state.songs.find(s => s.id === selectedRecording?.songId);

  const filteredRecordings = state.recordings.filter(r => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'PENDING') return !r.reviewed || r.status === 'PENDING';
    return r.status === filterStatus;
  }).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const handleReview = (status: 'APPROVED' | 'RETRY') => {
    if (!selectedRecordingId) return;
    onUpdateRecording(selectedRecordingId, {
      reviewed: true,
      status,
      trainerComment: comment
    });
    setSelectedRecordingId(null);
    setComment('');
    alert(`Recording marked as ${status.toLowerCase()}!`);
  };

  const getStatusBadge = (status?: string, reviewed?: boolean) => {
    if (!reviewed || status === 'PENDING' || !status) {
      return <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100 uppercase"><Clock size={10} /> Pending</span>;
    }
    if (status === 'APPROVED') {
      return <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100 uppercase"><CheckCircle size={10} /> Approved</span>;
    }
    return <span className="flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-full border border-rose-100 uppercase"><RotateCcw size={10} /> Retry</span>;
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight">Inbox</h3>
          <p className="text-sm text-slate-500">Provide feedback on practice sessions.</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 w-full md:w-auto">
          {(['ALL', 'PENDING', 'APPROVED', 'RETRY'] as const).map((s) => (
            <button
              key={s}
              onClick={() => { setFilterStatus(s); setSelectedRecordingId(null); }}
              className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-[10px] font-black tracking-widest transition-all uppercase ${
                filterStatus === s 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'text-slate-400 hover:text-indigo-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* List View */}
        <div className={`lg:col-span-1 bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col max-h-[700px] ${selectedRecordingId ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submissions ({filteredRecordings.length})</span>
          </div>
          <div className="overflow-y-auto divide-y divide-slate-50 scrollbar-hide">
            {filteredRecordings.length === 0 ? (
              <div className="p-16 text-center text-slate-300">
                <Music size={40} className="mx-auto mb-4 opacity-10" />
                <p className="text-xs font-bold uppercase tracking-widest">Empty Inbox</p>
              </div>
            ) : (
              filteredRecordings.map((rec) => {
                const user = state.users.find(u => u.id === rec.userId);
                const song = state.songs.find(s => s.id === rec.songId);
                const isActive = selectedRecordingId === rec.id;
                
                return (
                  <button
                    key={rec.id}
                    onClick={() => {
                      setSelectedRecordingId(rec.id);
                      setComment(rec.trainerComment || '');
                    }}
                    className={`w-full text-left p-6 transition-all group relative border-l-4 ${
                      isActive ? 'bg-indigo-50 border-indigo-600' : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-700 font-black text-xs border border-indigo-100">
                          {user?.fullName[0]}
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-sm">{user?.fullName}</p>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{rec.voiceType}</p>
                        </div>
                      </div>
                      {getStatusBadge(rec.status, rec.reviewed)}
                    </div>
                    <p className="text-xs font-bold text-indigo-600 truncate mb-1">{song?.title}</p>
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest">
                      {new Date(rec.submittedAt).toLocaleDateString()}
                    </p>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                      <ChevronRight size={18} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Review Workspace */}
        <div className={`lg:col-span-2 space-y-6 ${selectedRecordingId ? 'block' : 'hidden lg:block'}`}>
          {selectedRecording ? (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 md:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex justify-between items-center mb-10">
                <button 
                  onClick={() => setSelectedRecordingId(null)} 
                  className="lg:hidden flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest"
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <div className="flex items-center gap-4 text-left">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center text-xl font-black">
                    {selectedUser?.fullName[0]}
                  </div>
                  <div>
                    <h4 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">{selectedUser?.fullName}</h4>
                    <p className="text-slate-500 text-xs font-bold flex items-center gap-2">
                      {selectedSong?.title} • <span className="text-indigo-600 font-black uppercase tracking-widest">{selectedRecording.voiceType}</span>
                    </p>
                  </div>
                </div>
                <button onClick={() => setSelectedRecordingId(null)} className="hidden lg:block p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-300"><X size={24} /></button>
              </div>

              {/* Player UI */}
              <div className="bg-slate-950 rounded-[2.5rem] p-8 md:p-12 text-white mb-10 relative overflow-hidden group shadow-2xl shadow-indigo-100">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5">
                   <div className={`h-full bg-indigo-500 transition-all duration-1000 ${playingId === selectedRecording.id ? 'w-full' : 'w-0'}`} />
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <button 
                    onClick={() => setPlayingId(playingId === selectedRecording.id ? null : selectedRecording.id)}
                    className="w-20 h-20 bg-white text-slate-900 rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-transform active:scale-95 flex-shrink-0"
                  >
                    {playingId === selectedRecording.id ? <Pause size={36} fill="currentColor" /> : <Play size={36} className="ml-1" fill="currentColor" />}
                  </button>
                  <div className="flex-1 w-full text-center sm:text-left">
                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                      <span>Practice Recording</span>
                      <span>0:45 / 1:20</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full w-full relative overflow-hidden">
                       <div className={`h-full bg-indigo-500 ${playingId === selectedRecording.id ? 'w-1/2 transition-all duration-1000' : 'w-0'}`} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Feedback Form */}
              <div className="space-y-8">
                <div>
                  <label className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">
                    <MessageSquare size={14} className="text-indigo-400" /> FEEDBACK & NOTES
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Provide pitch, tone or timing feedback..."
                    className="w-full h-40 p-6 bg-slate-50 border border-slate-200 rounded-[2rem] focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none font-bold text-slate-700 leading-relaxed transition-all focus:bg-white text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => handleReview('APPROVED')}
                    className="flex-1 py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black flex items-center justify-center gap-3 hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all text-xs uppercase tracking-widest"
                  >
                    <CheckCircle size={20} /> APPROVE
                  </button>
                  <button
                    onClick={() => handleReview('RETRY')}
                    className="flex-1 py-5 bg-slate-900 text-white rounded-[1.5rem] font-black flex items-center justify-center gap-3 hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all text-xs uppercase tracking-widest"
                  >
                    <RotateCcw size={20} /> REQUEST RETRY
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] border border-dashed border-slate-200 h-full min-h-[500px] flex flex-col items-center justify-center p-12 text-center opacity-40">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-8 border border-slate-100">
                <Filter size={48} />
              </div>
              <h4 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tight">Select Submission</h4>
              <p className="text-xs font-bold text-slate-500 max-w-xs mx-auto uppercase tracking-widest leading-loose">Choose a recording from the inbox to begin review.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewCenter;
