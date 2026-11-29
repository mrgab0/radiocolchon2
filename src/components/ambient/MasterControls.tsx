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
  Sun,
  Moon,
} from '@/components/ui/Icons';

interface MasterControlsProps {
  isPlaying: boolean;
  activeCount: number;
  masterVolume: number;
  isMuted: boolean;
  timerSecondsRemaining: number;
  isBinauralActive: boolean;
  isPhysicalRainActive: boolean;
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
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
  themeMode,
  onToggleTheme,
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
    <header className="sticky top-0 z-30 w-full border-b-2 border-[var(--border-muted)] bg-[var(--background)]/95 backdrop-blur-xl transition-all shadow-sm">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Brand + Acoustic Status */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMasterPlay}
              disabled={!isAnySoundAvailable}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isPlaying
                  ? 'bg-[var(--accent)] text-white shadow-md'
                  : 'bg-[var(--surface)] text-[var(--text-primary)] border-2 border-[var(--border-muted)] hover:border-[var(--accent)] disabled:opacity-30'
              }`}
              title={isPlaying ? 'Pausar todo' : 'Reproducir'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight text-[var(--text-primary)]">
                  RadioColchón
                </h1>
                <span className="text-[10px] tracking-widest uppercase font-mono font-bold px-1.5 py-0.5 rounded border border-[var(--border-muted)] bg-[var(--surface)] text-[var(--text-primary)]">
                  Zen
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] font-medium">
                <span>{activeCount} {activeCount === 1 ? 'canal activo' : 'canales activos'}</span>
                {isBinauralActive && (
                  <span className="text-[var(--accent)] font-bold">• Binaural</span>
                )}
                {isPhysicalRainActive && (
                  <span className="text-sky-500 font-bold">• Acústica</span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Clear Button (Mobile) */}
          {isAnySoundAvailable && (
            <button
              onClick={onStopAll}
              title="Apagar todo"
              className="md:hidden p-2 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-red-500 hover:text-red-500"
            >
              <Square className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Center: Tactile Master Volume */}
        <div className="flex items-center gap-3 w-full md:w-64 bg-[var(--surface)] px-3.5 py-2 rounded-xl border-2 border-[var(--border-muted)]">
          <button
            onClick={onToggleMute}
            className={`transition-colors ${
              isMuted ? 'text-red-500' : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
            }`}
            title={isMuted ? 'Desmutear' : 'Silenciar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-[10px] text-[var(--text-primary)] mb-1 font-mono">
              <span className="uppercase tracking-wider font-bold">Master</span>
              <span className={isMuted ? 'text-slate-400' : 'text-[var(--accent)] font-extrabold'}>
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
          {/* Theme Switcher Toggle */}
          <button
            onClick={onToggleTheme}
            title={themeMode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)] text-xs font-semibold transition-colors"
          >
            {themeMode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden sm:inline">Oscuro</span>
              </>
            )}
          </button>

          {/* Randomize Mix */}
          <button
            onClick={onRandomizeMix}
            title="Mezcla armónica aleatoria"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)] text-xs font-semibold transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mezclar</span>
          </button>

          {/* Sleep Timer */}
          <button
            onClick={onOpenTimer}
            title="Temporizador de apagado"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold transition-colors ${
              timerSecondsRemaining > 0
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--surface)] border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)]'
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
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)] text-xs font-semibold transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guardados</span>
          </button>

          {/* Binaural */}
          <button
            onClick={onToggleBinaural}
            title="Ondas binaurales theta/delta"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold transition-colors ${
              isBinauralActive
                ? 'bg-[var(--accent)]/15 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--surface)] border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Binaural</span>
          </button>

          {/* Physical Acoustics */}
          <button
            onClick={onOpenPhysicalAcoustics}
            title="Microfísica de lluvia y superficies"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold transition-colors ${
              isPhysicalRainActive
                ? 'bg-sky-500/15 border-sky-500 text-sky-500'
                : 'bg-[var(--surface)] border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            <span>🌧️</span>
            <span className="hidden lg:inline">Acústica</span>
          </button>

          {/* Visualizer Settings */}
          <button
            onClick={onOpenVisualizer}
            title="Atmósfera visual de fondo"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-[var(--accent)] text-xs font-semibold transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          {/* AI Generator Studio Modal Trigger */}
          <button
            onClick={onOpenAIStudio}
            title="Generar sonidos con IA"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:text-[var(--accent)] hover:border-[var(--accent)] text-xs font-bold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span className="hidden xl:inline">Estudio IA</span>
          </button>

          {/* Clear All Desktop */}
          {isAnySoundAvailable && (
            <button
              onClick={onStopAll}
              title="Apagar todo"
              className="hidden md:flex items-center p-2 rounded-lg bg-[var(--surface)] border-2 border-[var(--border-muted)] text-[var(--text-primary)] hover:border-red-500 hover:text-red-500 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
