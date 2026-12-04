// Idioma, balanza que sigue el scroll, entrada por mitades, consulta y panel (todo local).
const $ = (s) => document.querySelector(s);
const KEY = 'sbh-requests';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let lang = 'en';
let market = 'us';
try { lang = localStorage.getItem('sbh-lang') || 'en'; market = localStorage.getItem('sbh-market') || 'us'; } catch {}
// ?pais=hn abre directo la versión de Honduras (para mandar el enlace a un cliente).
if (new URLSearchParams(location.search).get('pais') === 'hn') {
  market = 'hn';
  lang = 'es';
  try { localStorage.setItem('sbh-market', market); localStorage.setItem('sbh-lang', lang); } catch {}
}
const L = (en, es) => (lang === 'es' ? es : en);
function applyLang() {
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll('[data-es]')) {
    node.dataset.en ??= node.textContent;
    const hn = market === 'hn' && node.dataset.hnEn !== undefined;
    node.textContent = hn ? (lang === 'es' ? node.dataset.hnEs : node.dataset.hnEn) : lang === 'es' ? node.dataset.es : node.dataset.en;
  }
  $('.lang').textContent = lang === 'es' ? 'EN' : 'ES';
  for (const b of document.querySelectorAll('[data-market]')) b.setAttribute('aria-pressed', String(b.dataset.market === market));
}
// Cada país trae sus servicios y datos; Honduras arranca en español.
for (const b of document.querySelectorAll('[data-market]')) {
  b.addEventListener('click', () => {
    market = b.dataset.market;
    lang = market === 'hn' ? 'es' : 'en';
    try { localStorage.setItem('sbh-market', market); localStorage.setItem('sbh-lang', lang); } catch {}
    applyLang();
    renderRequests();
  });
}
$('.lang').addEventListener('click', () => {
  lang = lang === 'es' ? 'en' : 'es';
  try { localStorage.setItem('sbh-lang', lang); } catch {}
  applyLang();
  renderRequests();
});

// Balanza: se inclina hacia el lado donde está la información de la sección en pantalla.
const sections = [...document.querySelectorAll('.split[data-weight]')];
const big = $('.balance svg');
if (big) {
  const mini = big.cloneNode(true);
  $('.mini-balance').append(mini);
  const sets = [big, mini].map((svg) => ({ beam: svg.querySelector('#beam'), left: svg.querySelector('#panL'), right: svg.querySelector('#panR') }));
  mini.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  const spine = $('.spine i');
  let angle = 0;
  let target = 0;
  let frame = 0;
  const draw = () => {
    angle += (target - angle) * (reduced ? 1 : 0.12);
    const rad = (angle * Math.PI) / 180;
    const dx = 70 - 70 * Math.cos(rad);
    const dy = 70 * Math.sin(rad);
    for (const s of sets) {
      s.beam.setAttribute('transform', `rotate(${angle} 100 40)`);
      s.left.setAttribute('transform', `translate(${dx} ${-dy})`);
      s.right.setAttribute('transform', `translate(${-dx} ${dy})`);
    }
    frame = Math.abs(target - angle) > 0.05 ? requestAnimationFrame(draw) : 0;
  };
  const measure = () => {
    const middle = innerHeight / 2;
    let total = 0;
    let weights = 0;
    for (const section of sections) {
      const box = section.getBoundingClientRect();
      const near = Math.max(0, 1 - Math.abs(box.top + box.height / 2 - middle) / box.height);
      total += near * Number(section.dataset.weight);
      weights += near;
    }
    target = weights ? (total / weights) * 16 : 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (spine) spine.style.transform = `scaleY(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    if (!frame) frame = requestAnimationFrame(draw);
  };
  addEventListener('scroll', measure, { passive: true });
  addEventListener('resize', measure);
  measure();
}

if (!reduced) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });
  sections.slice(1).forEach((s) => { s.classList.add('pre'); observer.observe(s); });
}

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

const form = $('#intake');
if (form) {
  const steps = [...form.querySelectorAll('fieldset')];
  const back = form.querySelector('[data-back]');
  const status = form.querySelector('.status');
  let step = 0;
  form.elements.day.min = new Date().toLocaleDateString('en-CA');
  const show = (n) => {
    step = n;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    form.querySelectorAll('.progress li').forEach((li, i) => li.classList.toggle('on', i <= n));
    back.hidden = n === 0;
  };
  back.addEventListener('click', () => show(step - 1));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (![...steps[step].querySelectorAll('input, textarea')].every((f) => f.reportValidity())) return;
    if (step < steps.length - 1) { show(step + 1); return; }
    const data = Object.fromEntries(new FormData(form));
    try { localStorage.setItem(KEY, JSON.stringify([{ ...data, at: new Date().toISOString() }, ...read()].slice(0, 20))); } catch {}
    form.reset();
    show(0);
    status.textContent = L('Saved. See it in the office panel (link below).', 'Guardado. Véalo en el panel del despacho (enlace abajo).');
  });
  show(0);
}

function renderRequests() {
  const box = $('#requests');
  if (!box) return;
  const list = read();
  box.replaceChildren(...(list.length ? list : [null]).map((item) => {
    const card = document.createElement('article');
    card.className = 'request';
    if (!item) { card.textContent = L('No requests yet. Send one from the consultation page.', 'Aún no hay solicitudes. Envíe una desde la página de consulta.'); return card; }
    const title = document.createElement('strong');
    title.textContent = `${item.name} · ${item.phone}`;
    const meta = document.createElement('p');
    meta.textContent = `${item.area} · ${item.urgency} · ${item.day} · ${item.mode}`;
    const story = document.createElement('p');
    story.textContent = item.story;
    card.append(title, meta, story);
    return card;
  }));
}
$('#clear')?.addEventListener('click', () => { try { localStorage.removeItem(KEY); } catch {} renderRequests(); });

applyLang();
renderRequests();
