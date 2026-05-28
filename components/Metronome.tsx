
import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Minus, Plus } from 'lucide-react';

interface MetronomeProps {
  initialBpm?: number;
}

const Metronome: React.FC<MetronomeProps> = ({ initialBpm = 80 }) => {
  const [bpm, setBpm] = useState(initialBpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playClick = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const osc = audioCtxRef.current.createOscillator();
    const envelope = audioCtxRef.current.createGain();

    osc.frequency.value = beat % 4 === 0 ? 880 : 440;
    envelope.gain.value = 1;
    envelope.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.1);

    osc.connect(envelope);
    envelope.connect(audioCtxRef.current.destination);

    osc.start();
    osc.stop(audioCtxRef.current.currentTime + 0.1);
  };

  useEffect(() => {
    if (isPlaying) {
      const interval = 60000 / bpm;
      timerRef.current = window.setInterval(() => {
        setBeat((prev) => (prev + 1) % 4);
        playClick();
      }, interval);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setBeat(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, bpm]);

  return (
    <div className="bg-slate-900 text-white p-4 rounded-xl shadow-2xl border border-slate-700 w-full max-w-xs mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Metronome</h4>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all duration-75 ${
                isPlaying && beat === i ? 'bg-indigo-500 scale-125 shadow-[0_0_10px_rgba(99,102,241,0.8)]' : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="text-center mb-6">
        <span className="text-5xl font-black">{bpm}</span>
        <span className="text-sm font-bold text-slate-500 ml-2">BPM</span>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => setBpm(b => Math.max(40, b - 1))} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700"><Minus size={18} /></button>
        <input 
          type="range" min="40" max="240" value={bpm} 
          onChange={(e) => setBpm(parseInt(e.target.value))}
          className="flex-1 accent-indigo-500"
        />
        <button onClick={() => setBpm(b => Math.min(240, b + 1))} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700"><Plus size={18} /></button>
      </div>

      <button 
        onClick={() => setIsPlaying(!isPlaying)}
        className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold transition-all ${
          isPlaying ? 'bg-rose-500 hover:bg-rose-600' : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        {isPlaying ? <><Square size={20} fill="currentColor" /> STOP</> : <><Play size={20} fill="currentColor" /> START</>}
      </button>
    </div>
  );
};

export default Metronome;
