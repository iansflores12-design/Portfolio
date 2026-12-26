// Marco común del libro: barra de índice, idioma, tema, progreso y anterior / siguiente.
import { applyI18n, getLang, setLang, t } from '../i18n.js';

export const CHAPTERS = [
  { id: 'inicio', num: '00', path: '/', es: 'índice', en: 'index' },
  { id: 'agencia', num: '01', path: '/agencia/', es: 'agencia', en: 'agency' },
  { id: 'cleargrade', num: '02', path: '/cleargrade/', es: 'cleargrade', en: 'cleargrade' },
  { id: 'agroresilience', num: '03', path: '/agroresilience/', es: 'agroresilience', en: 'agroresilience' },
  { id: 'sobre-mi', num: '04', path: '/sobre-mi/', es: 'sobre mí', en: 'about' },
];

const label = (c) => `<span data-en="${c.en}">${c.es}</span>`;

function header(current) {
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = `
    <div class="wrap topbar-in">
      <a class="brand" href="/">IAN F<span class="accent">/</span></a>
      <nav aria-label="Principal"><ul class="nav">${CHAPTERS.map((c) => `
        <li><a href="${c.path}"${c.id === current ? ' class="active" aria-current="page"' : ''}><span class="nav-num" aria-hidden="true">${c.num}</span> ${label(c)}</a></li>`).join('')}
      </ul></nav>
      <div class="lang" role="group" aria-label="Idioma / Language">
        <button type="button" data-lang="es">ES</button><button type="button" data-lang="en">EN</button>
      </div>
      <button class="theme-toggle" type="button"><span class="theme-glyph" aria-hidden="true"></span></button>
    </div>
    <div class="read-bar" aria-hidden="true"><i></i></div>`;
  return bar;
}

function pager(index, sub) {
  // Una subpágina vuelve a su capítulo, no al anterior.
  const prev = CHAPTERS[sub ? index : index - 1];
  const next = CHAPTERS[index + 1];
  const nav = document.createElement('nav');
  nav.className = 'pager wrap';
  nav.setAttribute('aria-label', 'Capítulos');
  const link = (c, es, en, cls) => `<a class="pager-link ${cls}" href="${c.path}"><small data-en="${en}">${es}</small><strong>${c.num} ${label(c)}</strong></a>`;
  nav.innerHTML = `
    ${prev ? link(prev, sub ? '← Volver' : '← Capítulo anterior', sub ? '← Back' : '← Previous chapter', 'prev') : '<span></span>'}
    <p class="pager-count">${index} / ${CHAPTERS.length - 1}</p>
    ${next ? link(next, 'Siguiente capítulo →', 'Next chapter →', 'next') : link(CHAPTERS[0], 'Volver →', 'Back →', 'next')}`;
  return nav;
}

export function initShell() {
  const root = document.documentElement;
  const current = document.body.dataset.chapter;
  const index = CHAPTERS.findIndex((c) => c.id === current);
  const bar = header(current);
  const main = document.querySelector('main');
  main.before(bar);

  const foot = document.createElement('footer');
  foot.className = 'footer wrap';
  foot.innerHTML = `<p><span class="tree-logo small" aria-hidden="true"></span> © ${new Date().getFullYear()} Ian F · Tree · <span data-en="handmade · no frameworks">hecho a mano · sin frameworks</span></p>`;
  main.after(pager(index, document.body.dataset.sub), foot);

  const theme = bar.querySelector('.theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', t(dark ? 'theme_to_light' : 'theme_to_dark'));
    if (meta) meta.content = dark ? '#000000' : '#ffffff';
  };
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    syncTheme();
    document.dispatchEvent(new CustomEvent('site:theme'));
  });

  const buttons = [...bar.querySelectorAll('[data-lang]')];
  const syncLang = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.lang === getLang()));
    syncTheme();
  };
  for (const b of buttons) b.addEventListener('click', () => setLang(b.dataset.lang));
  document.addEventListener('site:lang', syncLang);

  const fill = bar.querySelector('.read-bar i');
  const progress = () => {
    const max = root.scrollHeight - innerHeight;
    fill.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 1})`;
  };
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress);

  applyI18n();
  syncLang();
  progress();
  bar.querySelector('.nav .active')?.scrollIntoView({ block: 'nearest', inline: 'center' });

  // El header se inyecta después de cargar: si se llegó con #ancla, hay que volver a ella.
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
