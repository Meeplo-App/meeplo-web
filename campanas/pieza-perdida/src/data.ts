import type { ColorDef, GenreDef, Listing, Screen } from './types';

// Path del meeple «de marca» (el que saluda: logo/ícono y siluetas decorativas).
export const MEEPLE_PATH =
  'M45 8 C52.5 8 58 13.5 58 20.5 C58 24.5 56.5 27.5 54.5 29.5 C61 28.5 68 24.5 75 20 C80 16.8 86.5 18 88 23 C89.4 27.8 86 31.5 81.5 34 C74 38.5 67 42 62 45 C64 56 68 70 72.5 79 C75.5 85 74 92 67 92 C62 92 59.5 89.5 57 85 L49.5 72 C47.5 68.6 44 68.6 42 72 L35 85 C32.5 89.5 29.5 91.5 25 91 C18.5 90.5 16.5 85 19.5 79.5 C24.5 70.5 28.5 59 30 49 C24 51.5 18 54 13.5 55 C8 56 5 51.5 7.5 47.5 C10 43.5 18 40 25 37 C29 35.3 33 33.5 36.5 31.5 C33.5 29 32 25 32 20.5 C32 13.5 37.5 8 45 8 Z';

// Path del meeple clásico (la pieza física encontrada: la mascota de la experiencia).
export const PIECE_PATH =
  'M50 8 C59 8 66 15 66 23.5 C66 27.5 64.6 30.8 62.3 33.4 C70 34.2 80 36.4 87 40.2 C93.5 43.8 93 52.5 86.5 54.8 C81 56.6 74 56.4 68.4 56 C70.2 64.5 74.4 72.5 80 79.5 C84.8 85.6 82 92.5 74.6 92.5 L60.5 92.5 C56.8 92.5 55 90.6 53.8 87.6 L51.8 77.5 C51.2 74.6 48.8 74.6 48.2 77.5 L46.2 87.6 C45 90.6 43.2 92.5 39.5 92.5 L25.4 92.5 C18 92.5 15.2 85.6 20 79.5 C25.6 72.5 29.8 64.5 31.6 56 C26 56.4 19 56.6 13.5 54.8 C7 52.5 6.5 43.8 13 40.2 C20 36.4 30 34.2 37.7 33.4 C35.4 30.8 34 27.5 34 23.5 C34 15 41 8 50 8 Z';

export const COLORS: ColorDef[] = [
  { id: 'rojo', label: 'Rojo', plural: 'Rojos', hex: '#E5392C', ink: '#3A0F45', nick: 'Rojito' },
  { id: 'naranja', label: 'Naranja', plural: 'Naranjas', hex: '#F5892A', ink: '#3A0F45', nick: 'Mandarino' },
  { id: 'amarillo', label: 'Amarillo', plural: 'Amarillos', hex: '#FFC62E', ink: '#3A0F45', nick: 'Solecito' },
  { id: 'verde', label: 'Verde', plural: 'Verdes', hex: '#3AAE5E', ink: '#3A0F45', nick: 'Verdi' },
  { id: 'azul', label: 'Azul', plural: 'Azules', hex: '#2F6FE0', ink: '#FFF3E3', nick: 'Azulito' },
  { id: 'morado', label: 'Morado', plural: 'Morados', hex: '#8A4BD6', ink: '#FFF3E3', nick: 'Morita' },
  { id: 'rosa', label: 'Rosa', plural: 'Rosas', hex: '#F27BB3', ink: '#3A0F45', nick: 'Rosita' },
  { id: 'blanco', label: 'Blanco', plural: 'Blancos', hex: '#F8F4EC', ink: '#3A0F45', nick: 'Copito' },
  { id: 'gris', label: 'Gris', plural: 'Grises', hex: '#A3A0A8', ink: '#3A0F45', nick: 'Grisú' },
  { id: 'negro', label: 'Negro', plural: 'Negros', hex: '#2B2730', ink: '#FFF3E3', nick: 'Sombra' },
  // Hex aproximados de las piezas reales (pendiente afinarlos con las piezas físicas, SPEC §11).
  { id: 'cafe', label: 'Café', plural: 'Cafés', hex: '#8C5A2E', ink: '#FFF3E3', nick: 'Cafecito' },
  { id: 'celeste', label: 'Celeste', plural: 'Celestes', hex: '#4FB0E5', ink: '#3A0F45', nick: 'Cielito' },
  { id: 'fucsia', label: 'Fucsia', plural: 'Fucsias', hex: '#E0218A', ink: '#FFF3E3', nick: 'Fucsi' },
  // «Mantequilla»: el amarillo pálido/beige. La tienda lo llama «brown»; se nombra
  // Mantequilla para no confundirlo con el Café.
  { id: 'mantequilla', label: 'Mantequilla', plural: 'Mantequillas', hex: '#E6C374', ink: '#3A0F45', nick: 'Mantequita' },
];

