/* Gestos: mantener presionado para lo destructivo y arrastre con el dedo. */
(function () {
  'use strict';
  var TP = window.TP;
  var ESPERA = 2000; // igual que la transición del relleno en CSS
  var acciones = {};
  var activo = null;
  var reloj = null;

  // Botón que solo actúa si se sostiene. Con teclado basta Enter: ya es un paso de confirmación.
  TP.botonSostenido = function (nombre, texto) {
    return '<button type="button" class="btn btn-p mantener" data-mantener="' + nombre + '">' + texto +
      '<span class="relleno" aria-hidden="true">' + texto + '</span></button>';
  };
  TP.alSostener = function (nombre, fn) { acciones[nombre] = fn; };

  function soltar() {
    clearTimeout(reloj);
    if (activo) activo.classList.remove('apretado');
    activo = null;
  }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-mantener]');
    if (!b || activo || e.button > 0) return;
    activo = b;
    b.classList.add('apretado');
    reloj = setTimeout(function () {
      var n = b.getAttribute('data-mantener');
      soltar();
      if (acciones[n]) acciones[n]();
    }, ESPERA);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, soltar); });
  document.addEventListener('pointerout', function (e) {
    if (activo && e.target.closest('[data-mantener]') === activo && !activo.contains(e.relatedTarget)) soltar();
  });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-mantener]')) e.preventDefault(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mantener]');
    // detail 0: activado con teclado o lector de pantalla
    if (b && e.detail === 0 && acciones[b.getAttribute('data-mantener')]) acciones[b.getAttribute('data-mantener')]();
  });

  // Resistencia creciente al pasar un límite
  TP.liga = function (exceso, medida) {
    return (exceso * medida * 0.55) / (medida + 0.55 * Math.abs(exceso));
  };

  /* Arrastre 1:1 en un eje. opts: { eje: 'x' | 'y', soloTactil, ignorar, mover(d), soltar(d, velocidadPxMs) } */
  TP.arrastrar = function (el, opts) {
    var g = null;
    el.addEventListener('pointerdown', function (e) {
      if (g || (opts.soloTactil && e.pointerType === 'mouse') || e.button > 0) return; // un solo dedo
      if (opts.ignorar && e.target.closest(opts.ignorar)) return;
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, decidido: false, rastro: [{ dx: 0, t: e.timeStamp }] };
    });
    el.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (opts.eje === 'y') { var tmp = dx; dx = dy; dy = tmp; } // dx es siempre el eje que manda
      if (!g.decidido) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx)) { g = null; return; } // era scroll en el otro eje
        g.decidido = true;
        try { el.setPointerCapture(g.id); } catch (err) { /* puntero ya soltado */ }
      }
      g.dx = dx;
      g.rastro.push({ dx: dx, t: e.timeStamp });
      while (g.rastro.length > 2 && e.timeStamp - g.rastro[0].t > 100) g.rastro.shift();
      opts.mover(dx);
    });
    function fin(e) {
      if (!g || e.pointerId !== g.id) return;
      var x = g;
      g = null;
      if (!x.decidido) return;
      var a = x.rastro[0], b = x.rastro[x.rastro.length - 1];
      var v = b.t > a.t && e.timeStamp - b.t < 100 ? (b.dx - a.dx) / (b.t - a.t) : 0;
      opts.soltar(e.type === 'pointercancel' ? 0 : x.dx, e.type === 'pointercancel' ? 0 : v);
    }
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', fin);
  };
})();
