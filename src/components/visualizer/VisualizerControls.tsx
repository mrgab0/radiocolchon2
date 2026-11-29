'use client';

import React from 'react';
import { ColorTheme, VisualizerConfig, VisualizerMode } from '@/types/audio';
import { Sparkles, Eye, Sun, Gauge, Palette, Activity, X } from '@/components/ui/Icons';

interface VisualizerControlsProps {
  config: VisualizerConfig;
  onChange: (config: VisualizerConfig) => void;
  onClose: () => void;
}

const MODES: { id: VisualizerMode; label: string; icon: string; desc: string }[] = [
  { id: 'rain', label: 'Lluvia en Cristal', icon: '🌧️', desc: 'Gotas y estelas de lluvia suave' },
  { id: 'aurora', label: 'Aurora Cósmica', icon: '🌌', desc: 'Nebulosa boreal y estrellas tenues' },
  { id: 'waves', label: 'Ondas de Frecuencia', icon: '〰️', desc: 'Cintas de audio reactivas y fluidas' },
  { id: 'breathe', label: 'Respiración Zen 4-7-8', icon: '🧘', desc: 'Guía visual de relajación rítmica' },
  { id: 'fireflies', label: 'Luciérnagas Nocturnas', icon: '✨', desc: 'Destellos cálidos flotantes en la oscuridad' },
];

const THEMES: { id: ColorTheme; label: string; color: string }[] = [
  { id: 'midnight', label: 'Medianoche', color: 'bg-sky-500' },
  { id: 'emerald', label: 'Esmeralda', color: 'bg-emerald-500' },
  { id: 'ember', label: 'Brasa Cálida', color: 'bg-orange-500' },
  { id: 'nebula', label: 'Nebulosa Zen', color: 'bg-purple-500' },
  { id: 'pure_dark', label: 'Negro Puro', color: 'bg-slate-700' },
];

export const VisualizerControls: React.FC<VisualizerControlsProps> = ({
  config,
  onChange,
  onClose,
}) => {
  return (
    <div className="bg-night-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl max-w-lg w-full text-white animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <h3 className="font-semibold text-lg text-slate-100">Fondo Visualizador Ambiental</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-5 space-y-6">
        {/* Modes Selection */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 block flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-cyan-400" /> Modo Visual
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => onChange({ ...config, mode: m.id })}
                className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                  config.mode === m.id
                    ? 'border-cyan-500/80 bg-cyan-500/15 text-white shadow-lg shadow-cyan-500/10'
                    : 'border-white/5 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <span className="text-xl">{m.icon}</span>
                <div>
                  <div className="font-medium text-sm text-slate-100">{m.label}</div>
                  <div className="text-xs text-slate-400 leading-tight mt-0.5">{m.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Sliders: Intensity & Speed */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-amber-400" /> Intensidad / Brillo
              </span>
              <span className="text-cyan-400 font-mono">{Math.round(config.intensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.0"
              step="0.05"
              value={config.intensity}
              onChange={(e) => onChange({ ...config, intensity: parseFloat(e.target.value) })}
              className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>Oscuridad (Dormir)</span>
              <span>Brillante</span>
            </div>
          </div>

          <div className="bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-emerald-400" /> Velocidad
              </span>
              <span className="text-emerald-400 font-mono">{config.speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.0"
              step="0.1"
              value={config.speed}
              onChange={(e) => onChange({ ...config, speed: parseFloat(e.target.value) })}
              className="w-full accent-emerald-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>Zen / Calma</span>
              <span>Dinámico</span>
            </div>
          </div>
        </div>

        {/* Themes Palette */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-purple-400" /> Paleta de Color Ambiental
          </label>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => onChange({ ...config, theme: t.id })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                  config.theme === t.id
                    ? 'border-white/40 bg-white/15 text-white'
                    : 'border-white/5 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                }`}
              >
                <span className={`w-3 h-3 rounded-full ${t.color}`} />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Reactivity Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-sm font-medium text-slate-200">Reacción al Audio</div>
              <div className="text-xs text-slate-400">Las ondas y partículas pulsan con los sonidos activos</div>
            </div>
          </div>
          <button
            onClick={() => onChange({ ...config, audioReactive: !config.audioReactive })}
            className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
              config.audioReactive ? 'bg-cyan-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                config.audioReactive ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};
