import type { TrailerSceneSpec, TrailerSpec } from '../types';

interface Palette {
  skyTop: string;
  skyMid: string;
  skyBot: string;
  horizonGlow: string;
  silhouette1: string;
  silhouette2: string;
  accent: string;
  accent2: string;
  flare: string;
  textMain: string;
}

const PALETTES: Record<TrailerSpec['colorGrade'], Palette> = {
  'teal-orange': {
    skyTop: '#06151e',
    skyMid: '#0d2b38',
    skyBot: '#1d4d58',
    horizonGlow: '#ff7b29',
    silhouette1: '#071015',
    silhouette2: '#0b1d26',
    accent: '#ff8c38',
    accent2: '#2dd4bf',
    flare: 'rgba(255, 145, 65, 0.45)',
    textMain: '#fff7ed',
  },
  'cyber-neon': {
    skyTop: '#090314',
    skyMid: '#1b0b38',
    skyBot: '#3b0764',
    horizonGlow: '#f43f5e',
    silhouette1: '#05020a',
    silhouette2: '#120826',
    accent: '#22d3ee',
    accent2: '#f472b6',
    flare: 'rgba(34, 211, 238, 0.45)',
    textMain: '#ecfeff',
  },
  'noir-bw': {
    skyTop: '#050505',
    skyMid: '#18181b',
    skyBot: '#3f3f46',
    horizonGlow: '#d4d4d8',
    silhouette1: '#020203',
    silhouette2: '#111113',
    accent: '#f4f4f5',
    accent2: '#a1a1aa',
    flare: 'rgba(255, 255, 255, 0.35)',
    textMain: '#fafafa',
  },
  'crimson-dark': {
    skyTop: '#0c0204',
    skyMid: '#2b070c',
    skyBot: '#5c0c14',
    horizonGlow: '#ef4444',
    silhouette1: '#060102',
    silhouette2: '#170407',
    accent: '#f87171',
    accent2: '#fbbf24',
    flare: 'rgba(239, 68, 68, 0.45)',
    textMain: '#fef2f2',
  },
  'golden-hour': {
    skyTop: '#1c1026',
    skyMid: '#6b2c39',
    skyBot: '#d97706',
    horizonGlow: '#fde047',
    silhouette1: '#140a10',
    silhouette2: '#2d161b',
    accent: '#fbbf24',
    accent2: '#fb7185',
    flare: 'rgba(251, 191, 36, 0.5)',
    textMain: '#fffbeb',
  },
  'emerald-cold': {
    skyTop: '#02100e',
    skyMid: '#072a24',
    skyBot: '#0f4c42',
    horizonGlow: '#34d399',
    silhouette1: '#020a08',
    silhouette2: '#051c18',
    accent: '#6ee7b7',
    accent2: '#38bdf8',
    flare: 'rgba(52, 211, 153, 0.4)',
    textMain: '#ecfdf5',
  },
  'violet-dusk': {
    skyTop: '#0b0618',
    skyMid: '#2e1065',
    skyBot: '#7c2d12',
    horizonGlow: '#c084fc',
    silhouette1: '#070410',
    silhouette2: '#1a0e33',
    accent: '#e879f9',
    accent2: '#f59e0b',
    flare: 'rgba(192, 132, 252, 0.45)',
    textMain: '#faf5ff',
  },
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawSkyAndGlow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  progress: number,
  seed: number,
) {
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.85);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const rng = mulberry32(seed + 17);
  const glowX = w * (0.3 + rng() * 0.4) + Math.sin(progress * Math.PI) * 20;
  const glowY = h * (0.55 + rng() * 0.12);
  const rad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, w * 0.55);
  rad.addColorStop(0, pal.horizonGlow);
  rad.addColorStop(0.45, pal.flare);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawSciFiScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Starfield / warp streaks
  ctx.save();
  for (let i = 0; i < 80; i++) {
    const sx = rng() * w;
    const sy = rng() * h * 0.65;
    const sz = 0.8 + rng() * 1.8;
    const twinkle = 0.4 + 0.6 * Math.sin(t * 4 + i);
    ctx.fillStyle = `rgba(255,255,255,${twinkle.toFixed(2)})`;
    ctx.fillRect(sx, sy, sz, sz);
  }

  // Giant ringed planet or moon
  const px = w * (0.25 + rng() * 0.5);
  const py = h * (0.26 + rng() * 0.14);
  const pr = h * (0.12 + rng() * 0.08);
  const pGrad = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
  pGrad.addColorStop(0, pal.accent2);
  pGrad.addColorStop(0.6, pal.skyMid);
  pGrad.addColorStop(1, pal.silhouette1);
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fillStyle = pGrad;
  ctx.globalAlpha = 0.85;
  ctx.fill();

  if (rng() > 0.35) {
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.9, pr * 0.32, -0.22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Futuristic skyline with lit windows
  const baseY = h * 0.78;
  const numB = 26;
  const bw = w / numB;
  for (let i = 0; i < numB; i++) {
    const bh = h * (0.14 + rng() * 0.34);
    const bx = i * bw - 4;
    const by = baseY - bh;
    ctx.fillStyle = i % 2 === 0 ? pal.silhouette1 : pal.silhouette2;
    ctx.fillRect(bx, by, bw + 6, bh + h * 0.25);

    // Spire
    if (rng() > 0.65) {
      ctx.fillRect(bx + bw * 0.45, by - 22, 2, 22);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(bx + bw * 0.45 - 1, by - 24, 4, 3);
    }

    // Lit neon window strips
    ctx.fillStyle = rng() > 0.5 ? pal.accent : pal.accent2;
    for (let wy = by + 10; wy < baseY - 12; wy += 12) {
      if (rng() > 0.45) {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i + wy);
        ctx.fillRect(bx + 5, wy, bw - 10, 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Flying vehicle light trails
  for (let v = 0; v < 4; v++) {
    const dir = v % 2 === 0 ? 1 : -1;
    const speed = 0.4 + rng() * 0.6;
    const vx = ((p * speed * dir + rng()) % 1.4) * w;
    const vy = h * (0.42 + rng() * 0.25);
    ctx.strokeStyle = dir > 0 ? pal.accent : pal.accent2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(vx - dir * 55, vy);
    ctx.stroke();
  }
}

function drawActionScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Sweeping searchlights
  ctx.save();
  for (let s = 0; s < 3; s++) {
    const ox = w * (0.15 + s * 0.35);
    const oy = h * 0.85;
    const angle = -Math.PI / 2 + Math.sin(t * (1.8 + s * 0.5) + s) * 0.55;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(angle - 0.08) * w, oy + Math.sin(angle - 0.08) * w);
    ctx.lineTo(ox + Math.cos(angle + 0.08) * w, oy + Math.sin(angle + 0.08) * w);
    ctx.closePath();
    const beam = ctx.createLinearGradient(ox, oy, ox + Math.cos(angle) * h, oy + Math.sin(angle) * h);
    beam.addColorStop(0, pal.flare);
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.globalAlpha = 0.32;
    ctx.fill();
  }
  ctx.restore();

  // Jagged industrial skyline
  const baseY = h * 0.8;
  for (let i = 0; i < 18; i++) {
    const bw = w / 18;
    const bh = h * (0.12 + rng() * 0.28);
    ctx.fillStyle = i % 2 === 0 ? pal.silhouette1 : pal.silhouette2;
    ctx.fillRect(i * bw - 2, baseY - bh, bw + 4, bh + h * 0.25);
  }

  // Helicopter silhouette
  const hx = w * (0.2 + p * 0.55);
  const hy = h * (0.28 + Math.sin(t * 3) * 0.02);
  ctx.fillStyle = pal.silhouette1;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(hx - 40, hy - 2, 24, 3);
  ctx.fillRect(hx - 24 + Math.sin(t * 40) * 18, hy - 12, 48 - Math.abs(Math.sin(t * 40) * 32), 2);

  // Distant explosion glow pulse
  const ex = w * (0.35 + rng() * 0.3);
  const ey = baseY - 10;
  const er = 40 + Math.sin(p * Math.PI) * 95;
  const eGrad = ctx.createRadialGradient(ex, ey, 4, ex, ey, er);
  eGrad.addColorStop(0, '#fff7ed');
  eGrad.addColorStop(0.35, pal.accent);
  eGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.65;
  ctx.fillStyle = eGrad;
  ctx.beginPath();
  ctx.arc(ex, ey, er, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHorrorScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  _p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Eerie moon
  const mx = w * (0.65 + rng() * 0.18);
  const my = h * 0.26;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, h * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = pal.textMain;
  ctx.globalAlpha = 0.85;
  ctx.shadowColor = pal.horizonGlow;
  ctx.shadowBlur = 35;
  ctx.fill();
  ctx.restore();

  // Occasional lightning flash
  const flash = Math.sin(t * 11 + seed) > 0.92;
  if (flash) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let lx = w * (0.2 + rng() * 0.6);
    let ly = 0;
    ctx.moveTo(lx, ly);
    for (let s = 0; s < 6; s++) {
      lx += (rng() - 0.5) * 45;
      ly += h * 0.11;
      ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Misty forest silhouettes
  const baseY = h * 0.84;
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer === 0 ? pal.silhouette2 : pal.silhouette1;
    const count = 24;
    for (let i = 0; i < count; i++) {
      const tx = (i / count) * w + rng() * 20;
      const th = h * (0.25 + rng() * 0.3);
      const sway = Math.sin(t * 1.5 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(tx - 16, baseY + h * 0.2);
      ctx.lineTo(tx + sway, baseY - th);
      ctx.lineTo(tx + 16, baseY + h * 0.2);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Drifting ground fog
  const fogGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
  fogGrad.addColorStop(0, 'rgba(0,0,0,0)');
  fogGrad.addColorStop(0.5, pal.flare);
  fogGrad.addColorStop(1, pal.silhouette1);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = fogGrad;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
  ctx.restore();
}

function drawFantasyScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  _p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Aurora borealis ribbons
  ctx.save();
  for (let a = 0; a < 3; a++) {
    ctx.beginPath();
    ctx.moveTo(0, h * 0.3);
    for (let x = 0; x <= w; x += 24) {
      const y = h * (0.2 + a * 0.06) + Math.sin(x * 0.008 + t * 1.4 + a) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    const aur = ctx.createLinearGradient(0, 0, 0, h * 0.4);
    aur.addColorStop(0, 'rgba(0,0,0,0)');
    aur.addColorStop(1, a % 2 === 0 ? pal.accent2 : pal.accent);
    ctx.fillStyle = aur;
    ctx.globalAlpha = 0.16;
    ctx.fill();
  }
  ctx.restore();

  // Layered mountain peaks
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = layer === 2 ? pal.silhouette1 : pal.silhouette2;
    ctx.globalAlpha = 0.65 + layer * 0.17;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const peaks = 7 + layer * 3;
    for (let i = 0; i <= peaks; i++) {
      const px = (i / peaks) * w;
      const py = h * (0.48 + layer * 0.08 + (i % 2 === 0 ? -0.1 : 0.06) * rng());
      ctx.lineTo(px, py);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Distant spire / monolith silhouette
  const cx = w * (0.45 + rng() * 0.2);
  const cy = h * 0.56;
  ctx.fillStyle = pal.silhouette1;
  ctx.fillRect(cx - 12, cy, 24, h * 0.4);
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy);
  ctx.lineTo(cx, cy - 34);
  ctx.lineTo(cx + 15, cy);
  ctx.closePath();
  ctx.fill();
}

function drawRomanceScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  _p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Setting sun / moon on horizon
  const sx = w * 0.5;
  const sy = h * 0.56;
  const sr = h * 0.14;
  const sGrad = ctx.createRadialGradient(sx, sy, 5, sx, sy, sr * 1.4);
  sGrad.addColorStop(0, '#ffffff');
  sGrad.addColorStop(0.5, pal.horizonGlow);
  sGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.arc(sx, sy, sr * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Ocean water with shimmering reflection
  const waterY = h * 0.6;
  const wGrad = ctx.createLinearGradient(0, waterY, 0, h);
  wGrad.addColorStop(0, pal.silhouette2);
  wGrad.addColorStop(1, pal.silhouette1);
  ctx.fillStyle = wGrad;
  ctx.fillRect(0, waterY, w, h - waterY);

  ctx.save();
  for (let i = 0; i < 24; i++) {
    const ry = waterY + (i / 24) * (h - waterY);
    const rw = (120 - i * 3) + Math.sin(t * 3 + i) * 18;
    ctx.fillStyle = pal.horizonGlow;
    ctx.globalAlpha = 0.35 - i * 0.01;
    ctx.fillRect(sx - rw / 2 + Math.sin(t * 2 + i) * 6, ry, rw, 2);
  }
  ctx.restore();

  // Soft bokeh lights
  ctx.save();
  for (let b = 0; b < 14; b++) {
    const bx = rng() * w;
    const by = h * (0.2 + rng() * 0.55);
    const br = 8 + rng() * 18;
    ctx.beginPath();
    ctx.arc(bx + Math.sin(t + b) * 6, by, br, 0, Math.PI * 2);
    ctx.fillStyle = b % 2 === 0 ? pal.accent : pal.accent2;
    ctx.globalAlpha = 0.12;
    ctx.fill();
  }
  ctx.restore();
}

function drawNoirScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  t: number,
  p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Perspective wet street alley
  ctx.fillStyle = pal.silhouette2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.35, h * 0.45);
  ctx.lineTo(w * 0.35, h * 0.72);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.65, h * 0.45);
  ctx.lineTo(w * 0.65, h * 0.72);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Streetlamp volumetric cone
  const lx = w * (0.3 + rng() * 0.4);
  const ly = h * 0.25;
  const cone = ctx.createLinearGradient(lx, ly, lx, h * 0.9);
  cone.addColorStop(0, pal.horizonGlow);
  cone.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(lx - 8, ly);
  ctx.lineTo(lx + 8, ly);
  ctx.lineTo(lx + 110, h * 0.9);
  ctx.lineTo(lx - 110, h * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Venetian blind shadow stripes
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < h; y += 26) {
    ctx.fillRect(0, y + Math.sin(t + p) * 2, w, 10);
  }
  ctx.restore();
}

function drawWesternScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: Palette,
  _t: number,
  _p: number,
  seed: number,
) {
  const rng = mulberry32(seed);
  // Desert mesas
  ctx.fillStyle = pal.silhouette2;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.62);
  ctx.lineTo(w * 0.14, h * 0.5);
  ctx.lineTo(w * 0.28, h * 0.5);
  ctx.lineTo(w * 0.34, h * 0.65);
  ctx.lineTo(w * 0.65, h * 0.65);
  ctx.lineTo(w * 0.72, h * 0.46);
  ctx.lineTo(w * 0.88, h * 0.46);
  ctx.lineTo(w * 0.94, h * 0.62);
  ctx.lineTo(w, h * 0.62);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Foreground desert ridge
  ctx.fillStyle = pal.silhouette1;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);

  // Saguaro / telegraph silhouettes
  for (let i = 0; i < 4; i++) {
    const cx = w * (0.12 + rng() * 0.76);
    const cy = h * 0.74;
    ctx.fillRect(cx - 3, cy - 42, 6, 42);
    ctx.fillRect(cx - 14, cy - 28, 11, 4);
    ctx.fillRect(cx - 14, cy - 38, 4, 14);
  }
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  type: TrailerSpec['particleType'],
  pal: Palette,
  t: number,
  seed: number,
) {
  const rng = mulberry32(seed + 99);
  ctx.save();
  const count = type === 'rain' ? 75 : 45;
  for (let i = 0; i < count; i++) {
    const x0 = rng() * w;
    const y0 = rng() * h;
    const sp = 0.4 + rng() * 1.2;

    if (type === 'rain') {
      const rx = (x0 - t * 90 * sp + w * 4) % w;
      const ry = (y0 + t * 520 * sp) % h;
      ctx.strokeStyle = 'rgba(220, 235, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 16);
      ctx.stroke();
    } else if (type === 'embers' || type === 'sparks') {
      const ex = (x0 + Math.sin(t * 2 + i) * 28 + w) % w;
      const ey = (y0 - t * 95 * sp + h * 10) % h;
      ctx.fillStyle = i % 2 === 0 ? pal.accent : '#fde047';
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 6 + i);
      ctx.beginPath();
      ctx.arc(ex, ey, 1.2 + rng() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'snow' || type === 'dust') {
      const sx = (x0 + Math.sin(t * 1.2 + i) * 22 + w) % w;
      const sy = (y0 + t * 45 * sp) % h;
      ctx.fillStyle = type === 'snow' ? '#ffffff' : pal.textMain;
      ctx.globalAlpha = type === 'snow' ? 0.55 : 0.25;
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + rng() * 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // stars
      const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.5 + i));
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = tw;
      ctx.fillRect(x0, y0, 1.8, 1.8);
    }
  }
  ctx.restore();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  if (words.length <= 1) return [text];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = current + ' ' + words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawSceneText(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: TrailerSpec,
  scene: TrailerSceneSpec,
  pal: Palette,
  sceneTime: number,
  sceneDur: number,
) {
  const p = clamp(sceneTime / sceneDur, 0, 1);
  const fadeIn = clamp(sceneTime / 0.35, 0, 1);
  const fadeOut = scene.isTitleReveal ? 1 : clamp((sceneDur - sceneTime) / 0.25, 0, 1);
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (!scene.isTitleReveal) {
    // Non-title kinetic cards (THIS FALL, STARRING, Tagline)
    const scale = 0.96 + p * 0.08;
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);

    if (scene.textTop) {
      ctx.font = `600 ${Math.round(h * 0.036)}px "Inter", sans-serif`;
      ctx.fillStyle = pal.accent;
      ctx.fillText(scene.textTop, 0, -h * 0.09);
    }

    const mainSize = scene.textMain.length > 26 ? h * 0.052 : h * 0.072;
    ctx.font = `700 ${Math.round(mainSize)}px "Oswald", "Inter", sans-serif`;
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = pal.textMain;
    const lines = wrapText(ctx, scene.textMain, w * 0.78);
    lines.forEach((line, idx) => {
      const yOff = (idx - (lines.length - 1) / 2) * mainSize * 1.18;
      ctx.fillText(line, 0, yOff);
    });

    if (scene.textSub) {
      ctx.font = `500 ${Math.round(h * 0.038)}px "Oswald", "Inter", sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(scene.textSub, 0, h * 0.11);
    }
    ctx.restore();
    return;
  }

  // Hero Title Reveal!
  let animScale = 1;
  let animY = 0;
  let glitchOffset = 0;

  switch (spec.titleAnimation) {
    case 'zoom-slam':
      animScale = p < 0.2 ? 1.8 - easeOutBack(p / 0.2) * 0.8 : 1 + (p - 0.2) * 0.05;
      break;
    case 'rise-fade':
      animY = (1 - easeOutCubic(clamp(p / 0.35, 0, 1))) * 28;
      break;
    case 'glitch-reveal':
      if (p < 0.22) glitchOffset = Math.sin(sceneTime * 90) * 12;
      break;
    case 'letter-spread':
      animScale = 0.92 + easeOutCubic(p) * 0.12;
      break;
    case 'light-sweep':
      animScale = 1 + p * 0.04;
      break;
  }

  ctx.translate(w / 2 + glitchOffset, h / 2 + animY);
  ctx.scale(animScale, animScale);

  // Top credit line
  if (scene.textTop) {
    ctx.font = `600 ${Math.round(h * 0.032)}px "Inter", sans-serif`;
    ctx.fillStyle = pal.accent;
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 10;
    ctx.fillText(scene.textTop, 0, -h * 0.16);
  }

  // Font & styling for Hero Title
  const isSerif = spec.titleStyle === 'cinematic-serif' || spec.titleStyle === 'metallic-gold';
  const fontFamily = isSerif ? '"Cinzel", Georgia, serif' : '"Oswald", "Inter", sans-serif';
  const baseSize = scene.textMain.length > 22 ? h * 0.088 : h * 0.118;
  ctx.font = `900 ${Math.round(baseSize)}px ${fontFamily}`;

  const lines = wrapText(ctx, scene.textMain, w * 0.82);

  // Style-specific fill
  if (spec.titleStyle === 'metallic-gold') {
    const g = ctx.createLinearGradient(0, -baseSize, 0, baseSize);
    g.addColorStop(0, '#fef08a');
    g.addColorStop(0.45, '#f59e0b');
    g.addColorStop(1, '#92400e');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 22;
  } else if (spec.titleStyle === 'neon-glow') {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = pal.accent;
    ctx.shadowBlur = 28;
  } else if (spec.titleStyle === 'chrome-3d') {
    const g = ctx.createLinearGradient(0, -baseSize, 0, baseSize);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, '#cbd5e1');
    g.addColorStop(1, '#475569');
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 16;
  } else {
    ctx.fillStyle = pal.textMain;
    ctx.shadowColor = 'rgba(0,0,0,0.95)';
    ctx.shadowBlur = 24;
  }

  lines.forEach((line, idx) => {
    const yOff = (idx - (lines.length - 1) / 2) * baseSize * 1.12;
    if (spec.titleAnimation === 'glitch-reveal' && p < 0.25) {
      ctx.save();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.7)';
      ctx.fillText(line, -6, yOff);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.7)';
      ctx.fillText(line, 6, yOff);
      ctx.restore();
    }
    ctx.fillText(line, 0, yOff);
  });

  // Subtle divider bar + release label
  const barW = Math.min(w * 0.36, 220) * easeOutCubic(clamp(p / 0.4, 0, 1));
  ctx.fillStyle = pal.accent;
  ctx.fillRect(-barW / 2, h * 0.13, barW, 2);

  if (scene.textSub) {
    ctx.font = `600 ${Math.round(h * 0.03)}px "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(scene.textSub, 0, h * 0.19);
  }

  ctx.restore();
}

