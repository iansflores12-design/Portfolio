(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var DESTACADOS = ['aceite', 'frenos', 'aire', 'completo', 'viaje'];

  function tablero() {
    return DESTACADOS.map(function (id) {
      var it = TP.item(id);
      return '<li><div><h3>' + L(it.n) + '</h3><p>' + L(it.d) + '</p></div>' +
        '<div class="precio">' + TP.dinero(it.precio[TP.tipo]) + '<small>' + TP.duracion(it.min) + '</small></div>' +
        '<a class="btn btn-s btn-chico" href="' + B + 'agendar/?s=' + id + '">' + L('Agendar', 'Book') + '<span class="vh">: ' + L(it.n) + '</span></a></li>';
    }).join('');
  }

  function orden() {
    var lineas = [
      [['Pastillas delanteras', 'Front pads'], ['Quedan 2 mm. Cambiar ahora.', '2 mm left. Replace now.'], 'mal', ['Urgente', 'Urgent']],
      [['Batería', 'Battery'], ['Pasa la prueba, pero tiene 3 años.', 'Passes the test, but it is 3 years old.'], 'ojo', ['Vigilar', 'Watch']],
      [['Llantas', 'Tires'], ['Desgaste parejo, presión ajustada.', 'Even wear, pressure set.'], 'bien', ['Bien', 'Good']],
      [['Refrigerante y mangueras', 'Coolant and hoses'], ['Sin fugas, nivel correcto.', 'No leaks, level correct.'], 'bien', ['Bien', 'Good']]
    ];
    return '<div class="orden" data-entra="der" aria-label="' + L('Ejemplo de orden de trabajo', 'Sample work order') + '">' +
      '<div class="orden-cab"><div><h3>' + L('Orden de trabajo', 'Work order') + '</h3><p>' + L('Ejemplo: SUV mediana, 64,210 millas', 'Sample: mid-size SUV, 64,210 miles') + '</p></div>' +
      '<span class="orden-num">TP-7K2M<br>' + L('Bahía 1', 'Bay 1') + '</span></div><ul class="orden-lineas">' +
      lineas.map(function (l) {
        return '<li><div><b>' + L(l[0]) + '</b><small>' + L(l[1]) + '</small></div><span class="estado e-' + l[2] + '">' + L(l[3]) + '</span></li>';
      }).join('') +
      '</ul><div class="orden-pie"><p>' + L('Frenos delanteros, piezas y mano de obra', 'Front brakes, parts and labor') + '</p><strong>$219</strong></div></div>';
  }

  TP.pagina({
    titulo: ['Mecánica y detailing en Phoenix', 'Auto repair and detailing in Phoenix'],
    render: function (main) {
      var primera = !main.getAttribute('data-pintado');
      main.setAttribute('data-pintado', '1');
      var filas = ['aire-acondicionado', 'frenos', 'detailing', 'ceramico'].map(function (s, i) { return TP.filaServicio(TP.servicio(s), i); }).join('');
      var trabajos = [0, 2, 6, 1].map(function (i) {
        var t = TP.trabajos[i];
        return '<figure><div class="marco">' + TP.foto(t.f, L(t.alt)) + '</div><figcaption><b>' + L(t.n) + '</b><span>' + L(t.v) + '</span></figcaption></figure>';
      }).join('');
      var faq = [TP.preguntas[0].q[0], TP.preguntas[1].q[0], TP.preguntas[1].q[2], TP.preguntas[0].q[1]];

      main.innerHTML =
        '<section class="hero oscuro">' + TP.foto('portada', L('Carro en un elevador dentro de un taller, con un mecánico trabajando debajo', 'A car on a lift inside a shop with a mechanic working underneath'), { eager: true }) +
        '<div class="ancho"><div class="hero-txt' + (primera ? ' entrada' : '') + '"><h1>' + L('Mecánica y detailing en Phoenix, explicado en tu idioma', 'Auto repair and detailing in Phoenix, in plain words') + '</h1>' +
        '<p>' + L('Ves el precio antes de venir, escoges día y hora, y no hacemos nada que no hayas aprobado.', 'See the price before you come, pick your day and time, and nothing gets done without your approval.') + '</p>' +
        '<div class="acciones"><a class="btn btn-p" href="' + B + 'agendar/">' + L('Agendar cita', 'Book a visit') + '</a>' +
        '<a class="btn btn-s" href="' + B + 'precios/">' + L('Ver precios', 'See prices') + '</a></div></div></div></section>' +

        '<div class="franja"><div class="ancho"><ul>' + [
          ['aceite', ['Cambio de aceite sintético', 'Synthetic oil change']],
          ['frenos', ['Frenos, por eje', 'Brakes, per axle']],
          ['aire', ['Aire acondicionado', 'A/C service']],
          ['lavado', ['Detailing', 'Detailing']]
        ].map(function (x) {
          var it = TP.item(x[0]);
          return '<li><a href="' + B + 'agendar/?s=' + x[0] + '"><span>' + L(x[1]) + '</span><b>' + L('desde ', 'from ') + TP.dinero(it.precio.sedan) + '</b></a></li>';
        }).join('') + '</ul></div></div>' +

        '<section class="sec"><div class="ancho"><div class="sec-cab"><div><h2>' + L('¿Qué manejas?', 'What do you drive?') + '</h2>' +
        '<p>' + L('El precio cambia con el tamaño del vehículo. Escoge el tuyo.', 'Price depends on vehicle size. Pick yours.') + '</p></div>' +
        '<a class="mas-enlace" href="' + B + 'precios/">' + L('Todos los precios', 'All prices') + ' ' + TP.icono('flecha') + '</a></div>' +
        '<div>' + TP.selectorTipo('tipo-inicio') + '<ul class="tablero" id="tablero" aria-live="polite">' + tablero() + '</ul>' +
        '<p class="tenue" style="margin-top:12px">' + L('Antes de impuestos. Si hace falta algo más, lo apruebas primero.', 'Before tax. If anything else is needed, you approve it first.') + '</p></div></div></section>' +

        '<section class="sec sec-papel"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Lo que hacemos aquí', 'What we do here') + '</h2>' +
        '<p>' + L('Dos bahías de mecánica y una de detailing bajo el mismo techo', 'Two mechanical bays and one detail bay under one roof') + '</p></div>' +
        '<a class="mas-enlace" href="' + B + 'servicios/">' + L('Los ocho servicios', 'All eight services') + ' ' + TP.icono('flecha') + '</a></div>' + filas + '</div></section>' +

        '<section class="sec oscuro"><div class="ancho orden-sec"><div data-entra="izq"><h2>' + L('Antes de tocar nada, te mandamos la orden', 'Before we touch anything, you get the work order') + '</h2>' +
        '<ol><li><div><h4>' + L('Revisamos y anotamos', 'We inspect and write it down') + '</h4><p>' + L('Con fotos de lo que encontramos, no solo palabras.', 'With photos of what we find, not just words.') + '</p></div></li>' +
        '<li><div><h4>' + L('Separamos lo urgente', 'We separate what is urgent') + '</h4><p>' + L('Bien, vigilar o urgente. Tú decides qué se hace hoy.', 'Good, watch or urgent. You decide what happens today.') + '</p></div></li>' +
        '<li><div><h4>' + L('Apruebas y seguimos', 'You approve, we continue') + '</h4><p>' + L('El total no cambia sin que lo sepas.', 'The total does not change behind your back.') + '</p></div></li></ol></div>' + orden() + '</div></section>' +

        '<section class="sec"><div class="ancho"><div class="sec-cab"><div><h2>' + L('Salidos del taller', 'Out of the shop') + '</h2></div>' +
        '<a class="mas-enlace" href="' + B + 'galeria/">' + L('Ver más trabajos', 'See more work') + ' ' + TP.icono('flecha') + '</a></div><div class="tira">' + trabajos + '</div></div></section>' +

        '<section class="sec sec-papel"><div class="ancho"><div class="fila inversa"><div class="fila-foto" data-entra="der">' +
        TP.foto('taller-bahias', L('Bahías del taller con un vehículo blanco en el elevador', 'Shop bays with a white vehicle on the lift')) + '</div>' +
        '<div class="fila-txt" data-entra="izq"><h2>' + L('Un taller de familia en el oeste de Phoenix', 'A family shop in west Phoenix') + '</h2>' +
        '<p>' + L('Don Rubén Arreola lleva la mecánica. Su hija Marisol abrió la bahía de detailing cuando se cansaron de entregar carros recién arreglados y llenos de polvo.', 'Rubén Arreola runs the mechanical side. His daughter Marisol opened the detail bay when they got tired of handing back freshly fixed cars still covered in dust.') + '</p>' +
        '<ul class="marcas"><li>' + L('Se habla español e inglés, del mostrador a la bahía', 'Spanish and English, from the counter to the bay') + '</li>' +
        '<li>' + L('Sala con aire, agua fría y wifi mientras esperas', 'Cool waiting room with cold water and wifi') + '</li>' +
        '<li>' + L('12 meses o 12,000 millas en mecánica', '12 months or 12,000 miles on mechanical work') + '</li></ul>' +
        '<div class="fila-pie"><a class="btn btn-s" href="' + B + 'contacto/">' + L('Cómo llegar', 'Getting here') + '</a></div></div></div></div></section>' +

        '<section class="sec"><div class="ancho dos-col"><div><h2>' + L('Antes de venir', 'Before you come') + '</h2>' +
        '<p style="margin-top:12px"><a class="mas-enlace" href="' + B + 'preguntas/">' + L('Todas las preguntas', 'All questions') + ' ' + TP.icono('flecha') + '</a></p></div>' +
        '<div>' + TP.faq(faq) + '</div></div></section>' +

        '<section class="sec sec-papel"><div class="ancho">' + TP.visita(L('Aquí estamos', 'Find us')) + '</div></section>' +
        TP.cierre();

      main.querySelectorAll('input[name="tipo-inicio"]').forEach(function (r) {
        r.addEventListener('change', function () {
          TP.setTipo(r.value);
          main.querySelector('#tablero').innerHTML = tablero();
        });
      });
    }
  });
})();
