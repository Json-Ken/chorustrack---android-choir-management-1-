
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  UserRole, 
  UserStatus, 
  AppState, 
  AuditLog, 
  User, 
  AppSettings, 
  AppearanceTheme, 
  FontSize, 
  Song, 
  PracticeRecording, 
  ChoirDocument, 
  Choir, 
  Meeting, 
  Attendance, 
  ChatMessage,
  SongAssignment
} from './types';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  setDoc, 
  updateDoc, 
  addDoc, 
  serverTimestamp, 
  orderBy 
} from 'firebase/firestore';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import AttendanceMarking from './views/AttendanceMarking';
import Reports from './views/Reports';
import Reminders from './views/Reminders';
import Training from './views/Training';
import ReviewCenter from './views/ReviewCenter';
import ChatRoom from './views/ChatRoom';
import DocumentsView from './views/Documents';
import SecurityDashboard from './views/SecurityDashboard';
import ChoirManagement from './views/ChoirManagement';
import SettingsView from './views/Settings';
import Auth from './views/Auth';
import WaitingRoom from './views/WaitingRoom';
import SecurityLock from './components/SecurityLock';

const STORAGE_KEY = 'chorus_track_v4_settings';

const App: React.FC = () => {
  const savedSettings = localStorage.getItem(STORAGE_KEY);
  const initialSettings: AppSettings = savedSettings ? JSON.parse(savedSettings) : {
    dataSaver: true,
    lowResPhotos: true,
    theme: AppearanceTheme.LIGHT,
    fontSize: FontSize.MEDIUM,
    wallpaper: 'mesh',
    pinEnabled: false,
    pinCode: '1234',
    twoFactorEnabled: false,
    stealthMode: false
  };

  const [state, setState] = useState<AppState>({
    currentUser: null,
    choirs: [],
    users: [],
    meetings: [],
    attendance: [],
    songs: [],
    assignments: [],
    recordings: [],
    messages: [],
    documents: [],
    logs: [],
    settings: initialSettings,
    isAppLocked: initialSettings.pinEnabled,
  });

  const [currentView, setCurrentView] = useState('dashboard');
  const [isInitializing, setIsInitializing] = useState(true);

  // Firestore Subscription Hub
  useEffect(() => {
    const unsubscribeChoirs = onSnapshot(collection(db, 'choirs'), (snapshot) => {
      const choirs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Choir));
      setState(prev => ({ ...prev, choirs }));
    });
    return () => unsubscribeChoirs();
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const unsubscribeUser = onSnapshot(doc(db, 'users', fbUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data() as User;
            setState(prev => ({ ...prev, currentUser: { ...userData, id: fbUser.uid } }));
          } else {
            auth.signOut();
          }
        });
        return () => unsubscribeUser();
      } else {
        setState(prev => ({ ...prev, currentUser: null, isAppLocked: false }));
      }
      setIsInitializing(false);
    });
    return () => unsubscribeAuth();
  }, []);

  // Sync Choir-Specific Data
  useEffect(() => {
    if (!state.currentUser?.choirId) return;
    const choirId = state.currentUser.choirId;

    const qMeetings = query(collection(db, 'meetings'), where('choirId', '==', choirId));
    const unsubscribeMeetings = onSnapshot(qMeetings, (snap) => {
      const meetings = snap.docs.map(d => ({ id: d.id, ...d.data() } as Meeting));
      setState(prev => ({ ...prev, meetings }));
    });

    const qUsers = query(collection(db, 'users'), where('choirId', '==', choirId));
    const unsubscribeUsers = onSnapshot(qUsers, (snap) => {
      const users = snap.docs.map(d => ({ id: d.id, ...d.data() } as User));
      setState(prev => ({ ...prev, users }));
    });

    const qAttendance = query(collection(db, 'attendance'), where('choirId', '==', choirId));
    const unsubscribeAttendance = onSnapshot(qAttendance, (snap) => {
      const attendance = snap.docs.map(d => ({ id: d.id, ...d.data() } as Attendance));
      setState(prev => ({ ...prev, attendance }));
    });

    const qSongs = query(collection(db, 'songs'), where('choirId', '==', choirId));
    const unsubscribeSongs = onSnapshot(qSongs, (snap) => {
      const songs = snap.docs.map(d => ({ id: d.id, ...d.data() } as Song));
      setState(prev => ({ ...prev, songs }));
    });

    const qAssignments = query(collection(db, 'assignments'), where('choirId', '==', choirId));
    const unsubscribeAssignments = onSnapshot(qAssignments, (snap) => {
      const assignments = snap.docs.map(d => ({ id: d.id, ...d.data() } as SongAssignment));
      setState(prev => ({ ...prev, assignments }));
    });

    const qMessages = query(collection(db, 'messages'), where('choirId', '==', choirId), orderBy('timestamp', 'asc'));
    const unsubscribeMessages = onSnapshot(qMessages, (snap) => {
      const messages = snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage));
      setState(prev => ({ ...prev, messages }));
    });

    return () => {
      unsubscribeMeetings();
      unsubscribeUsers();
      unsubscribeAttendance();
      unsubscribeSongs();
      unsubscribeAssignments();
      unsubscribeMessages();
    };
  }, [state.currentUser?.choirId]);

  const handleLogout = async () => {
    await auth.signOut();
    setCurrentView('dashboard');
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...updates } }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state.settings, ...updates }));
  };

  const handleUpdateUsers = async (updatedUsers: User[]) => {
    for (const u of updatedUsers) {
      const userRef = doc(db, 'users', u.id);
      await updateDoc(userRef, { status: u.status, role: u.role });
    }
  };

  const handleSaveAttendance = async (records: Attendance[]) => {
    for (const record of records) {
      await addDoc(collection(db, 'attendance'), record);
    }
  };

  const handleSendMessage = async (content: string, channelId: string, isAnnouncement = false) => {
    if (!state.currentUser) return;
    const msg: Partial<ChatMessage> = {
      choirId: state.currentUser.choirId,
      senderId: state.currentUser.id,
      channelId,
      content,
      timestamp: new Date().toISOString(),
      isAnnouncement
    };
    await addDoc(collection(db, 'messages'), msg);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6 text-center p-8">
        <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
        <div>
          <h2 className="text-white font-black uppercase tracking-widest text-sm mb-2">Connecting to Neural Core</h2>
          <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Establishing Secure Database Handshake</p>
        </div>
      </div>
    );
  }

  if (!state.currentUser) {
    return <Auth onLogin={() => true} onSignUp={() => {}} choirs={state.choirs} />;
  }

  if (state.currentUser.status === UserStatus.PENDING) {
    return <WaitingRoom user={state.currentUser} onLogout={handleLogout} />;
  }

  if (state.isAppLocked) {
    return <SecurityLock correctPin={state.settings.pinCode} onUnlock={() => setState(p => ({...p, isAppLocked: false}))} onLogout={handleLogout} />;
  }

  const currentChoir = state.choirs.find(c => c.id === state.currentUser?.choirId);

  return (
    <Layout 
      user={state.currentUser} 
      settings={state.settings}
      choirName={currentChoir?.name || "Choir Portal"}
      onUpdateSettings={updateSettings}
      onLogout={handleLogout}
      currentView={currentView}
      onNavigate={setCurrentView}
    >
      {(() => {
        switch(currentView) {
          case 'dashboard': return <Dashboard state={state} />;
          case 'training': return <Training state={state} onUpdateState={(upd) => setState(p => ({...p, ...upd}))} onUpdateSongs={() => {}} />;
          case 'chat': return <ChatRoom state={state} onSendMessage={handleSendMessage} />;
          case 'documents': return <DocumentsView state={state} onUpdateState={() => {}} />;
          case 'security': return <SecurityDashboard state={state} />;
          case 'choir-mgmt': return <ChoirManagement state={state} onUpdateUsers={handleUpdateUsers} />;
          case 'settings': return <SettingsView state={state} onUpdateSettings={updateSettings} />;
          case 'attendance': return <AttendanceMarking state={state} onSave={handleSaveAttendance} />;
          case 'reports': return <Reports state={state} />;
          case 'reminders': return <Reminders state={state} />;
          case 'reviews': return <ReviewCenter state={state} onUpdateRecording={() => {}} />;
          default: return <Dashboard state={state} />;
        }
      })()}
    </Layout>
  );
};

export default App;
