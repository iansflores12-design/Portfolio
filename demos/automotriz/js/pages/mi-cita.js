(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var codigo = new URLSearchParams(location.search).get('c') || '';
  var modo = null; // 'cambiar' | 'cancelar'
  var nuevo = null;
  var noHallada = false;
  var FLUJO = ['pedida', 'confirmada', 'taller', 'lista', 'entregada'];

  function linea(c) {
    if (c.estado === 'cancelada') return '<p class="cancelada-nota">' + L('Esta cita está cancelada. El espacio quedó libre.', 'This visit is cancelled. The slot is open again.') + '</p>';
    var n = FLUJO.indexOf(c.estado);
    return '<ol class="linea">' + FLUJO.map(function (id, i) {
      return '<li class="' + (i < n ? 'hecho' : i === n ? 'actual' : '') + '"' + (i === n ? ' aria-current="step"' : '') + '><span></span>' + L(TP.agenda.estado(id).n) + '</li>';
    }).join('') + '</ol>';
  }

  function detalle(c) {
    var editable = c.estado === 'pedida' || c.estado === 'confirmada';
    var html = '<div class="cita-rejilla"><div>';
    html += '<h2 tabindex="-1" id="cita-titulo">' + TP.fecha(c.dia) + ', ' + TP.hora(c.ini) + '</h2><p class="cita-sub">' + TP.esc(c.vehiculo) + '</p>' + linea(c);
    if (modo === 'cambiar') {
      html += '<div class="cambio"><h3>' + L('Escoge el nuevo espacio', 'Pick the new slot') + '</h3>' + TP.selectorFecha(nuevo) +
        '<div class="acciones" style="margin-top:20px"><button type="button" class="btn btn-p" data-accion="guardar"' + (nuevo.ini == null ? ' disabled' : '') + '>' + L('Guardar cambio', 'Save change') + '</button>' +
        '<button type="button" class="btn btn-s" data-accion="volver">' + L('Dejarla como está', 'Keep it as is') + '</button></div></div>';
    } else if (modo === 'cancelar') {
      html += '<div class="cambio" role="alertdialog" aria-label="' + L('Confirmar cancelación', 'Confirm cancellation') + '"><h3>' + L('¿Cancelar esta cita?', 'Cancel this visit?') + '</h3><p>' + L('El espacio se libera para otra persona.', 'The slot opens up for someone else.') + '</p>' +
        '<div class="acciones" style="margin-top:16px">' + TP.botonSostenido('cancelar', L('Mantén para cancelar', 'Hold to cancel')) +
        '<button type="button" class="btn btn-s" data-accion="volver">' + L('No, conservarla', 'No, keep it') + '</button></div></div>';
    } else if (editable) {
      html += '<div class="acciones"><button type="button" class="btn btn-s" data-accion="cambiar">' + L('Cambiar día u hora', 'Change day or time') + '</button>' +
        '<button type="button" class="btn btn-s" data-accion="cancelar">' + L('Cancelar cita', 'Cancel visit') + '</button></div>';
    } else if (c.estado !== 'cancelada') {
      html += '<p class="tenue">' + L('El trabajo ya empezó. Para cambios, llama al ', 'Work has started. For changes call ') + '<a href="' + TP.negocio.telHref + '">' + TP.negocio.tel + '</a>.</p>';
    }
    if (c.estado === 'cancelada') html += '<div class="acciones"><a class="btn btn-p" href="' + B + 'agendar/?s=' + c.items.join(',') + '">' + L('Agendar de nuevo', 'Book again') + '</a></div>';
    html += '</div><div class="orden"><div class="orden-cab"><div><h3>' + L('Orden de trabajo', 'Work order') + '</h3><p>' + TP.esc(c.nombre) + '</p></div><span class="orden-num">' + c.codigo + '</span></div>' +
      '<ul class="orden-lineas">' + TP.lineasCita(c.items, c.tipo) + '</ul>' +
      '<dl class="orden-datos"><div><dt>' + L('Vehículo', 'Vehicle') + '</dt><dd>' + TP.nombreTipo(c.tipo) + '</dd></div>' +
      '<div><dt>' + L('Ese día', 'That day') + '</dt><dd>' + (c.espera ? L('Esperas en el taller', 'You wait at the shop') : L('Dejas el carro', 'You drop it off')) + '</dd></div>' +
      (c.nota ? '<div><dt>' + L('Nota', 'Note') + '</dt><dd>' + TP.esc(c.nota) + '</dd></div>' : '') + '</dl>' +
      '<div class="orden-pie"><span>' + L('Estimado antes de impuestos', 'Estimate before tax') + '</span><strong>' + TP.dinero(c.total) + '</strong></div></div></div>';
    return html;
  }

  function guardadas() {
    var lista = TP.agenda.mias().map(TP.agenda.buscar).filter(Boolean);
    if (!lista.length) return '';
    return '<div class="mias"><h2>' + L('Agendadas en este navegador', 'Booked in this browser') + '</h2><ul>' + lista.map(function (c) {
      return '<li><button type="button" data-ver="' + c.codigo + '"' + (c.codigo === codigo ? ' aria-current="true"' : '') + '><span><b>' + c.codigo + '</b> ' + TP.fecha(c.dia, 'corta') + ', ' + TP.hora(c.ini) + '</span><span class="estado e-' + c.estado + '">' + L(TP.agenda.estado(c.estado).n) + '</span></button></li>';
    }).join('') + '</ul></div>';
  }

  function cuerpo() {
    var c = codigo ? TP.agenda.buscar(codigo) : null;
    return '<div class="ancho portadilla"><h1>' + L('Mi cita', 'My appointment') + '</h1>' +
      '<p>' + L('Escribe tu código para ver en qué va tu carro, cambiar la hora o cancelar.', 'Enter your code to see where your car is, change the time or cancel.') + '</p>' +
      '<form class="buscar-cita" novalidate><div class="campo"><label for="cod">' + L('Código de tu cita', 'Your visit code') + '</label><input id="cod" name="cod" placeholder="TP-0000" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="12" value="' + TP.esc(codigo) + '"' + (noHallada ? ' aria-invalid="true" aria-describedby="no-hay"' : '') + '></div>' +
      '<button class="btn btn-p" type="submit">' + L('Buscar', 'Find') + '</button></form>' +
      (noHallada ? '<p class="error-form" id="no-hay" role="alert">' + L('No hay una cita con ese código en este navegador.', 'No visit with that code in this browser.') + '</p>' : '') +
      '<p><button type="button" class="enlace" data-accion="ejemplo">' + L('Ver una cita de ejemplo', 'Show a sample visit') + '</button></p></div>' +
      '<div class="ancho cita-zona">' + (c ? detalle(c) : '') + guardadas() + '</div>';
  }

  TP.pagina({
    titulo: ['Mi cita', 'My appointment'],
    render: function (main) {
      if (codigo) {
        var c0 = TP.agenda.buscar(codigo);
        noHallada = !c0;
        if (c0) codigo = c0.codigo;
      }
      main.innerHTML = cuerpo();
      if (main.getAttribute('data-listo')) return;
      main.setAttribute('data-listo', '1');

      function pintar(foco) {
        var dias = main.querySelector('.dias'), x = dias ? dias.scrollLeft : 0;
        main.innerHTML = cuerpo();
        dias = main.querySelector('.dias');
        if (dias) dias.scrollLeft = x;
        if (foco) { var f = main.querySelector(foco); if (f) f.focus({ preventScroll: foco !== '#cita-titulo' }); }
      }
      function abrir(cod) {
        var c = TP.agenda.buscar(cod);
        codigo = c ? c.codigo : cod;
        noHallada = !c;
        modo = null;
        history.replaceState(null, '', c ? '?c=' + c.codigo : location.pathname);
        pintar(c ? '#cita-titulo' : '#cod');
        if (!c) TP.toast({ tipo: 'error', titulo: L('No encontramos ese código', 'Code not found'), texto: cod });
      }

      main.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = main.querySelector('#cod').value.trim().toUpperCase();
        if (v) abrir(v);
      });
      main.addEventListener('click', function (e) {
        var ver = e.target.closest('[data-ver]');
        if (ver) { abrir(ver.getAttribute('data-ver')); return; }
        var c = codigo ? TP.agenda.buscar(codigo) : null;
        var d = e.target.closest('[data-dia]');
        if (d && nuevo) { nuevo.dia = d.getAttribute('data-dia'); nuevo.ini = null; pintar('[data-dia="' + nuevo.dia + '"]'); return; }
        var h = e.target.closest('[data-hora]');
        if (h && nuevo) { nuevo.ini = +h.getAttribute('data-hora'); pintar('[data-hora="' + nuevo.ini + '"]'); return; }
        var a = e.target.closest('[data-accion]');
        if (!a) return;
        var accion = a.getAttribute('data-accion');
        if (accion === 'ejemplo') {
          var ej = TP.agenda.leer().citas.filter(function (x) { return x.estado === 'confirmada' && x.origen === 'demo'; })[0] || TP.agenda.leer().citas[0];
          if (ej) abrir(ej.codigo);
          return;
        }
        if (!c) return;
        if (accion === 'cambiar') {
          modo = 'cambiar';
          nuevo = { items: c.items, dia: null, ini: null, ignorar: c.codigo };
          pintar('.cambio [data-dia]:not(:disabled)');
        } else if (accion === 'cancelar') {
          modo = 'cancelar'; pintar('[data-accion="volver"]');
        } else if (accion === 'volver') {
          modo = null; pintar('#cita-titulo');
        } else if (accion === 'guardar' && nuevo.ini != null) {
          // al cambiar de horario vuelve a quedar por confirmar
          if (TP.agenda.mover(c.codigo, nuevo.dia, nuevo.ini)) {
            TP.agenda.cambiar(c.codigo, { estado: 'pedida' });
            modo = null; pintar('#cita-titulo');
            TP.toast({ titulo: L('Cambio guardado', 'Change saved'), texto: L('El taller la vuelve a confirmar', 'The shop will confirm it again') });
          } else { nuevo.ini = null; pintar(); TP.toast({ tipo: 'error', titulo: L('Esa hora se ocupó', 'That time was taken') }); }
        }
      });
      TP.alSostener('cancelar', function () {
        var c = codigo ? TP.agenda.buscar(codigo) : null;
        if (!c || modo !== 'cancelar') return;
        var antes = c.estado;
        TP.agenda.cambiar(c.codigo, { estado: 'cancelada' });
        modo = null; pintar('#cita-titulo');
        TP.toast({ tipo: 'info', titulo: L('Cita cancelada', 'Visit cancelled'), texto: L('El espacio quedó libre', 'The slot is open again'),
          accion: { texto: L('Deshacer', 'Undo'), fn: function () {
            // solo vuelve si nadie tomó el espacio
            if (TP.agenda.mover(c.codigo, c.dia, c.ini)) { TP.agenda.cambiar(c.codigo, { estado: antes }); pintar('#cita-titulo'); }
            else TP.toast({ tipo: 'error', titulo: L('El espacio ya se ocupó', 'The slot was taken') });
          } } });
      });
      addEventListener('storage', function () { if (!modo) pintar(); });
    }
  });
})();
