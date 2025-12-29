import React from 'react';
import { TUNING, FRETS_COUNT } from '../constants';
import { audioEngine } from '../services/AudioEngine';
import { GuitarSettings } from '../types';

interface FretboardProps {
  guitarSettings: GuitarSettings;
}

const Fretboard: React.FC<FretboardProps> = ({ guitarSettings }) => {
  
  const playNote = (baseFreq: number, fret: number) => {
    // Calculate frequency: freq = base * 2^(fret/12)
    const frequency = baseFreq * Math.pow(2, fret / 12);
    audioEngine.playNote(frequency, guitarSettings);
  };

  return (
    <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
      <div className="relative bg-[#2a1a15] border-y-4 border-[#1a0f0a] min-w-[800px] select-none shadow-2xl rounded-lg">
        {/* Wood Texture Overlay */}
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
           backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0c10 10 10 0 20 0' stroke='%233e1c14' fill='none'/%3E%3C/svg%3E")`
        }}></div>

        {/* Frets */}
        <div className="absolute inset-0 flex justify-between px-8 pointer-events-none">
          {Array.from({ length: FRETS_COUNT }).map((_, i) => (
             <div key={i} className="h-full w-2 bg-gradient-to-b from-gray-300 to-gray-500 shadow-md border-r border-gray-600 relative">
               {/* Fret Markers (Inlays) */}
               { [3, 5, 7, 9, 15].includes(i + 1) && (
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white opacity-80 shadow-inner"></div>
               )}
               { (i + 1) === 12 && (
                 <>
                   <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white opacity-80 shadow-inner"></div>
                   <div className="absolute top-2/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white opacity-80 shadow-inner"></div>
                 </>
               )}
               {/* K5 Signature Inlay at 12th Fret (Special simulation) */}
               { (i + 1) === 12 && (
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-k5-gold font-metal text-xs tracking-widest whitespace-nowrap">K5 SPECIAL</div>
               )}
             </div>
          ))}
        </div>

        {/* Strings */}
        <div className="relative py-4 flex flex-col gap-6">
          {TUNING.map((stringCfg, stringIndex) => (
            <div key={stringCfg.note} className="relative h-4 group">
              {/* The String Line */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-b from-gray-400 to-gray-600 shadow-sm group-hover:from-gray-300 group-hover:to-gray-500 transition-colors pointer-events-none"
                   style={{ height: `${2 + (stringIndex * 0.5)}px` }} // Thicker strings for lower notes
              ></div>
              
              {/* Clickable Areas per Fret */}
              <div className="relative flex justify-between px-8 h-full z-10">
                 {/* Open String Trigger (Before 1st fret) */}
                 <div 
                    className="absolute left-0 top-0 bottom-0 w-8 cursor-pointer hover:bg-white/10 active:bg-white/30 rounded-l"
                    onClick={() => playNote(stringCfg.baseFreq, 0)}
                    title={`Open ${stringCfg.note}`}
                 ></div>

                 {Array.from({ length: FRETS_COUNT }).map((_, fretIndex) => (
                   <div 
                     key={fretIndex} 
                     className="flex-1 cursor-pointer hover:bg-white/10 active:bg-white/30 rounded mx-[1px] transition-colors"
                     onClick={() => playNote(stringCfg.baseFreq, fretIndex + 1)}
                   ></div>
                 ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="text-center mt-2 text-gray-500 font-mono text-sm">
         Кликни върху струните, за да свириш (Click strings to play)
      </div>
    </div>
  );
};

export default Fretboard;
