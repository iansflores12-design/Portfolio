/* Idioma, formato, cabecera, pie y movimiento compartido. */
(function () {
  'use strict';
  var TP = window.TP;
  var B = TP.base;

  function guardado(k, def) { try { return localStorage.getItem(k) || def; } catch (e) { return def; } }
  function poner(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

  var q = new URLSearchParams(location.search);
  TP.lang = q.get('lang') === 'en' || q.get('lang') === 'es' ? q.get('lang') : guardado('tp_lang', 'es');
  if (q.get('lang')) poner('tp_lang', TP.lang);

  TP.tipo = q.get('tipo') || guardado('tp_tipo', 'sedan');
  if (!TP.tipos.some(function (t) { return t.id === TP.tipo; })) TP.tipo = 'sedan';
  TP.setTipo = function (t) { TP.tipo = t; poner('tp_tipo', t); };

  // L(['hola','hello']) o L('hola','hello')
  TP.L = function (a, b) {
    var i = TP.lang === 'en' ? 1 : 0;
    if (Array.isArray(a)) return a[i];
    return i ? b : a;
  };
  var L = TP.L;

  TP.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  TP.dinero = function (n) { return '$' + Number(n).toLocaleString('en-US'); };
  TP.hora = function (m) {
    var h = Math.floor(m / 60), mm = m % 60;
    var s = ((h + 11) % 12 + 1) + ':' + (mm < 10 ? '0' : '') + mm;
    return s + (h < 12 ? ' a.m.' : ' p.m.');
  };
  TP.duracion = function (m) {
    var h = Math.floor(m / 60), r = m % 60;
    if (!h) return r + ' min';
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  };
  TP.fecha = function (s, estilo) {
    var o = estilo === 'corta' ? { weekday: 'short', month: 'short', day: 'numeric' }
      : { weekday: 'long', month: 'long', day: 'numeric' };
    var t = TP.agenda.fecha(s).toLocaleDateString(TP.lang === 'en' ? 'en-US' : 'es-US', o);
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  var ICONOS = {
    flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    sms: '<path d="M4 5h16v11H9l-5 4z"/>',
    pin: '<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    izq: '<path d="M15 5l-7 7 7 7"/>',
    der: '<path d="M9 5l7 7-7 7"/>',
    llave: '<path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5L15 12l-3-3z"/>',
    gota: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
  };
  TP.icono = function (n, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONOS[n] + '</svg>';
  };

  TP.marca = '<svg class="marca" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M5 4.5A2.5 2.5 0 0 1 7.500 2h17A2.5 2.5 0 0 1 27 4.500V7H5zM5 9h22v2.500H5zM5 13.5h22V19a2 2 0 0 1-2 2h-5.500v-1a3.500 3.500 0 0 0-7 0v1H7a2 2 0 0 1-2-2z"/><path d="M13.700 22.200a2.600 2.600 0 0 0 4.600 0l1.200 4.100a4 4 0 1 1-6.200 1.300z"/><circle cx="16" cy="20" r="1.700"/></svg>';

  TP.foto = function (nombre, alt, opts) {
    opts = opts || {};
    return '<img src="' + B + 'assets/fotos/' + nombre + '.jpg" alt="' + TP.esc(alt) + '"' +
      (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' +
      (opts.cls ? ' class="' + opts.cls + '"' : '') + '>';
  };

  TP.abierto = function () {
    var d = new Date(), h = TP.negocio.horario[d.getDay()], m = d.getHours() * 60 + d.getMinutes();
    if (h && m >= h[0] && m < h[1]) return L('Abierto ahora, cierra a las ', 'Open now, closes at ') + TP.hora(h[1]);
    var i, dia = d.getDay();
    if (h && m < h[0]) return L('Cerrado, abre hoy a las ', 'Closed, opens today at ') + TP.hora(h[0]);
    for (i = 1; i <= 7; i++) {
      var s = TP.negocio.horario[(dia + i) % 7];
      if (s) {
        var nombres = [['domingo', 'Sunday'], ['lunes', 'Monday'], ['martes', 'Tuesday'], ['miércoles', 'Wednesday'], ['jueves', 'Thursday'], ['viernes', 'Friday'], ['sábado', 'Saturday']];
        return L('Cerrado, abre ', 'Closed, opens ') + (i === 1 ? L('mañana', 'tomorrow') : L('el ', 'on ') + L(nombres[(dia + i) % 7])) + L(' a las ', ' at ') + TP.hora(s[0]);
      }
    }
    return '';
  };

  var NAV = [
    { id: 'servicios', href: 'servicios/', n: ['Servicios', 'Services'] },
    { id: 'precios', href: 'precios/', n: ['Precios', 'Prices'] },
    { id: 'galeria', href: 'galeria/', n: ['Trabajos', 'Our work'] },
    { id: 'preguntas', href: 'preguntas/', n: ['Preguntas', 'FAQ'] },
    { id: 'contacto', href: 'contacto/', n: ['Contacto', 'Contact'] },
    { id: 'mi-cita', href: 'mi-cita/', n: ['Mi cita', 'My appointment'] }
  ];

  function selectorIdioma() {
    return '<div class="idioma" role="group" aria-label="' + L('Idioma', 'Language') + '">' +
      ['es', 'en'].map(function (l) {
        return '<button type="button" data-lang="' + l + '" lang="' + l + '" aria-pressed="' + (TP.lang === l) + '">' +
          '<span aria-hidden="true">' + l.toUpperCase() + '</span><span class="vh">' + (l === 'es' ? 'Español' : 'English') + '</span></button>';
      }).join('') + '</div>';
  }
  TP.selectorIdioma = selectorIdioma;

  TP.aviso = function () {
    return '<div class="aviso"><p>' + L('Demo ficticia de Tree, no es un negocio real.', 'Fictional demo by Tree, not a real business.') +
      ' <a href="/agencia/">' + L('Ver la agencia', 'See the agency') + '</a></p></div>';
  };

  function cabecera(pagina) {
    return TP.aviso() +
      '<header class="cab"><div class="ancho cab-in">' +
      '<a class="logo" href="' + B + '">' + TP.marca + '<span>Taller <b>Pistón</b></span></a>' +
      '<nav class="nav" id="nav" aria-label="' + L('Principal', 'Main') + '"><ul>' +
      NAV.map(function (n) {
        return '<li><a href="' + B + n.href + '"' + (pagina === n.id ? ' aria-current="page"' : '') + '>' + L(n.n) + '</a></li>';
      }).join('') +
      '</ul></nav>' +
      '<div class="cab-fin">' + selectorIdioma() +
      '<a class="btn btn-p btn-chico cab-cta" href="' + B + 'agendar/">' + L('Agendar cita', 'Book a visit') + '</a>' +
      '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">' + TP.icono('menu', 'ico-abre') + TP.icono('x', 'ico-cierra') + '<span class="vh">' + L('Menú', 'Menu') + '</span></button>' +
      '</div></div></header>';
  }

  function pie() {
    var N = TP.negocio;
    return '<footer class="pie"><div class="ancho"><div class="pie-rejilla">' +
      '<div><a class="logo" href="' + B + '">' + TP.marca + '<span>Taller <b>Pistón</b></span></a>' +
      '<p class="pie-lema">' + L('Mecánica y detailing en el oeste de Phoenix. Se habla español e inglés.', 'Auto repair and detailing in west Phoenix. Spanish and English spoken.') + '</p></div>' +
      '<div><h2>' + L('Servicios', 'Services') + '</h2><ul>' +
      TP.servicios.map(function (s) { return '<li><a href="' + B + 'servicios/' + s.slug + '/">' + L(s.corto) + '</a></li>'; }).join('') +
      '</ul></div>' +
      '<div><h2>' + L('Horario', 'Hours') + '</h2><dl class="pie-horas">' +
      '<dt>' + L('Lunes a viernes', 'Monday to Friday') + '</dt><dd>7:30 a.m. – 6:00 p.m.</dd>' +
      '<dt>' + L('Sábado', 'Saturday') + '</dt><dd>8:00 a.m. – 3:00 p.m.</dd>' +
      '<dt>' + L('Domingo', 'Sunday') + '</dt><dd>' + L('Cerrado', 'Closed') + '</dd></dl></div>' +
      '<div><h2>' + L('Encuéntranos', 'Find us') + '</h2><address>' + N.direccion + '<br>' + N.ciudad + '</address>' +
      '<ul><li><a href="' + N.telHref + '">' + L('Llamar ', 'Call ') + N.tel + '</a></li>' +
      '<li><a href="' + N.smsHref + '">' + L('Mensaje ', 'Text ') + N.sms + '</a></li></ul></div>' +
      '</div><div class="pie-fin"><p>' + L('Negocio, personas, precios y trabajos inventados para mostrar un sitio de Tree. Fotos de archivo.', 'Business, people, prices and jobs are invented to show a Tree website. Stock photos.') + '</p>' +
      '<p><a href="' + B + 'admin/">' + L('Panel del dueño', 'Owner panel') + '</a></p></div></div></footer>';
  }

  // Entrada al hacer scroll
  var observador = null;
  TP.revelar = function (raiz) {
    var els = (raiz || document).querySelectorAll('[data-entra]:not(.visto)');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Array.prototype.forEach.call(els, function (e) { e.classList.add('visto'); });
      return;
    }
    if (!observador) {
      observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          // lo que ya quedó arriba también se muestra
          if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('visto'); observador.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    Array.prototype.forEach.call(els, function (e) { observador.observe(e); });
  };

  TP.selectorTipo = function (nombre) {
    return '<fieldset class="tipos"><legend class="vh">' + L('Tipo de vehículo', 'Vehicle type') + '</legend>' +
      TP.tipos.map(function (t) {
        return '<label><input type="radio" name="' + nombre + '" value="' + t.id + '"' + (t.id === TP.tipo ? ' checked' : '') + '>' +
          '<span><b>' + L(t.corto) + '</b><small>' + t.ej[0] + '</small></span></label>';
      }).join('') + '</fieldset>';
  };

  var estadoPagina = null;

  function pintarShell() {
    var arriba = document.getElementById('shell-top'), abajo = document.getElementById('shell-bottom');
    var pagina = document.body.getAttribute('data-nav') || '';
    if (arriba) arriba.innerHTML = '<a class="saltar" href="#main">' + L('Saltar al contenido', 'Skip to content') + '</a>' + cabecera(pagina);
    if (abajo) abajo.innerHTML = pie();
  }

  function pintar(primera) {
    document.documentElement.lang = TP.lang;
    pintarShell();
    var main = document.getElementById('main');
    if (estadoPagina) {
      var titulo = typeof estadoPagina.titulo === 'function' ? estadoPagina.titulo() : L(estadoPagina.titulo);
      document.title = titulo + ' · Taller Pistón (demo)';
      main.innerHTML = '';
      estadoPagina.render(main);
    }
    TP.revelar(document);
    if (!primera) return;
    if (location.hash) {
      var el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }

  TP.pagina = function (cfg) { estadoPagina = cfg; pintar(true); };

  function cerrarMenu() {
    var b = document.querySelector('.menu-btn');
    if (!b) return;
    b.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-abierto');
  }

  document.addEventListener('click', function (e) {
    var lang = e.target.closest('[data-lang]');
    if (lang) {
      var nuevo = lang.getAttribute('data-lang');
      if (nuevo !== TP.lang) {
        TP.lang = nuevo; poner('tp_lang', nuevo);
        var u = new URL(location.href);
        if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }
        var y = scrollY;
        pintar(false);
        document.querySelectorAll('[data-entra]').forEach(function (x) { x.classList.add('visto'); });
        scrollTo(0, y);
        var f = document.querySelector('[data-lang="' + nuevo + '"]');
        if (f) f.focus({ preventScroll: true });
      }
      return;
    }
    var mb = e.target.closest('.menu-btn');
    if (mb) {
      var abierto = mb.getAttribute('aria-expanded') !== 'true';
      mb.setAttribute('aria-expanded', abierto);
      document.body.classList.toggle('menu-abierto', abierto);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-abierto')) {
      cerrarMenu();
      var b = document.querySelector('.menu-btn');
      if (b) b.focus();
    }
  });
  addEventListener('resize', function () { if (innerWidth > 1040) cerrarMenu(); });
})();
