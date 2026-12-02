// Los otros proyectos. Para agregar uno, suma un objeto a `projects`.
// Cualquier texto puede ser "texto" o { es: 'texto', en: 'text' }.
const b = (es, en) => ({ es, en });

export const projects = [
  {
    name: 'Tree',
    status: b('Agencia web en marcha', 'Web agency, now open'),
    description: b('Hoy es mi agencia de sitios web. La meta es un ecosistema de hardware, software e IA.', 'Today it is my web agency. The goal is a hardware, software and AI ecosystem.'),
    links: [{ label: b('Ver la agencia', 'See the agency'), href: '/agencia/' }],
  },
  {
    name: 'Redacted File',
    status: b('Desarrollo temprano', 'Early development'),
    description: b('Juego 1 de la pentalogía Entropy & Power: thriller de investigación y terminal en 2D/3D.', 'Game 1 of the Entropy & Power pentalogy: an investigation and terminal thriller in 2D/3D.'),
    links: [{ label: b('Leer el anuncio', 'Read the announcement'), href: '#post-redacted-file' }],
  },
];

export const stack = [
  'React', 'Next.js', 'Python', 'Arch Linux', 'PWA', 'Web Audio API',
  'WebSocket', 'Ollama', 'Gemini API', 'Discord bots', 'Arduino',
];
