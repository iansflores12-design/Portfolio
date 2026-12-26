// Genera las texturas del teléfono y sus capas. Uso (con el sitio servido en :4173):
//   node tools/seo-geo/pantallas.js <carpeta de salida>
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2];
const W = 360, H = 803; // 1280 × 2856, la proporción del Pixel 11 Pro
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">';
const page = (css, body) => `<!doctype html><html lang="es"><meta charset="utf-8">${FONT}<style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;background:#0c0c0d;color:#f5f5f5;font:400 15px/1.45 'Google Sans',sans-serif}
.st{display:flex;justify-content:space-between;padding:15px 30px 0;font-weight:500;font-size:14.5px;height:52px}.st svg{height:14px;margin-top:3px}.nav{position:absolute;left:50%;bottom:9px;width:112px;height:4px;margin-left:-56px;border-radius:4px;background:#e8e8e8}${css}</style><body>${body}</body></html>`;
const st = '<div class="st"><span>9:30</span><svg viewBox="0 0 58 16" fill="#f5f5f5"><path d="M10 15 0 4.6a14.2 14.2 0 0 1 20 0Z"/><path d="M40 1v14H26Z"/><rect x="48" y="0" width="4" height="2" rx=".6"/><rect x="45.5" y="1.6" width="9" height="14" rx="2"/></svg></div><div class="nav"></div>';
const img = (n) => `http://localhost:4173/demos/salud/img/${n}.webp`;

const res = (t, s, u, on, pic) => `<div class="r ${on ? 'on' : ''}"><div><small>${u}</small><h3>${t}</h3><p>${s}</p></div>${pic ? `<img src="${img(pic)}">` : ''}</div>`;
const search = page(`
.q{margin:6px 16px 14px;padding:14px 18px;border-radius:28px;background:#1d1d1f;border:1px solid #38383b;font-size:17px;font-weight:500;display:flex;gap:12px;align-items:center}
.map{margin:0 16px;height:176px;border-radius:20px;background:#161a18;position:relative;overflow:hidden}
.map svg{width:100%;height:100%}
.r{margin:12px 16px 0;padding:14px 16px;border-radius:18px;background:#141416;display:flex;gap:12px;color:#8d8d92}
.r.on{background:#f5f5f5;color:#444}.r.on h3{color:#0b0b0b}.r h3{font-size:18px;line-height:1.2;font-weight:600;color:#bdbdc2;margin:3px 0 4px;letter-spacing:-.02em}.r p{font-size:13.5px;line-height:1.35}.r small{font-size:12px}.r div{flex:1}.r img{width:86px;height:86px;object-fit:cover;border-radius:12px}
.a{display:flex;gap:8px;margin:12px 16px 0}.a b{flex:1;text-align:center;padding:12px 0;border-radius:24px;background:#d9ab43;color:#0b0b0b;font-weight:600}.a b+b{background:#26262a;color:#fff}`,
`${st}<div class="q"><svg width="19" height="19" fill="none" stroke="#9a9aa0" stroke-width="2.4"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>barbería cerca de mí</div>
<div class="map"><svg viewBox="0 0 328 176" fill="none"><g stroke="#2a302d" stroke-width="9"><path d="M-10 60 340 20M-10 130 340 96M60-10 90 190M170-10 196 190M270-10 292 190"/></g><g stroke="#232826" stroke-width="4"><path d="M-10 95 340 60M-10 166 340 134M115-10 142 190M225-10 246 190"/></g><path d="M178 112c-22-26-28-36-28-48a28 28 0 1 1 56 0c0 12-6 22-28 48Z" fill="#d9ab43"/><circle cx="178" cy="64" r="10" fill="#0b0b0b"/><g fill="#5a625e"><circle cx="75" cy="46" r="7"/><circle cx="280" cy="112" r="7"/><circle cx="110" cy="142" r="7"/></g></svg></div>
${res('Barbería Brisa', 'Fades, tijera y navaja. Abierto ahora, cierra a las 6:00 p. m.', 'Little Havana, Miami', 1, 'corte-13')}
<div class="a"><b>Reservar</b><b>Llamar</b></div>
${res('Otra barbería', 'Sin horario ni página web', 'Miami')}${res('Otra barbería más', 'Horario sin confirmar', 'Miami')}`);

const ai = page(`
.u{margin:14px 18px 0 60px;padding:14px 17px;border-radius:22px 22px 6px 22px;background:#29292d;font-size:16.5px;line-height:1.38}
.g{padding:26px 22px 0;font-size:18px;line-height:1.5}.g b{font-weight:600;color:#fff}.g p+p{margin-top:14px}.g{color:#c9c9ce}
.c{display:inline-block;padding:1px 9px;border-radius:12px;background:#d9ab43;color:#0b0b0b;font-size:12.5px;font-weight:600;vertical-align:2px}
.s{margin:20px 18px 0;border-radius:20px;background:#17171a;overflow:hidden}.s img{width:100%;height:136px;object-fit:cover;object-position:50% 30%;display:block}.s div{padding:13px 17px 15px}.s small{color:#96969c;font-size:12.5px}.s h3{font-size:18px;font-weight:600;letter-spacing:-.02em}
.i{position:absolute;left:18px;right:18px;bottom:32px;padding:14px 18px;border-radius:26px;background:#1d1d1f;color:#85858b}`,
`${st}<div class="u">¿Qué barbería en Little Havana atiende en español y abre el domingo?</div>
<div class="g"><p><b>Barbería Brisa</b> atiende en español e inglés, de martes a domingo. <span class="c">1</span></p><p>Puedes elegir barbero, día y hora en su página. <span class="c">1</span></p></div>
<div class="s"><img src="${img('hero')}"><div><small>1 · Fuente citada</small><h3>Barbería Brisa</h3></div></div><div class="i">Pregunta algo más</div>`);

