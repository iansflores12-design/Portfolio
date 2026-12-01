// Boxel, la mascota de la encuesta: pixelart plano en blanco y negro, sin volumen. Es un SVG hecho
// de cuadros; el gesto (`mood`) cambia qué lleva puesto y cómo se mueve con CSS (ver encuesta.css).
//
//   idle    · parpadea y levanta pesas      think  · en la laptop, mira de lado y piensa "..."
//   colors  · en la laptop, la pantalla     draw   · en la laptop, escribe
//             cambia de colores             happy  · ojos contentos, salta con las pesas arriba
//
// Para cambiar el dibujo, editen los mapas de abajo: X = un cuadro, punto = vacío.

const NS = 'http://www.w3.org/2000/svg';

const BODY = [
  '....X......X....',
  '....X......X....',
  '..XXXXXXXXXXXX..',
  '.XXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXX.',
  '..XXXXXXXXXXXX..',
  '..XX.XX..XX.XX..',
];
const ARM = ['X', 'X']; // un brazo de 1 × 2 cubos, a cada lado
const DUMBBELL = ['X...X', 'XXXXX', 'X...X'];
const SCREEN = ['XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX'];
const KEYS = ['XXXXXXXXXX'];

// Cosas planas que van encima de las caras de adelante: [x, y, ancho, alto]
const BAND = [[1, 3, 14, 1]];
const EYES_OPEN = [[4, 5, 2, 2], [10, 5, 2, 2]];
const EYES_HAPPY = [[4, 5, 2, 1], [3, 6, 1, 1], [6, 6, 1, 1], [10, 5, 2, 1], [9, 6, 1, 1], [12, 6, 1, 1]];
const MOUTH = [[7, 8, 2, 1]];
const DOTS = [[6, -2, 1, 1], [8, -2, 1, 1], [10, -2, 1, 1]];
const SCREEN_DOTS = [[6.1, 8.2, 0.7, 0.7], [7.65, 8.2, 0.7, 0.7], [9.2, 8.2, 0.7, 0.7]];
const SCREEN_SWATCHES = [0, 1, 2, 3, 4].map((index) => [4.85 + index * 1.3, 7.6, 1, 1.5]);
const SCREEN_LINES = [[5, 7.55, 5.5, 0.4], [5, 8.25, 4, 0.4], [5, 8.95, 6, 0.4]];

const svg = (tag, attrs = {}) => {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
};

// Un dibujo de cuadros: un solo camino con todos los cuadros, y debajo el mismo camino un poco
// más grueso para el contorno (así el blanco se ve también sobre fondo blanco).
function pixels(className, rows, x0 = 0, y0 = 0) {
  const d = [];
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx += 1) {
      if (row[rx] !== 'X') continue;
      let end = rx;
      while (row[end + 1] === 'X') end += 1;
      d.push(`M${x0 + rx} ${y0 + ry}h${end - rx + 1}v1h-${end - rx + 1}z`);
      rx = end;
    }
  });
  const g = svg('g', { class: `px ${className}` });
  g.append(svg('path', { class: 'px-halo', d: d.join('') }), svg('path', { class: 'px-fill', d: d.join('') }));
  return g;
}

function flat(className, rects) {
  const g = svg('g', { class: className });
  for (const [x, y, width, height] of rects) g.append(svg('rect', { x, y, width, height }));
  return g;
}

const wrap = (className, ...children) => {
  const g = svg('g', { class: className });
  g.append(...children);
  return g;
};

export const MOODS = ['idle', 'think', 'colors', 'draw', 'happy'];

// `palette`: hasta 5 colores #RRGGBB para la pantalla de la laptop en el gesto "colors".
export function createMascot(mood = 'idle', palette = []) {
  const root = svg('svg', { class: 'mascot', viewBox: '-6 -3.5 28 17', role: 'img', 'aria-label': 'Boxel, la mascota de la encuesta', 'data-mood': mood });
  [...palette, '#22C45E', '#2363EB', '#F69E0A', '#F97363', '#7B3AED'].slice(0, 5)
    .forEach((color, index) => root.style.setProperty(`--m${index + 1}`, color));

  const stage = wrap('m-stage',
    flat('m-dots', DOTS),
    wrap('m-arm m-arm-l', pixels('tone-w', ARM, 0, 6)),
    wrap('m-arm m-arm-r', pixels('tone-w', ARM, 15, 6)),
    wrap('m-dumb m-dumb-l', pixels('tone-k', DUMBBELL, -5, 5)),
    wrap('m-dumb m-dumb-r', pixels('tone-k', DUMBBELL, 16, 5)),
    pixels('tone-w m-body', BODY),
    flat('m-band', BAND),
    wrap('m-eyes m-eyes-open', ...EYES_OPEN.map(([x, y, w, h]) => svg('rect', { x, y, width: w, height: h }))),
    flat('m-eyes m-eyes-happy', EYES_HAPPY),
    flat('m-mouth', MOUTH),
    wrap('m-laptop',
      pixels('tone-k', SCREEN, 4, 7),
      pixels('tone-g', KEYS, 3, 10),
      flat('m-scr m-scr-think', SCREEN_DOTS),
      flat('m-scr m-scr-colors', SCREEN_SWATCHES),
      flat('m-scr m-scr-draw', SCREEN_LINES)),
  );
  root.append(stage);
  return root;
}

export function setMood(mascot, mood) {
  if (mascot && MOODS.includes(mood)) mascot.dataset.mood = mood;
}
