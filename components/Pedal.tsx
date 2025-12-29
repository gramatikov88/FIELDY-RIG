import React from 'react';
import Knob from './Knob';

interface PedalProps {
  name: string;
  type: 'boss' | 'tc' | 'sansamp' | 'gate';
  color: string;
  enabled: boolean;
  onToggle: () => void;
  controls: {
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (val: number) => void;
  }[];
}

const Pedal: React.FC<PedalProps> = ({ name, type, color, enabled, onToggle, controls }) => {
  
  // LED
  const led = (
    <div className={`w-3 h-3 rounded-full shadow-inner border border-black/30 transition-all duration-150
      ${enabled ? 'bg-red-500 shadow-[0_0_8px_#ff0000]' : 'bg-red-900'} 
      ${type === 'sansamp' ? 'absolute top-2 left-1/2 -translate-x-1/2' : 'absolute top-4 left-1/2 -translate-x-1/2'}
    `}></div>
  );

  if (type === 'sansamp') {
    return (
      <div className="relative w-64 h-40 bg-[#111] rounded-md border-2 border-yellow-500 shadow-2xl flex flex-col items-center justify-between py-3">
         {led}
         <div className="mt-4 text-center">
             <h3 className="font-metal text-2xl text-yellow-500 tracking-wider transform scale-y-150">SANSAMP</h3>
             <span className="text-[10px] text-gray-300 tracking-widest block -mt-1">BASS DRIVER DI</span>
         </div>
         <div className="flex justify-center gap-3 w-full px-4">
            {controls.map((c, i) => (
                <Knob key={i} {...c} size="sm" color="text-yellow-500" variant="modern" />
            ))}
         </div>
         <div className="w-full flex justify-center pb-1">
             <button onClick={onToggle} className="w-12 h-12 rounded-full bg-gray-300 border-4 border-gray-400 shadow-[0_4px_0_#666] active:shadow-none active:translate-y-1"></button>
         </div>
      </div>
    )
  }

  if (type === 'boss') {
    // Boss Style (FZ-2 / SYB-5)
    // FZ-2 is Orange, SYB-5 is Greyish/White
    const isFuzz = name.includes('FUZZ');
    const boxColor = isFuzz ? 'bg-[#ea580c]' : 'bg-gray-200'; // Orange / Grey
    const textColor = isFuzz ? 'text-black' : 'text-gray-800';
    const labelBg = isFuzz ? 'bg-black/10' : 'bg-black/5';

    return (
      <div className={`relative w-32 h-64 ${boxColor} rounded-xl shadow-2xl flex flex-col items-center pt-2 pb-0 border-b-8 border-black/20 overflow-hidden`}>
         {/* Screw top */}
         <div className="w-full flex justify-center mb-2"><div className="w-2 h-2 rounded-full bg-black/30"></div></div>
         
         {led}

         {/* Label Area */}
         <div className={`mt-6 mb-2 w-full text-center ${textColor} ${labelBg} py-1`}>
             <span className="font-bold text-xs block">{name}</span>
         </div>

         {/* Knobs */}
         <div className="flex flex-wrap justify-center gap-1 px-1 flex-1 content-start">
             {controls.map((c, i) => (
                 <div key={i} className="scale-75">
                    <Knob {...c} size="md" color={textColor} variant="modern" />
                 </div>
             ))}
         </div>

         {/* Switch Pedal */}
         <button onClick={onToggle} className="w-full h-20 bg-black/80 mt-auto rounded-b-xl border-t border-white/20 relative active:bg-black">
             <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-gray-500 font-bold text-xs border border-gray-500 px-1 rounded">CHECK</div>
             {/* Rubber pad lines */}
             <div className="absolute inset-x-4 top-4 h-8 flex flex-col justify-between opacity-30">
                 <div className="h-0.5 bg-white"></div>
                 <div className="h-0.5 bg-white"></div>
                 <div className="h-0.5 bg-white"></div>
             </div>
         </button>
      </div>
    )
  }

  if (type === 'tc') {
    // TC Corona Style (Green)
    return (
      <div className="relative w-32 h-56 bg-[#22c55e] rounded-lg shadow-2xl flex flex-col items-center pt-4 border border-green-700">
         {led}
         <h3 className="mt-4 font-bold text-black text-sm tracking-wide bg-black/10 w-full text-center py-1">CORONA</h3>
         
         <div className="flex flex-col items-center gap-2 mt-2 flex-1">
             {controls.map((c, i) => (
                 <div key={i} className={i === 0 ? "scale-100" : "scale-75"}>
                     <Knob {...c} size={i===0 ? "md" : "sm"} color="text-black" variant="modern" />
                 </div>
             ))}
         </div>

         <button onClick={onToggle} className="mb-4 w-8 h-8 rounded-full bg-gray-200 border-2 border-gray-400 shadow-knob active:scale-95"></button>
      </div>
    )
  }

  return null;
};

export default Pedal;
