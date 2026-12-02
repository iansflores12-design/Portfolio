(function () {
  'use strict';
  var TP = window.TP, L = TP.L, B = TP.base;
  var enviado = false;

  function horas() {
    var dias = [['Lunes', 'Monday', 1], ['Martes', 'Tuesday', 2], ['Miércoles', 'Wednesday', 3], ['Jueves', 'Thursday', 4], ['Viernes', 'Friday', 5], ['Sábado', 'Saturday', 6], ['Domingo', 'Sunday', 0]];
    var hoy = new Date().getDay();
    return '<table class="tabla horario"><caption class="vh">' + L('Horario de la semana', 'Weekly hours') + '</caption><tbody>' + dias.map(function (d) {
      var h = TP.negocio.horario[d[2]];
      return '<tr' + (d[2] === hoy ? ' class="hoy"' : '') + '><th scope="row">' + L(d[0], d[1]) + (d[2] === hoy ? ' <span class="estado e-taller">' + L('Hoy', 'Today') + '</span>' : '') + '</th><td>' +
        (h ? TP.hora(h[0]) + ' – ' + TP.hora(h[1]) : L('Cerrado', 'Closed')) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  function formulario() {
    if (enviado) {
      return '<div class="vacio" role="status" tabindex="-1" id="gracias"><h3>' + L('Mensaje guardado', 'Message saved') + '</h3><p>' +
        L('Es una demo: no se envió a ningún lado. Lo puedes ver en el ', 'This is a demo: nothing was sent. You can see it in the ') +
        '<a href="' + B + 'admin/#mensajes">' + L('panel del dueño', 'owner panel') + '</a>.</p><p style="margin-top:16px"><button type="button" class="btn btn-s btn-chico" data-otro>' + L('Escribir otro', 'Write another') + '</button></p></div>';
    }
    return '<form id="form-msg" novalidate><div class="campos">' +
      '<div class="campo"><label for="c-nombre">' + L('Nombre', 'Name') + '</label><input id="c-nombre" name="nombre" autocomplete="off" maxlength="60" enterkeyhint="next" required></div>' +
      '<div class="campo"><label for="c-tel">' + L('Teléfono', 'Phone') + '</label><input id="c-tel" name="tel" type="tel" autocomplete="off" maxlength="20" enterkeyhint="next" required></div>' +
      '<div class="campo todo"><label for="c-texto">' + L('¿Qué le pasa al carro?', 'What is going on with the car?') + '</label><textarea id="c-texto" name="texto" maxlength="600" required></textarea></div></div>' +
      '<p class="error-form" role="alert"></p><p style="margin-top:16px"><button class="btn btn-p" type="submit">' + L('Guardar mensaje', 'Save message') + '</button></p>' +
      '<p class="nota-demo" style="margin-top:10px">' + L('Demo: usa datos inventados. Se guarda solo en este navegador.', 'Demo: use made-up details. Saved only in this browser.') + '</p></form>';
  }

  TP.pagina({
    titulo: ['Contacto', 'Contact'],
    render: function (main) {
      main.innerHTML = '<div class="ancho portadilla"><h1>' + L('Contacto y cómo llegar', 'Contact and directions') + '</h1>' +
        '<p>' + L('Llama, manda texto o pasa. Para que el carro entre a la hora, mejor agenda.', 'Call, text or drop by. To get the car in on time, book ahead.') + '</p></div>' +
        '<section class="sec sec-papel"><div class="ancho">' + TP.visita(L('Cómo encontrarnos', 'How to find us')) + '</div></section>' +
        '<section class="sec"><div class="ancho contacto-dos"><div><h2>' + L('Déjanos un recado', 'Leave a note') + '</h2><div id="caja-msg">' + formulario() + '</div></div>' +
        '<div><h2>' + L('Horario', 'Hours') + '</h2>' + horas() + '<div class="contacto-foto">' + TP.foto('taller-pared', L('Interior del taller con herramientas y llantas junto a la pared', 'Shop interior with tools and tires along the wall')) + '</div></div></div></section>' +
        TP.cierre();

      var caja = main.querySelector('#caja-msg');
      main.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target, mal = null;
        ['nombre', 'tel', 'texto'].forEach(function (n) {
          var c = f.elements[n];
          var ok = n === 'tel' ? c.value.replace(/\D/g, '').length >= 10 : c.value.trim().length > 1;
          c.setAttribute('aria-invalid', !ok);
          if (!ok && !mal) mal = c;
        });
        if (mal) {
          f.querySelector('.error-form').textContent = L('Revisa los campos marcados. El teléfono lleva 10 dígitos.', 'Check the highlighted fields. Phone needs 10 digits.');
          mal.focus();
          TP.toast({ tipo: 'ojo', titulo: L('Revisa el formulario', 'Check the form') });
          return;
        }
        var data = TP.agenda.leer();
        data.mensajes.unshift({ id: 'm' + Date.now(), nombre: f.elements.nombre.value.trim(), tel: f.elements.tel.value.trim(), texto: f.elements.texto.value.trim(), dia: TP.agenda.hoy(), leido: false });
        TP.agenda.guardar(data);
        enviado = true;
        caja.innerHTML = formulario();
        caja.querySelector('#gracias').focus();
        TP.toast({ titulo: L('Mensaje guardado', 'Message saved'), texto: L('Es una demo: no se envió', 'This is a demo: nothing was sent') });
      });
      main.addEventListener('click', function (e) {
        if (!e.target.closest('[data-otro]')) return;
        enviado = false;
        caja.innerHTML = formulario();
        caja.querySelector('input').focus();
      });
    }
  });
})();
