// «Descubre qué meeple eres»: seis preguntas, cuatro respuestas cada una, catorce resultados
// (los mismos colores de las piezas). La sexta es la de «ya tengo tu color, solo quiero confirmar algo».
// Los puntos de cada respuesta dicen con qué colores encaja; te toca el color con más puntos más su
// ajuste en BIAS. BIAS lo calcula `node scripts/tabla.mjs` para que las 4096 combinaciones se repartan
// parejo entre los 14 colores. Si cambias preguntas o puntos, corre `node scripts/tabla.mjs --imprime`
// y pega el BIAS nuevo abajo.

export interface QuizOption {
  text: string;
  emoji: string;
  points: Record<string, number>;
}

export interface QuizQuestion {
  q: string;
  lead?: string; // texto antes de la pregunta (la última: «ya tengo tu color…»)
  options: QuizOption[];
}

export interface QuizResult {
  title: string; // «El tryhard»
  lines: string[]; // tres frases
}

export const QUESTIONS: QuizQuestion[] = [
  {
    q: '¿Qué haces cuando pierdes?',
    options: [
      { emoji: '🔁', text: 'Pido la revancha de inmediato', points: { rojo: 3, naranja: 3, azul: 1, fucsia: 1 } },
      { emoji: '😄', text: 'Me río y ya', points: { rosa: 3, celeste: 3, mantequilla: 1, amarillo: 1 } },
      { emoji: '😤', text: 'Me enojo… pero poquito', points: { verde: 3, fucsia: 2, negro: 2, gris: 1, rojo: 1 } },
      { emoji: '🎲', text: 'Le echo la culpa a los dados', points: { amarillo: 3, verde: 2, blanco: 2, morado: 1 } },
    ],
  },
  {
    q: '¿Cómo eres con las reglas?',
    options: [
      { emoji: '📖', text: 'Me las sé de memoria', points: { gris: 4, azul: 3, cafe: 2, rojo: 1 } },
      { emoji: '🤷', text: 'Ni las leo, aprendo jugando', points: { amarillo: 2, naranja: 2, fucsia: 2, celeste: 1, mantequilla: 1 } },
      { emoji: '😏', text: 'Las cambio si me conviene', points: { morado: 3, negro: 3, verde: 1 } },
      { emoji: '🙋', text: 'Pregunto cada turno qué hago', points: { blanco: 3, celeste: 2, rosa: 2 } },
    ],
  },
  {
    q: '¿Qué no puede faltar en tu noche de juegos?',
    options: [
      { emoji: '🏆', text: 'Ganar, obvio', points: { rojo: 3, negro: 2, azul: 2, verde: 1 } },
      { emoji: '🍿', text: 'Las botanas', points: { mantequilla: 4, celeste: 1, blanco: 1, rosa: 1 } },
      { emoji: '🎉', text: 'El relajo y las risas', points: { fucsia: 3, rosa: 2, naranja: 1, amarillo: 1, morado: 1 } },
      { emoji: '📦', text: 'Un juego nuevo', points: { cafe: 4, gris: 2, naranja: 1, morado: 1 } },
    ],
  },
  {
    q: '¿Cómo es tu turno?',
    options: [
      { emoji: '⏳', text: 'Me tardo… estoy pensando', points: { azul: 4, gris: 1, cafe: 1 } },
      { emoji: '⚡', text: 'Rapidísimo, ya quiero que me toque otra vez', points: { naranja: 3, amarillo: 2, rojo: 1 } },
      { emoji: '📱', text: '¿Ya me toca? Estaba en el cel', points: { celeste: 4, blanco: 1, mantequilla: 1 } },
      { emoji: '📣', text: 'Lo narro como partido de futbol', points: { fucsia: 4, rojo: 1, verde: 1 } },
    ],
  },
  {
    q: '¿Qué haces si alguien va ganando?',
    options: [
      { emoji: '🤝', text: 'Hago alianza con él… y luego lo traiciono', points: { negro: 4, morado: 1 } },
      { emoji: '🎯', text: 'Organizo a todos para detenerlo', points: { rojo: 2, azul: 2, gris: 1, morado: 1 } },
      { emoji: '😇', text: 'Lo dejo ganar, se lo merece', points: { rosa: 4, mantequilla: 1, blanco: 1, celeste: 1 } },
      { emoji: '🍀', text: 'Confío en que la suerte me salve', points: { amarillo: 4, verde: 1, naranja: 1 } },
    ],
  },
  {
    lead: 'Ya tengo tu color… solo quiero confirmar algo.',
    q: '¿Qué dicen tus amigos de ti?',
    options: [
      { emoji: '😤', text: '«Siempre quieres ganar… y si no, te enojas»', points: { rojo: 3, verde: 3 } },
      { emoji: '😈', text: '«No hay que creerte nada»', points: { negro: 3, morado: 3, amarillo: 1 } },
      { emoji: '🧠', text: '«Te sabes todo y tienes todos los juegos»', points: { cafe: 3, gris: 2, azul: 2 } },
      { emoji: '🥳', text: '«Contigo nunca hay aburrimiento»', points: { fucsia: 2, naranja: 2, mantequilla: 2, rosa: 1, celeste: 1, blanco: 1 } },
    ],
  },
];

// Orden de los colores (también desempata en tabla.mjs).
export const RESULT_ORDER = ['rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado', 'rosa', 'blanco', 'gris', 'negro', 'cafe', 'celeste', 'fucsia', 'mantequilla'];

