
import React, { useState, useMemo } from 'react';
import { AppState, AttendanceStatus, UserRole } from '../types';
import { calculateAttendancePercentage } from '../utils/attendance';
import { Download, Share2, FileText, Calendar, Filter, PieChart as PieChartIcon, Search, Printer, X, User as UserIcon } from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { STATUS_COLORS } from '../constants';

interface ReportsProps {
  state: AppState;
}

const Reports: React.FC<ReportsProps> = ({ state }) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(state.currentUser?.id || '');
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [showMemberLocator, setShowMemberLocator] = useState(false);
  const isMember = state.currentUser?.role === UserRole.MEMBER;

  const targetUserId = isMember ? state.currentUser?.id : selectedUserId;
  const user = state.users.find(u => u.id === targetUserId);
  const userAttendance = state.attendance.filter(a => a.userId === targetUserId);
  const percentage = calculateAttendancePercentage(userAttendance);

  const filteredMembers = useMemo(() => {
    if (!memberSearchQuery.trim()) return state.users;
    const query = memberSearchQuery.toLowerCase();
    return state.users.filter(u => 
      u.fullName.toLowerCase().includes(query) || 
      u.voiceType.toLowerCase().includes(query)
    );
  }, [state.users, memberSearchQuery]);

  const statusDistribution = Object.values(AttendanceStatus).map(status => ({
    name: status.replace(/_/g, ' '),
    value: userAttendance.filter(a => a.status === status).length,
    color: STATUS_COLORS[status]
  })).filter(item => item.value > 0);

  const handleExport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          nav, aside, header, .no-print { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; width: 100% !important; background: white !important; }
          .print-only { display: block !important; }
          .report-container { border: none !important; box-shadow: none !important; }
          .recharts-legend-wrapper { display: none !important; }
        }
      `}</style>

      {/* Report Controls (Hidden in Print) */}
      {!isMember && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between no-print">
          <div className="flex items-center gap-3 w-full md:w-auto relative">
            <div className="flex-1 relative">
              <button 
                onClick={() => setShowMemberLocator(true)}
                className="w-full md:w-64 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-indigo-500 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Search size={16} className="text-slate-400" />
                  {user ? user.fullName : 'Locate Member...'}
                </div>
                <Filter size={14} className="text-slate-400" />
              </button>

              {showMemberLocator && (
                <div className="absolute top-full left-0 mt-2 w-full md:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 p-2 animate-in zoom-in-95">
                  <div className="flex items-center gap-2 p-3 border-b border-slate-50 dark:border-slate-800 mb-2">
                    <Search size={14} className="text-slate-400" />
                    <input 
                      autoFocus
                      type="text"
                      placeholder="Type name or section..."
                      className="bg-transparent border-none outline-none text-xs font-bold flex-1 dark:text-white"
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                    />
                    <button onClick={() => setShowMemberLocator(false)} className="text-slate-400"><X size={14}/></button>
                  </div>
                  <div className="max-h-60 overflow-y-auto scrollbar-hide">
                    {filteredMembers.map(u => (
                      <button 
                        key={u.id}
                        onClick={() => {
                          setSelectedUserId(u.id);
                          setShowMemberLocator(false);
                          setMemberSearchQuery('');
                        }}
                        className={`w-full text-left p-3 rounded-xl flex items-center gap-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors ${selectedUserId === u.id ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600' : 'text-slate-600 dark:text-slate-400'}`}
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-[10px] overflow-hidden">
                          {u.passportPhoto ? <img src={u.passportPhoto} className="w-full h-full object-cover" /> : u.fullName[0]}
                        </div>
                        <div>
                          <p className="text-xs font-black leading-none mb-1">{u.fullName}</p>
                          <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">{u.voiceType}</p>
                        </div>
                      </button>
                    ))}
                    {filteredMembers.length === 0 && (
                      <div className="p-8 text-center text-slate-300 italic text-[10px] uppercase font-black">No members found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button onClick={handleExport} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all font-black text-[10px] uppercase tracking-widest">
              <Printer size={16} />
              Print Report
            </button>
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-indigo-50 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-800 transition-all font-black text-[10px] uppercase tracking-widest">
              <Share2 size={16} />
              Share
            </button>
          </div>
        </div>
      )}

      {user ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 report-container">
          {/* Summary Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 no-print">
                <FileText size={120} />
              </div>
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 border-4 border-indigo-50 dark:border-indigo-900 shadow-inner overflow-hidden">
                {user.passportPhoto ? <img src={user.passportPhoto} className="w-full h-full object-cover" /> : user.fullName[0]}
              </div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">{user.fullName}</h3>
              <p className="text-indigo-600 dark:text-indigo-400 font-black text-[10px] mb-6 uppercase tracking-[0.2em]">{user.voiceType} Section</p>
              
              <div className="space-y-1">
                <p className="text-5xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">{percentage.toFixed(1)}%</p>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Aggregate Score</p>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Sessions</p>
                  <p className="text-lg font-black text-slate-800 dark:text-white">{state.meetings.length}</p>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Rank</p>
                  <p className="text-lg font-black text-emerald-600 uppercase tracking-tight">Prime</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 no-print">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <PieChartIcon size={14} className="text-indigo-600" />
                Distribution Metrics
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 h-full">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
                <Calendar size={14} className="text-indigo-600" />
                Comprehensive Attendance Log
              </h3>
              <div className="space-y-3">
                {state.meetings.map(meeting => {
                  const record = userAttendance.find(a => a.meetingId === meeting.id);
                  return (
                    <div key={meeting.id} className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 transition-colors">
                      <div>
                        <p className="font-black text-slate-900 dark:text-white text-sm tracking-tight leading-none mb-1">{meeting.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{meeting.date} • {meeting.type}</p>
                      </div>
                      <div className="text-right">
                        {record ? (
                          <span 
                            className="text-[9px] font-black px-4 py-1.5 rounded-xl text-white uppercase tracking-widest"
                            style={{ backgroundColor: STATUS_COLORS[record.status] }}
                          >
                            {record.status.replace(/_/g, ' ')}
                          </span>
                        ) : (
                          <span className="text-[9px] font-black px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500 uppercase tracking-widest">
                            No Record
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Footer for print only */}
              <div className="hidden print-only mt-20 pt-10 border-t border-slate-200 text-center">
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mb-2">ChorusTrack Authorized Report</p>
                 <p className="text-[8px] font-bold text-slate-400 uppercase">Generated on {new Date().toLocaleString()} • Confidential</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-20 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-200 mb-6">
            <UserIcon size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Member Locator</h3>
          <p className="text-xs font-bold text-slate-400 max-w-xs uppercase tracking-widest">Select or search for a choir member to generate their comprehensive performance report.</p>
        </div>
      )}
    </div>
  );
};

export default Reports;
