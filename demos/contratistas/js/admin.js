// Panel del dueño: lee y edita las solicitudes guardadas en este navegador.
(function () {
  var DA = window.DA;
  var t = DA.t, esc = DA.esc;
  var $ = function (id) { return document.getElementById(id); };
  var lista = DA.leer();
  var filtro = 'todas';
  var vista = 'solicitudes';
  var abierta = null;
  var ABIERTAS = ['nueva', 'contactada', 'visita', 'enviado'];

  var FILTROS = {
    todas: function () { return true; },
    nueva: function (s) { return s.estado === 'nueva'; },
    agua: function (s) { return s.urgencia === 'hoy' && ABIERTAS.indexOf(s.estado) > -1; },
    semana: function (s) { return s.estado === 'visita' && s.visita >= DA.enDias(0) && s.visita <= DA.enDias(7); },
    enviado: function (s) { return s.estado === 'enviado'; }
  };

  function nombreServicio(s) {
    var serv = DA.servicio(s.servicio);
    return serv ? t(serv.n) : t(['Mensaje de contacto', 'Contact message']);
  }
  function zona(s) {
    if (!s.zip) return t(['Sin código', 'No ZIP']);
    var z = DA.zonaDeZip(s.zip);
    return (z ? DA.zonas[z].n + ' · ' : '') + s.zip;
  }
  function hace(iso) {
    var min = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
    var f = new Intl.RelativeTimeFormat(DA.lang() === 'en' ? 'en' : 'es', { numeric: 'auto', style: 'short' });
    if (min < 1) return t(['Ahora', 'Just now']);
    if (min < 60) return f.format(-min, 'minute');
    if (min < 1440) return f.format(-Math.round(min / 60), 'hour');
    if (min < 10080) return f.format(-Math.round(min / 1440), 'day');
    return DA.fecha(iso, { day: 'numeric', month: 'short', year: new Date(iso).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  }
  function hora(h) {
    if (!h) return '';
    return new Intl.DateTimeFormat(DA.lang() === 'en' ? 'en-US' : 'es-US', { hour: 'numeric', minute: '2-digit' }).format(new Date('2000-01-01T' + h + ':00'));
  }
  function urgencia(s) {
    return s.urgencia ? '<span class="urg urg--' + s.urgencia + '">' + DA.op('urgencia', s.urgencia) + '</span>' : '<span class="urg">' + t(['Sin indicar', 'Not stated']) + '</span>';
  }
  function opcionesEstado(actual) {
    return Object.keys(DA.opciones.estado).map(function (k) {
      return '<option value="' + k + '"' + (k === actual ? ' selected' : '') + '>' + DA.op('estado', k) + '</option>';
    }).join('');
  }
  function buscar(id) { return lista.filter(function (s) { return s.id === id; })[0]; }

  function ordenadas() {
    var peso = function (s) { return s.urgencia === 'hoy' && (s.estado === 'nueva' || s.estado === 'contactada') ? 0 : 1; };
    return lista.slice().sort(function (a, b) { return peso(a) - peso(b) || b.creada.localeCompare(a.creada); });
  }
  function visibles() {
    var q = $('buscar').value.trim().toLowerCase();
    var estado = $('f-estado').value;
    return ordenadas().filter(function (s) {
      return FILTROS[filtro](s) && (!estado || s.estado === estado) &&
        (!q || [s.id, s.nombre, s.zip, s.telefono, nombreServicio(s), zona(s)].join(' ').toLowerCase().indexOf(q) > -1);
    });
  }

  function pintarCifras() {
    var def = [
      ['nueva', ['Nuevas sin responder', 'New, not answered']],
      ['agua', ['Con agua entrando', 'Water coming in']],
      ['semana', ['Visitas en 7 días', 'Visits in 7 days']],
      ['enviado', ['Estimados esperando respuesta', 'Estimates awaiting reply']]
    ];
    $('cifras').innerHTML = def.map(function (d) {
      var n = lista.filter(FILTROS[d[0]]).length;
      return '<li class="' + (d[0] === 'agua' && n ? 'alerta' : '') + '"><button type="button" data-filtro="' + d[0] + '" aria-pressed="' + (filtro === d[0]) + '"><b>' + n + '</b><span>' + t(d[1]) + '</span></button></li>';
    }).join('');
  }

  function pintarFilas() {
    var ver = visibles();
    $('filas').innerHTML = ver.map(function (s) {
      return '<tr data-id="' + esc(s.id) + '">' +
        '<td><button type="button" class="p-nombre" dir="auto">' + esc(s.nombre || t(['Sin nombre', 'No name'])) + '</button><span class="p-sub">' + esc(s.id) + ' · ' + esc(s.telefono) + (s.ejemplo ? '<span class="p-ej">' + t(['Ejemplo', 'Sample']) + '</span>' : '') + '</span></td>' +
        '<td>' + esc(nombreServicio(s)) + '</td>' +
        '<td>' + esc(zona(s)) + '</td>' +
        '<td>' + urgencia(s) + '</td>' +
        '<td><select aria-label="' + t(['Estado de ', 'Status of ']) + esc(s.id) + '">' + opcionesEstado(s.estado) + '</select></td>' +
        '<td>' + hace(s.creada) + '</td></tr>';
    }).join('');
    $('sin-filas').hidden = ver.length > 0;
    $('sin-filas').textContent = lista.length
      ? t(['No hay solicitudes con ese filtro.', 'No requests match.'])
      : t(['Todavía no hay solicitudes. Las que lleguen desde la web aparecen aquí.', 'No requests yet. Anything sent from the website shows up here.']);
  }

  function pintarAgenda() {
    var hoy = DA.enDias(0);
    var visitas = lista.filter(function (s) { return s.estado === 'visita' && s.visita && s.visita >= hoy; })
      .sort(function (a, b) { return (a.visita + a.visitaHora).localeCompare(b.visita + b.visitaHora); });
    var dias = {};
    visitas.forEach(function (s) { (dias[s.visita] = dias[s.visita] || []).push(s); });
    $('agenda').innerHTML = Object.keys(dias).map(function (d) {
      var titulo = DA.fecha(d, { weekday: 'long', day: 'numeric', month: 'long' });
      if (d === hoy) titulo = t(['Hoy, ', 'Today, ']) + titulo;
      if (d === DA.enDias(1)) titulo = t(['Mañana, ', 'Tomorrow, ']) + titulo;
      return '<div class="dia"><h2>' + titulo + '</h2><ul>' + dias[d].map(function (s) {
        return '<li><button type="button" data-id="' + esc(s.id) + '"><time>' + (hora(s.visitaHora) || t(['Sin hora', 'No time'])) + '</time><span><b>' + esc(s.nombre) + '</b><span class="p-sub">' + esc(nombreServicio(s)) + ' · ' + esc(zona(s)) + '</span></span><span class="num">' + esc(s.telefono) + '</span></button></li>';
      }).join('') + '</ul></div>';
    }).join('') || '<p class="vacio-msg">' + t(['No hay visitas agendadas. Cambia una solicitud a "Visita agendada" y ponle fecha.', 'No visits scheduled. Set a request to "Visit scheduled" and give it a date.']) + '</p>';
  }

  function pintar() {
    $('hoy-fecha').textContent = DA.fecha(DA.enDias(0), { weekday: 'long', day: 'numeric', month: 'long' });
    var actual = $('f-estado').value;
    $('f-estado').innerHTML = '<option value="">' + t(['Todos los estados', 'All statuses']) + '</option>' + opcionesEstado(actual);
    $('f-estado').value = actual;
    pintarCifras();
    pintarFilas();
    pintarAgenda();
    titulo();
  }

  function avisar(titulo, texto, accion, tipo) {
    DA.toast({ titulo: titulo, texto: texto, accion: accion, tipo: tipo || 'ok', clave: 'panel' });
  }
  function guardar(titulo, texto, accion) {
    if (DA.guardar(lista)) avisar(titulo || t(['Cambio guardado', 'Change saved']), texto, accion);
    else avisar(t(['No se pudo guardar', 'Could not save']), '', null, 'error');
  }

  function respuesta(s) {
    var nombre = String(s.nombre).split(' ')[0];
    var en = s.idioma === 'en';
    var serv = DA.servicio(s.servicio);
    var asunto = serv ? serv.n[en ? 1 : 0].toLowerCase() : (en ? 'your message' : 'tu mensaje');
    if (s.visita) {
      var d = new Intl.DateTimeFormat(en ? 'en-US' : 'es-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(s.visita + 'T12:00:00'));
      return en ? 'Hi ' + nombre + ', this is Dos Aguas. We have you down for ' + d + (s.visitaHora ? ' at ' + s.visitaHora : '') + ' about ' + asunto + '. Does that still work?'
        : 'Hola ' + nombre + ', somos Dos Aguas. Te tenemos para el ' + d + (s.visitaHora ? ' a las ' + s.visitaHora : '') + ' por ' + asunto + '. ¿Te sigue quedando bien?';
    }
    return en ? 'Hi ' + nombre + ', this is Dos Aguas. We got your request ' + s.id + ' about ' + asunto + '. What day works for a visit?'
      : 'Hola ' + nombre + ', somos Dos Aguas. Recibimos tu solicitud ' + s.id + ' por ' + asunto + '. ¿Qué día te queda bien para la visita?';
  }

  function dato(k, v) { return v ? '<div><dt>' + t(k) + '</dt><dd>' + esc(v) + '</dd></div>' : ''; }

  function pintarFicha() {
    var s = buscar(abierta);
    if (!s) return;
    var digitos = String(s.telefono).replace(/\D/g, '');
    $('ficha').innerHTML =
      '<div class="c-cab"><div><h2 id="ficha-titulo" dir="auto">' + esc(s.nombre || t(['Sin nombre', 'No name'])) + '</h2><span class="p-sub">' + esc(s.id) + ' · ' + DA.fecha(s.creada, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + (s.ejemplo ? '<span class="p-ej">' + t(['Ejemplo', 'Sample']) + '</span>' : '') + '</span></div>' +
      '<button type="button" class="c-cerrar" data-cerrar aria-label="' + t(['Cerrar', 'Close']) + '">' + DA.ico('cerrar') + '</button></div>' +
      '<div class="c-cuerpo">' +
      '<div class="c-acc"><a class="btn" href="tel:+1' + digitos.slice(-10) + '">' + DA.ico('tel') + t(['Llamar', 'Call']) + ' ' + esc(s.telefono) + '</a>' +
      '<a class="btn btn--linea btn--s" href="sms:+1' + digitos.slice(-10) + '">' + t(['Texto', 'Text']) + '</a>' +
      '<button type="button" class="btn btn--linea btn--s" data-copiar>' + t(['Copiar respuesta', 'Copy reply']) + '</button></div>' +
      '<div class="c-dos"><div class="campo"><label for="c-estado">' + t(['Estado', 'Status']) + '</label><select id="c-estado">' + opcionesEstado(s.estado) + '</select></div>' +
      '<div class="campo"><span class="rotulo">' + t(['Urgencia', 'Urgency']) + '</span><div style="min-height:48px;display:flex;align-items:center">' + urgencia(s) + '</div></div></div>' +
      '<div class="c-dos"><div class="campo"><label for="c-visita">' + t(['Día de la visita', 'Visit day']) + '</label><input type="date" id="c-visita" value="' + esc(s.visita || '') + '"></div>' +
      '<div class="campo"><label for="c-hora">' + t(['Hora', 'Time']) + '</label><select id="c-hora"><option value="">' + t(['Sin hora', 'No time']) + '</option>' +
      ['08:00', '09:00', '10:00', '11:00', '13:00', '14:30', '16:00', '17:30'].map(function (h) { return '<option value="' + h + '"' + (h === s.visitaHora ? ' selected' : '') + '>' + hora(h) + '</option>'; }).join('') +
      '</select></div></div>' +
      (s.detalle ? '<div><h4 style="margin-bottom:8px">' + t(['Lo que escribió', 'In their words']) + '</h4><p class="c-detalle" dir="auto">' + esc(s.detalle) + '</p></div>' : '') +
      '<dl class="ficha">' +
      dato(['Trabajo', 'Job'], nombreServicio(s)) +
      dato(['Propiedad', 'Property'], DA.op('casa', s.casa)) +
      dato(['Edad del techo', 'Roof age'], DA.op('edad', s.edad)) +
      dato(['Material', 'Material'], DA.op('material', s.material)) +
      dato(['Zona', 'Area'], s.zip ? zona(s) : '') +
      dato(['Dirección', 'Address'], s.direccion) +
      dato(['Prefiere', 'Prefers'], [s.dia ? DA.fecha(s.dia) : '', DA.op('horario', s.horario)].filter(Boolean).join(', ')) +
      dato(['Responder por', 'Reply by'], DA.op('via', s.via)) +
      dato(['Idioma', 'Language'], DA.op('idioma', s.idioma)) +
      dato(['Correo', 'Email'], s.correo) +
      dato(['Seguro', 'Insurance'], s.seguro ? t(['Habló o va a hablar con su aseguradora', 'Has talked or will talk to insurer']) : '') +
      '</dl>' +
      '<div class="campo"><label for="c-nota">' + t(['Notas internas', 'Internal notes']) + '</label><textarea id="c-nota">' + esc(s.nota || '') + '</textarea><span class="ayuda">' + t(['Se guardan solas al salir del cuadro.', 'Saved when you leave the box.']) + '</span></div>' +
      '</div>';
  }

  function abrir(id, sinMovimiento) {
    if (!buscar(id)) return;
    abierta = id;
    pintarFicha();
    // Abrir o cerrar con teclado es instantáneo.
    $('ficha').classList.toggle('sin-mov', !!sinMovimiento);
    if (!$('ficha').open) $('ficha').showModal();
    $('ficha').scrollTop = 0;
  }

  function cambiarEstado(s, estado) {
    var antes = { estado: s.estado, visita: s.visita, visitaHora: s.visitaHora };
    s.estado = estado;
    if (estado === 'visita' && !s.visita) { s.visita = s.dia && s.dia >= DA.enDias(0) ? s.dia : DA.enDias(1); s.visitaHora = s.horario === 'tarde' ? '14:30' : s.horario === 'noche' ? '17:30' : '10:00'; }
    var id = s.id;
    // Un cambio sin querer se deshace desde el mismo aviso.
    guardar(DA.op('estado', estado), id + ' · ' + s.nombre, { texto: t(['Deshacer', 'Undo']), hacer: function () {
      var x = buscar(id);
      if (!x) return;
      x.estado = antes.estado; x.visita = antes.visita; x.visitaHora = antes.visitaHora;
      DA.guardar(lista);
      pintar();
      if (abierta === id) pintarFicha();
    } });
  }

  $('filas').addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (tr && !e.target.closest('select')) abrir(tr.dataset.id, e.detail === 0);
  });
  $('filas').addEventListener('change', function (e) {
    if (e.target.tagName !== 'SELECT') return;
    var id = e.target.closest('tr').dataset.id;
    cambiarEstado(buscar(id), e.target.value);
    pintar();
    var vuelve = document.querySelector('tr[data-id="' + id + '"] select');
    if (vuelve) vuelve.focus();
  });
  $('agenda').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]');
    if (b) abrir(b.dataset.id, e.detail === 0);
  });
  $('cifras').addEventListener('click', function (e) {
    var b = e.target.closest('[data-filtro]');
    if (!b) return;
    var cual = b.dataset.filtro;
    filtro = filtro === cual ? 'todas' : cual;
    $('f-estado').value = '';
    ver('solicitudes');
    pintarCifras();
    pintarFilas();
    document.querySelector('[data-filtro="' + cual + '"]').focus();
  });
  $('buscar').addEventListener('input', pintarFilas);
  $('f-estado').addEventListener('change', function () { filtro = 'todas'; pintarCifras(); pintarFilas(); });

  $('ficha').addEventListener('click', function (e) {
    if (e.target === $('ficha') || e.target.closest('[data-cerrar]')) { $('ficha').classList.toggle('sin-mov', e.detail === 0); return $('ficha').close(); }
    if (e.target.closest('[data-copiar]')) {
      var texto = respuesta(buscar(abierta));
      var ok = function () { avisar(t(['Respuesta copiada', 'Reply copied']), t(['Pégala en tu teléfono.', 'Paste it on your phone.'])); };
      var mal = function () { window.prompt(t(['Copia el texto:', 'Copy the text:']), texto); };
      if (navigator.clipboard) navigator.clipboard.writeText(texto).then(ok, mal); else mal();
    }
  });
  $('ficha').addEventListener('change', function (e) {
    var s = buscar(abierta);
    var id = e.target.id;
    if (!s) return;
    if (id === 'c-estado') cambiarEstado(s, e.target.value);
    else if (id === 'c-visita') {
      s.visita = e.target.value;
      if (s.visita && ['nueva', 'contactada'].indexOf(s.estado) > -1) s.estado = 'visita';
      guardar(t(['Visita guardada', 'Visit saved']));
    } else if (id === 'c-hora') { s.visitaHora = e.target.value; guardar(); }
    else if (id === 'c-nota') { s.nota = e.target.value.trim(); guardar(t(['Nota guardada', 'Note saved'])); pintar(); return; }
    pintar();
    pintarFicha();
    var vuelve = $(id);
    if (vuelve) vuelve.focus();
  });
  $('ficha').addEventListener('close', function () { abierta = null; });
  $('ficha').addEventListener('cancel', function () { $('ficha').classList.add('sin-mov'); });

  /* Deslizar para cerrar (solo táctil): entra por la derecha y sale por la derecha. */
  (function () {
    var f = $('ficha'), id = null, x0 = 0, y0 = 0, t0 = 0, dx = 0, activo = false;
    f.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || id !== null || e.target.closest('input, textarea, select, button, a')) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = e.timeStamp; dx = 0; activo = false;
    });
    f.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      var dy = e.clientY - y0;
      if (!activo) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        activo = true;
        f.setPointerCapture(id);
        f.classList.remove('sin-mov');
        f.classList.add('arrastra');
      }
      f.style.transform = 'translateX(' + (dx > 0 ? dx : -Math.sqrt(-dx) * 2) + 'px)';
    });
    function soltar(e) {
      if (e.pointerId !== id) return;
      id = null;
      if (!activo) return;
      f.classList.remove('arrastra');
      var veloz = dx / Math.max(1, e.timeStamp - t0) > 0.11;
      f.style.transform = '';
      if (e.type === 'pointerup' && (dx > f.offsetWidth * 0.4 || (dx > 24 && veloz))) f.close();
    }
    f.addEventListener('pointerup', soltar);
    f.addEventListener('pointercancel', soltar);
  })();

  function ver(cual) {
    vista = cual;
    $('v-solicitudes').hidden = cual !== 'solicitudes';
    $('v-visitas').hidden = cual !== 'visitas';
    document.querySelectorAll('[data-vista]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.vista === vista)); });
    titulo();
  }
  function titulo() {
    $('p-titulo').textContent = t(vista === 'visitas' ? ['Visitas agendadas', 'Scheduled visits'] : ['Solicitudes de estimado', 'Estimate requests']);
  }
  document.querySelectorAll('[data-vista]').forEach(function (b) { b.addEventListener('click', function () { ver(b.dataset.vista); }); });

  $('restablecer').addEventListener('click', function () {
    if (!confirm(t(['¿Borrar los cambios y volver a los ejemplos?', 'Discard changes and restore the samples?']))) return;
    lista = DA.restablecer();
    filtro = 'todas';
    pintar();
    avisar(t(['Demo restablecida', 'Demo reset']), t(['Volvieron los ejemplos.', 'Samples are back.']));
  });

  $('csv').addEventListener('click', function () {
    var cab = ['codigo', 'recibida', 'estado', 'nombre', 'telefono', 'trabajo', 'zip', 'urgencia', 'visita', 'detalle', 'notas'];
    var celda = function (v) {
      v = String(v == null ? '' : v);
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; // evita que una hoja de cálculo lo lea como fórmula
      return '"' + v.replace(/"/g, '""') + '"';
    };
    var filas = visibles().map(function (s) {
      return [s.id, s.creada, DA.op('estado', s.estado), s.nombre, s.telefono, nombreServicio(s), s.zip, DA.op('urgencia', s.urgencia), s.visita, s.detalle, s.nota].map(celda).join(',');
    });
    var url = URL.createObjectURL(new Blob(['﻿' + [cab.join(',')].concat(filas).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url;
    a.download = 'solicitudes-dos-aguas.csv';
    a.click();
    URL.revokeObjectURL(url);
    avisar(t(['Archivo CSV creado', 'CSV file created']), filas.length + ' ' + t([filas.length === 1 ? 'solicitud' : 'solicitudes', filas.length === 1 ? 'request' : 'requests']));
  });

  // Si llega una solicitud desde otra pestaña, aparece sola.
  window.addEventListener('storage', function (e) {
    if (e.key !== DA.clave) return;
    var antes = lista.map(function (s) { return s.id; });
    lista = DA.leer();
    pintar();
    if (abierta) pintarFicha();
    var nueva = lista.filter(function (s) { return antes.indexOf(s.id) === -1; })[0];
    if (nueva) DA.toast({ tipo: nueva.urgencia === 'hoy' ? 'aviso' : 'info', titulo: t(['Llegó una solicitud', 'New request']), texto: nueva.nombre + ' · ' + nombreServicio(nueva), accion: { texto: t(['Abrir', 'Open']), hacer: function () { abrir(nueva.id); } } });
  });
  document.addEventListener('da:idioma', function () { pintar(); if (abierta) pintarFicha(); });

  pintar();
  var pedida = new URLSearchParams(location.search).get('ver');
  if (pedida) abrir(pedida, true);
})();
