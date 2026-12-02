// Mensaje de contacto: se guarda en este navegador y aparece en el panel. No se envía.
(function () {
  var DA = window.DA;
  var f = document.getElementById('mensaje');
  var ok = document.getElementById('mensaje-ok');
  var guardado = null;

  function error(campo, texto) {
    var caja = campo.closest('.campo');
    var viejo = caja.querySelector('.error');
    if (viejo) viejo.remove();
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
    if (!texto) return true;
    campo.setAttribute('aria-invalid', 'true');
    campo.setAttribute('aria-describedby', campo.id + '-error');
    caja.insertAdjacentHTML('beforeend', '<span class="error" id="' + campo.id + '-error">' + texto + '</span>');
    return false;
  }

  function pintarOk() {
    if (!guardado) return;
    ok.innerHTML = DA.t(['Mensaje guardado con el código ', 'Message saved with code ']) + '<strong>' + guardado + '</strong>. ' +
      DA.t(['No se envió nada: es una demo.', 'Nothing was sent: this is a demo.']) + ' <a href="' + DA.base + 'admin/">' + DA.t(['Verlo en el panel', 'See it in the panel']) + '</a>';
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = f.elements.nombre, t = f.elements.telefono, d = f.elements.detalle;
    var bien = [
      error(n, n.value.trim() ? '' : DA.t(['Escribe tu nombre.', 'Enter your name.'])),
      error(t, t.value.replace(/\D/g, '').length >= 10 ? '' : DA.t(['Escribe un teléfono de 10 dígitos.', 'Enter a 10 digit phone number.'])),
      error(d, d.value.trim() ? '' : DA.t(['Escribe tu mensaje.', 'Write your message.']))
    ];
    if (bien.indexOf(false) > -1) {
      f.querySelector('[aria-invalid]').focus();
      DA.toast({ tipo: 'aviso', clave: 'mensaje', titulo: DA.t(['Revisa los campos marcados', 'Check the marked fields']) });
      return;
    }
    var lista = DA.leer();
    var s = { id: DA.nuevoId(lista), creada: new Date().toISOString(), estado: 'nueva', servicio: '', urgencia: '', nombre: n.value.trim(), telefono: t.value.trim(), detalle: d.value.trim(), idioma: DA.lang(), via: 'llamada' };
    lista.unshift(s);
    if (!DA.guardar(lista)) {
      DA.toast({ tipo: 'error', titulo: DA.t(['No se pudo guardar', 'Could not save']) });
      ok.textContent = DA.t(['Tu navegador no permitió guardar el mensaje.', 'Your browser did not allow saving the message.']);
    } else {
      guardado = s.id;
      pintarOk();
      f.reset();
      DA.toast({ clave: 'mensaje', titulo: DA.t(['Mensaje guardado', 'Message saved']), texto: s.id + '. ' + DA.t(['No se envió: es una demo.', 'Not sent: this is a demo.']), accion: { texto: DA.t(['Ver en el panel', 'See in the panel']), hacer: function () { location.href = DA.base + 'admin/?ver=' + s.id; } } });
    }
    ok.hidden = false;
  });
  document.addEventListener('da:idioma', pintarOk);
})();
