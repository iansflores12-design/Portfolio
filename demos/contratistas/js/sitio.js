// Cabecera, pie, idioma, menú y entradas al hacer scroll.
(function () {
  var DA = window.DA;
  var B = DA.base;
  var root = document.documentElement;
  var body = document.body;

  var ICONOS = {
    techo: '<path d="M2.5 11.5 12 4l9.5 7.5"/><path d="M5 10.5V20h14v-9.5"/><path d="M8.5 11h7M10 14h4"/>',
    gota: '<path d="M12 3s6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    tormenta: '<path d="M7 15.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.7-.9 4.4 4.4 0 0 1-.3 8.9"/><path d="m12.5 11-3 5h4l-2.5 5"/>',
    metal: '<path d="M3 9.5 12 4l9 5.500"/><path d="M4 9v11M8 7v13M12 4.500V20M16 7v13M20 9v11"/><path d="M3 20h18"/>',
    cocina: '<path d="M4 3.500h16v17H4z"/><path d="M4 9.500h16M12 9.500v11M9.500 13.500v2.500M14.500 13.500v2.500M7.500 6.500h2M11 6.500h2"/>',
    rodillo: '<path d="M4 4h13v5H4z"/><path d="M17 6.500h3V12h-8v3"/><path d="M10.500 15h3v6h-3z"/>',
    tel: '<path d="M5 4h4l1.500 4.500L8 10a12 12 0 0 0 6 6l1.500-2.500L20 15v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4z"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    correo: '<path d="M3 6h18v12H3z"/><path d="m3.500 7 8.500 6.500L20.500 7"/>',
    reloj: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3.500 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    flecha: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    cerrar: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  DA.ico = function (id) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[id] || '') + '</svg>'; };

  DA.logo = '<svg viewBox="0 0 44 28" aria-hidden="true"><path d="M22 1 1 11.500v7L22 8z" fill="currentColor"/><path d="m22 1 21 10.500v7L22 8z" fill="var(--logo-agua, #b2431f)"/><path d="m9 20.500 13-6.500 13 6.500V27H9z" fill="currentColor"/></svg>' +
    '<span><b>Dos Aguas</b><small>Roofing &amp; Remodeling</small></span>';

  function bi(es, en, tag, attrs) {
    tag = tag || 'span';
    return '<' + tag + (attrs ? ' ' + attrs : '') + ' data-en="' + DA.esc(en) + '">' + es + '</' + tag + '>';
  }

  var pagina = body.dataset.pagina || '';
  var links = [
    ['servicios', 'Servicios', 'Services'],
    ['proyectos', 'Proyectos', 'Projects'],
    ['zonas', 'Zonas', 'Service areas'],
    ['preguntas', 'Preguntas', 'FAQ'],
    ['contacto', 'Contacto', 'Contact']
  ];
  var idiomas = '<div class="idioma" role="group" aria-label="Idioma / Language"><button type="button" data-idioma="es" aria-label="Español">ES</button><button type="button" data-idioma="en" aria-label="English">EN</button></div>';

  var aviso = '<div class="aviso">' + bi('Demo ficticia de Tree, no es un negocio real.', 'Fictional demo by Tree, not a real business.') + ' ' + bi('Ver la agencia', 'Visit the agency', 'a', 'href="/agencia/"') + '</div>';

  if (!body.hasAttribute('data-sin-marco')) {
    var cab = '<header class="tope"><div class="tope__in">' +
      '<a class="logo" href="' + B + '">' + DA.logo + '</a>' +
      '<nav class="menu" id="menu" aria-label="Principal" data-en-aria-label="Main">' +
      links.map(function (l) {
        return bi(l[1], l[2], 'a', 'href="' + B + l[0] + '/"' + (pagina === l[0] ? ' aria-current="page"' : ''));
      }).join('') +
      '<a class="tel-top" href="' + DA.telHref + '">' + DA.ico('tel') + '<span class="num">' + DA.tel + '</span></a>' +
      bi('Pedir estimado', 'Get an estimate', 'a', 'class="btn menu__cta" href="' + B + 'estimado/"') +
      '</nav>' +
      idiomas +
      bi('Pedir estimado', 'Get an estimate', 'a', 'class="btn btn--s" href="' + B + 'estimado/"') +
      '<button type="button" class="hamb" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú" data-en-aria-label="Open menu">' + DA.ico('menu') + '</button>' +
      '</div></header>';
    var main = document.getElementById('contenido');
    main.insertAdjacentHTML('beforebegin', aviso + cab);

    var pie = '<footer class="pie"><div class="wrap pie__in">' +
      '<div><a class="logo" href="' + B + '" style="--logo-agua:#ee8a64">' + DA.logo + '</a>' +
      bi('Techos, remodelación y exteriores para casas de Houston y sus alrededores. Atendemos en español y en inglés.', 'Roofing, remodeling and exteriors for homes in Houston and nearby. We work in Spanish and English.', 'p', 'style="margin-top:20px;max-width:34ch"') + '</div>' +
      '<div>' + bi('Servicios', 'Services', 'h2') + '<ul>' + DA.servicios.map(function (s) {
        return '<li>' + bi(s.n[0], s.n[1], 'a', 'href="' + B + 'servicios/' + s.id + '/"') + '</li>';
      }).join('') + '</ul></div>' +
      '<div>' + bi('La empresa', 'Company', 'h2') + '<ul>' +
      links.slice(1).map(function (l) { return '<li>' + bi(l[1], l[2], 'a', 'href="' + B + l[0] + '/"') + '</li>'; }).join('') +
      '<li>' + bi('Pedir estimado', 'Get an estimate', 'a', 'href="' + B + 'estimado/"') + '</li>' +
      '<li>' + bi('Panel del dueño (demo)', 'Owner panel (demo)', 'a', 'href="' + B + 'admin/"') + '</li></ul></div>' +
      '<div>' + bi('Contacto', 'Contact', 'h2') + '<ul>' +
      '<li><a class="num" href="' + DA.telHref + '">' + DA.tel + '</a></li>' +
      '<li><a href="mailto:' + DA.correo + '">' + DA.correo + '</a></li>' +
      '<li>Spring Branch, Houston, TX</li>' +
      '<li>' + bi('Lun a vie, 7:30 a.m. a 6 p.m.', 'Mon to Fri, 7:30 a.m. to 6 p.m.') + '</li>' +
      '<li>' + bi('Sábado, 8 a.m. a 2 p.m.', 'Saturday, 8 a.m. to 2 p.m.') + '</li></ul></div>' +
      '</div><div class="wrap pie__base">' +
      bi('Dos Aguas es una empresa ficticia. Teléfonos, personas y obras son inventados.', 'Dos Aguas is a fictional company. Phones, people and jobs are made up.') +
      bi('Fotos de referencia: Pexels', 'Reference photos: Pexels') +
      bi('Diseño y desarrollo: Tree', 'Design and build: Tree', 'a', 'href="/agencia/"') +
      '</div></footer>';
    var barra = '<div class="barra">' +
      '<a class="btn btn--linea" href="' + DA.telHref + '">' + DA.ico('tel') + bi('Llamar', 'Call') + '</a>' +
      bi('Pedir estimado', 'Get an estimate', 'a', 'class="btn" href="' + B + 'estimado/"') + '</div>';
    main.insertAdjacentHTML('afterend', pie + barra);

    var hamb = document.querySelector('.hamb');
    var menu = document.getElementById('menu');
    var cerrar = function () {
      menu.classList.remove('abierto');
      hamb.setAttribute('aria-expanded', 'false');
      hamb.innerHTML = DA.ico('menu');
    };
    hamb.addEventListener('click', function (e) {
      menu.classList.toggle('sin-mov', e.detail === 0);
      var abrir = !menu.classList.contains('abierto');
      if (!abrir) return cerrar();
      menu.classList.add('abierto');
      hamb.setAttribute('aria-expanded', 'true');
      hamb.innerHTML = DA.ico('cerrar');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) { menu.classList.add('sin-mov'); cerrar(); hamb.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('abierto') && !e.target.closest('.tope')) cerrar();
    });
    // El menú propio del escritorio ya trae el botón; en el desplegable se repite al final.
    var cta = menu.querySelector('.menu__cta');
    var mq = matchMedia('(max-width: 1040px)');
    var ajustar = function () { cta.hidden = !mq.matches; if (!mq.matches) cerrar(); };
    mq.addEventListener('change', ajustar);
    ajustar();
  }

  document.querySelectorAll('[data-ico]').forEach(function (el) { el.outerHTML = DA.ico(el.dataset.ico); });

  /* ---------- Idioma ---------- */
  var ATRIBUTOS = ['alt', 'aria-label', 'placeholder', 'content', 'data-th', 'label'];
  DA.traducir = function (zona) {
    var en = DA.lang() === 'en';
    zona = zona || document;
    zona.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      var texto = en ? el.dataset.en : el.dataset.es;
      if (el.innerHTML !== texto) el.innerHTML = texto;
    });
    ATRIBUTOS.forEach(function (a) {
      zona.querySelectorAll('[data-en-' + a + ']').forEach(function (el) {
        var memo = 'data-es-' + a;
        if (!el.hasAttribute(memo)) el.setAttribute(memo, el.getAttribute(a) || '');
        el.setAttribute(a, el.getAttribute(en ? 'data-en-' + a : memo));
      });
    });
    document.querySelectorAll('[data-idioma]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.idioma === DA.lang()));
    });
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-idioma]');
    if (!b) return;
    root.lang = b.dataset.idioma;
    try { localStorage.setItem('lang', root.lang); } catch (err) {}
    DA.traducir();
    document.dispatchEvent(new CustomEvent('da:idioma'));
    DA.toast({ tipo: 'info', clave: 'idioma', titulo: DA.t(['Ahora en español', 'Now in English']), dura: 2200 });
  });
  DA.traducir();
  root.classList.add('traducido');

  /* ---------- Entradas al hacer scroll: solo las filas imagen/texto ---------- */
  var filas = document.querySelectorAll('.fila');
  if ('IntersectionObserver' in window && filas.length) {
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); ojo.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    filas.forEach(function (el) {
      // Lo que ya está en pantalla al cargar no se esconde para volver a aparecer.
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('visto');
      ojo.observe(el);
    });
    root.classList.add('anima');
  }

  /* ---------- Borde de la cabecera solo cuando hay contenido debajo ---------- */
  var tope = document.querySelector('.tope');
  if (tope && 'IntersectionObserver' in window) {
    var marca = document.createElement('div');
    marca.style.cssText = 'height:1px;margin-bottom:-1px';
    tope.parentNode.insertBefore(marca, tope);
    new IntersectionObserver(function (es) { body.classList.toggle('bajado', !es[0].isIntersecting); }).observe(marca);
  }

  /* ---------- Horario en hora de Houston ---------- */
  DA.abierto = function () {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var m = +p.hour * 60 + +p.minute;
    if (p.weekday === 'Sun') return false;
    if (p.weekday === 'Sat') return m >= 480 && m < 840;
    return m >= 450 && m < 1080;
  };
  var hoy = document.querySelectorAll('[data-hoy]');
  var pintarHoy = function () {
    var a = DA.abierto();
    hoy.forEach(function (el) {
      el.classList.toggle('abierto', a);
      el.textContent = DA.t(a ? ['Abierto ahora en Houston', 'Open now in Houston'] : ['Cerrado ahora. Déjanos tu solicitud', 'Closed right now. Leave us a request']);
    });
  };
  pintarHoy();
  document.addEventListener('da:idioma', pintarHoy);
})();