export function renderTrailerFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: TrailerSpec,
  timeSec: number,
) {
  const t = clamp(timeSec, 0, spec.durationSec);
  const pal = PALETTES[spec.colorGrade] ?? PALETTES['teal-orange'];

  // Find active scene
  const scene =
    spec.scenes.find((s) => t >= s.startTime && t < s.endTime) ??
    spec.scenes[spec.scenes.length - 1];
  const sceneDur = Math.max(0.1, scene.endTime - scene.startTime);
  const sceneTime = t - scene.startTime;
  const p = clamp(sceneTime / sceneDur, 0, 1);

  // Camera transform
  ctx.save();
  let scale = 1;
  let tx = 0;
  let ty = 0;
  if (scene.cameraMotion === 'push-in') scale = 1 + p * 0.12;
  else if (scene.cameraMotion === 'pull-back') scale = 1.12 - p * 0.12;
  else if (scene.cameraMotion === 'pan-left') {
    scale = 1.08;
    tx = (0.5 - p) * 28;
  } else if (scene.cameraMotion === 'pan-right') {
    scale = 1.08;
    tx = (p - 0.5) * 28;
  } else if (scene.cameraMotion === 'shake' || (scene.isTitleReveal && sceneTime < 0.35)) {
    const decay = Math.max(0, 1 - sceneTime / 0.4);
    tx = Math.sin(t * 55) * 7 * decay;
    ty = Math.cos(t * 48) * 5 * decay;
    scale = 1.05;
  }

  ctx.translate(w / 2 + tx, h / 2 + ty);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);

  const sceneSeed = spec.visualSeed + scene.variant * 31;
  drawSkyAndGlow(ctx, w, h, pal, p, sceneSeed);

  switch (spec.sceneTheme) {
    case 'scifi':
      drawSciFiScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'action':
      drawActionScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'horror':
      drawHorrorScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'fantasy':
      drawFantasyScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'romance':
      drawRomanceScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'noir':
      drawNoirScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
    case 'western':
    default:
      drawWesternScene(ctx, w, h, pal, t, p, sceneSeed);
      break;
  }

  drawParticles(ctx, w, h, spec.particleType, pal, t, sceneSeed);
  ctx.restore();

  // Anamorphic lens flare streak
  ctx.save();
  const flareY = h * 0.48;
  const flareGrad = ctx.createLinearGradient(0, flareY, w, flareY);
  flareGrad.addColorStop(0, 'rgba(0,0,0,0)');
  flareGrad.addColorStop(0.5, pal.flare);
  flareGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3);
  ctx.fillStyle = flareGrad;
  ctx.fillRect(0, flareY - 2, w, 4);
  ctx.restore();

  // Vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Typography
  drawSceneText(ctx, w, h, spec, scene, pal, sceneTime, sceneDur);

  // Flash transition on scene enter
  if (scene.flashOnEnter && sceneTime < 0.22) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = (1 - sceneTime / 0.22) * 0.65;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 2.39:1 Anamorphic letterbox bars
  const barH = Math.round(h * 0.1);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillRect(0, h - barH, w, barH);
}
