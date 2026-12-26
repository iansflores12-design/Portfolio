// Película 3D: 180 cuadros prerenderizados en Blender (tools/seo-geo) que avanzan con el scroll.
import { initShell } from '../shell/shell.js';

initShell();

const TOTAL = 180;
const KEEP = 26; // cuadros descodificados a la vez; los 180 en memoria pesarían cerca de 1 GB
const film = document.querySelector('.film');
const pin = film.querySelector('.film-pin');
const canvas = film.querySelector('.film-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const header = document.querySelector('.topbar');
const beats = [...film.querySelectorAll('[data-beat]')].map((el) => ({ el, range: el.dataset.beat.split(',').map(Number) }));
const layers = [...film.querySelectorAll('[data-layer]')];
const wide = matchMedia('(min-aspect-ratio: 7/5)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let run = 0; // cambia al girar la pantalla: lo que llegue de la tanda anterior se descarta
let blobs = [];
let bitmaps = new Map();
let decoding = new Set();
let current = 0; // cuadro en pantalla, con decimales
let drawn = -1;
let raf = 0;
let on = false;

const url = (i) => `/assets/seo-geo/${wide.matches ? 'd' : 'm'}/${String(i).padStart(3, '0')}.webp`;

// Primero uno de cada 16, luego los intermedios: se puede bajar desde el primer segundo.
const order = [];
for (let step = 16; step >= 1; step /= 2) for (let i = 0; i < TOTAL; i += step) if (!order.includes(i)) order.push(i);

function load() {
  const id = (run += 1);
  for (const b of bitmaps.values()) b.close();
  blobs = []; bitmaps = new Map(); decoding = new Set(); drawn = -1;
  const queue = [...order];
  const worker = async () => {
    while (queue.length && id === run) {
      const i = queue.shift();
      try {
        const res = await fetch(url(i));
        if (!res.ok) continue;
        const blob = await res.blob();
        if (id !== run) return;
        blobs[i] = blob;
        wake();
      } catch { /* sin este cuadro se dibuja el vecino más cercano */ }
    }
  };
  for (let n = 0; n < 6; n += 1) worker();
}

async function decode(i) {
  if (!blobs[i] || bitmaps.has(i) || decoding.has(i)) return;
  const id = run;
  decoding.add(i);
  try {
    const bitmap = await createImageBitmap(blobs[i]);
    if (id !== run) { bitmap.close(); return; }
    bitmaps.set(i, bitmap);
    if (bitmaps.size > KEEP) {
      const far = [...bitmaps.keys()].sort((a, b) => Math.abs(b - current) - Math.abs(a - current))[0];
      bitmaps.get(far).close();
      bitmaps.delete(far);
    }
    wake();
  } catch { blobs[i] = undefined; } finally { if (id === run) decoding.delete(i); }
}

function nearest(has, at) {
  for (let d = 0; d < TOTAL; d += 1) {
    if (has(at - d)) return at - d;
    if (has(at + d)) return at + d;
  }
  return -1;
}

const target = () => {
  const room = film.offsetHeight - pin.offsetHeight;
  const passed = pin.getBoundingClientRect().top - film.getBoundingClientRect().top;
  return Math.min(Math.max(passed / room, 0), 1) * (TOTAL - 1);
};

// Cada mensaje sube con el scroll, se queda fijo mientras dura su tramo y se va al mismo ritmo.
// Usa la posición exacta del scroll, sin suavizar: el texto va pegado al dedo.
const FADE = 7; // cuadros que tarda en entrar o salir
function text(frame) {
  const step = (film.offsetHeight - pin.offsetHeight) / (TOTAL - 1); // píxeles de scroll por cuadro
  for (const { el, range: [from, to] } of beats) {
    const off = frame < from ? from - frame : frame > to ? to - frame : 0;
    const shown = Math.max(1 - Math.abs(off) / FADE, 0);
    el.style.opacity = shown;
    el.style.transform = `translate3d(0, ${(off * step).toFixed(1)}px, 0)`;
    el.style.visibility = shown > 0 ? 'visible' : 'hidden';
    el.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
  }
  const active = layers.findLast((l) => frame >= Number(l.dataset.layer)) ?? layers[0];
  for (const l of layers) l.classList.toggle('now', l === active);
}

function tick() {
  raf = 0;
  if (!on) return;
  const goal = target();
  const gap = goal - current;
  current = Math.abs(gap) < 0.05 ? goal : current + gap * 0.18;
  const at = Math.round(current);
  const ahead = Math.sign(gap);
  decode(nearest((i) => blobs[i], at));
  for (let n = 1; n <= 8; n += 1) { decode(at + n * (ahead || 1)); if (n < 4) decode(at - n * (ahead || 1)); }
  const show = nearest((i) => bitmaps.has(i), at);
  if (show >= 0 && show !== drawn) {
    const image = bitmaps.get(show);
    if (canvas.width !== image.width || canvas.height !== image.height) { canvas.width = image.width; canvas.height = image.height; }
    ctx.drawImage(image, 0, 0);
    drawn = show;
  }
  text(goal);
  if (current !== goal) wake();
}
function wake() { if (!raf && on) raf = requestAnimationFrame(tick); }

const paintBar = () => header.classList.toggle('on-film', film.getBoundingClientRect().bottom > header.offsetHeight);
const measure = () => film.style.setProperty('--bar', `${header.offsetHeight}px`);

function mode() {
  const next = !reduced.matches && !navigator.connection?.saveData;
  if (next === on) return;
  on = next;
  film.classList.toggle('on', on);
  if (!on) for (const { el } of beats) el.removeAttribute('style');
  if (on) { measure(); current = target(); load(); wake(); } else run += 1;
  paintBar();
}

addEventListener('scroll', () => { paintBar(); wake(); }, { passive: true });
addEventListener('resize', () => { measure(); paintBar(); wake(); });
wide.addEventListener('change', () => { if (on) load(); });
reduced.addEventListener('change', mode);
mode();
paintBar();
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