export const RESULTS: Record<string, QuizResult> = {
  rojo: {
    title: 'El tryhard',
    lines: [
      'Hasta el juego más amistoso lo juegas como final del Mundial.',
      'Llevas la cuenta de quién ha ganado más desde 2019.',
      '«Una más» significa «hasta que yo gane».',
    ],
  },
  naranja: {
    title: 'El que no para',
    lines: [
      'Terminas una partida y ya estás acomodando la siguiente.',
      'Eres quien dice «¿otra?» a las 2 a. m.',
      'Tu juego favorito es el que sigue.',
    ],
  },
  amarillo: {
    title: 'El suertudo',
    lines: ['No lees las reglas, tiras los dados y ganas.', 'Todos te odian un poquito cada vez que sacas seis.', '«No sé qué hice, pero gané».'],
  },
  verde: {
    title: 'El ofendido',
    lines: [
      'Cuando te ponen un +4 en el UNO, te sales del juego.',
      'Dices «es solo un juego» justo antes de irte enojado.',
      'Tu frase favorita: «ya no juego».',
    ],
  },
  azul: {
    title: 'El estratega',
    lines: [
      'Tus turnos duran tanto que a los demás les da tiempo de pedir pizza.',
      'Calculas 15 jugadas a futuro… y te gana el que no leyó las reglas.',
      '«Espérate, estoy pensando» es tu frase más dicha del año.',
    ],
  },
  morado: {
    title: 'El de las reglas de la casa',
    lines: ['«En mi casa así se juega».', 'Te sabes las reglas… tus reglas.', 'Cada partida contigo es una expansión no oficial.'],
  },
  rosa: {
    title: 'El que deja ganar',
    lines: [
      'Le das ventaja al nuevo y luego pierdes tú.',
      'Te importa más que todos la pasen bien que ganar.',
      'Pides perdón cada vez que robas una carta.',
    ],
  },
  blanco: {
    title: 'El que nunca leyó las reglas',
    lines: ['«¿Y ahora qué hago?», cada turno.', 'Llevas 5 partidas y sigues preguntando cómo se gana.', 'Aun así, a veces ganas y nadie sabe cómo.'],
  },
  gris: {
    title: 'El abogado de las reglas',
    lines: [
      'Pausas la partida para buscar la regla en el manual… y luego en Reddit.',
      '«Técnicamente, eso no se puede», dicho con el manual abierto en la página 14.',
      'Nadie quiere jugar contigo hasta que hay una discusión: ahí sí te llaman.',
    ],
  },
  negro: {
    title: 'El traidor',
    lines: [
      '«Confía en mí» es lo último que escuchan antes de perder.',
      'En los juegos de roles ocultos te votan primero, «por si acaso».',
      'Tus amigos siguen sin perdonarte aquella partida de Catan.',
    ],
  },
  cafe: {
    title: 'El coleccionista',
    lines: ['Tu librero tiene más juegos que libros.', 'Nadie toca tus cartas sin protectores.', 'Guardas cada pieza en su bolsita, por color.'],
  },
  celeste: {
    title: 'El distraído',
    lines: [
      'Preguntas «¿a quién le toca?» cuando te toca a ti.',
      'Te explicaron las reglas tres veces y las tres estabas viendo TikToks.',
      'Dejas tus cartas boca arriba en la mesa y todavía te sorprende perder.',
    ],
  },
  fucsia: {
    title: 'El escandaloso',
    lines: [
      'Celebras un 4 en los dados como gol en el minuto 90.',
      'Tu «¡NOOO!» ya lo conocen los vecinos… y sus perros.',
      'Te han pedido que le bajes en un juego de cartas. De cartas.',
    ],
  },
  mantequilla: {
    title: 'El de las botanas',
    lines: [
      'Llegas con botana para todos (y eso cuenta como estrategia).',
      'Tus cartas siempre tienen una manchita de Cheetos.',
      'Nadie te gana organizando la reunión.',
    ],
  },
};

// Ajuste por color para que todos salgan parecido (las respuestas siguen mandando). Lo calcula tabla.mjs.
export const BIAS: Record<string, number> = {
  rojo: -1.65,
  naranja: -0.25,
  amarillo: -0.85,
  verde: -0.57,
  azul: -1.18,
  morado: 0.3,
  rosa: -0.25,
  blanco: 2.05,
  gris: 0.87,
  negro: -1.83,
  cafe: 0.6,
  celeste: -0.15,
  fucsia: -1.1,
  mantequilla: 0.64,
};

// Peso de cada pregunta. La última («solo quiero confirmar algo») pesa más; las demás llevan pesos
// apenas distintos para que casi no haya empates exactos y el ajuste pueda repartir parejo.
export const WEIGHTS = [1, 1.03, 1.06, 1.09, 1.12, 1.5];

// Puntos de un color con unas respuestas (índices 0–3), sin el ajuste.
export function scoreFor(answers: number[], color: string): number {
  return answers.reduce((sum, ai, qi) => sum + (WEIGHTS[qi] || 1) * ((QUESTIONS[qi] && QUESTIONS[qi].options[ai] && QUESTIONS[qi].options[ai].points[color]) || 0), 0);
}

// El meeple que te toca: el de más puntos más su ajuste; si empatan, el primero de RESULT_ORDER.
export function resultFor(answers: number[]): string {
  let best = RESULT_ORDER[0];
  let top = -Infinity;
  for (const color of RESULT_ORDER) {
    const v = scoreFor(answers, color) + (BIAS[color] || 0);
    if (v > top + 1e-9) {
      top = v;
      best = color;
    }
  }
  return best;
}
