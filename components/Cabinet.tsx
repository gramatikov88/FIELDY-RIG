import React from 'react';

const Cabinet: React.FC = () => {
  return (
    <div className="relative w-full h-64 bg-[#1a1a1a] border-8 border-black rounded-sm overflow-hidden shadow-2xl flex items-center justify-center">
        {/* Metal Grill */}
        <div className="absolute inset-0 z-10 opacity-80" 
             style={{ 
                 backgroundImage: 'repeating-linear-gradient(45deg, #333 0, #333 1px, transparent 0, transparent 50%)', 
                 backgroundSize: '10px 10px' 
             }}></div>
         <div className="absolute inset-0 z-10 opacity-80" 
             style={{ 
                 backgroundImage: 'repeating-linear-gradient(-45deg, #333 0, #333 1px, transparent 0, transparent 50%)', 
                 backgroundSize: '10px 10px' 
             }}></div>
        
        {/* Speakers (Visual) */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-8 p-8 z-0">
             {[1,2,3,4].map(i => (
                 <div key={i} className="rounded-full bg-[#0a0a0a] border-2 border-gray-800 shadow-inner flex items-center justify-center">
                     <div className="w-1/3 h-1/3 rounded-full bg-[#111] opacity-80"></div>
                 </div>
             ))}
        </div>

        {/* Mesa Logo Plate */}
        <div className="absolute z-20 top-4 left-4 bg-black px-3 py-1 border border-white/20">
            <span className="font-serif font-bold text-white/90 text-sm tracking-wide">MESA/BOOGIE</span>
        </div>
        
        {/* Corner Protectors */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-gray-600 z-20"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-gray-600 z-20"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-gray-600 z-20"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-gray-600 z-20"></div>
    </div>
  );
};

export default Cabinet;
