
import React, { useState } from 'react';
import { UserRole, VoiceType, User, Choir, UserStatus } from '../types';
import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Music, 
  Mail, 
  User as UserIcon, 
  Lock, 
  ShieldCheck,
  Loader2,
  Key,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface AuthProps {
  onLogin: (email: string) => boolean;
  onSignUp: (user: User) => void;
  choirs: Choir[];
}

const Auth: React.FC<AuthProps> = ({ onLogin, onSignUp, choirs }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [choirId, setChoirId] = useState('');
  const [voiceType, setVoiceType] = useState<VoiceType>(VoiceType.SOPRANO);

  const clearMessages = () => {
    setError('');
    setSuccessMessage('');
  };

  const handleFirebaseError = (err: any) => {
    console.error(err);
    switch (err.code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        setError('Invalid email or password credentials.');
        break;
      case 'auth/email-already-in-use':
        setError('This email is already registered to a choir.');
        break;
      default:
        setError('Security handshake failed. Check your internet connection.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else if (mode === 'signup') {
        const selectedChoir = choirs.find(c => c.id === choirId);
        if (!selectedChoir || selectedChoir.inviteCode !== inviteCode) {
          setError('Invalid Invitation Code for the selected choir.');
          setLoading(false);
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const fbUser = userCredential.user;

        // Provision Profile in Firestore
        const newUserProfile = {
          choirId,
          fullName,
          email,
          phoneNumber: '',
          role: UserRole.MEMBER,
          status: UserStatus.PENDING,
          voiceType,
          createdAt: new Date().toISOString(),
          id: fbUser.uid
        };
        
        await setDoc(doc(db, 'users', fbUser.uid), newUserProfile);
      } else if (mode === 'forgot') {
        await sendPasswordResetEmail(auth, email);
        setSuccessMessage('Recovery instructions dispatched to your inbox.');
        setLoading(false);
      }
    } catch (err: any) {
      handleFirebaseError(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 animate-in zoom-in-95 duration-500">
        <div className="p-10 text-center bg-slate-900 text-white relative">
           {mode === 'forgot' && (
             <button onClick={() => setMode('login')} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
               <ArrowLeft size={24} />
             </button>
           )}
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Music size={32} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight">Chorus<span className="text-indigo-500">Track</span></h1>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-3">Persistent Cloud Identity</p>
        </div>

        <div className="p-10">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center gap-2">
              <AlertTriangle size={16} /> {error}
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center gap-2">
              <CheckCircle2 size={16} /> {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'signup' && (
              <>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input type="text" placeholder="Full Name" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-indigo-500/10" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Choir Selection</label>
                  <select required className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 text-sm font-bold outline-none" value={choirId} onChange={(e) => setChoirId(e.target.value)}>
                    <option value="">Select your choir...</option>
                    {choirs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input type="text" placeholder="Invitation Access Code" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-indigo-500/10" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input type="email" placeholder="Email Address" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-indigo-500/10" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            {mode !== 'forgot' && (
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input type="password" placeholder="Password" required className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-indigo-500/10" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            )}

            {mode === 'login' && (
              <div className="text-right">
                <button type="button" onClick={() => { setMode('forgot'); clearMessages(); }} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700">
                  Account Recovery
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <Loader2 size={18} className="animate-spin" /> : (
                mode === 'login' ? 'Authenticate' : 
                mode === 'signup' ? 'Create Secure Profile' : 
                'Request Reset'
              )}
            </button>
          </form>

          {mode !== 'forgot' && (
            <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); clearMessages(); }} className="w-full mt-8 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600">
              {mode === 'login' ? "Register with Invite" : "Return to Login"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
