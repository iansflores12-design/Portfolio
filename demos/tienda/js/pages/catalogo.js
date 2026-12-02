(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, pick = MN.i18n.pick, ui = MN.ui;
  var esc = ui.esc;

  var params = new URLSearchParams(location.search);
  var state = { cat: store.category(params.get('cat')) ? params.get('cat') : '', q: params.get('q') || '', sort: 'featured', stock: false };

  function plain(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function filtered() {
    var q = plain(state.q.trim());
    var list = store.visible().filter(function (p) {
      if (state.cat && p.cat !== state.cat) return false;
      if (state.stock && p.stock <= 0) return false;
      if (!q) return true;
      var c = store.category(p.cat) || {};
      return plain([p.name.es, p.name.en, p.material.es, p.material.en, c.es, c.en].join(' ')).indexOf(q) !== -1;
    });
    var order = store.categories.map(function (c) { return c.id; });
    list.sort(function (a, b) {
      if (state.sort === 'low') return a.price - b.price;
      if (state.sort === 'high') return b.price - a.price;
      if (state.sort === 'name') return pick(a.name).localeCompare(pick(b.name));
      return (b.stock > 0) - (a.stock > 0) || b.featured - a.featured || order.indexOf(a.cat) - order.indexOf(b.cat);
    });
    return list;
  }

  function catButtons(chips) {
    var all = [{ id: '', es: t('all'), en: t('all') }].concat(store.categories);
    return all.map(function (c) {
      var n = store.visible().filter(function (p) { return !c.id || p.cat === c.id; }).length;
      var pressed = state.cat === c.id;
      if (chips) return '<button type="button" data-cat="' + c.id + '" aria-pressed="' + pressed + '">' + esc(pick(c)) + '</button>';
      var thumb = c.id ? '<img src="' + ui.img(c.img) + '" alt="" loading="lazy">' : '<span class="all-thumb">' + ui.icon('store') + '</span>';
      return '<li><button type="button" data-cat="' + c.id + '" aria-pressed="' + pressed + '">' + thumb + '<span>' + esc(pick(c)) + '</span><span class="n">' + n + '</span></button></li>';
    }).join('');
  }

  MN.page(function (main) {
    main.innerHTML = ui.pageHead(t('cat_title'), t('cat_lead')) +
      '<div class="wrap shop"><aside class="side"><h2>' + esc(t('categories')) + '</h2><ul class="cats" data-side></ul></aside>' +
      '<div><div class="cat-chips" role="group" aria-label="' + esc(t('categories')) + '" data-chips></div>' +
      '<div class="toolbar"><div class="searchbox">' + ui.icon('search') + '<label class="sr" for="q">' + esc(t('search')) + '</label><input class="input" id="q" type="search" placeholder="' + esc(t('search_ph')) + '" value="' + esc(state.q) + '" autocomplete="off"></div>' +
      '<label class="sr" for="sort">' + esc(t('sort')) + '</label><select class="input" id="sort">' +
      [['featured', 'sort_featured'], ['low', 'sort_low'], ['high', 'sort_high'], ['name', 'sort_name']].map(function (o) {
        return '<option value="' + o[0] + '"' + (state.sort === o[0] ? ' selected' : '') + '>' + esc(t(o[1])) + '</option>';
      }).join('') + '</select>' +
      '<label class="check"><input type="checkbox" id="stock"' + (state.stock ? ' checked' : '') + '>' + esc(t('inStock')) + '</label></div>' +
      '<p class="result-line" aria-live="polite" data-count-line></p><div data-banner></div><h2 class="sr">' + esc(t('cat_title')) + '</h2><div data-results></div></div></div>';

    var side = main.querySelector('[data-side]');
    var chips = main.querySelector('[data-chips]');
    var results = main.querySelector('[data-results]');
    var banner = main.querySelector('[data-banner]');
    var line = main.querySelector('[data-count-line]');

    function paint() {
      side.innerHTML = catButtons(false);
      chips.innerHTML = catButtons(true);
      var c = store.category(state.cat);
      banner.innerHTML = c && !state.q ? '<div class="cat-banner"><div><h2>' + esc(pick(c)) + '</h2><p>' + esc(MN.i18n.lang === 'en' ? c.den : c.des) + '</p></div><img src="' + ui.img(c.img) + '" alt=""></div>' : '';
      var list = filtered();
      line.textContent = list.length === 1 ? t('results1') : t('results', { n: list.length });
      results.innerHTML = list.length
        ? '<div class="grid">' + list.map(function (p) { return ui.card(p); }).join('') + '</div>'
        : '<div class="empty"><h3>' + esc(t('empty_h')) + '</h3><p>' + esc(t('empty_p')) + '</p><button type="button" class="btn btn-ghost" data-clear>' + esc(t('clear')) + '</button></div>';
      var url = new URL(location.href);
      if (state.cat) url.searchParams.set('cat', state.cat); else url.searchParams.delete('cat');
      if (state.q) url.searchParams.set('q', state.q); else url.searchParams.delete('q');
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
      var on = chips.querySelector('[aria-pressed="true"]');
      if (on) chips.scrollLeft = on.offsetLeft - 20 - chips.offsetLeft;
    }

    main.querySelector('.shop').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (b) {
        var inChips = !!b.closest('[data-chips]');
        state.cat = b.getAttribute('data-cat');
        paint();
        var again = (inChips ? chips : side).querySelector('[data-cat="' + state.cat + '"]');
        if (again) again.focus({ preventScroll: true });
        return;
      }
      if (e.target.closest('[data-clear]')) {
        state.cat = ''; state.q = ''; state.stock = false;
        main.querySelector('#q').value = '';
        main.querySelector('#stock').checked = false;
        paint();
      }
    });
    main.querySelector('#q').addEventListener('input', function (e) { state.q = e.target.value; paint(); });
    main.querySelector('#sort').addEventListener('change', function (e) { state.sort = e.target.value; paint(); });
    main.querySelector('#stock').addEventListener('change', function (e) { state.stock = e.target.checked; paint(); });
    paint();

    var cur = store.category(state.cat);
    return (cur ? pick(cur) : t('cat_title')) + ' · Mercado Nopal';
  });
})();
