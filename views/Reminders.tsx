
import React, { useState } from 'react';
import { AppState, Meeting, User } from '../types';
import { Send, History, CheckSquare, Square, MessageCircle, AlertCircle } from 'lucide-react';

interface RemindersProps {
  state: AppState;
}

const Reminders: React.FC<RemindersProps> = ({ state }) => {
  const [selectedMeetingId, setSelectedMeetingId] = useState(state.meetings[0]?.id || '');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [messageTemplate, setMessageTemplate] = useState('Hello {Name}, reminder for {Meeting Title} on {Date} at {Time}. Venue: {Venue}. Be on time!');
  const [isSending, setIsSending] = useState(false);

  const selectedMeeting = state.meetings.find(m => m.id === selectedMeetingId);

  const toggleUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const toggleAll = () => {
    setSelectedUsers(prev => prev.length === state.users.length ? [] : state.users.map(u => u.id));
  };

  const handleSend = () => {
    setIsSending(true);
    setTimeout(() => {
      alert(`SMS Reminders sent to ${selectedUsers.length} members!`);
      setIsSending(false);
      setSelectedUsers([]);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Compose View */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <MessageCircle size={20} className="text-indigo-600" />
            Compose Reminder
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Choose Meeting</label>
              <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={selectedMeetingId}
                onChange={(e) => setSelectedMeetingId(e.target.value)}
              >
                {state.meetings.map(m => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Message Content</label>
              <textarea 
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 h-32 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
              />
              <p className="mt-2 text-[10px] text-slate-400">Placeholders: {"{Name}, {Meeting Title}, {Date}, {Time}, {Venue}"}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-600 uppercase mb-2">Preview (Sample)</h4>
              <p className="text-sm text-slate-600 italic">
                "Hello {state.users[0]?.fullName}, reminder for {selectedMeeting?.title} on {selectedMeeting?.date} at {selectedMeeting?.time}. Venue: {selectedMeeting?.venue}. Be on time!"
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSend}
          disabled={selectedUsers.length === 0 || isSending}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-200 transition-all"
        >
          {isSending ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Send size={20} />
              Send to {selectedUsers.length} Members
            </>
          )}
        </button>
      </div>

      {/* Recipient Selector */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800">Recipients</h3>
          <button 
            onClick={toggleAll}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 px-3 py-1 bg-indigo-50 rounded"
          >
            {selectedUsers.length === state.users.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto max-h-[600px]">
          <table className="w-full text-left">
            <tbody className="divide-y divide-slate-100">
              {state.users.map(user => (
                <tr 
                  key={user.id} 
                  className={`hover:bg-slate-50 transition-colors cursor-pointer ${selectedUsers.includes(user.id) ? 'bg-indigo-50/50' : ''}`}
                  onClick={() => toggleUser(user.id)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      {selectedUsers.includes(user.id) ? (
                        <CheckSquare className="text-indigo-600" size={20} />
                      ) : (
                        <Square className="text-slate-300" size={20} />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{user.fullName}</p>
                        <p className="text-xs text-slate-500">{user.phoneNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-500">
                      {user.voiceType}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2 text-slate-500">
          <AlertCircle size={14} />
          <span className="text-[10px] font-medium uppercase tracking-wider">SMS rates may apply based on carrier</span>
        </div>
      </div>
    </div>
  );
};

export default Reminders;
