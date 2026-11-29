'use client';

import React, { useState } from 'react';
import { SoundMixPreset } from '@/types/audio';
import { Bookmark, Plus, Trash2, Check, Sparkles, X, Heart } from '@/components/ui/Icons';

interface PresetManagerProps {
  presets: SoundMixPreset[];
  activePresetId: string | null;
  onSelectPreset: (preset: SoundMixPreset) => void;
  onSaveCurrentMix: (name: string, description: string) => void;
  onDeletePreset?: (presetId: string) => void;
  onClose: () => void;
}

export const PresetManager: React.FC<PresetManagerProps> = ({
  presets,
  activePresetId,
  onSelectPreset,
  onSaveCurrentMix,
  onDeletePreset,
  onClose,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onSaveCurrentMix(newName.trim(), newDesc.trim());
    setNewName('');
    setNewDesc('');
    setIsCreating(false);
  };

  return (
    <div className="bg-night-900/95 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl max-w-lg w-full text-white animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Mezclas & Presets</h3>
            <p className="text-xs text-slate-400">Guarda o carga tus combinaciones favoritas</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex justify-between items-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Presets Disponibles
        </span>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 transition-all"
        >
          <Plus className="w-4 h-4" />
          {isCreating ? 'Cancelar' : 'Guardar Mezcla Actual'}
        </button>
      </div>

      {/* Create New Preset Form */}
      {isCreating && (
        <form onSubmit={handleSave} className="mt-4 p-4 rounded-2xl bg-white/5 border border-cyan-500/30 space-y-3">
          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Nombre de la mezcla</label>
            <input
              type="text"
              placeholder="Ej. Tormenta de Medianoche"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Descripción (opcional)</label>
            <input
              type="text"
              placeholder="Ej. Ideal para leer antes de dormir"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-night-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Guardar en Presets
          </button>
        </form>
      )}

      {/* Preset List */}
      <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {presets.map((p) => {
          const isSelected = activePresetId === p.id;
          return (
            <div
              key={p.id}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-cyan-500/80 bg-cyan-500/15 shadow-lg shadow-cyan-500/10'
                  : 'border-white/5 bg-white/5 hover:bg-white/10'
              }`}
            >
              <button
                onClick={() => {
                  onSelectPreset(p);
                  onClose();
                }}
                className="flex-1 text-left flex items-start gap-3"
              >
                <div
                  className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                    isSelected ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                    {p.name}
                    {p.isCustom && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Personalizado
                      </span>
                    )}
                  </div>
                  {p.description && (
                    <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{p.description}</div>
                  )}
                  <div className="text-[11px] text-cyan-400/80 mt-1 font-mono">
                    {p.tracks.filter((t) => t.enabled).length} sonidos activos
                    {p.binaural?.enabled && ` + Binaural (${p.binaural.waveType})`}
                  </div>
                </div>
              </button>

              {p.isCustom && onDeletePreset && p.id && (
                <button
                  onClick={() => onDeletePreset(p.id!)}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors ml-2"
                  title="Eliminar preset"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
