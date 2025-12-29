import { AmpSettings, GuitarSettings, EffectsChain } from '../types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  
  // Output Analysis (Visualizer)
  private outputAnalyser: AnalyserNode | null = null;
  
  // Tuner Analysis (Dedicated Clean Path)
  private tunerAnalyser: AnalyserNode | null = null;
  private tunerFilter: BiquadFilterNode | null = null;
  private tunerBuffer: Float32Array | null = null;

  private monitorGain: GainNode | null = null;

  // --- NODES ---
  private inputGain: GainNode | null = null;
  private gateNode: GainNode | null = null; 

  // SansAmp (Preamp)
  private sansAmpDrive: WaveShaperNode | null = null;
  private sansAmpLow: BiquadFilterNode | null = null;
  private sansAmpHigh: BiquadFilterNode | null = null;
  private sansAmpBlend: GainNode | null = null;
  private sansAmpDry: GainNode | null = null;

  // Boss FZ-2
  private fz2Drive: WaveShaperNode | null = null;
  private fz2Scoop: BiquadFilterNode | null = null;
  private fz2Gain: GainNode | null = null;
  private fz2Dry: GainNode | null = null;

  // Boss SYB-5
  private syb5Input: GainNode | null = null;
  private syb5Distortion: WaveShaperNode | null = null;
  private syb5Filter: BiquadFilterNode | null = null;
  private syb5Gain: GainNode | null = null;
  private syb5Dry: GainNode | null = null;

  // TC Corona
  private coronaSplit: GainNode | null = null;
  private coronaDelayL: DelayNode | null = null;
  private coronaDelayR: DelayNode | null = null;
  private coronaOsc: OscillatorNode | null = null;
  private coronaOscGain: GainNode | null = null;
  private coronaMix: GainNode | null = null;
  private coronaDry: GainNode | null = null;

  // Mesa M-2000
  private mesaPreamp: GainNode | null = null;
  private mesaTubeSim: WaveShaperNode | null = null;
  private mesaEqLow: BiquadFilterNode | null = null;
  private mesaEqMidCut: BiquadFilterNode | null = null;
  private mesaEqHigh: BiquadFilterNode | null = null;
  private mesaMaster: GainNode | null = null;

  // State
  private gateThreshold: number = 0.01;
  private gateAttack: number = 0.002;
  private gateRelease: number = 0.1;
  private isGateEnabled: boolean = true;
  private gateLoopId: number | null = null;

  constructor() { }

  private initContext() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)({
      latencyHint: 'interactive',
      sampleRate: 48000,
    });
    this.setupAudioGraph();
  }

  private setupAudioGraph() {
    if (!this.ctx) return;

    // 1. Output Analyser (For Visualizer - sees final sound)
    this.outputAnalyser = this.ctx.createAnalyser();
    this.outputAnalyser.fftSize = 2048;
    this.outputAnalyser.smoothingTimeConstant = 0.8;

    // 2. Tuner Setup (Dedicated path)
    this.tunerAnalyser = this.ctx.createAnalyser();
    // 16384 size gives ~340ms window at 48kHz, enough for very low frequencies (27Hz is ~37ms period)
    this.tunerAnalyser.fftSize = 16384; 
    this.tunerAnalyser.smoothingTimeConstant = 0; // No smoothing, we want raw data
    this.tunerBuffer = new Float32Array(this.tunerAnalyser.fftSize);
    
    // Tuner Filter: Aggressive Low Pass 220Hz
    // This isolates the fundamental of the bass (Open G is ~98Hz, High C ~130Hz)
    // Harmonics above 220Hz often confuse tuners on bass guitars.
    this.tunerFilter = this.ctx.createBiquadFilter();
    this.tunerFilter.type = 'lowpass';
    this.tunerFilter.frequency.value = 220; 
    this.tunerFilter.Q.value = 0.7;

    // Nodes Init
    this.inputGain = this.ctx.createGain();
    this.gateNode = this.ctx.createGain();
    
    // Wire Tuner Path: Input -> Filter -> Tuner Analyser
    this.inputGain.connect(this.tunerFilter);
    this.tunerFilter.connect(this.tunerAnalyser);

    // --- EFFECTS CHAIN SETUP ---
    // SansAmp
    this.sansAmpDrive = this.ctx.createWaveShaper();
    this.sansAmpDrive.curve = this.makeTubeCurve(10);
    this.sansAmpLow = this.ctx.createBiquadFilter(); 
    this.sansAmpLow.type = 'lowshelf'; this.sansAmpLow.frequency.value = 80;
    this.sansAmpHigh = this.ctx.createBiquadFilter();
    this.sansAmpHigh.type = 'highshelf'; this.sansAmpHigh.frequency.value = 3200;
    this.sansAmpBlend = this.ctx.createGain();
    this.sansAmpDry = this.ctx.createGain();

    // SYB-5
    this.syb5Input = this.ctx.createGain();
    this.syb5Distortion = this.ctx.createWaveShaper();
    this.syb5Distortion.curve = this.makeSquareCurve();
    this.syb5Filter = this.ctx.createBiquadFilter();
    this.syb5Filter.type = 'lowpass'; this.syb5Filter.Q.value = 8;
    this.syb5Gain = this.ctx.createGain();
    this.syb5Dry = this.ctx.createGain();

    // FZ-2
    this.fz2Drive = this.ctx.createWaveShaper();
    this.fz2Drive.curve = this.makeFuzzCurve(30);
    this.fz2Scoop = this.ctx.createBiquadFilter();
    this.fz2Scoop.type = 'notch'; this.fz2Scoop.frequency.value = 1000;
    this.fz2Gain = this.ctx.createGain();
    this.fz2Dry = this.ctx.createGain();

    // Corona
    this.coronaSplit = this.ctx.createGain();
    this.coronaDelayL = this.ctx.createDelay();
    this.coronaDelayR = this.ctx.createDelay();
    this.coronaOsc = this.ctx.createOscillator();
    this.coronaOscGain = this.ctx.createGain();
    this.coronaMix = this.ctx.createGain();
    this.coronaDry = this.ctx.createGain();

    this.coronaOsc.type = 'sine';
    this.coronaOsc.frequency.value = 0.5;
    this.coronaOsc.connect(this.coronaOscGain);
    this.coronaOscGain.connect(this.coronaDelayL.delayTime);
    const inv = this.ctx.createGain(); inv.gain.value = -1;
    this.coronaOscGain.connect(inv);
    inv.connect(this.coronaDelayR.delayTime);
    this.coronaOsc.start();

    // Mesa M-2000
    this.mesaPreamp = this.ctx.createGain();
    this.mesaTubeSim = this.ctx.createWaveShaper();
    this.mesaTubeSim.curve = this.makeTubeCurve(5);
    this.mesaEqLow = this.ctx.createBiquadFilter(); 
    this.mesaEqLow.type = 'lowshelf'; this.mesaEqLow.frequency.value = 100;
    this.mesaEqMidCut = this.ctx.createBiquadFilter();
    this.mesaEqMidCut.type = 'peaking'; this.mesaEqMidCut.frequency.value = 500; this.mesaEqMidCut.Q.value = 2.5;
    this.mesaEqHigh = this.ctx.createBiquadFilter();
    this.mesaEqHigh.type = 'highshelf'; this.mesaEqHigh.frequency.value = 4000;
    this.mesaMaster = this.ctx.createGain();

    this.monitorGain = this.ctx.createGain();

    // --- MAIN AUDIO ROUTING ---
    this.inputGain.connect(this.gateNode);

    // Gate -> SansAmp
    this.gateNode.connect(this.sansAmpDry);
    this.gateNode.connect(this.sansAmpDrive);
    this.sansAmpDrive.connect(this.sansAmpLow);
    this.sansAmpLow.connect(this.sansAmpHigh);
    this.sansAmpHigh.connect(this.sansAmpBlend);
    
    const sansAmpOut = this.ctx.createGain();
    this.sansAmpDry.connect(sansAmpOut);
    this.sansAmpBlend.connect(sansAmpOut);

    // -> SYB-5
    sansAmpOut.connect(this.syb5Dry);
    sansAmpOut.connect(this.syb5Input);
    this.syb5Input.connect(this.syb5Distortion);
    this.syb5Distortion.connect(this.syb5Filter);
    this.syb5Filter.connect(this.syb5Gain);

    const syb5Out = this.ctx.createGain();
    this.syb5Dry.connect(syb5Out);
    this.syb5Gain.connect(syb5Out);

    // -> FZ-2
    syb5Out.connect(this.fz2Dry);
    syb5Out.connect(this.fz2Drive);
    this.fz2Drive.connect(this.fz2Scoop);
    this.fz2Scoop.connect(this.fz2Gain);

    const fz2Out = this.ctx.createGain();
    this.fz2Dry.connect(fz2Out);
    this.fz2Gain.connect(fz2Out);

    // -> Corona
    fz2Out.connect(this.coronaDry);
    fz2Out.connect(this.coronaSplit);
    this.coronaSplit.connect(this.coronaDelayL);
    this.coronaSplit.connect(this.coronaDelayR);
    this.coronaDelayL.connect(this.coronaMix);
    this.coronaDelayR.connect(this.coronaMix);

    const pedalOut = this.ctx.createGain();
    this.coronaDry.connect(pedalOut);
    this.coronaMix.connect(pedalOut);

    // -> Amp
    pedalOut.connect(this.mesaPreamp);
    this.mesaPreamp.connect(this.mesaTubeSim);
    this.mesaTubeSim.connect(this.mesaEqLow);
    this.mesaEqLow.connect(this.mesaEqMidCut);
    this.mesaEqMidCut.connect(this.mesaEqHigh);
    this.mesaEqHigh.connect(this.mesaMaster);

    this.mesaMaster.connect(this.outputAnalyser); 
    this.mesaMaster.connect(this.monitorGain);
    this.monitorGain.connect(this.ctx.destination);

    this.startGateLoop();
  }

  async initInput(stream: MediaStream) {
    this.initContext();
    if (!this.ctx || !this.inputGain) return;
    if (this.sourceNode) this.sourceNode.disconnect();
    this.sourceNode = this.ctx.createMediaStreamSource(stream);
    this.sourceNode.connect(this.inputGain);
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  private startGateLoop() {
    if (this.gateLoopId) cancelAnimationFrame(this.gateLoopId);
    const loop = () => {
      if (this.outputAnalyser && this.gateNode && this.ctx && this.syb5Filter) {
        const bufferLength = this.outputAnalyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.outputAnalyser.getByteTimeDomainData(dataArray);

        let sum = 0;
        for(let i = 0; i < bufferLength; i++) {
            const x = (dataArray[i] - 128) / 128;
            sum += x * x;
        }
        const rms = Math.sqrt(sum / bufferLength);

        let targetGain = 1;
        if (this.isGateEnabled) {
            if (rms < this.gateThreshold) {
                targetGain = 0;
            }
        }

        const timeConstant = targetGain === 1 ? this.gateAttack : this.gateRelease;
        this.gateNode.gain.setTargetAtTime(targetGain, this.ctx.currentTime, timeConstant);

        if (this.syb5Gain && this.syb5Gain.gain.value > 0) {
           const baseFreq = 80;
           const sensitivity = 2500;
           const cutoff = baseFreq + (rms * sensitivity);
           this.syb5Filter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.05);
        }
      }
      this.gateLoopId = requestAnimationFrame(loop);
    };
    loop();
  }

  public updateEffects(chain: EffectsChain) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    this.gateThreshold = chain.gate.threshold * chain.gate.threshold * 0.05; 
    this.gateAttack = chain.gate.attack;
    this.gateRelease = chain.gate.release;
    this.isGateEnabled = chain.gate.enabled;

    if (this.sansAmpBlend && this.sansAmpLow) {
        const s = chain.sansAmp;
        if (s.enabled) {
            this.sansAmpDry.gain.setTargetAtTime(1 - s.params.blend, now, 0.1);
            this.sansAmpBlend.gain.setTargetAtTime(s.params.blend, now, 0.1);
            this.sansAmpDrive!.curve = this.makeTubeCurve(5 + (s.params.drive * 20)); 
            this.sansAmpLow.gain.setTargetAtTime((s.params.bass - 0.5) * 20, now, 0.1); 
            this.sansAmpHigh!.gain.setTargetAtTime((s.params.presence - 0.5) * 20, now, 0.1); 
        } else {
            this.sansAmpDry.gain.setTargetAtTime(1, now, 0.05);
            this.sansAmpBlend.gain.setTargetAtTime(0, now, 0.05);
        }
    }

    if (this.syb5Gain) {
        const s = chain.syb5;
        if (s.enabled) {
            this.syb5Gain.gain.setTargetAtTime(s.params.level, now, 0.05);
            this.syb5Dry!.gain.setTargetAtTime(1 - s.params.level, now, 0.05);
            this.syb5Filter!.Q.value = s.params.res * 15;
        } else {
            this.syb5Gain.gain.setTargetAtTime(0, now, 0.05);
            this.syb5Dry!.gain.setTargetAtTime(1, now, 0.05);
        }
    }

    if (this.fz2Gain) {
        const f = chain.fz2;
        if (f.enabled) {
            this.fz2Gain.gain.setTargetAtTime(1, now, 0.05);
            this.fz2Dry!.gain.setTargetAtTime(0, now, 0.05);
            this.fz2Drive!.curve = this.makeFuzzCurve(10 + f.params.gain * 50);
            const isScoop = f.params.mode > 0.5;
            this.fz2Scoop!.gain.setTargetAtTime(isScoop ? -25 : 5, now, 0.1);
        } else {
            this.fz2Gain.gain.setTargetAtTime(0, now, 0.05);
            this.fz2Dry!.gain.setTargetAtTime(1, now, 0.05);
        }
    }

    if (this.coronaMix) {
        const c = chain.corona;
        if (c.enabled) {
            this.coronaMix.gain.setTargetAtTime(c.params.fxLevel, now, 0.1);
            this.coronaDry!.gain.setTargetAtTime(1, now, 0.1);
            this.coronaOsc!.frequency.setTargetAtTime(c.params.speed * 5, now, 0.1);
            this.coronaOscGain!.gain.setTargetAtTime(c.params.depth * 0.003, now, 0.1); 
        } else {
            this.coronaMix.gain.setTargetAtTime(0, now, 0.05);
            this.coronaDry!.gain.setTargetAtTime(1, now, 0.05);
        }
    }
  }

  public updateAmpSettings(settings: AmpSettings) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.mesaPreamp) this.mesaPreamp.gain.setTargetAtTime(0.5 + (settings.gain * 0.2), now, 0.1);
      if (this.mesaEqLow) this.mesaEqLow.gain.setTargetAtTime((settings.bass - 5) * 3, now, 0.1);
      if (this.mesaEqMidCut) {
          const cutAmount = (10 - settings.graphicMid) * -2.5; 
          this.mesaEqMidCut.gain.setTargetAtTime(cutAmount, now, 0.1);
      }
      if (this.mesaEqHigh) this.mesaEqHigh.gain.setTargetAtTime((settings.treble - 5) * 3, now, 0.1);
      if (this.mesaMaster) this.mesaMaster.gain.setTargetAtTime(settings.master / 8, now, 0.1);
  }

  public setMonitor(enabled: boolean) {
    if (this.monitorGain && this.ctx) {
      this.monitorGain.gain.setTargetAtTime(enabled ? 1.0 : 0.0, this.ctx.currentTime, 0.05);
    }
  }

  public getDetectedNote() {
    if (!this.tunerAnalyser || !this.tunerBuffer || !this.ctx) return null;
    
    this.tunerAnalyser.getFloatTimeDomainData(this.tunerBuffer);
    const freq = this.detectPitch(this.tunerBuffer, this.ctx.sampleRate);
    
    if (freq === -1) return null;
    
    const noteNum = 12 * (Math.log(freq / 440) / Math.log(2)) + 69;
    const noteIndex = Math.round(noteNum);
    const detune = Math.floor((noteNum - noteIndex) * 100);
    const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    const noteName = notes[noteIndex % 12];
    
    return { note: noteName, detune, freq };
  }

  // Improved Pitch Detection using Squared Difference (similar to YIN)
  // Optimized for Bass (25Hz - 320Hz)
  private detectPitch(buf: Float32Array, sampleRate: number) {
    const SIZE = buf.length;
    let rms = 0;
    for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / SIZE);
    if (rms < 0.01) return -1; // Threshold

    // Range: 25Hz (Low B is ~30Hz, Low A ~27.5Hz) to 320Hz
    // This PREVENTS the 453Hz bug because we simply don't check lags that small
    const minPeriod = Math.floor(sampleRate / 320);
    const maxPeriod = Math.floor(sampleRate / 25);
    
    let bestPeriod = -1;
    let minDiff = Infinity;

    // Downsample step to save CPU while maintaining accuracy for low freqs
    const step = 2; 

    // Search for the global minimum difference
    for (let tau = minPeriod; tau < maxPeriod; tau++) {
        let currentDiff = 0;
        // Compare window
        const limit = Math.floor(SIZE / 2);
        for (let i = 0; i < limit; i += step) {
            const delta = buf[i] - buf[i + tau];
            currentDiff += delta * delta; 
        }
        
        if (currentDiff < minDiff) {
            minDiff = currentDiff;
            bestPeriod = tau;
        }
    }

    if (bestPeriod === -1) return -1;

    // Parabolic Interpolation for better precision
    // We calculate neighbors with step=1 for accuracy
    const calcDiff = (tau: number) => {
         let s = 0;
         const l = Math.floor(SIZE/2);
         for(let i=0; i<l; i+=2) { // keep step 2 for speed, consistent with search
             const d = buf[i] - buf[i+tau];
             s += d*d;
         }
         return s;
    };

    const y1 = minDiff;
    const y0 = calcDiff(bestPeriod - 1);
    const y2 = calcDiff(bestPeriod + 1);

    const fit = (y0 - y2) / (2 * (y0 - 2 * y1 + y2));
    const refinedPeriod = bestPeriod - fit;

    return sampleRate / refinedPeriod;
  }

  // Helper Curves
  private makeTubeCurve(k: number) {
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  private makeFuzzCurve(amount: number) {
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    for (let i = 0; i < n_samples; ++i) {
      let x = (i * 2) / n_samples - 1;
      if (x > 0.6) x = 0.6;
      if (x < -0.5) x = -0.5;
      curve[i] = x * amount;
    }
    return curve;
  }

  private makeSquareCurve() {
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = x > 0 ? 0.8 : -0.8;
    }
    return curve;
  }

  updateGuitarSettings(settings: GuitarSettings) { }
  playNote(frequency: number, guitarSettings: GuitarSettings) { 
     this.initContext();
     if (!this.ctx || !this.inputGain) return;
     const osc = this.ctx.createOscillator();
     const noteGain = this.ctx.createGain();
     osc.type = 'sawtooth';
     osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
     const now = this.ctx.currentTime;
     noteGain.gain.setValueAtTime(0, now);
     noteGain.gain.linearRampToValueAtTime(guitarSettings.volume/10, now + 0.01);
     noteGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
     osc.connect(noteGain);
     noteGain.connect(this.inputGain);
     osc.start(now);
     osc.stop(now + 1.0);
     if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  
  getAnalyser() { return this.outputAnalyser; }
}

export const audioEngine = new AudioEngine();
