export interface StringConfig {
  note: string;
  octave: number;
  baseFreq: number;
}

export interface AmpSettings {
  gain: number;
  bass: number;
  graphicMid: number; // 18-band EQ mid section
  treble: number;
  master: number;
}

export interface GuitarSettings {
  volume: number;
  balance: number;
  trebleBoost: number;
  bassBoost: number;
  midFrequency: number;
}

export interface PedalSettings {
  enabled: boolean;
  params: Record<string, number>;
}

export interface EffectsChain {
  gate: {
    enabled: boolean;
    threshold: number;
    attack: number;
    release: number;
  };
  sansAmp: PedalSettings; // Tech 21 Bass Driver DI
  syb5: PedalSettings;    // Boss SYB-5 Bass Synth
  fz2: PedalSettings;     // Boss FZ-2 Hyper Fuzz
  corona: PedalSettings;  // TC Electronic Corona Chorus
}
