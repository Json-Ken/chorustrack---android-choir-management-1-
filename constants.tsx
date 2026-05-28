
import { UserRole, VoiceType, AttendanceStatus, MeetingType, User, Meeting, Song, ChatMessage, ChoirDocument, Choir, UserStatus } from './types';

export const STATUS_WEIGHTS = {
  [AttendanceStatus.ATTENDED]: 1.0,
  [AttendanceStatus.CAME_LATE]: 0.5,
  [AttendanceStatus.SICK]: 0.0,
  [AttendanceStatus.ABSENT_WITH_APOLOGY]: 0.0,
  [AttendanceStatus.ABSENT]: 0.0,
};

export const STATUS_COLORS = {
  [AttendanceStatus.ATTENDED]: '#10b981', 
  [AttendanceStatus.CAME_LATE]: '#f59e0b', 
  [AttendanceStatus.SICK]: '#6366f1', 
  [AttendanceStatus.ABSENT_WITH_APOLOGY]: '#94a3b8', 
  [AttendanceStatus.ABSENT]: '#ef4444', 
};

export const MOCK_CHOIRS: Choir[] = [
  { id: 'c1', name: 'Harmonix Ensemble', inviteCode: 'SING-2024', description: 'Metropolitan classical ensemble.', location: 'Downtown City Cathedral' },
  { id: 'c2', name: 'Valley Gospel Choir', inviteCode: 'GOSPEL-77', description: 'Energetic gospel and contemporary.', location: 'Valley Community Center' }
];

export const MOCK_USERS: User[] = [
  { id: '1', choirId: 'c1', fullName: 'John Admin', email: 'admin@chorus.com', phoneNumber: '555-0101', role: UserRole.ADMIN, status: UserStatus.ACTIVE, voiceType: VoiceType.TENOR, createdAt: '2023-01-01' },
  { id: '2', choirId: 'c1', fullName: 'Sarah Leader', email: 'sarah@chorus.com', phoneNumber: '555-0102', role: UserRole.LEADER, status: UserStatus.ACTIVE, voiceType: VoiceType.SOPRANO, createdAt: '2023-01-05' },
  { id: '3', choirId: 'c1', fullName: 'Mark Member', email: 'mark@chorus.com', phoneNumber: '555-0103', role: UserRole.MEMBER, status: UserStatus.ACTIVE, voiceType: VoiceType.BASS, createdAt: '2023-01-10' },
  { id: '4', choirId: 'c2', fullName: 'Gospel Alice', email: 'alice@gospel.com', phoneNumber: '555-0900', role: UserRole.ADMIN, status: UserStatus.ACTIVE, voiceType: VoiceType.SOPRANO, createdAt: '2023-05-15' },
  { id: '5', choirId: 'c1', fullName: 'Pending Peter', email: 'peter@test.com', phoneNumber: '555-9999', role: UserRole.MEMBER, status: UserStatus.PENDING, voiceType: VoiceType.BASS, createdAt: '2024-05-10' },
];

export const MOCK_MEETINGS: Meeting[] = [
  { id: 'm1', choirId: 'c1', title: 'Sunday Morning Service', date: '2023-10-01', time: '08:00', venue: 'Main Sanctuary', type: MeetingType.SERVICE, createdBy: '1' },
  { id: 'm2', choirId: 'c1', title: 'Mid-week Rehearsal', date: '2023-10-04', time: '18:30', venue: 'Choir Loft', type: MeetingType.REHEARSAL, createdBy: '1' },
];

export const MOCK_SONGS: Song[] = [
  {
    id: 's1',
    choirId: 'c1',
    title: 'Amazing Grace',
    description: 'Traditional hymn.',
    defaultKey: 'G4',
    defaultTempo: 80,
    lyrics: 'Amazing grace! How sweet the sound...',
    voiceTracks: { [VoiceType.SOPRANO]: '', [VoiceType.ALTO]: '', [VoiceType.TENOR]: '', [VoiceType.BASS]: '', 'FULL': '' }
  }
];

export const MOCK_DOCUMENTS: ChoirDocument[] = [
  { id: 'd1', choirId: 'c1', title: '2024 Handbook', category: 'HANDBOOK', fileType: 'PDF', uploadedBy: 'Admin', uploadedAt: '2023-12-01', size: '2.4 MB' }
];

// Added MOCK_MESSAGES to fix import error in App.tsx
export const MOCK_MESSAGES: ChatMessage[] = [
  { id: 'msg1', choirId: 'c1', senderId: '2', channelId: 'global', content: 'Welcome back everyone! Rehearsal tomorrow at 6pm.', timestamp: new Date().toISOString(), isAnnouncement: true },
  { id: 'msg2', choirId: 'c1', senderId: '1', channelId: 'global', content: 'Great, see you then.', timestamp: new Date().toISOString() },
];

export const PIANO_KEYS = [
  { note: 'C3', freq: 130.81, color: 'white' },
  { note: 'D3', freq: 146.83, color: 'white' },
  { note: 'E3', freq: 164.81, color: 'white' },
  { note: 'F3', freq: 174.61, color: 'white' },
  { note: 'G3', freq: 196.00, color: 'white' },
  { note: 'A3', freq: 220.00, color: 'white' },
  { note: 'B3', freq: 246.94, color: 'white' },
  { note: 'C4', freq: 261.63, color: 'white' },
];
