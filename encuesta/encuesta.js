// La encuesta: una pregunta por pantalla. Entre secciones, la mascota hace una carga corta.
// Al final, Gemini (vía /api, donde vive la clave) analiza las respuestas y dibuja un concepto;
// todo se envía al Google Form original (preguntas.js tiene el id y el campo de cada pregunta).
import { decodeText } from '../js/decode.js';
import { initGlass } from '../js/glass.js';
import { QUESTIONS, INTRO, OUTRO, FORM_ACTION, ENTRY_ANALISIS, ENTRY_CONCEPTO, INTERLUDES, DEFAULT_INTERLUDE, ANALYSIS_LINES, groupOf, pagesFor } from './preguntas.js';
import { createMascot, setMood } from './mascota.js';
import { analyze, drawConcept, shrink, describe, toText } from './analisis.js';

const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STORE = 'encuesta-estilo-v1';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? Math.min(ms, 250) : ms));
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
let current = 'intro'; // 'intro' | id de pregunta | 'loader' | 'outro'
let direction = 1;
let busy = false; // mientras corre una carga o el envío, no se navega
let error = '';
let resumeId = null;
let loader = null; // { mascot, line, progress } de la carga que se está mostrando
let loaderStart = DEFAULT_INTERLUDE[0];
let result = null; // { analysis, picture, sent }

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
const sectionLines = (group) => INTERLUDES.find((item) => item.from === group)?.lines || DEFAULT_INTERLUDE;

async function go(delta) {
  if (busy) return;
  const list = ['intro', ...active().map((question) => question.id)];
  const index = list.indexOf(current);
  if (delta > 0 && index === list.length - 1) { finish(); return; }
  const next = list[index + delta];
  if (!next) return;
  error = '';
  const from = byId(current);
  const to = byId(next);
  // Al pasar a otra sección, la mascota hace una carga corta. Hacia atrás no.
  if (delta > 0 && from && to && from.group !== to.group) { await interlude(next, sectionLines(from.group)); return; }
  direction = delta;
  current = next;
  save();
  render();
}

async function interlude(next, lines) {
  busy = true;
  direction = 1;
  current = next;
  save();
  current = 'loader';
  loaderStart = lines[0];
  render();
  for (let index = 0; index < lines.length; index += 1) {
    setLine(...lines[index], (index + 1) / lines.length);
    await sleep(820);
  }
  current = next;
  busy = false;
  render();
}

function start(fromSaved) {
  direction = 1;
  if (!fromSaved) { answers = {}; resumeId = null; clearSaved(); }
  current = fromSaved && resumeId ? resumeId : active()[0].id;
  save();
  render();
}

// ---------- Envío y análisis ----------
function buildBody(analysis, concept) {
  const body = new URLSearchParams();
  for (const question of active()) {
    const value = answers[question.id];
    if (!isAnswered(question)) continue;
    if (question.type === 'multi') value.forEach((item) => body.append(`entry.${question.entry}`, item));
    else body.append(`entry.${question.entry}`, value.trim());
  }
  if (analysis && ENTRY_ANALISIS) body.set(`entry.${ENTRY_ANALISIS}`, toText(analysis));
  if (concept && ENTRY_CONCEPTO) body.set(`entry.${ENTRY_CONCEPTO}`, concept);
  body.set('pageHistory', pagesFor(answers.tipo).join(','));
  body.set('fvv', '1');
  return body;
}

// Google Forms no responde con CORS: la petición sale igual y la respuesta es opaca.
async function sendForm(analysis, concept) {
  try {
    await fetch(FORM_ACTION, { method: 'POST', mode: 'no-cors', body: buildBody(analysis, concept) });
    return true;
  } catch {
    return false;
  }
}

