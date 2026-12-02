// Contenido del «Manual de tu meeplo». Tono tierno con guiño a las Pet Rocks; cada perfil
// sigue al resultado del quiz (src/quiz.ts): mismo título y mismo carácter, sin repetir sus frases.

export interface Personality {
  trait: string; // titular de carácter
  desc: string; // descripción (2 frases)
  likes: string; // le gusta
  dislikes: string; // no tan fan de
  power: string; // su superpoder
  care: string; // cómo consentirlo
  phrase: string; // frase típica (burbuja)
}

export const PERSONALITIES: Record<string, Personality> = {
  rojo: {
    trait: 'El tryhard.',
    desc: 'Juega cada partida como si hubiera trofeo de por medio. Tierno, sí, pero no le pidas que te deje ganar.',
    likes: 'Las revanchas y llevar el marcador.',
    dislikes: 'Que le digan «es solo un juego».',
    power: 'Convierte cualquier juego en una final.',
    care: 'Dile «bien jugado» (aunque haya perdido) y se le pasa.',
    phrase: '¡Otra! Esta sí la gano.',
  },
  naranja: {
    trait: 'El que no para.',
    desc: 'Pura cuerda con patitas de madera. Termina una partida y ya está repartiendo la siguiente.',
    likes: 'Los juegos rápidos y la palabra «otra».',
    dislikes: 'Que alguien diga «ya me voy».',
    power: 'Nunca se le acaba la pila.',
    care: 'Tenle siempre otro juego listo en la mesa.',
    phrase: '¿Otra? ¡Va, la última!',
  },
  amarillo: {
    trait: 'El suertudo.',
    desc: 'No sabe muy bien cómo juega, pero los dados lo quieren. Gana y pone cara de «yo tampoco entiendo».',
    likes: 'Tirar los dados y los seises.',
    dislikes: 'Los juegos sin suerte.',
    power: 'Sacar justo lo que necesita.',
    care: 'Déjalo tirar los dados por ti; igual y te toca algo.',
    phrase: 'No sé qué hice, pero gané.',
  },
  verde: {
    trait: 'El ofendido.',
    desc: 'Juega muy tranquilo… hasta que le ponen un +4. Luego se le pasa, pero con su tiempo.',
    likes: 'Ganar sin que nadie le haga maldades.',
    dislikes: 'Los +4, los robos y que le bloqueen el camino.',
    power: 'Hacer el berrinche más digno de la mesa.',
    care: 'Después de un +4, dale un abrazo y una botana.',
    phrase: 'Ya no juego. (Sí juega.)',
  },
  azul: {
    trait: 'El estratega.',
    desc: 'Piensa tres turnos adelante y diez minutos por turno. Cuando por fin mueve, ya tiene un plan para todo.',
    likes: 'Los juegos largos y planear en silencio.',
    dislikes: 'Que lo apuren con «ya, tira».',
    power: 'Ve la jugada antes de que pase.',
    care: 'Dale su tiempo y un snack para pensar.',
    phrase: 'Espérate, estoy pensando…',
  },
  morado: {
    trait: 'El de las reglas de la casa.',
    desc: 'Se sabe las reglas, pero le gustan más las suyas. Cada partida trae una expansión que solo existe en su casa.',
    likes: 'Inventar reglas nuevas a media partida.',
    dislikes: 'Que alguien saque el manual oficial.',
    power: 'Convencer a todos de que «así se juega».',
    care: 'Déjalo proponer una regla por partida (solo una).',
    phrase: 'En mi casa así se juega.',
  },
  rosa: {
    trait: 'El que deja ganar.',
    desc: 'Le importa más que todos se diviertan que ganar. Le da ventaja al nuevo y luego le gana el nuevo.',
    likes: 'Que todos la pasen bien.',
    dislikes: 'Que alguien se quede sin jugar.',
    power: 'Hace sentir bienvenido a cualquiera.',
    care: 'Déjale ganar una de vez en cuando (no lo va a notar).',
    phrase: 'Ay, perdón, ¿te robé?',
  },
  blanco: {
    trait: 'El que nunca leyó las reglas.',
    desc: 'Aprende jugando, o eso dice. Pregunta qué hacer cada turno y aun así a veces gana.',
    likes: 'Que le expliquen otra vez.',
    dislikes: 'Los manuales de 40 páginas.',
    power: 'Ganar sin saber cómo.',
    care: 'Explícale con paciencia, aunque sea la quinta vez.',
    phrase: '¿Y ahora qué hago?',
  },
  gris: {
    trait: 'El abogado de las reglas.',
    desc: 'Llega con el manual subrayado y una opinión para cada jugada. Nadie lo invita… hasta que hay una discusión.',
    likes: 'Las preguntas frecuentes del juego y la página 14.',
    dislikes: 'Las reglas de la casa.',
    power: 'Encontrar la regla exacta en segundos.',
    care: 'Pregúntale una duda de reglas y lo harás feliz.',
    phrase: 'Técnicamente, eso no se puede.',
  },
  negro: {
    trait: 'El traidor.',
    desc: 'Te sonríe, te hace un trato y te traiciona con cariño. Nadie le cree, y aun así siempre cae alguien.',
    likes: 'Los juegos de roles ocultos y las alianzas.',
    dislikes: 'Que lo voten primero «por si acaso».',
    power: 'Nunca lo ves venir.',
    care: 'Confía en él… pero no tanto.',
    phrase: 'Confía en mí.',
  },
  cafe: {
    trait: 'El coleccionista.',
    desc: 'Tiene más juegos que tardes libres. Cada pieza en su bolsita y cada carta con su protector.',
    likes: 'Las ediciones especiales y los insertos.',
    dislikes: 'Las cartas dobladas y las piezas perdidas.',
    power: 'Siempre tiene el juego perfecto para la ocasión.',
    care: 'Regálale una cajita para organizar y será tuyo para siempre.',
    phrase: '¿Ya vieron el que me llegó?',
  },
  celeste: {
    trait: 'El distraído.',
    desc: 'Está en la partida, pero también en el celular, en la plática y en las nubes. Le toca y no se entera.',
    likes: 'Los juegos sin prisa y las notificaciones.',
    dislikes: 'Que le pregunten «¿qué ibas a hacer?».',
    power: 'Volver a la partida justo a tiempo (a veces).',
    care: 'Avísale cuando le toque, con cariño.',
    phrase: '¿A quién le toca? ¿A mí?',
  },
  fucsia: {
    trait: 'El escandaloso.',
    desc: 'Celebra cada tiro como gol y sufre cada derrota como telenovela. Con él no hay partida aburrida.',
    likes: 'Gritar, celebrar y las partidas con mucha risa.',
    dislikes: 'Que le pidan que le baje.',
    power: 'Pone de buenas (y despierta) a toda la mesa.',
    care: 'Celébrale sus jugadas; él celebrará las tuyas más fuerte.',
    phrase: '¡NOOO! ¡No puede ser!',
  },
  mantequilla: {
    trait: 'El de las botanas.',
    desc: 'Llega con papitas para todos y eso ya es media victoria. Sus cartas tienen una manchita sospechosa.',
    likes: 'Las botanas, las reuniones y organizar la noche de juegos.',
    dislikes: 'Que se acaben las papitas.',
    power: 'Nadie se va con hambre.',
    care: 'Invítalo a la siguiente; él lleva la botana.',
    phrase: '¿Alguien quiere papitas?',
  },
};

