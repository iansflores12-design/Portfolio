// Buscador de código postal y mapa de zonas.
(function () {
  var DA = window.DA;

  document.querySelectorAll('[data-buscazip]').forEach(function (f) {
    var campo = f.querySelector('input');
    var salida = f.parentElement.querySelector('output');
    var zip = '';
    function pintar() {
      if (!zip) { salida.innerHTML = ''; return; }
      if (!/^\d{5}$/.test(zip)) {
        salida.textContent = DA.t(['Escribe los cinco números del código postal.', 'Enter the five digits of your ZIP code.']);
        return;
      }
      var id = DA.zonaDeZip(zip);
      var url = DA.base + 'estimado/?zip=' + zip;
      if (id) {
        salida.innerHTML = '<strong>' + DA.t(['Sí llegamos.', 'Yes, we reach you.']) + '</strong> ' + zip + ' ' + DA.t(['está en la zona de', 'is in the']) + ' ' + DA.zonas[id].n + DA.t(['.', ' area.']) +
          ' <a class="enlace" href="' + url + '">' + DA.t(['Pedir estimado', 'Get an estimate']) + '</a>';
        activar(id);
      } else {
        salida.innerHTML = DA.t(['No está en la lista, pero podemos revisarlo.', 'Not on the list, but we can check.']) +
          ' <a class="enlace" href="' + url + '">' + DA.t(['Enviar solicitud', 'Send a request']) + '</a>';
      }
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      zip = campo.value.trim();
      if (!zip) zip = ' ';
      pintar();
      if (!/^\d{5}$/.test(zip)) return DA.toast({ tipo: 'aviso', clave: 'zip', titulo: DA.t(['Faltan números', 'Missing digits']), texto: DA.t(['El código postal lleva cinco.', 'A ZIP code has five.']) });
      var id = DA.zonaDeZip(zip);
      var destino = DA.base + 'estimado/?zip=' + zip;
      DA.toast({
        tipo: id ? 'ok' : 'info', clave: 'zip',
        titulo: DA.t(id ? ['Sí llegamos a ' + zip, 'We reach ' + zip] : [zip + ' no está en la lista', zip + ' is not on the list']),
        texto: id ? DA.zonas[id].n : DA.t(['Igual podemos revisarlo.', 'We can still check.']),
        accion: { texto: DA.t(['Pedir estimado', 'Get an estimate']), hacer: function () { location.href = destino; } }
      });
    });
    document.addEventListener('da:idioma', pintar);
  });

  var det = document.querySelector('.zona-det');
  var actual = null;
  function activar(id) {
    if (!det || !DA.zonas[id]) return;
    actual = id;
    document.querySelectorAll('.mapa .zona').forEach(function (z) { z.classList.toggle('activa', z.dataset.zona === id); });
    var art = document.getElementById(id);
    det.innerHTML = '<h2>' + DA.esc(DA.zonas[id].n) + '</h2><p>' + art.querySelector('p').innerHTML + '</p><p class="small num">ZIP ' + DA.zonas[id].zips.join(', ') + '</p>' +
      '<a class="btn" href="' + DA.base + 'estimado/?zip=' + DA.zonas[id].zips[0] + '">' + DA.t(['Pedir estimado aquí', 'Get an estimate here']) + '</a>';
  }
  if (det) {
    document.querySelectorAll('.mapa .zona').forEach(function (z) {
      z.addEventListener('click', function (e) {
        e.preventDefault();
        activar(z.dataset.zona);
        if (matchMedia('(max-width: 900px)').matches) det.scrollIntoView({ block: 'nearest' });
      });
    });
    activar(DA.zonas[location.hash.slice(1)] ? location.hash.slice(1) : 'spring-branch');
    document.addEventListener('da:idioma', function () { activar(actual); });
  }
})();
