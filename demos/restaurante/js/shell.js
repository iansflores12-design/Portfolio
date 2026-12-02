/* Cabecera, pie, menú móvil, entradas al hacer scroll. Común a todas las páginas públicas. */
(function () {
  'use strict';
  var F = window.F504, B = F.BASE, C = F.CONFIG;
  var t = F.i18n.t, s = F.i18n.s, esc = F.fmt.esc;

  var NAV = [
    ['menu/', 'Menú', 'Menu'],
    ['pedido/', 'Pedir', 'Order'],
    ['reservar/', 'Reservar', 'Reserve'],
    ['catering/', 'Grupos y catering', 'Groups & catering'],
    ['historia/', 'Historia', 'Our story'],
    ['visitanos/', 'Visítenos', 'Visit']
  ];

  F.mark = function (cls) {
    return '<svg class="' + (cls || 'mark') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<rect x="4" y="9" width="40" height="5" rx="2.5" fill="currentColor"/>' +
      '<path fill="currentColor" fill-rule="evenodd" d="M8 18h32v25H8V18Zm7 25h18V32a9 9 0 0 0-18 0v11Z"/>' +
      '<path class="mark-flame" d="M24.6 27c.3 3.600 5.400 5.600 5.400 10.200a6 6 0 0 1-12 0c0-2.200 1-3.900 2.400-5 0 1.700.8 2.7 2 3.100-.9-3 .2-6 2.2-8.300Z"/>' +
      '</svg>';
  };

  /* Cinco estrellas, en la posición de la bandera de Honduras */
  F.stars = function (cls) {
    var star = 'M0-6 1.8-1.9 6.2-1.6 2.8 1.3 3.9 5.6 0 3.2-3.900 5.600-2.800 1.300-6.200-1.600-1.800-1.900Z';
    var pos = [[8, 8], [48, 8], [28, 18], [8, 28], [48, 28]];
    return '<svg class="' + (cls || 'stars') + '" viewBox="0 0 56 36" aria-hidden="true" focusable="false">' +
      pos.map(function (p) { return '<path transform="translate(' + p[0] + ' ' + p[1] + ')" d="' + star + '"/>'; }).join('') + '</svg>';
  };

  /* Plano esquemático de un barrio inventado */
  F.map = function () {
    var label = s('Plano de la zona: Fogón 504 en la esquina de Fogón Lane y Añil Avenue, con estacionamiento al lado',
      'Area sketch: Fogón 504 on the corner of Fogón Lane and Añil Avenue, with parking next door');
    return '<svg viewBox="0 0 600 380" role="img" aria-label="' + label + '">' +
      '<rect width="600" height="380" fill="#14120f"/>' +
      '<g fill="#1f1b16"><rect x="24" y="24" width="150" height="110" rx="2"/><rect x="24" y="176" width="150" height="90" rx="2"/><rect x="24" y="290" width="150" height="66" rx="2"/><rect x="440" y="24" width="136" height="110" rx="2"/><rect x="440" y="176" width="136" height="180" rx="2"/><rect x="216" y="290" width="182" height="66" rx="2"/></g>' +
      '<rect x="216" y="24" width="182" height="110" rx="2" fill="#1c2619"/>' +
      '<g stroke="#2b2620" stroke-width="22" fill="none"><path d="M0 155H600"/><path d="M195 0V380"/><path d="M419 0V380"/><path d="M0 278H195"/></g>' +
      '<g font-family="Figtree, sans-serif" font-size="13" fill="#a89f8e"><text x="26" y="159">Fogón Lane</text><text x="440" y="159">Fogón Lane</text><text transform="translate(424 120) rotate(-90)">Añil Avenue</text><text transform="translate(200 366) rotate(-90)">Comal Street</text>' +
      '<text x="307" y="84" text-anchor="middle">' + s('Parque', 'Park') + '</text></g>' +
      '<rect x="216" y="176" width="96" height="90" rx="2" fill="#2a251e"/>' +
      '<text x="264" y="227" text-anchor="middle" font-family="Figtree, sans-serif" font-size="14" font-weight="600" fill="#cfc6b4">' + s('Parqueo', 'Parking') + '</text>' +
      '<rect x="320" y="176" width="78" height="90" rx="2" fill="#dabd70"/>' +
      '<g transform="translate(335 192)" color="#0b0a09"><rect x="4" y="9" width="40" height="5" rx="2.500" fill="currentColor"/><path fill="currentColor" fill-rule="evenodd" d="M8 18h32v25H8V18Zm7 25h18V32a9 9 0 0 0-18 0v11Z"/><path fill="#8a6a1e" d="M24.6 27c.3 3.600 5.400 5.600 5.400 10.200a6 6 0 0 1-12 0c0-2.200 1-3.900 2.400-5 0 1.700.8 2.7 2 3.100-.9-3 .2-6 2.2-8.300Z"/></g>' +
      '<text x="359" y="254" text-anchor="middle" font-family="Parisienne, cursive" font-size="17" fill="#0b0a09">504</text>' +
      '</svg>';
  };

  var page = document.body.getAttribute('data-page') || '';

  function cartCount() {
    var cart = F.store.read('cart', {});
    return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0);
  }

  var lastCount = null;

  function header() {
    var el = document.getElementById('site-header');
    if (!el) return;
    var count = cartCount();
    var bump = lastCount !== null && count > lastCount;
    lastCount = count;
    var links = NAV.map(function (n) {
      var current = page === n[0] ? ' aria-current="page"' : '';
      var badge = n[0] === 'pedido/' && count ? '<span class="badge' + (bump ? ' bump' : '') + '">' + count + '<span class="vh"> ' + s('en el pedido', 'in your order') + '</span></span>' : '';
      return '<li' + (n[0] === 'reservar/' ? ' class="only-menu"' : '') + '><a href="' + B + n[0] + '"' + current + '>' + s(n[1], n[2]) + badge + '</a></li>';
    }).join('');
    var open = el.querySelector('.nav') && el.querySelector('.nav').classList.contains('is-open');
    el.innerHTML =
      '<div class="notice"><p>' + s('Demo ficticia de Tree, no es un negocio real', 'Fictional demo by Tree, not a real business') +
      ' <a href="/agencia/">' + s('Volver a Tree', 'Back to Tree') + '</a></p></div>' +
      '<div class="bar"><div class="wrap bar-in">' +
      '<a class="brand" href="' + B + '">' + F.mark() + '<span>Fogón <b>504</b></span></a>' +
      '<nav class="nav' + (open ? ' is-open' : '') + '" id="nav" aria-label="' + s('Principal', 'Main') + '"><ul>' + links + '</ul></nav>' +
      '<div class="bar-end">' +
      '<div class="lang" role="group" aria-label="' + s('Idioma', 'Language') + '">' +
      '<button type="button" data-lang="es" aria-pressed="' + (F.i18n.lang === 'es') + '" lang="es">ES</button>' +
      '<button type="button" data-lang="en" aria-pressed="' + (F.i18n.lang === 'en') + '" lang="en">EN</button></div>' +
      '<a class="btn btn-primary bar-cta" href="' + B + 'reservar/">' + s('Reservar mesa', 'Reserve a table') + '</a>' +
      '<button type="button" class="burger" aria-expanded="' + !!open + '" aria-controls="nav">' +
      '<span class="burger-lines" aria-hidden="true"></span><span class="vh">' + s('Menú de navegación', 'Navigation menu') + '</span></button>' +
      '</div></div></div>';

    el.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        var code = b.getAttribute('data-lang');
        F.i18n.setLang(code);
        var again = el.querySelector('[data-lang="' + code + '"]');
        if (again) again.focus();
      });
    });
    var burger = el.querySelector('.burger'), nav = el.querySelector('.nav');
    burger.addEventListener('click', function () {
      var next = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', next);
      burger.setAttribute('aria-expanded', String(next));
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* Barra inferior del celular: reservar y pedir siempre a mano */
  function quick() {
    var skip = page === 'reservar/' || page === 'pedido/';
    var el = document.querySelector('.quick');
    if (skip) { if (el) el.remove(); document.body.classList.remove('has-quick'); return; }
    if (!el) { el = document.createElement('div'); el.className = 'quick'; document.body.appendChild(el); }
    document.body.classList.add('has-quick');
    var n = cartCount();
    el.innerHTML = '<a class="btn btn-primary" href="' + B + 'reservar/">' + s('Reservar mesa', 'Reserve') + '</a>' +
      '<a class="btn btn-line" href="' + B + 'pedido/">' + s('Pedir', 'Order') + (n ? ' (' + n + ')' : '') + '</a>';
  }

  function hoursRows() {
    var today = F.time.now().day, order = [1, 2, 3, 4, 5, 6, 0];
    return order.map(function (d) {
      var h = C.hours[d];
      return '<tr' + (d === today ? ' class="today"' : '') + '><th scope="row">' + F.fmt.dayName(d) +
        (d === today ? ' <span class="tag">' + s('hoy', 'today') + '</span>' : '') + '</th><td>' +
        F.fmt.clock(h[0]) + ' – ' + F.fmt.clock(h[1]) + '</td></tr>';
    }).join('');
  }
  F.hoursRows = hoursRows;

  function footer() {
    var el = document.getElementById('site-footer');
    if (!el) return;
    el.innerHTML =
      '<div class="wrap foot">' +
      '<div class="foot-brand"><a class="brand" href="' + B + '">' + F.mark() + '<span>Fogón <b>504</b></span></a>' +
      '<p>' + s('Cocina hondureña de fogón en Dallas. Para comer aquí, recoger o llevar a su evento.', 'Honduran wood-fire cooking in Dallas. Dine in, pick up or bring it to your event.') + '</p>' +
      F.stars() + '</div>' +
      '<nav aria-label="' + s('Pie de página', 'Footer') + '"><h2>' + s('El sitio', 'Pages') + '</h2><ul>' +
      NAV.map(function (n) { return '<li><a href="' + B + n[0] + '">' + s(n[1], n[2]) + '</a></li>'; }).join('') + '</ul></nav>' +
      '<div><h2>' + s('Horario', 'Hours') + '</h2><ul class="foot-hours">' +
      '<li><span>' + s('Lunes a jueves', 'Monday to Thursday') + '</span><span>' + F.fmt.clock(480) + ' – ' + F.fmt.clock(1260) + '</span></li>' +
      '<li><span>' + s('Viernes y sábado', 'Friday and Saturday') + '</span><span>' + F.fmt.clock(480) + ' – ' + F.fmt.clock(1380) + '</span></li>' +
      '<li><span>' + s('Domingo', 'Sunday') + '</span><span>' + F.fmt.clock(480) + ' – ' + F.fmt.clock(1200) + '</span></li></ul></div>' +
      '<div><h2>' + s('Contacto', 'Contact') + '</h2><address>' + esc(C.street) + '<br>' + esc(C.city) + '<br>' +
      '<a href="tel:' + C.tel + '">' + C.phone + '</a></address></div>' +
      '</div>' +
      '<div class="wrap foot-end"><p>' + s('Negocio, dirección, precios y teléfonos inventados para esta demo.', 'Business, address, prices and phone numbers are made up for this demo.') + '</p>' +
      '<p><a href="' + B + 'admin/">' + s('Panel del dueño', 'Owner dashboard') + '</a><a href="' + B + 'creditos/">' + s('Créditos de fotos', 'Photo credits') + '</a><a href="/agencia/">Tree</a></p></div>';
  }

  function liveStatus() {
    var st = F.time.openState();
    document.querySelectorAll('[data-open-status]').forEach(function (el) {
      el.className = 'status ' + (st.open ? (st.soon ? 'is-soon' : 'is-open') : 'is-closed');
      el.textContent = st.text;
    });
  }

  /* Entradas suaves: solo lo que está fuera de la pantalla al cargar */
  var observer = null;
  function reveal(root) {
    var nodes = (root || document).querySelectorAll('[data-reveal]:not(.in)');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    nodes.forEach(function (n) { observer.observe(n); });
  }
  F.reveal = reveal;

  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') e.target.classList.add('img-missing');
  }, true);

  F.refreshHeader = function () { header(); quick(); };

  /* Copia al portapapeles y lo confirma con un aviso */
  function copy(text, what) {
    function done(ok) {
      F.toast(ok ? { id: 'copy', title: what || s('Copiado', 'Copied'), text: text.length < 80 ? text : '' }
        : { id: 'copy', type: 'error', title: s('No se pudo copiar', 'Could not copy'), text: s('Selecciónelo y cópielo a mano.', 'Select it and copy by hand.') });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else done(false);
  }
  F.copy = copy;

  function renderAll() {
    header();
    footer();
    quick();
    liveStatus();
    document.querySelectorAll('[data-hours]').forEach(function (el) { el.innerHTML = hoursRows(); });
    document.querySelectorAll('[data-stars]').forEach(function (el) { el.innerHTML = F.stars(); });
    document.querySelectorAll('[data-map]').forEach(function (el) { el.innerHTML = F.map(); });
    document.querySelectorAll('[data-copy-address]').forEach(function (el) {
      if (el.__bound) return;
      el.__bound = true;
      el.addEventListener('click', function () {
        copy(C.street + ', ' + C.city, s('Dirección copiada', 'Address copied'));
      });
    });
  }

  /* Elementos [data-photo] se llenan con la foto y su texto alternativo */
  function photos() {
    document.querySelectorAll('[data-photo]').forEach(function (el) {
      var key = el.getAttribute('data-photo'), existing = el.querySelector('img');
      if (existing) existing.alt = el.hasAttribute('data-decorative') ? '' : t(F.PHOTOS[key].alt);
      else el.insertAdjacentHTML('afterbegin', F.shop.img(key, { eager: el.hasAttribute('data-eager'), decorative: el.hasAttribute('data-decorative') }));
    });
  }

  F.i18n.translate();
  renderAll();
  photos();
  reveal();
  F.i18n.onChange(function () { renderAll(); photos(); });
  window.addEventListener('storage', function () { header(); quick(); });
  setInterval(liveStatus, 60000);
  document.documentElement.classList.add('js');
})();
