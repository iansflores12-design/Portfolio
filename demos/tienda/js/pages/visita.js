(function () {
  'use strict';
  var MN = window.MN, store = MN.store, t = MN.i18n.t, ui = MN.ui;
  var esc = ui.esc;

  /* Mapa dibujado a mano de una dirección inventada; no carga nada de fuera */
  function map() {
    var txt = function (x, y, s, extra) { return '<text x="' + x + '" y="' + y + '" ' + (extra || '') + '>' + esc(s) + '</text>'; };
    var blocks = [[24, 24, 126, 96], [190, 24, 150, 96], [380, 24, 118, 96], [24, 160, 126, 110], [380, 160, 118, 110], [24, 310, 126, 66], [190, 310, 150, 66], [380, 310, 118, 66]];
    return '<svg class="map" viewBox="0 0 640 400" role="img" aria-label="' + esc(t('map_alt')) + '" font-family="Instrument Sans, system-ui, sans-serif" font-size="13" fill="#444a62">' +
      '<rect width="640" height="400" fill="#ebe5d6"/>' +
      blocks.map(function (b) { return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="6" fill="#ddd5c2"/>'; }).join('') +
      '<rect x="190" y="160" width="150" height="110" rx="6" fill="#d3d9c4"/>' +
      '<g fill="#8f9f7d"><circle cx="212" cy="184" r="10"/><circle cx="236" cy="246" r="13"/><circle cx="312" cy="182" r="12"/><circle cx="300" cy="244" r="9"/></g>' +
      '<path d="M540 0C520 80 600 130 566 210S520 330 560 400" fill="none" stroke="#b3bfe0" stroke-width="30"/>' +
      '<g stroke="#fff" stroke-width="24" fill="none"><path d="M0 140H520M0 290H524M170 0V400M360 0V400"/></g>' +
      '<g font-weight="600">' + txt(26, 145, 'Paseo del Comal') + txt(196, 295, 'C. Mezquite') + txt(0, 0, 'C. Ocotillo', 'transform="translate(175 96) rotate(-90)"') + txt(0, 0, 'C. Pitaya', 'transform="translate(365 256) rotate(-90)"') + '</g>' +
      txt(246, 220, t('map_park'), 'fill="#4a5a3a"') + txt(0, 0, t('map_river'), 'transform="translate(572 250) rotate(-72)" fill="#28336b"') +
      '<rect x="296" y="40" width="40" height="40" rx="5" fill="#f4f0e6" stroke="#444a62" stroke-dasharray="4 3"/>' + txt(316, 65, 'P', 'text-anchor="middle" font-weight="700" font-size="16"') + txt(316, 98, t('map_parking'), 'text-anchor="middle"') +
      '<g><rect x="192" y="92" width="58" height="30" rx="4" fill="#28336b"/><path d="M221 128c0 0-18-17-18-31a18 18 0 0 1 36 0c0 14-18 31-18 31Z" fill="#c4562f" transform="translate(0 -30)"/><circle cx="221" cy="67" r="6.5" fill="#fff"/></g>' +
      '<g><rect x="184" y="14" width="112" height="26" rx="5" fill="#1b2036"/>' + txt(240, 31.5, t('map_here'), 'text-anchor="middle" fill="#f4f0e6" font-weight="600"') + '</g>' +
      '</svg>';
  }

  MN.page(function (main) {
    var s = store.settings;
    var en = MN.i18n.lang === 'en';
    var fact = function (ico, title, body) { return '<div>' + ui.icon(ico) + '<div><strong>' + esc(title) + '</strong>' + body + '</div></div>'; };

    main.innerHTML = ui.pageHead(t('vi_title'), t('vi_lead')) +
      '<div class="wrap vi-grid"><div>' +
      '<div class="facts">' + fact('pin', t('address'), '<span>' + esc(s.address) + '</span>') +
      fact('chat', t('whatsapp'), '<span>' + esc(s.whatsapp) + '</span><br><span>' + esc(s.email) + '</span>') +
      fact('truck', t('parking'), '<p>' + esc(t('parking_p')) + '</p>') +
      fact('check', t('access'), '<p>' + esc(t('access_p')) + '</p>') + '</div>' +
      '<h2>' + esc(t('hours')) + '</h2><p style="margin-bottom:8px">' + ui.openLine() + '</p>' + ui.hoursList() + '</div>' +
      '<div>' + map() + '<p class="map-note">' + esc(t('map_note')) + '</p>' +
      '<img class="vi-photo" src="' + ui.img('piezas') + '" alt="' + (en ? 'Two small matte vases on linen in afternoon light' : 'Dos jarrones mate pequeños sobre lino con luz de tarde') + '" loading="lazy"></div></div>' +

      '<section class="section section-tint" id="escribenos"><div class="wrap two"><div><h2>' + esc(t('write')) + '</h2><p>' + esc(t('write_p')) + '</p></div>' +
      '<form class="contact-form" novalidate>' +
      '<div class="field"><label for="c-name">' + esc(t('name')) + '</label><input class="input" id="c-name" autocomplete="name"><p class="error" id="ce-name" hidden>' + esc(t('name_err')) + '</p></div>' +
      '<div class="field"><label for="c-topic">' + esc(t('topic')) + '</label><select class="input" id="c-topic">' +
      ['topic_piece', 'topic_big', 'topic_ws', 'topic_other'].map(function (k) { return '<option>' + esc(t(k)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field span"><label for="c-msg">' + esc(t('message')) + '</label><textarea class="input" id="c-msg"></textarea><p class="error" id="ce-msg" hidden>' + esc(t('message_err')) + '</p></div>' +
      '<div class="span"><button type="submit" class="btn">' + ui.icon('chat') + esc(t('send')) + '</button></div></form></div></section>' +

      '<section class="section"><div class="wrap two"><div><h2>' + esc(t('faq')) + '</h2></div>' +
      ui.faq([['vi_q1', 'vi_a1'], ['vi_q2', 'vi_a2'], ['vi_q3', 'vi_a3'], ['vi_q4', 'vi_a4']]) + '</div></section>';

    var form = main.querySelector('.contact-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      ['name', 'msg'].forEach(function (k) {
        var input = form.querySelector('#c-' + k);
        var missing = !input.value.trim();
        form.querySelector('#ce-' + k).hidden = !missing;
        if (missing) { input.setAttribute('aria-invalid', 'true'); bad = bad || input; }
        else input.removeAttribute('aria-invalid');
      });
      if (bad) { bad.focus(); return; }
      ui.whatsapp('Mercado Nopal, ' + form.querySelector('#c-topic').value.toLowerCase() + '.\n\n' + form.querySelector('#c-msg').value.trim() + '\n\n' + t('msg_name') + ': ' + form.querySelector('#c-name').value.trim());
    });
    return t('nav_visit') + ' · Mercado Nopal';
  });
})();
