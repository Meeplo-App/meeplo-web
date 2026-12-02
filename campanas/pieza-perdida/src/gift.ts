// Enlace de regalo: empaqueta el contexto del regalo (color, de, para, dedicatoria)
// en el hash de una URL. Todo vive en el enlace que las dos personas se comparten
// directamente — NUNCA se envía al servidor (respeta la privacidad del SPEC §8).
import type { GiftPayload } from './types';

function b64urlEncode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str: string): string {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeGift(p: GiftPayload): string {
  // Claves cortas para un enlace compacto.
  const compact = { c: p.color, de: p.de, pa: p.para, d: p.dedic };
  return b64urlEncode(JSON.stringify(compact));
}

export function decodeGift(enc: string): GiftPayload | null {
  try {
    const o = JSON.parse(b64urlDecode(enc)) as Record<string, unknown>;
    return {
      color: String(o.c || ''),
      de: String(o.de || '').slice(0, 24),
      para: String(o.pa || '').slice(0, 24),
      dedic: String(o.d || '').slice(0, 140),
    };
  } catch {
    return null;
  }
}

export function readGiftFromUrl(): GiftPayload | null {
  try {
    const m = (window.location.hash || '').match(/[#&]g=([^&]+)/);
    if (m) return decodeGift(m[1]);
    const g = new URLSearchParams(window.location.search).get('g');
    if (g) return decodeGift(g);
  } catch {
    /* */
  }
  return null;
}

export function buildGiftUrl(p: GiftPayload): string {
  const base = window.location.origin + window.location.pathname;
  return base + '#g=' + encodeGift(p);
}
