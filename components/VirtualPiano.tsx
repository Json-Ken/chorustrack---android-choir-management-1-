
import React, { useRef, useState } from 'react';
import { PIANO_KEYS } from '../constants';
import { Music, Speaker, MoveHorizontal } from 'lucide-react';

const VirtualPiano: React.FC = () => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [activeNote, setActiveNote] = useState<string | null>(null);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  };

  const playNote = (freq: number, note: string) => {
    initAudio();
    if (!audioCtxRef.current) return;

    setActiveNote(note);

    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();

    osc.type = 'triangle';
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0.3, audioCtxRef.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 1.2);

    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);

    osc.start();
    osc.stop(audioCtxRef.current.currentTime + 1.2);

    setTimeout(() => setActiveNote(null), 150);
  };

  const whiteKeys = PIANO_KEYS.filter(k => k.color === 'white');

  return (
    <div className="bg-slate-900 p-4 md:p-8 rounded-[2rem] shadow-2xl border border-slate-800 w-full max-w-4xl mx-auto overflow-hidden animate-in zoom-in-95 duration-300">
      <div className="flex justify-between items-center mb-6 px-2">
        <div className="flex items-center gap-3 text-left">
          <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Music size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-white">Pitch Guide</h4>
            <p className="text-[10px] text-slate-500 font-bold">C3 - C5 RANGE</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
            <Speaker size={14} className="text-indigo-400" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">A4=440Hz</span>
          </div>
          <div className="flex sm:hidden items-center gap-1 text-slate-500">
            <MoveHorizontal size={14} />
            <span className="text-[10px] font-bold uppercase">Scroll</span>
          </div>
        </div>
      </div>

      <div className="relative h-64 overflow-x-auto scrollbar-hide select-none bg-slate-800 p-1 rounded-2xl shadow-inner border border-slate-700">
        <div className="flex h-full min-w-[600px] sm:min-w-full relative">
          {whiteKeys.map((key) => (
            <button
              key={key.note}
              onMouseDown={() => playNote(key.freq, key.note)}
              onTouchStart={(e) => {
                e.preventDefault();
                playNote(key.freq, key.note);
              }}
              className={`piano-key flex-1 flex flex-col items-center justify-end pb-4 bg-white border border-slate-200 rounded-b-xl transition-all duration-75 relative z-0 ${
                activeNote === key.note 
                ? 'bg-indigo-100 scale-y-[0.98] translate-y-1 shadow-inner' 
                : 'active:bg-indigo-100 active:scale-y-[0.98]'
              }`}
            >
              <span className={`text-[10px] font-black transition-colors pointer-events-none ${
                activeNote === key.note ? 'text-indigo-600' : 'text-slate-300'
              }`}>
                {key.note}
              </span>
            </button>
          ))}
          
          <div className="absolute top-0 left-0 w-full h-3/5 pointer-events-none px-[2%]">
            <div className="flex w-full h-full relative">
              {PIANO_KEYS.map((key, i) => {
                if (key.color === 'white') return <div key={`spacer-${i}`} className="flex-1 invisible" />;
                
                return (
                  <button
                    key={key.note}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      playNote(key.freq, key.note);
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      playNote(key.freq, key.note);
                    }}
                    className={`piano-key absolute w-[5%] h-full bg-slate-900 border-x border-slate-950 rounded-b-lg pointer-events-auto z-10 transition-all duration-75 shadow-lg ${
                      activeNote === key.note 
                      ? 'bg-indigo-500 border-indigo-600 scale-y-95 translate-y-1' 
                      : 'active:bg-indigo-500'
                    }`}
                    style={{ 
                      left: `${(i / (PIANO_KEYS.length - 1)) * 95 + 1.2}%` 
                    }}
                  >
                    <span className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-bold pointer-events-none ${
                      activeNote === key.note ? 'text-white' : 'text-slate-600'
                    }`}>
                      {key.note.replace(/[345]/g, '')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-6">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white border border-slate-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Natural</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-slate-900" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Sharp</span>
         </div>
      </div>
    </div>
  );
};

export default VirtualPiano;
