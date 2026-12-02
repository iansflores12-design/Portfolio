/* Inicio: platos destacados, sopas de la semana y botones de agregar */
(function () {
  'use strict';
  var F = window.F504, t = F.i18n.t, s = F.i18n.s;
  var FEATURED = ['bal-asada', 'fue-chuco', 'ant-pastelitos', 'mar-pescado', 'mar-caracol', 'pos-tresleches'];

  function render() {
    var grid = document.getElementById('destacados');
    grid.innerHTML = FEATURED.map(function (id) {
      var it = F.ITEMS[id], out = F.shop.soldOut(id);
      return '<article class="dish">' +
        '<div class="dish-photo">' + F.shop.img(it.photo) + '</div>' +
        '<div class="dish-top"><h3>' + F.shop.fullName(id) + '</h3><span class="price">' + F.fmt.money(F.shop.price(id)) + '</span></div>' +
        '<p>' + t(it.desc) + '</p>' +
        '<button type="button" class="btn btn-line btn-small" data-add="' + id + '"' + (out ? ' disabled' : '') + '>' +
        (out ? s('Agotado hoy', 'Sold out today') : s('Agregar al pedido', 'Add to order')) +
        '<span class="vh">: ' + F.shop.fullName(id) + '</span></button></article>';
    }).join('');

    var today = F.time.now().day;
    document.getElementById('semana').innerHTML = F.SPECIALS.map(function (sp) {
      var it = F.ITEMS[sp.item];
      return '<li><h3>' + t(sp.title) + (sp.day === today ? '<span class="tag">' + s('hoy', 'today') + '</span>' : '') + '</h3>' +
        '<span class="price">' + F.fmt.money(F.shop.price(sp.item)) + '</span><p>' + t(it.desc) + '</p></li>';
    }).join('');

    document.querySelectorAll('[data-price]').forEach(function (el) {
      el.textContent = F.fmt.money(F.shop.price(el.getAttribute('data-price')));
    });
  }

  document.addEventListener('click', function (e) {
    var button = e.target.closest('[data-add]');
    if (!button || button.disabled) return;
    var id = button.getAttribute('data-add');
    if (F.shop.soldOut(id)) return;
    var cart = F.store.read('cart', {});
    cart[id] = Math.min((cart[id] || 0) + 1, 40);
    F.store.write('cart', cart);
    F.refreshHeader();
    F.toast({
      id: 'add',
      title: s('Agregado al pedido', 'Added to your order'),
      text: cart[id] + '× ' + F.shop.fullName(id),
      action: { label: s('Ver pedido', 'View order'), href: F.BASE + 'pedido/' }
    });
  });

  render();
  F.i18n.onChange(render);
  window.addEventListener('storage', render);
})();
