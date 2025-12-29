import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../services/AudioEngine';

const Visualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      const analyser = audioEngine.getAnalyser();

      if (canvas && analyser) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyser.getByteTimeDomainData(dataArray);

          ctx.fillStyle = '#1a1a1a'; // Match Amp Panel background
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Grid lines
          ctx.lineWidth = 1;
          ctx.strokeStyle = '#333';
          ctx.beginPath();
          // Horizontal
          for(let i=0; i<canvas.height; i+=20) {
            ctx.moveTo(0, i);
            ctx.lineTo(canvas.width, i);
          }
          // Vertical
          for(let i=0; i<canvas.width; i+=40) {
            ctx.moveTo(i, 0);
            ctx.lineTo(i, canvas.height);
          }
          ctx.stroke();


          ctx.lineWidth = 2;
          ctx.strokeStyle = '#00ff00'; // Oscilloscope Green
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#00ff00';

          ctx.beginPath();

          const sliceWidth = canvas.width * 1.0 / bufferLength;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = v * canvas.height / 2;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }

            x += sliceWidth;
          }

          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();
          
          ctx.shadowBlur = 0;
        }
      }
      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="w-full h-full bg-black border-4 border-gray-700 rounded-lg overflow-hidden relative shadow-inner">
       <div className="absolute top-2 left-2 text-[10px] font-mono text-green-500 z-10 opacity-70">
          INPUT SIGNAL MONITOR
       </div>
       <canvas 
          ref={canvasRef} 
          width={800} 
          height={200} 
          className="w-full h-full object-cover"
       />
       {/* Glass reflection effect */}
       <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default Visualizer;
