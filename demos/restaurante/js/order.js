/* Pedido para recoger: carrito, hora y mensaje de WhatsApp */
(function () {
  'use strict';
  var F = window.F504, t = F.i18n.t, s = F.i18n.s, esc = F.fmt.esc, money = F.fmt.money;
  var list = document.getElementById('productos');
  var jumps = document.getElementById('saltos');
  var summary = document.getElementById('resumen');
  var form = document.getElementById('datos');
  var bar = document.getElementById('barra');
  var daySel = document.getElementById('dia');
  var timeSel = document.getElementById('hora');
  var build = document.getElementById('armar');
  var result = document.getElementById('listo');
  var LIMIT = 40;

  var cart = F.store.read('cart', {});
  function clean() {
    Object.keys(cart).forEach(function (id) {
      if (!F.ITEMS[id] || F.shop.soldOut(id) || !(cart[id] > 0)) delete cart[id];
    });
    F.store.write('cart', cart);
  }
  function lines() {
    return Object.keys(cart).map(function (id) { return { id: id, qty: cart[id], price: F.shop.price(id) }; });
  }

  function control(id) {
    var it = F.ITEMS[id], qty = cart[id] || 0, name = esc(t(it.name));
    if (F.shop.soldOut(id)) return '<button type="button" class="btn btn-line btn-small add" disabled>' + s('Agotado', 'Sold out') + '</button>';
    if (!qty) return '<button type="button" class="btn btn-line btn-small add" data-plus="' + id + '">' + s('Agregar', 'Add') + '<span class="vh"> ' + name + '</span></button>';
    return '<div class="stepper" role="group" aria-label="' + name + '">' +
      '<button type="button" data-minus="' + id + '" aria-label="' + s('Quitar uno', 'Remove one') + '">−</button>' +
      '<output>' + qty + '</output>' +
      '<button type="button" data-plus="' + id + '" aria-label="' + s('Agregar uno', 'Add one') + '"' + (qty >= LIMIT ? ' disabled' : '') + '>+</button></div>';
  }

  function renderList() {
    jumps.innerHTML = F.MENU.map(function (sec) { return '<li><a href="#' + sec.id + '">' + t(sec.name) + '</a></li>'; }).join('');
    list.innerHTML = F.MENU.map(function (sec) {
      return '<section class="order-group" id="' + sec.id + '"><h2>' + t(sec.name) + '</h2><ul>' +
        sec.items.map(function (it) {
          return '<li class="order-line' + (F.shop.soldOut(it.id) ? ' is-out' : '') + '">' +
            '<div><h3>' + t(it.name) + '</h3><p>' + t(it.desc) + (it.days ? ' <span class="tag">' + it.days.map(F.fmt.dayName).join(', ') + '</span>' : '') + '</p>' +
            '<span class="price">' + money(F.shop.price(it.id)) + '</span></div>' +
            '<div data-control="' + it.id + '">' + control(it.id) + '</div></li>';
        }).join('') + '</ul></section>';
    }).join('');
  }

  function renderSummary() {
    var all = lines(), totals = F.shop.orderTotals(all);
    var count = all.reduce(function (a, l) { return a + l.qty; }, 0);
    if (!all.length) {
      summary.innerHTML = '<p class="empty">' + s('Todavía no hay nada. Agregue un plato de la lista.', 'Nothing here yet. Add a dish from the list.') +
        '</p><span class="error" id="e-resumen"></span>';
    } else {
      summary.innerHTML = '<ul class="ticket-lines">' + all.map(function (l) {
        var name = esc(F.shop.fullName(l.id));
        return '<li><span class="qty">' + l.qty + '×</span><span>' + name +
          '<button type="button" data-remove="' + l.id + '">' + s('Quitar', 'Remove') + '<span class="vh"> ' + name + '</span></button></span>' +
          '<span class="price">' + money(l.qty * l.price) + '</span></li>';
      }).join('') + '</ul><span class="error" id="e-resumen"></span>' +
        '<div class="totals"><div><span>Subtotal</span><span>' + money(totals.sub) + '</span></div>' +
        '<div><span>' + s('Impuesto estimado (8.25 %)', 'Estimated tax (8.25%)') + '</span><span>' + money(totals.tax) + '</span></div>' +
        '<div><span>Total</span><span>' + money(totals.total) + '</span></div></div>';
    }
    bar.classList.toggle('is-on', count > 0 && !barHidden);
    bar.innerHTML = '<span>' + s('Ver pedido', 'View order') + ' (' + count + ')</span><span class="price">' + money(totals.total) + '</span>';
  }

  /* Días y horas según el horario de Dallas */
  function timeOptions() {
    var today = F.time.now().iso, keepDay = daySel.value, keepTime = timeSel.value;
    var opts = [];
    for (var i = 0; i < 4 && opts.length < 3; i++) {
      var iso = F.fmt.addDays(today, i);
      if (F.time.slots(iso, { step: 15, after: 30, before: 30, lead: 25 }).length) opts.push(iso);
    }
    daySel.innerHTML = opts.map(function (iso) {
      var label = iso === today ? s('Hoy', 'Today') : iso === F.fmt.addDays(today, 1) ? s('Mañana', 'Tomorrow') : F.fmt.dateLabel(iso);
      return '<option value="' + iso + '">' + label + '</option>';
    }).join('');
    if (opts.indexOf(keepDay) > -1) daySel.value = keepDay;
    var slots = F.time.slots(daySel.value, { step: 15, after: 30, before: 30, lead: 25 });
    timeSel.innerHTML = slots.map(function (m) { return '<option value="' + m + '">' + F.fmt.clock(m) + '</option>'; }).join('');
    if (keepTime && slots.indexOf(Number(keepTime)) > -1) timeSel.value = keepTime;
  }

  function change(id, delta) {
    var next = Math.max(0, Math.min(LIMIT, (cart[id] || 0) + delta));
    if (next) cart[id] = next; else delete cart[id];
    F.store.write('cart', cart);
    var holder = list.querySelector('[data-control="' + id + '"]');
    if (holder) holder.innerHTML = control(id);
    renderSummary();
    F.refreshHeader();
    document.getElementById('anuncio').textContent = F.shop.fullName(id) + ': ' + next;
    return holder;
  }

  list.addEventListener('click', function (e) {
    var plus = e.target.closest('[data-plus]'), minus = e.target.closest('[data-minus]');
    var button = plus || minus;
    if (!button) return;
    var id = button.getAttribute(plus ? 'data-plus' : 'data-minus');
    var holder = change(id, plus ? 1 : -1);
    var again = holder.querySelector(plus ? '[data-plus]' : '[data-minus]') || holder.querySelector('button');
    if (again) again.focus({ preventScroll: true });
  });
  summary.addEventListener('click', function (e) {
    var button = e.target.closest('[data-remove]');
    if (!button) return;
    var id = button.getAttribute('data-remove'), had = cart[id];
    change(id, -LIMIT);
    F.toast({
      id: 'remove',
      type: 'info',
      title: s('Quitado del pedido', 'Removed from your order'),
      text: had + '× ' + F.shop.fullName(id),
      action: { label: s('Deshacer', 'Undo'), run: function () { change(id, had); } }
    });
  });
  daySel.addEventListener('change', timeOptions);

  function message(order) {
    var totals = F.shop.orderTotals(order.items);
    var rows = order.items.map(function (l) {
      return l.qty + '× ' + F.shop.fullName(l.id) + '  ' + money(l.qty * l.price);
    });
    return [
      s('Hola, Fogón 504. Quiero un pedido para recoger.', 'Hi, Fogón 504. I would like a pickup order.'),
      '',
      s('Pedido ', 'Order ') + order.code,
      rows.join('\n'),
      '',
      'Subtotal: ' + money(totals.sub),
      s('Impuesto: ', 'Tax: ') + money(totals.tax),
      'Total: ' + money(totals.total),
      '',
      s('Recojo: ', 'Pickup: ') + F.fmt.dateLabel(order.date, true) + ', ' + F.fmt.clock(order.time),
      s('Nombre: ', 'Name: ') + order.name,
      s('Teléfono: ', 'Phone: ') + order.phone,
      order.note ? s('Notas: ', 'Notes: ') + order.note : null
    ].filter(function (r) { return r !== null; }).join('\n');
  }

  var current = null;
  function showDone() {
    F.forms.done(result, {
      code: current.code,
      title: s('Su pedido está listo para enviar', 'Your order is ready to send'),
      lead: s('Revise el mensaje y mándelo. El restaurante le confirma la hora por el mismo chat.', 'Check the message and send it. The restaurant confirms the time in the same chat.'),
      message: message(current),
      panel: '#pedidos',
      again: s('Hacer otro pedido', 'Start another order'),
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
    var empty = !lines().length;
    if (empty) F.toast({ id: 'order-error', type: 'error', title: s('Su pedido está vacío', 'Your order is empty'), text: s('Agregue al menos un plato.', 'Add at least one dish.') });
    var note = document.getElementById('e-resumen');
    note.textContent = empty ? s('Agregue al menos un plato', 'Add at least one dish') : '';
    timeOptions();
    var ok = F.forms.validate({
      hora: function () { return timeSel.value ? '' : s('No quedan horas disponibles', 'No times left'); },
      nombre: F.forms.check.name('nombre'),
      telefono: F.forms.check.phone('telefono')
    });
    if (empty) { note.scrollIntoView({ block: 'center' }); return; }
    if (!ok) return;

    /* Un plato por día solo se puede recoger ese día */
    var wrongDay = lines().filter(function (l) {
      var days = F.ITEMS[l.id].days;
      return days && days.indexOf(F.fmt.weekday(daySel.value)) === -1;
    });
    if (wrongDay.length) {
      var it = F.ITEMS[wrongDay[0].id];
      note.textContent = t(it.name) + s(' solo sale: ', ' is only served: ') + it.days.map(F.fmt.dayName).join(', ');
      note.scrollIntoView({ block: 'center' });
      F.toast({ id: 'order-error', type: 'error', title: s('Ese plato es de otro día', 'That dish is for another day'), text: note.textContent });
      return;
    }

    current = F.store.add('orders', {
      code: F.store.nextCode('P'),
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      note: form.elements.note.value.trim(),
      date: daySel.value,
      time: Number(timeSel.value),
      items: lines(),
      status: 'nuevo',
      at: Date.now()
    });
    F.forms.keep(current.name, current.phone);
    cart = {};
    F.store.write('cart', cart);
    form.elements.note.value = '';
    renderAll();
    F.refreshHeader();
    build.hidden = true;
    showDone();
    F.toast({ title: s('Pedido ', 'Order ') + current.code + s(' guardado', ' saved'), text: s('Ya aparece en el panel del dueño.', 'It now shows in the owner dashboard.'), action: { label: s('Ver panel', 'Open dashboard'), href: F.BASE + 'admin/#pedidos' } });
  });

  /* La barra flotante se esconde cuando el resumen ya está en pantalla */
  var barHidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      barHidden = entries[0].isIntersecting;
      renderSummary();
    }, { threshold: 0.05 }).observe(document.getElementById('pedido'));
  }

  function renderAll() {
    renderList();
    renderSummary();
    timeOptions();
  }

  clean();
  renderAll();
  F.forms.remember('nombre', 'telefono');
  F.i18n.onChange(function () {
    renderAll();
    if (current) showDone();
  });
  window.addEventListener('storage', function () {
    cart = F.store.read('cart', {});
    clean();
    renderAll();
  });
})();
