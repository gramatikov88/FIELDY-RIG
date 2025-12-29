import React from 'react';
import Knob from './Knob';
import { AmpSettings } from '../types';

interface AmpProps {
  settings: AmpSettings;
  setSettings: React.Dispatch<React.SetStateAction<AmpSettings>>;
}

const AmpSimulator: React.FC<AmpProps> = ({ settings, setSettings }) => {
  const update = (key: keyof AmpSettings, val: number) => {
    setSettings(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="w-full max-w-5xl mx-auto rounded overflow-hidden shadow-2xl relative">
      {/* Main Faceplate Background - Silver/Grey Gradient */}
      <div className="bg-gradient-to-b from-gray-300 via-gray-200 to-gray-400 p-1 border-t border-white border-b-4 border-black h-48 flex relative">
        
        {/* Rack Handles */}
        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-24 bg-black rounded-full shadow-lg"></div>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-24 bg-black rounded-full shadow-lg"></div>

        {/* Left: Branding */}
        <div className="w-1/4 flex flex-col justify-center pl-8 border-r border-gray-400/50 relative">
             <h2 className="font-serif text-3xl font-bold text-black scale-y-150 tracking-tight">MESA/BOOGIE</h2>
             <div className="bg-black text-white text-xs font-bold px-1 w-max mt-1 tracking-[0.2em]">M-2000 BASSIS</div>
             {/* Toggle Switches decor */}
             <div className="mt-4 flex gap-2">
                 <div className="w-2 h-6 bg-gray-400 border border-gray-600 rounded"></div>
                 <div className="w-2 h-6 bg-gray-400 border border-gray-600 rounded"></div>
             </div>
        </div>

        {/* Center/Right: Controls Container */}
        <div className="flex-1 bg-black/5 mx-2 rounded-lg border border-white/20 shadow-inner flex items-center px-6 gap-8 justify-around">
            
            {/* Vacuum Tube Section */}
            <div className="flex flex-col items-center gap-2 relative">
                <span className="text-[9px] font-bold text-black absolute -top-4 tracking-tighter">VACUUM TUBE</span>
                <Knob 
                    label="GAIN" 
                    value={settings.gain} 
                    min={0} max={10} 
                    onChange={(v) => update('gain', v)} 
                    variant="amp" 
                    color="text-black"
                />
            </div>

            <div className="w-px h-24 bg-gray-400"></div>

            {/* EQ Section */}
            <div className="flex items-center gap-6 relative">
                 <Knob label="BASS" value={settings.bass} min={0} max={10} onChange={(v) => update('bass', v)} variant="amp" color="text-black" />
                 
                 {/* Graphic EQ Slider */}
                 <div className="flex flex-col items-center h-28 justify-center">
                     <span className="text-[8px] font-bold text-black mb-1">GRAPHIC EQ</span>
                     <div className="w-8 h-20 bg-black rounded-full border border-gray-600 relative p-1 shadow-inner">
                         <div className="w-1 h-full bg-gray-700 mx-auto"></div>
                         <div 
                             className="absolute left-1/2 -translate-x-1/2 w-6 h-4 bg-gray-300 border border-gray-500 rounded shadow-md cursor-ns-resize z-10"
                             style={{ bottom: `${settings.graphicMid * 10}%` }}
                             title="Mids Cut (Fieldy Setting: Low)"
                         ></div>
                     </div>
                     <span className="text-[8px] font-bold text-black mt-1">MIDS</span>
                 </div>

                 <Knob label="HIGH" value={settings.treble} min={0} max={10} onChange={(v) => update('treble', v)} variant="amp" color="text-black" />
            </div>

            <div className="w-px h-24 bg-gray-400"></div>

            {/* Master Section */}
            <div className="flex flex-col items-center gap-2 relative pl-2">
                <div className="absolute -top-3 right-0 w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_5px_blue]"></div>
                <span className="text-[9px] font-bold text-black absolute -top-4 tracking-tighter">MASTER</span>
                <Knob 
                    label="VOLUME" 
                    value={settings.master} 
                    min={0} max={10} 
                    onChange={(v) => update('master', v)} 
                    variant="amp" 
                    size="lg"
                    color="text-black"
                />
            </div>
        </div>
      </div>
    </div>
  );
};

export default AmpSimulator;
