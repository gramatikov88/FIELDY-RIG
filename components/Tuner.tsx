import React, { useEffect, useState, useRef } from 'react';
import { audioEngine } from '../services/AudioEngine';

const Tuner: React.FC = () => {
  const [noteInfo, setNoteInfo] = useState<{ note: string, detune: number, freq: number } | null>(null);
  
  // Buffers for smoothing
  const noteBuffer = useRef<string[]>([]);
  const detuneBuffer = useRef<number[]>([]);
  const freqBuffer = useRef<number[]>([]);

  useEffect(() => {
    let animationId: number;
    
    const update = () => {
      const info = audioEngine.getDetectedNote();
      
      if (info) {
          // Push to buffers (limit size to 5 frames ~ 80ms)
          if (noteBuffer.current.length > 5) {
              noteBuffer.current.shift();
              detuneBuffer.current.shift();
              freqBuffer.current.shift();
          }
          noteBuffer.current.push(info.note);
          detuneBuffer.current.push(info.detune);
          freqBuffer.current.push(info.freq);

          // Calculate Mode (Most common note)
          const counts: Record<string, number> = {};
          let maxCount = 0;
          let commonNote = info.note;
          
          noteBuffer.current.forEach(n => {
              counts[n] = (counts[n] || 0) + 1;
              if (counts[n] > maxCount) {
                  maxCount = counts[n];
                  commonNote = n;
              }
          });

          // Only update if we have stability (majority of frames agree on note)
          if (maxCount >= 3) {
              // Average the detune and freq only for the matching notes
              let detuneSum = 0;
              let freqSum = 0;
              let count = 0;
              
              noteBuffer.current.forEach((n, i) => {
                  if (n === commonNote) {
                      detuneSum += detuneBuffer.current[i];
                      freqSum += freqBuffer.current[i];
                      count++;
                  }
              });

              setNoteInfo({
                  note: commonNote,
                  detune: detuneSum / count,
                  freq: freqSum / count
              });
          }
      } else {
          // Decay if no signal
          if (noteBuffer.current.length === 0) {
              setNoteInfo(null);
          } else {
              noteBuffer.current.shift(); // slowly empty buffer
          }
      }
      
      animationId = requestAnimationFrame(update);
    };

    update();
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Visual Helper: Create an array of -50 to +50 cents
  const ledCount = 21; // Odd number so we have a center
  
  const getActiveLedIndex = () => {
     if (!noteInfo) return -1;
     const normalized = Math.max(-50, Math.min(50, noteInfo.detune));
     const percent = (normalized + 50) / 100;
     return Math.round(percent * (ledCount - 1));
  };

  const activeIndex = getActiveLedIndex();
  const isLocked = noteInfo && Math.abs(noteInfo.detune) < 5;

  return (
    <div className="w-full h-16 bg-black border-4 border-gray-700 rounded-lg flex items-center justify-between px-4 relative shadow-inner overflow-hidden">
        {/* Glass reflection */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none z-10"></div>
        
        {/* Note Name Display */}
        <div className={`w-16 h-12 bg-[#222] rounded flex items-center justify-center border border-gray-600 shadow-inner z-0 transition-colors duration-200 ${isLocked ? 'border-green-500/50 bg-green-900/20' : ''}`}>
            <span className={`font-mono text-3xl font-bold transition-all ${noteInfo ? 'text-green-500 scale-100' : 'text-gray-600 scale-90'} ${isLocked ? 'text-green-400 drop-shadow-[0_0_5px_rgba(0,255,0,0.8)]' : ''}`}>
                {noteInfo ? noteInfo.note : '-'}
            </span>
        </div>

        {/* LED Bar */}
        <div className="flex-1 flex justify-center gap-1 mx-4 h-6">
            {Array.from({ length: ledCount }).map((_, i) => {
                const isCenter = i === Math.floor(ledCount / 2);
                const isActive = i === activeIndex;
                
                let colorClass = 'bg-gray-800';
                if (isActive) {
                   if (isCenter) colorClass = 'bg-green-500 shadow-[0_0_10px_#00ff00]';
                   else if (i < ledCount/2) colorClass = 'bg-yellow-500 shadow-[0_0_8px_#eab308]'; // Flat
                   else colorClass = 'bg-red-500 shadow-[0_0_8px_#ff0000]'; // Sharp
                } else if (isCenter) {
                    colorClass = isLocked ? 'bg-green-700' : 'bg-green-900';
                }

                // Make close LEDs slightly lit if active (trail effect)
                if (!isActive && Math.abs(i - activeIndex) === 1 && noteInfo) {
                   colorClass = 'bg-gray-700';
                }

                return (
                    <div key={i} className={`w-2 h-full rounded-sm transition-colors duration-75 ${colorClass}`}></div>
                );
            })}
        </div>

        {/* Hertz Display */}
        <div className="w-16 text-right font-mono text-xs text-gray-500">
            {noteInfo ? `${Math.round(noteInfo.freq)}Hz` : '0Hz'}
        </div>
    </div>
  );
};

export default Tuner;
