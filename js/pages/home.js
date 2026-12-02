import { initShell } from '../shell/shell.js';
import { initDotMatrix } from '../dotmatrix.js';

// Los enlaces del sitio de una sola página siguen funcionando.
const OLD = {
  cotizar: '/encuesta/', contacto: '/encuesta/', agencia: '/agencia/', cleargrade: '/cleargrade/',
  'sobre-mi': '/sobre-mi/', setup: '/sobre-mi/#setup', stack: '/sobre-mi/#stack', recomiendo: '/sobre-mi/#recomiendo', blog: '/sobre-mi/#blog',
};
const hash = location.hash.slice(1);
const target = hash.startsWith('post-') ? `/sobre-mi/#${hash}` : OLD[hash];
if (target) location.replace(target);

initShell();
initDotMatrix(document.getElementById('dotmatrix'));
