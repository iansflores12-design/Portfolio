/* Carta por secciones, con foto lateral que alterna */
(function () {
  'use strict';
  var F = window.F504, t = F.i18n.t, s = F.i18n.s;
  var root = document.getElementById('carta');
  var jumps = document.getElementById('saltos');
  var spy = null;

  function line(it, section) {
    var out = F.shop.soldOut(it.id);
    var thumb = it.photo && it.photo !== section.photo;
    var meta = '';
    if (it.tags && it.tags.indexOf('veg') > -1) meta += '<span class="tag tag-veg">' + s('Sin carne', 'Meatless') + '</span>';
    if (it.days) meta += '<span class="tag">' + it.days.map(F.fmt.dayName).join(', ') + '</span>';
    if (out) meta += '<span class="tag tag-out">' + s('Agotado hoy', 'Sold out today') + '</span>';
    return '<li class="line' + (thumb ? ' has-thumb' : '') + (out ? ' is-out' : '') + '">' +
      '<div><h3>' + t(it.name) + '</h3><p>' + t(it.desc) + '</p>' + (meta ? '<div class="meta">' + meta + '</div>' : '') + '</div>' +
      (thumb ? '<div class="thumb">' + F.shop.img(it.photo) + '</div>' : '') +
      '<div class="line-end"><span class="price">' + F.fmt.money(F.shop.price(it.id)) + '</span></div></li>';
  }

  function render() {
    jumps.innerHTML = F.MENU.map(function (sec) {
      return '<li><a href="#' + sec.id + '">' + t(sec.name) + '</a></li>';
    }).join('');

    root.innerHTML = F.MENU.map(function (sec, i) {
      return '<section class="carta-section' + (i % 2 ? ' flip' : '') + '" id="' + sec.id + '" aria-labelledby="h-' + sec.id + '">' +
        '<div class="carta-side"><h2 id="h-' + sec.id + '">' + t(sec.name) + '</h2><p>' + t(sec.note) + '</p>' +
        '<figure>' + F.shop.img(sec.photo) + '</figure></div>' +
        '<ul class="carta-list">' + sec.items.map(function (it) { return line(it, sec); }).join('') + '</ul></section>';
    }).join('');

    watch();
  }

  /* Marca en la barra la sección que se está leyendo */
  function watch() {
    if (spy) spy.disconnect();
    if (!('IntersectionObserver' in window)) return;
    spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        jumps.querySelectorAll('a').forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.setAttribute('aria-current', on ? 'true' : 'false');
          if (on) jumps.scrollTo({ left: a.offsetLeft - jumps.offsetLeft - 24, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    root.querySelectorAll('.carta-section').forEach(function (sec) { spy.observe(sec); });
  }

  render();
  F.i18n.onChange(render);
  window.addEventListener('storage', render);

  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(function () { target.scrollIntoView(); });
  }
})();
