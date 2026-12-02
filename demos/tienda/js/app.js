/* Cabecera, pie, componentes compartidos y comportamiento */
(function () {
  'use strict';

  var MN = window.MN;
  var store = MN.store;
  var i18n = MN.i18n;
  var t = i18n.t;
  var pick = i18n.pick;
  var BASE = store.BASE;

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }

  function img(name) {
    if (!name) return BASE + 'img/portada.jpg';
    if (name.indexOf('data:') === 0) return name;
    return BASE + 'img/' + encodeURIComponent(name) + '.jpg';
  }

  function locale() { return i18n.lang === 'en' ? 'en-US' : 'es-US'; }

  function fmtDate(d, opts) {
    return new Intl.DateTimeFormat(locale(), opts || { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  }

  function fmtHour(h) {
    var hh = Math.floor(h);
    var mm = Math.round((h - hh) * 60);
    var suf = hh >= 12 ? 'p.m.' : 'a.m.';
    return ((hh + 11) % 12 + 1) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + suf;
  }

  function fmtTime(s) {
    var p = String(s).split(':');
    return fmtHour(Number(p[0]) + Number(p[1] || 0) / 60);
  }

  var PATHS = {
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>',
    gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7S10.5 3 8 4s0 3 4 3Zm0 0s1.5-4 4-3 0 3-4 3Z"/>',
    store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6H3Z"/><path d="M10 20v-5h4v5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
  };

  function icon(name) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + PATHS[name] + '</svg>';
  }

  var MARK = '<svg class="mark" viewBox="0 0 30 34" aria-hidden="true" focusable="false">' +
    '<ellipse cx="8.4" cy="12" rx="4.8" ry="7.4" transform="rotate(-32 8.4 12)" fill="var(--mark-pad,#5b69b3)"/>' +
    '<ellipse cx="21.2" cy="13" rx="4.4" ry="6.4" transform="rotate(34 21.2 13)" fill="var(--mark-pad,#5b69b3)"/>' +
    '<ellipse cx="14.6" cy="23" rx="8.4" ry="10.6" fill="var(--mark-body,#28336b)"/>' +
    '<circle cx="25.2" cy="5.4" r="3.2" fill="var(--mark-fruit,#c4562f)"/></svg>';

  function brand() {
    return '<a class="brand" href="' + BASE + '">' + MARK +
      '<span class="brand-text"><span class="brand-name">Mercado Nopal</span><span class="brand-sub">' + esc(t('brandSub')) + '</span></span></a>';
  }

  var NAV = [
    ['catalogo', 'catalogo/', 'nav_catalog'],
    ['talleres', 'talleres/', 'nav_workshops'],
    ['historia', 'historia/', 'nav_story'],
    ['visita', 'visita/', 'nav_visit']
  ];

  function navLinks(page) {
    return NAV.map(function (n) {
      var here = page === n[0] || (n[0] === 'catalogo' && page === 'producto');
      return '<a href="' + BASE + n[1] + '"' + (here ? ' aria-current="page"' : '') + '>' + esc(t(n[2])) + '</a>';
    }).join('');
  }

  function langSwitch() {
    return '<div class="lang" role="group" aria-label="' + esc(t('lang')) + '">' +
      ['es', 'en'].map(function (l) {
        return '<button type="button" data-lang="' + l + '" lang="' + l + '" aria-pressed="' + (i18n.lang === l) + '">' + l.toUpperCase() + '</button>';
      }).join('') + '</div>';
  }

  function openLine() {
    var s = store.openState();
    if (!s) return '';
    var text;
    if (s.open) text = t('openNow', { h: fmtHour(s.until) });
    else if (s.at === undefined) text = t('closed');
    else if (s.today) text = t('closedToday', { h: fmtHour(s.at) });
    else if (s.tomorrow) text = t('closedTomorrow', { h: fmtHour(s.at) });
    else text = t('closedDay', { d: t('days')[s.nextDay].toLowerCase(), h: fmtHour(s.at) });
    return '<span class="open-state' + (s.open ? ' is-open' : '') + '"><span class="dot" aria-hidden="true"></span>' + esc(text) + '</span>';
  }

  function badge(n) { return n > 99 ? '99+' : String(n); }

  function header(page) {
    var count = store.cartCount();
    return '<a class="skip" href="#contenido">' + esc(t('skip')) + '</a>' +
      '<p class="notice">' + esc(t('demo')) + '. <a href="/agencia/">' + esc(t('demoLink')) + '</a></p>' +
      '<header class="site-head"><div class="wrap head-row">' + brand() +
      '<nav class="head-nav" aria-label="' + esc(t('menu')) + '">' + navLinks(page) + '</nav>' +
      '<div class="head-tools">' + langSwitch() +
      '<a class="cart-link" href="' + BASE + 'carrito/" aria-label="' + esc(t('cartAria', { n: count })) + '">' + icon('bag') +
      '<span class="cart-label">' + esc(t('cart')) + '</span><span class="cart-count" data-count' + (count ? '' : ' hidden') + '>' + badge(count) + '</span></a>' +
      '<button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="mobile-menu" aria-label="' + esc(t('menu')) + '">' + icon('menu') + '</button>' +
      '</div></div>' +
      '<div class="mobile-menu" id="mobile-menu" hidden><nav class="wrap" aria-label="' + esc(t('menu')) + '">' +
      '<a href="' + BASE + '"' + (page === 'inicio' ? ' aria-current="page"' : '') + '>' + esc(t('nav_home')) + '</a>' + navLinks(page) +
      '<div class="mobile-menu-foot">' + openLine() + langSwitch() + '</div></nav></div></header>';
  }

  function hoursList() {
    var h = store.settings.hours;
    var st = store.openState();
    var days = t('days');
    return '<ul class="hours">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var today = st && st.day === d;
      return '<li' + (today ? ' class="is-today"' : '') + '><span>' + esc(days[d]) + (today ? ' <em>' + esc(t('today')) + '</em>' : '') + '</span><span>' +
        (h[d] ? esc(fmtHour(h[d][0]) + ' – ' + fmtHour(h[d][1])) : esc(t('closedDayShort'))) + '</span></li>';
    }).join('') + '</ul>';
  }

  function hoursSummary() {
    var h = store.settings.hours;
    var days = t('days');
    var groups = [];
    [2, 3, 4, 5, 6, 0, 1].forEach(function (d) {
      var key = h[d] ? h[d].join('-') : 'x';
      var last = groups[groups.length - 1];
      if (last && last.key === key) last.days.push(d); else groups.push({ key: key, days: [d], h: h[d] });
    });
    var joiner = i18n.lang === 'en' ? ' to ' : ' a ';
    return groups.map(function (g) {
      var label = days[g.days[0]];
      if (g.days.length > 1) label += joiner + days[g.days[g.days.length - 1]].toLowerCase();
      if (i18n.lang === 'en') label = label.replace(/to (\w)/, function (m, c) { return 'to ' + c.toUpperCase(); });
      return '<li><span>' + esc(label) + '</span><span>' + (g.h ? esc(fmtHour(g.h[0]) + ' – ' + fmtHour(g.h[1])) : esc(t('closedDayShort'))) + '</span></li>';
    }).join('');
  }

  function footer() {
    var s = store.settings;
    return '<footer class="site-foot"><div class="wrap foot-grid">' +
      '<div class="foot-brand">' + brand() + '<p>' + esc(pick(s.notice)) + '</p>' + openLine() + '</div>' +
      '<nav aria-label="' + esc(t('foot_shop')) + '"><h2>' + esc(t('foot_shop')) + '</h2><ul>' +
      store.categories.map(function (c) { return '<li><a href="' + BASE + 'catalogo/?cat=' + c.id + '">' + esc(pick(c)) + '</a></li>'; }).join('') +
      '</ul></nav>' +
      '<div><h2>' + esc(t('foot_visit')) + '</h2><p>' + esc(s.address) + '</p><ul class="foot-hours">' + hoursSummary() + '</ul></div>' +
      '<div><h2>' + esc(t('contact')) + '</h2><ul>' +
      '<li>' + esc(t('whatsapp')) + ' ' + esc(s.whatsapp) + '</li><li>' + esc(s.email) + '</li>' +
      NAV.slice(1).map(function (n) { return '<li><a href="' + BASE + n[1] + '">' + esc(t(n[2])) + '</a></li>'; }).join('') +
      '<li><a href="' + BASE + 'admin/">' + esc(t('foot_panel')) + '</a></li></ul></div></div>' +
      '<div class="wrap" aria-hidden="true"><p class="foot-word">Mercado Nopal</p></div>' +
      '<div class="wrap foot-base"><p>' + esc(t('foot_note')) + '</p><p><a href="/agencia/">' + esc(t('foot_by')) + '</a></p></div></footer>';
  }

  function stockNote(p) {
    if (p.stock <= 0) return '<span class="stock is-out">' + esc(t('soldOut')) + '</span>';
    if (p.stock <= 3) return '<span class="stock is-low">' + esc(p.stock === 1 ? t('left1') : t('left', { n: p.stock })) + '</span>';
    return '';
  }

  function card(p) {
    var url = BASE + 'producto/?p=' + encodeURIComponent(p.id);
    var name = pick(p.name);
    var action = p.stock > 0
      ? '<button type="button" class="card-add" data-add="' + esc(p.id) + '" aria-label="' + esc(t('add') + ': ' + name) + '">' + icon('plus') + '<span>' + esc(t('addShort')) + '</span></button>'
      : '<button type="button" class="card-add is-ghost" data-wa="' + esc(t('msg_notify', { p: name })) + '" aria-label="' + esc(t('notify') + ': ' + name) + '">' + icon('chat') + '<span>' + esc(t('notify')) + '</span></button>';
    return '<article class="card">' +
      '<a class="card-media" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(img(p.img)) + '" alt="" width="900" height="900" loading="lazy">' + stockNote(p) + '</a>' +
      '<div class="card-body"><h3><a href="' + url + '">' + esc(name) + '</a></h3>' + (pick(p.material) ? '<p class="card-meta">' + esc(pick(p.material)) + '</p>' : '') +
      '<div class="card-row"><span class="price">' + money(p.price) + '</span>' + action + '</div></div></article>';
  }

  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- toasts ----------
     Apilados, con transiciones (se pueden interrumpir), se cierran arrastrando
     hacia abajo (por donde entraron) y su reloj se pausa al apuntarlos. */
  var toasts = [];
  var holding = false;

  function toaster() {
    var box = document.querySelector('.toaster');
    if (box) return box;
    box = document.createElement('div');
    box.className = 'toaster';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', i18n.lang === 'en' ? 'Notifications' : 'Avisos');
    var hold = function () { holding = true; toasts.forEach(pause); layout(); };
    var release = function () { holding = false; toasts.forEach(resume); };
    box.addEventListener('pointerenter', hold);
    box.addEventListener('pointerleave', release);
    box.addEventListener('focusin', hold);
    box.addEventListener('focusout', release);
    document.body.appendChild(box);
    return box;
  }

  function layout() {
    var offset = 0;
    toasts.forEach(function (item, i) {
      item.el.style.setProperty('--i', Math.min(i, 3));
      item.el.style.setProperty('--offset', offset + 'px');
      item.el.toggleAttribute('data-hidden', i > 2);
      offset += item.el.offsetHeight + 10;
    });
    var box = document.querySelector('.toaster');
    if (box) box.style.height = (toasts.length && holding ? offset : toasts.length ? toasts[0].el.offsetHeight : 0) + 'px';
  }

  function pause(item) {
    if (!item.timer) return;
    clearTimeout(item.timer);
    item.timer = null;
    item.left -= Date.now() - item.started;
  }

  function resume(item) {
    if (item.timer || document.hidden || holding) return;
    item.started = Date.now();
    item.timer = setTimeout(function () { dismiss(item); }, Math.max(item.left, 1200));
  }

  function dismiss(item) {
    var i = toasts.indexOf(item);
    if (i < 0) return;
    clearTimeout(item.timer);
    toasts.splice(i, 1);
    item.el.style.transform = '';
    item.el.setAttribute('data-state', 'leave');
    setTimeout(function () { item.el.remove(); }, 260);
    if (!toasts.length) holding = false;
    layout();
  }

  function draggable(item) {
    var el = item.el, startY = 0, startT = 0, dy = 0, id = null;
    el.addEventListener('pointerdown', function (e) {
      if (id !== null || e.target.closest('a, button')) return;
      id = e.pointerId; startY = e.clientY; startT = Date.now(); dy = 0;
      el.setPointerCapture(id);
      el.classList.add('is-dragging');
    });
    el.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dy = e.clientY - startY;
      el.style.transform = 'translateY(' + (dy > 0 ? dy : dy * 0.15) + 'px)';
    });
    var end = function (e) {
      if (e.pointerId !== id) return;
      id = null;
      el.classList.remove('is-dragging');
      var velocity = dy / Math.max(1, Date.now() - startT);
      if (dy > 44 || (dy > 8 && velocity > 0.11)) dismiss(item);
      else el.style.transform = '';
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /* opts: { text, img, error, href, label, onAction } */
  function toast(title, opts) {
    opts = opts || {};
    var box = toaster();
    var el = document.createElement('div');
    el.className = 'toast' + (opts.error ? ' is-error' : '');
    var media = opts.img ? '<img class="toast-media" src="' + esc(opts.img) + '" alt="">'
      : '<span class="toast-media">' + icon(opts.error ? 'close' : 'check') + '</span>';
    var action = opts.href ? '<a class="toast-action" href="' + esc(opts.href) + '">' + esc(opts.label) + '</a>'
      : opts.onAction ? '<button type="button" class="toast-action">' + esc(opts.label) + '</button>' : '<span></span>';
    el.innerHTML = media + '<span class="toast-body"><span class="toast-title">' + esc(title) + '</span>' +
      (opts.text ? '<span class="toast-text">' + esc(opts.text) + '</span>' : '') + '</span>' + action;
    var item = { el: el, left: opts.onAction ? 6500 : 4000, timer: null, started: 0 };
    if (opts.onAction) {
      el.querySelector('button').addEventListener('click', function () { dismiss(item); opts.onAction(); });
    }
    el.setAttribute('data-state', 'enter');
    box.appendChild(el);
    toasts.unshift(item);
    while (toasts.length > 5) dismiss(toasts[toasts.length - 1]);
    draggable(item);
    void el.offsetHeight;
    el.removeAttribute('data-state');
    layout();
    resume(item);
  }

  document.addEventListener('visibilitychange', function () { toasts.forEach(document.hidden ? pause : resume); });

  /* ---------- diálogos ----------
     Centrados en escritorio; en celular son una hoja que se arrastra para cerrar.
     Escape cierra sin animación porque viene del teclado. */
  function modal(d) {
    d.insertAdjacentHTML('afterbegin', '<div class="grab" aria-hidden="true"></div>');
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('cancel', function () { d.style.transition = 'none'; });
    d.addEventListener('close', function () { setTimeout(function () { d.remove(); }, 300); });
    var grab = d.querySelector('.grab'), id = null, startY = 0, startT = 0, dy = 0;
    grab.addEventListener('pointerdown', function (e) {
      if (id !== null) return;
      id = e.pointerId; startY = e.clientY; startT = Date.now(); dy = 0;
      grab.setPointerCapture(id);
      d.classList.add('is-dragging');
    });
    grab.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dy = e.clientY - startY;
      d.style.transform = 'translateY(' + (dy > 0 ? dy : dy * 0.12) + 'px)';
    });
    var end = function (e) {
      if (e.pointerId !== id) return;
      id = null;
      d.classList.remove('is-dragging');
      var velocity = dy / Math.max(1, Date.now() - startT);
      d.style.transform = '';
      if (dy > 120 || (dy > 16 && velocity > 0.11)) d.close();
    };
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
    document.body.appendChild(d);
    d.showModal();
  }

  /* Vista previa del mensaje. La demo no abre WhatsApp ni envía nada. */
  function whatsapp(message, extra) {
    var d = document.createElement('dialog');
    d.className = 'wa';
    d.setAttribute('aria-labelledby', 'wa-title');
    d.innerHTML = '<div class="wa-head"><h2 id="wa-title">' + esc(t('wa_title')) + '</h2>' +
      '<button type="button" class="icon-btn" data-close aria-label="' + esc(t('close')) + '">' + icon('close') + '</button></div>' +
      '<p class="wa-to">' + esc(t('to')) + ': Mercado Nopal · ' + esc(store.settings.whatsapp) + '</p>' +
      '<div class="wa-chat"><div class="wa-bubble">' + esc(message) + '</div></div>' +
      (extra ? '<p class="wa-extra">' + icon('check') + esc(extra) + '</p>' : '') +
      '<p class="wa-demo">' + esc(t('wa_demo')) + '</p>' +
      '<div class="wa-actions"><button type="button" class="btn btn-ghost" data-copy>' + icon('copy') + '<span>' + esc(t('copy')) + '</span></button>' +
      '<button type="button" class="btn" data-close>' + esc(t('done')) + '</button></div>';
    d.querySelector('[data-copy]').addEventListener('click', function (e) {
      var copy = e.currentTarget;
      var say = function (ico, key) { copy.innerHTML = icon(ico) + '<span role="status">' + esc(t(key)) + '</span>'; };
      var fail = function () { say('close', 'copyFail'); };
      if (!navigator.clipboard) { fail(); return; }
      navigator.clipboard.writeText(message).then(function () { say('check', 'copied'); }, fail);
    });
    modal(d);
  }

  function updateCount() {
    var n = store.cartCount();
    var el = document.querySelector('[data-count]');
    if (el) {
      el.textContent = badge(n);
      el.hidden = !n;
      if (n && el.animate && !still.matches) {
        el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)' });
      }
    }
    var link = document.querySelector('.cart-link');
    if (link) link.setAttribute('aria-label', t('cartAria', { n: n }));
  }

  var observer = null;
  function reveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in)');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting || en.boundingClientRect.top < 0) {
            en.target.classList.add('is-in');
            observer.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    Array.prototype.forEach.call(els, function (el) { observer.observe(el); });
  }

  /* Fila imagen y texto que alterna */
  function row(o) {
    return '<section class="duo' + (o.flip ? ' duo-flip' : '') + (o.tone ? ' tone-' + o.tone : '') + '">' +
      '<div class="duo-media" data-reveal="media"><img src="' + esc(img(o.img)) + '" alt="' + esc(o.alt) + '" loading="lazy"></div>' +
      '<div class="duo-text" data-reveal><h2>' + esc(o.title) + '</h2><p>' + esc(o.text) + '</p>' + (o.cta || '') + '</div></section>';
  }

  function pageHead(title, lead, extra) {
    return '<div class="page-head"><div class="wrap">' + (extra || '') + '<h1>' + esc(title) + '</h1><p class="lead">' + esc(lead) + '</p></div></div>';
  }

  function faq(list) {
    return '<div class="faq">' + list.map(function (q) {
      return '<details><summary><span>' + esc(t(q[0])) + '</span>' + icon('plus') + '</summary><p>' + esc(t(q[1])) + '</p></details>';
    }).join('') + '</div>';
  }

  var renderPage = null;

  function paint() {
    var page = document.body.getAttribute('data-page');
    if (page !== 'admin') {
      document.getElementById('top').innerHTML = header(page);
      document.getElementById('bottom').innerHTML = footer();
    }
    var main = document.getElementById('contenido');
    var title = renderPage(main);
    if (title) document.title = title;
    reveal(document);
  }

  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('[data-lang]'))) {
      var l = el.getAttribute('data-lang');
      if (l !== i18n.lang) {
        var y = window.scrollY;
        i18n.set(l);
        document.documentElement.classList.add('no-motion');
        setTimeout(function () { document.documentElement.classList.remove('no-motion'); }, 120);
        paint();
        Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), function (n) { n.classList.add('is-in'); });
        window.scrollTo(0, y);
        var again = document.querySelector('[data-lang="' + l + '"]');
        if (again) again.focus();
      }
      return;
    }
    if ((el = e.target.closest('[data-menu]'))) {
      var menu = document.getElementById('mobile-menu');
      var open = menu.hidden;
      menu.hidden = !open;
      el.setAttribute('aria-expanded', String(open));
      el.setAttribute('aria-label', open ? t('close') : t('menu'));
      el.innerHTML = icon(open ? 'close' : 'menu');
      document.documentElement.classList.toggle('menu-open', open);
      return;
    }
    if ((el = e.target.closest('[data-add]'))) {
      var qtyInput = el.getAttribute('data-qty-from') ? document.getElementById(el.getAttribute('data-qty-from')) : null;
      var qty = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;
      var product = store.product(el.getAttribute('data-add'));
      var added = store.add(el.getAttribute('data-add'), qty);
      updateCount();
      toast(added > 0 ? t('added') : t('maxed'), {
        text: (added > 1 ? added + ' × ' : '') + pick(product.name) + ' · ' + money(product.price),
        img: img(product.img), error: added <= 0, href: BASE + 'carrito/', label: t('viewCart')
      });
      return;
    }
    if ((el = e.target.closest('[data-wa]'))) {
      whatsapp(el.getAttribute('data-wa'));
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var menu = document.getElementById('mobile-menu');
    if (menu && !menu.hidden) {
      var btn = document.querySelector('[data-menu]');
      btn.click();
      btn.focus();
    }
  });

  /* Si el dueño edita en el panel (otra pestaña) o se vuelve atrás, se repinta */
  window.addEventListener('storage', function (e) {
    if (e.key && e.key.indexOf('mn-') === 0 && renderPage) { store.reload(); paint(); }
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && renderPage) { store.reload(); paint(); }
  });

  MN.ui = {
    esc: esc, money: money, img: img, icon: icon, card: card, row: row, pageHead: pageHead, faq: faq,
    fmtDate: fmtDate, fmtHour: fmtHour, fmtTime: fmtTime, openLine: openLine, hoursList: hoursList, mark: MARK,
    whatsapp: whatsapp, toast: toast, modal: modal, brand: brand, repaint: function () { paint(); }, reveal: reveal, updateCount: updateCount, stockNote: stockNote
  };

  MN.page = function (render) {
    document.documentElement.classList.add('js');
    renderPage = render;
    paint();
    if (location.hash.length > 1) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }
  };
})();
