import { useId } from 'preact/hooks';
import { PIECE_PATH } from '../data';
import { CONFIG } from '../config';
import { mascotSvg } from '../mascota';
import type { Mood } from '../types';

function shade(hex: string, f: number): string {
  const h = String(hex || '#D93A2B').replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * (1 - f)))));
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
}

interface MeepleProps {
  fill?: string;
  ink?: string;
  mood?: Mood;
  face?: boolean;
  blink?: boolean; // parpadeo suave (solo donde se carga la animación mpBlink)
  id?: string; // color del resultado: con la mascota de marca le pone su cara y su accesorio
}

// Mascota de la experiencia = la pieza física (meeple clásico de madera).
// IDs de <defs> únicos por instancia (useId): si se repiten y la primera instancia
// está en un nodo display:none, Chrome deja de pintar el resto (SPEC §5).
export function Meeple({ fill = '#D93A2B', ink = '#3A0F45', mood = 'happy', face = true, blink = false, id }: MeepleProps) {
  const uid = useId().replace(/[:]/g, '');
  if (CONFIG.mascota === 'marca') {
    return (
      <div
        class="mascota"
        style={{ display: 'block', width: '100%', aspectRatio: '1 / 1' }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: mascotSvg({ hex: fill, ink, id, expression: face ? mood : 'happy', uid: 'k' + uid }) }}
      />
    );
  }
  const dark = fill.toUpperCase() === '#2B2730';
  const side = dark ? '#141117' : shade(fill, 0.26);
  const side2 = dark ? '#0C0A0E' : shade(fill, 0.4);
  const shadeId = uid + 's';
  const grainId = uid + 'g';
  const faceOp = face === false ? 0 : 1;
  const op = {
    happy: mood === 'happy' ? 1 : 0,
    joy: mood === 'joy' ? 1 : 0,
    wow: mood === 'wow' ? 1 : 0,
    sleepy: mood === 'sleepy' ? 1 : 0,
  };
  const layers: { fill: string; transform?: string; style?: Record<string, string> }[] = [
    { fill: side2, transform: 'translate(1.8 6.6)' },
    { fill: side2, transform: 'translate(1.5 5.5)' },
    { fill: side, transform: 'translate(1.2 4.4)' },
    { fill: side, transform: 'translate(0.9 3.3)' },
    { fill: side, transform: 'translate(0.6 2.2)' },
    { fill: side, transform: 'translate(0.3 1.1)' },
  ];
  return (
    <div style={{ display: 'block', width: '100%', aspectRatio: '1 / 1' }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <linearGradient id={shadeId} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.22" />
            <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0" />
            <stop offset="1" stop-color="#000000" stop-opacity="0.12" />
          </linearGradient>
          <filter id={grainId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="7" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.3 0 0 0 -0.5" result="d" />
            <feComposite in="d" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        <ellipse cx="51" cy="96" rx="34" ry="3.2" fill="#1E0630" opacity="0.25" />
        {layers.map((l, i) => (
          <path key={i} d={PIECE_PATH} fill={l.fill} transform={l.transform} />
        ))}
        <path d={PIECE_PATH} fill={fill} style={{ transition: 'fill .45s ease' }} />
        <path d={PIECE_PATH} fill={`url(#${shadeId})`} />
        <path d={PIECE_PATH} fill="#000000" opacity="0.16" filter={`url(#${grainId})`} />
        <path d={PIECE_PATH} fill="none" stroke={side} stroke-width="0.9" opacity="0.7" />
        <path d="M38.5 32.6 C35.2 29.6 34.6 26 34.8 22.6 C35.4 15.4 41.4 9 50 8.8" fill="none" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" opacity="0.35" />
        <path d="M14 41 C21 37.3 30 35 37 34.2" fill="none" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" opacity="0.28" />
        <g opacity={faceOp}>
          <circle cx="43" cy="27" r="2" fill="#F27BB3" opacity="0.3" />
          <circle cx="57" cy="27" r="2" fill="#F27BB3" opacity="0.3" />
          <g opacity={op.happy}>
            <circle cx="45.6" cy="22.4" r="1.8" fill={ink} />
            <circle cx="54.4" cy="22.4" r="1.8" fill={ink} />
            <path d="M46.4 26.6 Q50 30 53.6 26.6" fill="none" stroke={ink} stroke-width="1.6" stroke-linecap="round" />
          </g>
          <g opacity={op.joy}>
            <path d="M43.8 23 Q45.6 20.6 47.4 23" fill="none" stroke={ink} stroke-width="1.6" stroke-linecap="round" />
            <path d="M52.6 23 Q54.4 20.6 56.2 23" fill="none" stroke={ink} stroke-width="1.6" stroke-linecap="round" />
            <path d="M46 26 Q50 32 54 26 Z" fill={ink} stroke={ink} stroke-width="0.8" stroke-linejoin="round" />
          </g>
          <g opacity={op.wow}>
            <circle cx="45.6" cy="22.2" r="2.1" fill={ink} />
            <circle cx="54.4" cy="22.2" r="2.1" fill={ink} />
            <circle cx="46.3" cy="21.4" r="0.7" fill="#FFFFFF" />
            <circle cx="55.1" cy="21.4" r="0.7" fill="#FFFFFF" />
            <ellipse cx="50" cy="28" rx="1.6" ry="2" fill={ink} />
          </g>
          <g opacity={op.sleepy}>
            <path d="M43.8 21.8 Q45.6 23.8 47.4 21.8" fill="none" stroke={ink} stroke-width="1.6" stroke-linecap="round" />
            <path d="M52.6 21.8 Q54.4 23.8 56.2 21.8" fill="none" stroke={ink} stroke-width="1.6" stroke-linecap="round" />
            <path d="M48.2 27.4 Q50 28.6 51.8 27.4" fill="none" stroke={ink} stroke-width="1.5" stroke-linecap="round" />
          </g>
          {blink && (
            <g>
              <rect class="mp-lid" x="42.8" y="19.6" width="5.6" height="5" rx="2.2" fill={fill} />
              <rect class="mp-lid" x="51.6" y="19.6" width="5.6" height="5" rx="2.2" fill={fill} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
