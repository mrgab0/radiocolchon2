'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SoundTrack,
  BinauralState,
  VisualizerConfig,
  SoundMixPreset,
  PhysicalAcousticConfig,
} from '@/types/audio';
import { DEFAULT_SOUND_TRACKS, DEFAULT_PRESETS } from '@/lib/audio/defaultSounds';
import { AmbientAudioEngine } from '@/lib/audio/ambientEngine';
import { BinauralEngine } from '@/lib/audio/binauralEngine';
import { GranularPhysicalAudioEngine } from '@/lib/audio/granularAcousticEngine';

import { BackgroundVisualizer } from '@/components/visualizer/BackgroundVisualizer';
import { VisualizerControls } from '@/components/visualizer/VisualizerControls';
import { MasterControls } from '@/components/ambient/MasterControls';
import { SoundCard } from '@/components/ambient/SoundCard';
import { BinauralDrawer } from '@/components/binaural/BinauralDrawer';
import { SleepTimerModal } from '@/components/ambient/SleepTimerModal';
import { PresetManager } from '@/components/ambient/PresetManager';
import { AISoundStudioModal } from '@/components/ai/AISoundStudioModal';
import { AcousticPhysicalControls } from '@/components/ambient/AcousticPhysicalControls';

import {
  Headphones,
  Sparkles,
  FolderOpen,
} from '@/components/ui/Icons';

