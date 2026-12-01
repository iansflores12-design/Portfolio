// Las preguntas de la encuesta. Cada `entry` es el campo del Google Form al que se envía la
// respuesta (entry.<número>); el texto de cada opción debe ser idéntico al del formulario.
//
//   type: 'text' | 'long' | 'choice' | 'multi' | 'scale'
//   image / size: imagen de assets/encuesta (por defecto 739 × 462)
//   page: página del formulario original (0 principal · 1 tienda · 2 informativa · 3 final)

export const FORM_ID = '1FAIpQLSfgCDW52oiYNGF8KptIzyYk9xJM3U6KLeDMLNOd443p0b3zDA';
export const FORM_ACTION = `https://docs.google.com/forms/d/e/${FORM_ID}/formResponse`;

// Campos del formulario donde llega el análisis de Gemini y la imagen de concepto. Agreguen dos
// preguntas de "Párrafo" al Google Form y pongan aquí su número (entry.<número>); mientras estén
// en null, la encuesta funciona igual y solo envía las respuestas.
export const ENTRY_ANALISIS = null;
export const ENTRY_CONCEPTO = null;

export const INTRO = {
  kicker: 'cuestionario de estilo visual',
  title: 'Para diseñar la web y la marca de su negocio',
  text: 'Son 5 minutos: miren cada web de ejemplo y califiquen cuánto les llama la atención, del 1 al 5. No hay respuestas incorrectas. Con sus respuestas armamos su hoja de diseño: colores, letras y estilo.',
};

export const OUTRO = {
  title: 'Listo, gracias',
  text: 'Ya tengo sus respuestas. Con ellas armo su hoja de diseño: colores, letras y estilo. Les escribo pronto.',
};

// Lo que dice la mascota entre una sección y la siguiente: [sección que termina, sección que sigue].
// Cada lista se muestra de a una línea; `mood` es el gesto de la mascota (ver mascota.js).
export const INTERLUDES = [
  { from: 'negocio', lines: [['Anotando su negocio…', 'think'], ['Buscando webs para mostrarles…', 'colors']] },
  { from: 'webs', lines: [['Analizando sus calificaciones…', 'think'], ['Viendo qué estilos les llaman la atención…', 'think'], ['Mezclando colores…', 'colors']] },
  { from: 'estilo', lines: [['Viendo colores y letras…', 'colors'], ['Armando el perfil de su marca…', 'draw']] },
  { from: 'tienda', lines: [['Haciendo cuentas…', 'think'], ['Casi listo…', 'draw']] },
  { from: 'info', lines: [['Haciendo cuentas…', 'think'], ['Casi listo…', 'draw']] },
];
export const DEFAULT_INTERLUDE = [['Un momento…', 'think'], ['Siguiente…', 'colors']];

// Lo que dice la mascota mientras Gemini trabaja, al final.
export const ANALYSIS_LINES = {
  read: 'Leyendo sus respuestas…',
  colors: 'Eligiendo colores y letras…',
  draw: 'Dibujando cómo se vería su web…',
  draw2: 'Ajustando los detalles…',
  send: 'Guardando todo…',
};

const SCALE = { min: 1, max: 5, low: 'Nada', high: 'Me encanta' };

const GROUPS = {
  negocio: { name: 'Su negocio' },
  webs: {
    name: 'Webs de ejemplo',
    note: 'Cada imagen es una web real con un estilo distinto. No importa de qué trata: fíjense solo en cómo se ve. Califiquen del 1 (nada) al 5 (me encanta) cuánto les llama la atención.',
  },
  estilo: { name: 'Colores, letras y detalles' },
  tienda: {
    name: 'Web con tienda o ventas',
    note: 'Unas preguntas sobre sus productos y cuánto quieren invertir. No hay respuestas malas: nos ayuda a proponerles algo a su medida.',
  },
  info: {
    name: 'Web informativa',
    note: 'Para una web que presenta el negocio: quiénes son, qué ofrecen y cómo contactarlos.',
  },
  final: { name: 'Para terminar', note: 'Últimas preguntas, ya casi.' },
};

const web = (id, entry, title, image, alt) => ({
  id, entry, type: 'scale', group: 'webs', page: 0, title, image, alt, scale: SCALE,
});

