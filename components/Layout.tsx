
import React, { useState, useRef, useEffect } from 'react';
import { UserRole, User, AppSettings, WallpaperType } from '../types';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  BarChart3, 
  LogOut,
  Music2,
  Mic2,
  ClipboardCheck,
  MessageCircle,
  Settings,
  ChevronDown,
  User as UserIcon,
  ShieldCheck,
  Music,
  FileText,
  Lock,
  Zap,
  UserCog
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  settings: AppSettings;
  choirName: string;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onLogout: () => void;
  currentView: string;
  onNavigate: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, settings, choirName, onUpdateSettings, onLogout, currentView, onNavigate }) => {
  const [showProfileCard, setShowProfileCard] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
    { id: 'chat', label: 'Chat', icon: MessageCircle, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
    { id: 'training', label: 'Library', icon: Mic2, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
    { id: 'documents', label: 'Resources', icon: FileText, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
    { id: 'reviews', label: 'Inbox', icon: ClipboardCheck, roles: [UserRole.ADMIN, UserRole.TRAINER] },
    { id: 'choir-mgmt', label: 'Members', icon: UserCog, roles: [UserRole.ADMIN] },
    { id: 'security', label: 'Security', icon: Lock, roles: [UserRole.ADMIN] },
    { id: 'meetings', label: 'Events', icon: Calendar, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.TRAINER] },
    { id: 'attendance', label: 'Roster', icon: Users, roles: [UserRole.ADMIN, UserRole.TRAINER] },
    { id: 'reports', label: 'Stats', icon: BarChart3, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: [UserRole.ADMIN, UserRole.LEADER, UserRole.MEMBER, UserRole.TRAINER] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileCard(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getWallpaperClass = (type: WallpaperType) => {
    switch (type) {
      case 'mesh': return 'bg-gradient-to-br from-indigo-100/50 via-purple-50/50 to-emerald-50/50 dark:from-slate-950 dark:via-indigo-950/20 dark:to-slate-950';
      case 'indigo': return 'bg-indigo-950';
      case 'slate': return 'bg-slate-900';
      case 'dots': return 'bg-slate-50 dark:bg-slate-950 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]';
      default: return 'bg-slate-50 dark:bg-slate-950';
    }
  };

  return (
    <div className={`flex flex-col md:flex-row min-h-screen transition-colors duration-300 ${getWallpaperClass(settings.wallpaper)}`}>
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 md:w-72 bg-slate-950 text-white flex-shrink-0 sticky top-0 h-screen border-r border-white/5 shadow-2xl">
        <div className="p-8 flex items-center gap-4 border-b border-white/5">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-900/40">
            <Music2 size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-black tracking-tight uppercase leading-tight">Chorus<span className="text-indigo-500 text-sm block">Track</span></h1>
        </div>
        
        <nav className="p-6 flex-1 space-y-2 overflow-y-auto scrollbar-hide">
          {filteredNav.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group ${
                currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/20 scale-[1.02]' 
                : 'text-slate-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} className={currentView === item.id ? 'text-white' : 'text-slate-600 group-hover:text-indigo-400'} />
              <span className="font-black text-xs uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-4">
          <div className="px-5 py-3 bg-white/5 rounded-2xl flex items-center gap-3">
             <ShieldCheck size={16} className="text-emerald-500" />
             <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Federated ID</span>
          </div>
          <button onClick={onLogout} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 transition-all group">
            <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
            <span className="font-black text-xs uppercase tracking-widest">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 w-full relative">
        <header className="px-6 py-4 md:px-10 md:py-6 flex justify-between items-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl sticky top-0 z-40 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 md:w-14 md:h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group overflow-hidden">
               <Music size={28} className="text-white group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase leading-none">{choirName}</h2>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  {currentView.replace('-', ' ')}
                </p>
              </div>
            </div>
          </div>
          
          <div className="relative" ref={profileRef}>
            <button 
              onClick={() => setShowProfileCard(!showProfileCard)}
              className="flex items-center gap-3 p-1 pr-3 md:p-1.5 md:pr-4 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white dark:bg-slate-700 border border-slate-100 dark:border-slate-600 flex items-center justify-center text-indigo-600 dark:text-indigo-400 overflow-hidden shadow-inner">
                {user.passportPhoto && !settings.dataSaver ? <img src={user.passportPhoto} className="w-full h-full object-cover" /> : <span className="font-black text-sm">{user.fullName[0]}</span>}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest leading-none">{user.fullName}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Lock size={8} className="text-emerald-500" />
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{user.role}</p>
                </div>
              </div>
              <ChevronDown size={16} className={`text-slate-400 transition-transform duration-300 ${showProfileCard ? 'rotate-180' : ''}`} />
            </button>

            {showProfileCard && (
              <div className="absolute right-0 mt-4 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl p-6 animate-in zoom-in-95 slide-in-from-top-4 duration-200">
                <div className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-[2rem] bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 mb-4 border border-indigo-100 overflow-hidden shadow-inner">
                     {user.passportPhoto ? <img src={user.passportPhoto} className="w-full h-full object-cover" /> : <UserIcon size={32} />}
                  </div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{user.fullName}</h3>
                  <div className="mt-2 flex items-center gap-2 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/40 rounded-full">
                    <Music2 size={12} className="text-indigo-600" />
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{user.voiceType} Section</span>
                  </div>
                </div>

                <div className="mt-8 space-y-2">
                   {user.role === UserRole.ADMIN && (
                     <button onClick={() => { onNavigate('choir-mgmt'); setShowProfileCard(false); }} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-indigo-600">
                       <Zap size={18} />
                       <span className="text-xs font-black uppercase tracking-widest">Choir Management</span>
                     </button>
                   )}
                   <button onClick={() => { onNavigate('settings'); setShowProfileCard(false); }} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400">
                     <Settings size={18} />
                     <span className="text-xs font-black uppercase tracking-widest">Settings</span>
                   </button>
                   <div className="h-px bg-slate-50 dark:bg-slate-800 my-2" />
                   <button onClick={onLogout} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl hover:bg-rose-50 text-rose-500 transition-colors">
                     <LogOut size={18} />
                     <span className="text-xs font-black uppercase tracking-widest">Sign Out</span>
                   </button>
                </div>
              </div>
            )}
          </div>
        </header>
        
        <div className="p-4 md:p-10 max-w-[1600px] mx-auto overflow-y-auto h-[calc(100vh-5rem)] md:h-[calc(100vh-6rem)] scrollbar-hide">
          {children}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-t border-slate-100 dark:border-slate-900 flex justify-around items-center px-4 py-3 z-[100] rounded-t-[2.5rem] shadow-2xl">
        {filteredNav.slice(0, 5).map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center min-w-[64px] transition-all ${
              currentView === item.id ? 'text-indigo-600 scale-110' : 'text-slate-400'
            }`}
          >
            <div className={`p-2 rounded-2xl ${currentView === item.id ? 'bg-indigo-50 dark:bg-indigo-900/30' : ''}`}>
              <item.icon size={22} strokeWidth={currentView === item.id ? 2.5 : 2} />
            </div>
            <span className={`text-[8px] mt-1 font-black uppercase tracking-widest ${currentView === item.id ? 'opacity-100' : 'opacity-0'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
