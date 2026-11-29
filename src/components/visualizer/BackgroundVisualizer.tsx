'use client';

import React, { useEffect, useRef } from 'react';
import { VisualizerConfig } from '@/types/audio';
import {
  RainGlassRenderer,
  AuroraRenderer,
  WaveformRenderer,
  BreatheRenderer,
  FirefliesRenderer,
  THEME_PALETTES,
} from './renderers';

interface BackgroundVisualizerProps {
  config: VisualizerConfig;
  analyserNode: AnalyserNode | null;
}

export const BackgroundVisualizer: React.FC<BackgroundVisualizerProps> = ({
  config,
  analyserNode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rainRef = useRef<RainGlassRenderer>(new RainGlassRenderer());
  const auroraRef = useRef<AuroraRenderer>(new AuroraRenderer());
  const waveRef = useRef<WaveformRenderer>(new WaveformRenderer());
  const breatheRef = useRef<BreatheRenderer>(new BreatheRenderer());
  const firefliesRef = useRef<FirefliesRenderer>(new FirefliesRenderer());

  const animationFrameId = useRef<number | null>(null);
  const audioDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      rainRef.current.init(canvas.width, canvas.height);
      auroraRef.current.init(canvas.width, canvas.height);
      firefliesRef.current.init(canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    if (analyserNode) {
      audioDataRef.current = new Uint8Array(analyserNode.frequencyBinCount);
    }

    let startTime = performance.now();

    const render = (now: number) => {
      const width = canvas.width;
      const height = canvas.height;
      const time = now - startTime;

      // Calculate audio energy from analyser node if available
      let audioEnergy = 0;
      if (analyserNode && config.audioReactive) {
        if (!audioDataRef.current || audioDataRef.current.length !== analyserNode.frequencyBinCount) {
          audioDataRef.current = new Uint8Array(analyserNode.frequencyBinCount);
        }
        analyserNode.getByteFrequencyData(audioDataRef.current);
        let sum = 0;
        const count = Math.min(32, audioDataRef.current.length);
        for (let i = 0; i < count; i++) {
          sum += audioDataRef.current[i];
        }
        audioEnergy = (sum / (count * 255)); // 0 to 1
      }

      // Draw background dark gradient
      const palette = THEME_PALETTES[config.theme] || THEME_PALETTES.midnight;
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.bgGradient[0]);
      bgGrad.addColorStop(0.5, palette.bgGradient[1]);
      bgGrad.addColorStop(1, palette.bgGradient[2]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Render Selected Effect
      switch (config.mode) {
        case 'rain':
          rainRef.current.draw(ctx, width, height, config.intensity, config.speed, config.theme, audioEnergy);
          break;
        case 'aurora':
          auroraRef.current.draw(ctx, width, height, config.intensity, config.speed, config.theme, time, audioEnergy);
          break;
        case 'waves':
          waveRef.current.draw(ctx, width, height, config.intensity, config.speed, config.theme, time, audioDataRef.current);
          break;
        case 'breathe':
          breatheRef.current.draw(ctx, width, height, config.intensity, config.speed, config.theme, time);
          break;
        case 'fireflies':
        default:
          firefliesRef.current.draw(ctx, width, height, config.intensity, config.speed, config.theme, time, audioEnergy);
          break;
      }

      animationFrameId.current = requestAnimationFrame(render);
    };

    animationFrameId.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [config, analyserNode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full transition-opacity duration-700"
      style={{
        opacity: Math.max(0.15, config.intensity),
      }}
    />
  );
};
