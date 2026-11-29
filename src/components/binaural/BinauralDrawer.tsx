'use client';

import React from 'react';
import { BinauralState, BrainwaveType } from '@/types/audio';
import { BRAINWAVE_BANDS, SOLFEGGIO_FREQUENCIES } from '@/lib/audio/binauralEngine';
import { BrainwaveVisualizer } from './BrainwaveVisualizer';
import {
  Headphones,
  Power,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Sparkles,
  Info,
  X,
} from '@/components/ui/Icons';

interface BinauralDrawerProps {
  state: BinauralState;
  onToggle: () => void;
  onChange: (newState: Partial<BinauralState>) => void;
  onClose?: () => void;
}

export const BinauralDrawer: React.FC<BinauralDrawerProps> = ({
  state,
  onToggle,
  onChange,
  onClose,
}) => {
  const currentBand =
    BRAINWAVE_BANDS.find((b) => b.type === state.waveType) || BRAINWAVE_BANDS[0];

  const handleBandSelect = (type: BrainwaveType) => {
    const band = BRAINWAVE_BANDS.find((b) => b.type === type);
    if (band) {
      onChange({
        waveType: type,
        deltaFrequency: band.defaultDelta,
        baseFrequency: band.recommendedBase,
      });
    }
  };

  const handleSolfeggioSelect = (freq: number) => {
    onChange({ baseFrequency: freq, solfeggioFreq: freq });
  };

  return (
    <div className="bg-night-900/95 backdrop-blur-2xl border border-cyan-500/20 rounded-3xl p-6 shadow-2xl text-white max-w-2xl w-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Headphones className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">
                Ondas Binaurales
              </h2>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Frecuencia Mental
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Estimulación cerebral acústica (se recomienda usar auriculares estéreo)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Main Power Button */}
          <button
            onClick={onToggle}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs transition-all shadow-lg ${
              state.enabled
                ? 'bg-cyan-500 text-night-950 shadow-cyan-500/25 hover:bg-cyan-400'
                : 'bg-white/10 text-slate-300 hover:bg-white/15'
            }`}
          >
            <Power className="w-4 h-4" />
            {state.enabled ? 'ENCENDIDO' : 'ACTIVAR'}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Real-time Interference Visualizer */}
      <div className="mt-5">
        <BrainwaveVisualizer
          baseFreq={state.baseFrequency}
          deltaFreq={state.deltaFrequency}
          isPlaying={state.enabled && !state.isMuted}
          color={currentBand.color}
        />
      </div>

      {/* Brainwave Bands Selection */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Estados Cerebrales
          </span>
          <span className="text-xs text-cyan-400 font-medium">
            {currentBand.benefit}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {BRAINWAVE_BANDS.map((band) => {
            const isSelected = state.waveType === band.type;
            return (
              <button
                key={band.type}
                onClick={() => handleBandSelect(band.type)}
                className={`flex flex-col p-3 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'border-cyan-400/80 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                    : 'border-white/5 bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-bold text-sm text-white">{band.name}</span>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: band.color }}
                  />
                </div>
                <span className="text-[11px] font-mono text-slate-400 mt-1">
                  {band.badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Band Description */}
        <div className="mt-2.5 p-3 rounded-xl bg-white/5 border border-white/5 flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-white">{currentBand.name}: </span>
            {currentBand.description}
          </div>
        </div>
      </div>

      {/* Fine-Tuning Sliders & Solfeggio */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Delta Beat Freq Slider */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" /> Frecuencia de Onda (Beat)
            </span>
            <span className="font-mono text-cyan-300 font-bold">
              {state.deltaFrequency.toFixed(1)} Hz
            </span>
          </div>
          <input
            type="range"
            min={currentBand.minDelta}
            max={currentBand.maxDelta}
            step="0.1"
            value={state.deltaFrequency}
            onChange={(e) =>
              onChange({ deltaFrequency: parseFloat(e.target.value) })
            }
            className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>{currentBand.minDelta} Hz</span>
            <span>{currentBand.maxDelta} Hz</span>
          </div>
        </div>

        {/* Carrier Base Frequency Slider */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-300 font-medium">Frecuencia Portadora</span>
            <span className="font-mono text-purple-300 font-bold">
              {Math.round(state.baseFrequency)} Hz
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="528"
            step="1"
            value={state.baseFrequency}
            onChange={(e) =>
              onChange({ baseFrequency: parseFloat(e.target.value) })
            }
            className="w-full accent-purple-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>100 Hz (Grave)</span>
            <span>528 Hz (Agudo)</span>
          </div>
        </div>
      </div>

      {/* Solfeggio Presets */}
      <div className="mt-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
          Afinaciones Armónicas (Solfeggio)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SOLFEGGIO_FREQUENCIES.map((s) => (
            <button
              key={s.freq}
              onClick={() => handleSolfeggioSelect(s.freq)}
              title={s.desc}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                Math.round(state.baseFrequency) === s.freq
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/50'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:bg-white/10 hover:text-slate-200'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Volume & Mute */}
      <div className="mt-5 flex items-center gap-4 pt-4 border-t border-white/10">
        <button
          onClick={() => onChange({ isMuted: !state.isMuted })}
          className={`p-2.5 rounded-xl border transition-colors ${
            state.isMuted
              ? 'bg-red-500/20 border-red-500/30 text-red-400'
              : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
          }`}
        >
          {state.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>

        <div className="flex-1">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Volumen Binaural</span>
            <span className="font-mono text-cyan-400">
              {state.isMuted ? 'Muted' : `${Math.round(state.volume * 100)}%`}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={state.isMuted ? 0 : state.volume}
            onChange={(e) =>
              onChange({ volume: parseFloat(e.target.value), isMuted: false })
            }
            className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
