import { ProceduralSoundGenerator } from './proceduralSounds';
import { SoundTrack } from '@/types/audio';

export interface ActiveSoundNode {
  trackId: string;
  sourceType: 'media' | 'procedural';
  audioElement?: HTMLAudioElement;
  sourceNode?: AudioNode;
  gainNode: GainNode;
  pannerNode?: StereoPannerNode;
}

export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterAnalyser: AnalyserNode | null = null;
  private proceduralGen: ProceduralSoundGenerator | null = null;

  private activeNodes: Map<string, ActiveSoundNode> = new Map();
  private masterVolume: number = 0.8;
  private isMasterMuted: boolean = false;

  // Sleep Timer
  private timerInterval: NodeJS.Timeout | null = null;
  private timerRemainingSeconds: number = 0;
  private timerTotalDuration: number = 0;
  private timerFadeDuration: number = 60; // 60 seconds fade out
  private onTimerTick?: (remaining: number) => void;
  private onTimerEnd?: () => void;

  constructor() {
    // Lazy AudioContext initialization on first user interaction
  }

  public initContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMasterMuted ? 0 : this.masterVolume, this.ctx.currentTime);

      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 128;
      this.masterAnalyser.smoothingTimeConstant = 0.85;

      this.masterGain.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.ctx.destination);

      this.proceduralGen = new ProceduralSoundGenerator(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public getContext(): AudioContext | null {
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.masterAnalyser;
  }

  /**
   * Play or update an ambient sound track
   */
  public playTrack(track: SoundTrack) {
    const ctx = this.initContext();
    const existing = this.activeNodes.get(track.id);

    if (existing) {
      this.setTrackVolume(track.id, track.isMuted ? 0 : track.volume);
      return;
    }

    const now = ctx.currentTime;
    const gainNode = ctx.createGain();
    const targetVol = track.isMuted ? 0 : track.volume;
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(0.001, targetVol), now + 0.3);
    gainNode.connect(this.masterGain!);

    if (track.isSynthesized && this.proceduralGen) {
      // Procedural Web Audio Generation
      let sourceNode: AudioNode;
      let bufferSource: AudioBufferSourceNode | null = null;

      if (track.noiseType === 'white') {
        const buffer = this.proceduralGen.createWhiteNoiseBuffer();
        bufferSource = ctx.createBufferSource();
        bufferSource.buffer = buffer;
        bufferSource.loop = true;
        bufferSource.connect(gainNode);
        sourceNode = bufferSource;
      } else if (track.noiseType === 'pink') {
        const buffer = this.proceduralGen.createPinkNoiseBuffer();
        bufferSource = ctx.createBufferSource();
        bufferSource.buffer = buffer;
        bufferSource.loop = true;
        bufferSource.connect(gainNode);
        sourceNode = bufferSource;
      } else if (track.noiseType === 'brown') {
        const buffer = this.proceduralGen.createBrownNoiseBuffer();
        bufferSource = ctx.createBufferSource();
        bufferSource.buffer = buffer;
        bufferSource.loop = true;
        bufferSource.connect(gainNode);
        sourceNode = bufferSource;
      } else if (track.noiseType === 'rain_synth') {
        const synth = this.proceduralGen.createProceduralRainNode();
        synth.output.connect(gainNode);
        synth.source.start();
        sourceNode = synth.source;
      } else if (track.noiseType === 'wind_synth') {
        const synth = this.proceduralGen.createProceduralWindNode();
        synth.output.connect(gainNode);
        synth.source.start();
        sourceNode = synth.source;
      } else {
        const buffer = this.proceduralGen.createPinkNoiseBuffer();
        bufferSource = ctx.createBufferSource();
        bufferSource.buffer = buffer;
        bufferSource.loop = true;
        bufferSource.connect(gainNode);
        sourceNode = bufferSource;
      }

      if (bufferSource) {
        bufferSource.start();
      }

      this.activeNodes.set(track.id, {
        trackId: track.id,
        sourceType: 'procedural',
        sourceNode,
        gainNode,
      });
    } else if (track.audioSrc) {
      // HTML5 Audio Stream / Local Media Audio
      const audio = new Audio(track.audioSrc);
      audio.crossOrigin = 'anonymous';
      audio.loop = true;
      audio.preload = 'auto';

      let sourceNode: MediaElementAudioSourceNode;
      try {
        sourceNode = ctx.createMediaElementSource(audio);
        sourceNode.connect(gainNode);
      } catch (e) {
        // In case audio element is already connected elsewhere or fallback
        audio.volume = targetVol * this.masterVolume;
      }

      audio.play().catch((err) => {
        console.warn(`Could not play audio track ${track.name}, falling back to procedural synth`, err);
        // Fallback to procedural synth if file fails to load
        this.fallbackToSynth(track, gainNode);
      });

      this.activeNodes.set(track.id, {
        trackId: track.id,
        sourceType: 'media',
        audioElement: audio,
        gainNode,
      });
    }
  }

  private fallbackToSynth(track: SoundTrack, gainNode: GainNode) {
    if (!this.ctx || !this.proceduralGen) return;
    const synth = this.proceduralGen.createProceduralRainNode();
    synth.output.connect(gainNode);
    synth.source.start();
  }

  public stopTrack(trackId: string) {
    const node = this.activeNodes.get(trackId);
    if (!node || !this.ctx) return;

    const now = this.ctx.currentTime;
    // Fade out smoothly
    node.gainNode.gain.setValueAtTime(Math.max(0.001, node.gainNode.gain.value), now);
    node.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

    setTimeout(() => {
      if (node.audioElement) {
        node.audioElement.pause();
        node.audioElement.src = '';
      }
      if (node.sourceNode && 'stop' in node.sourceNode) {
        try {
          (node.sourceNode as AudioBufferSourceNode).stop();
        } catch (e) {}
      }
      node.gainNode.disconnect();
      this.activeNodes.delete(trackId);
    }, 320);
  }

  public setTrackVolume(trackId: string, volume: number) {
    const node = this.activeNodes.get(trackId);
    if (!node || !this.ctx) return;

    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, volume));
    node.gainNode.gain.cancelScheduledValues(now);
    node.gainNode.gain.linearRampToValueAtTime(clamped, now + 0.1);
  }

  public setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (!this.masterGain || !this.ctx) return;

    const now = this.ctx.currentTime;
    const target = this.isMasterMuted ? 0 : this.masterVolume;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + 0.1);
  }

  public setMasterMute(muted: boolean) {
    this.isMasterMuted = muted;
    this.setMasterVolume(this.masterVolume);
  }

  public stopAll() {
    this.activeNodes.forEach((node, trackId) => {
      this.stopTrack(trackId);
    });
  }

  // --- Sleep Timer with Smooth Exponential Fade-out ---

  public startSleepTimer(
    durationMinutes: number,
    onTick?: (remaining: number) => void,
    onEnd?: () => void
  ) {
    this.clearSleepTimer();

    this.timerTotalDuration = durationMinutes * 60;
    this.timerRemainingSeconds = this.timerTotalDuration;
    this.onTimerTick = onTick;
    this.onTimerEnd = onEnd;

    this.timerInterval = setInterval(() => {
      this.timerRemainingSeconds--;

      if (this.onTimerTick) {
        this.onTimerTick(this.timerRemainingSeconds);
      }

      // Smooth Fade-out in final 60 seconds
      if (this.timerRemainingSeconds <= this.timerFadeDuration && this.timerRemainingSeconds > 0) {
        const fadeRatio = this.timerRemainingSeconds / this.timerFadeDuration;
        if (this.masterGain && this.ctx) {
          const fadeVol = Math.max(0.001, this.masterVolume * fadeRatio);
          this.masterGain.gain.setValueAtTime(fadeVol, this.ctx.currentTime);
        }
      }

      if (this.timerRemainingSeconds <= 0) {
        this.clearSleepTimer();
        this.stopAll();
        if (this.onTimerEnd) {
          this.onTimerEnd();
        }
      }
    }, 1000);
  }

  public clearSleepTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.timerRemainingSeconds = 0;
    this.timerTotalDuration = 0;
    // Restore master volume
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMasterMuted ? 0 : this.masterVolume, this.ctx.currentTime);
    }
  }

  public getTimerRemaining(): number {
    return this.timerRemainingSeconds;
  }
}
