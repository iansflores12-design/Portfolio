(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, pick = MN.i18n.pick, ui = MN.ui;
  var esc = ui.esc;

  function spots(w) {
    return w.spots <= 0 ? t('ws_full') : w.spots === 1 ? t('ws_spot1') : t('ws_spots', { n: w.spots });
  }

  function section(w) {
    var name = pick(w.name);
    var dates = store.nextDates(w.weekday, 3).map(function (d, i) {
      return '<li><span>' + esc(ui.fmtDate(d)) + ', ' + esc(ui.fmtTime(w.time)) + '</span><span>' + (i === 0 ? esc(spots(w)) : '') + '</span></li>';
    }).join('');
    var inc = (w.includes[MN.i18n.lang] || w.includes.es).map(function (x) { return '<li>' + ui.icon('check') + esc(x) + '</li>'; }).join('');
    return '<section class="ws" id="' + esc(w.id) + '" aria-labelledby="h-' + esc(w.id) + '">' +
      '<div class="duo-media" data-reveal="media"><img src="' + ui.img(w.img) + '" alt="' + esc(name) + '" loading="lazy"></div>' +
      '<div class="duo-text" data-reveal><h2 id="h-' + esc(w.id) + '">' + esc(name) + '</h2>' +
      '<div class="ws-meta"><span class="price">' + ui.money(w.price) + '</span><span>' + esc(t('ws_person')) + '</span><span>' + esc(t('ws_dur', { h: w.hours })) + '</span></div>' +
      '<p>' + esc(pick(w.desc)) + '</p>' +
      '<ul class="ws-includes" aria-label="' + esc(t('ws_includes')) + '">' + inc + '</ul>' +
      '<ul class="ws-dates" aria-label="' + esc(t('ws_next')) + '">' + dates + '</ul>' +
      '<button type="button" class="btn" data-book="' + esc(w.id) + '">' + esc(w.spots > 0 ? t('ws_book') : t('ws_wait')) + '</button></div></section>';
  }

  function book(w) {
    var name = pick(w.name);
    var d = document.createElement('dialog');
    d.className = 'sheet';
    d.setAttribute('aria-labelledby', 'book-title');
    var max = w.spots > 0 ? w.spots : 4;
    d.innerHTML = '<div class="sheet-head"><h2 id="book-title">' + esc(t('ws_form', { w: name })) + '</h2><button type="button" class="icon-btn" data-close aria-label="' + esc(t('close')) + '">' + ui.icon('close') + '</button></div>' +
      '<form novalidate><div class="field"><label for="b-name">' + esc(t('name')) + '</label><input class="input" id="b-name" autocomplete="name"><p class="error" hidden>' + esc(t('name_err')) + '</p></div>' +
      '<div class="pair"><div class="field"><label for="b-date">' + esc(t('ws_date')) + '</label><select class="input" id="b-date">' +
      store.nextDates(w.weekday, 4).map(function (x) { return '<option>' + esc(ui.fmtDate(x) + ', ' + ui.fmtTime(w.time)) + '</option>'; }).join('') +
      '</select></div><div class="field"><label for="b-n">' + esc(t('ws_people')) + '</label><select class="input" id="b-n">' +
      Array.from({ length: max }, function (_, i) { return '<option>' + (i + 1) + '</option>'; }).join('') + '</select></div></div>' +
      '<button type="submit" class="btn btn-wide">' + ui.icon('chat') + esc(t('ws_send')) + '</button></form>';
    d.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = d.querySelector('#b-name');
      if (!input.value.trim()) {
        d.querySelector('.error').hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      var text = t('msg_ws', { n: d.querySelector('#b-n').value, w: name, d: d.querySelector('#b-date').value, name: input.value.trim() });
      d.close();
      ui.whatsapp(text);
    });
    ui.modal(d);
  }

  MN.page(function (main) {
    main.innerHTML = ui.pageHead(t('ws_title'), t('ws_lead')) +
      store.workshops.map(section).join('') +
      '<section class="section band"><div class="wrap two"><div><h2>' + esc(t('ws_group_h')) + '</h2><p style="color:#c9d8ce">' + esc(t('ws_group_p')) + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-light" data-wa="' + esc(t('msg_group')) + '">' + ui.icon('chat') + esc(t('ws_group_cta')) + '</button></div></div>' +
      '<img class="band-photo" src="' + ui.img('repisas') + '" alt="" loading="lazy"></div></section>' +
      '<section class="section"><div class="wrap two"><div><h2>' + esc(t('faq')) + '</h2></div>' +
      ui.faq([['ws_q1', 'ws_a1'], ['ws_q2', 'ws_a2'], ['ws_q3', 'ws_a3'], ['ws_q4', 'ws_a4']]) + '</div></section>';
    main.onclick = function (e) {
      var b = e.target.closest('[data-book]');
      if (b) book(store.workshop(b.getAttribute('data-book')));
    };
    return t('nav_workshops') + ' · Mercado Nopal';
  });
})();
