(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var q = new URLSearchParams(location.search);
  var sel = {
    items: (q.get('s') || '').split(',').filter(function (id) { return TP.item(id); }),
    dia: null, ini: null,
    vehiculo: '', anio: '', nombre: '', tel: '', nota: '', espera: 'deja'
  };
  var hecha = null;
  var errores = {};

  var GRUPOS = [
    ['mantenimiento', ['Mantenimiento', 'Maintenance']],
    ['reparacion', ['Reparación', 'Repair']],
    ['detailing', ['Detailing', 'Detailing']],
    ['extra', ['Extras', 'Add-ons']]
  ];

  function servicios() {
    return GRUPOS.map(function (g) {
      var lista = TP.catalogo.filter(function (i) { return i.g === g[0]; });
      var abierto = g[0] !== 'extra' || lista.some(function (i) { return sel.items.indexOf(i.id) >= 0; });
      var cuerpo = '<div class="opciones">' + lista.map(function (i) {
        return '<label class="opcion"><input type="checkbox" name="item" value="' + i.id + '"' + (sel.items.indexOf(i.id) >= 0 ? ' checked' : '') + '>' +
          '<span class="caja" aria-hidden="true">' + TP.icono('check') + '</span><span class="opcion-txt"><b>' + L(i.n) + '</b><small>' + L(i.d) + ' · ' + TP.duracion(i.min) + '</small></span>' +
          '<span class="opcion-precio num">' + TP.dinero(i.precio[TP.tipo]) + '</span></label>';
      }).join('') + '</div>';
      return g[0] === 'extra'
        ? '<details class="grupo-op"' + (abierto ? ' open' : '') + '><summary>' + L(g[1]) + ' ' + TP.icono('mas') + '</summary>' + cuerpo + '</details>'
        : '<fieldset class="grupo-op"><legend>' + L(g[1]) + '</legend>' + cuerpo + '</fieldset>';
    }).join('');
  }

  function campo(id, etiqueta, valor, extra, todo) {
    return '<div class="campo' + (todo ? ' todo' : '') + '"><label for="f-' + id + '">' + etiqueta + '</label><input id="f-' + id + '" name="' + id + '" value="' + TP.esc(valor) + '" autocomplete="off" ' + (extra || '') +
      (errores[id] ? ' aria-invalid="true" aria-describedby="e-' + id + '"' : '') + '>' + (errores[id] ? '<span class="error" id="e-' + id + '">' + L(errores[id]) + '</span>' : '') + '</div>';
  }

  function resumen() {
    var t = TP.agenda.totales(sel.items, TP.tipo);
    var cuando = sel.dia && sel.ini != null ? TP.fecha(sel.dia) + ', ' + TP.hora(sel.ini) : L('Sin escoger', 'Not chosen yet');
    return '<div class="orden"><div class="orden-cab"><div><h3>' + L('Tu orden', 'Your work order') + '</h3><p>' + TP.nombreTipo(TP.tipo) + '</p></div><span class="orden-num">' + L('Borrador', 'Draft') + '</span></div>' +
      (sel.items.length ? '<ul class="orden-lineas">' + TP.lineasCita(sel.items, TP.tipo) + '</ul>' : '<p class="orden-vacia">' + L('Todavía no has escogido servicios.', 'No services picked yet.') + '</p>') +
      '<dl class="orden-datos"><div><dt>' + L('Día y hora', 'Day and time') + '</dt><dd>' + cuando + '</dd></div>' +
      '<div><dt>' + L('Tiempo en el taller', 'Shop time') + '</dt><dd>' + (t.min ? TP.duracion(t.min) : '–') + '</dd></div></dl>' +
      '<div class="orden-pie"><span>' + L('Estimado antes de impuestos', 'Estimate before tax') + '</span><strong>' + TP.dinero(t.precio) + '</strong></div>' +
      '<div class="orden-accion"><button type="submit" form="form-cita" class="btn btn-p">' + L('Apartar mi cita', 'Reserve my visit') + '</button>' +
      '<p class="error-form" role="alert">' + (Object.keys(errores).length ? L('Falta algo. Revisa los pasos marcados.', 'Something is missing. Check the marked steps.') : '') + '</p></div></div>';
  }

  function barra() {
    var t = TP.agenda.totales(sel.items, TP.tipo);
    return '<span><b class="num">' + TP.dinero(t.precio) + '</b> ' + sel.items.length + L(sel.items.length === 1 ? ' servicio' : ' servicios', sel.items.length === 1 ? ' service' : ' services') + '</span>' +
      '<a class="btn btn-p btn-chico" href="#resumen">' + L('Ver orden', 'See order') + '</a>';
  }

  function paso(n, id, titulo, cuerpo) {
    return '<section class="paso" id="' + id + '" aria-labelledby="t-' + id + '"><h2 id="t-' + id + '"><span class="paso-n" aria-hidden="true">' + n + '</span>' + titulo + '</h2>' +
      (errores[id] ? '<p class="error-paso">' + L(errores[id]) + '</p>' : '') + cuerpo + '</section>';
  }

  function formulario(main) {
    main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Agendar cita', 'Book a visit') + '</h1>' +
      '<p>' + L('Escoge vehículo, servicio, día y hora. Solo aparecen los espacios libres.', 'Pick vehicle, service, day and time. Only open slots show up.') + '</p></div>' +
      '<div class="ancho agendar"><form id="form-cita" novalidate>' +
      paso(1, 'vehiculo-paso', L('Tu vehículo', 'Your vehicle'), TP.selectorTipo('tipo') + '<div class="campos" style="margin-top:16px">' +
        campo('anio', L('Año', 'Year'), sel.anio, 'inputmode="numeric" maxlength="4"') +
        campo('vehiculo', L('Marca y modelo', 'Make and model'), sel.vehiculo, 'maxlength="40" enterkeyhint="next"') + '</div>') +
      paso(2, 'items', L('¿Qué necesita?', 'What does it need?'), '<div id="lista-servicios">' + servicios() + '</div>') +
      paso(3, 'cuando', L('Día y hora', 'Day and time'), '<div id="fecha">' + TP.selectorFecha(sel) + '</div>') +
      paso(4, 'datos', L('Tus datos', 'Your details'), '<div class="campos">' +
        campo('nombre', L('Nombre', 'Name'), sel.nombre, 'maxlength="60" enterkeyhint="next"') +
        campo('tel', L('Teléfono celular', 'Mobile phone'), sel.tel, 'type="tel" inputmode="tel" maxlength="20" enterkeyhint="done"') +
        '<fieldset class="todo espera"><legend class="rotulo">' + L('Ese día', 'That day') + '</legend>' +
        '<label><input type="radio" name="espera" value="deja"' + (sel.espera === 'deja' ? ' checked' : '') + '> ' + L('Dejo el carro', 'I will drop it off') + '</label>' +
        '<label><input type="radio" name="espera" value="espera"' + (sel.espera === 'espera' ? ' checked' : '') + '> ' + L('Espero en el taller', 'I will wait at the shop') + '</label></fieldset>' +
        '<div class="campo todo"><label for="f-nota">' + L('Algo que debamos saber (opcional)', 'Anything we should know (optional)') + '</label><textarea id="f-nota" name="nota" maxlength="300">' + TP.esc(sel.nota) + '</textarea></div></div>' +
        '<p class="nota-demo" style="margin-top:12px">' + L('Demo: usa datos inventados. La cita se guarda solo en este navegador y no se envía a nadie.', 'Demo: use made-up details. The booking is saved only in this browser and sent to no one.') + '</p>') +
      '</form><aside class="resumen" id="resumen" aria-label="' + L('Resumen de tu orden', 'Order summary') + '">' + resumen() + '</aside></div>' +
      '<div class="barra-orden" id="barra">' + barra() + '</div>';
  }

  function confirmacion(main) {
    var c = hecha;
    main.innerHTML = '<div class="ancho confirmada"><div><h1 tabindex="-1" id="listo">' + L('Tu espacio quedó apartado', 'Your slot is reserved') + '</h1>' +
      '<p>' + L('Guarda este código para ver, cambiar o cancelar la cita.', 'Keep this code to view, change or cancel the visit.') + '</p>' +
      '<p class="codigo">' + c.codigo + '</p><p class="copiar"><button type="button" class="enlace" data-copiar="' + c.codigo + '">' + L('Copiar código', 'Copy code') + '</button></p>' +
      '<ul class="marcas"><li>' + L('El taller la confirma desde su panel.', 'The shop confirms it from its panel.') + '</li>' +
      '<li>' + L('En un sitio real te llegaría un mensaje. En la demo no se envía nada.', 'On a real site you would get a text. This demo sends nothing.') + '</li></ul>' +
      '<div class="acciones" style="margin-top:28px"><a class="btn btn-p" href="' + B + 'mi-cita/?c=' + c.codigo + '">' + L('Ver mi cita', 'View my visit') + '</a>' +
      '<a class="btn btn-s" href="' + B + 'admin/#cita=' + c.codigo + '">' + L('Verla como el dueño', 'See it as the owner') + '</a></div></div>' +
      '<div class="orden"><div class="orden-cab"><div><h3>' + L('Orden de trabajo', 'Work order') + '</h3><p>' + TP.esc(c.vehiculo) + '</p></div><span class="orden-num">' + c.codigo + '</span></div>' +
      '<ul class="orden-lineas">' + TP.lineasCita(c.items, c.tipo) + '</ul>' +
      '<dl class="orden-datos"><div><dt>' + L('Día y hora', 'Day and time') + '</dt><dd>' + TP.fecha(c.dia) + ', ' + TP.hora(c.ini) + '</dd></div>' +
      '<div><dt>' + L('Estado', 'Status') + '</dt><dd><span class="estado e-' + c.estado + '">' + L(TP.agenda.estado(c.estado).n) + '</span></dd></div></dl>' +
      '<div class="orden-pie"><span>' + L('Estimado antes de impuestos', 'Estimate before tax') + '</span><strong>' + TP.dinero(c.total) + '</strong></div></div></div>';
  }

  function validar() {
    errores = {};
    if (!/^(19[5-9]\d|20[0-3]\d)$/.test(sel.anio.trim())) errores.anio = ['Escribe el año con 4 dígitos', 'Enter a 4-digit year'];
    if (sel.vehiculo.trim().length < 2) errores.vehiculo = ['Escribe marca y modelo', 'Enter make and model'];
    if (!sel.items.length) errores.items = ['Escoge al menos un servicio', 'Pick at least one service'];
    if (!sel.dia || sel.ini == null) errores.cuando = ['Escoge día y hora', 'Pick a day and time'];
    if (sel.nombre.trim().length < 2) errores.nombre = ['Escribe tu nombre', 'Enter your name'];
    if (sel.tel.replace(/\D/g, '').length < 10) errores.tel = ['El teléfono lleva 10 dígitos', 'Phone needs 10 digits'];
    return !Object.keys(errores).length;
  }

  TP.pagina({
    titulo: ['Agendar cita', 'Book a visit'],
    render: function (main) {
      if (hecha) { confirmacion(main); } else { formulario(main); }
      if (main.getAttribute('data-listo')) return;
      main.setAttribute('data-listo', '1');

      function pintarFecha(foco) {
        if (sel.dia && sel.ini != null && TP.agenda.horasLibres(sel.dia, sel.items).indexOf(sel.ini) < 0) sel.ini = null;
        if (sel.dia && !TP.agenda.horasLibres(sel.dia, sel.items).length) sel.dia = null;
        var caja = main.querySelector('#fecha');
        var x = caja.querySelector('.dias') ? caja.querySelector('.dias').scrollLeft : 0;
        caja.innerHTML = TP.selectorFecha(sel);
        caja.querySelector('.dias').scrollLeft = x;
        if (foco) { var f = caja.querySelector(foco); if (f) f.focus({ preventScroll: true }); }
      }
      function pintarResumen() {
        main.querySelector('#resumen').innerHTML = resumen();
        main.querySelector('#barra').innerHTML = barra();
      }
      function limpiar(clave) {
        if (!errores[clave]) return;
        delete errores[clave];
        var c = main.querySelector('#f-' + clave);
        if (c) {
          c.removeAttribute('aria-invalid');
          var e = main.querySelector('#e-' + clave);
          if (e) e.remove();
        } else {
          var p = main.querySelector('#' + clave + ' .error-paso');
          if (p) p.remove();
        }
      }

      // avisa al salir del campo, sin esperar al envío
      main.addEventListener('focusout', function (e) {
        var n = e.target.name, v = (e.target.value || '').trim(), msg = null;
        if (!v || errores[n]) return;
        if (n === 'anio' && !/^(19[5-9]\d|20[0-3]\d)$/.test(v)) msg = ['Escribe el año con 4 dígitos', 'Enter a 4-digit year'];
        if (n === 'tel' && v.replace(/\D/g, '').length < 10) msg = ['El teléfono lleva 10 dígitos', 'Phone needs 10 digits'];
        if (!msg) return;
        errores[n] = msg;
        e.target.setAttribute('aria-invalid', 'true');
        e.target.setAttribute('aria-describedby', 'e-' + n);
        e.target.insertAdjacentHTML('afterend', '<span class="error" id="e-' + n + '">' + L(msg) + '</span>');
      });
      main.addEventListener('input', function (e) {
        var n = e.target.name;
        if (n === 'anio' || n === 'vehiculo' || n === 'nombre' || n === 'tel' || n === 'nota') { sel[n] = e.target.value; limpiar(n); }
      });
      main.addEventListener('change', function (e) {
        if (e.target.name === 'tipo') {
          TP.setTipo(e.target.value);
          main.querySelector('#lista-servicios').innerHTML = servicios();
          pintarResumen();
        } else if (e.target.name === 'item') {
          var id = e.target.value;
          sel.items = sel.items.filter(function (x) { return x !== id; });
          if (e.target.checked) sel.items.push(id);
          limpiar('items');
          pintarFecha();
          pintarResumen();
        } else if (e.target.name === 'espera') {
          sel.espera = e.target.value;
        }
      });
      main.addEventListener('click', function (e) {
        var d = e.target.closest('[data-dia]');
        if (d) {
          sel.dia = d.getAttribute('data-dia'); sel.ini = null;
          pintarFecha('[data-dia="' + sel.dia + '"]'); pintarResumen();
          return;
        }
        var h = e.target.closest('[data-hora]');
        if (h) {
          sel.ini = +h.getAttribute('data-hora'); limpiar('cuando');
          pintarFecha('[data-hora="' + sel.ini + '"]'); pintarResumen();
        }
      });
      main.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validar()) {
          formulario(main);
          TP.toast({ tipo: 'ojo', titulo: L('Falta algo', 'Something is missing'), texto: L('Revisa los pasos marcados', 'Check the marked steps') });
          var primero = main.querySelector('[aria-invalid="true"], .error-paso');
          if (primero) {
            if (primero.focus && primero.tagName === 'INPUT') primero.focus();
            else primero.closest('.paso').scrollIntoView();
          }
          return;
        }
        var cita = TP.agenda.crear({
          dia: sel.dia, ini: sel.ini, items: sel.items, tipo: TP.tipo, vehiculo: sel.vehiculo.trim() + ' ' + sel.anio.trim(),
          nombre: sel.nombre.trim(), tel: sel.tel.trim(), nota: sel.nota.trim(), espera: sel.espera === 'espera'
        });
        if (!cita) {
          sel.ini = null;
          errores = { cuando: ['Ese espacio se acaba de ocupar. Escoge otra hora.', 'That slot was just taken. Pick another time.'] };
          formulario(main);
          main.querySelector('#cuando').scrollIntoView();
          TP.toast({ tipo: 'error', titulo: L('Esa hora se ocupó', 'That time was taken'), texto: L('Escoge otra hora', 'Pick another time') });
          return;
        }
        hecha = cita;
        TP.agenda.recordar(cita.codigo);
        confirmacion(main);
        scrollTo(0, 0);
        main.querySelector('#listo').focus({ preventScroll: true });
        TP.toast({ titulo: L('Cita apartada', 'Visit reserved'), texto: TP.fecha(cita.dia) + ', ' + TP.hora(cita.ini) });
      });
    }
  });
})();
