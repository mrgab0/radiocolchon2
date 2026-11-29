'use client';

import React from 'react';
import { PhysicalAcousticConfig, RainSurface } from '@/types/audio';
import { SURFACE_PROFILES } from '@/lib/audio/granularAcousticEngine';
import { CloudRain, SlidersHorizontal, Sparkles, X, Power } from '@/components/ui/Icons';

interface AcousticPhysicalControlsProps {
  config: PhysicalAcousticConfig;
  isActive: boolean;
  onToggle: () => void;
  onChange: (updates: Partial<PhysicalAcousticConfig>) => void;
  onClose: () => void;
}

const SURFACES: { id: RainSurface; icon: string }[] = [
  { id: 'glass', icon: '🪟' },
  { id: 'tin_roof', icon: '🏠' },
  { id: 'foliage', icon: '🍃' },
  { id: 'tent', icon: '⛺' },
  { id: 'puddle', icon: '💧' },
];

export const AcousticPhysicalControls: React.FC<AcousticPhysicalControlsProps> = ({
  config,
  isActive,
  onToggle,
  onChange,
  onClose,
}) => {
  const currentProfile = SURFACE_PROFILES[config.surface] || SURFACE_PROFILES.glass;

  return (
    <div className="bg-night-900/95 backdrop-blur-2xl border border-cyan-500/30 rounded-3xl p-6 shadow-2xl max-w-lg w-full text-white animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <CloudRain className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">Física Acústica de Lluvia</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Síntesis Granular
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulación estocástica de impactos de gotas continuas sin bucles
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all shadow-lg ${
              isActive
                ? 'bg-cyan-500 text-night-950 shadow-cyan-500/20'
                : 'bg-white/10 text-slate-300 hover:bg-white/15'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            {isActive ? 'ACTIVO' : 'INICIAR'}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Surface Selector */}
      <div className="mt-5">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Superficie de Impacto
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SURFACES.map((s) => {
            const profile = SURFACE_PROFILES[s.id];
            const isSelected = config.surface === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onChange({ surface: s.id })}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                    : 'border-white/5 bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <div className="text-xl mb-1">{s.icon}</div>
                <div className="font-bold text-xs text-white">{profile.name}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{profile.centerFreq} Hz</div>
              </button>
            );
          })}
        </div>

        {/* Selected Surface Details */}
        <div className="mt-2.5 p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-300">
          <span className="font-semibold text-cyan-300">{currentProfile.name}: </span>
          {currentProfile.description}
        </div>
      </div>

      {/* Sliders */}
      <div className="mt-5 space-y-4">
        {/* Droplet Density */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Densidad / Intensidad de Lluvia</span>
            <span className="font-mono text-cyan-400 font-bold">{Math.round(config.dropletDensity * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2.0"
            step="0.1"
            value={config.dropletDensity}
            onChange={(e) => onChange({ dropletDensity: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>Llovizna Fina</span>
            <span>Aguacero Torrencial</span>
          </div>
        </div>

        {/* Droplet Mass */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Tamaño & Masa de las Gotas</span>
            <span className="font-mono text-cyan-400 font-bold">{config.dropletMass.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={config.dropletMass}
            onChange={(e) => onChange({ dropletMass: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>Gotas Ligeras</span>
            <span>Gotas Pesadas</span>
          </div>
        </div>
      </div>
    </div>
  );
};
