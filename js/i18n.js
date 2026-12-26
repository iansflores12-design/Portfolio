// El español vive en el HTML (se pinta sin esperar al JS) y el inglés al lado, en data-en.
// Lo que genera el JS usa t() o loc(). Al cambiar de idioma se emite 'site:lang'.
const STRINGS = {
  es: {
    recs_cover: 'Portada de', blog_all: 'todo', blog_filter: 'Filtrar entradas por tema',
    blog_copy: 'Copiar enlace', blog_copied: 'Enlace copiado', recs_empty: 'Agrega la tuya en js/recs.js',
    theme_to_light: 'Cambiar a modo claro', theme_to_dark: 'Cambiar a modo oscuro', blog_featured: 'destacado',
    placeholder_title: 'Falta completar este enlace en js/config.js',
    orb_open: 'Abrir monitor del sistema', orb_close: 'Cerrar monitor del sistema', orb_title: 'monitor',
    orb_time: 'hora', orb_uptime: 'sesión', orb_cursor: 'cursor', orb_viewport: 'ventana', orb_scroll: 'scroll',
    orb_fps: 'fps', orb_cores: 'núcleos', orb_net: 'red', orb_online: 'en línea', orb_offline: 'sin conexión', orb_theme: 'modo',
  },
  en: {
    recs_cover: 'Cover of', blog_all: 'all', blog_filter: 'Filter posts by topic',
    blog_copy: 'Copy link', blog_copied: 'Link copied', recs_empty: 'Add yours in js/recs.js',
    theme_to_light: 'Switch to light mode', theme_to_dark: 'Switch to dark mode', blog_featured: 'featured',
    placeholder_title: 'Fill in this link in js/config.js',
    orb_open: 'Open system monitor', orb_close: 'Close system monitor', orb_title: 'monitor',
    orb_time: 'time', orb_uptime: 'session', orb_cursor: 'cursor', orb_viewport: 'viewport', orb_scroll: 'scroll',
    orb_fps: 'fps', orb_cores: 'cores', orb_net: 'network', orb_online: 'online', orb_offline: 'offline', orb_theme: 'mode',
  },
};

export const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
export const t = (key) => STRINGS[getLang()][key] ?? STRINGS.es[key] ?? key;
// Para los textos de los archivos de datos: "texto" o { es, en }.
export const loc = (value) => (typeof value === 'string' ? value : value[getLang()] ?? value.es);

const ATTRS = [['data-en-placeholder', 'placeholder'], ['data-en-label', 'aria-label'], ['data-en-alt', 'alt'], ['data-en-content', 'content']];

export function applyI18n(root = document) {
  const en = getLang() === 'en';
  for (const node of root.querySelectorAll('[data-en]')) {
    node.dataset.es ??= node.textContent;
    node.textContent = en ? node.dataset.en : node.dataset.es;
  }
  // La agencia tiene dirección propia en inglés.
  for (const a of root.querySelectorAll('a[href^="/agencia/"], a[href^="/en/agencia/"]')) {
    a.setAttribute('href', a.getAttribute('href').replace(/^(\/en)?\/agencia\//, en ? '/en/agencia/' : '/agencia/'));
  }
  for (const [data, attr] of ATTRS) {
    for (const node of root.querySelectorAll(`[${data}]`)) {
      node.dataset[`es${attr.replace('-', '')}`] ??= node.getAttribute(attr) ?? '';
      node.setAttribute(attr, en ? node.getAttribute(data) : node.dataset[`es${attr.replace('-', '')}`]);
    }
  }
}

export function setLang(next) {
  if (!STRINGS[next] || next === getLang()) return;
  try { localStorage.setItem('lang', next); } catch {}
  const { alt } = document.documentElement.dataset;
  if (alt) { location.href = alt; return; } // esta página tiene su propia dirección en el otro idioma
  document.documentElement.lang = next;
  applyI18n();
  document.dispatchEvent(new CustomEvent('site:lang'));
}
