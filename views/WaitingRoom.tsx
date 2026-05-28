
import React from 'react';
import { User } from '../types';
import { ShieldCheck, Clock, LogOut, ShieldAlert, Heart, Music } from 'lucide-react';

interface WaitingRoomProps {
  user: User;
  onLogout: () => void;
}

const WaitingRoom: React.FC<WaitingRoomProps> = ({ user, onLogout }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-lg bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-500">
        
        <div className="relative mb-10">
          <div className="w-32 h-32 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center mx-auto animate-pulse">
            <Clock size={64} className="text-indigo-600" />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-3 rounded-full border-4 border-white">
            <ShieldCheck size={24} />
          </div>
        </div>

        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-4">Verification Pending</h2>
        <p className="text-slate-500 text-sm leading-relaxed mb-10 px-4 font-medium">
          Welcome, <span className="text-indigo-600 font-bold">{user.fullName}</span>! Your request to join the choir is being reviewed by the Administrative Team. You will gain full access once your credentials are verified.
        </p>

        <div className="space-y-4 mb-12">
          {[
            { label: 'Identity Check', status: 'Verified', icon: ShieldCheck, color: 'text-emerald-500' },
            { label: 'Invite Code', status: 'Valid', icon: ShieldCheck, color: 'text-emerald-500' },
            { label: 'Admin Approval', status: 'Pending', icon: Clock, color: 'text-amber-500' },
          ].map((step, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
               <div className="flex items-center gap-3">
                  <step.icon size={18} className={step.color} />
                  <span className="text-xs font-black uppercase text-slate-600 tracking-widest">{step.label}</span>
               </div>
               <span className={`text-[10px] font-black uppercase tracking-widest ${step.color}`}>{step.status}</span>
            </div>
          ))}
        </div>

        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-3 py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
        >
          <LogOut size={18} /> Cancel and Exit
        </button>

        <div className="mt-10 flex items-center justify-center gap-6">
           <div className="flex flex-col items-center gap-2">
              <Music size={14} className="text-slate-300" />
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Safe Portal</span>
           </div>
           <div className="h-8 w-px bg-slate-100" />
           <div className="flex flex-col items-center gap-2">
              <ShieldAlert size={14} className="text-slate-300" />
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">E2EE Secured</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default WaitingRoom;
