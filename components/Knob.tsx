import React, { useState, useEffect } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'modern' | 'chicken' | 'amp';
}

const Knob: React.FC<KnobProps> = ({ 
  label, value, min, max, onChange, 
  color = 'text-white', size = 'md', variant = 'modern' 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startValue, setStartValue] = useState(0);
  
  // Rotation: -135 to +135
  const percentage = (value - min) / (max - min);
  const rotation = -135 + (percentage * 270);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartY(e.clientY);
    setStartValue(value);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaY = startY - e.clientY;
      const range = max - min;
      const deltaValue = (deltaY / 150) * range; 
      let newValue = startValue + deltaValue;
      newValue = Math.max(min, Math.min(max, newValue));
      onChange(newValue);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startY, startValue, min, max, onChange]);

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  };

  return (
    <div className="flex flex-col items-center gap-1 select-none group">
      <div 
        className={`relative ${sizeClasses[size]} cursor-ns-resize transition-transform active:scale-95`}
        onMouseDown={handleMouseDown}
      >
        {/* Shadow */}
        <div className="absolute inset-0 rounded-full shadow-[0_4px_6px_rgba(0,0,0,0.5)]"></div>

        {/* Knob Body */}
        {variant === 'modern' && (
           <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-700 to-black border-2 border-gray-600 relative overflow-hidden">
               {/* Marker Line */}
               <div className="absolute top-0 left-1/2 w-[2px] h-[50%] bg-white -translate-x-1/2 origin-bottom"
                    style={{ transform: `rotate(${rotation}deg)` }}></div>
           </div>
        )}

        {variant === 'amp' && (
           <div className="w-full h-full rounded-full bg-[#111] border border-gray-500 shadow-inner relative"
                style={{ background: 'conic-gradient(#222, #000, #222)' }}>
               {/* Gold Insert */}
               <div className="absolute inset-2 rounded-full bg-gradient-to-br from-yellow-700/50 to-transparent"></div>
               {/* Pointer */}
               <div className="absolute top-1 left-1/2 w-1 h-[45%] bg-[#d4af37] -translate-x-1/2 origin-bottom rounded-sm shadow-[0_0_2px_rgba(255,215,0,0.5)]"
                    style={{ transform: `rotate(${rotation}deg)` }}></div>
           </div>
        )}

        {variant === 'chicken' && (
           <div className="w-full h-full relative" style={{ transform: `rotate(${rotation}deg)` }}>
              {/* Chicken head shape */}
              <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
                 <path d="M50 90 L80 50 L50 10 L20 50 Z" fill="#1a1a1a" stroke="#333" strokeWidth="2" />
                 <line x1="50" y1="50" x2="50" y2="10" stroke="white" strokeWidth="3" />
              </svg>
           </div>
        )}
      </div>
      
      <span className={`text-[10px] font-bold uppercase tracking-widest ${color} text-center leading-tight`}>{label}</span>
      <span className="text-[9px] text-gray-500 font-mono hidden group-hover:block absolute -bottom-3 bg-black px-1 rounded border border-gray-700">{value.toFixed(2)}</span>
    </div>
  );
};

export default Knob;
