// Toasts al estilo de Sileo (forma elástica y resorte), escritos a mano: sin React ni dependencias.
// DA.toast({ tipo: 'ok'|'aviso'|'error'|'info', titulo, texto, accion: { texto, hacer }, dura })
(function () {
  var DA = window.DA;
  var caja = null;
  var vivos = [];
  var ICONO = {
    ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    aviso: '<path d="M12 4 3 19.500h18z"/><path d="M12 10v4M12 17h.01"/>',
    error: '<path d="m7 7 10 10M17 7 7 17"/>',
    info: '<path d="M12 11v6M12 7.500h.01"/>'
  };

  function contenedor() {
    if (!caja) {
      // El filtro une la píldora y el cuerpo como si fueran una sola gota.
      document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="gota" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="7"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/></filter></svg>');
      caja = document.createElement('ol');
      caja.className = 'toasts';
      caja.setAttribute('aria-live', 'polite');
    }
    // Un diálogo modal deja fuera de alcance todo lo demás: el contenedor tiene que vivir dentro.
    var dialogo = document.querySelector('dialog[open]');
    var casa = dialogo || document.body;
    if (caja.parentNode !== casa) casa.appendChild(caja);
    return caja;
  }

  function quitar(t, direccion) {
    var i = vivos.indexOf(t);
    if (i === -1) return;
    vivos.splice(i, 1);
    clearTimeout(t.reloj);
    t.el.classList.add('sale');
    t.el.style.transform = '';
    if (direccion) t.el.style.translate = '0 ' + direccion;
    setTimeout(function () { t.el.remove(); }, 260);
  }

  // El tiempo no corre mientras la pestaña está oculta o la persona lo está mirando.
  function correr(t) {
    clearTimeout(t.reloj);
    if (document.hidden || t.quieto) return;
    t.desde = Date.now();
    t.reloj = setTimeout(function () { quitar(t); }, t.resta);
  }
  function parar(t) {
    if (!t.desde) return;
    clearTimeout(t.reloj);
    t.resta = Math.max(1500, t.resta - (Date.now() - t.desde));
    t.desde = 0;
  }
  document.addEventListener('visibilitychange', function () {
    vivos.forEach(function (t) { document.hidden ? parar(t) : correr(t); });
  });

  function deslizar(t) {
    var el = t.el, y0 = 0, t0 = 0, id = null, dy = 0;
    el.addEventListener('pointerdown', function (e) {
      if (id !== null || e.target.closest('button')) return;
      id = e.pointerId; y0 = e.clientY; t0 = e.timeStamp; dy = 0;
      el.setPointerCapture(id);
      el.classList.add('arrastra');
      t.quieto = true; parar(t);
    });
    el.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      dy = e.clientY - y0;
      // Entró por arriba y se va por arriba; hacia abajo resiste cada vez más.
      el.style.transform = 'translateY(' + (dy < 0 ? dy : Math.sqrt(dy) * 3) + 'px)';
    });
    function soltar(e) {
      if (e.pointerId !== id) return;
      id = null;
      el.classList.remove('arrastra');
      var veloz = -dy / Math.max(1, e.timeStamp - t0) > 0.11;
      if (dy < -44 || (dy < -8 && veloz)) return quitar(t, '-140%');
      el.style.transform = '';
      t.quieto = false; correr(t);
    }
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
  }

  DA.toast = function (o) {
    var lista = contenedor();
    var tipo = o.tipo || 'ok';
    var el = document.createElement('li');
    el.className = 'toast toast--' + tipo + (o.texto || o.accion ? ' toast--largo' : '');
    if (tipo === 'error') el.setAttribute('role', 'alert');
    el.innerHTML = '<div class="toast__gota" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="toast__cab"><span class="toast__ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONO[tipo] + '</svg></span><b dir="auto">' + DA.esc(o.titulo) + '</b></div>' +
      (o.texto || o.accion ? '<div class="toast__det">' + (o.texto ? '<p dir="auto">' + DA.esc(o.texto) + '</p>' : '') + '</div>' : '');
    var t = { el: el, resta: o.dura || (o.accion ? 7000 : o.texto ? 5000 : 3200), clave: o.clave };
    if (o.accion) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.accion.texto;
      b.addEventListener('click', function () { quitar(t); o.accion.hacer(); });
      el.querySelector('.toast__det').appendChild(b);
    }
    // Mismo asunto: reemplaza en vez de apilar.
    vivos.slice().forEach(function (v) { if (o.clave && v.clave === o.clave) quitar(v); });
    vivos.push(t);
    if (vivos.length > 3) quitar(vivos[0]);
    lista.insertBefore(el, lista.firstChild);
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { t.quieto = true; parar(t); } });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { t.quieto = false; correr(t); } });
    el.addEventListener('focusin', function () { t.quieto = true; parar(t); });
    el.addEventListener('focusout', function () { t.quieto = false; correr(t); });
    deslizar(t);
    correr(t);
    return t;
  };
  // Al cerrar un diálogo, los avisos que vivían dentro vuelven a la página.
  document.addEventListener('close', function () { if (caja && vivos.length) contenedor(); }, true);

  // Teléfono y correo son de ejemplo: la demo no abre ninguna aplicación.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"]');
    if (!a) return;
    e.preventDefault();
    var correo = a.getAttribute('href').indexOf('mailto:') === 0;
    DA.toast({
      tipo: 'info', clave: 'contacto',
      titulo: DA.t(correo ? ['Correo de ejemplo', 'Sample email'] : ['Número de ejemplo', 'Sample number']),
      texto: DA.t(['Esta es una demo: en una web real se abriría tu ' + (correo ? 'correo.' : 'teléfono.'), 'This is a demo: a real site would open your ' + (correo ? 'email.' : 'phone.')])
    });
  });
})();