export default function Home() {
  // --- States ---
  const [tracks, setTracks] = useState<SoundTrack[]>(DEFAULT_SOUND_TRACKS);
  const [masterVolume, setMasterVolume] = useState<number>(0.8);
  const [isMasterMuted, setIsMasterMuted] = useState<boolean>(false);
  const [isMasterPlaying, setIsMasterPlaying] = useState<boolean>(false);

  // Binaural State
  const [binauralState, setBinauralState] = useState<BinauralState>({
    enabled: false,
    waveType: 'delta',
    baseFrequency: 216,
    deltaFrequency: 2.5,
    volume: 0.45,
    isMuted: false,
  });

  // Physical Granular Rain State
  const [isPhysicalRainActive, setIsPhysicalRainActive] = useState<boolean>(false);
  const [physicalConfig, setPhysicalConfig] = useState<PhysicalAcousticConfig>({
    surface: 'glass',
    dropletDensity: 1.0,
    dropletMass: 1.0,
    gustVelocity: 0.5,
    fireCrackleDensity: 0.5,
  });

  // Visualizer Config
  const [visualizerConfig, setVisualizerConfig] = useState<VisualizerConfig>({
    mode: 'rain',
    intensity: 0.65,
    speed: 1.0,
    theme: 'midnight',
    audioReactive: true,
  });

  // Sleep Timer
  const [timerRemaining, setTimerRemaining] = useState<number>(0);

  // Presets
  const [presets, setPresets] = useState<SoundMixPreset[]>(DEFAULT_PRESETS);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  // Modal Visibilities
  const [showBinauralDrawer, setShowBinauralDrawer] = useState<boolean>(false);
  const [showTimerModal, setShowTimerModal] = useState<boolean>(false);
  const [showVisualizerModal, setShowVisualizerModal] = useState<boolean>(false);
  const [showPresetsModal, setShowPresetsModal] = useState<boolean>(false);
  const [showAIStudioModal, setShowAIStudioModal] = useState<boolean>(false);
  const [showPhysicalModal, setShowPhysicalModal] = useState<boolean>(false);

  // Theme State (Dark / Light)
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  const handleToggleTheme = () => {
    const nextTheme = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Active Category Filter for Sounds
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Engines Refs
  const ambientEngineRef = useRef<AmbientAudioEngine | null>(null);
  const binauralEngineRef = useRef<BinauralEngine | null>(null);
  const physicalEngineRef = useRef<GranularPhysicalAudioEngine | null>(null);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);

  // Initialize Audio Engines on client side
  useEffect(() => {
    const ambientEngine = new AmbientAudioEngine();
    const binauralEngine = new BinauralEngine();

    ambientEngineRef.current = ambientEngine;
    binauralEngineRef.current = binauralEngine;

    // Load custom presets from API / localStorage
    fetch('/api/presets')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.presets)) {
          setPresets(data.presets);
        }
      })
      .catch(() => {
        const local = localStorage.getItem('radiocolchon_presets');
        if (local) {
          try {
            setPresets(JSON.parse(local));
          } catch (e) {}
        }
      });

    // Check for user-added files in /media/audio
    fetch('/api/sounds')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.audioFiles && data.audioFiles.length > 0) {
          console.log('Audios en /media/audio:', data.audioFiles);
        }
      })
      .catch(() => {});

    return () => {
      ambientEngine.stopAll();
      binauralEngine.stop();
      physicalEngineRef.current?.stopAll();
    };
  }, []);

  // Update Audio Context Analyser for Visualizer
  const ensureAudioContext = useCallback(() => {
    if (ambientEngineRef.current) {
      const ctx = ambientEngineRef.current.initContext();
      if (binauralEngineRef.current && !binauralEngineRef.current.getAudioContext()) {
        binauralEngineRef.current.setAudioContext(ctx);
      }
      if (!physicalEngineRef.current) {
        physicalEngineRef.current = new GranularPhysicalAudioEngine(ctx, ctx.destination);
      }
      setAnalyserNode(ambientEngineRef.current.getAnalyser());
    }
  }, []);

  // --- Track Operations ---
  const handleVolumeChange = (trackId: string, volume: number) => {
    ensureAudioContext();
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === trackId) {
          const shouldPlay = volume > 0;
          if (ambientEngineRef.current) {
            if (shouldPlay) {
              if (!t.isPlaying) {
                ambientEngineRef.current.playTrack({ ...t, volume, isPlaying: true });
              } else {
                ambientEngineRef.current.setTrackVolume(trackId, t.isMuted ? 0 : volume);
              }
            } else {
              ambientEngineRef.current.stopTrack(trackId);
            }
          }
          return { ...t, volume, isPlaying: shouldPlay };
        }
        return t;
      })
    );
    setIsMasterPlaying(true);
  };

  const handleTogglePlay = (trackId: string) => {
    ensureAudioContext();
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === trackId) {
          const nextState = !t.isPlaying;
          const nextVol = nextState && t.volume === 0 ? 0.5 : t.volume;
          if (ambientEngineRef.current) {
            if (nextState) {
              ambientEngineRef.current.playTrack({ ...t, isPlaying: true, volume: nextVol });
            } else {
              ambientEngineRef.current.stopTrack(trackId);
            }
          }
          return { ...t, isPlaying: nextState, volume: nextVol };
        }
        return t;
      })
    );
    setIsMasterPlaying(true);
  };

  const handleToggleMute = (trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === trackId) {
          const nextMuted = !t.isMuted;
          if (ambientEngineRef.current) {
            ambientEngineRef.current.setTrackVolume(trackId, nextMuted ? 0 : t.volume);
          }
          return { ...t, isMuted: nextMuted };
        }
        return t;
      })
    );
  };

  // --- Physical Granular Acoustics ---
  const handleTogglePhysicalRain = () => {
    ensureAudioContext();
    const next = !isPhysicalRainActive;
    setIsPhysicalRainActive(next);

    if (physicalEngineRef.current) {
      if (next) {
        physicalEngineRef.current.startRainPhysics();
      } else {
        physicalEngineRef.current.stopRainPhysics();
      }
    }
    setIsMasterPlaying(true);
  };

  const handlePhysicalConfigChange = (updates: Partial<PhysicalAcousticConfig>) => {
    ensureAudioContext();
    const updated = { ...physicalConfig, ...updates };
    setPhysicalConfig(updated);
    physicalEngineRef.current?.updateConfig(updates);
  };

  // --- AI Sound Generator Callback ---
  const handleAISoundGenerated = (newTrack: SoundTrack) => {
    ensureAudioContext();
    setTracks((prev) => [newTrack, ...prev]);

    // Play immediately
    if (ambientEngineRef.current) {
      ambientEngineRef.current.playTrack(newTrack);
    }
    setIsMasterPlaying(true);
  };

  // --- Master Operations ---
  const handleMasterVolume = (volume: number) => {
    setMasterVolume(volume);
    ambientEngineRef.current?.setMasterVolume(volume);
    physicalEngineRef.current?.setVolume(volume);
  };

  const handleMasterMute = () => {
    const next = !isMasterMuted;
    setIsMasterMuted(next);
    ambientEngineRef.current?.setMasterMute(next);
  };

  const handleToggleMasterPlay = () => {
    ensureAudioContext();
    if (isMasterPlaying) {
      // Pause all
      ambientEngineRef.current?.stopAll();
      if (binauralState.enabled) {
        binauralEngineRef.current?.stop();
      }
      if (isPhysicalRainActive) {
        physicalEngineRef.current?.stopRainPhysics();
      }
      setTracks((prev) => prev.map((t) => ({ ...t, isPlaying: false })));
      setIsMasterPlaying(false);
    } else {
      // Resume tracks that have volume > 0
      let hasActive = false;
      tracks.forEach((t) => {
        if (t.volume > 0) {
          ambientEngineRef.current?.playTrack({ ...t, isPlaying: true });
          hasActive = true;
        }
      });
      if (binauralState.enabled && binauralEngineRef.current) {
        binauralEngineRef.current.start(
          binauralState.baseFrequency,
          binauralState.deltaFrequency,
          binauralState.volume
        );
        hasActive = true;
      }
      if (isPhysicalRainActive && physicalEngineRef.current) {
        physicalEngineRef.current.startRainPhysics();
        hasActive = true;
      }
      if (hasActive) {
        setTracks((prev) =>
          prev.map((t) => (t.volume > 0 ? { ...t, isPlaying: true } : t))
        );
        setIsMasterPlaying(true);
      }
    }
  };

  const handleStopAll = () => {
    ambientEngineRef.current?.stopAll();
    binauralEngineRef.current?.stop();
    physicalEngineRef.current?.stopAll();
    setIsPhysicalRainActive(false);
    setBinauralState((prev) => ({ ...prev, enabled: false }));
    setTracks((prev) => prev.map((t) => ({ ...t, isPlaying: false, volume: 0 })));
    setIsMasterPlaying(false);
    setActivePresetId(null);
  };

  const handleRandomizeMix = () => {
    ensureAudioContext();
    handleStopAll();

    const available = tracks.filter((t) => t.id !== 'white_noise');
    const shuffled = [...available].sort(() => 0.5 - Math.random());
    const count = Math.random() > 0.5 ? 2 : 3;
    const selected = shuffled.slice(0, count);

    setTimeout(() => {
      setTracks((prev) =>
        prev.map((t) => {
          const isChosen = selected.some((s) => s.id === t.id);
          if (isChosen) {
            const vol = parseFloat((Math.random() * 0.4 + 0.35).toFixed(2));
            ambientEngineRef.current?.playTrack({ ...t, volume: vol, isPlaying: true });
            return { ...t, volume: vol, isPlaying: true };
          }
          return { ...t, volume: 0, isPlaying: false };
        })
      );
      setIsMasterPlaying(true);
    }, 100);
  };

  // --- Binaural Engine Operations ---
  const handleToggleBinaural = () => {
    ensureAudioContext();
    const nextEnabled = !binauralState.enabled;
    setBinauralState((prev) => ({ ...prev, enabled: nextEnabled }));

    if (binauralEngineRef.current) {
      if (nextEnabled) {
        binauralEngineRef.current.start(
          binauralState.baseFrequency,
          binauralState.deltaFrequency,
          binauralState.volume
        );
      } else {
        binauralEngineRef.current.stop();
      }
    }
  };

  const handleBinauralChange = (updates: Partial<BinauralState>) => {
    ensureAudioContext();
    const updated = { ...binauralState, ...updates };
    setBinauralState(updated);

    if (binauralEngineRef.current && updated.enabled) {
      binauralEngineRef.current.updateFrequencies(
        updated.baseFrequency,
        updated.deltaFrequency
      );
      binauralEngineRef.current.setVolume(updated.volume);
      binauralEngineRef.current.setMute(updated.isMuted);
    }
  };

  // --- Sleep Timer ---
  const handleStartTimer = (minutes: number) => {
    ensureAudioContext();
    ambientEngineRef.current?.startSleepTimer(
      minutes,
      (remaining) => setTimerRemaining(remaining),
      () => {
        setTimerRemaining(0);
        setIsMasterPlaying(false);
        binauralEngineRef.current?.stop();
        physicalEngineRef.current?.stopAll();
        setIsPhysicalRainActive(false);
        setBinauralState((prev) => ({ ...prev, enabled: false }));
        setTracks((prev) => prev.map((t) => ({ ...t, isPlaying: false })));
      }
    );
  };

  const handleCancelTimer = () => {
    ambientEngineRef.current?.clearSleepTimer();
    setTimerRemaining(0);
  };

  // --- Presets Management ---
  const handleSelectPreset = (preset: SoundMixPreset) => {
    ensureAudioContext();
    handleStopAll();
    setActivePresetId(preset.id || null);

    setTimeout(() => {
      setTracks((prev) =>
        prev.map((t) => {
          const trackConfig = preset.tracks.find((pt) => pt.id === t.id);
          if (trackConfig && trackConfig.enabled && trackConfig.volume > 0) {
            ambientEngineRef.current?.playTrack({
              ...t,
              volume: trackConfig.volume,
              isPlaying: true,
            });
            return { ...t, volume: trackConfig.volume, isPlaying: true };
          }
          return { ...t, volume: 0, isPlaying: false };
        })
      );

      if (preset.binaural) {
        setBinauralState(preset.binaural);
        if (preset.binaural.enabled && binauralEngineRef.current) {
          binauralEngineRef.current.start(
            preset.binaural.baseFrequency,
            preset.binaural.deltaFrequency,
            preset.binaural.volume
          );
        }
      }

      if (preset.visualizer) {
        setVisualizerConfig(preset.visualizer);
      }

      setIsMasterPlaying(true);
    }, 150);
  };

  const handleSaveCurrentMix = async (name: string, description: string) => {
    const newPreset: SoundMixPreset = {
      name,
      description,
      isCustom: true,
      tracks: tracks.map((t) => ({
        id: t.id,
        volume: t.volume,
        enabled: t.isPlaying && t.volume > 0,
      })),
      binaural: binauralState,
      visualizer: visualizerConfig,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPreset),
      });
      const data = await res.json();
      if (data.success && data.preset) {
        setPresets((prev) => [data.preset, ...prev]);
        setActivePresetId(data.preset.id);
        return;
      }
    } catch (e) {
      console.warn('Could not save to MongoDB, saving to localStorage');
    }

    const localId = `local-${Date.now()}`;
    const localPreset = { ...newPreset, id: localId };
    const updatedPresets = [localPreset, ...presets];
    setPresets(updatedPresets);
    setActivePresetId(localId);
    localStorage.setItem('radiocolchon_presets', JSON.stringify(updatedPresets));
  };

  const handleDeletePreset = async (presetId: string) => {
    try {
      await fetch(`/api/presets/${presetId}`, { method: 'DELETE' });
    } catch (e) {}

    const filtered = presets.filter((p) => p.id !== presetId);
    setPresets(filtered);
    localStorage.setItem('radiocolchon_presets', JSON.stringify(filtered));
  };

  // Filtered tracks
  const filteredTracks = tracks.filter((t) => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'active') return t.isPlaying && t.volume > 0;
    return t.category === categoryFilter;
  });

  const activeCount = tracks.filter((t) => t.isPlaying && t.volume > 0).length;

  return (
    <main className="relative min-h-screen pb-20 text-[var(--foreground)] flex flex-col justify-between selection:bg-[var(--accent)]/20">
      {/* Background Visualizer (Subtle Canvas) */}
      <BackgroundVisualizer config={visualizerConfig} analyserNode={analyserNode} />

      {/* Zen Minimalist Master Header */}
      <MasterControls
        isPlaying={isMasterPlaying}
        activeCount={activeCount}
        masterVolume={masterVolume}
        isMuted={isMasterMuted}
        timerSecondsRemaining={timerRemaining}
        isBinauralActive={binauralState.enabled && !binauralState.isMuted}
        isPhysicalRainActive={isPhysicalRainActive}
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        onToggleMasterPlay={handleToggleMasterPlay}
        onVolumeChange={handleMasterVolume}
        onToggleMute={handleMasterMute}
        onRandomizeMix={handleRandomizeMix}
        onStopAll={handleStopAll}
        onOpenTimer={() => setShowTimerModal(true)}
        onToggleBinaural={() => setShowBinauralDrawer(true)}
        onOpenVisualizer={() => setShowVisualizerModal(true)}
        onOpenPresets={() => setShowPresetsModal(true)}
        onOpenAIStudio={() => setShowAIStudioModal(true)}
        onOpenPhysicalAcoustics={() => setShowPhysicalModal(true)}
      />

      {/* Main Content Area */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-8 w-full flex-1">
        {/* Category Filters Bar */}
        <div className="flex items-center justify-between gap-3 overflow-x-auto pb-2 scrollbar-none mb-8">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface)] border-2 border-[var(--border-muted)]">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === 'all'
                  ? 'bg-[var(--border-muted)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Todos ({tracks.length})
            </button>
            <button
              onClick={() => setCategoryFilter('nature')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === 'nature'
                  ? 'bg-[var(--border-muted)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Naturaleza
            </button>
            <button
              onClick={() => setCategoryFilter('relax')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === 'relax'
                  ? 'bg-[var(--accent)]/20 text-[var(--accent)] border-2 border-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--accent)]'
              }`}
            >
              Creados con IA
            </button>
            <button
              onClick={() => setCategoryFilter('noise')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === 'noise'
                  ? 'bg-[var(--border-muted)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Ruido y Síntesis
            </button>
            {activeCount > 0 && (
              <button
                onClick={() => setCategoryFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                  categoryFilter === 'active'
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--accent)] hover:text-[var(--text-primary)]'
                }`}
              >
                Activos ({activeCount})
              </button>
            )}
          </div>

          {/* Quick AI Generator Discreet Button */}
          <button
            onClick={() => setShowAIStudioModal(true)}
            className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-[var(--border-muted)] bg-[var(--surface)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>+ Generar ambiente con IA</span>
          </button>
        </div>

        {/* Minimalist Sounds Grid (A Soft Murmur Style) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredTracks.map((track) => (
            <SoundCard
              key={track.id}
              track={track}
              onVolumeChange={handleVolumeChange}
              onTogglePlay={handleTogglePlay}
              onToggleMute={handleToggleMute}
            />
          ))}
        </div>

        {/* Minimalist Acoustic Telemetry Footer */}
        <div className="mt-12 py-3 px-4 rounded-xl border-2 border-[var(--border-muted)] bg-[var(--surface)] flex items-center justify-between text-[11px] text-[var(--text-primary)] font-mono font-bold shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"></span>
            <span>{activeCount} {activeCount === 1 ? 'canal activo' : 'canales activos'}</span>
          </div>
          <div>
            <span>RadioColchón Zen Engine</span>
          </div>
        </div>
      </div>

      {/* Floating Action Button (FAB) for Binaural Drawer */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        <button
          onClick={() => setShowAIStudioModal(true)}
          className="p-3.5 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-2xl hover:scale-105 transition-all shadow-purple-500/30"
          title="Generar Sonido con IA"
        >
          <Sparkles className="w-5 h-5" />
        </button>

        <button
          onClick={() => setShowBinauralDrawer(true)}
          className={`group flex items-center gap-2.5 px-5 py-3.5 rounded-full shadow-2xl transition-all duration-300 ${
            binauralState.enabled
              ? 'bg-gradient-to-r from-cyan-500 to-indigo-500 text-night-950 font-bold shadow-cyan-500/30 scale-105 animate-glow'
              : 'bg-night-900/90 hover:bg-night-850 text-slate-200 border border-white/20 hover:border-cyan-400/50'
          }`}
        >
          <Headphones className={`w-5 h-5 ${binauralState.enabled ? 'animate-bounce' : 'text-cyan-400'}`} />
          <span className="text-xs tracking-wide">
            {binauralState.enabled
              ? `Binaural: ${binauralState.waveType.toUpperCase()}`
              : '🧠 Ondas Binaurales'}
          </span>
        </button>
      </div>

      {/* Modals & Overlays */}
      {/* 1. Binaural Drawer Modal */}
      {showBinauralDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <BinauralDrawer
            state={binauralState}
            onToggle={handleToggleBinaural}
            onChange={handleBinauralChange}
            onClose={() => setShowBinauralDrawer(false)}
          />
        </div>
      )}

      {/* 2. Sleep Timer Modal */}
      {showTimerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <SleepTimerModal
            remainingSeconds={timerRemaining}
            onStartTimer={handleStartTimer}
            onCancelTimer={handleCancelTimer}
            onClose={() => setShowTimerModal(false)}
          />
        </div>
      )}

      {/* 3. Visualizer Controls Modal */}
      {showVisualizerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <VisualizerControls
            config={visualizerConfig}
            onChange={setVisualizerConfig}
            onClose={() => setShowVisualizerModal(false)}
          />
        </div>
      )}

      {/* 4. Presets Modal */}
      {showPresetsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <PresetManager
            presets={presets}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onSaveCurrentMix={handleSaveCurrentMix}
            onDeletePreset={handleDeletePreset}
            onClose={() => setShowPresetsModal(false)}
          />
        </div>
      )}

      {/* 5. AI Sound Studio Modal */}
      {showAIStudioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <AISoundStudioModal
            onSoundGenerated={handleAISoundGenerated}
            onClose={() => setShowAIStudioModal(false)}
          />
        </div>
      )}

      {/* 6. Physical Acoustics Surface Controls Modal */}
      {showPhysicalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
          <AcousticPhysicalControls
            config={physicalConfig}
            isActive={isPhysicalRainActive}
            onToggle={handleTogglePhysicalRain}
            onChange={handlePhysicalConfigChange}
            onClose={() => setShowPhysicalModal(false)}
          />
        </div>
      )}
    </main>
  );
}
