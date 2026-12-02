/* Reservar mesa */
(function () {
  'use strict';
  var F = window.F504, s = F.i18n.s;
  var form = document.getElementById('reserva');
  var people = document.getElementById('personas');
  var days = document.getElementById('dias');
  var times = document.getElementById('horas');
  var dateInput = document.getElementById('fecha');
  var build = document.getElementById('armar');
  var result = document.getElementById('listo');
  var OPTS = { step: 30, after: 30, before: 60, lead: 45 };

  var state = { party: 2, date: '', time: null };

  function bookable(iso) { return F.time.slots(iso, OPTS).length > 0; }

  function nextDays(n) {
    var today = F.time.now().iso, out = [];
    for (var i = 0; i < n + 2 && out.length < n; i++) {
      var iso = F.fmt.addDays(today, i);
      if (bookable(iso)) out.push(iso);
    }
    return out;
  }

  function chip(name, value, checked, label) {
    return '<label class="chip"><input type="radio" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + '><span>' + label + '</span></label>';
  }

  function render() {
    var today = F.time.now().iso;
    var list = nextDays(6);
    if (!state.date || !bookable(state.date)) state.date = list[0];

    people.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) {
      return chip('party', n, state.party === n, n);
    }).join('');

    days.innerHTML = list.map(function (iso) {
      var label = iso === today ? s('Hoy', 'Today') : iso === F.fmt.addDays(today, 1) ? s('Mañana', 'Tomorrow') : F.fmt.dateLabel(iso);
      return chip('day', iso, state.date === iso, label);
    }).join('');

    dateInput.min = today;
    dateInput.max = F.fmt.addDays(today, 90);
    dateInput.value = state.date;
    renderTimes();
  }

  function renderTimes() {
    var slots = F.time.slots(state.date, OPTS);
    if (slots.indexOf(state.time) === -1) state.time = null;
    times.innerHTML = slots.map(function (m) { return chip('slot', m, state.time === m, F.fmt.clock(m)); }).join('');
  }

  form.addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'party') state.party = Number(el.value);
    if (el.name === 'slot') {
      state.time = Number(el.value);
      document.getElementById('e-hora').textContent = '';
    }
    if (el.name === 'day') {
      state.date = el.value;
      dateInput.value = el.value;
      document.getElementById('e-fecha').textContent = '';
      renderTimes();
    }
    if (el === dateInput && el.value) {
      var note = document.getElementById('e-fecha');
      if (el.value < dateInput.min || el.value > dateInput.max || !bookable(el.value)) {
        note.textContent = s('Escoja una fecha de aquí a tres meses', 'Pick a date within the next three months');
        return;
      }
      note.textContent = '';
      state.date = el.value;
      days.querySelectorAll('input').forEach(function (i) { i.checked = i.value === state.date; });
      renderTimes();
    }
  });

  var AREAS = { salon: ['Salón', 'Dining room'], patio: ['Patio techado', 'Covered patio'] };
  var OCCASIONS = { cumple: ['Cumpleaños', 'Birthday'], aniversario: ['Aniversario', 'Anniversary'], reunion: ['Reunión', 'Gathering'] };

  function message(r) {
    return [
      s('Hola, Fogón 504. Quiero reservar una mesa.', 'Hi, Fogón 504. I would like to reserve a table.'),
      '',
      s('Reserva ', 'Reservation ') + r.code,
      F.fmt.dateLabel(r.date, true) + ', ' + F.fmt.clock(r.time),
      r.party + ' ' + (r.party === 1 ? s('persona', 'person') : s('personas', 'people')) + ', ' + s(AREAS[r.area][0], AREAS[r.area][1]).toLowerCase(),
      r.occasion ? s('Ocasión: ', 'Occasion: ') + s(OCCASIONS[r.occasion][0], OCCASIONS[r.occasion][1]) : null,
      s('Nombre: ', 'Name: ') + r.name,
      s('Teléfono: ', 'Phone: ') + r.phone,
      r.note ? s('Notas: ', 'Notes: ') + r.note : null
    ].filter(function (x) { return x !== null; }).join('\n');
  }

  var current = null;
  function showDone() {
    F.forms.done(result, {
      code: current.code,
      title: s('Solo falta enviar su reserva', 'One step left: send your reservation'),
      lead: s('La mesa queda pendiente hasta que el restaurante la confirme por WhatsApp.', 'The table stays pending until the restaurant confirms it on WhatsApp.'),
      message: message(current),
      panel: '#reservas',
      again: s('Hacer otra reserva', 'Make another reservation'),
      onAgain: function () {
        current = null;
        result.hidden = true;
        build.hidden = false;
        window.scrollTo(0, 0);
      }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = F.forms.validate({
      fecha: function () { return state.date && bookable(state.date) ? '' : s('Escoja una fecha', 'Pick a date'); },
      hora: function () {
        return state.time !== null && F.time.slots(state.date, OPTS).indexOf(state.time) > -1 ? '' : s('Escoja una hora', 'Pick a time');
      },
      nombre: F.forms.check.name('nombre'),
      telefono: F.forms.check.phone('telefono')
    });
    if (!ok) return;
    current = F.store.add('reservations', {
      code: F.store.nextCode('R'),
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      date: state.date,
      time: state.time,
      party: state.party,
      area: form.elements.area.value,
      occasion: form.elements.occasion.value,
      note: form.elements.note.value.trim(),
      status: 'pendiente'
    });
    F.forms.keep(current.name, current.phone);
    form.elements.note.value = '';
    state.time = null;
    renderTimes();
    build.hidden = true;
    showDone();
    F.toast({ title: s('Reserva ', 'Reservation ') + current.code + s(' guardada', ' saved'), text: F.fmt.dateLabel(current.date) + ', ' + F.fmt.clock(current.time), action: { label: s('Ver panel', 'Open dashboard'), href: F.BASE + 'admin/#reservas' } });
  });

  render();
  F.forms.remember('nombre', 'telefono');
  F.i18n.onChange(function () {
    render();
    if (current) showDone();
  });
})();
