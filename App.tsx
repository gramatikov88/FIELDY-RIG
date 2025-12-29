import React, { useState, useEffect } from 'react';
import AmpSimulator from './components/AmpSimulator';
import Visualizer from './components/Visualizer';
import Tuner from './components/Tuner';
import GuitarControls from './components/GuitarControls';
import Pedal from './components/Pedal';
import Cabinet from './components/Cabinet';
import Knob from './components/Knob';
import { DEFAULT_GUITAR_SETTINGS, DEFAULT_AMP_SETTINGS } from './constants';
import { AmpSettings, GuitarSettings, EffectsChain } from './types';
import { audioEngine } from './services/AudioEngine';
import { Mic, Zap, Volume2, VolumeX, ArrowDown, Power } from 'lucide-react';

const App: React.FC = () => {
  // M-2000 Settings
  const [ampSettings, setAmpSettings] = useState<AmpSettings>(DEFAULT_AMP_SETTINGS);

  const [guitarSettings, setGuitarSettings] = useState<GuitarSettings>(DEFAULT_GUITAR_SETTINGS);
  const [isStarted, setIsStarted] = useState(false);
  const [isMonitoring, setIsMonitoring] = useState(true);
  
  // New Effects Chain - Adjusted defaults for Noise Gate
  const [fxChain, setFxChain] = useState<EffectsChain>({
      gate: { enabled: true, threshold: 0.15, attack: 0.005, release: 0.1 }, // Lowered default threshold (was 0.5)
      sansAmp: { 
          enabled: true, 
          params: { drive: 0.6, blend: 0.8, bass: 0.7, presence: 0.8 } 
      },
      syb5: { 
          enabled: false, 
          params: { level: 0.8, direct: 0.0, res: 0.5 } 
      },
      fz2: { 
          enabled: false, 
          params: { gain: 0.7, mode: 1 } 
      },
      corona: { 
          enabled: false, 
          params: { speed: 0.3, depth: 0.4, fxLevel: 0.5 } 
      }
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => { audioEngine.updateAmpSettings(ampSettings); }, [ampSettings]);
  useEffect(() => { audioEngine.updateGuitarSettings(guitarSettings); }, [guitarSettings]);
  useEffect(() => { audioEngine.setMonitor(isMonitoring); }, [isMonitoring]);
  useEffect(() => { audioEngine.updateEffects(fxChain); }, [fxChain]);

  const updateFx = (type: keyof EffectsChain, param: string, val: number) => {
      setFxChain(prev => {
          if (type === 'gate') {
              return { ...prev, gate: { ...prev.gate, [param]: val } };
          }
          return {
              ...prev,
              [type]: { ...prev[type as keyof Omit<EffectsChain, 'gate'>], params: { ...prev[type as keyof Omit<EffectsChain, 'gate'>].params, [param]: val } }
          };
      });
  };

  const toggleFx = (type: keyof Omit<EffectsChain, 'gate'>) => {
      setFxChain(prev => ({
          ...prev,
          [type]: { ...prev[type], enabled: !prev[type].enabled }
      }));
  };
  
  const toggleGate = () => {
      setFxChain(prev => ({ ...prev, gate: { ...prev.gate, enabled: !prev.gate.enabled }}));
  };

  const handleStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false, latency: 0 } as any
      });
      await audioEngine.initInput(stream);
      audioEngine.updateAmpSettings(ampSettings);
      audioEngine.updateEffects(fxChain);
      setIsStarted(true);
    } catch (err) {
      setError("Микрофонът е блокиран. Разрешете достъп.");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-200 font-sans selection:bg-k5-gold pb-20 overflow-x-hidden">
      
      {/* --- HEADER --- */}
      <header className="border-b border-gray-800 bg-black/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="text-k5-gold" size={24} />
            <h1 className="text-2xl font-metal text-white tracking-widest hidden md:block">FIELDY <span className="text-k5-gold">RIG v2.0</span></h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
             {isStarted && (
                <button onClick={() => setIsMonitoring(!isMonitoring)} className={`flex items-center gap-2 px-3 py-1 rounded border ${isMonitoring ? 'border-green-600 text-green-400' : 'border-red-600 text-red-400'}`}>
                  {isMonitoring ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
             )}
             {!isStarted && (
               <button onClick={handleStart} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded font-bold hover:bg-red-700 shadow-glow animate-pulse">
                 <Mic size={18} /> ENABLE INPUT
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-8 flex flex-col gap-10">
        
        {/* --- AMP HEAD (MESA M-2000) --- */}
        <section className="relative z-30">
           <div className="text-center mb-2"><span className="text-xs text-gray-500 tracking-[0.3em]">AMPLIFICATION SYSTEM</span></div>
           <AmpSimulator settings={ampSettings} setSettings={setAmpSettings} />
        </section>

        {/* --- RACK UNIT (TUNER + VISUALIZER + GATE) --- */}
        <section className="bg-gray-900 border-x-4 border-gray-700 rounded p-1 shadow-2xl relative z-20 mx-auto max-w-4xl w-full">
            <div className="flex flex-col h-full bg-[#111] p-2 gap-2">
                {/* Rack Item 1: TUNER */}
                <div className="w-full">
                    <Tuner />
                </div>
                <div className="flex flex-col md:flex-row gap-2 h-full">
                    {/* Visualizer */}
                    <div className="flex-grow bg-black border-4 border-gray-800 rounded relative min-h-[150px]">
                        {isStarted ? <Visualizer /> : <div className="flex items-center justify-center h-full text-gray-700 font-mono text-xs">OFFLINE</div>}
                    </div>
                    {/* Gate */}
                    <div className="w-full md:w-64 bg-[#222] border-l-4 border-gray-800 p-4 flex flex-col justify-between items-center relative">
                        <button 
                            onClick={toggleGate} 
                            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center border transition-all shadow-lg ${fxChain.gate.enabled ? 'bg-green-900 border-green-500 text-green-400 shadow-[0_0_10px_rgba(0,255,0,0.3)]' : 'bg-gray-800 border-gray-600 text-gray-500'}`}
                        >
                            <Power size={14} />
                        </button>
                        <span className="text-[10px] text-green-500 font-mono tracking-widest mb-4 border-b border-green-900 w-full text-center py-2">NOISE SUPPRESSOR</span>
                        <div className={`flex gap-2 transition-opacity duration-300 ${fxChain.gate.enabled ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                            <Knob label="Thresh" value={fxChain.gate.threshold} min={0} max={1} onChange={(v) => updateFx('gate', 'threshold', v)} size="sm" color="text-gray-400" />
                            <Knob label="Rel" value={fxChain.gate.release} min={0.05} max={1} onChange={(v) => updateFx('gate', 'release', v)} size="sm" color="text-gray-400" />
                        </div>
                    </div>
                </div>
            </div>
            {/* Rack Ears */}
            <div className="absolute top-4 left-2 w-1 h-32 bg-black rounded"></div>
            <div className="absolute top-4 right-2 w-1 h-32 bg-black rounded"></div>
        </section>

        {/* --- CABLES --- */}
        <div className="flex justify-center -my-6 relative z-0 opacity-50">
            <div className="w-2 h-20 bg-gray-800 border-x border-gray-600"></div>
        </div>

        {/* --- PEDALBOARD --- */}
        <section className="bg-[#1a1a1a] p-8 rounded-xl border-t-8 border-b-8 border-gray-800 shadow-2xl relative z-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
           <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 px-4 py-1 rounded text-xs font-mono text-gray-400 border border-gray-600">EFFECTS CHAIN</div>
           
           <div className="flex flex-wrap justify-center items-end gap-6 md:gap-8">
              
              {/* 1. SansAmp (Preamp) */}
              <Pedal 
                 name="SANSAMP" 
                 type="sansamp" 
                 color="bg-black" 
                 enabled={fxChain.sansAmp.enabled} 
                 onToggle={() => toggleFx('sansAmp')}
                 controls={[
                     { label: 'Drive', value: fxChain.sansAmp.params.drive, min: 0, max: 1, onChange: (v) => updateFx('sansAmp', 'drive', v) },
                     { label: 'Pres', value: fxChain.sansAmp.params.presence, min: 0, max: 1, onChange: (v) => updateFx('sansAmp', 'presence', v) },
                     { label: 'Bass', value: fxChain.sansAmp.params.bass, min: 0, max: 1, onChange: (v) => updateFx('sansAmp', 'bass', v) },
                     { label: 'Blend', value: fxChain.sansAmp.params.blend, min: 0, max: 1, onChange: (v) => updateFx('sansAmp', 'blend', v) }
                 ]}
              />

              <ArrowDown className="text-gray-700 rotate-[-90deg] self-center hidden md:block" />

              {/* 2. SYB-5 (Synth) */}
              <Pedal 
                 name="SYB-5 SYNTH" 
                 type="boss" 
                 color="bg-gray-300" 
                 enabled={fxChain.syb5.enabled} 
                 onToggle={() => toggleFx('syb5')}
                 controls={[
                     { label: 'Level', value: fxChain.syb5.params.level, min: 0, max: 1, onChange: (v) => updateFx('syb5', 'level', v) },
                     { label: 'Res', value: fxChain.syb5.params.res, min: 0, max: 1, onChange: (v) => updateFx('syb5', 'res', v) }
                 ]}
              />
              
              <ArrowDown className="text-gray-700 rotate-[-90deg] self-center hidden md:block" />

              {/* 3. FZ-2 (Fuzz) */}
              <Pedal 
                 name="FZ-2 FUZZ" 
                 type="boss" 
                 color="bg-orange-600 text-black" 
                 enabled={fxChain.fz2.enabled} 
                 onToggle={() => toggleFx('fz2')}
                 controls={[
                     { label: 'Gain', value: fxChain.fz2.params.gain, min: 0, max: 1, onChange: (v) => updateFx('fz2', 'gain', v) },
                     // Mode switch simulation: 0=Flat, 1=Scoop
                     { label: 'Mode I/II', value: fxChain.fz2.params.mode, min: 0, max: 1, onChange: (v) => updateFx('fz2', 'mode', v) }
                 ]}
              />

              <ArrowDown className="text-gray-700 rotate-[-90deg] self-center hidden md:block" />

              {/* 4. Corona Chorus */}
              <Pedal 
                 name="CORONA" 
                 type="tc" 
                 color="bg-green-500" 
                 enabled={fxChain.corona.enabled} 
                 onToggle={() => toggleFx('corona')}
                 controls={[
                     { label: 'Speed', value: fxChain.corona.params.speed, min: 0, max: 1, onChange: (v) => updateFx('corona', 'speed', v) },
                     { label: 'Depth', value: fxChain.corona.params.depth, min: 0, max: 1, onChange: (v) => updateFx('corona', 'depth', v) },
                     { label: 'FX Lvl', value: fxChain.corona.params.fxLevel, min: 0, max: 1, onChange: (v) => updateFx('corona', 'fxLevel', v) }
                 ]}
              />
           </div>
        </section>

        {/* --- GUITAR --- */}
        <section className="opacity-80 hover:opacity-100 transition-opacity">
           <GuitarControls settings={guitarSettings} setSettings={setGuitarSettings} />
        </section>

        {/* --- CABINETS (Mesa PowerHouse) --- */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-5xl mx-auto">
             <Cabinet />
             <Cabinet />
             <Cabinet />
             <Cabinet />
        </section>

        {!isStarted && !error && (
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-8 py-4 rounded-full shadow-glow animate-bounce font-bold cursor-pointer" onClick={handleStart}>
               START RIG
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
