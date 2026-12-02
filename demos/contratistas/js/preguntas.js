// Búsqueda dentro de las preguntas frecuentes (en el idioma visible).
(function () {
  var DA = window.DA;
  var campo = document.getElementById('buscar');
  var conteo = document.getElementById('conteo');
  var sin = document.getElementById('sin');
  var limpio = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

  function filtrar() {
    var q = limpio(campo.value.trim());
    var total = 0;
    document.querySelectorAll('[data-grupo]').forEach(function (g) {
      var n = 0;
      g.querySelectorAll('details').forEach(function (d) {
        var ver = !q || limpio(d.textContent).indexOf(q) > -1;
        d.hidden = !ver;
        d.open = !!q && ver;
        if (ver) n++;
      });
      g.hidden = !n;
      total += n;
    });
    sin.hidden = total > 0;
    conteo.textContent = q ? total + ' ' + DA.t([total === 1 ? 'respuesta' : 'respuestas', total === 1 ? 'answer' : 'answers']) : '';
  }
  // Abrir respuestas mientras se escribe no se anima: viene del teclado.
  campo.addEventListener('input', function () { document.body.classList.add('sin-mov'); filtrar(); });
  document.addEventListener('click', function (e) { if (e.detail && e.target.closest('summary')) document.body.classList.remove('sin-mov'); });
  document.addEventListener('keydown', function (e) { if (e.target.closest && e.target.closest('summary')) document.body.classList.add('sin-mov'); });
  document.addEventListener('da:idioma', filtrar);
})();
