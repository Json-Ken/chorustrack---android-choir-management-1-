
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AppState, ChatChannel, ChatMessage, UserRole, VoiceType } from '../types';
import { 
  Send, 
  Users, 
  Hash, 
  Shield, 
  Mic2, 
  Search, 
  Smile, 
  Paperclip, 
  Megaphone, 
  X, 
  MessageSquare, 
  Mail, 
  PhoneCall, 
  CheckCircle2,
  Loader2,
  Lock,
  Download,
  ShieldCheck
} from 'lucide-react';

interface ChatRoomProps {
  state: AppState;
  onSendMessage: (content: string, channelId: string, isAnnouncement?: boolean, broadcast?: any) => void;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ state, onSendMessage }) => {
  const [activeChannelId, setActiveChannelId] = useState<string>('global');
  const [newMessage, setNewMessage] = useState('');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [loadedPhotos, setLoadedPhotos] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const choirId = state.currentUser?.choirId || '';
  const channels: ChatChannel[] = [
    { id: 'global', choirId, name: 'General Platform', description: 'Announcements for all members', type: 'GLOBAL' },
    { id: 'leaders', choirId, name: 'Leaders Hub', description: 'Coordination for leaders and admins', type: 'LEADERS' },
    { id: 'trainers', choirId, name: 'Trainers Lounge', description: 'Music training and pedagogy', type: 'TRAINERS' },
    { id: 'soprano', choirId, name: 'Soprano Section', description: 'Practice for high voices', type: 'VOICE', voiceType: VoiceType.SOPRANO },
    { id: 'alto', choirId, name: 'Alto Section', description: 'Practice for mid voices', type: 'VOICE', voiceType: VoiceType.ALTO },
    { id: 'tenor', choirId, name: 'Tenor Section', description: 'Practice for high male voices', type: 'VOICE', voiceType: VoiceType.TENOR },
    { id: 'bass', choirId, name: 'Bass Section', description: 'Practice for low voices', type: 'VOICE', voiceType: VoiceType.BASS },
  ];

  const canBroadcast = state.currentUser?.role === UserRole.ADMIN || state.currentUser?.role === UserRole.LEADER;

  const accessibleChannels = channels.filter(channel => {
    const role = state.currentUser?.role;
    const userVoice = state.currentUser?.voiceType;

    if (channel.type === 'GLOBAL') return true;
    if (channel.type === 'LEADERS') return role === UserRole.ADMIN || role === UserRole.LEADER;
    if (channel.type === 'TRAINERS') return role === UserRole.ADMIN || role === UserRole.TRAINER;
    if (channel.type === 'VOICE') {
      return role === UserRole.ADMIN || role === UserRole.TRAINER || userVoice === channel.voiceType;
    }
    return false;
  });

  const activeChannel = channels.find(c => c.id === activeChannelId) || channels[0];
  
  const filteredMessages = useMemo(() => {
    const channelMsgs = state.messages.filter(m => m.channelId === activeChannelId);
    if (!searchQuery.trim()) return channelMsgs;
    return channelMsgs.filter(m => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [state.messages, activeChannelId, searchQuery]);

  useEffect(() => {
    if (scrollRef.current && !searchQuery) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredMessages.length, activeChannelId, searchQuery]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onSendMessage(newMessage, activeChannelId);
    setNewMessage('');
    setSearchQuery('');
    setIsSearchActive(false);
  };

  const requestPhotoLoad = (userId: string) => {
    setLoadedPhotos(prev => new Set(prev).add(userId));
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'GLOBAL': return <Users size={18} />;
      case 'LEADERS': return <Shield size={18} />;
      case 'TRAINERS': return <Mic2 size={18} />;
      default: return <Hash size={18} />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-12rem)] md:h-[calc(100vh-14rem)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Channel Sidebar */}
      <div className="w-full lg:w-72 flex flex-col gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm p-6 overflow-hidden flex flex-col h-full">
          <div className="flex items-center justify-between mb-6 px-2">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure Rooms</h3>
             {canBroadcast && (
               <button 
                 onClick={() => setShowBroadcastModal(true)}
                 className="p-2 bg-indigo-50 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
               >
                 <Megaphone size={14} />
               </button>
             )}
          </div>
          <div className="space-y-1 overflow-y-auto scrollbar-hide pr-1">
            {accessibleChannels.map(channel => (
              <button
                key={channel.id}
                onClick={() => {
                  setActiveChannelId(channel.id);
                  setSearchQuery('');
                  setIsSearchActive(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all group ${
                  activeChannelId === channel.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-600'
                }`}
              >
                <div className={`${activeChannelId === channel.id ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'}`}>
                  {getChannelIcon(channel.type)}
                </div>
                <span className="font-bold text-xs uppercase tracking-tight truncate">{channel.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Chat Header */}
        <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/20">
          {!isSearchActive ? (
            <div className="flex items-center gap-4 animate-in slide-in-from-left duration-200">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center">
                {getChannelIcon(activeChannel.type)}
              </div>
              <div>
                <h4 className="font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{activeChannel.name}</h4>
                <div className="flex items-center gap-2">
                   <ShieldCheck size={10} className="text-emerald-500" />
                   <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">End-to-End Encrypted</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center gap-4 animate-in slide-in-from-right duration-200">
              <Search size={18} className="text-indigo-600" />
              <input 
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages in this room..."
                className="flex-1 bg-transparent border-none outline-none text-sm font-bold text-slate-900 dark:text-white"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                setIsSearchActive(!isSearchActive);
                if (isSearchActive) setSearchQuery('');
              }}
              className={`p-3 transition-colors ${isSearchActive ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}
            >
              {isSearchActive ? <X size={20} /> : <Search size={20} />}
            </button>
          </div>
        </div>

        {/* Messages List */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-hide bg-slate-50/20 dark:bg-slate-950/20"
        >
          {filteredMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center opacity-30">
               {searchQuery ? (
                 <>
                   <Search size={48} className="text-slate-400 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">No matching messages found</p>
                 </>
               ) : (
                 <>
                   <ShieldCheck size={48} className="text-indigo-600 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Secure conversation started</p>
                   <p className="text-[8px] font-bold text-slate-500 uppercase">Messages are encrypted locally</p>
                 </>
               )}
            </div>
          )}
          {filteredMessages.map((msg, i) => {
            const sender = state.users.find(u => u.id === msg.senderId);
            const isMe = msg.senderId === state.currentUser?.id;
            const photoAvailable = sender?.passportPhoto && (!state.settings.dataSaver || loadedPhotos.has(sender.id));
            
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`flex gap-3 max-w-[85%] md:max-w-[70%] ${isMe ? 'flex-row-reverse' : ''}`}>
                  <div 
                    onClick={() => requestPhotoLoad(sender?.id || '')}
                    className="w-10 h-10 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 flex-shrink-0 border-2 border-white dark:border-slate-800 shadow-sm mt-auto cursor-pointer group/photo"
                  >
                    {photoAvailable ? (
                      <img src={sender.passportPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center relative">
                        <span className="font-black text-indigo-600 dark:text-indigo-400 text-xs">{sender?.fullName[0]}</span>
                      </div>
                    )}
                  </div>
                  <div>
                    {!isMe && (
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                        {sender?.fullName}
                      </p>
                    )}
                    <div className={`px-5 py-3.5 rounded-[1.5rem] shadow-sm text-sm font-medium leading-relaxed ${
                      isMe 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700 rounded-bl-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-50 dark:border-slate-800">
          <form onSubmit={handleSend} className="relative flex items-center gap-3">
            <button type="button" className="p-3 text-slate-300 hover:text-indigo-600 transition-colors"><Paperclip size={20} /></button>
            <div className="flex-1 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Secure message..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-[2rem] pl-6 pr-12 py-4 focus:ring-4 focus:ring-indigo-500/10 outline-none font-bold text-sm transition-all focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <button 
              type="submit"
              disabled={!newMessage.trim()}
              className="p-4 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-30"
            >
              <span className="sr-only">Send message</span>
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
