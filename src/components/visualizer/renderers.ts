import { ColorTheme } from '@/types/audio';

// Theme color palettes
export const THEME_PALETTES: Record<ColorTheme, {
  bgGradient: [string, string, string];
  primaryGlow: string;
  secondaryGlow: string;
  particleColor: string;
  accent: string;
}> = {
  midnight: {
    bgGradient: ['#040714', '#081026', '#0a1636'],
    primaryGlow: 'rgba(56, 189, 248, ', // sky
    secondaryGlow: 'rgba(99, 102, 241, ', // indigo
    particleColor: '#93c5fd',
    accent: '#38bdf8',
  },
  emerald: {
    bgGradient: ['#03120c', '#062419', '#0b3524'],
    primaryGlow: 'rgba(16, 185, 129, ', // emerald
    secondaryGlow: 'rgba(20, 184, 166, ', // teal
    particleColor: '#6ee7b7',
    accent: '#10b981',
  },
  ember: {
    bgGradient: ['#140704', '#261108', '#3b1c0e'],
    primaryGlow: 'rgba(249, 115, 22, ', // orange
    secondaryGlow: 'rgba(234, 88, 12, ', // amber
    particleColor: '#fdba74',
    accent: '#f97316',
  },
  nebula: {
    bgGradient: ['#0d0417', '#1a082e', '#290c47'],
    primaryGlow: 'rgba(168, 85, 247, ', // purple
    secondaryGlow: 'rgba(236, 72, 153, ', // pink
    particleColor: '#d8b4fe',
    accent: '#c084fc',
  },
  pure_dark: {
    bgGradient: ['#020203', '#050608', '#090a0d'],
    primaryGlow: 'rgba(100, 116, 139, ', // slate
    secondaryGlow: 'rgba(71, 85, 105, ',
    particleColor: '#cbd5e1',
    accent: '#94a3b8',
  },
};

// 1. Rain Glass Renderer
export class RainGlassRenderer {
  private drops: Array<{
    x: number;
    y: number;
    len: number;
    speed: number;
    opacity: number;
    width: number;
  }> = [];

  private staticDrops: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
  }> = [];

  init(width: number, height: number) {
    this.drops = [];
    const count = Math.floor((width * height) / 8000);
    for (let i = 0; i < count; i++) {
      this.drops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        len: Math.random() * 25 + 15,
        speed: Math.random() * 8 + 6,
        opacity: Math.random() * 0.4 + 0.15,
        width: Math.random() * 1.5 + 0.8,
      });
    }

    this.staticDrops = [];
    const staticCount = Math.floor((width * height) / 25000);
    for (let i = 0; i < staticCount; i++) {
      this.staticDrops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 3 + 1.5,
        alpha: Math.random() * 0.35 + 0.1,
      });
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    speed: number,
    theme: ColorTheme,
    audioEnergy: number
  ) {
    const palette = THEME_PALETTES[theme];

    // Static droplets on glass
    for (const drop of this.staticDrops) {
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.radius, 0, Math.PI * 2);
      ctx.fillStyle = palette.primaryGlow + `${drop.alpha * intensity})`;
      ctx.fill();
    }

    // Falling rain streaks
    ctx.lineWidth = 1.2;
    for (const drop of this.drops) {
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 2, drop.y + drop.len * (1 + audioEnergy * 0.5));
      ctx.strokeStyle = palette.primaryGlow + `${drop.opacity * intensity * (1 + audioEnergy * 0.3)})`;
      ctx.stroke();

      drop.y += drop.speed * speed * (1 + audioEnergy * 0.4);
      drop.x -= 0.5 * speed;

      if (drop.y > height) {
        drop.y = -drop.len;
        drop.x = Math.random() * (width + 50);
      }
    }
  }
}

// 2. Cosmic Aurora Renderer
export class AuroraRenderer {
  private stars: Array<{ x: number; y: number; size: number; baseAlpha: number; twinkleSpeed: number }> = [];

