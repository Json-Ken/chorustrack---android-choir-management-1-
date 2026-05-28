
export enum UserRole {
  ADMIN = 'ADMIN',
  LEADER = 'LEADER',
  MEMBER = 'MEMBER',
  TRAINER = 'TRAINER'
}

export enum UserStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  BANNED = 'BANNED'
}

export enum AttendanceStatus {
  ATTENDED = 'ATTENDED',
  CAME_LATE = 'CAME_LATE',
  SICK = 'SICK',
  ABSENT_WITH_APOLOGY = 'ABSENT_WITH_APOLOGY',
  ABSENT = 'ABSENT'
}

export enum VoiceType {
  SOPRANO = 'Soprano',
  ALTO = 'Alto',
  TENOR = 'Tenor',
  BASS = 'Bass'
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other'
}

export enum MeetingType {
  REHEARSAL = 'REHEARSAL',
  SERVICE = 'SERVICE',
  MEETING = 'MEETING'
}

export enum AppearanceTheme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system'
}

export enum FontSize {
  SMALL = 'text-xs',
  MEDIUM = 'text-sm',
  LARGE = 'text-base',
  XLARGE = 'text-lg'
}

export type WallpaperType = 'none' | 'mesh' | 'indigo' | 'slate' | 'dots';

export interface Choir {
  id: string;
  name: string;
  inviteCode: string;
  description: string;
  location: string;
  logo?: string;
}

export interface User {
  id: string;
  choirId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  status: UserStatus;
  voiceType: VoiceType;
  createdAt: string;
  passportPhoto?: string;
  dateOfBirth?: string;
  gender?: Gender;
}

export interface SongAssignment {
  id: string;
  choirId: string;
  songId: string;
  targetVoices: (VoiceType | 'FULL')[];
  assignedKey: string;
  assignedTempo: number;
  assignedBy: string;
  assignedAt: string;
  dueDate?: string;
  notes?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  category: 'AUTH' | 'DATA' | 'SECURITY' | 'SYSTEM';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ipAddress: string;
}

export interface ChoirDocument {
  id: string;
  choirId: string;
  title: string;
  category: 'SHEET_MUSIC' | 'HANDBOOK' | 'LITURGY' | 'OTHER';
  fileType: 'PDF' | 'IMAGE' | 'DOC';
  uploadedBy: string;
  uploadedAt: string;
  size: string;
}

export interface ChatChannel {
  id: string;
  choirId: string;
  name: string;
  description: string;
  type: 'GLOBAL' | 'LEADERS' | 'TRAINERS' | 'VOICE';
  voiceType?: VoiceType;
}

export interface ChatMessage {
  id: string;
  choirId: string;
  senderId: string;
  channelId: string;
  content: string;
  timestamp: string;
  isAnnouncement?: boolean;
}

export interface Meeting {
  id: string;
  choirId: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  type: MeetingType;
  createdBy: string;
}

export interface Attendance {
  id: string;
  choirId: string;
  userId: string;
  meetingId: string;
  status: AttendanceStatus;
  timestamp: string;
}

export interface Song {
  id: string;
  choirId: string;
  title: string;
  description: string;
  defaultKey: string;
  defaultTempo: number;
  lyrics: string;
  notation?: string;
  voiceTracks: Record<VoiceType | 'FULL', string>;
}

export interface PracticeRecording {
  id: string;
  userId: string;
  songId: string;
  voiceType: VoiceType;
  audioBlob: Blob | null;
  submittedAt: string;
  reviewed: boolean;
  status?: 'PENDING' | 'APPROVED' | 'RETRY';
  trainerComment?: string;
  pitchScore?: number;
}

export interface AppSettings {
  dataSaver: boolean;
  lowResPhotos: boolean;
  theme: AppearanceTheme;
  fontSize: FontSize;
  wallpaper: WallpaperType;
  pinEnabled: boolean;
  pinCode: string;
  twoFactorEnabled: boolean;
  stealthMode: boolean;
}

export interface AppState {
  currentUser: User | null;
  choirs: Choir[];
  users: User[];
  meetings: Meeting[];
  attendance: Attendance[];
  songs: Song[];
  assignments: SongAssignment[];
  recordings: PracticeRecording[];
  messages: ChatMessage[];
  documents: ChoirDocument[];
  logs: AuditLog[];
  settings: AppSettings;
  isAppLocked: boolean;
}
