
import { VoiceType, Song } from '../types';

const DB_NAME = 'ChorusTrackOffline';
const DB_VERSION = 3;
const STORE_SONGS_AUDIO = 'songs_audio';
const STORE_SONGS_METADATA = 'songs_metadata';
const STORE_RECORDINGS = 'pending_recordings';

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event: any) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SONGS_AUDIO)) {
        db.createObjectStore(STORE_SONGS_AUDIO);
      }
      if (!db.objectStoreNames.contains(STORE_SONGS_METADATA)) {
        db.createObjectStore(STORE_SONGS_METADATA, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_RECORDINGS)) {
        db.createObjectStore(STORE_RECORDINGS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// Song Metadata (Lyrics, Title, etc.)
export const saveSongMetadata = async (song: Song) => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_SONGS_METADATA, 'readwrite');
    const request = transaction.objectStore(STORE_SONGS_METADATA).put(song);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllOfflineSongs = async (): Promise<Song[]> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_SONGS_METADATA, 'readonly');
    const request = transaction.objectStore(STORE_SONGS_METADATA).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve([]);
  });
};

// Audio Blobs
export const saveAudioOffline = async (songId: string, voice: VoiceType | 'FULL', blob: Blob) => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_SONGS_AUDIO, 'readwrite');
    const key = `${songId}_${voice}`;
    const request = transaction.objectStore(STORE_SONGS_AUDIO).put(blob, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getOfflineAudio = async (songId: string, voice: VoiceType | 'FULL'): Promise<Blob | null> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_SONGS_AUDIO, 'readonly');
    const key = `${songId}_${voice}`;
    const request = transaction.objectStore(STORE_SONGS_AUDIO).get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => resolve(null);
  });
};

export const deleteOfflineSong = async (songId: string) => {
  const db = await initDB();
  const transaction = db.transaction([STORE_SONGS_AUDIO, STORE_SONGS_METADATA], 'readwrite');
  
  // Delete metadata
  transaction.objectStore(STORE_SONGS_METADATA).delete(songId);
  
  // Delete all voice tracks (this is a simplified loop)
  const voices = ['FULL', VoiceType.SOPRANO, VoiceType.ALTO, VoiceType.TENOR, VoiceType.BASS];
  const audioStore = transaction.objectStore(STORE_SONGS_AUDIO);
  voices.forEach(v => audioStore.delete(`${songId}_${v}`));
};

// Pending Recordings
export const savePendingRecording = async (recording: any) => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_RECORDINGS, 'readwrite');
    const request = transaction.objectStore(STORE_RECORDINGS).add(recording);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getPendingRecordings = async (): Promise<any[]> => {
  const db = await initDB();
  return new Promise((resolve) => {
    const transaction = db.transaction(STORE_RECORDINGS, 'readonly');
    const request = transaction.objectStore(STORE_RECORDINGS).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve([]);
  });
};

export const clearPendingRecording = async (id: string) => {
  const db = await initDB();
  const transaction = db.transaction(STORE_RECORDINGS, 'readwrite');
  transaction.objectStore(STORE_RECORDINGS).delete(id);
};
