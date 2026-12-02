// Contenido del «Manual de tu meeplo». Tono ridículamente tierno, con guiño a las
// Pet Rocks. Perfil completo por color (sin nombres: la mascota ya puede tener uno).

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
    trait: 'El valiente.',
    desc: 'Siempre el primero en lanzarse a la mesa. Si hay un reto, ahí estará, con el corazón por delante.',
    likes: 'Ir al frente y ganar la primera partida del día.',
    dislikes: 'Esperar su turno demasiado tiempo.',
    power: 'Contagia valentía a todo el equipo.',
    care: 'Un «¡bien hecho!» de vez en cuando y te sigue a todos lados.',
    phrase: '¡Yo voy primero!',
  },
  naranja: {
    trait: 'El chispas.',
    desc: 'Pura energía con patitas de madera. Tiene cuerda para tres partidas seguidas y una risa que no para.',
    likes: 'El alboroto alegre y los juegos rápidos.',
    dislikes: 'Los silencios largos.',
    power: 'Nunca se le acaba la pila.',
    care: 'Déjalo moverse y brillar: así nunca se apaga.',
    phrase: '¿Otra partida? ¡Va!',
  },
  amarillo: {
    trait: 'El optimista.',
    desc: 'Convierte cualquier día gris en día de juego. Le ve el lado bueno hasta cuando le toca perder.',
    likes: 'Los abrazos y las mañanas soleadas.',
    dislikes: 'Las caras largas.',
    power: 'Su sonrisa se contagia.',
    care: 'Ponlo cerca de una ventana y sonreirá solito.',
    phrase: '¡Hoy va a ser un gran día!',
  },
  verde: {
    trait: 'El tranquilo.',
    desc: 'No pierde la calma… ni cuando pierde. Disfruta el camino tanto como el final de la partida.',
    likes: 'Los juegos largos y las plantas.',
    dislikes: 'Las prisas.',
    power: 'Mantiene la paz en la mesa.',
    care: 'Riégalo con paciencia (es broma, es de madera).',
    phrase: 'Sin prisa, todo llega.',
  },
  azul: {
    trait: 'El estratega dormilón.',
    desc: 'Parece dormido, pero ya tiene un plan de tres jugadas. Piensa callado y gana sin presumir.',
    likes: 'Observar antes de mover.',
    dislikes: 'Que lo apuren.',
    power: 'Ve la jugada antes de que pase.',
    care: 'No lo apresures: déjalo pensar su jugada.',
    phrase: 'Déjame pensarlo…',
  },
  morado: {
    trait: 'El soñador.',
    desc: 'Vive un poquito en su propio tablero mágico. Le inventa una historia a cada partida.',
    likes: 'Las historias y los finales felices.',
    dislikes: 'Lo aburrido y repetido.',
    power: 'Imagina mundos entre turno y turno.',
    care: 'Cuéntale cómo te fue en el día.',
    phrase: '¿Y si la mesa fuera un castillo?',
  },
  rosa: {
    trait: 'El cariñoso.',
    desc: 'Reparte amor en cada turno. Le importa más que todos se diviertan que ganar.',
    likes: 'Hacer amigos nuevos.',
    dislikes: 'Que alguien se quede fuera.',
    power: 'Hace sentir bienvenido a cualquiera.',
    care: 'Preséntale a tus otros juegos.',
    phrase: '¡Juguemos todos juntos!',
  },
  blanco: {
    trait: 'El tímido.',
    desc: 'Pequeño, suave y un poco penoso. Le toma un rato soltarse, pero vale cada segundo.',
    likes: 'Los rincones tranquilos.',
    dislikes: 'Ser el centro de atención de golpe.',
    power: 'Sorprende cuando menos lo esperas.',
    care: 'Trátalo con dulzura y confiará en ti.',
    phrase: 'Ho… hola.',
  },
  gris: {
    trait: 'El sabio.',
    desc: 'Ha visto mil partidas y casi todas las olvidó. Da consejos que a veces hasta sirven.',
    likes: 'Dar consejos y el té imaginario.',
    dislikes: 'Que no lo dejen contar sus historias.',
    power: 'Siempre tiene una anécdota lista.',
    care: 'Escúchalo, aunque no diga nada.',
    phrase: 'En mis tiempos de meeplo…',
  },
  negro: {
    trait: 'El misterioso.',
    desc: 'Aparece justo cuando lo necesitas y se va sin que lo notes. Tiene planes que nadie entiende… hasta que ganan.',
    likes: 'La noche y los planes secretos.',
    dislikes: 'Que le pregunten demasiado.',
    power: 'Nunca lo ves venir.',
    care: 'No lo pierdas de vista… o sí: le encanta reaparecer.',
    phrase: '…ya estaba aquí.',
  },
  cafe: {
    trait: 'El noble.',
    desc: 'Cálido y confiable, el amigo de siempre. En la mesa es el que mantiene todo en su lugar.',
    likes: 'El chocolate caliente (imaginario) y las tardes de juego.',
    dislikes: 'Los desórdenes.',
    power: 'Da seguridad a todo el grupo.',
    care: 'Dale un lugar fijo en la mesa y será tu mejor compañero.',
    phrase: 'Aquí estoy, como siempre.',
  },
  celeste: {
    trait: 'El soñador tranquilo.',
    desc: 'Con la cabeza entre las nubes y una sonrisa suave. Juega sin prisa, feliz de solo estar ahí.',
    likes: 'Mirar el cielo y los juegos sin prisa.',
    dislikes: 'El ruido de más.',
    power: 'Calma hasta la partida más tensa.',
    care: 'Déjalo soñar un rato y volverá feliz.',
    phrase: '¿Viste esa nube?',
  },
  fucsia: {
    trait: 'El atrevido.',
    desc: 'Llamativo y sin miedo a destacar. Es el alma de la fiesta y lo sabe muy bien.',
    likes: 'Destacar y las partidas con mucha risa.',
    dislikes: 'Pasar desapercibido.',
    power: 'Pone de buenas a toda la mesa.',
    care: 'Déjalo brillar: nació para que lo vean.',
    phrase: '¡Que empiece la fiesta!',
  },
  mantequilla: {
    trait: 'El dulce.',
    desc: 'Suave, tierno y de buen corazón. El abrazo que no sabías que necesitabas, en forma de meeplo.',
    likes: 'Las meriendas y los días soleados.',
    dislikes: 'Las peleas.',
    power: 'Derrite el mal humor.',
    care: 'Un poquito de cariño y se derrite… de ternura.',
    phrase: '¿Un abracito?',
  },
};

// Niveles de personalidad (1-5) para las mini-barras animadas.
export const STAT_LABELS = ['Valentía', 'Calma', 'Energía', 'Ternura'];
export const STATS: Record<string, number[]> = {
  rojo: [5, 1, 4, 3],
  naranja: [3, 1, 5, 3],
  amarillo: [3, 3, 4, 4],
  verde: [2, 5, 2, 4],
  azul: [3, 4, 2, 2],
  morado: [2, 3, 3, 4],
  rosa: [2, 3, 3, 5],
  blanco: [1, 4, 2, 5],
  gris: [2, 5, 1, 3],
  negro: [4, 4, 3, 2],
  cafe: [4, 4, 2, 4],
  celeste: [2, 5, 2, 4],
  fucsia: [4, 2, 5, 3],
  mantequilla: [2, 4, 2, 5],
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