// Niveles de personalidad (1-5) para las mini-barras animadas.
export const STAT_LABELS = ['Competencia', 'Paciencia', 'Energía', 'Ternura'];
export const STATS: Record<string, number[]> = {
  rojo: [5, 1, 4, 2],
  naranja: [3, 2, 5, 3],
  amarillo: [2, 3, 4, 3],
  verde: [4, 1, 3, 2],
  azul: [4, 5, 1, 2],
  morado: [4, 2, 3, 3],
  rosa: [1, 5, 3, 5],
  blanco: [1, 4, 2, 4],
  gris: [3, 4, 2, 2],
  negro: [5, 3, 3, 1],
  cafe: [2, 4, 2, 4],
  celeste: [1, 3, 2, 4],
  fucsia: [3, 1, 5, 3],
  mantequilla: [1, 4, 3, 5],
};

// Cuidados en íconos (poco texto, se escanea de un vistazo).
export const CARE_ICONS = [
  { icon: '🍽️', label: 'No come' },
  { icon: '🛁', label: 'No lo bañes' },
  { icon: '🔋', label: 'Sin pilas' },
  { icon: '🎲', label: 'Le gusta jugar' },
  { icon: '💤', label: 'Duerme contigo' },
  { icon: '🧭', label: 'Siempre vuelve' },
];

// La Gran Caja (fantasía) + guiño breve al origen real de «meeple».
export const ORIGIN_CAPTION = 'Nacen en la Gran Caja, listos para jugar. Algunos ruedan lejos buscando su mesa… hasta que los encuentras.';
export const ORIGIN_WINK = 'Dato de meeplo: en el mundo real, «meeple» nació de «my people» (tu gente) en una partida de Carcassonne.';
