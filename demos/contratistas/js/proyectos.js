// Filtro de proyectos por tipo.
(function () {
  var botones = document.querySelectorAll('[data-filtro]');
  var obras = document.querySelectorAll('.obra');
  var vacio = document.querySelector('.vacio-msg');
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      var tipo = b.dataset.filtro;
      var n = 0;
      botones.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      obras.forEach(function (o) {
        var ver = tipo === 'todos' || o.dataset.tipo === tipo;
        o.hidden = !ver;
        if (ver) n++;
      });
      vacio.hidden = n > 0;
    });
  });
})();