async function finish() {
  busy = true;
  error = '';
  direction = 1;
  current = 'loader';
  loaderStart = [ANALYSIS_LINES.read, 'think'];
  render();

  let analysis = null;
  let picture = '';
  let concept = '';
  try { analysis = await analyze(describe(active(), answers)); } catch (problem) { console.warn('analizar', problem); }
  if (analysis) {
    setLine(ANALYSIS_LINES.colors, 'colors', 0.35);
    await sleep(1100);
    setLine(ANALYSIS_LINES.draw, 'draw', 0.6);
    const slow = setTimeout(() => setLine(ANALYSIS_LINES.draw2, 'draw', 0.78), 10000);
    try {
      const image = await drawConcept(analysis.prompt_imagen);
      picture = `data:${image.mime};base64,${image.data}`;
      concept = await shrink(image).catch(() => '');
    } catch (problem) { console.warn('concepto', problem); }
    clearTimeout(slow);
  }
  setLine(ANALYSIS_LINES.send, 'draw', 0.92);
  const sent = await sendForm(analysis, concept);
  if (sent) clearSaved();
  result = { analysis, picture, sent, concept };
  busy = false;
  current = 'outro';
  render();
}

async function resend() {
  if (busy) return;
  busy = true;
  result.sent = await sendForm(result.analysis, result.concept);
  if (result.sent) clearSaved();
  busy = false;
  render();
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
  const nodes = [
    el('p', { class: 'enc-kicker' }, INTRO.kicker),
    el('div', { class: 'enc-hero' }, createMascot('idle'), el('div', {}, title, el('p', { class: 'enc-lead lead' }, INTRO.text))),
  ];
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

// Los colores de la paleta que eligieron: la pantalla de la laptop de Boxel los muestra al "ver colores".
const palette = () => {
  const question = byId('colores');
  return question.swatches?.[question.options.indexOf(answers.colores)] || [];
};

function loaderView() {
  const mascot = createMascot(loaderStart[1], palette());
  const line = el('p', { class: 'enc-line', role: 'status' }, loaderStart[0]);
  const progress = el('p', { class: 'enc-loadbar', 'aria-hidden': 'true' }, ...bar(0.05));
  loader = { mascot, line, progress };
  return { nodes: [el('div', { class: 'enc-loader' }, mascot, line, progress)], title: null, focus: null, keep: true };
}

function setLine(text, mood, ratio) {
  if (!loader) return;
  loader.line.textContent = text;
  if (!reduced) decodeText(loader.line, 420);
  setMood(loader.mascot, mood);
  loader.progress.replaceChildren(...bar(ratio));
}

const section = (heading, ...children) => el('section', { class: 'enc-block' }, el('h3', { class: 'sub-h' }, heading), ...children);
const pair = (label, value) => (value ? el('div', {}, el('dt', {}, label), el('dd', {}, value)) : null);

function resultView(analysis, picture) {
  const title = titleNode('Así veo su web', 'h1');
  title.id = 'encTitle';
  const nodes = [
    el('p', { class: 'enc-kicker' }, 'su hoja de diseño'),
    el('div', { class: 'enc-hero' }, createMascot('happy', palette()), el('div', {}, title, el('p', { class: 'enc-lead lead' }, analysis.resumen))),
  ];
  if (picture) {
    nodes.push(el('figure', { class: 'enc-concept' },
      el('img', { src: picture, alt: 'Concepto de cómo se vería la página de inicio de su web, generado con IA.' }),
      el('figcaption', { class: 'note' }, 'Concepto hecho con IA: una idea de por dónde ir, no el diseño final.')));
  }
  nodes.push(
    section('Colores', el('ul', { class: 'enc-swatches' }, ...analysis.paleta.map((color) => el('li', {},
      el('span', { class: 'enc-chip', style: `background:${color.hex}`, 'aria-hidden': 'true' }),
      el('div', {}, el('strong', {}, `${color.nombre} `), el('code', {}, color.hex), el('p', { class: 'note' }, color.porque)))))),
    section('Letras y estilo', el('dl', { class: 'panel kv' },
      pair('títulos', analysis.tipografia.titulos), pair('texto', analysis.tipografia.texto),
      pair('se parece a', analysis.estilo.referencia), pair('botones', analysis.estilo.botones), pair('esquinas', analysis.estilo.esquinas),
      pair('imágenes', analysis.estilo.imagenes), pair('movimiento', analysis.estilo.movimiento), pair('tema', analysis.tema)),
    el('p', { class: 'note' }, [analysis.tipografia.porque, analysis.estilo.porque].filter(Boolean).join(' '))),
    section('Por qué', el('ul', { class: 'enc-why' }, ...analysis.por_que.map((item) => el('li', {}, item)))),
    section('Secciones de la página', el('ul', { class: 'chips' }, ...analysis.estructura.map((item) => el('li', {}, item)))),
  );
  return { nodes, title };
}

function outroView() {
  const analysis = result?.analysis;
  const view = analysis ? resultView(analysis, result.picture) : (() => {
    const title = titleNode(OUTRO.title, 'h1');
    title.id = 'encTitle';
    return { nodes: [
      el('p', { class: 'enc-kicker' }, 'enviado'),
      el('div', { class: 'enc-hero' }, createMascot('happy', palette()), el('div', {}, title, el('p', { class: 'enc-lead lead' }, OUTRO.text))),
    ], title };
  })();
  const actions = el('div', { class: 'actions' }, el('a', { class: 'btn btn-primary', href: '/' }, 'Ver el portfolio'));
  if (result && !result.sent) {
    actions.prepend(el('button', { class: 'btn', type: 'button', onclick: resend, disabled: busy }, 'Reintentar el envío'));
    view.nodes.push(el('p', { class: 'enc-error note error', role: 'alert' }, 'No se pudieron enviar sus respuestas. Revisen la conexión y reintenten.'));
  } else {
    view.nodes.push(el('p', { class: 'note' }, analysis ? 'Ya recibí sus respuestas y esta hoja de diseño.' : 'Ya recibí sus respuestas.'));
  }
  view.nodes.push(actions);
  return { ...view, focus: null, count: 'ok', ratio: 1 };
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
  const label = last ? 'Enviar' : answered || question.required ? 'Siguiente' : 'Saltar';
  const next = el('button', { class: `btn ${answered || last ? 'btn-primary' : ''}`, type: 'button', onclick: () => go(1), disabled: !canAdvance(question) }, label);
  nav.append(
    el('button', { class: 'btn', type: 'button', onclick: () => go(-1) }, '← Atrás'),
    el('span', { class: 'enc-keys note', 'aria-hidden': 'true' }, question.type === 'long' ? 'ctrl + enter ↵' : 'enter ↵'),
    next,
  );
  if (error) nav.append(el('p', { class: 'enc-error note error', role: 'alert' }, error));
}

function render() {
  const view = current === 'intro' ? introView() : current === 'outro' ? outroView() : current === 'loader' ? loaderView() : questionView(byId(current));
  const step = el('div', { class: 'enc-step', 'data-dir': direction > 0 ? 'next' : 'back' }, ...view.nodes);
  $('#encStep').replaceChildren(step);
  // La carga no cambia el avance: se queda donde estaba.
  if (!view.keep) {
    $('#encCount').textContent = view.count;
    $('#encBar').replaceChildren(...bar(view.ratio));
    $('#encProgress').setAttribute('aria-valuenow', String(Math.round(view.ratio * 100)));
  }
  renderNav();
  if (view.title) {
    if (!reduced) decodeText(view.title, 520);
    (view.focus || view.title).focus({ preventScroll: true });
  }
  scrollTo({ top: 0, behavior: 'auto' });
}

// ---------- Teclado ----------
addEventListener('keydown', (event) => {
  if (event.altKey || busy) return;
  const question = byId(current);
  const typing = event.target.matches('input, textarea');
  if (typing) {
    const submitKey = event.key === 'Enter' && (event.target.tagName === 'INPUT' || event.ctrlKey || event.metaKey);
    if (submitKey && question && canAdvance(question)) { event.preventDefault(); go(1); }
    return;
  }
  if (event.ctrlKey || event.metaKey) return;
  if (current === 'intro') return;
  if (current === 'outro' || current === 'loader') return;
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

$('#year').textContent = String(new Date().getFullYear());
initThemeToggle();
restore();
render();
initGlass();
