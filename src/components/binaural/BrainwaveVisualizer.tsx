'use client';

import React, { useEffect, useRef } from 'react';

interface BrainwaveVisualizerProps {
  baseFreq: number;
  deltaFreq: number;
  isPlaying: boolean;
  color: string;
}

export const BrainwaveVisualizer: React.FC<BrainwaveVisualizerProps> = ({
  baseFreq,
  deltaFreq,
  isPlaying,
  color,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!isPlaying) {
        // Idle flat baseline
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.stroke();
        return;
      }

      time += 0.04;

      // Draw Left Channel Wave (Blue)
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin(x * 0.04 + time * (baseFreq * 0.02)) * (h * 0.22);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw Right Channel Wave (Purple)
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin(x * 0.04 + time * ((baseFreq + deltaFreq) * 0.02)) * (h * 0.22);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw Resulting Binaural Beat Envelope (Interference Pattern)
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const beatEnvelope = Math.cos(time * deltaFreq * 0.5 + x * 0.015);
        const y = h / 2 + Math.sin(x * 0.04 + time * 2) * (h * 0.35) * beatEnvelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color || '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 10;
      ctx.shadowColor = color || '#38bdf8';
      ctx.stroke();
      ctx.shadowBlur = 0;

      animId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animId.current) {
        cancelAnimationFrame(animId.current);
      }
    };
  }, [baseFreq, deltaFreq, isPlaying, color]);

  return (
    <div className="relative w-full h-24 bg-night-950/80 rounded-xl overflow-hidden border border-white/10 flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={340}
        height={96}
        className="w-full h-full"
      />
      <div className="absolute top-2 left-3 flex items-center gap-2">
        <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
          L: {baseFreq.toFixed(1)} Hz | R: {(baseFreq + deltaFreq).toFixed(1)} Hz
        </span>
      </div>
      <div className="absolute top-2 right-3">
        <span className="text-xs font-mono font-bold text-cyan-400">
          Δ {deltaFreq.toFixed(1)} Hz Beat
        </span>
      </div>
    </div>
  );
};
