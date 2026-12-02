// Avisos flotantes estilo "Sileo": máximo 2 a la vez, cada tema con enfriamiento y botón de pausa.
import { loc } from '../i18n.js';

const MAX = 2;
const LIFE = 6000;
const COOLDOWN = 45000;
const last = new Map();
let stack = null;
let paused = false;
try { paused = localStorage.getItem('toasts') === 'off'; } catch {}

export const toastsPaused = () => paused;

export function setToastsPaused(next) {
  paused = next;
  try { localStorage.setItem('toasts', next ? 'off' : 'on'); } catch {}
  if (next) stack?.replaceChildren();
}

export function toast(key, message, { force = false } = {}) {
  if (!force && paused) return;
  const now = Date.now();
  if (!force && now - (last.get(key) ?? -Infinity) < COOLDOWN) return;
  last.set(key, now);
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toasts';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.append(stack);
  }
  while (stack.children.length >= MAX) stack.firstElementChild.remove();
  const node = document.createElement('div');
  node.className = 'toast';
  const text = document.createElement('p');
  text.textContent = loc(message);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', loc({ es: 'Cerrar aviso', en: 'Dismiss' }));
  const time = document.createElement('i');
  time.style.animationDuration = `${LIFE}ms`;
  node.append(text, close, time);
  stack.append(node);
  const timer = setTimeout(() => node.remove(), LIFE);
  close.addEventListener('click', () => { clearTimeout(timer); node.remove(); });
}
