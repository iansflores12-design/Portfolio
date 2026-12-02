/* Idioma, formato, horario y almacenamiento local. Nada sale del navegador. */
(function () {
  'use strict';
  var F = window.F504;
  var PREFIX = 'f504.';

  /* ---------- almacenamiento ---------- */
  var memory = {};
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return key in memory ? memory[key] : fallback;
    }
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* modo privado */ }
  }
  function wipe() {
    memory = {};
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf(PREFIX) === 0 && k !== PREFIX + 'lang') localStorage.removeItem(k);
      });
    } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------- idioma ---------- */
  var params = new URLSearchParams(location.search);
  var lang = params.get('lang') || read('lang', 'es');
  if (lang !== 'en') lang = 'es';
  if (params.get('lang')) write('lang', lang);
  var listeners = [];

  function t(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    return value[lang] !== undefined ? value[lang] : value.es;
  }
  function s(es, en) { return lang === 'en' ? en : es; }

  var ATTRS = ['alt', 'placeholder', 'aria-label', 'content', 'title'];
  function translate(root) {
    root = root || document;
    root.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.__es === undefined) el.__es = el.innerHTML;
      var next = lang === 'en' ? el.getAttribute('data-en') : el.__es;
      if (el.innerHTML !== next) el.innerHTML = next;
    });
    ATTRS.forEach(function (attr) {
      root.querySelectorAll('[data-en-' + attr + ']').forEach(function (el) {
        var store = '__es_' + attr;
        if (el[store] === undefined) el[store] = el.getAttribute(attr) || '';
        el.setAttribute(attr, lang === 'en' ? el.getAttribute('data-en-' + attr) : el[store]);
      });
    });
    document.documentElement.lang = lang;
  }
  function setLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    write('lang', lang);
    if (params.get('lang')) {
      var url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
      params.delete('lang');
    }
    translate();
    listeners.forEach(function (fn) { fn(lang); });
  }

  /* ---------- formato ---------- */
  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function clock(min) {
    var h = Math.floor(min / 60) % 24, m = min % 60;
    var suffix = h >= 12 ? s('p.\u00a0m.', 'PM') : s('a.\u00a0m.', 'AM');
    return ((h % 12) || 12) + ':' + pad(m) + ' ' + suffix;
  }
  function parseISO(iso) {
    var p = iso.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2], 12));
  }
  function addDays(iso, n) {
    var d = parseISO(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function weekday(iso) { return parseISO(iso).getUTCDay(); }
  function dateLabel(iso, long) {
    var out = parseISO(iso).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-US', {
      timeZone: 'UTC', weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short'
    });
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  var DAYS = {
    es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  function dayName(d) { return DAYS[lang][d]; }

  /* Hora actual en Dallas, sin importar dónde esté quien mira */
  function now() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: F.CONFIG.tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var iso = parts.year + '-' + parts.month + '-' + parts.day;
    return { iso: iso, min: Number(parts.hour) * 60 + Number(parts.minute), day: weekday(iso) };
  }
  function openState() {
    var n = now(), h = F.CONFIG.hours[n.day];
    if (h && n.min >= h[0] && n.min < h[1]) {
      var soon = h[1] - n.min <= 45;
      return { open: true, soon: soon, text: s('Abierto ahora, cierra a las ', 'Open now, closes at ') + clock(h[1]) };
    }
    if (h && n.min < h[0]) return { open: false, text: s('Cerrado, abre hoy a las ', 'Closed, opens today at ') + clock(h[0]) };
    var next = F.CONFIG.hours[(n.day + 1) % 7];
    return { open: false, text: s('Cerrado, abre mañana a las ', 'Closed, opens tomorrow at ') + clock(next[0]) };
  }

  /* Horas disponibles para un día */
  function slots(iso, opts) {
    var n = now(), h = F.CONFIG.hours[weekday(iso)];
    if (!h || iso < n.iso) return [];
    var step = opts.step, first = h[0] + (opts.after || 0), last = h[1] - (opts.before || 0), out = [];
    var min = iso === n.iso ? n.min + (opts.lead || 0) : 0;
    for (var m = first; m <= last; m += step) if (m >= min) out.push(m);
    return out;
  }

  /* ---------- precios y datos del dueño ---------- */
  function price(id) {
    var o = read('prices', {});
    return o[id] !== undefined ? o[id] : F.ITEMS[id].price;
  }
  function soldOut(id) { return !!read('soldout', {})[id]; }

  function nextCode(prefix) {
    var n = read('seq', 1040) + 1;
    write('seq', n);
    return prefix + '-' + n;
  }
  function list(kind) { return read(kind, []); }
  function add(kind, record) {
    var all = list(kind);
    all.push(record);
    write(kind, all);
    return record;
  }
  function update(kind, code, patch) {
    var all = list(kind).map(function (r) {
      if (r.code !== code) return r;
      for (var k in patch) r[k] = patch[k];
      return r;
    });
    write(kind, all);
  }

  /* Datos de ejemplo para que el panel no se vea vacío */
  function seed() {
    if (read('seeded', false)) return;
    var today = now().iso;
    var orders = [
      { code: 'P-1036', name: 'Karla M.', phone: '(214) 555-0112', date: today, time: 690, status: 'entregado', items: [{ id: 'bal-asada', qty: 2, price: 8.5 }, { id: 'beb-horchata', qty: 2, price: 3.95 }], note: '', sample: true, at: Date.now() - 7200000 },
      { code: 'P-1038', name: 'José R.', phone: '(469) 555-0148', date: today, time: 750, status: 'listo', items: [{ id: 'fue-chuco', qty: 3, price: 13.95 }, { id: 'ext-maduros', qty: 1, price: 4.5 }], note: 'Salsas aparte', sample: true, at: Date.now() - 3600000 },
      { code: 'P-1039', name: 'Daniela P.', phone: '(972) 555-0175', date: today, time: 1095, status: 'cocina', items: [{ id: 'fue-tipico', qty: 2, price: 17.95 }, { id: 'pos-tresleches', qty: 2, price: 6.5 }], note: '', sample: true, at: Date.now() - 1500000 },
      { code: 'P-1040', name: 'Marvin A.', phone: '(214) 555-0163', date: today, time: 1140, status: 'nuevo', items: [{ id: 'bal-sencilla', qty: 6, price: 3.75 }, { id: 'ant-pastelitos', qty: 2, price: 9 }], note: 'Sin encurtido en dos baleadas', sample: true, at: Date.now() - 300000 }
    ];
    var reservations = [
      { code: 'R-1031', name: 'Familia Ordóñez', phone: '(214) 555-0119', date: today, time: 750, party: 6, area: 'salon', occasion: 'cumple', note: 'Traen pastel', status: 'confirmada', sample: true },
      { code: 'R-1033', name: 'Luis F.', phone: '(469) 555-0131', date: today, time: 1140, party: 2, area: 'patio', occasion: '', note: '', status: 'pendiente', sample: true },
      { code: 'R-1034', name: 'Sandra Z.', phone: '(972) 555-0186', date: today, time: 1170, party: 4, area: 'salon', occasion: '', note: 'Una silla para bebé', status: 'pendiente', sample: true },
      { code: 'R-1035', name: 'Iglesia Vida Nueva', phone: '(214) 555-0157', date: addDays(today, 2), time: 810, party: 12, area: 'patio', occasion: 'reunion', note: '', status: 'confirmada', sample: true }
    ];
    var events = [
      { code: 'E-1029', name: 'Cristina V.', phone: '(214) 555-0194', date: addDays(today, 12), guests: 35, pack: 'fiesta', place: 'local', note: 'Bautizo, a mediodía', status: 'nuevo', sample: true },
      { code: 'E-1037', name: 'Taller Mejía Auto', phone: '(469) 555-0102', date: addDays(today, 5), guests: 22, pack: 'fogon', place: 'domicilio', note: 'Entregar antes de las 12', status: 'cotizado', sample: true }
    ];
    write('orders', orders.concat(list('orders')));
    write('reservations', reservations.concat(list('reservations')));
    write('events', events.concat(list('events')));
    write('seeded', true);
  }

  function orderTotals(items) {
    var sub = items.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
    var tax = Math.round(sub * F.CONFIG.taxRate * 100) / 100;
    return { sub: sub, tax: tax, total: sub + tax };
  }

  function waLink(text) {
    return 'https://wa.me/' + F.CONFIG.wa + '?text=' + encodeURIComponent(text);
  }

  function img(key, opts) {
    var p = F.PHOTOS[key];
    opts = opts || {};
    return '<img src="' + F.BASE + 'img/' + p.file + '" alt="' + (opts.decorative ? '' : esc(t(p.alt))) + '"' +
      (opts.eager ? '' : ' loading="lazy"') + ' decoding="async">';
  }

  /* Nombre completo fuera de su sección: "Baleada con huevo" */
  function fullName(id) {
    var it = F.ITEMS[id];
    if (!it) return id;
    return it.section === 'baleadas' ? 'Baleada ' + t(it.name).toLowerCase() : t(it.name);
  }

  F.store = { read: read, write: write, wipe: wipe, list: list, add: add, update: update, nextCode: nextCode, seed: seed };
  F.i18n = { t: t, s: s, translate: translate, setLang: setLang, get lang() { return lang; }, onChange: function (fn) { listeners.push(fn); } };
  F.fmt = { money: money, esc: esc, clock: clock, dateLabel: dateLabel, dayName: dayName, addDays: addDays, weekday: weekday };
  F.time = { now: now, openState: openState, slots: slots };
  F.shop = { price: price, soldOut: soldOut, orderTotals: orderTotals, waLink: waLink, img: img, fullName: fullName };

  F.store.seed();
})();
