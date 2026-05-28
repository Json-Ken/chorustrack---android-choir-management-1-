
import React, { useState } from 'react';
import { AppState, User, UserStatus, UserRole } from '../types';
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  UserPlus, 
  ShieldAlert, 
  Mail, 
  Clock, 
  MoreVertical,
  Check,
  X,
  Key,
  Phone,
  Calendar,
  User as UserIcon,
  ShieldCheck,
  Music,
  Heart
} from 'lucide-react';

interface ChoirManagementProps {
  state: AppState;
  onUpdateUsers: (users: User[]) => void;
}

const ChoirManagement: React.FC<ChoirManagementProps> = ({ state, onUpdateUsers }) => {
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const pendingUsers = state.users.filter(u => u.status === UserStatus.PENDING);
  const activeMembers = state.users.filter(u => u.status === UserStatus.ACTIVE);

  const handleApprove = (userId: string) => {
    const updated = state.users.map(u => 
      u.id === userId ? { ...u, status: UserStatus.ACTIVE } : u
    );
    onUpdateUsers(updated);
    alert('Member approved and granted access!');
  };

  const handleReject = (userId: string) => {
    if (confirm('Are you sure you want to reject this registration?')) {
      const updated = state.users.filter(u => u.id !== userId);
      onUpdateUsers(updated);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      
      {/* Invite Code HUD */}
      <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 group-hover:rotate-0 transition-transform duration-700">
            <Key size={160} />
         </div>
         <div className="relative z-10">
            <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Gatekeeper Hub</h3>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-8">Manage entry and invitations</p>
            
            <div className="flex flex-col sm:flex-row gap-6">
               <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-2">Active Invite Code</span>
                  <div className="flex items-center gap-4">
                     <code className="text-2xl font-mono font-black text-indigo-400">SING-2024</code>
                     <button className="text-[9px] font-black text-indigo-500 uppercase tracking-widest hover:text-indigo-400">Change Code</button>
                  </div>
               </div>
               <div className="flex-1 flex flex-col justify-center">
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">Only users with this code can register. New sign-ups will be placed in your approval queue below.</p>
               </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Pending Requests */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-amber-500" />
              <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Pending Requests ({pendingUsers.length})</h4>
            </div>
          </div>
          
          <div className="space-y-4">
            {pendingUsers.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800 text-center">
                <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No pending requests</p>
              </div>
            ) : (
              pendingUsers.map(user => (
                <div key={user.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm animate-in slide-in-from-left duration-300">
                  <div className="flex items-center gap-4 mb-6 cursor-pointer" onClick={() => setSelectedMember(user)}>
                    <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center font-black text-lg overflow-hidden border border-indigo-100 dark:border-indigo-800">
                       {user.passportPhoto ? <img src={user.passportPhoto} className="w-full h-full object-cover" /> : user.fullName[0]}
                    </div>
                    <div>
                      <h5 className="font-black text-slate-900 dark:text-white leading-tight">{user.fullName}</h5>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{user.voiceType}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(user.id)} className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all">
                       <Check size={14} /> Approve
                    </button>
                    <button onClick={() => handleReject(user.id)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                       <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Member Directory */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <Users size={18} className="text-indigo-600" />
                   <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Choir Roster ({activeMembers.length})</h4>
                </div>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50/50 dark:bg-slate-800/30">
                      <tr>
                         <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Member</th>
                         <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                         <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Voice</th>
                         <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {activeMembers.map(user => (
                        <tr 
                          key={user.id} 
                          className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                          onClick={() => setSelectedMember(user)}
                        >
                           <td className="px-8 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center font-black text-xs overflow-hidden">
                                    {user.passportPhoto ? <img src={user.passportPhoto} className="w-full h-full object-cover" /> : user.fullName[0]}
                                 </div>
                                 <p className="text-sm font-black text-slate-900 dark:text-white">{user.fullName}</p>
                              </div>
                           </td>
                           <td className="px-8 py-4">
                              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{user.role}</span>
                           </td>
                           <td className="px-8 py-4">
                              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 dark:bg-indigo-900/40 px-2 py-1 rounded-md">{user.voiceType}</span>
                           </td>
                           <td className="px-8 py-4 text-right">
                              <button 
                                onClick={(e) => { e.stopPropagation(); /* Future menu */ }}
                                className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"
                              >
                                <MoreVertical size={16} />
                              </button>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      </div>

      {/* Member Profile Hub Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10">
              
              {/* Modal Header */}
              <div className="relative h-32 bg-indigo-600 dark:bg-indigo-900 overflow-hidden">
                 <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Music size={120} /></div>
                 <button 
                   onClick={() => setSelectedMember(null)}
                   className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md"
                 >
                   <X size={20} />
                 </button>
              </div>

              <div className="px-8 md:px-12 pb-12 -mt-12 relative z-10">
                 <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-10">
                    <div className="w-32 h-32 rounded-[2.5rem] bg-white dark:bg-slate-800 p-1 shadow-2xl border border-slate-100 dark:border-slate-800">
                       <div className="w-full h-full rounded-[2rem] bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-4xl overflow-hidden">
                          {selectedMember.passportPhoto ? (
                            <img src={selectedMember.passportPhoto} className="w-full h-full object-cover" />
                          ) : (
                            selectedMember.fullName[0]
                          )}
                       </div>
                    </div>
                    <div className="text-center md:text-left flex-1 pb-2">
                       <div className="flex items-center justify-center md:justify-start gap-3 mb-1">
                          <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                            {selectedMember.fullName}
                          </h3>
                          <div className="p-1 bg-emerald-500 text-white rounded-full">
                            <ShieldCheck size={14} />
                          </div>
                       </div>
                       <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">
                         {selectedMember.voiceType} Section • {selectedMember.role}
                       </p>
                    </div>
                 </div>

                 {/* Detail Grid */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Contact Card */}
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Mail size={12} className="text-indigo-500" /> Contact Info
                       </h4>
                       <div className="space-y-4">
                          <div>
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Email Address</p>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-300 break-all">{selectedMember.email}</p>
                          </div>
                          <div>
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{selectedMember.phoneNumber || 'Not provided'}</p>
                          </div>
                       </div>
                    </div>

                    {/* Profile Card */}
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <UserIcon size={12} className="text-indigo-500" /> Personal Details
                       </h4>
                       <div className="space-y-4">
                          <div>
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Date of Birth</p>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                               {selectedMember.dateOfBirth ? formatDate(selectedMember.dateOfBirth) : 'Private'}
                             </p>
                          </div>
                          <div>
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Gender</p>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest text-[10px]">
                               {selectedMember.gender || 'Not specified'}
                             </p>
                          </div>
                       </div>
                    </div>

                    {/* Status Hub */}
                    <div className="md:col-span-2 p-6 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-900/50">
                       <div className="flex flex-col md:flex-row justify-between gap-6">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-slate-700">
                                <Calendar size={20} />
                             </div>
                             <div>
                                <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Account Status</p>
                                <div className="flex items-center gap-2">
                                   <div className={`w-2 h-2 rounded-full ${selectedMember.status === UserStatus.ACTIVE ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                                   <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">{selectedMember.status}</p>
                                </div>
                             </div>
                          </div>
                          <div className="flex items-center gap-4 border-l border-indigo-100 dark:border-indigo-900/50 md:pl-6">
                             <div>
                                <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Member Since</p>
                                <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">{formatDate(selectedMember.createdAt)}</p>
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="mt-8 flex gap-3">
                    <button className="flex-1 py-4 bg-slate-900 dark:bg-slate-800 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                       <Mail size={14} /> Send Message
                    </button>
                    <button className="flex-1 py-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                       <CheckCircle2 size={14} /> Export Data
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ChoirManagement;