  init(width: number, height: number) {
    this.stars = [];
    const count = Math.floor((width * height) / 6000);
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.8 + 0.5,
        baseAlpha: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
      });
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    speed: number,
    theme: ColorTheme,
    time: number,
    audioEnergy: number
  ) {
    const palette = THEME_PALETTES[theme];

    // Twinkling stars
    for (const star of this.stars) {
      const alpha = (star.baseAlpha + Math.sin(time * star.twinkleSpeed * speed * 2) * 0.25) * intensity;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, alpha))})`;
      ctx.fill();
    }

    // Aurora Waves
    const layers = 3;
    for (let l = 0; l < layers; l++) {
      ctx.beginPath();
      ctx.moveTo(0, height);

      const yOffset = height * (0.35 + l * 0.15);
      const waveFreq = 0.002 + l * 0.001;
      const waveSpeed = time * 0.0008 * speed + l * 1.5;

      for (let x = 0; x <= width; x += 15) {
        const y =
          yOffset +
          Math.sin(x * waveFreq + waveSpeed) * 70 * (1 + audioEnergy * 0.4) +
          Math.cos(x * 0.0015 - waveSpeed * 0.6) * 45;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(0, yOffset - 100, 0, height);
      const glowColor = l % 2 === 0 ? palette.primaryGlow : palette.secondaryGlow;
      gradient.addColorStop(0, `${glowColor}${0.28 * intensity * (1 + audioEnergy * 0.3)})`);
      gradient.addColorStop(0.6, `${glowColor}${0.08 * intensity})`);
      gradient.addColorStop(1, 'transparent');

      ctx.fillStyle = gradient;
      ctx.fill();
    }
  }
}

// 3. Audio Waveform Fluid Renderer
export class WaveformRenderer {
  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    speed: number,
    theme: ColorTheme,
    time: number,
    audioData: Uint8Array | null
  ) {
    const palette = THEME_PALETTES[theme];
    const lines = 4;
    const centerY = height * 0.55;

    for (let l = 0; l < lines; l++) {
      ctx.beginPath();
      const phase = time * 0.001 * speed * (1 + l * 0.3);
      const amp = (50 + l * 25) * intensity;

      for (let x = 0; x <= width; x += 8) {
        let audioOffset = 0;
        if (audioData && audioData.length > 0) {
          const index = Math.floor((x / width) * (audioData.length / 2));
          audioOffset = ((audioData[index] - 128) / 128) * 80 * intensity;
        }

        const y =
          centerY +
          Math.sin(x * 0.003 + phase + l * 0.8) * amp +
          Math.cos(x * 0.006 - phase * 0.5) * (amp * 0.4) +
          audioOffset;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.lineWidth = 2.5 - l * 0.4;
      const glow = l % 2 === 0 ? palette.primaryGlow : palette.secondaryGlow;
      ctx.strokeStyle = `${glow}${0.6 * intensity})`;
      ctx.shadowBlur = 15;
      ctx.shadowColor = palette.accent;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
}

// 4. Zen Breathe Circle Renderer (4-7-8 breathing method)
export class BreatheRenderer {
  // Cycle: 4s inhale, 7s hold, 8s exhale = 19 seconds total
  private totalCycleMs = 19000;

  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    speed: number,
    theme: ColorTheme,
    time: number
  ) {
    const palette = THEME_PALETTES[theme];
    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = Math.min(width, height) * 0.18;

    const adjustedTime = (time * speed) % this.totalCycleMs;
    let phase = '';
    let scale = 1.0;
    let alpha = 0.5;

    if (adjustedTime < 4000) {
      // Inhale (4s)
      phase = 'Inhala suavemente...';
      const progress = adjustedTime / 4000;
      scale = 1.0 + progress * 0.5; // Expands from 1.0 to 1.5
      alpha = 0.4 + progress * 0.4;
    } else if (adjustedTime < 11000) {
      // Hold (7s)
      phase = 'Sostén el aire...';
      scale = 1.5;
      alpha = 0.8;
    } else {
      // Exhale (8s)
      phase = 'Exhala con calma...';
      const progress = (adjustedTime - 11000) / 8000;
      scale = 1.5 - progress * 0.5; // Shrinks back to 1.0
      alpha = 0.8 - progress * 0.4;
    }

    const currentRadius = baseRadius * scale;

    // Glowing outer rings
    for (let r = 3; r >= 1; r--) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, currentRadius + r * 20, 0, Math.PI * 2);
      ctx.fillStyle = `${palette.primaryGlow}${(alpha * 0.15 * intensity) / r})`;
      ctx.fill();
    }

    // Main Circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `${palette.primaryGlow}${alpha * intensity})`;
    ctx.fillStyle = `${palette.secondaryGlow}${alpha * 0.25 * intensity})`;
    ctx.fill();
    ctx.stroke();

    // Center Breathing Text
    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.3, alpha * intensity)})`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phase, centerX, centerY);
  }
}

// 5. Fireflies Renderer
export class FirefliesRenderer {
  private flies: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    glowRadius: number;
    pulsePhase: number;
    pulseSpeed: number;
  }> = [];

  init(width: number, height: number) {
    this.flies = [];
    const count = Math.floor((width * height) / 18000) + 15;
    for (let i = 0; i < count; i++) {
      this.flies.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1.2,
        glowRadius: Math.random() * 18 + 12,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.03 + 0.015,
      });
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    intensity: number,
    speed: number,
    theme: ColorTheme,
    time: number,
    audioEnergy: number
  ) {
    const palette = THEME_PALETTES[theme];

    for (const fly of this.flies) {
      fly.x += fly.vx * speed * (1 + audioEnergy * 0.5);
      fly.y += fly.vy * speed * (1 + audioEnergy * 0.5);

      if (fly.x < 0) fly.x = width;
      if (fly.x > width) fly.x = 0;
      if (fly.y < 0) fly.y = height;
      if (fly.y > height) fly.y = 0;

      const pulse = (Math.sin(time * fly.pulseSpeed + fly.pulsePhase) + 1) / 2;
      const alpha = (0.2 + pulse * 0.8) * intensity * (1 + audioEnergy * 0.4);

      // Outer glow
      const gradient = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, fly.glowRadius);
      gradient.addColorStop(0, `${palette.primaryGlow}${alpha * 0.7})`);
      gradient.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, fly.glowRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Core particle
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, fly.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.2)})`;
      ctx.fill();
    }
  }
}
