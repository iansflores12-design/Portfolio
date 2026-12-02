(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var slug = document.body.getAttribute('data-servicio');

  function lista(main) {
    function grupo(area, titulo, texto, papel) {
      return '<section class="sec' + (papel ? ' sec-papel' : '') + '" id="' + area + '"><div class="ancho"><div class="sec-cab"><div><h2>' + titulo + '</h2><p>' + texto + '</p></div></div>' +
        TP.servicios.filter(function (s) { return s.area === area; }).map(function (s, i) { return TP.filaServicio(s, i); }).join('') + '</div></section>';
    }
    main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Servicios', 'Services') + '</h1>' +
      '<p>' + L('Mecánica de todos los días y detailing en el mismo taller, con el precio de partida a la vista.', 'Everyday mechanical work and detailing in one shop, with starting prices up front.') + '</p>' +
      '<div class="acciones" style="margin-top:24px"><a class="btn btn-s btn-chico" href="#mecanica">' + L('Mecánica', 'Mechanical') + '</a><a class="btn btn-s btn-chico" href="#detailing">Detailing</a></div></div>' +
      grupo('mecanica', L('Mecánica', 'Mechanical'), L('Bahías 1 y 2', 'Bays 1 and 2'), true) +
      grupo('detailing', 'Detailing', L('Bahía cerrada, con sombra y luz de inspección', 'Enclosed, shaded bay with inspection lights'), false) +
      TP.cierre();
  }

  function precios(s) {
    return '<div class="tabla-caja" tabindex="0" role="region" aria-label="' + L('Precios por tipo de vehículo', 'Prices by vehicle type') + '"><table class="tabla"><thead><tr><th scope="col">' + L('Trabajo', 'Job') + '</th>' +
      TP.tipos.map(function (t) { return '<th scope="col" data-col="' + t.id + '"' + (t.id === TP.tipo ? ' class="sel"' : '') + '>' + L(t.corto) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + s.items.map(function (id) {
        var it = TP.item(id);
        return '<tr><th scope="row">' + L(it.n) + '<small>' + TP.duracion(it.min) + '</small></th>' +
          TP.tipos.map(function (t) { return '<td data-col="' + t.id + '"' + (t.id === TP.tipo ? ' class="sel"' : '') + '>' + TP.dinero(it.precio[t.id]) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function detalle(main) {
    var s = TP.servicio(slug);
    var principal = s.items[0];
    var otros = TP.servicios.filter(function (x) { return x.slug !== slug && x.area === s.area; }).concat(TP.servicios.filter(function (x) { return x.area !== s.area; })).slice(0, 3);
    main.innerHTML =
      '<div class="ancho det-cab"><div class="det-txt"><nav class="migas" aria-label="' + L('Ruta', 'Breadcrumb') + '"><a href="' + B + 'servicios/">' + L('Servicios', 'Services') + '</a><span aria-hidden="true">/</span><span>' + L(s.corto) + '</span></nav>' +
      '<h1>' + L(s.n) + '</h1><p class="det-resumen">' + L(s.r) + '</p>' +
      '<dl class="det-datos"><div><dt>' + L('Desde', 'From') + '</dt><dd>' + TP.dinero(TP.desde(s.items)) + '</dd></div>' +
      '<div><dt>' + L('Tiempo', 'Time') + '</dt><dd><span class="dial" role="img" aria-label="' + L('Medidor de tiempo', 'Time gauge') + '" style="--p:' + Math.min(1, Math.max.apply(null, s.items.map(function (id) { return TP.item(id).min; })) / 540).toFixed(2) + '"><i></i></span><span>' + L(s.tiempo) + '</span></dd></div></dl>' +
      '<div class="acciones"><a class="btn btn-p" href="' + B + 'agendar/?s=' + principal + '">' + L('Agendar este servicio', 'Book this service') + '</a>' +
      '<a class="btn btn-s" href="' + TP.negocio.smsHref + '">' + L('Preguntar por mensaje', 'Ask by text') + '</a></div></div>' +
      '<div class="det-foto">' + TP.foto(s.foto, L(s.alt), { eager: true }) + '</div></div>' +

      '<section class="sec sec-papel"><div class="ancho det-dos"><div><h2>' + L('Cuándo traerlo', 'When to bring it in') + '</h2><ul class="marcas">' +
      s.cuando.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>' + L('Qué incluye', 'What is included') + '</h2><ul class="incluye">' +
      s.incluye.map(function (x) { return '<li>' + TP.icono('check') + '<span>' + L(x) + '</span></li>'; }).join('') + '</ul></div></div></section>' +

      '<section class="sec"><div class="ancho"><div class="fila"><div class="fila-foto" data-entra="izq">' + TP.foto(s.foto2, L(s.alt2)) + '</div>' +
      '<div data-entra="der"><h2>' + L('Cómo va la visita', 'How the visit goes') + '</h2><ol class="pasos">' +
      s.pasos.map(function (p) { return '<li><div><h3>' + L(p[0]) + '</h3><p>' + L(p[1]) + '</p></div></li>'; }).join('') + '</ol></div></div></div></section>' +

      '<section class="sec sec-papel"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Precios', 'Prices') + '</h2><p>' + L('Por tipo de vehículo, antes de impuestos', 'By vehicle type, before tax') + '</p></div>' +
      '<a class="mas-enlace" href="' + B + 'precios/">' + L('Comparar todo', 'Compare everything') + ' ' + TP.icono('flecha') + '</a></div>' +
      '<div>' + precios(s) + '</div></div></section>' +

      '<section class="sec"><div class="ancho dos-col"><div><h2>' + L('Nos preguntan', 'People ask') + '</h2></div><div>' + TP.faq(s.faq) + '</div></div></section>' +

      '<section class="sec sec-papel"><div class="ancho"><div class="sec-cab"><h2>' + L('Otros servicios', 'Other services') + '</h2></div><div class="otros">' +
      otros.map(function (o) {
        return '<a href="' + B + 'servicios/' + o.slug + '/"><span class="marco">' + TP.foto(o.foto, '') + '</span><b>' + L(o.n) + '</b><span class="tenue">' + L('Desde ', 'From ') + TP.dinero(TP.desde(o.items)) + '</span></a>';
      }).join('') + '</div></div></section>' +
      TP.cierre(null, null, principal);
  }

  TP.pagina({
    titulo: function () { return slug ? L(TP.servicio(slug).n) : L('Servicios', 'Services'); },
    render: slug ? detalle : lista
  });
})();
