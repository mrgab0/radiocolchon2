import { PhysicalAcousticConfig, RainSurface } from '@/types/audio';

export interface SurfaceAcousticProfile {
  name: string;
  description: string;
  centerFreq: number;
  qFactor: number;
  decayMs: number;
  highpassFreq: number;
  color: string;
}

export const SURFACE_PROFILES: Record<RainSurface, SurfaceAcousticProfile> = {
  glass: {
    name: 'Ventana de Cristal',
    description: 'Impacto nítido y claro con resonancia cristalina aguda.',
    centerFreq: 2400,
    qFactor: 4.5,
    decayMs: 12,
    highpassFreq: 600,
    color: '#38bdf8',
  },
  tin_roof: {
    name: 'Tejado de Chapa / Zinc',
    description: 'Resonancia metálica rústica de cabaña en tormenta.',
    centerFreq: 820,
    qFactor: 7.0,
    decayMs: 28,
    highpassFreq: 250,
    color: '#94a3b8',
  },
  foliage: {
    name: 'Hojas de Bosque',
    description: 'Goteo suave y amortiguado sobre vegetación espesa.',
    centerFreq: 1500,
    qFactor: 2.2,
    decayMs: 16,
    highpassFreq: 400,
    color: '#10b981',
  },
  tent: {
    name: 'Tienda de Campaña',
    description: 'Tamborileo grave y envolvente sobre lona impermeable.',
    centerFreq: 480,
    qFactor: 3.5,
    decayMs: 35,
    highpassFreq: 150,
    color: '#f59e0b',
  },
  puddle: {
    name: 'Charco de Agua',
    description: 'Salpicaduras húmedas con micro-burbujas resonantes.',
    centerFreq: 1200,
    qFactor: 3.0,
    decayMs: 22,
    highpassFreq: 300,
    color: '#06b6d4',
  },
};

export class GranularPhysicalAudioEngine {
  private ctx: AudioContext;
  private outputGain: GainNode;
  private isRunning: boolean = false;

  // Rain Nodes
  private rainBackgroundGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainResonator: BiquadFilterNode | null = null;
  private rainIntervalId: number | null = null;

  // Fire Nodes
  private fireCrackleIntervalId: number | null = null;
  private fireHissGain: GainNode | null = null;

  private config: PhysicalAcousticConfig = {
    surface: 'glass',
    dropletDensity: 1.0,
    dropletMass: 1.0,
    gustVelocity: 0.5,
    fireCrackleDensity: 0.5,
  };

  constructor(ctx: AudioContext, destinationNode: AudioNode) {
    this.ctx = ctx;
    this.outputGain = this.ctx.createGain();
    this.outputGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
    this.outputGain.connect(destinationNode);
  }

  public setVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    this.outputGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
  }

  public updateConfig(newConfig: Partial<PhysicalAcousticConfig>) {
    this.config = { ...this.config, ...newConfig };
    if (this.isRunning) {
      this.applySurfaceProfile();
    }
  }

  public getConfig(): PhysicalAcousticConfig {
    return { ...this.config };
  }

  public startRainPhysics() {
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.rainIntervalId !== null) return;
    this.isRunning = true;

    // 1. Continuous Rain Drizzle Bed (Pink noise base)
    const bufferSize = this.ctx.sampleRate * 4;
    const pinkBuffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = pinkBuffer.getChannelData(c);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.96 * b1 + white * 0.15;
        b2 = 0.86 * b2 + white * 0.3;
        data[i] = (b0 + b1 + b2) * 0.08;
      }
    }

    const rainBedSource = this.ctx.createBufferSource();
    rainBedSource.buffer = pinkBuffer;
    rainBedSource.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';

    this.rainResonator = this.ctx.createBiquadFilter();
    this.rainResonator.type = 'peaking';

    this.rainBackgroundGain = this.ctx.createGain();
    this.rainBackgroundGain.gain.setValueAtTime(0.25, this.ctx.currentTime);

    this.applySurfaceProfile();

    rainBedSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainResonator);
    this.rainResonator.connect(this.rainBackgroundGain);
    this.rainBackgroundGain.connect(this.outputGain);
    rainBedSource.start();

    // 2. Granular Stochastic Droplets Scheduler
    this.scheduleDroplets();
  }

  private applySurfaceProfile() {
    const profile = SURFACE_PROFILES[this.config.surface] || SURFACE_PROFILES.glass;
    if (this.rainFilter && this.rainResonator) {
      const now = this.ctx.currentTime;
      this.rainFilter.frequency.linearRampToValueAtTime(profile.centerFreq, now + 0.1);
      this.rainFilter.Q.linearRampToValueAtTime(profile.qFactor, now + 0.1);

      this.rainResonator.frequency.linearRampToValueAtTime(profile.centerFreq * 1.5, now + 0.1);
      this.rainResonator.gain.linearRampToValueAtTime(8, now + 0.1);
      this.rainResonator.Q.linearRampToValueAtTime(profile.qFactor, now + 0.1);
    }
  }

  private scheduleDroplets() {
    const triggerNextDroplet = () => {
      if (!this.isRunning) return;

      this.synthesizeSingleDroplet();

      // Density controls average delay between stochastic droplets
      const baseDelay = 1000 / (25 * this.config.dropletDensity);
      const jitter = (Math.random() * 0.8 + 0.6) * baseDelay;

      this.rainIntervalId = window.setTimeout(triggerNextDroplet, jitter);
    };

    triggerNextDroplet();
  }

  private synthesizeSingleDroplet() {
    const profile = SURFACE_PROFILES[this.config.surface] || SURFACE_PROFILES.glass;
    const now = this.ctx.currentTime;

    // Random mass and impact energy
    const mass = (Math.random() * 0.8 + 0.6) * this.config.dropletMass;
    const centerFreq = profile.centerFreq * (1 + (Math.random() - 0.5) * 0.35);

    // Micro impulse noise
    const impulseSamples = Math.floor((this.ctx.sampleRate * (profile.decayMs * mass)) / 1000);
    if (impulseSamples <= 0) return;

    const buffer = this.ctx.createBuffer(1, impulseSamples, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < impulseSamples; i++) {
      const envelope = Math.exp(-i / (impulseSamples * 0.25));
      data[i] = (Math.random() * 2 - 1) * envelope;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    // Resonant bandpass for droplet impact
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(centerFreq, now);
    bandpass.Q.setValueAtTime(profile.qFactor, now);

    // Spatial Stereo Panner (Random position across ear horizon)
    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime((Math.random() * 2 - 1) * 0.85, now);

    const gain = this.ctx.createGain();
    const dropletGain = (Math.random() * 0.35 + 0.25) * mass;
    gain.gain.setValueAtTime(dropletGain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (profile.decayMs * mass) / 1000);

    source.connect(bandpass);
    bandpass.connect(panner);
    panner.connect(gain);
    gain.connect(this.outputGain);

    source.start(now);
  }

  public stopRainPhysics() {
    this.isRunning = false;
    if (this.rainIntervalId !== null) {
      clearTimeout(this.rainIntervalId);
      this.rainIntervalId = null;
    }
  }

  public stopAll() {
    this.stopRainPhysics();
    if (this.fireCrackleIntervalId !== null) {
      clearTimeout(this.fireCrackleIntervalId);
      this.fireCrackleIntervalId = null;
    }
  }
}
