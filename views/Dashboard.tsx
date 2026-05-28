
import React from 'react';
import { AppState, MeetingType, AttendanceStatus } from '../types';
import { calculateAttendancePercentage } from '../utils/attendance';
import { 
  Users, 
  CalendarCheck, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Music,
  Megaphone,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { STATUS_COLORS } from '../constants';

interface DashboardProps {
  state: AppState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const overallPercentage = calculateAttendancePercentage(state.attendance);
  const activeMembers = state.users.length;
  const recentMeetings = state.meetings.slice(-5);
  
  // Filter for announcements
  const announcements = state.messages
    .filter(m => m.isAnnouncement)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Calculate status counts for Pie Chart
  const statusDistribution = Object.values(AttendanceStatus).map(status => ({
    name: status.replace(/_/g, ' '),
    value: state.attendance.filter(a => a.status === status).length,
    color: STATUS_COLORS[status]
  })).filter(item => item.value > 0);

  // Weekly trend data
  const trendData = state.meetings.slice(-6).map(m => ({
    name: m.title.split(' ')[0],
    percentage: calculateAttendancePercentage(state.attendance.filter(a => a.meetingId === m.id))
  }));

  const stats = [
    { label: 'Overall Attendance', value: `${overallPercentage.toFixed(1)}%`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Members', value: activeMembers, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed Meetings', value: state.meetings.length, icon: CalendarCheck, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Upcoming Services', value: 2, icon: Music, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffInMs = now.getTime() - past.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMins / 60);
    
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return past.toLocaleDateString();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-3 px-2">
            <Megaphone size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Latest Announcements</h3>
          </div>
          <div className="flex flex-col gap-4">
            {announcements.map((ann, idx) => {
              const isUrgent = ann.content.toLowerCase().includes('urgent');
              const sender = state.users.find(u => u.id === ann.senderId);
              
              return (
                <div 
                  key={ann.id} 
                  className={`group relative overflow-hidden rounded-[2rem] border transition-all hover:scale-[1.01] ${
                    isUrgent 
                    ? 'bg-rose-50/50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/50' 
                    : 'bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800'
                  } p-6 shadow-sm`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-2xl ${isUrgent ? 'bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-400' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400'}`}>
                      {isUrgent ? <AlertTriangle size={20} className="animate-pulse" /> : <Megaphone size={20} />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-[8px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${
                          isUrgent ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
                        }`}>
                          {isUrgent ? 'Urgent' : 'Update'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 uppercase tracking-tighter">
                          <Clock size={10} /> {formatTimeAgo(ann.timestamp)}
                        </span>
                      </div>
                      <p className={`text-sm font-bold leading-relaxed ${isUrgent ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {ann.content}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700">
                               {sender?.passportPhoto ? <img src={sender.passportPhoto} className="w-full h-full object-cover" /> : <span className="text-[8px] font-black">{sender?.fullName[0]}</span>}
                            </div>
                            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{sender?.fullName}</span>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} dark:bg-opacity-10`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <TrendingUp size={18} className="text-indigo-600" />
              <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Attendance Trend</h3>
            </div>
            <span className="text-[8px] font-black px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 uppercase tracking-widest">Last 6 Sessions</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} fontWeight="bold" />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} fontWeight="bold" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', color: '#fff' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="percentage" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Status Breakdown</h3>
          </div>
          <div className="h-48 w-full flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 space-y-3 overflow-y-auto pr-2 scrollbar-hide">
            {statusDistribution.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="flex items-center gap-3">
                  {/* Fixed ringColor error by using box-shadow to simulate a colored ring effect instead of the non-existent ringColor CSS property */}
                  <div 
                    className="w-2.5 h-2.5 rounded-full" 
                    style={{ 
                      backgroundColor: item.color,
                      boxShadow: `0 0 0 4px ${item.color}1a`
                    }} 
                  />
                  <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">{item.name}</span>
                </div>
                <span className="text-sm font-black text-slate-900 dark:text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Meetings Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CalendarCheck size={18} className="text-amber-600" />
            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Recent Meetings</h3>
          </div>
          <button className="text-[10px] font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-widest">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Title</th>
                <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {recentMeetings.map((meeting) => (
                <tr key={meeting.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                  <td className="px-8 py-5 font-black text-slate-900 dark:text-white text-sm tracking-tight">{meeting.title}</td>
                  <td className="px-8 py-5">
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border ${
                      meeting.type === MeetingType.SERVICE 
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-400 dark:border-indigo-800' 
                      : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}>
                      {meeting.type}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{meeting.date}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle2 size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Completed</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
