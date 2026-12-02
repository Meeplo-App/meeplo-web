// Generación de imágenes PNG con Canvas 2D (certificado, tarjeta de regalo, historia IG).
// Portado del prototipo. Espera que las fuentes estén listas antes de dibujar (ver fontsReady).
import { CONFIG } from './config';
import { MEEPLE_PATH, PIECE_PATH } from './data';
import type { ColorDef, State } from './types';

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

function drawLogo(ctx: Ctx, x: number, y: number, h: number, textColor: string, align: 'left' | 'center') {
  ctx.save();
  ctx.font = '800 ' + Math.round(h) + 'px "Baloo 2", sans-serif';
  const tw = ctx.measureText('Meeplo').width;
  const total = h * 1.28 + tw;
  let sx = x;
  if (align === 'center') sx = x - total / 2;
  rr(ctx, sx, y - h * 0.62, h * 1.1, h * 1.1, h * 0.27);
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

export function dateShort(adoptedAt: string | null): string {
  const d = adoptedAt ? new Date(adoptedAt) : new Date();
  try {
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return d.toDateString();
  }
}

export function folio(pid: string | null): string {
  return '#' + String(pid || '0000').replace(/[^a-z0-9]/gi, '').slice(0, 5).toUpperCase();
}

export function drawCert(ctx: Ctx, W: number, H: number, s: State, c: ColorDef) {
  purpleBg(ctx, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.018);
  rr(ctx, -470, -600, 940, 1200, 44);
  ctx.fillStyle = '#FFF3E3';
  ctx.shadowColor = 'rgba(20,0,35,.45)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(74,13,107,.35)';
  rr(ctx, -436, -566, 872, 1132, 30);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(233,215,184,.95)';
  ctx.save();
  ctx.rotate(0.05);
  ctx.fillRect(-90, -630, 180, 56);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#4A0D6B';
  ctx.font = '800 76px "Baloo 2", sans-serif';
  ctx.fillText('CERTIFICADO', 0, -440);
  ctx.fillText('DE ADOPCIÓN', 0, -370);
  ctx.fillStyle = '#5B3A70';
  ctx.font = '700 36px "Nunito", sans-serif';
  ctx.fillText('Este documento certifica que', 0, -300);
  ctx.save();
  ctx.fillStyle = 'rgba(255,198,46,.35)';
  ctx.beginPath();
  ctx.arc(0, -140, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  burst(ctx, 0, -150, 175, '#FFC62E');
  drawMeeple(ctx, 0, -140, 290, c);
  ctx.fillStyle = '#2A0A3D';
  fitFont(ctx, s.name || 'Mi meeple', (z) => '700 ' + z + 'px "Caveat", cursive', 150, 820);
  ctx.fillText(s.name || 'Mi meeple', 0, 105);
  ctx.font = '800 44px "Nunito", sans-serif';
  ctx.fillText('ha encontrado un nuevo hogar.', 0, 175);
  ctx.strokeStyle = 'rgba(74,13,107,.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-380, 230);
  ctx.lineTo(380, 230);
  ctx.stroke();
  const cols: [string, string][] = [['FECHA', dateShort(s.adoptedAt)], ['COLOR', c.label], ['PIEZA', folio(s.pid)]];
  cols.forEach((f, i) => {
    const x = -290 + i * 290;
    ctx.fillStyle = '#6A24A3';
    ctx.font = '800 24px "Nunito", sans-serif';
    ctx.fillText(f[0], x, 285);
    ctx.fillStyle = '#2A0A3D';
    fitFont(ctx, f[1], (z) => '800 ' + z + 'px "Nunito", sans-serif', 34, 260);
    ctx.fillText(f[1], x, 332);
  });
  ctx.fillStyle = '#4A0D6B';
  ctx.font = 'italic 700 34px "Nunito", sans-serif';
  ctx.fillText('«No estaba perdido. Estaba esperando encontrarte».', 0, 420);
  drawLogo(ctx, -390, 505, 48, '#2A0A3D', 'left');
  ctx.fillStyle = '#6A24A3';
  ctx.font = '800 24px "Nunito", sans-serif';
  ctx.fillText('LA PIEZA PERDIDA', 40, 512);
  ctx.save();
  ctx.translate(340, 495);
  ctx.rotate(-0.22);
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = '#C0392B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 50, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(-28, -28);
  ctx.scale(0.56, 0.56);
  ctx.lineWidth = 7;
  ctx.stroke(new Path2D(MEEPLE_PATH));
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

export function drawGift(ctx: Ctx, W: number, H: number, s: State, c: ColorDef) {
  purpleBg(ctx, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  rr(ctx, -470, -600, 940, 1200, 48);
  ctx.fillStyle = '#2A0A3D';
  ctx.shadowColor = 'rgba(10,0,20,.5)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(255,198,46,.6)';
  rr(ctx, -470, -600, 940, 1200, 48);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,198,46,.14)';
  ctx.fillRect(-30, -600, 60, 1200);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFC62E';
  ctx.font = '800 34px "Nunito", sans-serif';
  ctx.fillText('UN REGALO PARA', 0, -490);
  const to = s.para.trim() || 'alguien especial';
  ctx.fillStyle = '#FFFFFF';
  fitFont(ctx, to, (z) => '700 ' + z + 'px "Caveat", cursive', 140, 820);
  ctx.fillText(to, 0, -370);
  ctx.save();
  ctx.fillStyle = 'rgba(255,198,46,.25)';
  ctx.beginPath();
  ctx.arc(0, -150, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawMeeple(ctx, 0, -150, 270, c);
  const msg = s.dedic.trim() || 'Encontré esta pieza y pensé en ti. Ojalá juguemos pronto.';
  ctx.font = 'italic 700 38px "Nunito", sans-serif';
  const lines = wrapLines(ctx, '«' + msg + '»', 720).slice(0, 5);
  const boxH = 70 + lines.length * 52;
  rr(ctx, -400, 20, 800, boxH, 30);
  ctx.fillStyle = '#FFF3E3';
  ctx.fill();
  ctx.fillStyle = '#2A0A3D';
  lines.forEach((l, i) => ctx.fillText(l, 0, 20 + 62 + i * 52));
  ctx.fillStyle = '#FFF3E3';
  ctx.font = '700 32px "Nunito", sans-serif';
  ctx.fillText('Una pieza perdida que encontró su camino hacia ti.', 0, 20 + boxH + 70);
  drawLogo(ctx, 0, 520, 52, '#FFFFFF', 'center');
  ctx.restore();
}

export function drawStory(ctx: Ctx, W: number, H: number, s: State, c: ColorDef) {
  purpleBg(ctx, W, H);
  const gift = s.choice === 'gift';
  drawLogo(ctx, W / 2, 150, 70, '#FFFFFF', 'center');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 128px "Baloo 2", sans-serif';
  ctx.fillText(gift ? '¡REGALÉ' : '¡YO ADOPTÉ', W / 2, 360);
  ctx.save();
  ctx.translate(W / 2, 470);
  ctx.rotate(-0.035);
  ctx.font = '800 128px "Baloo 2", sans-serif';
  const tw = ctx.measureText('UN MEEPLO!').width;
  ctx.fillStyle = '#FFC62E';
  rr(ctx, -tw / 2 - 36, -112, tw + 72, 150, 24);
  ctx.fill();
  ctx.fillStyle = '#2A0A3D';
  ctx.fillText('UN MEEPLO!', 0, 10);
  ctx.restore();
  burst(ctx, 170, 300, 30, '#FFC62E');
  ctx.save();
  ctx.translate(W / 2, 1050);
  ctx.rotate(-0.03);
  rr(ctx, -410, -400, 820, 800, 44);
  ctx.fillStyle = '#FFF3E3';
  ctx.shadowColor = 'rgba(20,0,35,.5)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(74,13,107,.3)';
  rr(ctx, -380, -370, 760, 740, 30);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(233,215,184,.95)';
  ctx.save();
  ctx.rotate(0.06);
  ctx.fillRect(-100, -432, 200, 60);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(255,198,46,.35)';
  ctx.beginPath();
  ctx.arc(0, -150, 165, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawMeeple(ctx, 0, -150, 320, c);
  ctx.fillStyle = '#2A0A3D';
  if (gift) {
    const to = s.para.trim() ? 'Para ' + s.para.trim() : 'Para alguien especial';
    fitFont(ctx, to, (z) => '700 ' + z + 'px "Caveat", cursive', 120, 700);
    ctx.fillText(to, 0, 120);
    ctx.font = 'italic 700 36px "Nunito", sans-serif';
    const msg = s.dedic.trim() || 'Ahora va a buscar nuevas partidas contigo.';
    wrapLines(ctx, '«' + msg + '»', 680).slice(0, 4).forEach((l, i) => ctx.fillText(l, 0, 200 + i * 48));
  } else {
    fitFont(ctx, s.name || 'Mi meeple', (z) => '700 ' + z + 'px "Caveat", cursive', 140, 700);
    ctx.fillText(s.name || 'Mi meeple', 0, 125);
    ctx.fillStyle = '#6A24A3';
    ctx.font = '800 32px "Nunito", sans-serif';
    ctx.fillText(('Meeple ' + c.label.toLowerCase()).toUpperCase(), 0, 185);
    ctx.fillStyle = '#2A0A3D';
    ctx.font = '700 40px "Nunito", sans-serif';
    wrapLines(ctx, 'Ahora tengo un nuevo compañero de partidas.', 640).forEach((l, i) => ctx.fillText(l, 0, 260 + i * 52));
  }
  ctx.restore();
  ctx.fillStyle = '#FFC62E';
  ctx.font = '800 76px "Baloo 2", sans-serif';
  ctx.fillText('¿Ya encontraste el tuyo?', W / 2, 1590);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 46px "Nunito", sans-serif';
  ctx.fillText(CONFIG.igHandle, W / 2, 1660);
  ctx.fillStyle = '#FFF3E3';
  ctx.fillRect(0, 1750, W, 170);
  drawLogo(ctx, 110, 1835, 58, '#2A0A3D', 'left');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#4A0D6B';
  ctx.font = '800 32px "Nunito", sans-serif';
  ctx.fillText('Compra y vende juegos', W - 90, 1822);
  ctx.fillText('de mesa entre jugadores', W - 90, 1864);
}