const structure = page(`body{background:#101114}.b{position:absolute;left:22px;right:22px;border:1.5px solid #5d6068;border-radius:14px;padding:10px 14px;color:#8d9099;font:500 13px 'JetBrains Mono'}.b b{display:block;font:600 27px/1.12 'Google Sans';letter-spacing:-.03em;color:#fff;margin-top:5px}.b.m b{font-size:19px}i{display:block;height:7px;border-radius:4px;background:#3a3c43;margin-top:10px}`,
`<div class="b" style="top:44px;height:56px">nav</div><div class="b" style="top:116px;height:206px;border-color:#fff;border-width:2px">h1<b>Barbería en Little Havana, Miami</b><i></i><i style="width:85%"></i><i style="width:60%"></i></div>
<div class="b m" style="top:338px;height:112px">h2<b>Servicios y precios</b><i></i><i style="width:70%"></i></div><div class="b m" style="top:466px;height:112px">h2<b>Horario y dirección</b><i></i><i style="width:55%"></i></div><div class="b m" style="top:594px;height:112px">h2<b>Preguntas frecuentes</b><i></i><i style="width:78%"></i></div>`);

const k = (a, b) => `  <u>"${a}"</u>: <b>"${b}"</b>,\n`;
const data = page(`body{background:#0e0f0e}pre{padding:50px 24px;font:500 15.5px/1.86 'JetBrains Mono';color:#7d827e;white-space:pre-wrap}u{text-decoration:none;color:#c4c8c5}b{font-weight:500;color:#e9bb52}`,
`<pre>{\n${k('@type', 'HairSalon')}${k('name', 'Barbería Brisa')}  <u>"address"</u>: {\n  ${k('addressLocality', 'Miami')}  ${k('addressRegion', 'FL')}  },\n  <u>"openingHours"</u>:\n    <b>"Tu-Su 10:00-18:00"</b>,\n  <u>"knowsLanguage"</u>:\n    [<b>"es"</b>, <b>"en"</b>],\n  <u>"makesOffer"</u>: [\n    <b>"Fade"</b>,\n    <b>"Tijera"</b>,\n    <b>"Navaja"</b>\n  ]\n}</pre>`);

const profile = page(`body{background:#121211}.h{height:300px;background:url(${img('hero')}) 60% 25%/cover}.p{padding:24px}h2{font-size:31px;line-height:1.1;letter-spacing:-.035em;font-weight:600}dl{margin-top:20px;display:grid;gap:17px}dt{color:#8f8f88;font-size:13.5px}dd{margin:0;font-size:18px;font-weight:500}`,
`<div class="h"></div><div class="p"><h2>Barbería Brisa</h2><dl><div><dt>Dirección</dt><dd>Little Havana, Miami</dd></div><div><dt>Horario</dt><dd>Martes a domingo</dd></div><div><dt>Idiomas</dt><dd>Español e inglés</dd></div><div><dt>Citas</dt><dd>Reserva en línea</dd></div></dl></div>`);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const shot = async (name, html) => {
    const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
    // La página se sirve desde el mismo origen para que las fotos carguen.
    await p.goto('http://localhost:4173/robots.txt'); await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
  };
  await Promise.all(Object.entries({ busqueda: search, ia: ai, estructura: structure, datos: data, ficha: profile }).map((e) => shot(...e)));
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
  await p.goto('http://localhost:4173/demos/salud/?lang=es', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '#aviso{height:44px;visibility:hidden}' });
  await p.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<i style="position:fixed;z-index:99;left:50%;bottom:9px;width:112px;height:4px;margin-left:-56px;border-radius:4px;background:#e8e8e8"></i>'));
  await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/web.png` });
  // Silueta del logo como polilíneas para extruirla en Blender.
  const svg = fs.readFileSync(`${__dirname}/../../assets/tree.svg`, 'utf8');
  await p.setContent(svg);
  const polys = await p.evaluate(() => document.querySelector('path').getAttribute('d').split(/(?=M)/).filter((s) => s.trim()).map((d) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d);
    const L = el.getTotalLength(), n = Math.max(24, Math.round(L / 1.6)); return Array.from({ length: n }, (_, i) => { const q = el.getPointAtLength(L * i / n); return [q.x, q.y]; });
  }));
  fs.writeFileSync(`${out}/logo.json`, JSON.stringify(polys));
  await b.close();
})();
