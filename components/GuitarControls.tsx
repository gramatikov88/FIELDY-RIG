import React from 'react';
import Knob from './Knob';
import { GuitarSettings } from '../types';

interface GuitarProps {
  settings: GuitarSettings;
  setSettings: React.Dispatch<React.SetStateAction<GuitarSettings>>;
}

const GuitarControls: React.FC<GuitarProps> = ({ settings, setSettings }) => {
  const update = (key: keyof GuitarSettings, val: number) => {
    setSettings(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="bg-[#3e1c14] p-6 rounded-b-xl border-t-4 border-black shadow-lg relative overflow-hidden">
       {/* Wood Grain Effect */}
       <div className="absolute inset-0 opacity-40 mix-blend-multiply" 
            style={{ 
              backgroundImage: `linear-gradient(90deg, transparent 50%, rgba(0,0,0,0.1) 50%), linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.2))`,
              backgroundSize: '20px 100%, 100% 100%' 
            }}>
       </div>

       <div className="relative z-10 flex flex-wrap items-center justify-center gap-8 md:gap-16">
          <div className="text-center">
            <h3 className="font-metal text-2xl text-k5-gold mb-2 drop-shadow-md">Ibanez K5</h3>
            <p className="text-xs text-[#d4af37]/70 font-mono tracking-widest">FIELDY SIGNATURE SERIES</p>
          </div>

          <div className="flex gap-4 p-4 bg-black/20 rounded-2xl border border-white/10 backdrop-blur-sm">
            <Knob label="Volume" value={settings.volume} min={0} max={10} onChange={(v) => update('volume', v)} color="text-k5-gold" />
            <Knob label="Balancer" value={settings.balance} min={0} max={1} onChange={(v) => update('balance', v)} color="text-gray-300" />
          </div>

          <div className="flex gap-4 p-4 bg-black/20 rounded-2xl border border-white/10 backdrop-blur-sm relative">
             <span className="absolute -top-3 left-4 bg-[#2a120b] px-2 text-[10px] text-k5-gold border border-k5-gold/30 rounded">VARI-MID III</span>
             <Knob label="Bass Boost" value={settings.bassBoost} min={0} max={1} onChange={(v) => update('bassBoost', v)} color="text-gray-300" />
             <Knob label="Mid Freq" value={settings.midFrequency} min={0} max={1} onChange={(v) => update('midFrequency', v)} color="text-gray-300" />
             <Knob label="Treb Boost" value={settings.trebleBoost} min={0} max={1} onChange={(v) => update('trebleBoost', v)} color="text-gray-300" />
          </div>
       </div>
    </div>
  );
};

export default GuitarControls;
