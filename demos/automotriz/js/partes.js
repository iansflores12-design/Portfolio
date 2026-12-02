/* Bloques que usan varias páginas. */
(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base, A = function () { return TP.agenda; };

  TP.mapa = function () {
    var calles = '';
    var i;
    for (i = 40; i < 360; i += 64) calles += '<path d="M-20 ' + i + 'H620"/>';
    for (i = 30; i < 600; i += 92) calles += '<path d="M' + i + ' -20V380"/>';
    return '<figure class="mapa"><svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' +
      L('Plano ilustrativo con la ubicación del taller en la calle Pistón', 'Illustrative map showing the shop on Calle Pistón') + '">' +
      '<rect width="600" height="360" fill="#1b1e22"/>' +
      '<rect x="220" y="46" width="78" height="52" fill="#202a26"/><rect x="404" y="238" width="78" height="52" fill="#202a26"/>' +
      '<g stroke="#2d3238" stroke-width="10" fill="none">' + calles + '</g>' +
      '<path d="M-20 196H620" stroke="#2d3238" stroke-width="24" fill="none"/>' +
      '<path d="M-20 330C140 300 220 250 330 120S500 20 620 10" stroke="#101216" stroke-width="16" fill="none"/>' +
      '<text x="150" y="200" font-size="12" fill="#98a0aa" font-family="sans-serif">W Calle Pistón</text>' +
      '<g transform="translate(314 150)"><path d="M0 40C-4 40-26 14-26-2a26 26 0 1 1 52 0C26 14 4 40 0 40z" fill="#e0312b"/>' +
      '<g transform="translate(-14 -17) scale(.88)" fill="#fff"><path d="M5 4.5A2.500 2.500 0 0 1 7.500 2h17A2.500 2.500 0 0 1 27 4.500V7H5zM5 9h22v2.500H5zM5 13.500h22V19a2 2 0 0 1-2 2h-5.500v-1a3.500 3.500 0 0 0-7 0v1H7a2 2 0 0 1-2-2z"/><path d="M13.700 22.200a2.600 2.600 0 0 0 4.600 0l1.200 4.100a4 4 0 1 1-6.200 1.300z"/></g></g>' +
      '</svg><figcaption>' + L('Plano ilustrativo', 'Illustrative map') + '</figcaption></figure>';
  };

  TP.visita = function (titulo, nivel) {
    var N = TP.negocio, h = nivel || 'h2';
    return '<div class="visita"><div><' + h + '>' + titulo + '</' + h + '><div class="datos">' +
      '<div>' + TP.icono('pin') + '<p>' + N.direccion + ', ' + N.ciudad + '<small>' + L('Estacionamiento junto a la bahía 1', 'Parking next to bay 1') + '</small></p></div>' +
      '<div>' + TP.icono('reloj') + '<p>' + TP.abierto() + '<small>' + L('Lun a vie 7:30 a.m. a 6:00 p.m., sáb 8:00 a.m. a 3:00 p.m.', 'Mon–Fri 7:30 a.m. to 6:00 p.m., Sat 8:00 a.m. to 3:00 p.m.') + '</small></p></div>' +
      '<div>' + TP.icono('tel') + '<p><a href="' + N.telHref + '">' + N.tel + '</a><small>' + L('Para urgencias y preguntas rápidas', 'For urgent issues and quick questions') + '</small></p></div>' +
      '<div>' + TP.icono('sms') + '<p><a href="' + N.smsHref + '">' + N.sms + '</a><small>' + L('Mensajes de texto con fotos del problema', 'Text us photos of the problem') + '</small></p></div>' +
      '</div><div class="acciones"><a class="btn btn-p" href="' + B + 'agendar/">' + L('Agendar cita', 'Book a visit') + '</a>' +
      '<a class="btn btn-s" href="' + N.telHref + '">' + L('Llamar', 'Call') + '</a></div></div>' + TP.mapa() + '</div>';
  };

  TP.cierre = function (titulo, texto, ids) {
    return '<section class="cierre"><div class="ancho"><div><h2>' + (titulo || L('Escoge tu hora y trae el carro', 'Pick a time and bring the car')) + '</h2>' +
      '<p>' + (texto || L('Solo ves los espacios que de verdad están libres', 'You only see times that are really open')) + '</p></div>' +
      '<div class="acciones"><a class="btn btn-p" href="' + B + 'agendar/' + (ids ? '?s=' + ids : '') + '">' + L('Agendar cita', 'Book a visit') + '</a>' +
      '<a class="btn btn-s" href="' + TP.negocio.telHref + '">' + TP.negocio.tel + '</a></div></div></section>';
  };

  TP.faq = function (pares) {
    return '<div class="faq">' + pares.map(function (par) {
      return '<details><summary><span>' + L(par[0]) + '</span>' + TP.icono('mas') + '</summary><p>' + L(par[1]) + '</p></details>';
    }).join('') + '</div>';
  };

  TP.desde = function (ids) {
    var min = Infinity;
    ids.forEach(function (id) {
      var it = TP.item(id);
      if (it && it.g !== 'extra') min = Math.min(min, it.precio.sedan);
    });
    return min;
  };

  TP.filaServicio = function (s, i, nivel) {
    var h = nivel || 'h3', par = i % 2 === 0;
    return '<article class="fila">' +
      '<div class="fila-foto" data-entra="' + (par ? 'izq' : 'der') + '">' + TP.foto(s.foto, L(s.alt)) + '</div>' +
      '<div class="fila-txt" data-entra="' + (par ? 'der' : 'izq') + '"><' + h + ' class="fila-titulo">' + L(s.n) + '</' + h + '>' +
      '<p>' + L(s.r) + '</p><ul class="marcas">' + s.incluye.slice(0, 3).map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="fila-pie"><span class="desde">' + L('Desde', 'From') + '<b>' + TP.dinero(TP.desde(s.items)) + '</b></span>' +
      '<a class="mas-enlace" href="' + B + 'servicios/' + s.slug + '/">' + L('Ver detalles', 'See details') + '<span class="vh">: ' + L(s.n) + '</span> ' + TP.icono('flecha') + '</a></div></div></article>';
  };

  /* Selector de día y hora, usado al agendar y al cambiar una cita */
  TP.selectorFecha = function (sel) {
    var ag = A(), hoy = ag.hoy(), dias = [], i;
    for (i = 0; i < 21; i++) {
      var d = ag.sumar(hoy, i);
      var libres = sel.items.length ? ag.horasLibres(d, sel.items, sel.ignorar) : [];
      dias.push({ d: d, cerrado: !ag.horarioDe(d), n: libres.length });
    }
    var horas = sel.dia && sel.items.length ? ag.horasLibres(sel.dia, sel.items, sel.ignorar) : [];
    var loc = TP.lang === 'en' ? 'en-US' : 'es-US';
    var html = '<div class="dias" role="group" aria-label="' + L('Día', 'Day') + '">' + dias.map(function (x) {
      var f = ag.fecha(x.d);
      var sin = !sel.items.length || x.cerrado || !x.n;
      var estado = x.cerrado ? L('Cerrado', 'Closed') : !sel.items.length ? '' : x.n ? x.n + L(x.n === 1 ? ' hora' : ' horas', x.n === 1 ? ' time' : ' times') : L('Lleno', 'Full');
      return '<button type="button" data-dia="' + x.d + '" aria-pressed="' + (sel.dia === x.d) + '"' + (sin ? ' disabled' : '') + '>' +
        '<span>' + f.toLocaleDateString(loc, { weekday: 'short' }).replace('.', '') + '</span><b>' + f.getDate() + '</b>' +
        '<span>' + f.toLocaleDateString(loc, { month: 'short' }).replace('.', '') + '</span><small>' + (estado || '&nbsp;') + '</small></button>';
    }).join('') + '</div>';
    html += '<div class="horas-caja" aria-live="polite">';
    if (!sel.items.length) html += '<p class="tenue">' + L('Primero escoge al menos un servicio.', 'Pick at least one service first.') + '</p>';
    else if (!sel.dia) html += '<p class="tenue">' + L('Escoge un día para ver las horas libres.', 'Pick a day to see open times.') + '</p>';
    else if (!horas.length) html += '<p class="tenue">' + L('Ese día ya no tiene espacio para este trabajo. Prueba otro.', 'No room left that day for this job. Try another.') + '</p>';
    else {
      html += '<p class="rotulo">' + TP.fecha(sel.dia) + '</p><div class="horas" role="group" aria-label="' + L('Hora', 'Time') + '">' +
        horas.map(function (m) { return '<button type="button" data-hora="' + m + '" aria-pressed="' + (sel.ini === m) + '">' + TP.hora(m) + '</button>'; }).join('') + '</div>';
    }
    return html + '</div>';
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copiar]');
    if (!b) return;
    var c = b.getAttribute('data-copiar');
    var falla = function () { TP.toast({ tipo: 'ojo', titulo: L('No se pudo copiar', 'Could not copy'), texto: L('Anota el código ', 'Write down code ') + c }); };
    if (!navigator.clipboard) return falla();
    navigator.clipboard.writeText(c).then(function () { TP.toast({ titulo: L('Código copiado', 'Code copied'), texto: c }); }, falla);
  });

  TP.lineasCita = function (ids, tipo) {
    return ids.filter(TP.item).map(function (id) {
      var it = TP.item(id);
      return '<li><div><b>' + L(it.n) + '</b><small>' + TP.duracion(it.min) + '</small></div><span class="num">' + TP.dinero(it.precio[tipo]) + '</span></li>';
    }).join('');
  };
  TP.nombreTipo = function (id) {
    return L(TP.tipos.filter(function (t) { return t.id === id; })[0].n);
  };
})();
