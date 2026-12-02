(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var busqueda = '';

  function plano(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function grupos() {
    var q = plano(busqueda.trim());
    var html = TP.preguntas.map(function (g) {
      var lista = g.q.filter(function (p) { return !q || plano(L(p[0]) + ' ' + L(p[1])).indexOf(q) >= 0; });
      if (!lista.length) return '';
      return '<section class="grupo" id="' + g.id + '"><h2>' + L(g.g) + '</h2>' + TP.faq(lista) + '</section>';
    }).join('');
    return html || '<p class="vacio">' + L('No encontramos esa pregunta. Mándanos un mensaje de texto al ', 'No matching question. Text us at ') + '<a href="' + TP.negocio.smsHref + '">' + TP.negocio.sms + '</a>.</p>';
  }

  TP.pagina({
    titulo: ['Preguntas', 'FAQ'],
    render: function (main) {
      main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Preguntas frecuentes', 'Frequently asked questions') + '</h1>' +
        '<p>' + L('Lo que casi siempre nos preguntan antes de la primera visita.', 'What people usually ask before a first visit.') + '</p></div>' +
        '<div class="ancho preg"><aside class="preg-lado"><div class="campo"><label for="busca">' + L('Buscar', 'Search') + '</label><input type="search" id="busca" autocomplete="off" enterkeyhint="search" maxlength="60" value="' + TP.esc(busqueda) + '"></div>' +
        '<nav aria-label="' + L('Temas', 'Topics') + '"><ul>' + TP.preguntas.map(function (g) { return '<li><a href="#' + g.id + '">' + L(g.g) + '</a></li>'; }).join('') + '</ul></nav></aside>' +
        '<div id="grupos" aria-live="polite">' + grupos() + '</div></div>' +
        TP.cierre(L('¿Quedó alguna duda?', 'Still not sure?'), L('Agenda un diagnóstico o mándanos fotos por mensaje.', 'Book a diagnosis or text us photos.'));
      main.querySelector('#busca').addEventListener('input', function (e) {
        busqueda = e.target.value;
        main.querySelector('#grupos').innerHTML = grupos();
      });
    }
  });
})();
