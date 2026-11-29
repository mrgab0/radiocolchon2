import { BrainwaveBand, BrainwaveType } from '@/types/audio';

export const BRAINWAVE_BANDS: BrainwaveBand[] = [
  {
    type: 'delta',
    name: 'Delta',
    minDelta: 0.5,
    maxDelta: 4.0,
    defaultDelta: 2.5,
    recommendedBase: 136.1, // Earth year frequency / OM
    description: 'Sueño profundo sin sueños, regeneración celular y liberación de hormona de crecimiento.',
    benefit: 'Inducción de Sueño Profundo & Recuperación',
    color: '#38bdf8', // Light blue
    badge: '0.5 - 4.0 Hz',
  },
  {
    type: 'theta',
    name: 'Theta',
    minDelta: 4.0,
    maxDelta: 8.0,
    defaultDelta: 6.0,
    recommendedBase: 216.0, // Sub-harmonic of 432Hz
    description: 'Meditación profunda, sueño REM, relajación intensa e incremento de creatividad.',
    benefit: 'Meditación & Sueño Lúcido',
    color: '#818cf8', // Indigo
    badge: '4.0 - 8.0 Hz',
  },
  {
    type: 'alpha',
    name: 'Alpha',
    minDelta: 8.0,
    maxDelta: 14.0,
    defaultDelta: 10.0,
    recommendedBase: 256.0, // Scientific C
    description: 'Calma consciente, reducción de ansiedad, relajación lúcida y estado de flujo.',
    benefit: 'Paz Mental & Antiestrés',
    color: '#34d399', // Emerald
    badge: '8.0 - 14.0 Hz',
  },
  {
    type: 'beta',
    name: 'Beta',
    minDelta: 14.0,
    maxDelta: 30.0,
    defaultDelta: 20.0,
    recommendedBase: 300.0,
    description: 'Concentración activa, resolución de problemas y alto estado de alerta.',
    benefit: 'Enfoque & Productividad',
    color: '#fbbf24', // Amber
    badge: '14.0 - 30.0 Hz',
  },
  {
    type: 'gamma',
    name: 'Gamma',
    minDelta: 30.0,
    maxDelta: 50.0,
    defaultDelta: 40.0,
    recommendedBase: 432.0,
    description: 'Procesamiento de información de alta velocidad, agudeza mental y memoria.',
    benefit: 'Máxima Cognición',
    color: '#f472b6', // Pink
    badge: '30.0 - 50.0 Hz',
  },
];

export const SOLFEGGIO_FREQUENCIES = [
  { freq: 174, name: '174 Hz', desc: 'Alivio del dolor y tensión' },
  { freq: 285, name: '285 Hz', desc: 'Regeneración y vitalidad' },
  { freq: 396, name: '396 Hz', desc: 'Liberación de miedos y culpa' },
  { freq: 432, name: '432 Hz', desc: 'Armonía universal (Afinación natural)' },
  { freq: 528, name: '528 Hz', desc: 'Frecuencia milagrosa y reparación' },
  { freq: 639, name: '639 Hz', desc: 'Conexión y relaciones armónicas' },
];

export class BinauralEngine {
  private ctx: AudioContext | null = null;
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private leftGain: GainNode | null = null;
  private rightGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private merger: ChannelMergerNode | null = null;
  private analyser: AnalyserNode | null = null;

  private isRunning: boolean = false;
  private baseFreq: number = 216;
  private deltaFreq: number = 3.5;
  private volume: number = 0.5;
  private isMuted: boolean = false;

  constructor(ctx?: AudioContext) {
    if (ctx) {
      this.ctx = ctx;
    }
  }

  public setAudioContext(ctx: AudioContext) {
    this.ctx = ctx;
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public start(baseFreq = this.baseFreq, deltaFreq = this.deltaFreq, volume = this.volume) {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isRunning) {
      this.updateFrequencies(baseFreq, deltaFreq);
      this.setVolume(volume);
      return;
    }

    this.baseFreq = baseFreq;
    this.deltaFreq = deltaFreq;
    this.volume = volume;

    const now = this.ctx.currentTime;

    // Master Gain for Binaural Output
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, now);
    const targetGain = this.isMuted ? 0 : this.volume * 0.4; // Soft volume factor for sine waves
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, targetGain), now + 0.5);

    // Channel Merger for true stereo separation (Channel 0 = Left, Channel 1 = Right)
    this.merger = this.ctx.createChannelMerger(2);

    // Analyser Node for Visual feedback
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    // Left Ear: Pure Sine at baseFreq
    this.leftOsc = this.ctx.createOscillator();
    this.leftOsc.type = 'sine';
    this.leftOsc.frequency.setValueAtTime(this.baseFreq, now);

    this.leftGain = this.ctx.createGain();
    this.leftGain.gain.setValueAtTime(1.0, now);
    this.leftOsc.connect(this.leftGain);
    this.leftGain.connect(this.merger, 0, 0); // Connect to Left Output Channel

    // Right Ear: Pure Sine at baseFreq + deltaFreq
    this.rightOsc = this.ctx.createOscillator();
    this.rightOsc.type = 'sine';
    this.rightOsc.frequency.setValueAtTime(this.baseFreq + this.deltaFreq, now);

    this.rightGain = this.ctx.createGain();
    this.rightGain.gain.setValueAtTime(1.0, now);
    this.rightOsc.connect(this.rightGain);
    this.rightGain.connect(this.merger, 0, 1); // Connect to Right Output Channel

    // Connect Merger to Master Binaural Gain -> Analyser -> Destination
    this.merger.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.leftOsc.start(now);
    this.rightOsc.start(now);

    this.isRunning = true;
  }

  public stop() {
    if (!this.isRunning || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    // Smooth ramp down to avoid clicks
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

    setTimeout(() => {
      try {
        this.leftOsc?.stop();
        this.rightOsc?.stop();
        this.leftOsc?.disconnect();
        this.rightOsc?.disconnect();
        this.leftGain?.disconnect();
        this.rightGain?.disconnect();
        this.merger?.disconnect();
        this.masterGain?.disconnect();
      } catch (e) {
        // Ignore if already disconnected
      }
      this.leftOsc = null;
      this.rightOsc = null;
      this.isRunning = false;
    }, 320);
  }

  public updateFrequencies(baseFreq: number, deltaFreq: number) {
    this.baseFreq = baseFreq;
    this.deltaFreq = deltaFreq;

    if (!this.isRunning || !this.ctx || !this.leftOsc || !this.rightOsc) return;

    const now = this.ctx.currentTime;
    // Use linearRamp for smooth non-clicking frequency glides
    this.leftOsc.frequency.cancelScheduledValues(now);
    this.leftOsc.frequency.linearRampToValueAtTime(this.baseFreq, now + 0.15);

    this.rightOsc.frequency.cancelScheduledValues(now);
    this.rightOsc.frequency.linearRampToValueAtTime(this.baseFreq + this.deltaFreq, now + 0.15);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (!this.isRunning || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const target = this.isMuted ? 0 : this.volume * 0.4;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.1);
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    this.setVolume(this.volume);
  }

  public getStatus() {
    return {
      isRunning: this.isRunning,
      baseFreq: this.baseFreq,
      deltaFreq: this.deltaFreq,
      volume: this.volume,
      isMuted: this.isMuted,
    };
  }
}
