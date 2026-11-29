import fs from 'fs';
import path from 'path';

function createWavHeader(dataLength, sampleRate = 44100, numChannels = 2) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;

  // RIFF chunk descriptor
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataLength, 4);
  header.write('WAVE', 8);

  // fmt sub-chunk
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // BitsPerSample

  // data sub-chunk
  header.write('data', 36);
  header.writeUInt32LE(dataLength, 40);

  return header;
}

function generateRainWav(durationSeconds = 4) {
  const sampleRate = 44100;
  const numSamples = sampleRate * durationSeconds;
  const numChannels = 2;
  const buffer = Buffer.alloc(numSamples * numChannels * 2);

  let b0 = 0, b1 = 0, b2 = 0;

  for (let i = 0; i < numSamples; i++) {
    // Pinkish noise for rain texture
    const white = Math.random() * 2 - 1;
    b0 = 0.99 * b0 + white * 0.05;
    b1 = 0.96 * b1 + white * 0.15;
    b2 = 0.86 * b2 + white * 0.3;
    const rainSample = (b0 + b1 + b2) * 0.25;

    // Slight random droplet spike
    const droplet = Math.random() < 0.002 ? (Math.random() - 0.5) * 0.8 : 0;
    const finalVal = Math.max(-1, Math.min(1, rainSample + droplet));
    const intVal = Math.floor(finalVal * 32767);

    // Write Left & Right
    const offset = i * 4;
    buffer.writeInt16LE(intVal, offset);
    buffer.writeInt16LE(intVal, offset + 2);
  }

  const header = createWavHeader(buffer.length, sampleRate, numChannels);
  return Buffer.concat([header, buffer]);
}

function generateGentleToneWav(freq = 200, durationSeconds = 4) {
  const sampleRate = 44100;
  const numSamples = sampleRate * durationSeconds;
  const numChannels = 2;
  const buffer = Buffer.alloc(numSamples * numChannels * 2);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    // Soothing sine wave with soft modulation
    const sample = Math.sin(2 * Math.PI * freq * t) * 0.3;
    const intVal = Math.floor(sample * 32767);

    const offset = i * 4;
    buffer.writeInt16LE(intVal, offset);
    buffer.writeInt16LE(intVal, offset + 2);
  }

  const header = createWavHeader(buffer.length, sampleRate, numChannels);
  return Buffer.concat([header, buffer]);
}

// Write sample wav files to media/audio and public/media/audio
const targetDirs = [
  path.join(process.cwd(), 'media', 'audio'),
  path.join(process.cwd(), 'public', 'media', 'audio'),
];

for (const dir of targetDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Rain sample wav and mp3 alias
  const rainWav = generateRainWav(5);
  fs.writeFileSync(path.join(dir, 'rain.mp3'), rainWav);
  fs.writeFileSync(path.join(dir, 'thunder.mp3'), generateGentleToneWav(65, 4));
  fs.writeFileSync(path.join(dir, 'wind.mp3'), generateRainWav(4));
  fs.writeFileSync(path.join(dir, 'fire.mp3'), generateRainWav(4));
  fs.writeFileSync(path.join(dir, 'waves.mp3'), generateGentleToneWav(120, 4));
  fs.writeFileSync(path.join(dir, 'crickets.mp3'), generateGentleToneWav(440, 3));
  fs.writeFileSync(path.join(dir, 'forest.mp3'), generateGentleToneWav(520, 4));
  fs.writeFileSync(path.join(dir, 'stream.mp3'), generateRainWav(4));
}

console.log('Sample audio files generated successfully in /media/audio and /public/media/audio!');
