// La encuesta: una pregunta por pantalla. Las respuestas se envían al Google Form original
// (preguntas.js tiene el id del formulario y el campo de cada pregunta).
import { decodeText } from '../js/decode.js';
import { initGlass } from '../js/glass.js';
import { QUESTIONS, INTRO, OUTRO, FORM_ACTION, FORM_URL, groupOf, pagesFor } from './preguntas.js';

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STORE = 'encuesta-estilo-v1';
const ADVANCE_MS = 260;
const imageUrl = (name) => new URL(`../assets/encuesta/${name}.webp`, import.meta.url).href;

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children);
  return node;
}

// ---------- Estado ----------
let answers = {};
let current = 'intro'; // 'intro' | id de pregunta | 'outro'
let direction = 1;
let sending = false;
let error = '';
let timer = 0;
let resumeId = null;

const active = () => QUESTIONS.filter((question) => pagesFor(answers.tipo).includes(question.page));
const byId = (id) => QUESTIONS.find((question) => question.id === id);

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ answers, at: current })); } catch {}
}
function clearSaved() {
  try { localStorage.removeItem(STORE); } catch {}
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!saved || typeof saved.answers !== 'object' || !Object.keys(saved.answers).length) return;
    answers = saved.answers;
    const list = active();
    resumeId = list.some((question) => question.id === saved.at) ? saved.at : list.find((question) => !isAnswered(question))?.id || list[0].id;
  } catch {}
}

function isAnswered(question) {
  const value = answers[question.id];
  if (question.type === 'multi') return Array.isArray(value) && value.length > 0;
  return typeof value === 'string' && value.trim() !== '';
}
const canAdvance = (question) => !question.required || isAnswered(question);

// ---------- Navegación ----------
function go(delta) {
  clearTimeout(timer);
  const list = ['intro', ...active().map((question) => question.id)];
  const index = list.indexOf(current);
  if (delta > 0 && index === list.length - 1) { submit(); return; }
  const next = list[index + delta];
  if (!next) return;
  direction = delta;
  current = next;
  error = '';
  save();
  render();
}

function start(fromSaved) {
  direction = 1;
  if (!fromSaved) { answers = {}; resumeId = null; clearSaved(); }
  current = fromSaved && resumeId ? resumeId : active()[0].id;
  save();
  render();
}

// ---------- Envío ----------
function buildBody() {
  const body = new URLSearchParams();
  for (const question of active()) {
    const value = answers[question.id];
    if (!isAnswered(question)) continue;
    if (question.type === 'multi') value.forEach((item) => body.append(`entry.${question.entry}`, item));
    else body.append(`entry.${question.entry}`, value.trim());
  }
  body.set('pageHistory', pagesFor(answers.tipo).join(','));
  body.set('fvv', '1');
  return body;
}

async function submit() {
  if (sending) return;
  sending = true;
  error = '';
  renderNav();
  try {
    // Google Forms no responde con CORS: la petición sale igual y la respuesta es opaca.
    await fetch(FORM_ACTION, { method: 'POST', mode: 'no-cors', body: buildBody() });
    clearSaved();
    direction = 1;
    current = 'outro';
    render();
  } catch {
    error = 'No se pudo enviar. Revisen la conexión e intenten otra vez.';
    renderNav();
  } finally {
    sending = false;
    if (current !== 'outro') renderNav();
  }
}

// ---------- Vistas ----------
// "3 · Texto" muestra el número como tecla y deja solo el texto.
const optionParts = (text) => /^\d+ · (.+)$/.exec(text)?.[1] || text;

function header(question, kicker) {
  const group = groupOf(question);
  const list = active();
  const position = list.indexOf(question);
  const first = position === 0 || list[position - 1].group !== question.group;
  const parts = [el('p', { class: 'enc-kicker' }, kicker || group.name)];
  if (first && group.note) parts.push(el('p', { class: 'enc-note note' }, group.note));
  return parts;
}

function titleNode(text, tag = 'h2') {
  return el(tag, { class: 'enc-title', tabindex: '-1', 'aria-label': text }, text);
}

function textView(question) {
  const long = question.type === 'long';
  const field = el(long ? 'textarea' : 'input', {
    class: 'enc-input', id: 'encField', name: question.id, ...(long ? { rows: '5' } : { type: 'text', autocomplete: question.autocomplete || 'off' }),
    'aria-labelledby': 'encTitle', placeholder: 'Escriban aquí',
  });
  field.value = answers[question.id] || '';
  field.addEventListener('input', () => { answers[question.id] = field.value; save(); renderNav(); });
  return { body: [field], focus: field };
}

