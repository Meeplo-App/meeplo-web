// Generación de la historia de Instagram con Canvas 2D (el resultado del quiz).
// Portado del prototipo. Espera que las fuentes estén listas antes de dibujar (ver fontsReady).
import { CONFIG } from './config';
import { MEEPLE_PATH, PIECE_PATH } from './data';
import type { QuizResult } from './quiz';
import type { ColorDef } from './types';
import { mascotSvg, MASCOT_VIEWBOX } from './mascota';
import icono from './assets/meeplo-icono.png';

export interface StoryArt {
  mascot?: HTMLImageElement; // la mascota de marca del resultado (si CONFIG.mascota es 'marca')
  logo?: HTMLImageElement; // el ícono real de la app
}

function loadImg(src: string): Promise<HTMLImageElement | undefined> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(undefined); // si falla, se dibuja la versión vectorial de siempre
    im.src = src;
  });
}

// Carga las imágenes de la historia antes de dibujar (el canvas no puede esperar dentro de drawStory).
export async function loadStoryArt(c: ColorDef): Promise<StoryArt> {
  const [, , vw, vh] = MASCOT_VIEWBOX.split(' ').map(Number);
  const svg = mascotSvg({ hex: c.hex, ink: c.ink, id: c.id, uid: 'st' }).replace('<svg ', `<svg width="${vw * 8}" height="${vh * 8}" `);
  const [mascot, logo] = await Promise.all([
    CONFIG.mascota === 'marca' ? loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)) : Promise.resolve(undefined),
    loadImg(icono),
  ]);
  return { mascot, logo };
}

// La mascota de marca en el canvas: (cx, cy) es el centro del cuadro 0–100 de la silueta.
function drawMascot(ctx: Ctx, im: HTMLImageElement, cx: number, cy: number, size: number) {
  const [vx, vy, vw, vh] = MASCOT_VIEWBOX.split(' ').map(Number);
  const k = size / 100;
  ctx.drawImage(im, cx + (vx - 50) * k, cy + (vy - 50) * k, vw * k, vh * k);
}

type Ctx = CanvasRenderingContext2D;

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx: Ctx, text: string, maxW: number): string[] {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  words.forEach((w) => {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = t;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function fitFont(ctx: Ctx, text: string, fontFn: (s: number) => string, max: number, maxW: number): number {
  let s = max;
  ctx.font = fontFn(s);
  while (ctx.measureText(text).width > maxW && s > 24) {
    s -= 4;
    ctx.font = fontFn(s);
  }
  return s;
}

function shadeHex(hex: string, f: number): string {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return 'rgb(' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - f))).join(',') + ')';
}

export function drawMeeple(ctx: Ctx, cx: number, cy: number, size: number, col: ColorDef) {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 100, size / 100);
  const p = new Path2D(PIECE_PATH);
  const dark = col.hex.toUpperCase() === '#2B2730';
  const side = dark ? '#141117' : shadeHex(col.hex, 0.26);
  const side2 = dark ? '#0C0A0E' : shadeHex(col.hex, 0.4);
  ctx.save();
  ctx.fillStyle = 'rgba(30,6,48,.25)';
  ctx.beginPath();
  ctx.ellipse(51, 96, 34, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (let i = 6; i >= 1; i--) {
    ctx.save();
    ctx.translate(0.3 * i, 1.1 * i);
    ctx.fillStyle = i >= 5 ? side2 : side;
    ctx.fill(p);
    ctx.restore();
  }
  ctx.fillStyle = col.hex;
  ctx.fill(p);
  const sh = ctx.createLinearGradient(10, 8, 90, 92);
  sh.addColorStop(0, 'rgba(255,255,255,.22)');
  sh.addColorStop(0.5, 'rgba(255,255,255,0)');
  sh.addColorStop(1, 'rgba(0,0,0,.12)');
  ctx.fillStyle = sh;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.06)';
    ctx.fillRect(rnd() * 100, rnd() * 100, 0.55, 0.55);
  }
  ctx.restore();
  ctx.strokeStyle = side;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 0.9;
  ctx.stroke(p);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M38.5 32.6 C35.2 29.6 34.6 26 34.8 22.6 C35.4 15.4 41.4 9 50 8.8'));
  ctx.stroke(new Path2D('M14 41 C21 37.3 30 35 37 34.2'));
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#F27BB3';
  ctx.beginPath();
  ctx.arc(43, 27, 2, 0, Math.PI * 2);
  ctx.arc(57, 27, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = col.ink;
  ctx.fillStyle = col.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(43.8, 23);
  ctx.quadraticCurveTo(45.6, 20.6, 47.4, 23);
  ctx.moveTo(52.6, 23);
  ctx.quadraticCurveTo(54.4, 20.6, 56.2, 23);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(46, 26);
  ctx.quadraticCurveTo(50, 32, 54, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function ghostMeeple(ctx: Ctx, cx: number, cy: number, size: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.translate(-size / 2, -size / 2);
  ctx.scale(size / 100, size / 100);
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke(new Path2D(MEEPLE_PATH));
  ctx.restore();
}

function drawLogo(ctx: Ctx, x: number, y: number, h: number, textColor: string, align: 'left' | 'center', icon?: HTMLImageElement) {
  ctx.save();
  ctx.font = '800 ' + Math.round(h) + 'px "Baloo 2", sans-serif';
  const tw = ctx.measureText('Meeplo').width;
  const total = h * 1.28 + tw;
  let sx = x;
  if (align === 'center') sx = x - total / 2;
  rr(ctx, sx, y - h * 0.62, h * 1.1, h * 1.1, h * 0.27);
  if (icon) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(icon, sx, y - h * 0.62, h * 1.1, h * 1.1);
    ctx.restore();
    rr(ctx, sx, y - h * 0.62, h * 1.1, h * 1.1, h * 0.27);
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = Math.max(2, h * 0.04);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3B0F45';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)';
    ctx.lineWidth = Math.max(2, h * 0.04);
    ctx.stroke();
    ctx.save();
    ctx.translate(sx + h * 0.17, y - h * 0.47);
    ctx.scale(h * 0.0077, h * 0.0077);
    ctx.fillStyle = '#F2C46D';
    ctx.fill(new Path2D(MEEPLE_PATH));
    ctx.restore();
  }
  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Meeplo', sx + h * 1.28, y - h * 0.04);
  ctx.restore();
}

function burst(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  [-2.5, -2.1, -1.7, -1.0, -0.6, -0.2].forEach((a) => {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * (r + 46), cy + Math.sin(a) * (r + 46));
    ctx.stroke();
  });
  ctx.restore();
}