// Color de marca antes de elegir (dorado).
export const DEFAULT_COLOR: ColorDef = { id: '', label: 'Dorado', plural: '', hex: '#F2C46D', ink: '#3A0F45', nick: '' };

export const GENRES: GenreDef[] = [
  { id: 'estrategia', label: 'Estrategia', sub: 'Planear cada jugada', memory: 'un juego de estrategia', spec: 'Estratega', chip: 'Estrategia' },
  { id: 'fiesta', label: 'Fiesta', sub: 'Risas y mucho ruido', memory: 'un juego de fiesta', spec: 'Fiestero', chip: 'Fiesta' },
  { id: 'cooperativo', label: 'Cooperativo', sub: 'Todos contra el juego', memory: 'un juego cooperativo', spec: 'Buen equipo', chip: 'Cooperativos' },
  { id: 'familiar', label: 'Familiar', sub: 'Para todas las edades', memory: 'un juego familiar', spec: 'Familiar', chip: 'Familiares' },
];

// Datos DEMOSTRATIVOS: se reemplazan por GET {apiBase}/api/stats.
export const DEMO = {
  colors: { rojo: 28, azul: 19, amarillo: 15, verde: 14, fucsia: 13, morado: 12, celeste: 11, naranja: 10, rosa: 9, blanco: 8, mantequilla: 7, negro: 7, cafe: 5, gris: 6 } as Record<string, number>,
  adopt: 81,
  gift: 47,
};

