export type Mood = 'happy' | 'joy' | 'wow' | 'sleepy';
export type Screen = 'intro' | 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'revelando' | 'resultado' | 'compartir' | 'meeplo';
export type ImageKind = 'story';

export interface ColorDef {
  id: string;
  label: string;
  plural: string;
  hex: string;
  ink: string;
  nick: string;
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
  answers: (number | null)[];
  color: string | null; // el meeple que te tocó (null hasta la revelación)
  spin: string | null; // color que se ve mientras «te pinta»
  challenger: string | null; // ?r=: el meeple de quien te compartió el enlace
  pid: string | null;
  sound: boolean;
  toast: string;
  events: AnalyticsEvent[];
  storyUrl: string;
  preview: Preview | null;
  bounce: number;
  source: string;
}
