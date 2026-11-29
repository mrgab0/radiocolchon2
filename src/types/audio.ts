export type SoundCategory = 'nature' | 'urban' | 'noise' | 'relax' | 'binaural';

export interface SoundTrack {
  id: string;
  name: string;
  category: SoundCategory;
  iconName: string; // lucide icon identifier
  audioSrc?: string; // Path in /media/audio or public
  isSynthesized?: boolean; // If generated procedurally with Web Audio API (e.g. noise)
  noiseType?: 'white' | 'pink' | 'brown' | 'rain_synth' | 'wind_synth' | 'stream_synth';
  volume: number; // 0 to 1
  isPlaying: boolean;
  isMuted: boolean;
  color: string;
  description: string;
}

export type BrainwaveType = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma' | 'custom';

export interface BrainwaveBand {
  type: BrainwaveType;
  name: string;
  minDelta: number;
  maxDelta: number;
  defaultDelta: number;
  description: string;
  benefit: string;
  recommendedBase: number;
  color: string;
  badge: string;
}

export interface BinauralState {
  enabled: boolean;
  waveType: BrainwaveType;
  baseFrequency: number; // Carrier Hz (e.g. 200 Hz)
  deltaFrequency: number; // Beat difference Hz (e.g. 3.5 Hz for deep sleep)
  volume: number; // 0 to 1
  isMuted: boolean;
  solfeggioFreq?: number;
}

export type VisualizerMode = 'rain' | 'aurora' | 'waves' | 'breathe' | 'particles' | 'fireflies';

export type ColorTheme = 'midnight' | 'emerald' | 'ember' | 'nebula' | 'pure_dark';

export interface VisualizerConfig {
  mode: VisualizerMode;
  intensity: number; // 0.05 (dark) to 1.0 (vibrant)
  speed: number; // 0.2 to 2.0
  theme: ColorTheme;
  audioReactive: boolean;
}

export interface SoundMixPreset {
  id?: string;
  name: string;
  description?: string;
  isCustom?: boolean;
  tracks: {
    id: string;
    volume: number;
    enabled: boolean;
  }[];
  binaural?: BinauralState;
  visualizer?: VisualizerConfig;
  createdAt?: string;
}

export type RainSurface = 'glass' | 'tin_roof' | 'foliage' | 'tent' | 'puddle';

export interface PhysicalAcousticConfig {
  surface: RainSurface;
  dropletDensity: number; // 0.1 to 2.0
  dropletMass: number; // 0.5 to 2.0
  gustVelocity: number; // 0.0 to 1.5
  fireCrackleDensity: number; // 0.0 to 1.0
}

export interface AIGenerationRequest {
  prompt: string;
  category?: SoundCategory;
  durationSeconds?: number;
}

export interface SleepTimerState {
  isActive: boolean;
  totalDurationSeconds: number;
  remainingSeconds: number;
  fadeDurationSeconds: number;
}