// Publicaciones de EJEMPLO para la maqueta de la app (no son datos reales).
export const LISTINGS: Record<string, Listing[]> = {
  estrategia: [
    { t: 'Catan', p: '$650', cond: 'Como nuevo', km: '2.1 km', zone: 'Coyoacán', bg: '#C8432F', ac: '#F2C46D' },
    { t: 'Carcassonne', p: '$480', cond: 'Buen estado', km: '1.3 km', zone: 'Mítikah', bg: '#3A7D44', ac: '#FFF3E3' },
    { t: 'Terraforming Mars', p: '$1,100', cond: 'Como nuevo', km: '3.6 km', zone: 'Parque Hundido', bg: '#B5522B', ac: '#FFF3E3' },
    { t: 'Splendor', p: '$450', cond: 'Como nuevo', km: '2.4 km', zone: 'Del Valle', bg: '#2B3A67', ac: '#F2C46D' },
  ],
  fiesta: [
    { t: 'Exploding Kittens', p: '$250', cond: 'Como nuevo', km: '1.3 km', zone: 'Mítikah', bg: '#8E1F1F', ac: '#F2C46D' },
    { t: 'Dixit', p: '$550', cond: 'Buen estado', km: '2.2 km', zone: 'Coyoacán', bg: '#2F6FE0', ac: '#F2C46D' },
    { t: 'Código Secreto', p: '$320', cond: 'Como nuevo', km: '3.1 km', zone: 'Del Valle', bg: '#2B2730', ac: '#E5392C' },
    { t: 'King of Tokyo', p: '$550', cond: 'Como nuevo', km: '1.5 km', zone: 'Coyoacán', bg: '#6A3FA0', ac: '#3AAE5E' },
  ],
  cooperativo: [
    { t: 'Pandemic', p: '$700', cond: 'Como nuevo', km: '2.0 km', zone: 'Coyoacán', bg: '#2F6FE0', ac: '#FFF3E3' },
    { t: 'La Tripulación', p: '$280', cond: 'Buen estado', km: '1.3 km', zone: 'Mítikah', bg: '#2B2730', ac: '#F2C46D' },
    { t: 'Hanabi', p: '$220', cond: 'Como nuevo', km: '3.6 km', zone: 'Parque Hundido', bg: '#C8432F', ac: '#FFF3E3' },
    { t: 'La Isla Prohibida', p: '$400', cond: 'Buen estado', km: '2.7 km', zone: 'Narvarte', bg: '#1F7A72', ac: '#F2C46D' },
  ],
  familiar: [
    { t: 'Azul', p: '$600', cond: 'Como nuevo', km: '1.3 km', zone: 'Mítikah', bg: '#2F6FE0', ac: '#F2C46D' },
    { t: '¡Aventureros al Tren!', p: '$850', cond: 'Buen estado', km: '2.4 km', zone: 'Del Valle', bg: '#B5522B', ac: '#FFF3E3' },
    { t: 'Kingdomino', p: '$380', cond: 'Como nuevo', km: '1.5 km', zone: 'Coyoacán', bg: '#3A7D44', ac: '#F2C46D' },
    { t: 'Funfair', p: '$790', cond: 'Como nuevo', km: '3.6 km', zone: 'Parque Hundido', bg: '#D9822B', ac: '#FFF3E3' },
  ],
  mix: [
    { t: 'Exploding Kittens', p: '$250', cond: 'Como nuevo', km: '1.3 km', zone: 'Mítikah', bg: '#8E1F1F', ac: '#F2C46D' },
    { t: 'Funfair', p: '$790', cond: 'Como nuevo', km: '3.6 km', zone: 'Parque Hundido', bg: '#D9822B', ac: '#FFF3E3' },
    { t: 'King of Tokyo', p: '$550', cond: 'Como nuevo', km: '1.5 km', zone: 'Coyoacán', bg: '#6A3FA0', ac: '#3AAE5E' },
    { t: 'La orden insólita', p: '$550', cond: 'Como nuevo', km: '1.3 km', zone: 'Mítikah', bg: '#2B3A8F', ac: '#F2C46D' },
  ],
};

export const NAME_POOL = ['Capitán Meeple', 'Don Dados', 'Peoncito', 'Sir Tablero', 'Lady Loseta', 'Cubito', 'Turno', 'Ficha', 'Comodín', 'Dadito', 'Barón Botín'];

export const SCREENS: Screen[] = ['intro', 'recibido', 'color', 'comunidad', 'decision', 'nombre', 'certificado', 'regalo', 'tarjeta', 'compartir', 'meeplo'];

export const STEP_OF: Record<string, number> = { intro: 0, recibido: 0, color: 1, memoria: 1, comunidad: 2, decision: 3, nombre: 4, regalo: 4, certificado: 5, tarjeta: 5, compartir: 5, meeplo: 6 };

// Progreso del flujo de recepción (quien abre un regalo): recibido → nombre → certificado → meeplo.
// Escala propia de 4 pasos (ver GIFT_DOTS) para que el final se vea completo.
export const GIFT_STEP_OF: Record<string, number> = { recibido: 1, nombre: 2, certificado: 3, compartir: 3, meeplo: 4 };
export const GIFT_DOTS = 4;
export const DOTS = 6;

export const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 7) % 100,
  delay: (i * 83) % 700,
  color: ['#FFC62E', '#FFF3E3', '#F27BB3', '#3AAE5E', '#2F6FE0', '#F5892A'][i % 6],
}));

export const PERSIST: (keyof import('./types').State)[] = ['screen', 'hist', 'color', 'genre', 'genreSkipped', 'choice', 'name', 'nameDraft', 'named', 'de', 'para', 'dedic', 'giftFrom', 'pid', 'registered', 'adoptedAt', 'doneAdopt', 'doneGift', 'events'];