function purpleBg(ctx: Ctx, W: number, H: number) {
  ctx.fillStyle = '#4A0D6B';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.25, 40, W / 2, H * 0.25, W * 1.1);
  g.addColorStop(0, 'rgba(106,36,163,.9)');
  g.addColorStop(1, 'rgba(58,9,87,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ghostMeeple(ctx, 80, H * 0.18, 220, -0.3, 'rgba(255,255,255,.07)');
  ghostMeeple(ctx, W - 60, H * 0.42, 260, 0.35, 'rgba(255,255,255,.07)');
  ghostMeeple(ctx, 120, H * 0.78, 200, 0.2, 'rgba(255,255,255,.06)');
}

// Historia de Instagram (1080×1920): «¡Soy Meeple Rojo!», tu meeple, su título y sus tres frases,
// y la invitación a que tus amigos lo descubran.
export function drawStory(ctx: Ctx, W: number, H: number, c: ColorDef, r: QuizResult, art: StoryArt = {}) {
  purpleBg(ctx, W, H);
  drawLogo(ctx, W / 2, 140, 66, '#FFFFFF', 'center', art.logo);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 118px "Baloo 2", sans-serif';
  ctx.fillText('¡SOY MEEPLE', W / 2, 330);
  const word = c.label.toUpperCase() + '!';
  ctx.save();
  ctx.translate(W / 2, 440);
  ctx.rotate(-0.035);
  const z = fitFont(ctx, word, (n) => '800 ' + n + 'px "Baloo 2", sans-serif', 128, 860);
  const tw = ctx.measureText(word).width;
  ctx.fillStyle = c.hex;
  rr(ctx, -tw / 2 - 36, -z * 0.86, tw + 72, z * 1.16, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = c.ink;
  ctx.fillText(word, 0, z * 0.08);
  ctx.restore();
  burst(ctx, 92, 222, 26, '#FFC62E');

  // Tarjeta crema con el meeple, el título y las frases.
  ctx.save();
  ctx.translate(W / 2, 1040);
  ctx.rotate(-0.025);
  rr(ctx, -420, -430, 840, 890, 44);
  ctx.fillStyle = '#FFF3E3';
  ctx.shadowColor = 'rgba(20,0,35,.5)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(74,13,107,.3)';
  rr(ctx, -390, -400, 780, 830, 30);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(233,215,184,.95)';
  ctx.save();
  ctx.rotate(0.06);
  ctx.fillRect(-100, -462, 200, 60);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,198,46,.35)';
  ctx.beginPath();
  ctx.arc(0, -215, 140, 0, Math.PI * 2);
  ctx.fill();
  if (art.mascot) drawMascot(ctx, art.mascot, 0, -215, 270);
  else drawMeeple(ctx, 0, -215, 270, c);
  ctx.fillStyle = '#2A0A3D';
  fitFont(ctx, r.title, (n) => '700 ' + n + 'px "Caveat", cursive', 108, 720);
  ctx.fillText(r.title, 0, 30);
  // Frases: el tamaño baja hasta que las tres caben en el espacio de la tarjeta.
  let size = 40;
  let blocks: string[][] = [];
  let lh = 0;
  const gap = 22;
  const room = 330;
  for (; size >= 26; size -= 2) {
    ctx.font = '700 ' + size + 'px "Nunito", sans-serif';
    lh = Math.round(size * 1.28);
    blocks = r.lines.map((l) => wrapLines(ctx, l, 660));
    const total = blocks.reduce((t, b) => t + b.length * lh, 0) + gap * (blocks.length - 1);
    if (total <= room) break;
  }
  let y = 105;
  blocks.forEach((b) => {
    ctx.fillStyle = c.hex;
    ctx.beginPath();
    ctx.arc(-350, y - size * 0.36, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(42,10,61,.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2A0A3D';
    ctx.textAlign = 'left';
    b.forEach((l) => {
      ctx.fillText(l, -320, y);
      y += lh;
    });
    y += gap;
  });
  ctx.textAlign = 'center';
  ctx.restore();

  ctx.fillStyle = '#FFC62E';
  ctx.font = '800 76px "Baloo 2", sans-serif';
  ctx.fillText('¿Y tú qué meeple eres?', W / 2, 1600);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px "Nunito", sans-serif';
  ctx.fillText(CONFIG.quizUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''), W / 2, 1668);
  ctx.fillStyle = '#FFF3E3';
  ctx.fillRect(0, 1750, W, 170);
  drawLogo(ctx, 110, 1835, 58, '#2A0A3D', 'left', art.logo);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4A0D6B';
  ctx.font = '800 32px "Nunito", sans-serif';
  ctx.fillText('Compra y vende juegos', W - 90, 1822);
  ctx.fillText('de mesa · ' + CONFIG.igHandle, W - 90, 1864);
}
