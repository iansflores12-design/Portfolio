/* Panel del dueño. Lee y escribe la misma agenda local que usa el sitio. */
(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base, ag = TP.agenda;
  var VISTAS = [['agenda', ['Agenda', 'Schedule']], ['pendientes', ['Por confirmar', 'To confirm']], ['mensajes', ['Mensajes', 'Messages']], ['horario', ['Bloqueos', 'Time blocks']]];
  var FLUJO = ['pedida', 'confirmada', 'taller', 'lista', 'entregada'];
  var SIGUIENTE = { pedida: ['Confirmar', 'Confirm'], confirmada: ['Recibir en el taller', 'Check in'], taller: ['Marcar lista', 'Mark ready'], lista: ['Entregar', 'Deliver'] };
  var PX = 1.25; // píxeles por minuto en la rejilla

  var vista = 'agenda';
  var dia = ag.hoy();
  var abierta = null;   // código en la ficha
  var dialogo = null;   // 'ficha' | 'nueva' | 'bloqueo' | 'reiniciar'
  var nueva = null;
  var mover = null;
  var errorDlg = '';

  if (!ag.horarioDe(dia)) { dia = ag.sumar(dia, 1); }

  function leerHash() {
    var h = location.hash.slice(1);
    if (h.indexOf('cita=') === 0) {
      var c = ag.buscar(h.slice(5));
      if (c) { vista = 'agenda'; dia = c.dia; abierta = c.codigo; dialogo = 'ficha'; }
    } else if (VISTAS.some(function (v) { return v[0] === h; })) vista = h;
  }

  function nombres(c) { return c.items.filter(TP.item).map(function (id) { return L(TP.item(id).n); }).join(', '); }
  function chip(c) { return '<span class="estado e-' + c.estado + '">' + L(ag.estado(c.estado).n) + '</span>'; }
  function activas(data, d) { return data.citas.filter(function (c) { return c.dia === d && c.estado !== 'cancelada'; }).sort(function (a, b) { return a.ini - b.ini; }); }
  function bahia(id) { return ag.bahias.filter(function (b) { return b.id === id; })[0]; }
  function finDe(c) { var t = c.tramos[c.tramos.length - 1]; return t.ini + t.dur; }

  function barra(data) {
    var pend = data.citas.filter(function (c) { return c.estado === 'pedida' && c.dia >= ag.hoy(); }).length;
    var sin = data.mensajes.filter(function (m) { return !m.leido; }).length;
    return '<header class="p-cab"><a class="logo" href="' + B + 'admin/">' + TP.marca + '<span>Taller <b>Pistón</b></span></a><span class="p-etiqueta">' + L('Panel del dueño', 'Owner panel') + '</span>' +
      '<div class="p-cab-fin">' + TP.selectorIdioma() + '<button type="button" class="btn btn-s btn-chico" data-a="reiniciar">' + L('Restablecer demo', 'Reset demo') + '</button>' +
      '<a class="btn btn-s btn-chico" href="' + B + '">' + L('Ver el sitio', 'View site') + '</a></div></header>' +
      '<nav class="p-lado" aria-label="' + L('Secciones del panel', 'Panel sections') + '"><ul>' + VISTAS.map(function (v) {
        var n = v[0] === 'pendientes' ? pend : v[0] === 'mensajes' ? sin : 0;
        return '<li><button type="button" data-vista="' + v[0] + '"' + (v[0] === vista ? ' aria-current="page"' : '') + '>' + L(v[1]) + (n ? '<span class="p-cuenta">' + n + '</span>' : '') + '</button></li>';
      }).join('') + '</ul></nav>';
  }

  function cifras(data) {
    var hoy = activas(data, dia);
    var datos = [
      [hoy.length, [dia === ag.hoy() ? 'Carros hoy' : 'Carros ese día', dia === ag.hoy() ? 'Cars today' : 'Cars that day']],
      [hoy.filter(function (c) { return c.estado === 'pedida'; }).length, ['Sin confirmar', 'Unconfirmed']],
      [hoy.filter(function (c) { return c.estado === 'taller'; }).length, ['En el taller', 'In the shop']],
      [TP.dinero(hoy.reduce(function (s, c) { return s + c.total; }, 0)), ['Estimado del día', 'Day estimate']]
    ];
    return '<dl class="cifras">' + datos.map(function (d) { return '<div><dt>' + L(d[1]) + '</dt><dd>' + d[0] + '</dd></div>'; }).join('') + '</dl>';
  }

  function semana(data) {
    var base = ag.fecha(dia), lunes = ag.sumar(dia, -((base.getDay() + 6) % 7)), out = '';
    var loc = TP.lang === 'en' ? 'en-US' : 'es-US';
    for (var i = 0; i < 7; i++) {
      var d = ag.sumar(lunes, i), n = activas(data, d).length;
      out += '<button type="button" data-ir="' + d + '" aria-pressed="' + (d === dia) + '"' + (d === ag.hoy() ? ' class="es-hoy"' : '') + '><span>' + ag.fecha(d).toLocaleDateString(loc, { weekday: 'short' }).replace('.', '') + '</span><b>' + ag.fecha(d).getDate() + '</b>' +
        '<small>' + (!ag.horarioDe(d) ? L('Cerrado', 'Closed') : n + L(n === 1 ? ' cita' : ' citas', n === 1 ? ' car' : ' cars')) + '</small></button>';
    }
    return '<div class="semana" role="group" aria-label="' + L('Días de la semana', 'Days of the week') + '">' + out + '</div>';
  }

  function rejilla(data) {
    var h = ag.horarioDe(dia);
    if (!h) return '<p class="vacio">' + L('El taller cierra ese día.', 'The shop is closed that day.') + '</p>';
    var alto = (h[1] - h[0]) * PX;
    var citas = activas(data, dia);
    var bloqueos = data.bloqueos.filter(function (b) { return b.dia === dia; });
    var horas = '';
    for (var m = Math.ceil(h[0] / 60) * 60; m < h[1]; m += 60) horas += '<span style="top:' + ((m - h[0]) * PX) + 'px">' + TP.hora(m).replace(':00', '') + '</span>';
    var lineas = '--desfase:' + (((60 - h[0] % 60) % 60) * PX) + 'px;--hora:' + (60 * PX) + 'px;height:' + alto + 'px';
    var cols = ag.bahias.map(function (b) {
      var bloques = bloqueos.filter(function (x) { return x.todo || x.bahia === b.id || x.bahia === 'todas'; }).map(function (x) {
        var ini = x.todo ? h[0] : Math.max(x.ini, h[0]), fin = x.todo ? h[1] : Math.min(x.fin, h[1]);
        return '<div class="bloqueo" style="top:' + ((ini - h[0]) * PX) + 'px;height:' + ((fin - ini) * PX) + 'px"><span>' + L('Bloqueado', 'Blocked') + (x.motivo ? ': ' + TP.esc(x.motivo) : '') + '</span></div>';
      }).join('');
      var tarjetas = '';
      citas.forEach(function (c) {
        c.tramos.forEach(function (t) {
          if (t.bahia !== b.id) return;
          var chica = t.dur < 60;
          tarjetas += '<button type="button" class="turno t-' + c.estado + (chica ? ' chico' : '') + '" data-ficha="' + c.codigo + '" style="top:' + ((t.ini - h[0]) * PX + 1) + 'px;height:' + (t.dur * PX - 3) + 'px">' +
            '<b>' + TP.hora(t.ini) + ' ' + TP.esc(c.nombre) + '</b><span>' + TP.esc(c.vehiculo) + '</span><span>' + TP.esc(nombres(c)) + '</span>' +
            '<span class="vh">' + L(ag.estado(c.estado).n) + '</span></button>';
        });
      });
      return '<div class="col" style="' + lineas + '">' + bloques + tarjetas + '</div>';
    }).join('');
    var lista = citas.length ? '<ul class="dia-lista">' + citas.map(fila).join('') + '</ul>' : '<p class="vacio dia-lista">' + L('Sin citas ese día.', 'No visits that day.') + '</p>';
    return '<div class="rejilla"><div class="rej-cab"><span></span>' + ag.bahias.map(function (b) { return '<span>' + L(b.n) + '</span>'; }).join('') + '</div>' +
      '<div class="rej-cuerpo"><div class="rej-horas" style="height:' + alto + 'px">' + horas + '</div>' + cols + '</div></div>' + lista +
      '<ul class="leyenda">' + FLUJO.map(function (id) { return '<li><span class="punto t-' + id + '"></span>' + L(ag.estado(id).n) + '</li>'; }).join('') + '</ul>';
  }

  function fila(c) {
    return '<li><button type="button" class="p-fila" data-ficha="' + c.codigo + '"><span class="p-hora num">' + TP.hora(c.ini) + '</span>' +
      '<span class="p-quien"><b>' + TP.esc(c.nombre) + '</b><small>' + TP.esc(c.vehiculo) + ' · ' + TP.esc(nombres(c)) + '</small></span>' + chip(c) + '</button></li>';
  }

  function vistaAgenda(data) {
    return '<div class="p-titulo"><h1>' + TP.fecha(dia) + '</h1><div class="p-controles">' +
      '<button type="button" class="btn btn-s btn-chico" data-mover-dia="-1">' + TP.icono('izq') + '<span class="vh">' + L('Día anterior', 'Previous day') + '</span></button>' +
      '<button type="button" class="btn btn-s btn-chico" data-ir="' + ag.hoy() + '">' + L('Hoy', 'Today') + '</button>' +
      '<button type="button" class="btn btn-s btn-chico" data-mover-dia="1">' + TP.icono('der') + '<span class="vh">' + L('Día siguiente', 'Next day') + '</span></button>' +
      '<button type="button" class="btn btn-s btn-chico" data-a="bloqueo">' + L('Bloquear horario', 'Block time') + '</button>' +
      '<button type="button" class="btn btn-p btn-chico" data-a="nueva">' + TP.icono('mas') + L('Nueva cita', 'New visit') + '</button></div></div>' +
      cifras(data) + semana(data) + rejilla(data);
  }

  function vistaPendientes(data) {
    var lista = data.citas.filter(function (c) { return c.estado === 'pedida' && c.dia >= ag.hoy(); }).sort(function (a, b) { return a.dia === b.dia ? a.ini - b.ini : a.dia < b.dia ? -1 : 1; });
    return '<div class="p-titulo"><h1>' + L('Por confirmar', 'To confirm') + '</h1></div><p class="p-ayuda">' + L('Citas pedidas desde la web que todavía no confirmas.', 'Web bookings you have not confirmed yet.') + '</p>' +
      (lista.length ? '<ul class="pendientes">' + lista.map(function (c) {
        return '<li><div><b>' + TP.esc(c.nombre) + '</b><p>' + TP.fecha(c.dia) + ', ' + TP.hora(c.ini) + '</p><p class="tenue">' + TP.esc(c.vehiculo) + ' · ' + TP.esc(nombres(c)) + ' · ' + TP.dinero(c.total) + '</p>' + (c.nota ? '<p class="p-nota">' + TP.esc(c.nota) + '</p>' : '') + '</div>' +
          '<div class="acciones"><button type="button" class="btn btn-p btn-chico" data-confirmar="' + c.codigo + '">' + L('Confirmar', 'Confirm') + '<span class="vh">: ' + TP.esc(c.nombre) + '</span></button>' +
          '<button type="button" class="btn btn-s btn-chico" data-ficha="' + c.codigo + '">' + L('Abrir', 'Open') + '<span class="vh">: ' + TP.esc(c.nombre) + '</span></button></div></li>';
      }).join('') + '</ul>' : '<p class="vacio">' + L('Todo confirmado.', 'Everything is confirmed.') + '</p>');
  }

  function vistaMensajes(data) {
    return '<div class="p-titulo"><h1>' + L('Mensajes', 'Messages') + '</h1></div><p class="p-ayuda">' + L('Lo que dejan en la página de contacto.', 'Notes left on the contact page.') + '</p>' +
      (data.mensajes.length ? '<ul class="pendientes">' + data.mensajes.map(function (m) {
        return '<li' + (m.leido ? '' : ' class="sin-leer"') + '><div><b>' + TP.esc(m.nombre) + '</b><p class="tenue">' + TP.esc(m.tel) + ' · ' + TP.fecha(m.dia, 'corta') + '</p><p>' + TP.esc(m.texto) + '</p></div>' +
          '<div class="acciones"><button type="button" class="btn btn-s btn-chico" data-leido="' + m.id + '">' + (m.leido ? L('Marcar sin leer', 'Mark unread') : L('Marcar leído', 'Mark read')) + '</button></div></li>';
      }).join('') + '</ul>' : '<p class="vacio">' + L('No hay mensajes.', 'No messages.') + '</p>');
  }

  function vistaHorario(data) {
    var lista = data.bloqueos.filter(function (b) { return b.dia >= ag.hoy(); }).sort(function (a, b) { return a.dia < b.dia ? -1 : 1; });
    return '<div class="p-titulo"><h1>' + L('Bloqueos de horario', 'Time blocks') + '</h1><div class="p-controles"><button type="button" class="btn btn-p btn-chico" data-a="bloqueo">' + TP.icono('mas') + L('Nuevo bloqueo', 'New block') + '</button></div></div>' +
      '<p class="p-ayuda">' + L('Lo bloqueado deja de ofrecerse en la web: vacaciones, inventario o un elevador en reparación.', 'Blocked time is no longer offered on the site: holidays, inventory or a lift under repair.') + '</p>' +
      (lista.length ? '<ul class="pendientes">' + lista.map(function (b) {
        return '<li><div><b>' + TP.fecha(b.dia) + '</b><p class="tenue">' + (b.todo ? L('Todo el día', 'All day') : TP.hora(b.ini) + ' – ' + TP.hora(b.fin) + ' · ' + (b.bahia === 'todas' ? L('Todas las bahías', 'All bays') : L(bahia(b.bahia).n))) + (b.motivo ? ' · ' + TP.esc(b.motivo) : '') + '</p></div>' +
          '<div class="acciones"><button type="button" class="btn btn-s btn-chico" data-quitar="' + b.id + '">' + L('Quitar', 'Remove') + '</button></div></li>';
      }).join('') + '</ul>' : '<p class="vacio">' + L('No hay horarios bloqueados.', 'No blocked time.') + '</p>');
  }

  function opcionesHora(d, items, ignorar, elegido) {
    var libres = d && items.length ? ag.horasLibres(d, items, ignorar) : [];
    if (!libres.length) return '<option value="">' + L('Sin espacios', 'No open slots') + '</option>';
    return '<option value="">' + L('Escoge', 'Choose') + '</option>' + libres.map(function (m) { return '<option value="' + m + '"' + (m === elegido ? ' selected' : '') + '>' + TP.hora(m) + '</option>'; }).join('');
  }

  function cabDlg(titulo) {
    return '<div class="dlg-cab"><h2 id="dlg-t">' + titulo + '</h2><button type="button" class="dlg-x" data-cerrar>' + TP.icono('x') + '<span class="vh">' + L('Cerrar', 'Close') + '</span></button></div>';
  }
  var errorHtml = function () { return '<p class="error-form" role="alert">' + errorDlg + '</p>'; };

  function ficha() {
    var c = ag.buscar(abierta);
    if (!c) return '';
    var n = FLUJO.indexOf(c.estado);
    var html = cabDlg(TP.esc(c.nombre)) + '<div class="dlg-cuerpo"><p>' + chip(c) + ' <span class="orden-num">' + c.codigo + '</span></p>' +
      '<dl class="orden-datos"><div><dt>' + L('Cuándo', 'When') + '</dt><dd>' + TP.fecha(c.dia) + '<br>' + TP.hora(c.ini) + ' – ' + TP.hora(finDe(c)) + '</dd></div>' +
      '<div><dt>' + L('Bahía', 'Bay') + '</dt><dd>' + c.tramos.map(function (t) { return L(bahia(t.bahia).n); }).join(', ') + '</dd></div>' +
      '<div><dt>' + L('Vehículo', 'Vehicle') + '</dt><dd>' + TP.esc(c.vehiculo) + '<br>' + TP.nombreTipo(c.tipo) + '</dd></div>' +
      '<div><dt>' + L('Teléfono', 'Phone') + '</dt><dd>' + TP.esc(c.tel) + '</dd></div>' +
      '<div><dt>' + L('Ese día', 'That day') + '</dt><dd>' + (c.espera ? L('Espera aquí', 'Waits here') : L('Deja el carro', 'Drops off')) + '</dd></div></dl>' +
      (c.nota ? '<p class="p-nota">' + TP.esc(c.nota) + '</p>' : '') +
      '<ul class="orden-lineas">' + TP.lineasCita(c.items, c.tipo) + '</ul><div class="orden-pie"><span>' + L('Estimado', 'Estimate') + '</span><strong>' + TP.dinero(c.total) + '</strong></div>';
    if (mover) {
      html += '<fieldset class="mover"><legend class="rotulo">' + L('Mover a otro espacio', 'Move to another slot') + '</legend><div class="campos">' +
        '<div class="campo"><label for="m-dia">' + L('Día', 'Day') + '</label><input type="date" id="m-dia" data-m="dia" min="' + ag.hoy() + '" value="' + mover.dia + '"></div>' +
        '<div class="campo"><label for="m-hora">' + L('Hora', 'Time') + '</label><select id="m-hora" data-m="ini">' + opcionesHora(mover.dia, c.items, c.codigo, mover.ini) + '</select></div></div>' + errorHtml() +
        '<div class="acciones"><button type="button" class="btn btn-p btn-chico" data-a="guardar-mover">' + L('Mover cita', 'Move visit') + '</button><button type="button" class="btn btn-s btn-chico" data-a="no-mover">' + L('Volver', 'Back') + '</button></div></fieldset>';
    } else {
      html += '<div class="campo"><label for="f-estado">' + L('Estado', 'Status') + '</label><select id="f-estado" data-estado>' + ag.estados.map(function (e) {
        return '<option value="' + e.id + '"' + (e.id === c.estado ? ' selected' : '') + '>' + L(e.n) + '</option>';
      }).join('') + '</select></div>' + errorHtml() + '<div class="acciones">' +
        (SIGUIENTE[c.estado] ? '<button type="button" class="btn btn-p" data-avanzar="' + FLUJO[n + 1] + '">' + L(SIGUIENTE[c.estado]) + '</button>' : '') +
        (c.estado === 'pedida' || c.estado === 'confirmada' ? '<button type="button" class="btn btn-s" data-a="mover">' + L('Cambiar hora', 'Reschedule') + '</button>' : '') + '</div>';
    }
    return html + '</div>';
  }

  function formNueva() {
    var t = ag.totales(nueva.items, nueva.tipo);
    function input(id, etiqueta, extra) {
      return '<div class="campo"><label for="n-' + id + '">' + etiqueta + '</label><input id="n-' + id + '" data-n="' + id + '" value="' + TP.esc(nueva[id]) + '" autocomplete="off" maxlength="60" ' + (extra || '') + '></div>';
    }
    return cabDlg(L('Nueva cita', 'New visit')) + '<form class="dlg-cuerpo" id="f-nueva" novalidate><p class="tenue">' + L('Para quien llama o llega sin cita.', 'For phone calls and walk-ins.') + '</p><div class="campos">' +
      input('nombre', L('Nombre', 'Name')) + input('tel', L('Teléfono', 'Phone'), 'type="tel"') + input('vehiculo', L('Vehículo', 'Vehicle')) +
      '<div class="campo"><label for="n-tipo">' + L('Tamaño', 'Size') + '</label><select id="n-tipo" data-n="tipo">' + TP.tipos.map(function (x) { return '<option value="' + x.id + '"' + (x.id === nueva.tipo ? ' selected' : '') + '>' + L(x.corto) + '</option>'; }).join('') + '</select></div></div>' +
      '<fieldset><legend class="rotulo">' + L('Servicios', 'Services') + '</legend><div class="n-items">' + TP.catalogo.map(function (i) {
        return '<label><input type="checkbox" data-item="' + i.id + '"' + (nueva.items.indexOf(i.id) >= 0 ? ' checked' : '') + '> <span>' + L(i.n) + '</span></label>';
      }).join('') + '</div></fieldset><div class="campos">' +
      '<div class="campo"><label for="n-dia">' + L('Día', 'Day') + '</label><input type="date" id="n-dia" data-n="dia" min="' + ag.hoy() + '" value="' + nueva.dia + '"></div>' +
      '<div class="campo"><label for="n-ini">' + L('Hora', 'Time') + '</label><select id="n-ini" data-n="ini">' + opcionesHora(nueva.dia, nueva.items, null, nueva.ini) + '</select></div></div>' +
      '<p class="tenue num">' + TP.duracion(t.min) + ' · ' + TP.dinero(t.precio) + '</p>' + errorHtml() +
      '<button type="submit" class="btn btn-p">' + L('Guardar cita', 'Save visit') + '</button></form>';
  }

  function formBloqueo() {
    var horas = function (def) {
      var o = '';
      for (var m = 450; m <= 1080; m += 30) o += '<option value="' + m + '"' + (m === def ? ' selected' : '') + '>' + TP.hora(m) + '</option>';
      return o;
    };
    return cabDlg(L('Bloquear horario', 'Block time')) + '<form class="dlg-cuerpo" id="f-bloqueo" novalidate>' +
      '<div class="campo"><label for="b-dia">' + L('Día', 'Day') + '</label><input type="date" id="b-dia" name="dia" min="' + ag.hoy() + '" value="' + (dia < ag.hoy() ? ag.hoy() : dia) + '" required></div>' +
      '<label class="b-todo"><input type="checkbox" name="todo"> ' + L('Todo el día', 'All day') + '</label>' +
      '<div class="campos"><div class="campo"><label for="b-ini">' + L('Desde', 'From') + '</label><select id="b-ini" name="ini">' + horas(720) + '</select></div>' +
      '<div class="campo"><label for="b-fin">' + L('Hasta', 'To') + '</label><select id="b-fin" name="fin">' + horas(780) + '</select></div></div>' +
      '<div class="campo"><label for="b-bahia">' + L('Bahía', 'Bay') + '</label><select id="b-bahia" name="bahia"><option value="todas">' + L('Todas', 'All') + '</option>' + ag.bahias.map(function (b) { return '<option value="' + b.id + '">' + L(b.n) + '</option>'; }).join('') + '</select></div>' +
      '<div class="campo"><label for="b-motivo">' + L('Motivo (opcional)', 'Reason (optional)') + '</label><input id="b-motivo" name="motivo" autocomplete="off" maxlength="40"></div>' + errorHtml() +
      '<button type="submit" class="btn btn-p">' + L('Bloquear', 'Block') + '</button></form>';
  }

  function formReiniciar() {
    return cabDlg(L('Restablecer demo', 'Reset demo')) + '<div class="dlg-cuerpo"><p>' + L('Se borran las citas, mensajes y bloqueos de este navegador y vuelven los datos de ejemplo.', 'This deletes visits, messages and blocks in this browser and restores the sample data.') + '</p>' +
      '<div class="acciones">' + TP.botonSostenido('reiniciar', L('Mantén para restablecer', 'Hold to reset')) + '<button type="button" class="btn btn-s" data-cerrar>' + L('Cancelar', 'Cancel') + '</button></div></div>';
  }

  function pintarDialogo() {
    var d = document.getElementById('dlg');
    if (!dialogo) { if (d.open) d.close(); TP.toast.colocar(); return; }
    var cuerpo = d.querySelector('.dlg-cuerpo');
    var y = cuerpo ? d.scrollTop : 0;
    var activo = d.contains(document.activeElement) ? document.activeElement : null;
    var marca = null;
    if (activo) ['id', 'data-item', 'data-a', 'data-avanzar'].some(function (a) {
      var v = activo.getAttribute(a);
      if (v) { marca = a === 'id' ? '#' + v : '[' + a + '="' + v + '"]'; return true; }
      return false;
    });
    d.className = 'dlg' + (dialogo === 'ficha' || dialogo === 'nueva' ? ' lado' : '');
    if (!d.open) d.removeAttribute('data-instante');
    d.innerHTML = dialogo === 'ficha' ? ficha() : dialogo === 'nueva' ? formNueva() : dialogo === 'bloqueo' ? formBloqueo() : formReiniciar();
    if (!d.open) d.showModal();
    else {
      d.scrollTop = y;
      var f = marca && d.querySelector(marca);
      (f || d.querySelector('.dlg-x')).focus({ preventScroll: true });
    }
    TP.toast.colocar();
  }

  function pintar() {
    var data = ag.leer();
    document.documentElement.lang = TP.lang;
    document.title = L('Panel del dueño', 'Owner panel') + ' · Taller Pistón (demo)';
    var raiz = document.getElementById('panel');
    var semanaX = raiz.querySelector('.semana'); semanaX = semanaX ? semanaX.scrollLeft : 0;
    raiz.innerHTML = TP.aviso() + barra(data) + '<main class="p-main" id="main" tabindex="-1">' +
      (vista === 'agenda' ? vistaAgenda(data) : vista === 'pendientes' ? vistaPendientes(data) : vista === 'mensajes' ? vistaMensajes(data) : vistaHorario(data)) +
      '</main>';
    var s = raiz.querySelector('.semana');
    if (s) s.scrollLeft = semanaX;
  }

  function avisar(titulo, texto, revertir) {
    TP.toast({
      titulo: titulo, texto: texto,
      accion: revertir ? { texto: L('Deshacer', 'Undo'), fn: function () { revertir(); pintar(); pintarDialogo(); } } : null
    });
  }

  function cerrar() { dialogo = null; abierta = null; mover = null; nueva = null; errorDlg = ''; pintarDialogo(); }

  function ponerEstado(cod, estado) {
    var c = ag.buscar(cod);
    // reactivar una cancelada solo si el espacio sigue libre
    if (c.estado === 'cancelada' && estado !== 'cancelada' && !ag.mover(cod, c.dia, c.ini)) {
      errorDlg = L('Ese espacio ya está ocupado. Cambia la hora primero.', 'That slot is taken. Reschedule first.');
      return false;
    }
    errorDlg = '';
    var antes = c.estado;
    ag.cambiar(cod, { estado: estado });
    avisar(L(ag.estado(estado).n), c.nombre, function () { ag.cambiar(cod, { estado: antes }); });
    return true;
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-lang]')) { setTimeout(function () { pintar(); pintarDialogo(); }, 0); return; }
    var t;
    if (e.target.closest('[data-cerrar]') || e.target.id === 'dlg') { cerrar(); return; }
    if ((t = e.target.closest('[data-vista]'))) { vista = t.getAttribute('data-vista'); history.replaceState(null, '', '#' + vista); pintar(); var v = document.querySelector('[data-vista="' + vista + '"]'); if (v) v.focus({ preventScroll: true }); return; }
    if ((t = e.target.closest('[data-ir]'))) { dia = t.getAttribute('data-ir'); pintar(); var d = document.querySelector('.semana [data-ir="' + dia + '"]'); if (d) d.focus({ preventScroll: true }); return; }
    if ((t = e.target.closest('[data-mover-dia]'))) { var n = +t.getAttribute('data-mover-dia'); dia = ag.sumar(dia, n); if (!ag.horarioDe(dia)) dia = ag.sumar(dia, n); pintar(); document.querySelector('[data-mover-dia="' + n + '"]').focus({ preventScroll: true }); return; }
    if ((t = e.target.closest('[data-ficha]'))) { abierta = t.getAttribute('data-ficha'); dialogo = 'ficha'; mover = null; errorDlg = ''; pintarDialogo(); return; }
    if ((t = e.target.closest('[data-confirmar]'))) { var cc = t.getAttribute('data-confirmar'); var cx = ag.cambiar(cc, { estado: 'confirmada' }); pintar(); avisar(L('Cita confirmada', 'Visit confirmed'), cx.nombre + ', ' + TP.fecha(cx.dia, 'corta') + ' ' + TP.hora(cx.ini), function () { ag.cambiar(cc, { estado: 'pedida' }); }); return; }
    if ((t = e.target.closest('[data-avanzar]'))) { ponerEstado(abierta, t.getAttribute('data-avanzar')); pintar(); pintarDialogo(); return; }
    if ((t = e.target.closest('[data-leido]'))) {
      var data = ag.leer();
      data.mensajes.forEach(function (m) { if (m.id === t.getAttribute('data-leido')) m.leido = !m.leido; });
      ag.guardar(data); pintar(); return;
    }
    if ((t = e.target.closest('[data-quitar]'))) {
      var d2 = ag.leer(), quitar = t.getAttribute('data-quitar');
      var viejo = d2.bloqueos.filter(function (b) { return b.id === quitar; })[0];
      d2.bloqueos = d2.bloqueos.filter(function (b) { return b.id !== quitar; });
      ag.guardar(d2); pintar();
      avisar(L('Bloqueo quitado', 'Block removed'), TP.fecha(viejo.dia), function () { var x = ag.leer(); x.bloqueos.push(viejo); ag.guardar(x); });
      return;
    }
    if (!(t = e.target.closest('[data-a]'))) return;
    var a = t.getAttribute('data-a');
    errorDlg = '';
    if (a === 'nueva') {
      nueva = { nombre: '', tel: '', vehiculo: '', tipo: 'sedan', items: ['aceite'], dia: dia < ag.hoy() ? ag.hoy() : dia, ini: null };
      dialogo = 'nueva';
    } else if (a === 'bloqueo') dialogo = 'bloqueo';
    else if (a === 'reiniciar') dialogo = 'reiniciar';
    else if (a === 'mover') { var c = ag.buscar(abierta); mover = { dia: c.dia < ag.hoy() ? ag.hoy() : c.dia, ini: null }; }
    else if (a === 'no-mover') mover = null;
    else if (a === 'guardar-mover') {
      if (mover.ini != null && ag.mover(abierta, mover.dia, mover.ini)) { dia = mover.dia; var h = mover.ini; mover = null; pintar(); avisar(L('Cita movida', 'Visit moved'), TP.fecha(dia) + ', ' + TP.hora(h)); }
      else errorDlg = L('Escoge una hora libre.', 'Pick an open time.');
    }
    pintarDialogo();
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-estado')) { ponerEstado(abierta, el.value); pintar(); pintarDialogo(); return; }
    if (el.hasAttribute('data-m')) {
      if (el.getAttribute('data-m') === 'dia') { mover.dia = el.value; mover.ini = null; pintarDialogo(); }
      else mover.ini = el.value ? +el.value : null;
      return;
    }
    if (!nueva) return;
    if (el.hasAttribute('data-item')) {
      var id = el.getAttribute('data-item');
      nueva.items = nueva.items.filter(function (x) { return x !== id; });
      if (el.checked) nueva.items.push(id);
      nueva.ini = null; pintarDialogo();
    } else if (el.getAttribute('data-n') === 'dia') { nueva.dia = el.value; nueva.ini = null; pintarDialogo(); }
    else if (el.getAttribute('data-n') === 'tipo') { nueva.tipo = el.value; pintarDialogo(); }
    else if (el.getAttribute('data-n') === 'ini') nueva.ini = el.value ? +el.value : null;
  });

  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-n');
    if (nueva && (k === 'nombre' || k === 'tel' || k === 'vehiculo')) nueva[k] = e.target.value;
  });

  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'f-nueva') {
      if (!nueva.nombre.trim() || !nueva.vehiculo.trim() || !nueva.items.length || nueva.ini == null || !nueva.dia) {
        errorDlg = L('Faltan nombre, vehículo, servicio u hora.', 'Name, vehicle, service or time is missing.');
        pintarDialogo(); return;
      }
      var c = ag.crear({ dia: nueva.dia, ini: nueva.ini, items: nueva.items, tipo: nueva.tipo, vehiculo: nueva.vehiculo.trim(), nombre: nueva.nombre.trim(), tel: nueva.tel.trim() || L('Sin teléfono', 'No phone'), estado: 'confirmada', origen: 'panel' });
      if (!c) { errorDlg = L('Ese espacio ya no está libre.', 'That slot is no longer open.'); pintarDialogo(); return; }
      dia = c.dia; vista = 'agenda'; cerrar(); pintar(); avisar(L('Cita guardada', 'Visit saved'), c.nombre + ', ' + TP.hora(c.ini));
    } else if (e.target.id === 'f-bloqueo') {
      var f = e.target.elements;
      var todo = f.todo.checked, ini = +f.ini.value, fin = +f.fin.value;
      if (!f.dia.value || (!todo && fin <= ini)) { errorDlg = L('La hora final debe ser después de la inicial.', 'End time must be after start time.'); d_error(); return; }
      var data = ag.leer();
      data.bloqueos.push({ id: 'b' + Date.now(), dia: f.dia.value, todo: todo, ini: todo ? 0 : ini, fin: todo ? 1440 : fin, bahia: todo ? 'todas' : f.bahia.value, motivo: f.motivo.value.trim() });
      ag.guardar(data);
      dia = f.dia.value; cerrar(); pintar(); avisar(L('Horario bloqueado', 'Time blocked'), L('La web ya no lo ofrece', 'The site no longer offers it'));
    }
  });
  // no se repinta el formulario para no perder lo escrito
  function d_error() { var p = document.querySelector('#dlg .error-form'); if (p) p.textContent = errorDlg; }

  var vistas = ag.leer().citas.map(function (c) { return c.codigo; });
  addEventListener('storage', function () {
    pintar();
    if (dialogo === 'ficha') pintarDialogo();
    ag.leer().citas.forEach(function (c) {
      if (vistas.indexOf(c.codigo) >= 0) return;
      vistas.push(c.codigo);
      TP.toast({ tipo: 'info', titulo: L('Cita nueva desde la web', 'New web booking'), texto: c.nombre + ', ' + TP.fecha(c.dia, 'corta') + ' ' + TP.hora(c.ini),
        accion: { texto: L('Ver', 'View'), fn: function () { dia = c.dia; vista = 'agenda'; abierta = c.codigo; dialogo = 'ficha'; mover = null; pintar(); pintarDialogo(); } } });
    });
  });
  addEventListener('hashchange', function () { leerHash(); pintar(); pintarDialogo(); });

  leerHash();
  pintar();
  var dlg = document.getElementById('dlg');
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); dlg.setAttribute('data-instante', ''); cerrar(); });

  TP.alSostener('reiniciar', function () {
    ag.reiniciar(); cerrar();
    dia = ag.horarioDe(ag.hoy()) ? ag.hoy() : ag.sumar(ag.hoy(), 1);
    vista = 'agenda'; pintar(); avisar(L('Datos de ejemplo restablecidos', 'Sample data restored'));
  });

  // el cajón se cierra arrastrándolo hacia donde vino
  TP.arrastrar(dlg, {
    soloTactil: true,
    ignorar: 'input, select, textarea, button, a, label, .n-items',
    mover: function (dx) {
      if (!dlg.classList.contains('lado')) return;
      var x = dx > 0 ? dx : TP.liga(dx, dlg.offsetWidth);
      dlg.style.transition = 'none';
      dlg.style.transform = 'translateX(' + x + 'px)';
      dlg.style.setProperty('--velo', Math.max(0, 1 - Math.max(0, x) / dlg.offsetWidth));
    },
    soltar: function (dx, v) {
      if (!dlg.classList.contains('lado')) return;
      dlg.style.transition = 'transform .25s cubic-bezier(.32, .72, 0, 1)';
      if (dx > dlg.offsetWidth * 0.4 || (v > 0.11 && dx > 10)) {
        dlg.style.transform = 'translateX(100%)';
        setTimeout(function () { dlg.setAttribute('data-instante', ''); cerrar(); dlg.style.cssText = ''; }, 250);
      } else {
        dlg.style.transform = '';
        dlg.style.removeProperty('--velo');
        setTimeout(function () { dlg.style.transition = ''; }, 250);
      }
    }
  });
  pintarDialogo();
})();
