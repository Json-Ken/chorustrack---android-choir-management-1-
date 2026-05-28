
import React, { useState } from 'react';
import { AppState, Meeting, AttendanceStatus, Attendance, User } from '../types';
import { Search, Save, UserCheck, Clock, ShieldAlert, Heart, XCircle, Check } from 'lucide-react';
import { STATUS_COLORS } from '../constants';

interface AttendanceMarkingProps {
  state: AppState;
  onSave: (records: Attendance[]) => void;
}

const AttendanceMarking: React.FC<AttendanceMarkingProps> = ({ state, onSave }) => {
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>(state.meetings[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [localAttendance, setLocalAttendance] = useState<Record<string, AttendanceStatus>>({});

  const filteredUsers = state.users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.voiceType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStatusChange = (userId: string, status: AttendanceStatus) => {
    setLocalAttendance(prev => ({ ...prev, [userId]: status }));
  };

  const handleSave = () => {
    // Added check for state.currentUser to ensure choirId is available
    if (!selectedMeetingId || !state.currentUser) return;
    const records: Attendance[] = Object.entries(localAttendance).map(([userId, status]) => ({
      id: Math.random().toString(36).substr(2, 9),
      // Added missing choirId property to fix TypeScript error
      choirId: state.currentUser!.choirId,
      userId,
      meetingId: selectedMeetingId,
      status: status as AttendanceStatus,
      timestamp: new Date().toISOString()
    }));
    onSave(records);
    setLocalAttendance({});
    alert('Attendance saved successfully!');
  };

  const statusIcons = {
    [AttendanceStatus.ATTENDED]: UserCheck,
    [AttendanceStatus.CAME_LATE]: Clock,
    [AttendanceStatus.SICK]: Heart,
    [AttendanceStatus.ABSENT_WITH_APOLOGY]: ShieldAlert,
    [AttendanceStatus.ABSENT]: XCircle,
  };

  const statusLabels = {
    [AttendanceStatus.ATTENDED]: "Attended",
    [AttendanceStatus.CAME_LATE]: "Late",
    [AttendanceStatus.SICK]: "Sick",
    [AttendanceStatus.ABSENT_WITH_APOLOGY]: "Apology",
    [AttendanceStatus.ABSENT]: "Absent",
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header & Controls */}
      <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-4 items-center justify-between sticky top-0 z-10">
        <div className="w-full lg:w-1/4">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Meeting</label>
          <select 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
            value={selectedMeetingId}
            onChange={(e) => setSelectedMeetingId(e.target.value)}
          >
            {state.meetings.map(m => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
        </div>
        
        <div className="w-full lg:w-1/2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search member..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button 
          onClick={handleSave}
          disabled={Object.keys(localAttendance).length === 0}
          className="w-full lg:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl font-black hover:bg-indigo-700 disabled:opacity-30 disabled:grayscale shadow-lg shadow-indigo-100 transition-all text-sm uppercase tracking-wider"
        >
          <Save size={18} />
          Save ({Object.keys(localAttendance).length})
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Member</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Section</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-sm border border-indigo-100">
                      {user.fullName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <span className="font-black text-slate-900 block leading-tight">{user.fullName}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">ID: {user.id}</span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-4 text-center">
                  <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-slate-100 text-slate-500 uppercase border border-slate-200">
                    {user.voiceType}
                  </span>
                </td>
                <td className="px-8 py-4">
                  <div className="flex justify-end gap-2">
                    {Object.values(AttendanceStatus).map((status) => {
                      const Icon = statusIcons[status];
                      const isSelected = localAttendance[user.id] === status;
                      return (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(user.id, status)}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            isSelected 
                            ? 'border-indigo-600 bg-indigo-600 text-white scale-110 shadow-lg' 
                            : 'border-slate-100 bg-white text-slate-400 hover:border-indigo-200 hover:text-indigo-500'
                          }`}
                        >
                          <Icon size={18} />
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {filteredUsers.map((user) => (
          <div key={user.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg">
                  {user.fullName[0]}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 leading-tight">{user.fullName}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.voiceType}</p>
                </div>
              </div>
              {localAttendance[user.id] && (
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-full">
                  <Check size={16} />
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-5 gap-2">
              {Object.values(AttendanceStatus).map((status) => {
                const Icon = statusIcons[status];
                const isSelected = localAttendance[user.id] === status;
                return (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(user.id, status)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all border ${
                      isSelected 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' 
                      : 'bg-slate-50 border-slate-100 text-slate-400'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-[8px] font-black uppercase tracking-tighter truncate w-full text-center">
                      {statusLabels[status]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceMarking;
