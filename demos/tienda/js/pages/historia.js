(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, ui = MN.ui;
  var esc = ui.esc, BASE = store.BASE;

  MN.page(function (main) {
    var en = MN.i18n.lang === 'en';
    var alt = en
      ? { a: 'A potter checking a fired piece on a studio rack', b: 'Hands painting a clay piece with a brush', c: 'Bright shop room with white shelves of ceramics and plants', d: 'Wooden shelves full of unfired and glazed pottery' }
      : { a: 'Una ceramista revisando una pieza en la repisa del taller', b: 'Manos pintando una pieza de barro con pincel', c: 'Sala clara con repisas blancas de cerámica y plantas', d: 'Repisas de madera llenas de piezas de cerámica secando y esmaltadas' };
    var places = [['st_p1', 'taza-gres'], ['st_p2', 'tabla-pala'], ['st_p3', 'lino'], ['st_p4', 'vasos'], ['st_p5', 'molcajete']];

    main.innerHTML = ui.pageHead(t('st_title'), t('st_lead')) +
      '<img class="wide-photo" src="' + ui.img('repisas') + '" alt="' + esc(alt.d) + '">' +
      ui.row({ img: 'horno', alt: alt.a, title: t('st1_h'), text: t('st1_p') }) +
      ui.row({ flip: true, tone: 'dark', img: 'interior', alt: alt.c, title: t('st2_h'), text: t('st2_p') }) +
      ui.row({ tone: 'tint', img: 'taller-pintura', alt: alt.b, title: t('st3_h'), text: t('st3_p') }) +
      '<section class="section"><div class="wrap"><h2>' + esc(t('st_from')) + '</h2><p class="lead" style="margin-top:12px">' + esc(t('st_from_lead')) + '</p><ul class="places">' +
      places.map(function (p) {
        return '<li><img src="' + ui.img(p[1]) + '" alt="" loading="lazy"><strong>' + esc(t(p[0])) + '</strong><span>' + esc(t(p[0] + 'd')) + '</span></li>';
      }).join('') + '</ul></div></section>' +
      '<section class="quote"><div class="wrap"><p>' + esc(t('st_quote')) + '</p></div></section>' +
      '<section class="section"><div class="wrap visit-grid"><div class="visit-photo" data-reveal="media"><img src="' + ui.img('mesa-jarron') + '" alt="' + (en ? 'A white vase with branches on a table by a bright window' : 'Un jarrón blanco con ramas sobre una mesa junto a una ventana clara') + '" loading="lazy"></div>' +
      '<div data-reveal><h2>' + esc(t('st_cta_h')) + '</h2><p class="lead" style="margin:16px 0 24px">' + esc(t('st_cta_p')) + '</p>' +
      '<div class="actions"><a class="btn" href="' + BASE + 'visita/">' + esc(t('directions')) + ui.icon('arrow') + '</a><a class="btn btn-ghost" href="' + BASE + 'talleres/">' + esc(t('home_cta2')) + '</a></div></div></div></section>';
    return t('nav_story') + ' · Mercado Nopal';
  });
})();
