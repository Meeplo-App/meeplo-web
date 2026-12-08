// La mascota de Meeplo (la silueta del ícono de la app, trazada del arte oficial) en cada color,
// con la cara y el accesorio de cada resultado del quiz. Devuelve SVG como texto para usarlo igual
// en la página (componente Mascot) y en la historia de Instagram (canvas, como imagen).
// Coordenadas: la silueta vive en 0–100; el viewBox deja margen para accesorios y el borde blanco.

export const MASCOT_PATH =
  'M46.61 4.17 C47.6 4.1 48.6 4.2 49.58 4.31 C50.5 4.4 51.5 4.7 52.4 5.01 C53.3 5.4 54.3 5.8 55.23 6.43 C56.1 7.0 57.1 7.7 57.91 8.55 C58.8 9.4 59.7 10.7 60.31 11.79 C60.9 12.8 61.3 13.9 61.58 14.9 C61.9 15.9 62.0 16.1 62.15 17.58 C62.3 19.0 62.4 22.5 62.57 23.66 C62.7 24.8 62.8 24.1 63.14 24.36 C63.5 24.6 64.0 24.9 64.83 25.21 C65.7 25.5 66.9 26.0 68.08 26.06 C69.3 26.2 69.2 26.7 71.89 25.78 C74.6 24.9 81.8 21.7 84.32 20.69 C86.9 19.7 86.4 20.0 87.29 19.84 C88.1 19.7 88.7 19.7 89.41 19.84 C90.2 20.0 91.1 20.4 91.81 20.83 C92.5 21.3 93.0 21.8 93.64 22.67 C94.3 23.6 95.1 25.3 95.48 26.34 C95.9 27.4 96.0 28.0 96.05 28.74 C96.1 29.5 96.2 30.2 96.05 31 C95.9 31.8 95.9 32.3 95.34 33.4 C94.8 34.5 94.2 35.8 92.66 37.36 C91.2 38.9 89.1 40.7 86.3 42.58 C83.5 44.5 77.6 47.6 75.71 48.8 C73.8 50.0 74.9 49.5 74.72 49.79 C74.5 50.1 74.3 50.0 74.44 50.64 C74.6 51.3 73.9 50.6 75.56 53.74 C77.3 56.8 82.1 64.6 84.6 69.28 C87.1 73.9 89.6 79.1 90.82 81.71 C92.1 84.3 91.8 84.0 92.09 84.96 C92.4 85.9 92.5 86.6 92.51 87.22 C92.6 87.8 92.5 88.2 92.37 88.63 C92.3 89.1 92.4 89.3 91.81 89.76 C91.2 90.3 90.4 91.1 88.98 91.6 C87.6 92.1 86.2 92.5 83.47 92.87 C80.8 93.2 75.7 93.7 72.88 93.86 C70.1 94.0 68.1 93.9 66.67 93.86 C65.3 93.8 65.2 93.6 64.55 93.43 C63.9 93.2 63.5 93.0 62.99 92.58 C62.5 92.2 62.9 93.3 61.44 90.89 C59.9 88.5 55.4 80.7 53.95 78.32 C52.5 75.9 52.9 77.0 52.54 76.62 C52.2 76.3 52.2 76.2 51.84 76.34 C51.5 76.4 52.0 74.8 50.42 77.19 C48.9 79.6 44.1 88.2 42.51 90.75 C40.9 93.3 41.5 92.1 40.96 92.58 C40.5 93.0 40.7 93.1 39.55 93.43 C38.4 93.8 36.7 94.3 33.9 94.7 C31.1 95.1 25.8 95.5 22.74 95.55 C19.7 95.6 17.1 95.5 15.4 95.27 C13.7 95.1 13.1 94.6 12.43 94.28 C11.7 93.9 11.5 93.6 11.16 93.15 C10.8 92.7 10.6 92.1 10.45 91.45 C10.3 90.8 10.3 90.1 10.45 89.34 C10.6 88.6 10.4 88.6 11.16 86.79 C12.0 85.0 13.1 82.6 15.25 78.46 C17.4 74.4 22.4 65.7 24.29 62.22 C26.1 58.8 26.0 58.8 26.41 57.84 C26.8 56.9 26.6 56.6 26.55 56.29 C26.5 55.9 26.2 55.8 25.99 55.72 C25.7 55.6 27.0 55.3 25 55.58 C23.0 55.9 16.7 57.3 14.12 57.56 C11.5 57.8 10.5 57.5 9.32 57.27 C8.2 57.0 7.8 56.6 7.2 56.14 C6.6 55.7 6.2 55.4 5.79 54.73 C5.3 54.1 4.8 53.1 4.52 52.33 C4.2 51.6 4.0 50.7 3.95 50.07 C3.9 49.5 3.8 49.3 3.95 48.66 C4.1 48.0 4.4 47.0 4.66 46.4 C4.9 45.8 5.0 45.6 5.65 44.99 C6.3 44.4 6.5 43.9 8.33 42.58 C10.2 41.3 13.0 39.5 16.81 37.36 C20.6 35.2 28.6 31.1 31.36 29.45 C34.1 27.8 33.1 28.2 33.47 27.75 C33.9 27.3 33.9 28.0 33.76 26.91 C33.6 25.8 32.6 22.8 32.34 21.26 C32.1 19.7 32.2 18.8 32.34 17.73 C32.4 16.7 32.6 16.0 32.91 15.04 C33.2 14.0 33.8 12.8 34.32 11.79 C34.9 10.8 35.4 10.0 36.3 9.11 C37.2 8.2 38.6 7.0 39.83 6.29 C41.1 5.5 42.8 4.9 43.93 4.59 C45.1 4.2 45.7 4.2 46.61 4.17 Z';

