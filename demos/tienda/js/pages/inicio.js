(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, pick = MN.i18n.pick, ui = MN.ui;
  var esc = ui.esc, BASE = store.BASE;

  function featured() {
    var list = store.visible().filter(function (p) { return p.featured; });
    return list.length ? list.slice(0, 10) : store.visible().slice(0, 8);
  }

  function mosaic() {
    return store.categories.map(function (c) {
      var n = store.visible().filter(function (p) { return p.cat === c.id; }).length;
      var cover = c.img;
      return '<a href="' + BASE + 'catalogo/?cat=' + c.id + '" ><span class="mosaic-photo"><img src="' + ui.img(cover) + '" alt="" loading="lazy"></span>' +
        '<span class="mosaic-label"><strong>' + esc(pick(c)) + '</strong><span>' + esc(n === 1 ? t('piece') : t('pieces', { n: n })) + '</span></span></a>';
    }).join('');
  }

  function dates() {
    return store.workshops.map(function (w) {
      return { w: w, d: store.nextDates(w.weekday, 1)[0] };
    }).sort(function (a, b) { return a.d - b.d; }).map(function (x) {
      var w = x.w;
      var spots = w.spots <= 0 ? t('ws_full') : w.spots === 1 ? t('ws_spot1') : t('ws_spots', { n: w.spots });
      return '<li><span class="date-block"><b>' + x.d.getDate() + '</b><span>' + esc(ui.fmtDate(x.d, { month: 'short' })) + '</span></span>' +
        '<img src="' + ui.img(w.img) + '" alt="" loading="lazy">' +
        '<div class="dates-info"><h3>' + esc(pick(w.name)) + '</h3><p>' + esc(ui.fmtDate(x.d, { weekday: 'long' }) + ', ' + ui.fmtTime(w.time) + ' · ' + spots) + '</p></div>' +
        '<span class="price">' + ui.money(w.price) + '</span>' +
        '<a class="btn btn-ghost" href="' + BASE + 'talleres/#' + w.id + '">' + esc(w.spots > 0 ? t('ws_book') : t('ws_wait')) + '</a></li>';
    }).join('');
  }

  MN.page(function (main) {
    var s = store.settings;
    var alt = MN.i18n.lang === 'en'
      ? { hero: 'A row of matte vases in soft colors on a wooden board', clay: 'Hands shaping a clay jar on a wheel', ws: 'A person painting a clay piece with a fine brush', gift: 'A stack of folded linen cloths on a wooden stool', patio: 'Bright shop room with white shelves of ceramics and hanging plants' }
      : { hero: 'Una fila de jarrones mate en tonos suaves sobre una tabla de madera', clay: 'Manos dando forma a una vasija de barro en el torno', ws: 'Una persona pintando una pieza de barro con pincel fino', gift: 'Una pila de telas de lino dobladas sobre un banco de madera', patio: 'Sala clara de la tienda con repisas blancas de cerámica y plantas colgantes' };

    main.innerHTML =
      '<section class="hero"><div class="wrap hero-top"><h1>' + esc(t('home_h1')) + '</h1><div class="hero-side"><p class="lead">' + esc(t('home_lead')) + '</p>' +
      '<div class="actions"><a class="btn" href="' + BASE + 'catalogo/">' + esc(t('home_cta')) + ui.icon('arrow') + '</a>' +
      '<a class="btn btn-ghost" href="' + BASE + 'talleres/">' + esc(t('home_cta2')) + '</a></div></div></div>' +
      '<figure class="hero-media"><img src="' + ui.img('portada') + '" alt="' + esc(alt.hero) + '" width="1800" height="1200" fetchpriority="high"></figure>' +
      '<div class="wrap hero-status">' + ui.openLine() + '<span>' + ui.icon('pin') + esc(s.address.split(',')[0]) + ', San Antonio</span><span>' + ui.icon('store') + esc(t('pickup')) + '</span></div></section>' +

      '<section class="section"><div class="wrap"><div class="section-head"><div><h2>' + esc(t('home_new')) + '</h2><p>' + esc(t('home_new_lead')) + '</p></div>' +
      '<div class="rail-nav"><button type="button" class="icon-btn" data-rail="-1" aria-label="' + (MN.i18n.lang === 'en' ? 'Previous' : 'Anteriores') + '">' + ui.icon('back') + '</button>' +
      '<button type="button" class="icon-btn" data-rail="1" aria-label="' + (MN.i18n.lang === 'en' ? 'Next' : 'Siguientes') + '">' + ui.icon('arrow') + '</button></div></div>' +
      '<div class="rail">' + featured().map(function (p) { return ui.card(p); }).join('') + '</div>' +
      '<p style="margin-top:32px"><a class="more" href="' + BASE + 'catalogo/">' + esc(t('seeAll')) + ui.icon('arrow') + '</a></p></div></section>' +

      '<section class="section section-tint"><div class="wrap"><div class="section-head"><h2>' + esc(t('home_cats')) + '</h2></div><div class="mosaic">' + mosaic() + '</div></div></section>' +

      ui.row({ img: 'manos-barro', alt: alt.clay, title: t('home_r1_h'), text: t('home_r1_p'),
        cta: '<a class="more" href="' + BASE + 'catalogo/?cat=loza">' + esc(t('home_r1_cta')) + ui.icon('arrow') + '</a>' }) +
      ui.row({ flip: true, tone: 'dark', img: 'taller-pintura', alt: alt.ws, title: t('home_r2_h'), text: t('home_r2_p'),
        cta: '<a class="more" href="' + BASE + 'talleres/">' + esc(t('home_r2_cta')) + ui.icon('arrow') + '</a>' }) +
      ui.row({ tone: 'tint', img: 'lino', alt: alt.gift, title: t('home_r3_h'), text: t('home_r3_p'),
        cta: '<button type="button" class="btn btn-ghost" data-wa="' + esc(t('msg_gift')) + '">' + ui.icon('gift') + esc(t('home_r3_cta')) + '</button>' }) +

      '<section class="section"><div class="wrap"><div class="section-head"><h2>' + esc(t('home_ws')) + '</h2><a class="more" href="' + BASE + 'talleres/">' + esc(t('home_cta2')) + ui.icon('arrow') + '</a></div>' +
      '<ul class="dates">' + dates() + '</ul></div></section>' +

      '<section class="section section-tint"><div class="wrap"><h2>' + esc(t('home_how')) + '</h2><ol class="steps">' +
      [1, 2, 3].map(function (i) { return '<li><h3>' + esc(t('how' + i + '_h')) + '</h3><p>' + esc(t('how' + i + '_p')) + '</p></li>'; }).join('') +
      '</ol></div></section>' +

      '<section class="section"><div class="wrap visit-grid"><div class="visit-photo" data-reveal="media"><img src="' + ui.img('interior') + '" alt="' + esc(alt.patio) + '" loading="lazy"></div>' +
      '<div data-reveal><h2>' + esc(t('home_visit_h')) + '</h2><p class="lead" style="margin-top:16px">' + esc(t('home_visit_p')) + '</p>' +
      '<div class="facts"><div>' + ui.icon('pin') + '<div><strong>' + esc(t('address')) + '</strong><span>' + esc(s.address) + '</span></div></div>' +
      '<div>' + ui.icon('clock') + '<div><strong>' + esc(t('hours')) + '</strong>' + ui.openLine() + '</div></div>' +
      '<div>' + ui.icon('chat') + '<div><strong>' + esc(t('whatsapp')) + '</strong><span>' + esc(s.whatsapp) + '</span></div></div></div>' +
      '<a class="btn" href="' + BASE + 'visita/">' + esc(t('directions')) + ui.icon('arrow') + '</a></div></div></section>';

    var rail = main.querySelector('.rail');
    var buttons = main.querySelectorAll('[data-rail]');
    function sync() {
      buttons[0].disabled = rail.scrollLeft < 8;
      buttons[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
    }
    Array.prototype.forEach.call(buttons, function (b) {
      b.addEventListener('click', function () {
        rail.scrollBy({ left: Number(b.getAttribute('data-rail')) * rail.clientWidth, behavior: 'smooth' });
      });
    });
    rail.addEventListener('scroll', sync, { passive: true });
    sync();
    return t('home_title');
  });
})();
