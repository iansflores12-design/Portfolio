// Portada de los casos: video en bucle sin audio, color que sigue al video y efecto al bajar.
import { initShell } from '../shell/shell.js';
import { getLang } from '../i18n.js';
import { initSplit } from '../ui/split.js';

initShell();
initSplit();

const stage = document.querySelector('.stage');
const video = stage.querySelector('video');
const toggle = stage.querySelector('.stage-toggle');
const header = document.querySelector('.topbar');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const portrait = matchMedia('(max-aspect-ratio: 1/1)');
let wanted = !reduced; // lo que pidió la persona: reproducir o pausa
let progress = 0;
let sample = null; // { color, light }

// La barra de arriba ocupa sitio: la portada mide lo que queda de pantalla.
const measure = () => stage.style.setProperty('--bar', `${header.offsetHeight}px`);

// El color de fondo es la mediana del borde del cuadro: una tarjeta que cruza no lo altera.
const canvas = document.createElement('canvas');
canvas.width = 32;
canvas.height = 18;
const ctx = canvas.getContext('2d', { willReadFrequently: true });
function readFrame() {
  if (video.readyState < 2) return;
  ctx.drawImage(video, 0, 0, 32, 18);
  const { data } = ctx.getImageData(0, 0, 32, 18);
  const edge = [[], [], []];
  for (let y = 0; y < 18; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      if (x > 0 && x < 31 && y > 0 && y < 17) continue;
      for (let c = 0; c < 3; c += 1) edge[c].push(data[(y * 32 + x) * 4 + c]);
    }
  }
  const [r, g, b] = edge.map((values) => values.sort((m, n) => m - n)[values.length >> 1]);
  sample = [r, g, b];
  paint();
}

const isLight = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b > 128;
const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));

// Portada y barra usan exactamente el mismo color, así no hay corte entre ellas ni al bajar.
function paint() {
  const onStage = stage.getBoundingClientRect().bottom > header.offsetHeight;
  header.classList.toggle('on-stage', onStage);
  const body = getComputedStyle(document.body);
  const token = (name) => body.getPropertyValue(name).trim();
  const from = sample ?? hex(token('--video-bg'));
  const page = hex(token('--bg'));
  // El color pasa al de la página solo al final, cuando el video ya no se ve.
  const fade = Math.min(Math.max(progress * 2.5 - 1.5, 0), 1);
  const mixed = from.map((value, i) => Math.round(value + (page[i] - value) * fade));
  const light = isLight(mixed);
  stage.style.setProperty('--sample', `rgb(${from.join(' ')})`);
  stage.style.setProperty('--ink', token(light ? '--ink-on-light' : '--ink-on-dark'));
  const neutral = light ? '#181818' : '#ffffff';
  const values = { '--bg': `rgb(${mixed.join(' ')})`, '--fg': neutral, '--muted': neutral };
  for (const [name, value] of Object.entries(values)) {
    if (onStage) header.style.setProperty(name, value);
    else header.style.removeProperty(name);
  }
}

function loop() {
  if (video.paused) return;
  readFrame();
  setTimeout(() => requestAnimationFrame(loop), 120);
}

const sync = () => { toggle.textContent = video.paused ? '▶' : 'II'; };
const play = () => { if (wanted) video.play().catch(sync); };

function load() {
  const base = (portrait.matches && video.dataset.portrait) || video.getAttribute(getLang() === 'en' ? 'data-en-src' : 'data-es');
  if (video.dataset.current === base) return;
  video.dataset.current = base;
  video.muted = true;
  video.poster = `${base}.jpg`;
  video.src = `${base}.mp4`;
  play();
}

function scroll() {
  const run = stage.offsetHeight - stage.firstElementChild.offsetHeight;
  progress = !reduced && run > 0 ? Math.min(Math.max((header.offsetHeight - stage.getBoundingClientRect().top) / run, 0), 1) : 0;
  stage.style.setProperty('--p', progress.toFixed(3));
  paint();
}

toggle.addEventListener('click', () => {
  wanted = video.paused;
  if (wanted) play(); else video.pause();
});
video.addEventListener('loadedmetadata', () => stage.style.setProperty('--ratio', String(video.videoWidth / video.videoHeight)));
video.addEventListener('loadeddata', readFrame);
video.addEventListener('seeked', readFrame);
video.addEventListener('play', () => { sync(); loop(); });
video.addEventListener('pause', sync);
document.addEventListener('site:lang', load);
document.addEventListener('site:theme', paint);
portrait.addEventListener('change', load);
addEventListener('scroll', scroll, { passive: true });
addEventListener('resize', () => { measure(); scroll(); });

// Fuera de pantalla no se decodifica.
new IntersectionObserver(([entry]) => { if (entry.isIntersecting) play(); else video.pause(); }).observe(stage);

measure();
scroll();
load();
sync();