// Margen alrededor de la silueta para el borde, la sombra y los accesorios.
export const MASCOT_VIEWBOX = '-12 -20 124 128';

export type Expression = 'happy' | 'joy' | 'wow' | 'sleepy' | 'fierce' | 'think' | 'yum' | 'grumpy' | 'smug' | 'love' | 'confused' | 'serious' | 'sly' | 'proud' | 'distracted' | 'shout' | 'hyped' | 'wink';

// La cara y el accesorio de cada resultado.
export const PERSONA: Record<string, Expression> = {
  rojo: 'fierce',
  naranja: 'hyped',
  amarillo: 'wink',
  verde: 'grumpy',
  azul: 'think',
  morado: 'smug',
  rosa: 'love',
  blanco: 'confused',
  gris: 'serious',
  negro: 'sly',
  cafe: 'proud',
  celeste: 'distracted',
  fucsia: 'shout',
  mantequilla: 'yum',
};

const OUT = '#2A0A3D'; // trazo de los accesorios
const o = (w = 1.1) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

function hexRgb(hex: string): number[] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex: string, f: number): string {
  // f > 0 oscurece, f < 0 aclara
  const c = hexRgb(hex).map((v) => Math.round(f >= 0 ? v * (1 - f) : v + (255 - v) * -f));
  return '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
function isDark(hex: string): boolean {
  const [r, g, b] = hexRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

// ---- Caras ----
// Se dibujan derechas, centradas en (47.8, 16.2), y se giran −14.6° como la cabeza del ícono.
const CX = 47.8;
const EL = 43.05;
const ER = 52.55;
const EY = 16.2;

function eye(x: number, y: number, ink: string, ry = 2.6, rx = 1.55): string {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ink}"/><circle cx="${x + 0.5}" cy="${y - ry * 0.38}" r="${Math.min(rx, ry) * 0.36}" fill="#fff" opacity=".9"/>`;
}
const arcEye = (x: number, y: number, ink: string, up = true) =>
  `<path d="M${x - 1.8} ${y + (up ? 0.6 : -0.6)} Q${x} ${y + (up ? -1.9 : 1.9)} ${x + 1.8} ${y + (up ? 0.6 : -0.6)}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`;
const brow = (x1: number, y1: number, x2: number, y2: number, ink: string) =>
  `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`;
const blush = (op = 0.55) =>
  `<ellipse cx="${EL - 2.4}" cy="${EY + 4.2}" rx="2.3" ry="1.25" fill="#FF7BA9" opacity="${op}"/><ellipse cx="${ER + 2.4}" cy="${EY + 4.2}" rx="2.3" ry="1.25" fill="#FF7BA9" opacity="${op}"/>`;
const smile = (ink: string, w = 2.1, d = 1.6) =>
  `<path d="M${CX - w} ${EY + 5} Q${CX} ${EY + 5 + d * 1.6} ${CX + w} ${EY + 5}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`;
const openSmile = (ink: string, w = 2.6, h = 3.2) =>
  `<path d="M${CX - w} ${EY + 4.6} Q${CX} ${EY + 4.6 + h * 1.5} ${CX + w} ${EY + 4.6} Z" fill="${ink}"/><path d="M${CX - w * 0.5} ${EY + 4.6 + h * 0.95} Q${CX} ${EY + 4.6 + h * 0.55} ${CX + w * 0.5} ${EY + 4.6 + h * 0.95}" fill="#FF6F91" opacity=".9"/>`;

function faceSvg(e: Expression, ink: string): string {
  switch (e) {
    case 'joy':
      return arcEye(EL, EY, ink) + arcEye(ER, EY, ink) + openSmile(ink) + blush(0.45);
    case 'wow':
      return eye(EL, EY, ink, 2.4, 1.7) + eye(ER, EY, ink, 2.4, 1.7) + `<ellipse cx="${CX}" cy="${EY + 6}" rx="1.3" ry="1.6" fill="${ink}"/>`;
    case 'sleepy':
      return arcEye(EL, EY + 0.6, ink, false) + arcEye(ER, EY + 0.6, ink, false) + smile(ink, 1.4, 0.8);
    case 'fierce':
      return (
        brow(EL - 2.4, EY - 4.1, EL + 1.8, EY - 2.6, ink) +
        brow(ER + 2.4, EY - 4.1, ER - 1.8, EY - 2.6, ink) +
        eye(EL, EY + 0.3, ink, 2) +
        eye(ER, EY + 0.3, ink, 2) +
        `<rect x="${CX - 2.6}" y="${EY + 4.2}" width="5.2" height="2.6" rx="1.1" fill="#fff" ${o(1.1).replace(OUT, ink)}/><path d="M${CX} ${EY + 4.3} V${EY + 6.7}" stroke="${ink}" stroke-width=".8"/>`
      );
    case 'think':
      return eye(EL + 0.4, EY - 0.9, ink, 2.2) + eye(ER + 0.4, EY - 0.9, ink, 2.2) + `<path d="M${CX - 0.8} ${EY + 5.8} L${CX + 2.2} ${EY + 5.2}" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`;
    case 'yum':
      return arcEye(EL, EY, ink) + arcEye(ER, EY, ink) + openSmile(ink, 2.9, 3.6) + blush(0.7);
    case 'grumpy':
      return (
        brow(EL - 2.3, EY - 3.4, EL + 1.9, EY - 2.0, ink) +
        brow(ER + 2.3, EY - 3.4, ER - 1.9, EY - 2.0, ink) +
        eye(EL, EY + 0.6, ink, 1.7) +
        eye(ER, EY + 0.6, ink, 1.7) +
        `<path d="M${CX - 2.2} ${EY + 7} Q${CX} ${EY + 4.6} ${CX + 2.2} ${EY + 7}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`
      );
    case 'smug':
      return (
        brow(EL - 2.2, EY - 3.2, EL + 1.8, EY - 3.4, ink) +
        `<path d="M${ER - 2} ${EY - 4.6} Q${ER} ${EY - 6} ${ER + 2.2} ${EY - 4.4}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
        eye(EL, EY + 0.4, ink, 1.9) +
        eye(ER, EY + 0.2, ink, 2.3) +
        `<path d="M${EL - 1.7} ${EY - 0.8} H${EL + 1.7}" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M${CX - 1.8} ${EY + 5.6} Q${CX + 0.8} ${EY + 6.8} ${CX + 2.8} ${EY + 4.4}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`
      );
    case 'love':
      return arcEye(EL, EY, ink) + arcEye(ER, EY, ink) + smile(ink, 2.2, 1.8) + blush(0.85);
    case 'confused':
      return (
        eye(EL, EY + 0.2, ink, 2.9, 1.8) +
        eye(ER, EY + 0.6, ink, 1.7, 1.2) +
        brow(ER - 1.8, EY - 3.6, ER + 2.2, EY - 2.6, ink) +
        `<path d="M${CX - 2.6} ${EY + 6} q1.3 -1.2 2.6 0 t2.6 0" fill="none" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`
      );
    case 'serious':
      return (
        brow(EL - 2.2, EY - 3.2, EL + 1.8, EY - 3.2, ink) +
        `<path d="M${ER - 2} ${EY - 4.2} Q${ER} ${EY - 5.6} ${ER + 2.2} ${EY - 4.2}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>` +
        eye(EL, EY, ink, 2.1) +
        eye(ER, EY, ink, 2.1) +
        `<path d="M${CX - 1.8} ${EY + 5.6} H${CX + 1.8}" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`
      );
    case 'sly':
      return (
        `<path d="M${CX - 12} ${EY - 2.6} Q${CX} ${EY - 5.4} ${CX + 12} ${EY - 2.6} Q${CX + 11.4} ${EY + 3.6} ${ER + 0.6} ${EY + 3.4} Q${CX + 2} ${EY + 3.2} ${CX} ${EY + 1.4} Q${CX - 2} ${EY + 3.2} ${EL - 0.6} ${EY + 3.4} Q${CX - 11.4} ${EY + 3.6} ${CX - 12} ${EY - 2.6} Z" fill="#7B3FC4" ${o(0.9)}/>` +
        `<path d="M${CX - 12} ${EY - 1.4} l-4.6 -2.2 M${CX - 12} ${EY - 0.4} l-4.2 1.8" stroke="#7B3FC4" stroke-width="1.6" stroke-linecap="round"/>` +
        `<ellipse cx="${EL}" cy="${EY + 0.2}" rx="2.4" ry="1.5" fill="#1A1420"/><ellipse cx="${ER}" cy="${EY + 0.2}" rx="2.4" ry="1.5" fill="#1A1420"/>` +
        `<ellipse cx="${EL + 0.7}" cy="${EY + 0.2}" rx="1" ry="1.1" fill="${ink}"/><ellipse cx="${ER + 0.7}" cy="${EY + 0.2}" rx="1" ry="1.1" fill="${ink}"/>` +
        `<path d="M${CX - 2.2} ${EY + 6.4} Q${CX + 0.6} ${EY + 7.6} ${CX + 2.8} ${EY + 5}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`
      );
    case 'proud':
      return arcEye(EL, EY, ink) + arcEye(ER, EY, ink) + smile(ink, 2.4, 2) + blush(0.4);
    case 'distracted':
      return (
        `<ellipse cx="${EL}" cy="${EY + 0.4}" rx="1.55" ry="2.3" fill="${ink}"/><ellipse cx="${ER}" cy="${EY + 0.4}" rx="1.55" ry="2.3" fill="${ink}"/>` +
        `<circle cx="${EL - 0.6}" cy="${EY + 1.4}" r=".55" fill="#fff"/><circle cx="${ER - 0.6}" cy="${EY + 1.4}" r=".55" fill="#fff"/>` +
        `<ellipse cx="${CX - 0.6}" cy="${EY + 6}" rx=".9" ry="1.1" fill="${ink}"/>`
      );
    case 'shout':
      return (
        `<path d="M${EL - 1.8} ${EY - 1.6} L${EL + 1.4} ${EY} L${EL - 1.8} ${EY + 1.6}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M${ER + 1.8} ${EY - 1.6} L${ER - 1.4} ${EY} L${ER + 1.8} ${EY + 1.6}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M${CX - 3} ${EY + 4} Q${CX} ${EY + 3.4} ${CX + 3} ${EY + 4} Q${CX + 2.6} ${EY + 10} ${CX} ${EY + 10} Q${CX - 2.6} ${EY + 10} ${CX - 3} ${EY + 4} Z" fill="${ink}"/>` +
        `<ellipse cx="${CX}" cy="${EY + 8.6}" rx="1.6" ry="1" fill="#FF6F91"/>`
      );
    case 'hyped':
      return eye(EL, EY, ink, 2.8, 1.8) + eye(ER, EY, ink, 2.8, 1.8) + openSmile(ink, 3, 3.4) + blush(0.5);
    case 'wink':
      return arcEye(EL, EY, ink) + eye(ER, EY, ink, 2.6) + `<path d="M${CX - 2.4} ${EY + 4.8} Q${CX + 0.4} ${EY + 8.6} ${CX + 2.8} ${EY + 4.2}" fill="none" stroke="${ink}" stroke-width="1.35" stroke-linecap="round"/>`;
    default:
      return eye(EL, EY, ink) + eye(ER, EY, ink) + smile(ink, 1.9, 1.3);
  }
}

// Cosas de la cara que van con la cabeza (giradas con ella): banda, corona, lentes.
function headwear(id: string): string {
  switch (id) {
    case 'rojo':
      return (
        `<path d="M33.8 8.6 Q47.8 2.4 61.8 8.6 L62.1 12.2 Q47.8 6 33.5 12.2 Z" fill="#FFF3E3" ${o()}/>` +
        `<path d="M33.7 10.4 Q47.8 4.2 61.9 10.4" fill="none" stroke="#E5392C" stroke-width="1.5"/>` +
        `<path d="M34 10 Q29 6.4 25.4 7.6 Q28.4 9.4 28.6 11.4 Q31 10.6 34 11.6 Z" fill="#FFF3E3" ${o(1)}/>` +
        `<path d="M33.8 11.6 Q29.6 13.6 27.6 16.8 Q31.2 16.2 34.4 13.4 Z" fill="#FFF3E3" ${o(1)}/>`
      );
    case 'azul':
      return (
        `<circle cx="${EL + 0.2}" cy="${EY - 0.6}" r="3.7" fill="rgba(255,255,255,.28)" ${o(1.15)}/>` +
        `<circle cx="${ER + 0.2}" cy="${EY - 0.6}" r="3.7" fill="rgba(255,255,255,.28)" ${o(1.15)}/>` +
        `<path d="M${EL + 3.9} ${EY - 1.2} Q${CX + 0.2} ${EY - 2.4} ${ER - 3.5} ${EY - 1.2}" fill="none" ${o(1.1)}/>` +
        `<path d="M${EL - 3.5} ${EY - 1.4} L${EL - 6} ${EY - 2.4}" ${o(1.1)}/><path d="M${ER + 3.9} ${EY - 1.4} L${ER + 6.2} ${EY - 2.4}" ${o(1.1)}/>`
      );
    case 'gris':
      return (
        `<rect x="${EL - 3.4}" y="${EY - 2.6}" width="6.8" height="5" rx="1.3" fill="rgba(255,255,255,.3)" ${o(1.1)}/>` +
        `<rect x="${ER - 3.4}" y="${EY - 2.6}" width="6.8" height="5" rx="1.3" fill="rgba(255,255,255,.3)" ${o(1.1)}/>` +
        `<path d="M${EL + 3.4} ${EY - 0.6} H${ER - 3.4}" ${o(1.1)}/>`
      );
    case 'morado':
      return (
        `<path d="M38.4 6.6 L37.6 -2.2 L42.6 2.2 L47.8 -4.6 L53 2.2 L58 -2.2 L57.2 6.6 Q47.8 3.6 38.4 6.6 Z" fill="#FFC62E" ${o()}/>` +
        `<circle cx="47.8" cy="2.4" r="1.4" fill="#E5392C" ${o(0.8)}/><circle cx="41.4" cy="4.2" r=".95" fill="#2F6FE0" ${o(0.7)}/><circle cx="54.2" cy="4.2" r=".95" fill="#3AAE5E" ${o(0.7)}/>`
      );
    default:
      return '';
  }
}

const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${fill}" ${o(0.8)}/>`;

// Lo que sostiene o lo que flota alrededor (sin girar). Mano levantada ≈ (90, 22); mano baja ≈ (6, 50).
function props(id: string): string {
  switch (id) {
    case 'rojo':
      return (
        `<g transform="rotate(10 89 12)">` +
        `<path d="M82.4 1.6 Q78.4 1.6 78.8 5.4 Q79.4 9 83.4 9.2" fill="none" ${o(1.3)}/><path d="M95.6 1.6 Q99.6 1.6 99.2 5.4 Q98.6 9 94.6 9.2" fill="none" ${o(1.3)}/>` +
        `<path d="M82 -0.4 H96 V4 Q96 12.4 89 12.4 Q82 12.4 82 4 Z" fill="#FFC62E" ${o()}/>` +
        `<path d="M84.2 1 V5.4 Q84.2 9 86.4 10.2" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>` +
        `<path d="M87.6 12.4 H90.4 V15.6 H87.6 Z" fill="#E0A800" ${o(0.9)}/><rect x="84.6" y="15.4" width="8.8" height="3.4" rx="1" fill="#FFC62E" ${o(0.9)}/>` +
        star(89, 5.2, 2.4, '#FFF3E3') +
        `</g>` +
        `<path d="M76 -2 l-2.4 -3.4 M80 -4.4 l-.4 -4 M100.6 2 l3.4 -1.6" ${o(1.2)}/>`
      );
    case 'naranja':
      return (
        `<g transform="rotate(-14 89 13)"><rect x="82.6" y="6.6" width="12.8" height="12.8" rx="3" fill="#FFF3E3" ${o()}/>` +
        `<circle cx="86" cy="10" r="1.2" fill="${OUT}"/><circle cx="89" cy="13" r="1.2" fill="${OUT}"/><circle cx="92" cy="16" r="1.2" fill="${OUT}"/></g>` +
        `<path d="M98.4 6 q3 1 4 4 M98 13 q3.4 .2 5 2.4" fill="none" ${o(1.2)}/>` +
        `<g transform="translate(70 -6)"><circle cx="0" cy="0" r="6.4" fill="#FFF3E3" ${o()}/>` +
        `<path d="M-3.4 -1.4 A3.6 3.6 0 0 1 3 -1.8" fill="none" stroke="#F5892A" stroke-width="1.5" stroke-linecap="round"/><path d="M3.4 -4.2 L3.4 -1.2 L0.6 -1.6" fill="none" stroke="#F5892A" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M3.4 1.4 A3.6 3.6 0 0 1 -3 1.8" fill="none" stroke="#F5892A" stroke-width="1.5" stroke-linecap="round"/><path d="M-3.4 4.2 L-3.4 1.2 L-0.6 1.6" fill="none" stroke="#F5892A" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>`
      );
    case 'amarillo':
      return (
        `<g transform="rotate(12 89 11)"><rect x="82.4" y="4.4" width="13.2" height="13.2" rx="3" fill="#fff" ${o()}/>` +
        `<circle cx="85.8" cy="8" r="1.1" fill="#E5392C"/><circle cx="85.8" cy="11" r="1.1" fill="#E5392C"/><circle cx="85.8" cy="14" r="1.1" fill="#E5392C"/>` +
        `<circle cx="92.2" cy="8" r="1.1" fill="#E5392C"/><circle cx="92.2" cy="11" r="1.1" fill="#E5392C"/><circle cx="92.2" cy="14" r="1.1" fill="#E5392C"/></g>` +
        star(78, 1.4, 3, '#fff') +
        star(100, 0, 2.2, '#FFF3E3') +
        star(102.6, 16, 1.8, '#fff')
      );
    case 'verde':
      return (
        `<g transform="rotate(16 89 10)"><rect x="82" y="-1" width="14" height="20" rx="2.2" fill="#fff" ${o()}/>` +
        `<rect x="83.6" y=".6" width="10.8" height="16.8" rx="1.4" fill="#2B2730"/>` +
        `<ellipse cx="89" cy="9" rx="4.4" ry="6.6" transform="rotate(28 89 9)" fill="#fff"/>` +
        `<rect x="86.4" y="6.6" width="2.6" height="3.6" rx=".5" fill="#E5392C"/><rect x="89" y="7.6" width="2.6" height="3.6" rx=".5" fill="#2F6FE0"/>` +
        `<rect x="87.8" y="5.4" width="2.6" height="3.6" rx=".5" fill="#FFC62E"/><rect x="88.6" y="8.8" width="2.6" height="3.6" rx=".5" fill="#3AAE5E"/>` +
        `<text x="85.4" y="4.6" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="3.6" fill="#fff">+4</text></g>` +
        `<path d="M64.6 2.6 q-1.8 -2.4 .4 -4.2 q2.4 -1.6 3.6 .8 q2.4 -1.4 3.6 1 q1.6 2.6 -1.2 3.8 Z" fill="#fff" ${o(1)}/>` +
        `<path d="M68.4 -4.4 q-1.2 -2.6 1 -4.2 M72.6 -2.6 q.6 -2.8 3.2 -3.2" fill="none" ${o(1)}/>`
      );
    case 'azul':
      return (
        `<circle cx="66" cy="4" r="1.5" fill="#FFF3E3" ${o(0.9)}/><circle cx="70.6" cy="-1" r="2.3" fill="#FFF3E3" ${o(0.9)}/>` +
        `<path d="M74.6 -6.6 Q74.4 -12.6 80.4 -12.2 Q83 -15.6 87.2 -13.4 Q91.8 -15.6 94.6 -11.8 Q100.4 -11.4 99.6 -6 Q101.2 -1.2 96 -0.4 Q93.6 2.6 89 1 Q85 3.2 81.4 0.4 Q75.4 0.6 74.6 -6.6 Z" fill="#FFF3E3" ${o()}/>` +
        `<g transform="translate(87 -6.4)"><path d="M-3.4 4 H3.4 L2.6 2.4 H1.4 Q2.2 0.4 1.2 -1.2 Q2.2 -1.6 2 -2.6 Q1.2 -4.4 -0.8 -4.2 Q-2.6 -3.6 -2.4 -1.6 L-1.2 -1.6 Q-2 0.4 -1.4 2.4 H-2.6 Z" fill="${OUT}"/></g>`
      );
    case 'morado':
      return (
        `<g transform="rotate(-8 89 11)"><rect x="83" y="1.4" width="12.4" height="17" rx="1" fill="#FFF3E3" ${o()}/>` +
        `<rect x="81.4" y="-.2" width="15.6" height="3" rx="1.5" fill="#E9D7B8" ${o(1)}/><rect x="81.4" y="17.2" width="15.6" height="3" rx="1.5" fill="#E9D7B8" ${o(1)}/>` +
        `<path d="M85.4 6 H93 M85.4 9 H93 M85.4 12 H91" stroke="${OUT}" stroke-width=".8" stroke-linecap="round"/>` +
        `<circle cx="91.8" cy="14.6" r="1.8" fill="#E5392C" ${o(0.7)}/></g>`
      );
    case 'rosa':
      return (
        `<path d="M89 21 Q78.6 13.6 81.8 7.2 Q85 2.8 89 7.2 Q93 2.8 96.2 7.2 Q99.4 13.6 89 21 Z" fill="#E5392C" ${o()}/>` +
        `<path d="M83.8 8.4 Q85 6 87 7.4" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>` +
        `<path d="M72.4 -1.6 Q68.2 -4.6 69.6 -7.2 Q71 -9 72.4 -7.2 Q73.8 -9 75.2 -7.2 Q76.6 -4.6 72.4 -1.6 Z" fill="#FF8FB8" ${o(0.9)}/>` +
        `<path d="M99.6 -5 Q96.8 -7 97.8 -8.8 Q98.7 -10 99.6 -8.8 Q100.5 -10 101.4 -8.8 Q102.4 -7 99.6 -5 Z" fill="#FF8FB8" ${o(0.8)}/>`
      );
    case 'blanco':
      return (
        `<path d="M63.6 9.6 Q61.4 13.2 63.4 14.4 Q65.6 15.4 66 12.6 Q65.8 11.2 63.6 9.6 Z" fill="#7FD1FF" ${o(0.9)}/>` +
        `<text x="70" y="2" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="15" fill="#FFC62E" stroke="${OUT}" stroke-width="1.1" paint-order="stroke" transform="rotate(12 74 -4)">?</text>` +
        `<text x="82.6" y="-4" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="10" fill="#FFF3E3" stroke="${OUT}" stroke-width="1" paint-order="stroke" transform="rotate(-10 85 -8)">?</text>` +
        `<text x="22" y="1" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="8" fill="#FFF3E3" stroke="${OUT}" stroke-width=".9" paint-order="stroke" transform="rotate(-16 24 -2)">?</text>`
      );
    case 'gris':
      return (
        `<g transform="rotate(-18 7 44)"><path d="M-6 38 Q0 35.4 7 38 Q14 35.4 20 38 V52 Q14 49.4 7 52 Q0 49.4 -6 52 Z" fill="#FFF3E3" ${o()}/>` +
        `<path d="M7 38 V52" ${o(0.9)}/><path d="M-6 52 Q0 49.4 7 52 Q14 49.4 20 52 L20 53.4 Q14 51 7 53.6 Q0 51 -6 53.4 Z" fill="#5B6B8C" ${o(0.9)}/>` +
        `<path d="M-3.4 41 Q0 40 4.4 41.2 M-3.4 44 Q0 43 4.4 44.2 M-3.4 47 Q0 46 3 47 M9.6 41.2 Q14 40 17.4 41 M9.6 44.2 Q14 43 17.4 44" fill="none" stroke="${OUT}" stroke-width=".7" stroke-linecap="round" opacity=".7"/>` +
        `<text x="10" y="49.6" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="3.6" fill="#E5392C">p.14</text></g>`
      );
    case 'negro':
      return (
        `<g transform="rotate(14 89 11)"><rect x="82" y="0" width="14" height="20" rx="2.2" fill="#FFF3E3" ${o()}/>` +
        `<rect x="83.6" y="1.6" width="10.8" height="16.8" rx="1.4" fill="#6A24A3"/>` +
        `<path d="M89 4.6 L92.6 10 L89 15.4 L85.4 10 Z" fill="#FFC62E" ${o(0.7)}/></g>` +
        `<path d="M74 -1.6 l2.4 2 M78 -5 l.6 3 M100.8 4 l3 -1" stroke="#FFC62E" stroke-width="1.3" stroke-linecap="round"/>`
      );
    case 'cafe':
      return (
        `<g transform="rotate(-10 6 40)">` +
        `<rect x="-6" y="44" width="22" height="8" rx="1.2" fill="#2F6FE0" ${o()}/><rect x="-6" y="44" width="22" height="2.6" rx="1" fill="#4F8BF0" ${o(0.8)}/>` +
        `<rect x="-4.6" y="36.4" width="19.4" height="7.6" rx="1.2" fill="#E5392C" ${o()}/><rect x="-4.6" y="36.4" width="19.4" height="2.4" rx="1" fill="#F26A5E" ${o(0.8)}/>` +
        `<rect x="-3" y="29.6" width="16.4" height="6.8" rx="1.2" fill="#3AAE5E" ${o()}/><rect x="-3" y="29.6" width="16.4" height="2.2" rx="1" fill="#62C982" ${o(0.8)}/>` +
        `<circle cx="9.4" cy="40.8" r="1.4" fill="#FFC62E"/><path d="M0 48.6 H8" stroke="#FFF3E3" stroke-width="1" stroke-linecap="round"/><path d="M1 33.6 H6" stroke="#FFF3E3" stroke-width="1" stroke-linecap="round"/>` +
        `</g>` +
        star(16, 24, 2.4, '#FFC62E')
      );
    case 'celeste':
      return (
        `<g transform="rotate(-24 6 44)"><rect x="0" y="33" width="11" height="19" rx="2.4" fill="#2B2730" ${o()}/>` +
        `<rect x="1.4" y="35" width="8.2" height="14.4" rx="1" fill="#BFE8FF"/>` +
        `<rect x="2.6" y="37" width="5.8" height="2.4" rx="1" fill="#F27BB3"/><rect x="2.6" y="40.6" width="4.2" height="1.4" rx=".7" fill="#fff"/><rect x="2.6" y="43" width="5" height="1.4" rx=".7" fill="#fff"/></g>` +
        `<circle cx="13.6" cy="31" r="3" fill="#E5392C" ${o(0.8)}/><text x="13.6" y="32.4" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="4" fill="#fff">9</text>` +
        `<g transform="translate(18 20)"><rect x="-4" y="-3" width="8" height="5.6" rx="2" fill="#3AAE5E" ${o(0.8)}/><path d="M-1.6 2.4 L-2.6 4.4 L0.4 2.6" fill="#3AAE5E" ${o(0.7)}/><circle cx="-1.8" cy="-.2" r=".6" fill="#fff"/><circle cx="0" cy="-.2" r=".6" fill="#fff"/><circle cx="1.8" cy="-.2" r=".6" fill="#fff"/></g>`
      );
    case 'fucsia':
      return (
        `<g transform="rotate(-24 88 14)">` +
        `<path d="M84 12 L98 4 V24 L84 16 Z" fill="#FFC62E" ${o()}/><rect x="80" y="11" width="5" height="6" rx="1.2" fill="#FFF3E3" ${o()}/>` +
        `<ellipse cx="98" cy="14" rx="2" ry="10" fill="#E0A800" ${o()}/><path d="M86 18 L85 23 H88 L89 19" fill="#FFF3E3" ${o(0.9)}/></g>` +
        `<path d="M98 -8 q5 4 4.4 10 M103.6 -6 q4.4 6 2.4 13 M92.6 -9.4 q4 1.6 5.6 5" fill="none" ${o(1.3)}/>`
      );
    case 'mantequilla':
      return (
        `<g transform="rotate(-16 6 42)">` +
        `<path d="M-4 33.6 L-2 31.6 L0 33.6 L2 31.6 L4 33.6 L6 31.6 L8 33.6 L10 31.6 L12 33.6 L14 31.6 L15.6 33.6 L15 50 Q5.8 52.6 -3.4 50 Z" fill="#F5892A" ${o()}/>` +
        `<ellipse cx="5.8" cy="42" rx="5.6" ry="4.6" fill="#FFC62E" ${o(0.9)}/>` +
        `<path d="M2.6 42.6 Q5.8 38.6 9 42.2 Q5.8 44.6 2.6 42.6 Z" fill="#E0A800" ${o(0.7)}/>` +
        `<path d="M-1.6 36.4 H13.6" stroke="#FFF3E3" stroke-width="1.2" stroke-linecap="round"/></g>` +
        `<path d="M17 24 Q19.4 21.6 21.4 24 Q19.4 25.6 17 24 Z" fill="#FFC62E" ${o(0.8)}/><circle cx="21" cy="30" r=".9" fill="#FFC62E" ${o(0.6)}/><circle cx="17.4" cy="28.6" r=".7" fill="#FFC62E" ${o(0.5)}/>`
      );
    default:
      return '';
  }
}

const FACE_SCALE = 1.25;
const PROP_SCALE = 1.32;
// Punto fijo al agrandar el accesorio: la mano que lo sostiene o el centro de lo que flota.
const PROP_ANCHOR: Record<string, [number, number]> = {
  rojo: [89, 14], naranja: [89, 14], amarillo: [89, 14], verde: [89, 14], morado: [89, 14],
  rosa: [89, 16], negro: [89, 14], fucsia: [88, 16], azul: [86, -4], blanco: [76, -2],
  gris: [7, 46], cafe: [5, 42], celeste: [6, 42], mantequilla: [6, 44],
};

export interface MascotOptions {
  hex: string;
  ink: string;
  id?: string; // color del resultado: activa su cara y su accesorio
  expression?: Expression; // cara sin accesorio (pantallas antes del resultado)
  uid: string; // ids únicos de <defs> por instancia
  sticker?: boolean; // borde blanco y sombra
}

// SVG completo de la mascota.
export function mascotSvg(opts: MascotOptions): string {
  const { hex, uid } = opts;
  const P = MASCOT_PATH;
  const dark = isDark(hex);
  const ink = dark ? '#FFF3E3' : opts.ink && !isDark(opts.ink) ? '#3B0F45' : opts.ink || '#3B0F45';
  const persona = opts.id && PERSONA[opts.id];
  const expr: Expression = persona || opts.expression || 'happy';
  const sticker = opts.sticker !== false;
  // Volumen de pieza de madera, como los meeples originales: copias desplazadas (el canto),
  // degradado, veta, contorno y brillos.
  const side = dark ? shade(hex, 0.45) : shade(hex, 0.26);
  const side2 = dark ? shade(hex, 0.65) : shade(hex, 0.4);
  const [r, g, b] = hexRgb(hex);
  const neutral = !dark && Math.max(r, g, b) - Math.min(r, g, b) < 40; // blanco y gris: contorno más marcado
  const DEPTH = [6.6, 5.5, 4.4, 3.3, 2.2, 1.1];
  const defs =
    `<defs>` +
    `<linearGradient id="${uid}g" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.16 : 0.22}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? 0.2 : 0.12}"/></linearGradient>` +
    `<filter id="${uid}w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.3 0 0 0 -0.5" result="d"/><feComposite in="d" in2="SourceGraphic" operator="in"/></filter>` +
    (sticker ? `<filter id="${uid}s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.4" stdDeviation="1.8" flood-color="#1A0026" flood-opacity=".42"/></filter>` : '') +
    `</defs>`;
  const base =
    `<ellipse cx="51" cy="${sticker ? 104 : 101}" rx="38" ry="3.4" fill="#1E0630" opacity=".22"/>` +
    (sticker
      ? `<g filter="url(#${uid}s)" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"><path d="${P}"/><path d="${P}" transform="translate(1.8 6.6)"/></g>`
      : '') +
    DEPTH.map((d, i) => `<path d="${P}" fill="${i < 2 ? side2 : side}" transform="translate(${(d * 0.27).toFixed(2)} ${d})"/>`).join('') +
    `<path d="${P}" fill="${hex}"/>` +
    `<path d="${P}" fill="url(#${uid}g)"/>` +
    `<path d="${P}" fill="#000" opacity=".16" filter="url(#${uid}w)"/>` +
    (neutral
      ? `<path d="${P}" fill="none" stroke="${shade(hex, 0.55)}" stroke-width="1.3" opacity=".9"/>`
      : `<path d="${P}" fill="none" stroke="${side}" stroke-width=".9" opacity=".7"/>`) +
    `<path d="M35.6 24.4 C34 19 34.8 13 38.8 8.8 C41 6.6 43.8 5.4 46.6 5.2" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="${dark ? 0.22 : 0.35}"/>` +
    `<path d="M9.4 43 C15.4 39.2 23.4 34.8 30.6 30.6" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="${dark ? 0.18 : 0.28}"/>` +
    `<path d="M66 27.2 C72 26.8 80 22.6 87 20.6" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="${dark ? 0.16 : 0.24}"/>`;
  // Cara 25 % más grande (con los lentes, que van sobre los ojos); banda y corona a su tamaño.
  const glasses = opts.id === 'azul' || opts.id === 'gris';
  const hw = persona ? headwear(opts.id!) : '';
  const face =
    `<g transform="rotate(-14.6 ${CX} ${EY})">` +
    `<g transform="translate(${CX} ${EY + 2}) scale(${FACE_SCALE}) translate(${-CX} ${-(EY + 2)})">${faceSvg(expr, ink)}${glasses ? hw : ''}</g>` +
    `${glasses ? '' : hw}</g>`;
  const a = persona && PROP_ANCHOR[opts.id!];
  const extra = persona ? (a ? `<g transform="translate(${a[0]} ${a[1]}) scale(${PROP_SCALE}) translate(${-a[0]} ${-a[1]})">${props(opts.id!)}</g>` : props(opts.id!)) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MASCOT_VIEWBOX}">${defs}${base}${face}${extra}</svg>`;
}
