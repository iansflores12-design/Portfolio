(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, pick = MN.i18n.pick, ui = MN.ui;
  var esc = ui.esc, BASE = store.BASE;

  /* Se conserva lo escrito al cambiar cantidades o idioma */
  var form = { mode: 'pickup', name: '', addr: '', date: '', note: '' };

  function lineHtml(l) {
    var p = store.product(l.id);
    var url = BASE + 'producto/?p=' + encodeURIComponent(p.id);
    var name = pick(p.name);
    return '<li class="line"><a href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + esc(ui.img(p.img)) + '" alt=""></a>' +
      '<div class="line-info"><h2><a href="' + url + '">' + esc(name) + '</a></h2><p class="unit">' + ui.money(p.price) + (pick(p.material) ? ' · ' + esc(pick(p.material)) : '') + '</p>' +
      '<button type="button" class="remove" data-remove="' + esc(p.id) + '">' + esc(t('remove')) + '<span class="sr"> ' + esc(name) + '</span></button></div>' +
      '<div class="qty"><button type="button" data-line="' + esc(p.id) + '" data-delta="-1" aria-label="' + esc(t('less') + ': ' + name) + '"' + (l.qty <= 1 ? ' disabled' : '') + '>' + ui.icon('minus') + '</button>' +
      '<input value="' + l.qty + '" readonly aria-label="' + esc(t('qty') + ': ' + name) + '">' +
      '<button type="button" data-line="' + esc(p.id) + '" data-delta="1" aria-label="' + esc(t('more') + ': ' + name) + '"' + (l.qty >= p.stock ? ' disabled' : '') + '>' + ui.icon('plus') + '</button></div>' +
      '<span class="line-total">' + ui.money(p.price * l.qty) + '</span></li>';
  }

  function fee() { return form.mode === 'delivery' ? Number(store.settings.delivery) || 0 : 0; }

  function totals() {
    return '<div><span>' + esc(t('subtotal')) + '</span><span>' + ui.money(store.cartTotal()) + '</span></div>' +
      '<div><span>' + esc(t('deliveryLine')) + '</span><span>' + (fee() ? ui.money(fee()) : esc(t('free'))) + '</span></div>' +
      '<div class="grand"><span>' + esc(t('total')) + '</span><span>' + ui.money(store.cartTotal() + fee()) + '</span></div>';
  }

  function message() {
    var out = [t('msg_order'), ''];
    store.cart().forEach(function (l) {
      var p = store.product(l.id);
      out.push(l.qty + ' × ' + pick(p.name) + ' — ' + ui.money(p.price * l.qty));
    });
    out.push('');
    out.push(t('msg_total') + ': ' + ui.money(store.cartTotal() + fee()));
    out.push(t('msg_mode') + ': ' + (form.mode === 'delivery' ? t('opt_delivery') + ' (' + ui.money(fee()) + ')' : t('opt_pickup')));
    if (form.mode === 'delivery') out.push(t('msg_addr') + ': ' + form.addr.trim());
    if (form.date) out.push(t('msg_date') + ': ' + ui.fmtDate(new Date(form.date + 'T12:00:00')));
    out.push(t('msg_name') + ': ' + form.name.trim());
    if (form.note.trim()) out.push(t('msg_note') + ': ' + form.note.trim());
    return out.join('\n');
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  MN.page(function (main) {
    function paint() {
      var cart = store.cart();
      if (!cart.length) {
        var picks = store.visible().filter(function (p) { return p.featured && p.stock > 0; }).slice(0, 4);
        main.innerHTML = ui.pageHead(t('cart_title'), t('cart_empty_p')) +
          '<div class="wrap" style="padding-bottom:96px"><div class="empty"><h2>' + esc(t('cart_empty_h')) + '</h2><a class="btn" href="' + BASE + 'catalogo/">' + esc(t('home_cta')) + ui.icon('arrow') + '</a></div>' +
          '<div class="rail" style="margin-top:32px">' + picks.map(function (p) { return ui.card(p); }).join('') + '</div></div>';
        return;
      }
      var field = function (id, label, input, err) {
        return '<div class="field" data-field="' + id + '"><label for="f-' + id + '">' + esc(label) + '</label>' + input +
          (err ? '<p class="error" id="e-' + id + '" hidden>' + esc(err) + '</p>' : '') + '</div>';
      };
      var radio = function (v, label, ico) {
        return '<label><input type="radio" name="mode" value="' + v + '"' + (form.mode === v ? ' checked' : '') + '>' + ui.icon(ico) + '<span>' + esc(label) + '</span></label>';
      };
      main.innerHTML = ui.pageHead(t('cart_title'), t('cart_lead')) +
        '<div class="wrap order"><div><ul class="lines">' + cart.map(lineHtml).join('') + '</ul>' +
        '<p style="margin-top:24px"><a class="more" href="' + BASE + 'catalogo/">' + esc(t('backCatalog')) + ui.icon('arrow') + '</a></p></div>' +
        '<form class="summary" novalidate><fieldset><legend><h2>' + esc(t('how_receive')) + '</h2></legend><div class="seg">' +
        radio('pickup', t('opt_pickup'), 'store') + radio('delivery', t('opt_delivery'), 'truck') + '</div></fieldset>' +
        field('name', t('name'), '<input class="input" id="f-name" name="name" autocomplete="name" value="' + esc(form.name) + '" aria-describedby="e-name">', t('name_err')) +
        '<div data-addr-wrap' + (form.mode === 'delivery' ? '' : ' hidden') + '>' + field('addr', t('addr'), '<input class="input" id="f-addr" name="addr" autocomplete="street-address" value="' + esc(form.addr) + '" aria-describedby="e-addr">', t('addr_err')) + '</div>' +
        field('date', t('date'), '<input class="input" id="f-date" name="date" type="date" min="' + today() + '" value="' + esc(form.date) + '">') +
        field('note', t('note'), '<textarea class="input" id="f-note" name="note" placeholder="' + esc(t('note_ph')) + '">' + esc(form.note) + '</textarea>') +
        '<div class="totals" aria-live="polite" data-totals>' + totals() + '</div><p class="fine">' + esc(t('taxes')) + '</p>' +
        '<button type="submit" class="btn btn-wide">' + ui.icon('chat') + esc(t('compose')) + '</button></form></div>';

      var f = main.querySelector('form');
      f.addEventListener('input', function (e) {
        if (!e.target.name) return;
        form[e.target.name] = e.target.value;
        if (e.target.name === 'mode') {
          f.querySelector('[data-addr-wrap]').hidden = form.mode !== 'delivery';
          f.querySelector('[data-totals]').innerHTML = totals();
        }
        var err = f.querySelector('#e-' + e.target.name);
        if (err && e.target.value.trim()) { err.hidden = true; e.target.removeAttribute('aria-invalid'); }
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var bad = null;
        (form.mode === 'delivery' ? ['name', 'addr'] : ['name']).forEach(function (k) {
          var input = f.querySelector('#f-' + k);
          var missing = !input.value.trim();
          f.querySelector('#e-' + k).hidden = !missing;
          if (missing) { input.setAttribute('aria-invalid', 'true'); bad = bad || input; }
          else input.removeAttribute('aria-invalid');
        });
        if (bad) { bad.focus(); return; }
        var text = message();
        store.addOrder({
          id: 'MN-' + Date.now().toString(36).slice(-5).toUpperCase(), at: new Date().toISOString(),
          name: form.name.trim(), mode: form.mode, total: store.cartTotal() + fee(), status: 'nuevo',
          lines: store.cart().map(function (l) { var p = store.product(l.id); return { id: l.id, name: p.name, qty: l.qty, price: p.price }; }),
          note: form.note.trim()
        });
        ui.whatsapp(text, t('orderSaved'));
      });
    }

    main.onclick = function (e) {
      var b = e.target.closest('[data-line]');
      var r = e.target.closest('[data-remove]');
      if (!b && !r) return;
      if (r) {
        var gone = r.getAttribute('data-remove');
        var had = store.cart().filter(function (l) { return l.id === gone; })[0];
        var prod = store.product(gone);
        store.setQty(gone, 0);
        ui.toast(MN.i18n.lang === 'en' ? 'Removed from your order' : 'Quitado de tu pedido', {
          text: pick(prod.name), img: ui.img(prod.img), label: MN.i18n.lang === 'en' ? 'Undo' : 'Deshacer',
          onAction: function () { store.setQty(gone, had ? had.qty : 1); paint(); ui.updateCount(); }
        });
      } else {
        var id = b.getAttribute('data-line');
        var cur = store.cart().filter(function (l) { return l.id === id; })[0];
        store.setQty(id, (cur ? cur.qty : 0) + Number(b.getAttribute('data-delta')));
      }
      var key = b ? '[data-line="' + b.getAttribute('data-line') + '"][data-delta="' + b.getAttribute('data-delta') + '"]' : null;
      paint();
      ui.updateCount();
      var again = key && main.querySelector(key + ':not(:disabled)');
      if (again) again.focus({ preventScroll: true });
      else main.focus({ preventScroll: true });
    };
    /* "Agregar" en las sugerencias del pedido vacío: se repinta */
    main.addEventListener('click', onAdd);
    paint();
    return t('cart_title') + ' · Mercado Nopal';

    function onAdd(e) {
      if (!e.target.closest('[data-add]')) return;
      main.removeEventListener('click', onAdd);
      setTimeout(function () { paint(); main.addEventListener('click', onAdd); }, 0);
    }
  });
})();
