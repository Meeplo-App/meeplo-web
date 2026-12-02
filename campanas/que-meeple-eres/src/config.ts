// =========================================================
// CONFIGURACIÓN — todo lo que cambia entre prototipo y producción.
// Los valores vacíos son «pendientes por confirmar» (ver README): se dejan como
// placeholder, nunca se inventan. Con apiBase vacío la experiencia corre en
// modo demo (estadísticas demostrativas, eventos solo locales, sin red).
// =========================================================
export const CONFIG = {
  campaign: 'que-meeple-eres',
  defaultSource: 'directo',
  // Dirección pública del quiz: va en la historia y en el enlace para retar a tus amigos.
  quizUrl: 'https://meeplo.com.mx/meeple/',
  igHandle: '@meeplo.app', // Instagram oficial
  igUrl: 'https://instagram.com/meeplo.app',
  siteUrl: 'https://meeplo.com.mx', // Sitio web (también fallback de los CTA mientras no haya Universal Links)
  appStoreUrl: 'https://apps.apple.com/mx/app/meeplo/id6824672527',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.meeplo.meeploapp',
  showPlay: true,
  findUrl: '', // Universal link de búsqueda (si vacío → cae a siteUrl)
  sellUrl: '', // Universal link para publicar un juego (si vacío → cae a siteUrl)
  apiBase: '', // Worker de Cloudflare (eventos). Vacío = sin red: los eventos solo quedan en el teléfono
  storageKey: 'meeplo-que-meeple-v1',
  // Qué meeple se dibuja: 'marca' = la mascota del ícono de la app con cara y accesorio por resultado
  // (src/mascota.ts); 'pieza' = los meeples de madera originales de la expo (components/Meeple.tsx).
  mascota: 'marca' as 'marca' | 'pieza',
} as const;
