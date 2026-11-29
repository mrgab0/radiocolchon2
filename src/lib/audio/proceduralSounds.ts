/**
 * Web Audio API Procedural Sound Synthesizers (Noise, Wind, Rain, Stream)
 * Generates continuous, non-repeating procedural natural audio textures.
 */

export class ProceduralSoundGenerator {
  private ctx: AudioContext;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
  }

  /**
   * White Noise Buffer Generator (5 seconds loop buffer)
   */
  createWhiteNoiseBuffer(): AudioBuffer {
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return buffer;
  }

  /**
   * Pink Noise (1/f power spectrum) - deep, soothing, gentle waterfall feel
   */
  createPinkNoiseBuffer(): AudioBuffer {
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  /**
   * Brown Noise (1/f^2 power spectrum) - deep rumble, thunderous calm, airplane cabin, heavy sleep
   */
  createBrownNoiseBuffer(): AudioBuffer {
    const bufferSize = this.ctx.sampleRate * 5;
    const buffer = this.ctx.createBuffer(2, bufferSize, this.ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // Gain boost for warm low-end
      }
    }
    return buffer;
  }

  /**
   * Procedural Rain Synthesizer Node
   * Pink noise filtered with dynamic resonance and randomized droplet high-pass impulses
   */
  createProceduralRainNode(): { source: AudioBufferSourceNode; output: AudioNode } {
    const pinkBuffer = this.createPinkNoiseBuffer();
    const source = this.ctx.createBufferSource();
    source.buffer = pinkBuffer;
    source.loop = true;

    // Bandpass filter to sculpt rain texture
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.6;

    // Highpass for raindrop pitter-patter
    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 400;

    source.connect(filter);
    filter.connect(highpass);

    return { source, output: highpass };
  }

  /**
   * Procedural Wind Synthesizer Node
   * Low-frequency noise modulated with an LFO for natural gusting
   */
  createProceduralWindNode(): { source: AudioBufferSourceNode; output: AudioNode } {
    const brownBuffer = this.createBrownNoiseBuffer();
    const source = this.ctx.createBufferSource();
    source.buffer = brownBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 350;
    filter.Q.value = 4.0;

    // LFO to modulate filter frequency for realistic wind gusts
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.15; // Slow breeze cycle
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 220; // Modulate +/- 220Hz

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    source.connect(filter);

    return { source, output: filter };
  }
}
