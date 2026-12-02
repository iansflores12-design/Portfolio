(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, pick = MN.i18n.pick, ui = MN.ui;
  var esc = ui.esc, BASE = store.BASE;

  var id = new URLSearchParams(location.search).get('p');

  MN.page(function (main) {
    var p = store.product(id);
    if (!p || !p.published) {
      main.innerHTML = '<div class="wrap section"><div class="empty"><h1>' + esc(t('notFound_h')) + '</h1><p>' + esc(t('notFound_p')) + '</p><a class="btn" href="' + BASE + 'catalogo/">' + esc(t('backCatalog')) + '</a></div></div>';
      return t('notFound_h') + ' · Mercado Nopal';
    }
    var c = store.category(p.cat) || store.categories[0];
    var name = pick(p.name);
    var stock = p.stock <= 0 ? '<span class="stock is-out">' + esc(t('soldOut')) + '</span>'
      : p.stock <= 3 ? ui.stockNote(p) : '<span class="stock is-ok">' + esc(t('available')) + '</span>';
    var ask = t('msg_ask', { p: name, m: ui.money(p.price) });
    var buy = p.stock > 0
      ? '<div class="buy"><div class="qty"><button type="button" data-step="-1" aria-label="' + esc(t('less')) + '">' + ui.icon('minus') + '</button>' +
        '<label class="sr" for="qty">' + esc(t('qty')) + '</label><input id="qty" type="number" inputmode="numeric" min="1" max="' + p.stock + '" value="1">' +
        '<button type="button" data-step="1" aria-label="' + esc(t('more')) + '">' + ui.icon('plus') + '</button></div>' +
        '<button type="button" class="btn" data-add="' + esc(p.id) + '" data-qty-from="qty">' + ui.icon('bag') + esc(t('add')) + '</button></div>' +
        '<button type="button" class="btn btn-ghost btn-wide" data-wa="' + esc(ask) + '">' + ui.icon('chat') + esc(t('ask')) + '</button>'
      : '<div class="buy"><button type="button" class="btn" data-wa="' + esc(t('msg_notify', { p: name })) + '">' + ui.icon('chat') + esc(t('notify')) + '</button></div>';

    var related = store.visible().filter(function (x) { return x.id !== p.id && x.cat === p.cat; })
      .concat(store.visible().filter(function (x) { return x.cat !== p.cat && x.featured; })).slice(0, 4);

    main.innerHTML = '<div class="wrap" style="padding-top:24px"><nav class="crumbs" aria-label="' + esc(t('breadcrumb')) + '">' +
      '<a href="' + BASE + 'catalogo/">' + esc(t('cat_title')) + '</a><span aria-hidden="true">/</span><a href="' + BASE + 'catalogo/?cat=' + c.id + '">' + esc(pick(c)) + '</a></nav></div>' +
      '<article class="wrap product"><div class="product-media"><button type="button" class="product-photo" aria-pressed="false" aria-label="' + esc((MN.i18n.lang === 'en' ? 'Zoom photo of ' : 'Acercar foto de ') + name) + '"><img src="' + esc(ui.img(p.img)) + '" alt="' + esc(name) + '" width="900" height="900"></button>' +
      '<p class="zoom-hint">' + (MN.i18n.lang === 'en' ? 'Tap the photo to zoom in' : 'Toca la foto para verla de cerca') + '</p></div>' +
      '<div class="product-info"><h1>' + esc(name) + '</h1><div class="product-price"><span class="price">' + ui.money(p.price) + '</span>' + stock + '</div>' +
      '<p class="lead">' + esc(pick(p.desc)) + '</p>' + buy +
      '<ul class="perks"><li>' + ui.icon('store') + esc(t('pickup')) + '</li><li>' + ui.icon('truck') + esc(t('delivery', { m: ui.money(store.settings.delivery) })) + '</li><li>' + ui.icon('gift') + esc(t('wrap')) + '</li></ul>' +
      '<dl class="specs">' + [['material', p.material], ['size', p.size], ['care', p.care], ['origin', p.origin]].map(function (r) {
        return pick(r[1]) ? '<div><dt>' + esc(t(r[0])) + '</dt><dd>' + esc(pick(r[1])) + '</dd></div>' : '';
      }).join('') + '</dl><p class="fine">' + esc(t('handmade')) + '</p></div></article>' +
      '<section class="section section-tint"><div class="wrap"><div class="section-head"><h2>' + esc(t('related')) + '</h2><a class="more" href="' + BASE + 'catalogo/">' + esc(t('seeAll')) + ui.icon('arrow') + '</a></div>' +
      '<div class="rail">' + related.map(function (x) { return ui.card(x); }).join('') + '</div></div></section>';

    var photo = main.querySelector('.product-photo');
    var image = photo.querySelector('img');
    function origin(e) {
      var r = photo.getBoundingClientRect();
      image.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    }
    photo.addEventListener('click', function (e) {
      if (e.detail) origin(e); else image.style.transformOrigin = '50% 50%';
      photo.setAttribute('aria-pressed', String(photo.classList.toggle('is-zoom')));
    });
    photo.addEventListener('pointermove', function (e) { if (photo.classList.contains('is-zoom')) origin(e); });

    var qty = main.querySelector('#qty');
    if (qty) {
      var steps = main.querySelectorAll('[data-step]');
      var clamp = function (v) {
        v = Math.max(1, Math.min(p.stock, parseInt(v, 10) || 1));
        qty.value = v;
        steps[0].disabled = v <= 1;
        steps[1].disabled = v >= p.stock;
      };
      Array.prototype.forEach.call(steps, function (b) {
        b.addEventListener('click', function () { clamp(Number(qty.value) + Number(b.getAttribute('data-step'))); });
      });
      qty.addEventListener('change', function () { clamp(qty.value); });
      clamp(1);
    }
    return name + ' · Mercado Nopal';
  });
})();
