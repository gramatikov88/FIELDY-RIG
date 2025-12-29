import { StringConfig } from './types';

// Fieldy Tuning: A Standard (A-D-G-C-F)
export const TUNING: StringConfig[] = [
  { note: 'F', octave: 2, baseFreq: 87.31 }, // 1st String (High)
  { note: 'C', octave: 2, baseFreq: 65.41 }, // 2nd String
  { note: 'G', octave: 1, baseFreq: 49.00 }, // 3rd String
  { note: 'D', octave: 1, baseFreq: 36.71 }, // 4th String
  { note: 'A', octave: 0, baseFreq: 27.50 }, // 5th String (Low A)
];

export const FRETS_COUNT = 15;

export const DEFAULT_AMP_SETTINGS = {
  gain: 4, // Reduced for cleaner signal
  bass: 8,
  midFreq: 400,
  midLevel: -8, // Scoop
  graphicMid: 0, // EQ Cut
  treble: 7,
  master: 6, 
};

export const DEFAULT_GUITAR_SETTINGS = {
  volume: 10,
  balance: 0.5,
  trebleBoost: 0.8,
  bassBoost: 0.8,
  midFrequency: 0.5,
};