function choiceView(question) {
  const multi = question.type === 'multi';
  const list = el('div', { class: `enc-options${question.image ? ' is-wide' : ''}`, role: multi ? 'group' : 'radiogroup', 'aria-labelledby': 'encTitle' });
  const hint = el('p', { class: 'enc-limit note', role: 'status' }, multi && question.max ? `Elegidas: 0 / ${question.max}` : '');
  const chosen = () => (multi ? answers[question.id] || [] : answers[question.id]);
  const paint = () => {
    const value = chosen();
    list.querySelectorAll('.enc-opt').forEach((button) => {
      const on = multi ? value.includes(button.dataset.value) : value === button.dataset.value;
      button.setAttribute('aria-checked', String(on));
      if (multi) button.querySelector('.enc-key').textContent = on ? '[x]' : '[ ]';
    });
    if (multi && question.max) { hint.textContent = `Elegidas: ${value.length} / ${question.max}`; hint.classList.remove('error'); }
  };
  question.options.forEach((text, index) => {
    const label = optionParts(text);
    const button = el('button', {
      class: 'enc-opt', type: 'button', role: multi ? 'checkbox' : 'radio', 'aria-checked': 'false', 'data-value': text, 'data-index': index,
    }, el('span', { class: 'enc-key', 'aria-hidden': 'true' }, multi ? '[ ]' : `[${index + 1}]`), el('span', {}, label));
    button.addEventListener('click', () => pick(question, text, paint, hint));
    list.append(button);
  });
  paint();
  return { body: [list, ...(multi && question.max ? [hint] : [])], focus: null };
}

function scaleView(question) {
  const { min, max, low, high } = question.scale;
  const row = el('div', { class: 'enc-scale', role: 'radiogroup', 'aria-labelledby': 'encTitle' });
  for (let n = min; n <= max; n += 1) {
    const button = el('button', { class: 'enc-opt enc-pt', type: 'button', role: 'radio', 'aria-checked': String(answers[question.id] === String(n)), 'data-value': String(n), 'data-index': n - min }, String(n));
    button.addEventListener('click', () => pick(question, String(n), () => {
      row.querySelectorAll('.enc-pt').forEach((item) => item.setAttribute('aria-checked', String(item.dataset.value === answers[question.id])));
    }));
    row.append(button);
  }
  return { body: [row, el('div', { class: 'enc-ends note', 'aria-hidden': 'true' }, el('span', {}, `1 · ${low}`), el('span', {}, `${max} · ${high}`))], focus: null };
}

function pick(question, value, paint, hint) {
  if (question.type === 'multi') {
    const list = answers[question.id] || [];
    if (list.includes(value)) answers[question.id] = list.filter((item) => item !== value);
    else if (question.max && list.length >= question.max) {
      hint.textContent = `Ya eligieron ${question.max}: quiten una para cambiarla.`;
      hint.classList.add('error');
      return;
    } else answers[question.id] = [...list, value];
    paint();
    save();
    renderNav();
    return;
  }
  answers[question.id] = value;
  paint();
  save();
  renderNav();
  // Elegir una opción pasa a la siguiente pregunta; "Atrás" deja cambiarla.
  clearTimeout(timer);
  timer = setTimeout(() => go(1), reduced ? 120 : ADVANCE_MS);
}

function questionView(question) {
  const list = active();
  const body = question.type === 'text' || question.type === 'long' ? textView(question)
    : question.type === 'scale' ? scaleView(question) : choiceView(question);
  const title = titleNode(question.title);
  title.id = 'encTitle';
  const nodes = [
    ...header(question),
    title,
    ...(question.hint ? [el('p', { class: 'enc-hint note' }, question.hint)] : []),
    ...(question.image ? [el('img', { class: 'enc-img', src: imageUrl(question.image), alt: question.alt, width: String(question.size?.[0] || 739), height: String(question.size?.[1] || 462), decoding: 'async' })] : []),
    ...body.body,
  ];
  return { nodes, title, focus: body.focus, count: `${String(list.indexOf(question) + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`, ratio: list.indexOf(question) / list.length };
}

function introView() {
  const title = titleNode(INTRO.title, 'h1');
  title.id = 'encTitle';
  const nodes = [el('p', { class: 'enc-kicker' }, INTRO.kicker), title, el('p', { class: 'enc-lead lead' }, INTRO.text)];
  const actions = el('div', { class: 'actions' });
  if (resumeId) {
    actions.append(
      el('button', { class: 'btn btn-primary', type: 'button', onclick: () => start(true) }, 'Continuar'),
      el('button', { class: 'btn', type: 'button', onclick: () => start(false) }, 'Empezar de nuevo'),
    );
  } else {
    actions.append(el('button', { class: 'btn btn-primary', type: 'button', onclick: () => start(false) }, 'Empezar'));
  }
  nodes.push(actions, el('p', { class: 'note enc-meta' }, `${active().length} preguntas · unos 5 minutos`));
  return { nodes, title, focus: null, count: '00', ratio: 0 };
}

