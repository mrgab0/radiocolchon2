import fs from 'fs';
import path from 'path';
import https from 'https';

const SOUND_SOURCES = [
  {
    name: 'rain.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/rain/heavy-rain.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/rain/light-rain.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/rain/rain-on-window.mp3',
    ],
  },
  {
    name: 'thunder.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/rain/thunder.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/rain/thunder-strike.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/thunder.mp3',
    ],
  },
  {
    name: 'wind.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/wind.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/wind-in-trees.mp3',
    ],
  },
  {
    name: 'fire.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/campfire.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/fireplace.mp3',
    ],
  },
  {
    name: 'waves.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/waves.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/ocean.mp3',
    ],
  },
  {
    name: 'crickets.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/crickets.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/night.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/night-crickets.mp3',
    ],
  },
  {
    name: 'forest.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/birds.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/forest.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/jungle.mp3',
    ],
  },
  {
    name: 'stream.mp3',
    urls: [
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/river.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/stream.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/waterfall.mp3',
      'https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/nature/water.mp3',
    ],
  },
];

function downloadUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadUrl(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Status ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (d) => chunks.push(d));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function run() {
  const targetDirs = [
    path.join(process.cwd(), 'media', 'audio'),
    path.join(process.cwd(), 'public', 'media', 'audio'),
  ];

  for (const dir of targetDirs) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  console.log('Downloading real authentic audio recordings...');

  for (const item of SOUND_SOURCES) {
    let downloaded = false;
    for (const url of item.urls) {
      try {
        console.log(`Checking ${item.name} from: ${url}`);
        const buffer = await downloadUrl(url);
        if (buffer && buffer.length > 5000) {
          for (const dir of targetDirs) {
            fs.writeFileSync(path.join(dir, item.name), buffer);
          }
          console.log(`✓ SUCCESS: ${item.name} (${(buffer.length / 1024).toFixed(1)} KB)`);
          downloaded = true;
          break;
        }
      } catch (e) {
        // Try next URL
      }
    }
    if (!downloaded) {
      console.log(`⚠ Could not fetch remote MP3 for ${item.name}`);
    }
  }

  console.log('Finished downloading real recordings!');
}

run();
