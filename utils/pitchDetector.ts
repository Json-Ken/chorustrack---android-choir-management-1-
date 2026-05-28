
/**
 * A specialized Pitch Detection utility for ChorusTrack
 * Implementing Autocorrelation (ACF) for fundamental frequency extraction.
 */

export const noteToFreq = (note: string): number => {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = parseInt(note.slice(-1));
  const key = note.slice(0, -1);
  const semi = notes.indexOf(key);
  return 440 * Math.pow(2, (semi - 9 + (octave - 4) * 12) / 12);
};

export const freqToNote = (freq: number): string => {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const h = Math.round(12 * Math.log2(freq / 440) + 57);
  const octave = Math.floor(h / 12);
  const n = h % 12;
  return notes[n] + octave;
};

export const getPitch = (buffer: Float32Array, sampleRate: number): number | null => {
  const SIZE = buffer.length;
  let rms = 0;

  for (let i = 0; i < SIZE; i++) {
    const val = buffer[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.01) return null; // Too quiet

  let r1 = 0, r2 = SIZE - 1, thres = 0.2;
  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buffer[i]) < thres) { r1 = i; break; }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buffer[SIZE - i]) < thres) { r2 = SIZE - i; break; }
  }

  const buf = buffer.slice(r1, r2);
  const L = buf.length;
  const c = new Float32Array(L).fill(0);
  for (let i = 0; i < L; i++) {
    for (let j = 0; j < L - i; j++) {
      c[i] = c[i] + buf[j] * buf[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;
  let maxval = -1, maxpos = -1;
  for (let i = d; i < L; i++) {
    if (c[i] > maxval) {
      maxval = c[i];
      maxpos = i;
    }
  }

  let T0 = maxpos;
  const x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  return sampleRate / T0;
};

export const calculateCentsOff = (actualFreq: number, targetFreq: number): number => {
  return 1200 * Math.log2(actualFreq / targetFreq);
};
