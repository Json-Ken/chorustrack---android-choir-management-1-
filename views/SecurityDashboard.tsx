
import React, { useState } from 'react';
import { AppState, AuditLog, UserRole } from '../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Activity, 
  Server, 
  Lock, 
  Eye, 
  Terminal,
  Clock,
  User,
  AlertTriangle,
  Zap,
  Globe,
  Database
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

interface SecurityDashboardProps {
  state: AppState;
}

const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ state }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'logs' | 'users'>('overview');

  const logs = state.logs;
  const criticalLogs = logs.filter(l => l.severity === 'CRITICAL' || l.severity === 'HIGH');
  const authLogs = logs.filter(l => l.category === 'AUTH');

  const stats = [
    { label: 'System Health', value: '100%', status: 'Operational', icon: Activity, color: 'text-emerald-500' },
    { label: 'Encryption', value: 'AES-256', status: 'Optimal', icon: Lock, color: 'text-indigo-500' },
    { label: 'Active Sessions', value: '12', status: 'Monitored', icon: User, color: 'text-amber-500' },
    { label: 'Threat Level', value: '0.02%', status: 'Minimal', icon: ShieldCheck, color: 'text-emerald-600' },
  ];

  // Simulated traffic data
  const trafficData = Array.from({ length: 24 }).map((_, i) => ({
    time: `${i}:00`,
    requests: Math.floor(Math.random() * 50) + 10,
    threats: Math.floor(Math.random() * 5)
  }));

  const SeverityBadge = ({ severity }: { severity: AuditLog['severity'] }) => {
    switch (severity) {
      case 'CRITICAL': return <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black uppercase">Critical</span>;
      case 'HIGH': return <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 border border-rose-200 text-[8px] font-black uppercase">High</span>;
      case 'MEDIUM': return <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 border border-amber-200 text-[8px] font-black uppercase">Medium</span>;
      default: return <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[8px] font-black uppercase">Low</span>;
    }
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-700">
      
      {/* HUD Header */}
      <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-2xl border border-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-12 opacity-5 -rotate-12 group-hover:rotate-0 transition-transform duration-1000">
            <ShieldCheck size={200} />
         </div>
         <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
               <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Global Security Shield Active</span>
            </div>
            <h2 className="text-4xl font-black tracking-tight mb-2">Cyber-Defense Command</h2>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest max-w-md">Administrative Sovereignty Interface • Access Restricted to Class-A Personnel</p>
         </div>
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
         {stats.map((s, i) => (
           <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                 <div className={`p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 ${s.color}`}><s.icon size={20} /></div>
                 <span className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase ${s.color} bg-opacity-10 border border-current`}>{s.status}</span>
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{s.value}</h3>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* System Monitor Area */}
         <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm">
               <div className="flex justify-between items-center mb-10">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl"><Globe size={18} /></div>
                     <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Network Request Integrity</h4>
                  </div>
                  <div className="flex gap-2">
                     <span className="flex items-center gap-1.5 text-[8px] font-black text-indigo-500 uppercase"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Requests</span>
                     <span className="flex items-center gap-1.5 text-[8px] font-black text-rose-500 uppercase"><div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Anomalies</span>
                  </div>
               </div>
               <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={trafficData}>
                        <defs>
                           <linearGradient id="colorReq" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                           </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="requests" stroke="#6366f1" fillOpacity={1} fill="url(#colorReq)" strokeWidth={3} />
                        <Area type="monotone" dataKey="threats" stroke="#ef4444" fill="transparent" strokeWidth={2} />
                     </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Audit Logs Table */}
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
               <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                     <Terminal size={18} className="text-slate-400" />
                     <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Audit Trail</h4>
                  </div>
                  <button className="text-[9px] font-black text-indigo-600 uppercase tracking-widest px-4 py-2 bg-indigo-50 dark:bg-indigo-900 rounded-xl">Download Full Report</button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead className="bg-slate-50/50 dark:bg-slate-800/30">
                        <tr>
                           <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Event</th>
                           <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">User</th>
                           <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Severity</th>
                           <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Timestamp</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                             <td className="px-8 py-5">
                                <p className="text-xs font-black text-slate-900 dark:text-white mb-1">{log.action}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase">{log.category} • {log.ipAddress}</p>
                             </td>
                             <td className="px-8 py-5 font-black text-xs text-indigo-600 uppercase">{log.userName}</td>
                             <td className="px-8 py-5"><SeverityBadge severity={log.severity} /></td>
                             <td className="px-8 py-5 text-right font-mono text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>

         {/* Sidebar Integrity Checks */}
         <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
               <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-8 flex items-center gap-2">
                  <Server size={14} className="text-indigo-500" /> Database Integrity
               </h4>
               <div className="space-y-6">
                  {[
                    { label: 'Member Roster', status: 'Verifying', icon: Database },
                    { label: 'Attendance Records', status: 'Secured', icon: ShieldCheck },
                    { label: 'Financial Data', status: 'Locked', icon: Lock },
                  ].map((db, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                       <div className="flex items-center gap-3">
                          <db.icon size={16} className="text-slate-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300">{db.label}</span>
                       </div>
                       <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">{db.status}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-rose-600 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-0 transition-transform"><ShieldAlert size={100} /></div>
               <div className="relative z-10">
                  <h4 className="text-lg font-black uppercase tracking-tight mb-2">Critical Incidents</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-rose-100 mb-6">Last 24 Hours</p>
                  <div className="text-5xl font-black mb-6">00</div>
                  <div className="flex items-center gap-2 p-3 bg-white/10 rounded-xl border border-white/20">
                     <ShieldCheck size={14} />
                     <span className="text-[9px] font-black uppercase tracking-widest">Perimeter Secure</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;
