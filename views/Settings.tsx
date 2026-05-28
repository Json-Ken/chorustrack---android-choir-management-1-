
import React, { useState } from 'react';
import { AppState, AppearanceTheme, FontSize, WallpaperType, AppSettings } from '../types';
import { 
  Moon, 
  Sun, 
  Monitor, 
  ShieldCheck, 
  Smartphone, 
  Bell, 
  HelpCircle,
  Check,
  ChevronRight,
  Lock,
  EyeOff,
  History,
  Fingerprint,
  KeyRound
} from 'lucide-react';

interface SettingsProps {
  state: AppState;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
}

const Settings: React.FC<SettingsProps> = ({ state, onUpdateSettings }) => {
  const settings = state.settings;
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [newPin, setNewPin] = useState('');

  const themes = [
    { id: AppearanceTheme.LIGHT, name: 'Light', icon: Sun, color: 'text-amber-500 bg-amber-50' },
    { id: AppearanceTheme.DARK, name: 'Dark', icon: Moon, color: 'text-indigo-400 bg-slate-800' },
    { id: AppearanceTheme.SYSTEM, name: 'System', icon: Monitor, color: 'text-slate-500 bg-slate-100' },
  ];

  const fontSizes = [
    { id: FontSize.SMALL, name: 'Small', label: 'A' },
    { id: FontSize.MEDIUM, name: 'Standard', label: 'A' },
    { id: FontSize.LARGE, name: 'Large', label: 'A' },
    { id: FontSize.XLARGE, name: 'Extra', label: 'A' },
  ];

  const Section = ({ title, children, icon: Icon }: { title: string; children?: React.ReactNode; icon: any }) => (
    <div className="space-y-4 mb-10 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-3 px-2">
        <Icon size={18} className="text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{title}</h3>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        {children}
      </div>
    </div>
  );

  const SettingRow = ({ label, sublabel, children, icon: Icon }: { label: string; sublabel?: string; children?: React.ReactNode; icon?: any }) => (
    <div className="px-6 py-5 flex items-center justify-between border-b border-slate-50 dark:border-slate-800 last:border-none hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
      <div className="flex items-center gap-4">
        {Icon && <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400"><Icon size={16} /></div>}
        <div>
          <p className="text-sm font-black text-slate-900 dark:text-white leading-tight">{label}</p>
          {sublabel && <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-1">{sublabel}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {children}
      </div>
    </div>
  );

  const handleUpdatePin = () => {
    if (newPin.length === 4) {
      onUpdateSettings({ pinCode: newPin, pinEnabled: true });
      setShowPinDialog(false);
      setNewPin('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-20">
      
      {/* Profile Card */}
      <div className="bg-indigo-600 dark:bg-indigo-900 rounded-[2.5rem] p-8 mb-10 text-white flex items-center gap-6 shadow-xl shadow-indigo-100 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><ShieldCheck size={120} /></div>
        <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center font-black text-2xl border border-white/30 overflow-hidden relative z-10">
           {state.currentUser?.passportPhoto ? (
             <img src={state.currentUser.passportPhoto} className="w-full h-full object-cover" />
           ) : (
             state.currentUser?.fullName[0]
           )}
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl font-black tracking-tight">{state.currentUser?.fullName}</h2>
          <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest">{state.currentUser?.role} • E2EE SECURED</p>
        </div>
      </div>

      <Section title="Security & Privacy" icon={ShieldCheck}>
        <SettingRow label="App Lock" sublabel="Require PIN on startup" icon={Lock}>
          <button 
            onClick={() => onUpdateSettings({ pinEnabled: !settings.pinEnabled })}
            className={`w-12 h-6 rounded-full transition-all relative ${settings.pinEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.pinEnabled ? 'left-7' : 'left-1'}`} />
          </button>
        </SettingRow>

        {settings.pinEnabled && (
          <SettingRow label="Change PIN" sublabel="Update your 4-digit code" icon={KeyRound}>
            <button 
              onClick={() => setShowPinDialog(true)}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400"
            >
              Update
            </button>
          </SettingRow>
        )}

        <SettingRow label="Two-Factor (2FA)" sublabel="Extra layer of protection" icon={Fingerprint}>
          <button 
            onClick={() => onUpdateSettings({ twoFactorEnabled: !settings.twoFactorEnabled })}
            className={`w-12 h-6 rounded-full transition-all relative ${settings.twoFactorEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.twoFactorEnabled ? 'left-7' : 'left-1'}`} />
          </button>
        </SettingRow>

        <SettingRow label="Stealth Mode" sublabel="Hide contact info from others" icon={EyeOff}>
          <button 
            onClick={() => onUpdateSettings({ stealthMode: !settings.stealthMode })}
            className={`w-12 h-6 rounded-full transition-all relative ${settings.stealthMode ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.stealthMode ? 'left-7' : 'left-1'}`} />
          </button>
        </SettingRow>
      </Section>

      <Section title="Appearance" icon={Smartphone}>
        <SettingRow label="Theme" sublabel="App color mode">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`p-2 rounded-xl transition-all ${settings.theme === t.id ? 'bg-white dark:bg-slate-700 shadow-md scale-105' : 'text-slate-400'}`}
              >
                <t.icon size={18} />
              </button>
            ))}
          </div>
        </SettingRow>
      </Section>

      <div className="text-center mt-8">
        <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-[0.3em] mb-2">ChorusTrack Secure v3.0.0</p>
        <div className="flex items-center justify-center gap-2 text-emerald-500">
           <ShieldCheck size={12} />
           <p className="text-[9px] font-bold uppercase tracking-widest">Encrypted and Verified</p>
        </div>
      </div>

      {/* Change PIN Dialog */}
      {showPinDialog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] p-8 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Set New PIN</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">Enter 4-digits for app access</p>
            <input 
              type="text" 
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="0000"
              className="w-full text-center text-4xl font-black tracking-[0.5em] py-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-800 focus:ring-4 focus:ring-indigo-500/10 outline-none mb-8 dark:text-white"
            />
            <div className="flex gap-4">
              <button 
                onClick={() => setShowPinDialog(false)}
                className="flex-1 py-4 text-[10px] font-black uppercase text-slate-400"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdatePin}
                disabled={newPin.length !== 4}
                className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest disabled:opacity-30"
              >
                Save PIN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