function outroView() {
  const title = titleNode(OUTRO.title, 'h1');
  title.id = 'encTitle';
  const nodes = [
    el('p', { class: 'enc-kicker' }, 'enviado'),
    title,
    el('p', { class: 'enc-lead lead' }, OUTRO.text),
    el('pre', { class: 'enc-ok', 'aria-hidden': 'true' }, '+--[ ok ]--------------------------+'),
    el('div', { class: 'actions' }, el('a', { class: 'btn btn-primary', href: '/' }, 'Ver el portfolio')),
  ];
  return { nodes, title, focus: null, count: 'ok', ratio: 1 };
}

// ---------- Pintado ----------
function bar(ratio) {
  const cells = 24;
  const filled = Math.round(ratio * cells);
  return [el('span', { class: 'enc-fill' }, '#'.repeat(filled)), '.'.repeat(cells - filled)];
}

function renderNav() {
  const nav = $('#encNav');
  nav.replaceChildren();
  const question = byId(current);
  if (!question) { nav.hidden = true; return; }
  nav.hidden = false;
  const list = active();
  const last = list.indexOf(question) === list.length - 1;
  const answered = isAnswered(question);
  const label = sending ? 'Enviando…' : last ? 'Enviar' : answered || question.required ? 'Siguiente' : 'Saltar';
  const next = el('button', { class: `btn ${answered || last ? 'btn-primary' : ''}`, type: 'button', onclick: () => go(1), disabled: sending || !canAdvance(question) }, label);
  nav.append(
    el('button', { class: 'btn', type: 'button', onclick: () => go(-1), disabled: sending }, '← Atrás'),
    el('span', { class: 'enc-keys note', 'aria-hidden': 'true' }, question.type === 'long' ? 'ctrl + enter ↵' : 'enter ↵'),
    next,
  );
  if (error) nav.append(el('p', { class: 'enc-error note error', role: 'alert' }, error));
}

function render() {
  const view = current === 'intro' ? introView() : current === 'outro' ? outroView() : questionView(byId(current));
  const step = el('div', { class: 'enc-step', 'data-dir': direction > 0 ? 'next' : 'back' }, ...view.nodes);
  $('#encStep').replaceChildren(step);
  $('#encCount').textContent = view.count;
  $('#encBar').replaceChildren(...bar(view.ratio));
  const progress = $('#encProgress');
  progress.setAttribute('aria-valuenow', String(Math.round(view.ratio * 100)));
  progress.hidden = false;
  renderNav();
  if (!reduced) decodeText(view.title, 520);
  (view.focus || view.title).focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: 'auto' });
}

// ---------- Teclado ----------
addEventListener('keydown', (event) => {
  if (event.altKey || sending) return;
  const question = byId(current);
  const typing = event.target.matches('input, textarea');
  if (typing) {
    const submitKey = event.key === 'Enter' && (event.target.tagName === 'INPUT' || event.ctrlKey || event.metaKey);
    if (submitKey && question && canAdvance(question)) { event.preventDefault(); go(1); }
    return;
  }
  if (event.ctrlKey || event.metaKey) return;
  if (current === 'intro') return;
  if (current === 'outro') return;
  if (/^\d$/.test(event.key) && question.options) {
    const index = event.key === '0' ? 9 : Number(event.key) - 1;
    $(`#encStep [data-index="${index}"]`)?.click();
  } else if (question.type === 'scale' && /^\d$/.test(event.key)) {
    $(`#encStep [data-value="${event.key}"]`)?.click();
  } else if (event.key === 'Enter' && !event.target.matches('button, a') && canAdvance(question)) {
    go(1);
  } else if (event.key === 'ArrowLeft') {
    go(-1);
  }
});

// ---------- Tema (el mismo botón del portfolio) ----------
function initThemeToggle() {
  const root = document.documentElement;
  const button = $('#themeToggle');
  const meta = $('meta[name="theme-color"]');
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    meta.content = dark ? '#000000' : '#ffffff';
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    sync();
    document.dispatchEvent(new CustomEvent('site:theme'));
  });
  sync();
}

$('#encFormLink').href = FORM_URL;
$('#year').textContent = String(new Date().getFullYear());
initThemeToggle();
restore();
render();
initGlass();
