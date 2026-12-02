// Estimado en cinco pasos. Borrador en sessionStorage; solicitud final en localStorage.
(function () {
  var DA = window.DA;
  var BORRADOR = 'dosaguas.borrador';
  var form = document.getElementById('estimado');
  var pasos = form.querySelectorAll('.paso');
  var avance = document.querySelectorAll('[data-av]');
  var atras = form.querySelector('[data-atras]');
  var sigue = form.querySelector('[data-sigue]');
  var resumen = document.getElementById('resumen');
  var paso = 0, hecho = 0, enviada = null;
  var SIN_TECHO = ['cocinas-y-banos', 'exteriores'];

  var datos = {};
  try { datos = JSON.parse(sessionStorage.getItem(BORRADOR)) || {}; } catch (e) {}
  var q = new URLSearchParams(location.search);
  if (DA.servicio(q.get('servicio'))) datos.servicio = q.get('servicio');
  if (/^\d{5}$/.test(q.get('zip') || '')) datos.zip = q.get('zip');
  if (!datos.idioma) datos.idioma = DA.lang();

  // Pone el borrador en los controles.
  Object.keys(datos).forEach(function (k) {
    var el = form.elements[k];
    if (!el) return;
    if (el instanceof RadioNodeList) el.value = datos[k];
    else if (el.type === 'checkbox') el.checked = datos[k] === 'si';
    else el.value = datos[k];
  });
  form.elements.dia.min = DA.enDias(0);

  function leer() {
    var d = {};
    new FormData(form).forEach(function (v, k) { if (String(v).trim()) d[k] = String(v).trim(); });
    if (SIN_TECHO.indexOf(d.servicio) > -1) { delete d.edad; delete d.material; }
    return d;
  }
  function guardarBorrador() {
    datos = leer();
    try { sessionStorage.setItem(BORRADOR, JSON.stringify(datos)); } catch (e) {}
    pintarResumen();
  }

  function pintarResumen() {
    var s = DA.servicio(datos.servicio);
    var lugar = datos.zip ? datos.zip + (DA.zonaDeZip(datos.zip) ? ' · ' + DA.zonas[DA.zonaDeZip(datos.zip)].n : '') : '';
    var cuando = [datos.dia ? DA.fecha(datos.dia) : '', DA.op('horario', datos.horario)].filter(Boolean).join(', ');
    var filas = [
      [['Trabajo', 'Job'], s ? DA.t(s.n) : ''],
      [['Propiedad', 'Property'], DA.op('casa', datos.casa)],
      [['Urgencia', 'Urgency'], DA.op('urgencia', datos.urgencia)],
      [['Lugar', 'Location'], lugar],
      [['Visita', 'Visit'], cuando],
      [['Contacto', 'Contact'], [datos.nombre, datos.telefono].filter(Boolean).join(', ')]
    ];
    resumen.innerHTML = filas.map(function (f) {
      return '<div><dt>' + DA.t(f[0]) + '</dt><dd class="' + (f[1] ? '' : 'vacio') + '">' + DA.esc(f[1] || DA.t(['Sin elegir', 'Not set'])) + '</dd></div>';
    }).join('');
  }

  var MENSAJES = {
    servicio: ['Elige un tipo de trabajo.', 'Pick a type of job.'],
    casa: ['Elige el tipo de propiedad.', 'Pick the property type.'],
    urgencia: ['Dinos qué tan pronto lo necesitas.', 'Tell us how soon you need it.'],
    zip: ['Escribe los cinco números del código postal.', 'Enter the five digit ZIP code.'],
    horario: ['Elige un horario.', 'Pick a time of day.'],
    nombre: ['Escribe tu nombre.', 'Enter your name.'],
    telefono: ['Escribe un teléfono de 10 dígitos.', 'Enter a 10 digit phone number.'],
    correo: ['Revisa el correo o déjalo vacío.', 'Check the email or leave it empty.'],
    via: ['Elige cómo te respondemos.', 'Pick how we should reply.'],
    dia: ['Elige un día de hoy en adelante.', 'Pick today or a later day.']
  };
  var REGLAS = [
    { servicio: function (v) { return !!v; } },
    { casa: function (v) { return !!v; } },
    { urgencia: function (v) { return !!v; } },
    {
      zip: function (v) { return /^\d{5}$/.test(v || ''); },
      dia: function (v) { return !v || v >= DA.enDias(0); },
      horario: function (v) { return !!v; }
    },
    {
      nombre: function (v) { return !!v; },
      telefono: function (v) { return (v || '').replace(/\D/g, '').length >= 10; },
      correo: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
      via: function (v) { return !!v; }
    }
  ];

  function limpiarError(caja) {
    var e = caja.querySelector('.error');
    if (e) e.remove();
    caja.querySelectorAll('[aria-invalid]').forEach(function (c) { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); });
  }
  function validar(i) {
    var d = leer(), primero = null;
    Object.keys(REGLAS[i]).forEach(function (k) {
      var caja = pasos[i].querySelector('[data-campo="' + k + '"]');
      limpiarError(caja);
      if (REGLAS[i][k](d[k])) return;
      var control = caja.querySelector('input, textarea');
      caja.insertAdjacentHTML('beforeend', '<span class="error" id="err-' + k + '" role="alert" style="display:block;margin-top:8px">' + DA.t(MENSAJES[k]) + '</span>');
      caja.querySelectorAll('input, textarea').forEach(function (c) { c.setAttribute('aria-describedby', 'err-' + k); if (c.type !== 'radio') c.setAttribute('aria-invalid', 'true'); });
      primero = primero || control;
    });
    if (primero) primero.focus();
    return !primero;
  }

  var conTeclado = false;
  form.addEventListener('keydown', function (e) { conTeclado = e.key === 'Enter' || e.key === ' '; });
  form.addEventListener('pointerdown', function () { conTeclado = false; });
  function moverPaso(caja, sentido) {
    if (!sentido || conTeclado || !caja.animate) return;
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    caja.animate([{ opacity: 0, transform: quieto ? 'none' : 'translateX(' + 24 * sentido + 'px)' }, { opacity: 1, transform: 'none' }],
      { duration: 220, easing: 'cubic-bezier(.23, 1, .32, 1)' });
  }

  function mostrar(i, enfocar) {
    var sentido = enfocar ? (i > paso ? 1 : i < paso ? -1 : 0) : 0;
    paso = i;
    hecho = Math.max(hecho, i);
    pasos.forEach(function (p, n) { p.hidden = n !== i; });
    avance.forEach(function (li, n) {
      li.removeAttribute('aria-current');
      li.classList.toggle('hecho', n < hecho && n !== i);
      var texto = li.querySelector('span');
      var boton = li.querySelector('button');
      if (boton) { li.replaceChild(texto, boton); }
      if (n === i) li.setAttribute('aria-current', 'step');
      else if (n < hecho) {
        var b = document.createElement('button');
        b.type = 'button';
        b.addEventListener('click', function () { guardarBorrador(); mostrar(n, true); });
        li.appendChild(b);
        b.appendChild(texto);
      }
    });
    atras.hidden = i === 0;
    pintarBoton();
    var techo = SIN_TECHO.indexOf(leer().servicio) === -1;
    form.querySelectorAll('[data-solo-techo]').forEach(function (el) { el.hidden = !techo; });
    moverPaso(pasos[i], sentido);
    if (enfocar) {
      pasos[i].querySelector('h2').focus({ preventScroll: true });
      document.getElementById('flujo').scrollIntoView({ block: 'start' });
    }
  }
  function pintarBoton() {
    sigue.textContent = DA.t(paso === pasos.length - 1 ? ['Guardar solicitud', 'Save request'] : ['Continuar', 'Continue']);
  }

  function mensajeDe(s) {
    var serv = DA.servicio(s.servicio);
    var en = DA.lang() === 'en';
    return [
      (en ? 'Hi, I am ' : 'Hola, soy ') + s.nombre + '.',
      (en ? 'Request ' : 'Solicitud ') + s.id + ': ' + DA.t(serv.n) + '.',
      DA.op('casa', s.casa) + ', ZIP ' + s.zip + '. ' + DA.op('urgencia', s.urgencia) + '.',
      s.detalle || '',
      (en ? 'Best time: ' : 'Me queda mejor: ') + [s.dia ? DA.fecha(s.dia) : '', DA.op('horario', s.horario)].filter(Boolean).join(', ') + '.'
    ].filter(Boolean).join('\n');
  }

  function pintarListo() {
    if (!enviada) return;
    var s = enviada;
    var caja = document.getElementById('listo');
    var via = s.via === 'whatsapp' ? 'WhatsApp' : DA.op('via', s.via).toLowerCase();
    caja.innerHTML = '<div><div class="pendiente"></div>' +
      '<h2 tabindex="-1">' + DA.t(['Solicitud guardada, ', 'Request saved, ']) + DA.esc(s.nombre.split(' ')[0]) + '</h2>' +
      '<p class="lead" style="margin-top:12px">' + DA.t(['Este es tu código:', 'This is your code:']) + '</p>' +
      '<div class="codigo">' + s.id + '</div>' +
      '<p>' + DA.t(['No se envió nada a ningún lado: es una demo. En un negocio real, la solicitud llegaría al teléfono del dueño y te contactarían por ' + via + '.', 'Nothing was sent anywhere: this is a demo. In a real business the request would reach the owner phone and they would contact you by ' + via + '.']) + '</p>' +
      (s.urgencia === 'hoy' ? '<p class="aviso-ok" style="background:var(--warn-soft);color:#5a3c00">' + DA.t(['Marcaste que está entrando agua: en el panel aparece primero. Si hay riesgo eléctrico, corta la luz de ese cuarto.', 'You flagged water coming in: it shows first in the panel. If there is an electrical risk, cut power to that room.']) + '</p>' : '') +
      '<div class="acciones" style="margin-top:24px"><a class="btn" href="' + DA.base + 'admin/?ver=' + s.id + '">' + DA.t(['Ver cómo la recibe el dueño', 'See what the owner gets']) + '</a>' +
      '<button type="button" class="btn btn--linea" id="otra">' + DA.t(['Hacer otra solicitud', 'Start another request']) + '</button></div></div>' +
      '<div class="chat" aria-label="' + DA.t(['Vista previa del mensaje', 'Message preview']) + '"><div class="chat__cab">' + DA.t(['Así se vería el aviso en el teléfono del negocio (vista previa, no se envía)', 'How the alert would look on the business phone (preview, not sent)']) + '</div>' +
      '<div class="globo">' + DA.esc(mensajeDe(s)) + '</div>' +
      '<div class="globo globo--yo">' + DA.esc(s.idioma === 'en' ? 'Got it, ' + s.nombre.split(' ')[0] + '. I will reach out to set the visit.' : 'Recibido, ' + s.nombre.split(' ')[0] + '. Te escribo para acordar la visita.') + '</div></div>';
    document.getElementById('otra').addEventListener('click', function () { location.href = DA.base + 'estimado/'; });
  }

  function enviar() {
    var lista = DA.leer();
    var s = leer();
    s.id = DA.nuevoId(lista);
    s.creada = new Date().toISOString();
    s.estado = 'nueva';
    lista.unshift(s);
    if (!DA.guardar(lista)) {
      DA.toast({ tipo: 'error', titulo: DA.t(['No se pudo guardar', 'Could not save']) });
      form.querySelector('.paso-nav').insertAdjacentHTML('beforebegin', '<p class="campo"><span class="error" role="alert">' + DA.t(['Tu navegador no permitió guardar. Revisa si estás en modo privado.', 'Your browser did not allow saving. Check if you are in private mode.']) + '</span></p>');
      return;
    }
    try { sessionStorage.removeItem(BORRADOR); } catch (e) {}
    enviada = s;
    DA.toast({
      clave: 'estimado',
      tipo: s.urgencia === 'hoy' ? 'aviso' : 'ok',
      titulo: DA.t(['Solicitud ' + s.id + ' guardada', 'Request ' + s.id + ' saved']),
      texto: s.urgencia === 'hoy' ? DA.t(['Marcada como urgente.', 'Flagged as urgent.']) : DA.t(['Ya aparece en el panel del dueño.', 'It now shows in the owner panel.']),
      accion: { texto: DA.t(['Abrir en el panel', 'Open in the panel']), hacer: function () { location.href = DA.base + 'admin/?ver=' + s.id; } }
    });
    document.querySelector('#flujo .estimado').hidden = true;
    var caja = document.getElementById('listo');
    caja.hidden = false;
    pintarListo();
    caja.querySelector('h2').focus({ preventScroll: true });
    document.getElementById('contenido').scrollIntoView();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar(paso)) return;
    guardarBorrador();
    if (paso < pasos.length - 1) return mostrar(paso + 1, true);
    // Si algo anterior quedó incompleto (por ejemplo al volver y cambiar), regresa a ese paso.
    for (var i = 0; i < pasos.length; i++) {
      mostrar(i, false);
      if (!validar(i)) return;
    }
    enviar();
  });
  form.addEventListener('focusout', function (e) {
    var k = e.target.name;
    if (['zip', 'telefono', 'correo'].indexOf(k) === -1 || !e.target.value.trim()) return;
    if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.paso-nav')) return;
    var caja = pasos[paso].querySelector('[data-campo="' + k + '"]');
    limpiarError(caja);
    if (REGLAS[paso][k](e.target.value.trim())) return;
    caja.insertAdjacentHTML('beforeend', '<span class="error" id="err-' + k + '">' + DA.t(MENSAJES[k]) + '</span>');
    e.target.setAttribute('aria-invalid', 'true');
    e.target.setAttribute('aria-describedby', 'err-' + k);
  });
  atras.addEventListener('click', function () { guardarBorrador(); mostrar(paso - 1, true); });
  form.addEventListener('input', function (e) {
    var caja = e.target.closest('[data-campo]');
    if (caja) limpiarError(caja);
    guardarBorrador();
  });
  document.addEventListener('da:idioma', function () { pintarResumen(); pintarBoton(); pintarListo(); });

  var habiaBorrador = !!(datos.casa || datos.nombre || datos.detalle);
  guardarBorrador();
  mostrar(0, false);
  if (habiaBorrador) {
    DA.toast({
      tipo: 'info', clave: 'borrador',
      titulo: DA.t(['Recuperamos tu borrador', 'Draft restored']),
      texto: DA.t(['Lo que escribiste sigue aquí.', 'What you typed is still here.']),
      accion: { texto: DA.t(['Empezar de cero', 'Start over']), hacer: function () { try { sessionStorage.removeItem(BORRADOR); } catch (e) {} location.href = DA.base + 'estimado/'; } }
    });
  }
  // Si llegó con el servicio elegido desde otra página, empieza en el paso 2.
  if (DA.servicio(q.get('servicio'))) mostrar(1, false);
})();
