(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var DET = ['lavado', 'interior', 'completo', 'pulido', 'ceramico'];
  var MANT = ['aceite', 'verano', 'viaje'];
  var NOMBRES_CORTOS = { lavado: ['Lavado', 'Wash'], interior: ['Interior', 'Interior'], completo: ['Completo', 'Full'], pulido: ['Pulido', 'Polish'], ceramico: ['Cerámico', 'Ceramic'] };

  var MANT_INCLUYE = {
    aceite: [['Aceite sintético y filtro', 'Synthetic oil and filter'], ['Revisión de 20 puntos', '20-point check'], ['Presión de llantas', 'Tire pressure']],
    verano: [['Presiones del aire acondicionado', 'A/C pressure readings'], ['Prueba de batería y carga', 'Battery and charging test'], ['Refrigerante, mangueras y bandas', 'Coolant, hoses and belts'], ['Estado de las llantas', 'Tire condition']],
    viaje: [['30 puntos con reporte', '30 points with a report'], ['Frenos, luces y líquidos', 'Brakes, lights and fluids'], ['Llanta de refacción y gato', 'Spare tire and jack'], ['Batería y alternador', 'Battery and alternator']]
  };

  function paquete(id, incluye) {
    var it = TP.item(id);
    return '<article class="paq"><h3>' + L(it.n) + '</h3><p class="paq-d">' + L(it.d) + '</p>' +
      '<p class="paq-precio num">' + TP.dinero(it.precio[TP.tipo]) + '</p><p class="tenue">' + TP.duracion(it.min) + ' · ' + L(TP.tipos.filter(function (t) { return t.id === TP.tipo; })[0].corto) + '</p>' +
      (incluye ? '<ul class="marcas">' + incluye.map(function (x) { return '<li>' + L(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<a class="btn btn-s" href="' + B + 'agendar/?s=' + id + '&amp;tipo=' + TP.tipo + '">' + L('Agendar', 'Book') + '<span class="vh">: ' + L(it.n) + '</span></a></article>';
  }

  function matriz() {
    return '<div class="tabla-caja" tabindex="0" role="region" aria-label="' + L('Comparación de paquetes de detailing', 'Detailing package comparison') + '"><table class="tabla matriz"><thead><tr><th scope="col">' + L('Incluye', 'Includes') + '</th>' +
      DET.map(function (id) { return '<th scope="col">' + L(NOMBRES_CORTOS[id]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      TP.matriz.map(function (f) {
        return '<tr><th scope="row">' + L(f.n) + '</th>' + DET.map(function (id) {
          if (f.en.indexOf(id) < 0) return '<td><span class="no" aria-hidden="true">–</span><span class="vh">No</span></td>';
          if (f.v && f.v[id]) return '<td><small>' + L(f.v[id]) + '</small></td>';
          return '<td><span class="si" aria-hidden="true"></span><span class="vh">' + L('Sí', 'Yes') + '</span></td>';
        }).join('') + '</tr>';
      }).join('') + '<tr class="total"><th scope="row">' + L('Precio', 'Price') + '</th>' + DET.map(function (id) { return '<td class="num">' + TP.dinero(TP.item(id).precio[TP.tipo]) + '</td>'; }).join('') +
      '</tr></tbody></table></div>';
  }

  function tablaTipos(ids) {
    return '<div class="tabla-caja" tabindex="0" role="region" aria-label="' + L('Tabla de precios', 'Price table') + '"><table class="tabla"><thead><tr><th scope="col">' + L('Trabajo', 'Job') + '</th>' +
      TP.tipos.map(function (t) { return '<th scope="col"' + (t.id === TP.tipo ? ' class="sel"' : '') + '>' + L(t.corto) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ids.map(function (id) {
        var it = TP.item(id);
        return '<tr><th scope="row"><a href="' + B + 'agendar/?s=' + id + '&amp;tipo=' + TP.tipo + '">' + L(it.n) + '</a><small>' + L(it.d) + '</small></th>' +
          TP.tipos.map(function (t) { return '<td' + (t.id === TP.tipo ? ' class="sel"' : '') + '>' + TP.dinero(it.precio[t.id]) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function cuerpo() {
    var det = {};
    DET.forEach(function (id) { det[id] = null; });
    var reparaciones = TP.catalogo.filter(function (i) { return i.g === 'reparacion'; }).map(function (i) { return i.id; });
    var extras = TP.catalogo.filter(function (i) { return i.g === 'extra'; }).map(function (i) { return i.id; });
    return '<section class="sec sec-papel" id="detailing"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Paquetes de detailing', 'Detailing packages') + '</h2><p>' + L('Del lavado a mano al cerámico', 'From a hand wash to ceramic coating') + '</p></div></div>' +
      '<div class="paqs paqs-5">' + DET.map(function (id) { return paquete(id); }).join('') + '</div>' +
      '<div style="margin-top:40px"><p class="desliza tenue">' + L('Desliza la tabla para comparar', 'Swipe the table to compare') + '</p>' + matriz() + '</div></div></section>' +
      '<section class="sec" id="mantenimiento"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Mantenimiento', 'Maintenance') + '</h2><p>' + L('Lo que evita quedarte tirado en el freeway', 'What keeps you off the side of the freeway') + '</p></div></div>' +
      '<div class="paqs">' + MANT.map(function (id) { return paquete(id, MANT_INCLUYE[id]); }).join('') + '</div></div></section>' +
      '<section class="sec sec-papel" id="reparaciones"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Reparaciones comunes', 'Common repairs') + '</h2></div></div><div>' + tablaTipos(reparaciones) + '</div></div></section>' +
      '<section class="sec" id="extras"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Extras', 'Add-ons') + '</h2><p>' + L('Se suman a cualquier cita', 'Add them to any visit') + '</p></div></div><div>' + tablaTipos(extras) + '</div></div></section>';
  }

  TP.pagina({
    titulo: ['Paquetes y precios', 'Packages and prices'],
    render: function (main) {
      main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Paquetes y precios', 'Packages and prices') + '</h1>' +
        '<p>' + L('Escoge tu tipo de vehículo y todos los precios se ajustan. Antes de impuestos.', 'Pick your vehicle type and every price adjusts. Before tax.') + '</p></div>' +
        '<div class="barra-tipos"><div class="ancho">' + TP.selectorTipo('tipo-precios') + '</div></div><div id="cuerpo">' + cuerpo() + '</div>' +
        '<section class="sec sec-papel"><div class="ancho dos-col"><div><h2>' + L('Letra chica, en grande', 'The fine print, in plain sight') + '</h2></div><div>' +
        TP.faq(TP.preguntas[1].q) + '</div></div></section>' + TP.cierre();

      main.addEventListener('change', function (e) {
        if (e.target.name !== 'tipo-precios') return;
        TP.setTipo(e.target.value);
        var c = main.querySelector('#cuerpo');
        c.innerHTML = cuerpo();
        c.querySelectorAll('[data-entra]').forEach(function (x) { x.classList.add('visto'); });
      });
    }
  });
})();