export const QUESTIONS = [
  { id: 'negocio', entry: 227495502, type: 'text', group: 'negocio', page: 0, required: true, title: 'Nombre del negocio', autocomplete: 'organization' },
  { id: 'nombre', entry: 2112868579, type: 'text', group: 'negocio', page: 0, title: 'Su nombre', autocomplete: 'name' },
  { id: 'dedica', entry: 1029035333, type: 'text', group: 'negocio', page: 0, title: '¿A qué se dedica el negocio?' },

  web('w1', 313106180, '1 · Material Design (Google)', 'material', 'Web de Material Design, de Google: fondo oscuro, título grande y capturas de apps en tarjetas de colores.'),
  web('w2', 179534907, '2 · Apple (diseño de Apple)', 'apple', 'Web de Apple: fondo blanco, mucho espacio vacío y un titular grande sobre una MacBook Air.'),
  web('w3', 214554222, '3 · Vercel (minimal técnico)', 'vercel', 'Web de Vercel: fondo negro, un triángulo luminoso, titular "Agentic Infrastructure" y una fila de logos.'),
  web('w4', 1476332932, '4 · Glassmorphism (Apple Liquid Glass)', 'glass', 'Web de Apple con vidrio translúcido: fondo oscuro y paneles que dejan ver lo que hay detrás.'),
  web('w5', 436448307, '5 · Neobrutalismo (Gumroad)', 'neobrutalismo', 'Web de Gumroad: fondo negro, botones rosados de bordes duros y monedas con una G.'),
  web('w6', 1580099148, '6 · Lúdico (Duolingo)', 'duolingo', 'Web de Duolingo: fondo blanco, el búho verde ilustrado y botones verdes redondeados.'),
  web('w7', 1239007124, '7 · Editorial cálido (Anthropic)', 'anthropic', 'Web de Anthropic: fondo crema, texto con serifa y una imagen oscura del horizonte de la Tierra.'),
  web('w8', 1812426201, '8 · Comercial con fotos (Open English)', 'open-english', 'Web de Open English: fotos de personas, oferta en un banner y un formulario de inscripción a la derecha.'),
  web('w9', 1549185658, '9 · Oscuro tecnológico (Linear)', 'linear', 'Web de Linear: fondo negro, titular a la izquierda y una captura de la app debajo.'),
  web('w10', 515090453, '10 · Minimal ilustrado (Notion)', 'notion', 'Web de Notion: fondo blanco, titular centrado, un botón negro y una captura de la app sobre una ilustración.'),

  {
    id: 'colores', entry: 1130701604, type: 'choice', group: 'estilo', page: 0, title: '¿Qué combinación de colores les gusta más?',
    // Colores reales de cada paleta de la imagen: se mandan a Gemini junto con la respuesta.
    swatches: [
      ['#0C132C', '#163268', '#C61E1E', '#22C45E', '#F6F6F2'],
      ['#1C3B87', '#2363EB', '#F69E0A', '#FEE788', '#FFFBEA'],
      ['#111111', '#403F46', '#B91C1A', '#E5E5E5', '#FAFAFA'],
      ['#124E49', '#0E766E', '#F97363', '#FFD6C6', '#F0FEF9'],
      ['#0B1B3A', '#0FA5E9', '#7CD3FC', '#FCE146', '#EFF9FF'],
      ['#2D1263', '#7B3AED', '#C3B5FC', '#A3E635', '#FAF6FE'],
    ],
    image: 'colores', size: [740, 259], alt: 'Seis paletas de color numeradas del 1 al 6.',
    options: ['1 · Azul noche + rojo + verde', '2 · Azul real + amarillo', '3 · Negro + rojo, sobrio', '4 · Verde azulado + coral', '5 · Azul cielo + marino', '6 · Morado + lima, atrevido'],
  },
  { id: 'marca', entry: 77401702, type: 'text', group: 'estilo', page: 0, title: '¿Qué colores usa su marca hoy? Si saben el código (ej. #0A1F3D), pónganlo' },
  { id: 'nocolor', entry: 460093256, type: 'text', group: 'estilo', page: 0, title: '¿Hay algún color que NO quieran usar?' },
  {
    id: 'tema', entry: 1470156238, type: 'choice', group: 'estilo', page: 0, title: '¿Prefieren una web clara u oscura?',
    options: ['Clara (fondo blanco o crema)', 'Oscura (fondo negro o azul noche)', 'Mezcla de las dos'],
  },
  {
    id: 'letra', entry: 1986699191, type: 'choice', group: 'estilo', page: 0, title: '¿Qué tipo de letra les gusta más?',
    image: 'letras', size: [740, 277], alt: 'Seis tipos de letra numerados del 1 al 6, cada uno con el texto "Tu marca, bien presentada".',
    options: ['1 · Montserrat: firme y formal', '2 · Google Sans: redonda y moderna', '3 · Space Grotesk: técnica y actual', '4 · Playfair Display: clásica, con serifa', '5 · Nunito: amable y cercana', '6 · Anton: impacto, en mayúsculas'],
  },
  {
    id: 'boton', entry: 2048758909, type: 'choice', group: 'estilo', page: 0, title: '¿Qué estilo de botón prefieren?',
    image: 'botones', size: [740, 305], alt: 'Cuatro botones "Contáctanos": píldora, cuadrado con borde fino, con relieve y solo contorno.',
    options: ['1 · Píldora (muy redondo)', '2 · Cuadrado con borde fino', '3 · Con relieve, tipo app', '4 · Solo contorno'],
  },
  {
    id: 'esquinas', entry: 1434004217, type: 'choice', group: 'estilo', page: 0, title: '¿Cómo prefieren las esquinas de tarjetas y botones?',
    options: ['Rectas, serias', 'Un poco redondeadas', 'Muy redondeadas, amables'],
  },
  {
    id: 'imagenes', entry: 2033818636, type: 'choice', group: 'estilo', page: 0, title: '¿Qué imágenes prefieren en la web?',
    options: ['Fotos reales de nuestro equipo y clientes', 'Fotos de banco (genéricas, bien hechas)', 'Ilustraciones', 'Solo íconos y texto'],
  },
  {
    id: 'movimiento', entry: 1166214484, type: 'choice', group: 'estilo', page: 0, title: '¿Cuánto movimiento y animación quieren en la web?',
    options: ['Nada: todo quieto y directo', 'Un poco: detalles sutiles', 'Bastante: que se sienta viva'],
  },
  {
    id: 'palabras', entry: 1589829502, type: 'multi', max: 3, group: 'estilo', page: 0, title: '¿Qué palabras describen su marca?', hint: 'Elijan hasta 3.',
    options: ['Cercana', 'Seria y confiable', 'Moderna', 'Divertida', 'Profesional', 'Premium, exclusiva', 'Juvenil', 'Familiar', 'Tecnológica', 'Tradicional, con historia'],
  },
  { id: 'cliente', entry: 139077243, type: 'long', group: 'estilo', page: 0, title: '¿Quién es su cliente ideal? (edad, a qué se dedica, qué busca)' },
  { id: 'referencias', entry: 700015920, type: 'long', group: 'estilo', page: 0, title: 'Webs, marcas o cuentas de Instagram que les gusten cómo se ven (nombre o enlace)' },
  {
    id: 'logo', entry: 832247445, type: 'choice', group: 'estilo', page: 0, title: '¿Tienen logo?',
    options: ['Sí, y lo queremos mantener', 'Sí, pero queremos renovarlo', 'No, necesitamos uno'],
  },
  {
    // Esta respuesta decide qué sección sigue (ver `nextPage` en encuesta.js).
    id: 'tipo', entry: 7413965, type: 'choice', group: 'estilo', page: 0, required: true, title: '¿Qué tipo de web necesitan?',
    options: [
      'Tienda: venden productos o servicios, con inventario, pedidos o pagos',
      'Informativa: quiénes son, qué ofrecen y cómo contactarlos',
      'No estamos seguros todavía',
    ],
  },

  {
    id: 'productos', entry: 387730562, type: 'choice', group: 'tienda', page: 1, required: true, title: '¿Cuántos productos o servicios van a mostrar más o menos?',
    options: ['Menos de 20', 'Entre 20 y 100', 'Entre 100 y 500', 'Más de 500'],
  },
  {
    id: 'actualiza', entry: 1541344178, type: 'choice', group: 'tienda', page: 1, title: '¿Quién va a actualizar precios, fotos e inventario?',
    options: ['Nosotros mismos, seguido (cada semana o más)', 'Nosotros mismos, de vez en cuando', 'Preferimos que ustedes lo hagan por nosotros', 'No cambia casi nunca'],
  },
  {
    id: 'pagos', entry: 806568677, type: 'multi', group: 'tienda', page: 1, title: '¿Cómo quieren recibir pedidos o pagos?', hint: 'Pueden marcar varias.',
    options: ['Por WhatsApp (nos llega el pedido y cobramos aparte)', 'Pago con tarjeta en la web', 'Transferencia o depósito', 'Pago contra entrega', 'Reservas o citas en línea', 'Todavía no sabemos'],
  },
  {
    id: 'inversion-tienda', entry: 661662347, type: 'choice', group: 'tienda', page: 1, title: '¿Cuánto estarían dispuestos a invertir en la web? (un solo pago)',
    options: ['Menos de L 5,000', 'Entre L 5,000 y L 10,000', 'Entre L 10,000 y L 20,000', 'Entre L 20,000 y L 40,000', 'Más de L 40,000', 'No sabemos, preferimos que nos hagan una propuesta'],
  },
  {
    id: 'mensual', entry: 577307401, type: 'choice', group: 'tienda', page: 1, title: '¿Y cuánto pagarían al mes por mantenerla? (hosting, cambios de productos y precios, soporte)',
    options: ['Menos de L 500 al mes', 'Entre L 500 y L 1,000 al mes', 'Entre L 1,000 y L 2,500 al mes', 'Entre L 2,500 y L 5,000 al mes', 'Más de L 5,000 al mes', 'Preferimos pagar solo cuando pidamos un cambio'],
  },

  {
    id: 'inversion-info', entry: 1244118627, type: 'choice', group: 'info', page: 2, title: '¿Cuánto estarían dispuestos a invertir en la web? (un solo pago, sin mensualidades)',
    options: ['Menos de L 2,500', 'Entre L 2,500 y L 5,000', 'Entre L 5,000 y L 10,000', 'Entre L 10,000 y L 20,000', 'Más de L 20,000', 'No sabemos, preferimos que nos hagan una propuesta'],
  },

  {
    id: 'partes', entry: 1403594059, type: 'multi', group: 'final', page: 3, title: '¿Qué partes necesita la web?', hint: 'Pueden marcar varias.',
    options: ['Inicio con lo más importante', 'Quiénes somos', 'Servicios o catálogo de productos', 'Galería o portafolio de trabajos', 'Opiniones de clientes', 'Preguntas frecuentes', 'Blog o noticias', 'Contacto, WhatsApp y mapa', 'Versión en inglés'],
  },
  {
    id: 'dominio', entry: 208274191, type: 'choice', group: 'final', page: 3, title: '¿Ya tienen dominio? (la dirección tipo minegocio.com)',
    options: ['Sí, ya tenemos uno', 'No, necesitamos uno', 'No sabemos qué es eso'],
  },
  {
    id: 'cuando', entry: 1904688315, type: 'choice', group: 'final', page: 3, title: '¿Para cuándo les gustaría tenerla lista?',
    options: ['Lo antes posible', 'En unas 2 a 4 semanas', 'En 1 a 3 meses', 'Sin prisa'],
  },
  { id: 'mas', entry: 1062377119, type: 'long', group: 'final', page: 3, title: '¿Algo más que quieran contarnos? (ideas, dudas, cosas que no les gustan de otras webs)' },
];

export const groupOf = (question) => GROUPS[question.group];

// Qué páginas del formulario original se recorren según el tipo de web elegido.
// Tienda → preguntas de tienda · Informativa → preguntas de informativa ·
// No sé → las de informativa, que incluyen la inversión general.
export function pagesFor(tipo) {
  if (tipo && tipo.startsWith('Tienda')) return [0, 1, 3];
  return [0, 2, 3];
}
