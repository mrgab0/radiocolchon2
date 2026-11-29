'use client';

import React, { useState } from 'react';
import { Sparkles, Shuffle, X, Check, Disc, Volume2 } from '@/components/ui/Icons';
import { SoundTrack } from '@/types/audio';

interface AISoundStudioModalProps {
  onSoundGenerated: (newTrack: SoundTrack) => void;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  { label: 'Lluvia en Cabaña de Montaña', icon: '🌧️', prompt: 'Lluvia intensa y constante sobre tejado rústico de madera en la montaña' },
  { label: 'Tormenta Eléctrica Lejana', icon: '⚡', prompt: 'Truenos lejanos y profundos con lluvia suave y viento fresco' },
  { label: 'Fogata Bajo la Nieve', icon: '🔥', prompt: 'Crepitar continuo de leña de pino en fogata cálida en noche silenciosa' },
  { label: 'Olas de Mar en Acantilado', icon: '🌊', prompt: 'Olas rítmicas y cadenciosas del océano rompiendo suavemente en la orilla' },
  { label: 'Bosque de Pinos con Pájaros', icon: '🌲', prompt: 'Brisa suave entre copas de pinos con canto tenue de aves silvestres' },
  { label: 'Riachuelo en Cueva de Piedra', icon: '💧', prompt: 'Corriente de agua pura fluyendo sobre piedras con eco suave de cueva' },
];

const RANDOM_ELEMENTS = {
  phenomena: ['Lluvia torrencial', 'Lluvia suave de verano', 'Brisa de otoño', 'Tormenta distante', 'Hoguera de campamento', 'Oleaje relajante', 'Goteo cristalino'],
  places: ['en un bosque de secuoyas', 'sobre tejado de zinc', 'en una playa solitaria', 'junto a un lago alpino', 'en una cabaña nórdica', 'en un jardín japonés'],
  atmospheres: ['de noche profunda', 'al amanecer', 'durante el atardecer', 'con bruma densa', 'con silencio absoluto'],
};

export const AISoundStudioModal: React.FC<AISoundStudioModalProps> = ({
  onSoundGenerated,
  onClose,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [duration, setDuration] = useState<number>(15);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRandomize = () => {
    const p = RANDOM_ELEMENTS.phenomena[Math.floor(Math.random() * RANDOM_ELEMENTS.phenomena.length)];
    const pl = RANDOM_ELEMENTS.places[Math.floor(Math.random() * RANDOM_ELEMENTS.places.length)];
    const a = RANDOM_ELEMENTS.atmospheres[Math.floor(Math.random() * RANDOM_ELEMENTS.atmospheres.length)];
    setPrompt(`${p} ${pl} ${a}`);
  };

  const handleGenerate = async (targetPrompt = prompt) => {
    if (!targetPrompt.trim()) {
      setErrorMsg('Escribe o selecciona una descripción para generar el sonido.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: targetPrompt.trim(), duration }),
      });

      const data = await res.json();
      if (data.success && data.track) {
        onSoundGenerated(data.track);
        onClose();
      } else {
        setErrorMsg(data.error || 'Error al generar el sonido con IA.');
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-night-900/95 backdrop-blur-2xl border border-purple-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl max-w-xl w-full text-white animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/20">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">Estudio de Sonidos con IA</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Generador Acústico
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Crea nuevos ambientes realistas desde cero mediante Inteligencia Artificial
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          disabled={isGenerating}
          className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Prompts Selector */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Inspiraciones Rápidas (1 Clic)
          </span>
          <button
            onClick={handleRandomize}
            className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-purple-200 font-medium transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            🎲 Sorpréndeme
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(qp.prompt);
              }}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                prompt === qp.prompt
                  ? 'border-purple-500 bg-purple-500/20 text-white'
                  : 'border-white/5 bg-white/5 hover:bg-white/10 text-slate-300'
              }`}
            >
              <span className="text-lg">{qp.icon}</span>
              <span className="text-xs font-medium line-clamp-1">{qp.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Input Textarea */}
      <div className="mt-5">
        <label className="text-xs text-slate-300 font-medium block mb-1.5">
          Describe el ambiente acústico que deseas crear:
        </label>
        <textarea
          rows={3}
          placeholder="Ej: Lluvia suave cayendo en un bosque de bambú con viento ligero y truenos distantes..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isGenerating}
          className="w-full p-3.5 rounded-2xl bg-night-950/80 border border-white/10 text-sm text-white focus:outline-none focus:border-purple-400 placeholder:text-slate-500 resize-none transition-colors"
        />
      </div>

      {/* Duration Selector */}
      <div className="mt-4 flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 text-xs">
        <span className="text-slate-300 font-medium">Duración del Clip Generado</span>
        <div className="flex gap-1.5">
          {[10, 15, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDuration(d)}
              className={`px-3 py-1 rounded-lg font-mono font-medium transition-all ${
                duration === d
                  ? 'bg-purple-500 text-white shadow-md'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
      </div>

      {/* Error display */}
      {errorMsg && (
        <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Action Button */}
      <div className="mt-6">
        <button
          onClick={() => handleGenerate()}
          disabled={isGenerating || !prompt.trim()}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-bold text-sm transition-all shadow-xl shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Sintetizando audio con IA...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generar y Agregar a RadioColchón</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
