'use client';

import React, { useState } from 'react';
import { Clock, Moon, X, Check } from '@/components/ui/Icons';

interface SleepTimerModalProps {
  remainingSeconds: number;
  onStartTimer: (minutes: number) => void;
  onCancelTimer: () => void;
  onClose: () => void;
}

const PRESET_MINUTES = [15, 30, 45, 60, 90, 120];

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  remainingSeconds,
  onStartTimer,
  onCancelTimer,
  onClose,
}) => {
  const [customMins, setCustomMins] = useState<number>(20);
  const isRunning = remainingSeconds > 0;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-night-900/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl max-w-md w-full text-white animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Moon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Temporizador de Sueño</h3>
            <p className="text-xs text-slate-400">Apagado automático con desvanecimiento suave</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Timer Display if Running */}
      {isRunning && (
        <div className="mt-5 p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300 block mb-1">
            Tiempo Restante para Apagado
          </span>
          <div className="text-4xl font-mono font-bold text-white tracking-widest my-2">
            {formatTime(remainingSeconds)}
          </div>
          <p className="text-[11px] text-slate-400">
            El audio se desvanecerá suavemente durante el último minuto para no despertarte.
          </p>
          <button
            onClick={onCancelTimer}
            className="mt-3 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-semibold border border-red-500/30 transition-colors"
          >
            Cancelar Temporizador
          </button>
        </div>
      )}

      {/* Timer Presets Selection */}
      <div className="mt-5">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-cyan-400" /> Seleccionar Duración
        </label>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_MINUTES.map((mins) => (
            <button
              key={mins}
              onClick={() => {
                onStartTimer(mins);
                onClose();
              }}
              className="py-3 px-2 rounded-xl border border-white/5 bg-white/5 hover:bg-cyan-500/20 hover:border-cyan-500/40 text-center font-medium text-sm text-slate-200 transition-all hover:text-cyan-300"
            >
              {mins >= 60 ? `${mins / 60}h` : `${mins} min`}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Duration Slider */}
      <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/5">
        <div className="flex justify-between text-xs text-slate-300 mb-2">
          <span>Duración Personalizada</span>
          <span className="font-mono text-cyan-400 font-bold">{customMins} minutos</span>
        </div>
        <input
          type="range"
          min="5"
          max="180"
          step="5"
          value={customMins}
          onChange={(e) => setCustomMins(parseInt(e.target.value))}
          className="w-full accent-cyan-400 bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
        />
        <button
          onClick={() => {
            onStartTimer(customMins);
            onClose();
          }}
          className="w-full mt-3 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-night-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/20"
        >
          <Check className="w-4 h-4" />
          Iniciar ({customMins} min)
        </button>
      </div>
    </div>
  );
};
