'use client';

import React from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Shuffle,
  Clock,
  Sparkles,
  Headphones,
  SlidersHorizontal,
  Bookmark,
  Square,
} from '@/components/ui/Icons';

interface MasterControlsProps {
  isPlaying: boolean;
  activeCount: number;
  masterVolume: number;
  isMuted: boolean;
  timerSecondsRemaining: number;
  isBinauralActive: boolean;
  isPhysicalRainActive: boolean;
  onToggleMasterPlay: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onRandomizeMix: () => void;
  onStopAll: () => void;
  onOpenTimer: () => void;
  onToggleBinaural: () => void;
  onOpenVisualizer: () => void;
  onOpenPresets: () => void;
  onOpenAIStudio: () => void;
  onOpenPhysicalAcoustics: () => void;
}

export const MasterControls: React.FC<MasterControlsProps> = ({
  isPlaying,
  activeCount,
  masterVolume,
  isMuted,
  timerSecondsRemaining,
  isBinauralActive,
  onToggleMasterPlay,
  onVolumeChange,
  onToggleMute,
  onRandomizeMix,
  onStopAll,
  onOpenTimer,
  onToggleBinaural,
  onOpenVisualizer,
  onOpenPresets,
  onOpenAIStudio,
  onOpenPhysicalAcoustics,
  isPhysicalRainActive,
}) => {
  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  const isAnySoundAvailable = activeCount > 0 || isBinauralActive || isPhysicalRainActive;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#222631] bg-[#0f1115]/90 backdrop-blur-xl transition-all">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Brand + Acoustic Status */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMasterPlay}
              disabled={!isAnySoundAvailable}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isPlaying
                  ? 'bg-[#d49e6a] text-[#0f1115] shadow-[0_0_16px_rgba(212,158,106,0.35)]'
                  : 'bg-[#15181e] text-[#8b929e] border border-[#222631] hover:text-white hover:border-[#333a4a] disabled:opacity-30'
              }`}
              title={isPlaying ? 'Pausar todo' : 'Reproducir'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold tracking-tight text-[#e6e8eb]">
                  RadioColchón
                </h1>
                <span className="text-[10px] tracking-widest uppercase font-mono px-1.5 py-0.5 rounded bg-[#222631] text-[#8b929e]">
                  Zen
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#8b929e]">
                <span>{activeCount} {activeCount === 1 ? 'canal' : 'canales'}</span>
                {isBinauralActive && (
                  <span className="text-[#d49e6a]">• Binaural</span>
                )}
                {isPhysicalRainActive && (
                  <span className="text-sky-300">• Acústica</span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Clear Button (Mobile) */}
          {isAnySoundAvailable && (
            <button
              onClick={onStopAll}
              title="Apagar todo"
              className="md:hidden p-2 rounded-lg bg-[#222631] text-[#8b929e] hover:text-white"
            >
              <Square className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Center: Tactile Master Volume */}
        <div className="flex items-center gap-3 w-full md:w-64 bg-[#15181e] px-3.5 py-2 rounded-xl border border-[#222631]">
          <button
            onClick={onToggleMute}
            className={`transition-colors ${
              isMuted ? 'text-red-400' : 'text-[#8b929e] hover:text-[#e6e8eb]'
            }`}
            title={isMuted ? 'Desmutear' : 'Silenciar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-[10px] text-[#8b929e] mb-1 font-mono">
              <span className="uppercase tracking-wider">Master</span>
              <span className={isMuted ? 'text-slate-600' : 'text-[#d49e6a]'}>
                {isMuted ? '0%' : `${Math.round(masterVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : masterVolume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className={`w-full appearance-none cursor-pointer ${
                isMuted || masterVolume === 0 ? 'slider-inactive' : ''
              }`}
            />
          </div>
        </div>

        {/* Right: Restrained Tools Toolbar */}
        <div className="flex items-center flex-wrap justify-end gap-1.5 w-full md:w-auto">
          {/* Randomize Mix */}
          <button
            onClick={onRandomizeMix}
            title="Mezcla armónica aleatoria"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15181e] border border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a] text-xs transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mezclar</span>
          </button>

          {/* Sleep Timer */}
          <button
            onClick={onOpenTimer}
            title="Temporizador de apagado"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              timerSecondsRemaining > 0
                ? 'bg-[#d49e6a]/15 border-[#d49e6a]/50 text-[#e8b07a]'
                : 'bg-[#15181e] border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {timerSecondsRemaining > 0 ? formatTimer(timerSecondsRemaining) : 'Timer'}
            </span>
          </button>

          {/* Presets */}
          <button
            onClick={onOpenPresets}
            title="Mezclas guardadas"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15181e] border border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a] text-xs transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guardados</span>
          </button>

          {/* Binaural */}
          <button
            onClick={onToggleBinaural}
            title="Ondas binaurales theta/delta"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              isBinauralActive
                ? 'bg-[#d49e6a]/15 border-[#d49e6a]/50 text-[#e8b07a]'
                : 'bg-[#15181e] border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Binaural</span>
          </button>

          {/* Physical Acoustics */}
          <button
            onClick={onOpenPhysicalAcoustics}
            title="Microfísica de lluvia y superficies"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
              isPhysicalRainActive
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : 'bg-[#15181e] border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a]'
            }`}
          >
            <span>🌧️</span>
            <span className="hidden lg:inline">Acústica</span>
          </button>

          {/* Visualizer Settings */}
          <button
            onClick={onOpenVisualizer}
            title="Atmósfera visual de fondo"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15181e] border border-[#222631] text-[#8b929e] hover:text-[#e6e8eb] hover:border-[#333a4a] text-xs transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          {/* AI Generator Studio Modal Trigger */}
          <button
            onClick={onOpenAIStudio}
            title="Generar sonidos con IA"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#15181e] border border-[#222631] text-[#8b929e] hover:text-[#e8b07a] hover:border-[#d49e6a]/40 text-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#d49e6a]" />
            <span className="hidden xl:inline">Estudio IA</span>
          </button>

          {/* Clear All Desktop */}
          {isAnySoundAvailable && (
            <button
              onClick={onStopAll}
              title="Apagar todo"
              className="hidden md:flex items-center p-2 rounded-lg bg-[#222631]/60 text-[#8b929e] hover:text-white hover:bg-red-500/20 hover:text-red-300 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
