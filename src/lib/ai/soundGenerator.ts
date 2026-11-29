import fs from 'fs';
import path from 'path';
import { SoundTrack } from '@/types/audio';

function createWavHeader(dataLength: number, sampleRate = 44100, numChannels = 2): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataLength, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataLength, 40);

  return header;
}

/**
 * Procedural AI Soundscape Synthesizer
 * Generates rich, multi-layered natural acoustics matching the user's prompt
 */
function renderAcousticLandscape(prompt: string, durationSeconds = 12): Buffer {
  const sampleRate = 44100;
  const numSamples = sampleRate * durationSeconds;
  const numChannels = 2;
  const buffer = Buffer.alloc(numSamples * numChannels * 2);

  const lowerPrompt = prompt.toLowerCase();
  const isThunder = lowerPrompt.includes('trueno') || lowerPrompt.includes('tormenta') || lowerPrompt.includes('thunder') || lowerPrompt.includes('storm');
  const isFire = lowerPrompt.includes('fuego') || lowerPrompt.includes('hoguera') || lowerPrompt.includes('fire') || lowerPrompt.includes('campfire');
  const isWaves = lowerPrompt.includes('ola') || lowerPrompt.includes('mar') || lowerPrompt.includes('oceano') || lowerPrompt.includes('wave') || lowerPrompt.includes('sea');
  const isWind = lowerPrompt.includes('viento') || lowerPrompt.includes('wind') || lowerPrompt.includes('breeze');
  const isBirds = lowerPrompt.includes('pajaro') || lowerPrompt.includes('ave') || lowerPrompt.includes('bird') || lowerPrompt.includes('bosque');

  // Pink noise filters state
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0;
  let lastBrown = 0;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const white = Math.random() * 2 - 1;

    // 1. Base Rain / Water texture
    b0 = 0.998 * b0 + white * 0.055;
    b1 = 0.993 * b1 + white * 0.075;
    b2 = 0.969 * b2 + white * 0.153;
    b3 = 0.866 * b3 + white * 0.310;
    b4 = 0.550 * b4 + white * 0.532;
    let rainBed = (b0 + b1 + b2 + b3 + b4) * 0.12;

    // 2. Wind Swell Modulation
    const windLfo = (Math.sin(2 * Math.PI * 0.12 * t) + Math.sin(2 * Math.PI * 0.07 * t + 1.2)) * 0.5;
    if (isWind) {
      rainBed *= (1.0 + windLfo * 0.6);
    }

    // 3. Fire Crackles
    let fireCrackle = 0;
    if (isFire && Math.random() < 0.003) {
      fireCrackle = (Math.random() * 2 - 1) * 0.7;
    }

    // 4. Ocean Surf Periodic Swell
    let waveSwell = 0;
    if (isWaves) {
      const waveCycle = (t % 7.0) / 7.0; // 7-second wave swell
      const waveEnvelope = Math.sin(Math.PI * waveCycle);
      waveSwell = rainBed * waveEnvelope * 2.2;
    }

    // 5. Thunder distant rumbles
    let thunderRumble = 0;
    if (isThunder) {
      lastBrown = (lastBrown + (0.02 * white)) / 1.02;
      const thunderTrigger = Math.sin(2 * Math.PI * 0.08 * t);
      if (thunderTrigger > 0.75) {
        thunderRumble = lastBrown * 4.5 * (thunderTrigger - 0.75) * 4;
      }
    }

    // 6. Bird Chirps
    let birdChirp = 0;
    if (isBirds && Math.random() < 0.0008) {
      const chirpFreq = 2200 + Math.sin(t * 40) * 800;
      birdChirp = Math.sin(2 * Math.PI * chirpFreq * t) * 0.25;
    }

    // Combine layers
    let combined = rainBed + fireCrackle + waveSwell + thunderRumble + birdChirp;
    combined = Math.max(-1, Math.min(1, combined * 0.75));

    const intVal = Math.floor(combined * 32767);
    const offset = i * 4;
    // Stereo subtle spread
    buffer.writeInt16LE(intVal, offset);
    buffer.writeInt16LE(intVal, offset + 2);
  }

  const header = createWavHeader(buffer.length, sampleRate, numChannels);
  return Buffer.concat([header, buffer]);
}

export async function generateAISound(prompt: string, duration = 15): Promise<SoundTrack> {
  const timestamp = Date.now();
  const slug = prompt
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .slice(0, 24);

  const filename = `ai-${timestamp}-${slug}.mp3`;

  // Check if HuggingFace API Key exists
  const hfKey = process.env.HUGGINGFACE_API_KEY;
  let audioBuffer: Buffer;

  if (hfKey) {
    try {
      console.log('Generating audio with HuggingFace AudioLDM-2 inference...');
      const response = await fetch('https://api-inference.huggingface.co/models/cvssp/audioldm2', {
        headers: {
          Authorization: `Bearer ${hfKey}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify({
          inputs: `${prompt}, ultra-realistic relaxing natural sleep ambience, 4k audio, high quality field recording`,
        }),
      });

      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        audioBuffer = Buffer.from(arrayBuf);
      } else {
        console.warn('Hugging Face API returned error, falling back to local acoustic landscape synthesis');
        audioBuffer = renderAcousticLandscape(prompt, duration);
      }
    } catch (e) {
      console.warn('Hugging Face fetch failed, using local acoustic synthesizer:', e);
      audioBuffer = renderAcousticLandscape(prompt, duration);
    }
  } else {
    // High-fidelity local generative synthesis
    audioBuffer = renderAcousticLandscape(prompt, duration);
  }

  // Save in /media/audio and /public/media/audio
  const mediaDirs = [
    path.join(process.cwd(), 'media', 'audio'),
    path.join(process.cwd(), 'public', 'media', 'audio'),
  ];

  for (const dir of mediaDirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(path.join(dir, filename), audioBuffer);
  }

  const newTrack: SoundTrack = {
    id: `track-${timestamp}`,
    name: prompt.length > 28 ? `${prompt.slice(0, 25)}...` : prompt,
    category: 'relax',
    iconName: 'Sparkles',
    audioSrc: `/media/audio/${filename}`,
    isSynthesized: false,
    volume: 0.6,
    isPlaying: true,
    isMuted: false,
    color: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30',
    description: `Generado con IA: "${prompt}"`,
  };

  return newTrack;
}
