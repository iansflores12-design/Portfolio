/* Catering: paquetes, bandejas, estimado y solicitud */
(function () {
  'use strict';
  var F = window.F504, t = F.i18n.t, s = F.i18n.s, money = F.fmt.money;
  var form = document.getElementById('evento');
  var build = document.getElementById('armar');
  var result = document.getElementById('listo');
  var DELIVERY = 45, ROOM = 150;
  var chosen = 'fogon';

  function byId(id) { return F.PACKAGES.filter(function (p) { return p.id === id; })[0]; }

  function render() {
    document.getElementById('paquetes').innerHTML = F.PACKAGES.map(function (p) {
      return '<article class="pack"><figure>' + F.shop.img(p.photo) + '</figure><div class="pack-body">' +
        '<h3>' + t(p.name) + '</h3>' +
        '<p class="pack-price">$' + p.price + ' <small>' + s('por persona, desde ' + p.min, 'per person, ' + p.min + ' minimum') + '</small></p>' +
        '<p>' + t(p.desc) + '</p><ul>' + (F.i18n.lang === 'en' ? p.list.en : p.list.es).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '<a class="btn btn-line" href="#cotizar" data-pick="' + p.id + '">' + s('Cotizar este', 'Quote this one') + '<span class="vh">: ' + t(p.name) + '</span></a></div></article>';
    }).join('');

    document.getElementById('bandejas').innerHTML = F.TRAYS.map(function (x) {
      return '<tr><th scope="row">' + t(x.name) + '<small>' + t(x.serves) + '</small></th><td>' + t(x.serves) + '</td><td>' + money(x.price) + '</td></tr>';
    }).join('');

    document.getElementById('elegir').innerHTML = F.PACKAGES.map(function (p) {
      return '<label class="chip"><input type="radio" name="pack" value="' + p.id + '"' + (p.id === chosen ? ' checked' : '') + '><span>' + t(p.name) + ', $' + p.price + '</span></label>';
    }).join('');

    estimate();
  }

  function guests() { return Math.round(Number(form.elements.guests.value)) || 0; }
  function amount() {
    var p = byId(chosen), n = guests(), place = form.elements.place.value;
    var food = p.price * n, extra = 0, parts = [n + ' × $' + p.price];
    if (place === 'domicilio') { extra = DELIVERY; parts.push(s('entrega $', 'delivery $') + DELIVERY); }
    if (place === 'local' && n < 25) { extra = ROOM; parts.push(s('salón $', 'room $') + ROOM); }
    return { total: food + extra, detail: parts.join(' + ') };
  }

  function problems() {
    var p = byId(chosen), n = guests();
    if (n < p.min) return s('Este paquete empieza en ', 'This package starts at ') + p.min + s(' personas', ' guests');
    if (n > 150) return s('Para más de 150, llámenos', 'For more than 150, call us');
    if (form.elements.place.value === 'local' && n > 80) return s('En el local caben hasta 80', 'The restaurant holds up to 80');
    return '';
  }

  function estimate() {
    var bad = problems(), a = amount();
    document.getElementById('total').textContent = bad ? '—' : money(a.total);
    document.getElementById('detalle').textContent = bad || a.detail;
  }

  form.addEventListener('input', function (e) {
    if (e.target.name === 'pack') chosen = e.target.value;
    if (e.target.name === 'guests') {
      document.getElementById('e-invitados').textContent = '';
      e.target.removeAttribute('aria-invalid');
    }
    estimate();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'pack') chosen = e.target.value;
    estimate();
  });

  document.getElementById('paquetes').addEventListener('click', function (e) {
    var link = e.target.closest('[data-pick]');
    if (!link) return;
    chosen = link.getAttribute('data-pick');
    F.toast({ id: 'pack', type: 'info', title: s('Paquete elegido', 'Package selected'), text: t(byId(chosen).name) });
    var radio = form.querySelector('input[name="pack"][value="' + chosen + '"]');
    if (radio) radio.checked = true;
    estimate();
  });

  var PLACES = { local: ['En el patio', 'On the patio'], recoger: ['Para recoger', 'Pickup'], domicilio: ['Entrega al evento', 'Delivery to the event'] };

  function message(r) {
    return [
      s('Hola, Fogón 504. Quiero cotizar un evento.', 'Hi, Fogón 504. I would like a quote for an event.'),
      '',
      s('Solicitud ', 'Request ') + r.code,
      s('Fecha: ', 'Date: ') + F.fmt.dateLabel(r.date, true),
      s('Invitados: ', 'Guests: ') + r.guests,
      s('Paquete: ', 'Package: ') + t(byId(r.pack).name),
      s('Dónde: ', 'Where: ') + s(PLACES[r.place][0], PLACES[r.place][1]),
      s('Estimado sin impuesto: ', 'Estimate before tax: ') + money(r.estimate),
      s('Nombre: ', 'Name: ') + r.name,
      s('Teléfono: ', 'Phone: ') + r.phone,
      r.note ? s('Detalles: ', 'Details: ') + r.note : null
    ].filter(function (x) { return x !== null; }).join('\n');
  }

  var current = null;
  function showDone() {
    F.forms.done(result, {
      code: current.code,
      title: s('Su solicitud está lista para enviar', 'Your request is ready to send'),
      lead: s('El estimado no es el precio final. El restaurante confirma la fecha y el total.', 'The estimate is not the final price. The restaurant confirms the date and total.'),
      message: message(current),
      panel: '#eventos',
      again: s('Volver a los paquetes', 'Back to packages'),
      onAgain: function () {
        current = null;
        result.hidden = true;
        build.hidden = false;
        window.scrollTo(0, 0);
      }
    });
  }

  var date = document.getElementById('fecha');
  function limits() {
    var today = F.time.now().iso;
    date.min = F.fmt.addDays(today, 3);
    date.max = F.fmt.addDays(today, 365);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = F.forms.validate({
      fecha: function () {
        return date.value && date.value >= date.min && date.value <= date.max ? '' : s('Escoja una fecha con al menos tres días de anticipación', 'Pick a date at least three days ahead');
      },
      invitados: problems,
      nombre: F.forms.check.name('nombre'),
      telefono: F.forms.check.phone('telefono')
    });
    if (!ok) return;
    current = F.store.add('events', {
      code: F.store.nextCode('E'),
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      date: date.value,
      guests: guests(),
      pack: chosen,
      place: form.elements.place.value,
      estimate: amount().total,
      note: form.elements.note.value.trim(),
      status: 'nuevo'
    });
    F.forms.keep(current.name, current.phone);
    form.elements.note.value = '';
    build.hidden = true;
    showDone();
    F.toast({ title: s('Solicitud ', 'Request ') + current.code + s(' guardada', ' saved'), text: s('Ya aparece en el panel del dueño.', 'It now shows in the owner dashboard.'), action: { label: s('Ver panel', 'Open dashboard'), href: F.BASE + 'admin/#eventos' } });
  });

  limits();
  render();
  F.forms.remember('nombre', 'telefono');
  F.i18n.onChange(function () {
    render();
    if (current) showDone();
  });
})();
