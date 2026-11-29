'use client';

import React from 'react';
import { SoundTrack } from '@/types/audio';
import {
  CloudRain,
  CloudLightning,
  Wind,
  Flame,
  Waves,
  Moon,
  Trees,
  Droplets,
  Disc,
  Disc3,
  Radio,
  Volume2,
  VolumeX,
  Sparkles,
} from '@/components/ui/Icons';

interface SoundCardProps {
  track: SoundTrack;
  onVolumeChange: (id: string, volume: number) => void;
  onTogglePlay: (id: string) => void;
  onToggleMute: (id: string) => void;
}

const ICONS_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  CloudRain,
  CloudLightning,
  Wind,
  Flame,
  Waves,
  Moon,
  Trees,
  Droplets,
  Disc,
  Disc3,
  Radio,
};

export const SoundCard: React.FC<SoundCardProps> = ({
  track,
  onVolumeChange,
  onTogglePlay,
  onToggleMute,
}) => {
  const IconComponent = ICONS_MAP[track.iconName] || Sparkles;
  const isActive = track.isPlaying && track.volume > 0 && !track.isMuted;
  const volumePercentage = track.isMuted ? 0 : Math.round(track.volume * 100);

  return (
    <div
      className={`group relative rounded-2xl border p-4 sm:p-5 transition-all duration-300 flex flex-col justify-between ${
        isActive
          ? 'bg-[#15181e] border-[#d49e6a]/40 shadow-[0_0_24px_-6px_rgba(212,158,106,0.18)]'
          : 'bg-[#15181e]/60 border-[#222631] hover:border-[#333a4a] text-slate-400'
      }`}
    >
      {/* Top Row: Icon + Sound Info + Quick Mute */}
      <div className="flex items-start justify-between gap-3">
        <button
          onClick={() => onTogglePlay(track.id)}
          className="flex items-center gap-3.5 text-left focus:outline-none flex-1 group/btn"
        >
          <div
            className={`p-2.5 rounded-xl transition-all duration-300 ${
              isActive
                ? 'text-[#e8b07a] bg-[#d49e6a]/15 shadow-inner'
                : 'text-slate-500 bg-[#222631]/40 group-hover/btn:text-slate-300'
            }`}
          >
            <IconComponent className="w-5 h-5 transition-transform group-hover/btn:scale-105" />
          </div>
          <div className="min-w-0">
            <h3
              className={`font-medium text-sm leading-tight tracking-tight transition-colors truncate ${
                isActive ? 'text-[#f3f4f6]' : 'text-slate-300 group-hover/btn:text-white'
              }`}
            >
              {track.name}
            </h3>
            <span className="text-[11px] text-slate-500 font-normal">
              {track.category === 'nature'
                ? 'Naturaleza'
                : track.category === 'noise'
                ? 'Ruido / Síntesis'
                : 'Ambiente'}
            </span>
          </div>
        </button>

        {isActive && (
          <button
            onClick={() => onToggleMute(track.id)}
            className={`p-1.5 rounded-lg border transition-colors ${
              track.isMuted
                ? 'bg-red-500/10 border-red-500/20 text-red-400'
                : 'bg-[#222631]/60 border-transparent text-slate-400 hover:text-white'
            }`}
            title={track.isMuted ? 'Desmutear' : 'Silenciar'}
          >
            {track.isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Description */}
      <p className="mt-3 text-[11px] text-slate-500 line-clamp-1 leading-relaxed">
        {track.description}
      </p>

      {/* Tactile Range Slider Section */}
      <div className="mt-4 pt-3 border-t border-[#222631]/80">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-[11px] text-slate-500 font-medium tracking-wide uppercase">
            Nivel
          </span>
          <span
            className={`font-mono text-xs font-semibold transition-colors ${
              isActive ? 'text-[#e8b07a]' : 'text-slate-600'
            }`}
          >
            {volumePercentage}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={track.isMuted ? 0 : track.volume}
          onChange={(e) => onVolumeChange(track.id, parseFloat(e.target.value))}
          className={`w-full appearance-none cursor-pointer focus:outline-none ${
            !isActive ? 'slider-inactive' : ''
          }`}
        />
      </div>
    </div>
  );
};
