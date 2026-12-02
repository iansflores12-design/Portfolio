/* Toasts al estilo de Sileo, escritos sin librería: nacen como píldora y se abren.
   Entran desde arriba y se descartan hacia arriba. */
(function () {
  'use strict';
  var TP = window.TP, L = TP.L;
  var caja = null;
  var vivos = [];
  var MAX = 3;

  var GLIFOS = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    error: '<path d="M7 7l10 10M17 7L7 17"/>',
    ojo: '<path d="M12 6v8M12 18v.1"/>',
    info: '<path d="M12 11v7M12 6v.1"/>'
  };

  function lugar() {
    // dentro del diálogo abierto, para que no quede tapado ni inerte
    return document.querySelector('dialog[open]') || document.body;
  }
  function colocar() {
    if (!caja) {
      caja = document.createElement('div');
      caja.className = 'toasts';
      caja.setAttribute('role', 'region');
    }
    caja.setAttribute('aria-label', L('Avisos', 'Notifications'));
    var destino = lugar();
    if (caja.parentNode !== destino) destino.appendChild(caja);
  }

  function quitar(t) {
    if (t.fuera) return;
    t.fuera = true;
    clearTimeout(t.reloj);
    vivos = vivos.filter(function (x) { return x !== t; });
    t.el.classList.remove('dentro');
    t.el.style.transform = '';
    t.el.classList.add('saliendo');
    setTimeout(function () { t.el.remove(); }, 220);
  }

  function correr(t) {
    clearTimeout(t.reloj);
    t.desde = Date.now();
    t.reloj = setTimeout(function () { quitar(t); }, t.queda);
  }
  function pausar(t) {
    if (!t.desde) return;
    clearTimeout(t.reloj);
    t.queda = Math.max(1500, t.queda - (Date.now() - t.desde));
    t.desde = 0;
  }

  // La píldora: se recorta la tarjeta al tamaño de su encabezado y luego se abre
  function abrir(t) {
    var cuerpo = t.el.querySelector('.toast-mas');
    var cara = t.el.querySelector('.toast-cara');
    var cab = t.el.querySelector('.toast-cab');
    if (!cuerpo) { t.el.classList.add('abierto'); return; }
    var lado = Math.max(0, (cara.offsetWidth - cab.offsetWidth) / 2);
    var abajo = Math.max(0, cara.offsetHeight - cab.offsetHeight);
    cara.style.clipPath = 'inset(0 ' + lado + 'px ' + abajo + 'px ' + lado + 'px round 24px)';
    setTimeout(function () {
      cara.style.clipPath = 'inset(0 0 0 0 round 20px)';
      t.el.classList.add('abierto');
    }, 180);
  }

  TP.toast = function (op) {
    colocar();
    var tipo = op.tipo || 'ok';
    var el = document.createElement('div');
    el.className = 'toast toast-' + tipo;
    el.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    var mas = op.texto || op.accion;
    el.innerHTML = '<div class="toast-cara"><div class="toast-cab"><span class="toast-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + GLIFOS[tipo] + '</svg></span><b></b></div>' +
      (mas ? '<div class="toast-mas">' + (op.texto ? '<p></p>' : '') + (op.accion ? '<button type="button" class="toast-accion"></button>' : '') + '</div>' : '') + '</div>';
    el.querySelector('b').textContent = op.titulo;
    if (op.texto) el.querySelector('p').textContent = op.texto;
    var t = { el: el, queda: op.duracion || (op.accion ? 7000 : 4500), fuera: false };
    if (op.accion) {
      var b = el.querySelector('.toast-accion');
      b.textContent = op.accion.texto;
      b.addEventListener('click', function () { quitar(t); op.accion.fn(); });
    }
    caja.insertBefore(el, caja.firstChild);
    vivos.push(t);
    while (vivos.length > MAX) quitar(vivos[0]);

    void el.offsetWidth; // fija el estado inicial antes de la transición
    abrir(t);
    el.classList.add('dentro');
    correr(t);

    el.addEventListener('pointerenter', function () { pausar(t); });
    el.addEventListener('pointerleave', function () { if (!t.fuera) correr(t); });
    el.addEventListener('focusin', function () { pausar(t); });
    el.addEventListener('focusout', function () { if (!t.fuera) correr(t); });

    TP.arrastrar(el, {
      eje: 'y',
      ignorar: 'button, a',
      mover: function (d) {
        el.style.transition = 'none';
        el.style.transform = 'translateY(' + (d < 0 ? d : TP.liga(d, 80)) + 'px)';
      },
      soltar: function (d, v) {
        el.style.transition = '';
        if (d < -32 || (v < -0.11 && d < -8)) quitar(t);
        else el.style.transform = '';
      }
    });
    return t;
  };
  TP.toast.colocar = function () { if (caja && vivos.length) colocar(); };
  TP.toast.limpiar = function () { vivos.slice().forEach(quitar); };

  // los relojes se detienen si la pestaña no se ve
  document.addEventListener('visibilitychange', function () {
    vivos.forEach(function (t) { if (document.hidden) pausar(t); else correr(t); });
  });
  document.addEventListener('close', function () { TP.toast.colocar(); }, true);
})();
