export type Mood = 'happy' | 'joy' | 'wow' | 'sleepy';
export type Choice = 'adopt' | 'gift';
export type Screen =
  | 'intro'
  | 'recibido'
  | 'color'
  | 'comunidad'
  | 'decision'
  | 'nombre'
  | 'certificado'
  | 'regalo'
  | 'tarjeta'
  | 'compartir'
  | 'meeplo';

// Contexto de un regalo recibido (viaja en el enlace, nunca en el servidor).
export interface GiftPayload {
  color: string;
  de: string;
  para: string;
  dedic: string;
}
export type ImageKind = 'cert' | 'gift' | 'story';

export interface ColorDef {
  id: string;
  label: string;
  plural: string;
  hex: string;
  ink: string;
  nick: string;
}

export interface GenreDef {
  id: string;
  label: string;
  sub: string;
  memory: string;
  spec: string;
  chip: string;
}

export interface Listing {
  t: string;
  p: string;
  cond: string;
  km: string;
  zone: string;
  bg: string;
  ac: string;
}

export interface AnalyticsEvent {
  name: string;
  at: string;
  campaign: string;
  source: string;
  [key: string]: unknown;
}

export interface Preview {
  url: string;
  alt: string;
}

export interface State {
  screen: Screen;
  hist: Screen[];
  color: string | null;
  genre: string | null;
  genreSkipped: boolean;
  choice: Choice | null;
  name: string;
  nameDraft: string;
  nameErr: string;
  named: boolean;
  de: string;
  para: string;
  dedic: string;
  giftFrom: GiftPayload | null;
  pid: string | null;
  registered: boolean;
  adoptedAt: string | null;
  doneAdopt: boolean;
  doneGift: boolean;
  countShown: number;
  sound: boolean;
  toast: string;
  events: AnalyticsEvent[];
  showEvents: boolean;
  certUrl: string;
  storyUrl: string;
  giftUrl: string;
  preview: Preview | null;
  suggest: string[];
  bounce: number;
  source: string;
}
