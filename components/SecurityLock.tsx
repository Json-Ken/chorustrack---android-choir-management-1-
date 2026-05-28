
import React, { useState, useEffect } from 'react';
import { Lock, Delete, ShieldAlert, Fingerprint, ShieldX, Clock } from 'lucide-react';

interface SecurityLockProps {
  correctPin: string;
  onUnlock: () => void;
  onLogout: () => void;
  onFailedAttempt?: () => void;
}

const SecurityLock: React.FC<SecurityLockProps> = ({ correctPin, onUnlock, onLogout, onFailedAttempt }) => {
  const [pin, setPin] = useState('');
  const [isError, setIsError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0);

  useEffect(() => {
    let interval: number;
    if (lockoutTimer > 0) {
      interval = window.setInterval(() => {
        setLockoutTimer(t => t - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [lockoutTimer]);

  const handleKeyPress = (num: string) => {
    if (lockoutTimer > 0) return;
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        if (newPin === correctPin) {
          onUnlock();
        } else {
          setIsError(true);
          const newAttempts = attempts + 1;
          setAttempts(newAttempts);
          onFailedAttempt?.();
          
          if (newAttempts >= 5) {
            setLockoutTimer(30); // 30 second thermal lockdown
          }

          setTimeout(() => {
            setPin('');
            setIsError(false);
          }, 600);
        }
      }
    }
  };

  const handleBackspace = () => {
    if (lockoutTimer > 0) return;
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b_0%,#020617_100%)] opacity-50" />
      
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
        <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-all duration-500 border ${
          lockoutTimer > 0 
          ? 'bg-rose-600 border-rose-400 shadow-rose-900/50 scale-110' 
          : 'bg-indigo-600 border-indigo-400 shadow-indigo-900/50'
        }`}>
          {lockoutTimer > 0 ? <ShieldX className="text-white animate-pulse" size={40} /> : <Lock className="text-white" size={36} />}
        </div>
        
        <h2 className={`text-2xl font-black uppercase tracking-widest mb-2 mt-8 ${lockoutTimer > 0 ? 'text-rose-500' : 'text-white'}`}>
          {lockoutTimer > 0 ? 'Thermal Lockdown' : 'Security Lock'}
        </h2>
        
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-12 text-center">
          {lockoutTimer > 0 
            ? `Too many failed attempts. Wait ${lockoutTimer}s` 
            : attempts > 0 ? `Attempt ${attempts}/5 • Authorized Personnel Only` : 'Enter PIN to Access Data'}
        </p>

        {lockoutTimer === 0 && (
          <>
            <div className={`flex gap-6 mb-16 ${isError ? 'animate-bounce text-rose-500' : ''}`}>
              {[...Array(4)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                    pin.length > i 
                    ? 'bg-indigo-500 border-indigo-500 scale-125 shadow-[0_0_15px_rgba(99,102,241,0.5)]' 
                    : 'border-slate-800'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-6 w-full px-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className="w-full aspect-square rounded-full bg-slate-900/40 hover:bg-indigo-600 text-white text-2xl font-black transition-all border border-slate-800 hover:border-indigo-400 active:scale-90"
                >
                  {num}
                </button>
              ))}
              <button onClick={onLogout} className="w-full aspect-square rounded-full flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors">
                <ShieldAlert size={24} />
              </button>
              <button onClick={() => handleKeyPress('0')} className="w-full aspect-square rounded-full bg-slate-900/40 hover:bg-indigo-600 text-white text-2xl font-black transition-all border border-slate-800 hover:border-indigo-400 active:scale-90">0</button>
              <button onClick={handleBackspace} className="w-full aspect-square rounded-full flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                <Delete size={24} />
              </button>
            </div>
          </>
        )}

        {lockoutTimer > 0 && (
          <div className="flex flex-col items-center gap-6 animate-in zoom-in duration-300">
             <div className="p-8 bg-rose-500/10 rounded-full border border-rose-500/20">
                <Clock size={48} className="text-rose-500 animate-spin" style={{ animationDuration: '3s' }} />
             </div>
             <p className="text-xs font-bold text-rose-400 uppercase tracking-widest animate-pulse">Security Cooldown in Progress</p>
          </div>
        )}

        <div className="mt-16 flex items-center gap-6">
           <div className="flex flex-col items-center gap-2">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">E2EE Ready</span>
           </div>
           <div className="h-8 w-px bg-slate-800" />
           <div className="flex flex-col items-center gap-2">
             <Fingerprint size={16} className="text-slate-700" />
             <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Biometric Support</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityLock;
