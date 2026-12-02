/* Panel del dueño: pedidos, reservas, eventos y precios. Todo vive en localStorage. */
(function () {
  'use strict';
  var F = window.F504, t = F.i18n.t, s = F.i18n.s, esc = F.fmt.esc, money = F.fmt.money, clock = F.fmt.clock;
  var head = document.getElementById('cabeza');
  var nav = document.getElementById('menu');
  var view = document.getElementById('vista');

  var TABS = [
    ['pedidos', 'Pedidos', 'Orders'],
    ['reservas', 'Reservas', 'Reservations'],
    ['eventos', 'Eventos', 'Events'],
    ['carta', 'Carta y precios', 'Menu and prices']
  ];
  var filters = { pedidos: 'activos', reservas: 'hoy', eventos: 'abiertos', carta: '' };

  var MARK = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="9" width="40" height="5" rx="2.500" fill="currentColor"/><path fill="currentColor" fill-rule="evenodd" d="M8 18h32v25H8V18Zm7 25h18V32a9 9 0 0 0-18 0v11Z"/><path fill="#dabd70" d="M24.6 27c.3 3.600 5.400 5.600 5.400 10.200a6 6 0 0 1-12 0c0-2.200 1-3.900 2.400-5 0 1.700.8 2.7 2 3.100-.9-3 .2-6 2.2-8.300Z"/></svg>';

  function tab() {
    var h = location.hash.slice(1);
    return TABS.some(function (x) { return x[0] === h; }) ? h : 'pedidos';
  }
  function say(title, text, undo, type) {
    F.toast({ id: 'admin', type: type || 'ok', title: title, text: text, action: undo ? { label: s('Deshacer', 'Undo'), run: undo } : null });
  }
  function today() { return F.time.now().iso; }
  function dayText(iso) {
    if (iso === today()) return s('Hoy', 'Today');
    if (iso === F.fmt.addDays(today(), 1)) return s('Mañana', 'Tomorrow');
    return F.fmt.dateLabel(iso);
  }
  function by(a, b) { return a.date === b.date ? (a.time || 0) - (b.time || 0) : a.date < b.date ? -1 : 1; }

  function chrome() {
    var counts = {
      pedidos: F.store.list('orders').filter(function (o) { return o.status === 'nuevo'; }).length,
      reservas: F.store.list('reservations').filter(function (r) { return r.status === 'pendiente'; }).length,
      eventos: F.store.list('events').filter(function (e) { return e.status === 'nuevo'; }).length,
      carta: 0
    };
    head.innerHTML = '<div class="notice">' + s('Demo ficticia de Tree, no es un negocio real', 'Fictional demo by Tree, not a real business') +
      ' <a href="/agencia/">' + s('Volver a Tree', 'Back to Tree') + '</a></div>' +
      '<div class="top"><a class="brand" href="' + F.BASE + '">' + MARK + '<span>Fogón 504</span></a><span class="where">' + s('Panel', 'Dashboard') + '</span>' +
      '<div class="top-end">' +
      '<button type="button" class="top-btn" data-lang aria-label="' + s('Cambiar a inglés', 'Switch to Spanish') + '">' + (F.i18n.lang === 'es' ? 'EN' : 'ES') + '</button>' +
      '<button type="button" class="top-btn" data-reset>' + s('Restablecer demo', 'Reset demo') + '</button>' +
      '<a class="top-btn solid" href="' + F.BASE + '">' + s('Ver el sitio', 'View site') + '</a></div></div>';
    nav.innerHTML = TABS.map(function (x) {
      return '<a href="#' + x[0] + '"' + (tab() === x[0] ? ' aria-current="page"' : '') + '>' + s(x[1], x[2]) +
        (counts[x[0]] ? '<span class="count">' + counts[x[0]] + '<span class="vh"> ' + s('sin atender', 'waiting') + '</span></span>' : '') + '</a>';
    }).join('');
  }

  function stats(list) {
    return '<dl class="stats">' + list.map(function (x) {
      return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>';
    }).join('') + '</dl>';
  }
  function filterBar(name, options) {
    return '<div class="filters" role="group" aria-label="' + s('Filtro', 'Filter') + '">' + options.map(function (o) {
      return '<button type="button" data-filter="' + name + ':' + o[0] + '" aria-pressed="' + (filters[name] === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function title(h, p) { return '<div class="title"><h1>' + h + '</h1><p>' + p + '</p></div>'; }
  function empty(text, href, label) { return '<div class="empty"><p>' + text + '</p>' + (href ? '<a class="act" href="' + href + '">' + label + '</a>' : '') + '</div>'; }
  function state(kind, key, label) { return '<span class="state s-' + key + '">' + label + '</span>'; }
  function act(kind, code, status, label, main) {
    return '<button type="button" class="act' + (main ? ' main' : '') + '" data-set="' + kind + '|' + code + '|' + status + '">' + label + '<span class="vh"> ' + code + '</span></button>';
  }
  function sample(r) { return r.sample ? '<span class="sample">' + s('ejemplo', 'sample') + '</span>' : ''; }
  function tel(p) { return '<a href="tel:' + esc(String(p).replace(/[^\d+]/g, '')) + '">' + esc(p) + '</a>'; }

  /* ---------- pedidos ---------- */
  var ORDER = {
    nuevo: ['Nuevo', 'New', 'cocina', 'Mandar a cocina', 'Send to kitchen'],
    cocina: ['En cocina', 'In kitchen', 'listo', 'Marcar listo', 'Mark ready'],
    listo: ['Listo', 'Ready', 'entregado', 'Entregado y cobrado', 'Picked up and paid'],
    entregado: ['Entregado', 'Picked up'],
    cancelado: ['Cancelado', 'Cancelled']
  };
  function orderCard(o) {
    var st = ORDER[o.status], totals = F.shop.orderTotals(o.items);
    var rows = o.items.map(function (l) {
      return '<li><b>' + Number(l.qty) + '×</b> ' + esc(F.shop.fullName(l.id)) + '</li>';
    }).join('');
    return '<article class="card"><header><div><h2>' + esc(o.name) + '</h2><p>' + esc(o.code) + ' · ' + tel(o.phone) + sample(o) + '</p></div>' +
      state('order', o.status, s(st[0], st[1])) + '</header>' +
      '<p class="when">' + s('Recoge ', 'Pickup ') + dayText(o.date).toLowerCase() + ', ' + clock(o.time) + '</p>' +
      '<ul class="items">' + rows + '</ul>' + (o.note ? '<p class="note">' + esc(o.note) + '</p>' : '') +
      '<footer><strong>' + money(totals.total) + '</strong><div class="acts">' +
      (o.status === 'nuevo' || o.status === 'cocina' ? act('orders', o.code, 'cancelado', s('Cancelar', 'Cancel')) : '') +
      (st[2] ? act('orders', o.code, st[2], s(st[3], st[4]), true) : '') + '</div></footer></article>';
  }
  function viewOrders() {
    var all = F.store.list('orders'), day = all.filter(function (o) { return o.date === today() && o.status !== 'cancelado'; });
    var sales = day.reduce(function (a, o) { return a + F.shop.orderTotals(o.items).total; }, 0);
    var active = function (o) { return ['nuevo', 'cocina', 'listo'].indexOf(o.status) > -1; };
    var shown = all.filter(filters.pedidos === 'activos' ? active : function (o) { return !active(o); }).sort(by);
    var n = function (k) { return all.filter(function (o) { return o.status === k; }).length; };
    return title(s('Pedidos para recoger', 'Pickup orders'), s('Los que se arman en el sitio caen aquí, ordenados por hora de recoger.', 'Orders built on the site land here, sorted by pickup time.')) +
      stats([[s('Nuevos', 'New'), n('nuevo')], [s('En cocina', 'In kitchen'), n('cocina')], [s('Listos', 'Ready'), n('listo')], [s('Total de hoy', 'Today total'), money(sales)]]) +
      filterBar('pedidos', [['activos', s('En curso', 'Open')], ['cerrados', s('Cerrados', 'Closed')]]) +
      (shown.length ? '<div class="cards">' + shown.map(orderCard).join('') + '</div>'
        : empty(s('No hay pedidos en esta lista.', 'No orders in this list.'), F.BASE + 'pedido/', s('Hacer un pedido de prueba', 'Place a test order')));
  }

  /* ---------- reservas ---------- */
  var RES = {
    pendiente: ['Por confirmar', 'To confirm'], confirmada: ['Confirmada', 'Confirmed'],
    sentada: ['En la mesa', 'Seated'], cancelada: ['Cancelada', 'Cancelled']
  };
  var AREA = { salon: ['Salón', 'Dining room'], patio: ['Patio', 'Patio'] };
  var OCC = { cumple: ['Cumpleaños', 'Birthday'], aniversario: ['Aniversario', 'Anniversary'], reunion: ['Reunión', 'Gathering'] };
  function resRow(r) {
    var st = RES[r.status];
    var extra = [r.occasion && OCC[r.occasion] ? s(OCC[r.occasion][0], OCC[r.occasion][1]) : '', r.note].filter(Boolean).join('. ');
    var buttons = '';
    if (r.status === 'pendiente') buttons = act('reservations', r.code, 'cancelada', s('Cancelar', 'Cancel')) + act('reservations', r.code, 'confirmada', s('Confirmar', 'Confirm'), true);
    if (r.status === 'confirmada') buttons = act('reservations', r.code, 'cancelada', s('Cancelar', 'Cancel')) + act('reservations', r.code, 'sentada', s('Ya llegaron', 'Arrived'), true);
    return '<tr><td data-label="' + s('Hora', 'Time') + '"><strong>' + clock(r.time) + '</strong><small>' + dayText(r.date) + '</small></td>' +
      '<td data-label="' + s('A nombre de', 'Name') + '"><strong>' + esc(r.name) + '</strong><small>' + tel(r.phone) + ' · ' + esc(r.code) + sample(r) + '</small>' +
      (extra ? '<small class="note">' + esc(extra) + '</small>' : '') + '</td>' +
      '<td data-label="' + s('Personas', 'Guests') + '">' + Number(r.party) + '</td>' +
      '<td data-label="' + s('Lugar', 'Area') + '">' + (AREA[r.area] ? s(AREA[r.area][0], AREA[r.area][1]) : '') + '</td>' +
      '<td data-label="' + s('Estado', 'Status') + '">' + state('res', r.status, s(st[0], st[1])) + '</td>' +
      '<td class="end"><div class="acts">' + buttons + '</div></td></tr>';
  }
  function viewReservations() {
    var all = F.store.list('reservations'), now = today();
    var live = function (r) { return r.status !== 'cancelada'; };
    var todays = all.filter(function (r) { return r.date === now && live(r); });
    var shown = all.filter(function (r) {
      if (filters.reservas === 'hoy') return r.date === now && live(r);
      if (filters.reservas === 'proximas') return r.date > now && live(r);
      return true;
    }).sort(by);
    return title(s('Reservas', 'Reservations'), s('Confirme por WhatsApp y marque aquí cuando lleguen.', 'Confirm on WhatsApp and mark them here when they arrive.')) +
      stats([[s('Reservas hoy', 'Today'), todays.length], [s('Personas hoy', 'Guests today'), todays.reduce(function (a, r) { return a + Number(r.party); }, 0)],
        [s('Por confirmar', 'To confirm'), all.filter(function (r) { return r.status === 'pendiente'; }).length],
        [s('Próximos días', 'Coming days'), all.filter(function (r) { return r.date > now && live(r); }).length]]) +
      filterBar('reservas', [['hoy', s('Hoy', 'Today')], ['proximas', s('Próximas', 'Upcoming')], ['todas', s('Todas', 'All')]]) +
      (shown.length ? '<div class="table-box"><table class="rows"><thead><tr><th>' + s('Hora', 'Time') + '</th><th>' + s('A nombre de', 'Name') + '</th><th>' + s('Personas', 'Guests') + '</th><th>' + s('Lugar', 'Area') + '</th><th>' + s('Estado', 'Status') + '</th><th><span class="vh">' + s('Acciones', 'Actions') + '</span></th></tr></thead><tbody>' +
        shown.map(resRow).join('') + '</tbody></table></div>'
        : empty(s('No hay reservas en esta lista.', 'No reservations in this list.'), F.BASE + 'reservar/', s('Hacer una reserva de prueba', 'Make a test reservation')));
  }

  /* ---------- eventos ---------- */
  var EV = { nuevo: ['Sin cotizar', 'Needs quote'], cotizado: ['Cotizado', 'Quoted'], apartado: ['Fecha apartada', 'Date held'], cerrado: ['Descartado', 'Dropped'] };
  var PLACE = { local: ['En el patio', 'On the patio'], recoger: ['Para recoger', 'Pickup'], domicilio: ['A domicilio', 'Delivery'] };
  function eventCard(e) {
    var st = EV[e.status], pack = F.PACKAGES.filter(function (p) { return p.id === e.pack; })[0];
    var estimate = e.estimate !== undefined ? e.estimate : pack ? pack.price * e.guests : 0;
    var buttons = '';
    if (e.status === 'nuevo') buttons = act('events', e.code, 'cerrado', s('Descartar', 'Drop')) + act('events', e.code, 'cotizado', s('Ya cotizado', 'Quote sent'), true);
    if (e.status === 'cotizado') buttons = act('events', e.code, 'cerrado', s('Descartar', 'Drop')) + act('events', e.code, 'apartado', s('Pagó anticipo', 'Deposit paid'), true);
    return '<article class="card"><header><div><h2>' + esc(e.name) + '</h2><p>' + esc(e.code) + ' · ' + tel(e.phone) + sample(e) + '</p></div>' + state('ev', e.status, s(st[0], st[1])) + '</header>' +
      '<p class="when">' + F.fmt.dateLabel(e.date, true) + '</p>' +
      '<ul class="items"><li><b>' + Number(e.guests) + '</b> ' + s('invitados', 'guests') + '</li><li>' + (pack ? esc(t(pack.name)) : '') + '</li><li>' + (PLACE[e.place] ? s(PLACE[e.place][0], PLACE[e.place][1]) : '') + '</li></ul>' +
      (e.note ? '<p class="note">' + esc(e.note) + '</p>' : '') +
      '<footer><strong>' + money(estimate) + ' <small>' + s('estimado', 'estimate') + '</small></strong><div class="acts">' + buttons + '</div></footer></article>';
  }
  function viewEvents() {
    var all = F.store.list('events');
    var open = function (e) { return e.status === 'nuevo' || e.status === 'cotizado'; };
    var shown = all.filter(filters.eventos === 'abiertos' ? open : function (e) { return !open(e); }).sort(by);
    return title(s('Eventos y catering', 'Events and catering'), s('Solicitudes de cotización, de la fecha más cercana a la más lejana.', 'Quote requests, nearest date first.')) +
      filterBar('eventos', [['abiertos', s('Por cerrar', 'Open')], ['resueltos', s('Resueltos', 'Done')]]) +
      (shown.length ? '<div class="cards">' + shown.map(eventCard).join('') + '</div>'
        : empty(s('No hay eventos en esta lista.', 'No events in this list.'), F.BASE + 'catering/#cotizar', s('Pedir una cotización de prueba', 'Request a test quote')));
  }

  /* ---------- carta y precios ---------- */
  function viewMenu() {
    var sold = F.store.read('soldout', {}), prices = F.store.read('prices', {});
    return title(s('Carta y precios', 'Menu and prices'), s('Cambie un precio o marque algo como agotado. La carta y el pedido se actualizan al momento en este navegador.', 'Change a price or mark a dish sold out. The menu and the order page update right away in this browser.')) +
      '<div class="search"><label for="buscar">' + s('Buscar plato', 'Search dishes') + '</label><input id="buscar" type="search" value="' + esc(filters.carta) + '"></div>' +
      F.MENU.map(function (sec) {
        return '<section class="table-box price-box" data-section><h2>' + t(sec.name) + '</h2><table class="prices"><thead><tr><th>' + s('Plato', 'Dish') + '</th><th>' + s('Precio (USD)', 'Price (USD)') + '</th><th>' + s('Disponible', 'Available') + '</th></tr></thead><tbody>' +
          sec.items.map(function (it) {
            var name = F.shop.fullName(it.id);
            return '<tr data-name="' + esc((it.name.es + ' ' + it.name.en + ' ' + sec.name.es).toLowerCase()) + '">' +
              '<th scope="row">' + esc(name) + (prices[it.id] !== undefined ? '<small>' + s('Antes ', 'Was ') + money(it.price) + '</small>' : '') + '</th>' +
              '<td><input class="price-in" type="number" inputmode="decimal" min="0.25" max="999" step="0.05" value="' + F.shop.price(it.id).toFixed(2) + '" data-price="' + it.id + '" aria-label="' + s('Precio de ', 'Price of ') + esc(name) + '"></td>' +
              '<td><label class="switch"><input type="checkbox" data-stock="' + it.id + '"' + (sold[it.id] ? '' : ' checked') + '><span aria-hidden="true"></span><em class="vh">' + s('Disponible: ', 'Available: ') + esc(name) + '</em></label></td></tr>';
          }).join('') + '</tbody></table></section>';
      }).join('');
  }
  function applySearch() {
    var q = filters.carta.trim().toLowerCase();
    view.querySelectorAll('[data-section]').forEach(function (box) {
      var any = false;
      box.querySelectorAll('tbody tr').forEach(function (tr) {
        var hit = !q || tr.getAttribute('data-name').indexOf(q) > -1;
        tr.hidden = !hit;
        any = any || hit;
      });
      box.hidden = !any;
    });
  }

  var VIEWS = { pedidos: viewOrders, reservas: viewReservations, eventos: viewEvents, carta: viewMenu };

  function render() {
    chrome();
    view.innerHTML = VIEWS[tab()]();
    if (tab() === 'carta') applySearch();
    document.documentElement.lang = F.i18n.lang;
  }

  document.addEventListener('click', function (e) {
    var set = e.target.closest('[data-set]'), filter = e.target.closest('[data-filter]');
    if (set) {
      var p = set.getAttribute('data-set').split('|');
      var before = F.store.list(p[0]).filter(function (r) { return r.code === p[1]; })[0].status;
      F.store.update(p[0], p[1], { status: p[2] });
      render();
      view.focus({ preventScroll: true });
      var label = { orders: ORDER, reservations: RES, events: EV }[p[0]][p[2]];
      say(p[1] + ': ' + s(label[0], label[1]), '', function () {
        F.store.update(p[0], p[1], { status: before });
        render();
      });
    }
    if (filter) {
      var f = filter.getAttribute('data-filter').split(':');
      filters[f[0]] = f[1];
      render();
      var again = view.querySelector('[data-filter="' + filter.getAttribute('data-filter') + '"]');
      if (again) again.focus();
    }
    if (e.target.closest('[data-lang]')) {
      F.i18n.setLang(F.i18n.lang === 'es' ? 'en' : 'es');
    }
    if (e.target.closest('[data-reset]')) {
      if (window.confirm(s('¿Borrar los cambios de esta demo y volver a los datos de ejemplo?', 'Clear your changes and restore the sample data?'))) {
        F.store.wipe();
        F.store.seed();
        render();
        say(s('Demo restablecida', 'Demo reset'), s('Volvieron los datos de ejemplo.', 'Sample data is back.'));
      }
    }
  });

  function savePrice(id, value) {
    var prices = F.store.read('prices', {});
    if (value === F.ITEMS[id].price) delete prices[id]; else prices[id] = value;
    F.store.write('prices', prices);
  }
  function saveStock(id, available) {
    var sold = F.store.read('soldout', {});
    if (available) delete sold[id]; else sold[id] = true;
    F.store.write('soldout', sold);
  }
  /* Vuelve a pintar sin perder el lugar de la lista */
  function refresh() {
    var y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  view.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-price')) {
      var id = el.getAttribute('data-price'), value = Math.round(Number(el.value) * 100) / 100, before = F.shop.price(id);
      if (!(value >= 0.25 && value <= 999)) {
        el.value = before.toFixed(2);
        say(s('Precio no válido', 'Invalid price'), s('Escriba un precio entre $0.25 y $999.', 'Enter a price from $0.25 to $999.'), null, 'error');
        return;
      }
      if (value === before) { el.value = before.toFixed(2); return; }
      savePrice(id, value);
      el.value = value.toFixed(2);
      var cell = el.closest('tr').querySelector('th');
      var old = cell.querySelector('small');
      if (old) old.remove();
      if (value !== F.ITEMS[id].price) cell.insertAdjacentHTML('beforeend', '<small>' + s('Antes ', 'Was ') + money(F.ITEMS[id].price) + '</small>');
      say(s('Precio guardado', 'Price saved'), F.shop.fullName(id) + ': ' + money(value), function () { savePrice(id, before); refresh(); });
    }
    if (el.hasAttribute('data-stock')) {
      var key = el.getAttribute('data-stock'), on = el.checked;
      saveStock(key, on);
      say(on ? s('Disponible otra vez', 'Available again') : s('Marcado como agotado', 'Marked as sold out'), F.shop.fullName(key),
        function () { saveStock(key, !on); refresh(); }, on ? 'ok' : 'info');
    }
  });
  view.addEventListener('input', function (e) {
    if (e.target.id === 'buscar') {
      filters.carta = e.target.value;
      applySearch();
    }
  });

  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
  window.addEventListener('storage', function () {
    if (document.activeElement && document.activeElement.matches('input')) return;
    render();
  });
  F.i18n.onChange(render);
  F.i18n.translate();
  render();
})();
