(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var FILTROS = [['todo', ['Todo', 'All']], ['mecanica', ['Mecánica', 'Mechanical']], ['pintura', ['Pintura y exterior', 'Paint and exterior']], ['interior', ['Interior', 'Interior']]];
  var filtro = 'todo';
  var actual = 0;

  function visibles() {
    return TP.trabajos.filter(function (t) { return filtro === 'todo' || t.c === filtro; });
  }

  function rejilla() {
    return visibles().map(function (t, i) {
      return '<li' + (t.vertical ? ' class="alto"' : '') + '><button type="button" data-ver="' + i + '">' +
        '<span class="marco">' + TP.foto(t.f, L(t.alt)) + '</span><b>' + L(t.n) + '</b><span class="tenue">' + L(t.v) + ' · ' + L(t.h) + '</span></button></li>';
    }).join('');
  }

  function ficha() {
    var lista = visibles(), t = lista[actual];
    return '<div class="visor-foto">' + TP.foto(t.f, L(t.alt)) + '</div><div class="visor-txt"><h2 id="visor-titulo">' + L(t.n) + '</h2>' +
      '<p class="tenue">' + L(t.v) + '</p><p>' + L(t.d) + '</p><p class="tenue">' + L('Tiempo en la bahía: ', 'Bay time: ') + L(t.h) + '</p>' +
      '<div class="visor-nav"><button type="button" class="btn btn-s btn-chico" data-paso="-1">' + TP.icono('izq') + '<span class="vh">' + L('Anterior', 'Previous') + '</span></button>' +
      '<span class="num tenue">' + (actual + 1) + ' / ' + lista.length + '</span>' +
      '<button type="button" class="btn btn-s btn-chico" data-paso="1">' + TP.icono('der') + '<span class="vh">' + L('Siguiente', 'Next') + '</span></button></div>' +
      '<a class="btn btn-p" href="' + B + 'agendar/">' + L('Agendar algo así', 'Book something like this') + '</a></div>' +
      '<button type="button" class="visor-cerrar" data-cerrar>' + TP.icono('x') + '<span class="vh">' + L('Cerrar', 'Close') + '</span></button>';
  }

  TP.pagina({
    titulo: ['Trabajos', 'Our work'],
    render: function (main) {
      main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Trabajos', 'Our work') + '</h1>' +
        '<p>' + L('Qué llegó, qué se hizo y cuánto tiempo estuvo en la bahía.', 'What came in, what we did and how long it sat in the bay.') + '</p></div>' +
        '<div class="ancho"><div class="filtros" role="group" aria-label="' + L('Filtrar trabajos', 'Filter jobs') + '">' +
        FILTROS.map(function (f) { return '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (f[0] === filtro) + '">' + L(f[1]) + '</button>'; }).join('') +
        '</div><ul class="galeria" id="galeria">' + rejilla() + '</ul>' +
        '<p class="tenue" style="margin:24px 0 64px">' + L('Trabajos inventados para la demo, ilustrados con fotos de archivo.', 'Invented jobs for this demo, illustrated with stock photos.') + '</p></div>' +
        '<dialog class="visor" aria-labelledby="visor-titulo"></dialog>' + TP.cierre();

      var visor = main.querySelector('.visor');
      function mostrar() { visor.innerHTML = ficha(); conGesto(); }
      function conGesto() {
        var caja = visor.querySelector('.visor-foto'), img = caja.querySelector('img');
        img.draggable = false;
        TP.arrastrar(caja, {
          mover: function (dx) { img.style.transition = 'none'; img.style.transform = 'translateX(' + dx + 'px)'; },
          soltar: function (dx, v) {
            // basta un movimiento rápido; si no, hace falta recorrer un buen tramo
            if (Math.abs(dx) > caja.offsetWidth * 0.25 || (Math.abs(v) > 0.11 && Math.abs(dx) > 10)) {
              visor.removeAttribute('data-instante');
              var total = visibles().length;
              actual = (actual + (dx < 0 ? 1 : -1) + total) % total;
              mostrar();
            } else {
              img.style.transition = 'transform .3s cubic-bezier(.32, .72, 0, 1)';
              img.style.transform = '';
            }
          }
        });
      }
      function paso(n) {
        var total = visibles().length;
        actual = (actual + n + total) % total;
        mostrar();
        visor.querySelector('[data-paso="' + (n > 0 ? 1 : -1) + '"]').focus();
      }

      main.addEventListener('click', function (e) {
        var f = e.target.closest('[data-filtro]');
        if (f) {
          filtro = f.getAttribute('data-filtro');
          main.querySelectorAll('[data-filtro]').forEach(function (b) { b.setAttribute('aria-pressed', b === f); });
          main.querySelector('#galeria').innerHTML = rejilla();
          return;
        }
        var v = e.target.closest('[data-ver]');
        if (v) { actual = +v.getAttribute('data-ver'); if (e.detail === 0) visor.setAttribute('data-instante', ''); else visor.removeAttribute('data-instante'); mostrar(); visor.showModal(); return; }
        var p = e.target.closest('[data-paso]');
        if (p) { if (e.detail === 0) visor.setAttribute('data-instante', ''); else visor.removeAttribute('data-instante'); paso(+p.getAttribute('data-paso')); return; }
        if (e.target.closest('[data-cerrar]') || e.target === visor) visor.close();
      });
      visor.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Escape') visor.setAttribute('data-instante', '');
        if (e.key === 'ArrowRight') paso(1);
        if (e.key === 'ArrowLeft') paso(-1);
      });
    }
  });
})();
