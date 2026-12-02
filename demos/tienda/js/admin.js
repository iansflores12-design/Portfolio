/* Panel del dueño de la demo. Todo se guarda en localStorage de este navegador. */
(function () {
  'use strict';
  var MN = window.MN, store = MN.store, i18n = MN.i18n, pick = i18n.pick, ui = MN.ui;
  var esc = ui.esc, BASE = store.BASE;

  var D = {
    es: {
      panel: 'Panel de la tienda', viewShop: 'Ver la tienda', reset: 'Restablecer demo', resetAsk: '¿Borrar los cambios, pedidos y carrito de esta demo en este navegador?', resetDone: 'Demo restablecida',
      note: 'Demo ficticia de Tree. En un sitio real este panel pide contraseña; aquí los cambios se quedan en este navegador.',
      tProducts: 'Productos', tWorkshops: 'Talleres', tOrders: 'Pedidos', tShop: 'Tienda',
      pLead: 'Precio, existencias y qué sale en la portada. Lo que edites aquí cambia en la tienda.',
      newPiece: 'Nueva pieza', total: 'piezas', published: 'publicadas', out: 'agotadas', low: 'con 3 o menos', search: 'Buscar pieza', allCats: 'Todas las categorías',
      thPiece: 'Pieza', thPrice: 'Precio (USD)', thStock: 'Existencias', thPub: 'Publicada', thHome: 'Portada', thEdit: 'Editar', edit: 'Editar',
      none: 'No hay piezas con ese filtro', saved: 'Guardado', saveFail: 'No se pudo guardar: el navegador está lleno. Quita fotos subidas.',
      editTitle: 'Editar pieza', newTitle: 'Nueva pieza', nameEs: 'Nombre en español', nameEn: 'Nombre en inglés', cat: 'Categoría', price: 'Precio (USD)', stock: 'Existencias',
      descEs: 'Descripción en español', descEn: 'Descripción en inglés', matEs: 'Material (español)', matEn: 'Material (inglés)', sizeEs: 'Medida (español)', sizeEn: 'Medida (inglés)', careEs: 'Cuidado (español)', careEn: 'Cuidado (inglés)', origEs: 'Origen (español)', origEn: 'Origen (inglés)',
      photo: 'Foto', upload: 'Subir foto desde tu equipo', uploaded: 'Foto subida', badImg: 'Ese archivo no es una imagen que se pueda leer',
      save: 'Guardar', cancel: 'Cancelar', del: 'Borrar pieza', deleted: 'Pieza borrada', undo: 'Deshacer', onHome: 'sale en la portada', offHome: 'ya no sale en la portada', orderGone: 'Pedido quitado', needName: 'Falta el nombre en español',
      wLead: 'Precio, cupo y día de cada taller. Las fechas se calculan solas.', day: 'Día', time: 'Hora', wprice: 'Precio por persona', spots: 'Lugares libres', seats: 'Cupo total', hours: 'Duración (horas)',
      oLead: 'Los mensajes que se preparan desde el carrito de esta demo.', oEmpty: 'Todavía no hay pedidos. Arma uno en la tienda y aparece aquí.', oMake: 'Ir al catálogo', status: 'Estado',
      s_nuevo: 'Nuevo', s_confirmado: 'Confirmado', s_listo: 'Listo para recoger', s_entregado: 'Entregado', pickup: 'Recoge en tienda', delivery: 'Entrega local', remove: 'Quitar', oTotal: 'Total',
      shLead: 'Datos que se ven en toda la web.', contact: 'Contacto', wa: 'WhatsApp', email: 'Correo', address: 'Dirección', fee: 'Costo de entrega local (USD)', noticeEs: 'Mensaje en el pie (español)', noticeEn: 'Mensaje en el pie (inglés)',
      hoursH: 'Horario', opens: 'Abre', closes: 'Cierra', closed: 'Cerrado', saveShop: 'Guardar datos', badHours: 'La hora de cierre debe ser después de la de apertura'
    },
    en: {
      panel: 'Shop panel', viewShop: 'View shop', reset: 'Reset demo', resetAsk: 'Delete this demo’s edits, orders and cart in this browser?', resetDone: 'Demo reset',
      note: 'Fictional demo by Tree. A real site would ask for a password; here changes stay in this browser.',
      tProducts: 'Products', tWorkshops: 'Workshops', tOrders: 'Orders', tShop: 'Shop',
      pLead: 'Price, stock and what shows on the home page. Edits here change the shop.',
      newPiece: 'New piece', total: 'pieces', published: 'published', out: 'sold out', low: 'with 3 or fewer', search: 'Search pieces', allCats: 'All categories',
      thPiece: 'Piece', thPrice: 'Price (USD)', thStock: 'Stock', thPub: 'Published', thHome: 'Home page', thEdit: 'Edit', edit: 'Edit',
      none: 'No pieces match that filter', saved: 'Saved', saveFail: 'Could not save: browser storage is full. Remove uploaded photos.',
      editTitle: 'Edit piece', newTitle: 'New piece', nameEs: 'Name in Spanish', nameEn: 'Name in English', cat: 'Category', price: 'Price (USD)', stock: 'Stock',
      descEs: 'Description in Spanish', descEn: 'Description in English', matEs: 'Material (Spanish)', matEn: 'Material (English)', sizeEs: 'Size (Spanish)', sizeEn: 'Size (English)', careEs: 'Care (Spanish)', careEn: 'Care (English)', origEs: 'Origin (Spanish)', origEn: 'Origin (English)',
      photo: 'Photo', upload: 'Upload a photo from your device', uploaded: 'Uploaded photo', badImg: 'That file is not an image we can read',
      save: 'Save', cancel: 'Cancel', del: 'Delete piece', deleted: 'Piece deleted', undo: 'Undo', onHome: 'shows on the home page', offHome: 'removed from the home page', orderGone: 'Order removed', needName: 'The Spanish name is missing',
      wLead: 'Price, spots and day of each workshop. Dates are calculated for you.', day: 'Day', time: 'Time', wprice: 'Price per person', spots: 'Open spots', seats: 'Total seats', hours: 'Length (hours)',
      oLead: 'Messages prepared from this demo’s cart.', oEmpty: 'No orders yet. Build one in the shop and it shows up here.', oMake: 'Go to the shop', status: 'Status',
      s_nuevo: 'New', s_confirmado: 'Confirmed', s_listo: 'Ready for pickup', s_entregado: 'Delivered', pickup: 'Shop pickup', delivery: 'Local delivery', remove: 'Remove', oTotal: 'Total',
      shLead: 'Details shown across the site.', contact: 'Contact', wa: 'WhatsApp', email: 'Email', address: 'Address', fee: 'Local delivery fee (USD)', noticeEs: 'Footer message (Spanish)', noticeEn: 'Footer message (English)',
      hoursH: 'Hours', opens: 'Opens', closes: 'Closes', closed: 'Closed', saveShop: 'Save details', badHours: 'Closing time must be after opening time'
    }
  };
  function a(k) { return D[i18n.lang][k] || k; }

  var tab = ['productos', 'talleres', 'pedidos', 'tienda'].indexOf(location.hash.slice(1)) > -1 ? location.hash.slice(1) : 'productos';
  var filter = { q: '', cat: '' };
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1.1 5.8-5.3-2.9-5.3 2.9 1.1-5.8-4.3-4.1 5.9-.8Z"/></svg>';

  function notify(ok, text, img) {
    ui.toast(ok ? a('saved') : a('saveFail'), { text: ok ? text : '', img: ok ? img : '', error: !ok });
  }

  function persist(text, img) {
    var ok = store.save();
    notify(ok, text, img);
    return ok;
  }

  function plain(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function num(v, fallback) { var n = parseFloat(v); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : fallback; }
  function field(id, label, input, span) { return '<div class="field' + (span ? ' span' : '') + '"><label for="' + id + '">' + esc(label) + '</label>' + input + '</div>'; }
  function input(id, value, attrs) { return '<input class="input" id="' + id + '" value="' + esc(value) + '" ' + (attrs || '') + '>'; }

  /* ---------- productos ---------- */
  function stats() {
    var p = store.products;
    return [[p.length, 'total'], [p.filter(function (x) { return x.published; }).length, 'published'],
      [p.filter(function (x) { return x.stock <= 0; }).length, 'out'], [p.filter(function (x) { return x.stock > 0 && x.stock <= 3; }).length, 'low']]
      .map(function (s) { return '<div class="stat"><b>' + s[0] + '</b><span>' + esc(a(s[1])) + '</span></div>'; }).join('');
  }

  function rows() {
    var q = plain(filter.q.trim());
    var list = store.products.filter(function (p) {
      return (!filter.cat || p.cat === filter.cat) && (!q || plain(p.name.es + ' ' + p.name.en).indexOf(q) !== -1);
    });
    if (!list.length) return '<div class="ad-empty"><p>' + esc(a('none')) + '</p></div>';
    return '<table><thead><tr><th>' + esc(a('thPiece')) + '</th><th>' + esc(a('thPrice')) + '</th><th>' + esc(a('thStock')) + '</th><th>' + esc(a('thPub')) + '</th><th>' + esc(a('thHome')) + '</th><th><span class="sr">' + esc(a('thEdit')) + '</span></th></tr></thead><tbody>' +
      list.map(function (p) {
        var name = pick(p.name);
        var c = store.category(p.cat);
        var cell = function (label, html) { return '<td><span class="m-label" aria-hidden="true">' + esc(label) + '</span>' + html + '</td>'; };
        return '<tr data-id="' + esc(p.id) + '"><td><div class="p-cell"><img src="' + esc(ui.img(p.img)) + '" alt="" loading="lazy"><div><strong>' + esc(name) + '</strong><span>' + esc(c ? pick(c) : '') + '</span></div></div></td>' +
          cell(a('thPrice'), '<input class="input num" type="number" min="0" step="0.5" inputmode="decimal" data-f="price" value="' + p.price + '" aria-label="' + esc(a('thPrice') + ': ' + name) + '">') +
          cell(a('thStock'), '<input class="input num" type="number" min="0" step="1" inputmode="numeric" data-f="stock" value="' + p.stock + '" aria-label="' + esc(a('thStock') + ': ' + name) + '">') +
          cell(a('thPub'), '<span class="switch"><input type="checkbox" data-f="published"' + (p.published ? ' checked' : '') + ' aria-label="' + esc(a('thPub') + ': ' + name) + '"><i></i></span>') +
          cell(a('thHome'), '<button type="button" class="star" data-star aria-pressed="' + p.featured + '" aria-label="' + esc(a('thHome') + ': ' + name) + '">' + STAR + '</button>') +
          '<td><button type="button" class="edit" data-edit="' + esc(p.id) + '">' + esc(a('edit')) + '<span class="sr"> ' + esc(name) + '</span></button></td></tr>';
      }).join('') + '</tbody></table>';
  }

  function productsView(box) {
    box.innerHTML = '<div class="ad-head"><div><h1>' + esc(a('tProducts')) + '</h1><p>' + esc(a('pLead')) + '</p></div><button type="button" class="btn" data-new>' + ui.icon('plus') + esc(a('newPiece')) + '</button></div>' +
      '<div class="stats" data-stats>' + stats() + '</div>' +
      '<div class="ad-filters"><div class="searchbox">' + ui.icon('search') + '<label class="sr" for="aq">' + esc(a('search')) + '</label><input class="input" type="search" id="aq" placeholder="' + esc(a('search')) + '" value="' + esc(filter.q) + '"></div>' +
      '<label class="sr" for="acat">' + esc(a('cat')) + '</label><select class="input" id="acat"><option value="">' + esc(a('allCats')) + '</option>' +
      store.categories.map(function (c) { return '<option value="' + c.id + '"' + (filter.cat === c.id ? ' selected' : '') + '>' + esc(pick(c)) + '</option>'; }).join('') + '</select></div>' +
      '<div class="panel table" data-rows>' + rows() + '</div>';

    var list = box.querySelector('[data-rows]');
    var refresh = function () { box.querySelector('[data-stats]').innerHTML = stats(); };
    box.querySelector('#aq').addEventListener('input', function (e) { filter.q = e.target.value; list.innerHTML = rows(); });
    box.querySelector('#acat').addEventListener('change', function (e) { filter.cat = e.target.value; list.innerHTML = rows(); });
    list.addEventListener('change', function (e) {
      var f = e.target.getAttribute('data-f');
      if (!f) return;
      var p = store.product(e.target.closest('tr').getAttribute('data-id'));
      if (f === 'published') p.published = e.target.checked;
      else {
        var v = num(e.target.value, p[f]);
        p[f] = f === 'stock' ? Math.floor(v) : v;
        e.target.value = p[f];
      }
      persist(pick(p.name) + (f === 'price' ? ' · ' + ui.money(p.price) : f === 'stock' ? ' · ' + a('stock').toLowerCase() + ' ' + p.stock : ''), ui.img(p.img));
      refresh();
    });
    box.addEventListener('click', function (e) {
      var star = e.target.closest('[data-star]');
      if (star) {
        var p = store.product(star.closest('tr').getAttribute('data-id'));
        p.featured = !p.featured;
        star.setAttribute('aria-pressed', String(p.featured));
        persist(pick(p.name) + ' · ' + a(p.featured ? 'onHome' : 'offHome'), ui.img(p.img));
        return;
      }
      var edit = e.target.closest('[data-edit]');
      if (edit) editor(store.product(edit.getAttribute('data-edit')));
      else if (e.target.closest('[data-new]')) editor(null);
    });
  }

  /* Reduce la foto antes de guardarla para no llenar el navegador */
  function shrink(file, done, fail) {
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function () {
      var side = Math.min(im.width, im.height);
      var size = Math.min(800, side);
      var c = document.createElement('canvas');
      c.width = c.height = size;
      c.getContext('2d').drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      done(c.toDataURL('image/jpeg', 0.8));
    };
    im.onerror = function () { URL.revokeObjectURL(url); fail(); };
    im.src = url;
  }

  function editor(p) {
    var isNew = !p;
    var empty = { es: '', en: '' };
    var v = p || { cat: filter.cat || 'mesa', img: 'set-azul', price: 0, stock: 1, featured: false, published: true, name: empty, desc: empty, material: empty, size: empty, care: empty, origin: empty };
    var photos = [];
    store.products.map(function (x) { return x.img; }).concat(['portada']).forEach(function (n) {
      if (n && n.indexOf('data:') !== 0 && photos.indexOf(n) === -1) photos.push(n);
    });
    var chosen = v.img;
    var pair = function (key, esLabel, enLabel) {
      return field('e-' + key + '-es', a(esLabel), input('e-' + key + '-es', v[key].es)) + field('e-' + key + '-en', a(enLabel), input('e-' + key + '-en', v[key].en));
    };
    var area = function (id, label, value) { return field(id, label, '<textarea class="input" id="' + id + '">' + esc(value) + '</textarea>', true); };

    var d = document.createElement('dialog');
    d.className = 'editor';
    d.setAttribute('aria-labelledby', 'ed-title');
    d.innerHTML = '<form method="dialog" novalidate><div class="sheet-head span"><h2 id="ed-title">' + esc(a(isNew ? 'newTitle' : 'editTitle')) + '</h2><button type="button" class="icon-btn" data-close aria-label="' + esc(a('cancel')) + '">' + ui.icon('close') + '</button></div>' +
      pair('name', 'nameEs', 'nameEn') +
      field('e-cat', a('cat'), '<select class="input" id="e-cat">' + store.categories.map(function (c) { return '<option value="' + c.id + '"' + (v.cat === c.id ? ' selected' : '') + '>' + esc(pick(c)) + '</option>'; }).join('') + '</select>', true) +
      field('e-price', a('price'), input('e-price', v.price, 'type="number" min="0" step="0.5"')) +
      field('e-stock', a('stock'), input('e-stock', v.stock, 'type="number" min="0" step="1"')) +
      '<fieldset class="span"><legend class="field-label">' + esc(a('photo')) + '</legend><div class="photos">' +
      photos.map(function (n) { return '<label><input type="radio" name="photo" value="' + esc(n) + '"' + (n === chosen ? ' checked' : '') + ' aria-label="' + esc(n.replace(/-/g, ' ')) + '"><img src="' + esc(ui.img(n)) + '" alt="" loading="lazy"></label>'; }).join('') +
      '</div><div class="upload"><input type="file" id="e-file" accept="image/*"><label for="e-file">' + esc(a('upload')) + '</label><span data-up>' + (chosen.indexOf('data:') === 0 ? esc(a('uploaded')) : '') + '</span></div></fieldset>' +
      area('e-desc-es', a('descEs'), v.desc.es) + area('e-desc-en', a('descEn'), v.desc.en) +
      pair('material', 'matEs', 'matEn') + pair('size', 'sizeEs', 'sizeEn') + pair('care', 'careEs', 'careEn') + pair('origin', 'origEs', 'origEn') +
      '<p class="error span" hidden></p><div class="editor-actions span">' + (isNew ? '' : '<button type="button" class="btn btn-danger" data-del>' + ui.icon('trash') + esc(a('del')) + '</button>') +
      '<button type="button" class="btn btn-ghost" data-close>' + esc(a('cancel')) + '</button><button type="submit" class="btn">' + esc(a('save')) + '</button></div></form>';
    var q = function (s) { return d.querySelector(s); };
    var fail = function (msg) { var e = q('.error'); e.textContent = msg; e.hidden = false; };
    d.addEventListener('change', function (e) {
      if (e.target.name === 'photo') { chosen = e.target.value; q('[data-up]').textContent = ''; }
      if (e.target.id === 'e-file' && e.target.files[0]) {
        shrink(e.target.files[0], function (data) {
          chosen = data;
          Array.prototype.forEach.call(d.querySelectorAll('input[name="photo"]'), function (r) { r.checked = false; });
          q('[data-up]').innerHTML = '<img src="' + data + '" alt="' + esc(a('uploaded')) + '" width="56" height="56" style="border-radius:5px">';
        }, function () { fail(a('badImg')); });
      }
    });
    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-del]')) {
        var at = store.products.indexOf(p);
        store.products.splice(at, 1);
        store.save();
        d.close();
        ui.repaint();
        ui.toast(a('deleted'), {
          text: pick(p.name), img: ui.img(p.img), label: a('undo'),
          onAction: function () { store.products.splice(at, 0, p); store.save(); ui.repaint(); }
        });
      }
    });
    q('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEs = q('#e-name-es').value.trim();
      if (!nameEs) { fail(a('needName')); q('#e-name-es').focus(); return; }
      var target = p || {};
      var both = function (key) {
        var es = q('#e-' + key + '-es').value.trim();
        return { es: es, en: q('#e-' + key + '-en').value.trim() || es };
      };
      ['name', 'desc', 'material', 'size', 'care', 'origin'].forEach(function (k) { target[k] = both(k); });
      target.cat = q('#e-cat').value;
      target.price = num(q('#e-price').value, v.price);
      target.stock = Math.floor(num(q('#e-stock').value, v.stock));
      target.img = chosen;
      if (isNew) {
        target.id = (plain(nameEs).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pieza') + '-' + Date.now().toString(36).slice(-4);
        target.featured = false;
        target.published = true;
        store.products.unshift(target);
      }
      var ok = store.save();
      d.close();
      ui.repaint();
      notify(ok, pick(target.name), ui.img(target.img));
    });
    ui.modal(d);
  }

  /* ---------- talleres ---------- */
  function workshopsView(box) {
    var days = MN.i18n.t('days');
    box.innerHTML = '<div class="ad-head"><div><h1>' + esc(a('tWorkshops')) + '</h1><p>' + esc(a('wLead')) + '</p></div></div><div class="cards">' +
      store.workshops.map(function (w) {
        var id = function (k) { return 'w-' + w.id + '-' + k; };
        var n = function (k, label, step) { return field(id(k), a(label), input(id(k), w[k], 'type="number" min="0" step="' + step + '" data-w="' + k + '"')); };
        return '<section class="box" data-id="' + esc(w.id) + '"><div class="ws-head"><img src="' + ui.img(w.img) + '" alt=""><h2>' + esc(pick(w.name)) + '</h2></div><div class="box-fields">' +
          field(id('weekday'), a('day'), '<select class="input" id="' + id('weekday') + '" data-w="weekday">' + days.map(function (d, i) { return '<option value="' + i + '"' + (w.weekday === i ? ' selected' : '') + '>' + esc(d) + '</option>'; }).join('') + '</select>') +
          field(id('time'), a('time'), input(id('time'), w.time, 'type="time" data-w="time"')) +
          n('price', 'wprice', 1) + n('hours', 'hours', 0.5) + n('spots', 'spots', 1) + n('seats', 'seats', 1) + '</div></section>';
      }).join('') + '</div>';
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-w');
      if (!k) return;
      var w = store.workshop(e.target.closest('[data-id]').getAttribute('data-id'));
      if (k === 'time') w.time = e.target.value || w.time;
      else {
        w[k] = num(e.target.value, w[k]);
        if (k === 'spots' || k === 'seats' || k === 'weekday') w[k] = Math.floor(w[k]);
      }
      w.spots = Math.min(w.spots, w.seats);
      box.querySelector('#w-' + w.id + '-spots').value = w.spots;
      e.target.value = w[k];
      persist(pick(w.name), ui.img(w.img));
    });
  }

  /* ---------- pedidos ---------- */
  function ordersView(box) {
    var list = store.orders();
    box.innerHTML = '<div class="ad-head"><div><h1>' + esc(a('tOrders')) + '</h1><p>' + esc(a('oLead')) + '</p></div></div>' +
      (!list.length ? '<div class="panel ad-empty"><p>' + esc(a('oEmpty')) + '</p><a class="btn" href="' + BASE + 'catalogo/">' + esc(a('oMake')) + '</a></div>' :
        '<div class="cards">' + list.map(function (o, i) {
          return '<section class="box order-box" data-i="' + i + '"><header><div><h2>' + esc(o.name) + '</h2><span>' + esc(o.id) + ' · ' + esc(ui.fmtDate(new Date(o.at), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })) + ' · ' + esc(a(o.mode === 'delivery' ? 'delivery' : 'pickup')) + '</span></div>' +
            '<label class="sr" for="st-' + i + '">' + esc(a('status')) + '</label><select class="input" id="st-' + i + '" data-status>' + ['nuevo', 'confirmado', 'listo', 'entregado'].map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + esc(a('s_' + s)) + '</option>'; }).join('') + '</select></header>' +
            '<ul>' + o.lines.map(function (l) { return '<li><span>' + Number(l.qty) + ' × ' + esc(pick(l.name)) + '</span><span>' + ui.money(l.qty * l.price) + '</span></li>'; }).join('') + '</ul>' +
            (o.note ? '<p class="fine" style="margin-bottom:10px">' + esc(o.note) + '</p>' : '') +
            '<div class="order-total"><span>' + esc(a('oTotal')) + '</span><span>' + ui.money(o.total) + '</span></div>' +
            '<button type="button" class="edit" data-drop style="margin-top:12px">' + esc(a('remove')) + '</button></section>';
        }).join('') + '</div>');
    box.addEventListener('change', function (e) {
      if (!e.target.hasAttribute('data-status')) return;
      list[Number(e.target.closest('[data-i]').getAttribute('data-i'))].status = e.target.value;
      store.saveOrders(list);
      ui.toast(a('saved'), { text: e.target.options[e.target.selectedIndex].text });
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-drop]');
      if (!b) return;
      var at = Number(b.closest('[data-i]').getAttribute('data-i'));
      var gone = list.splice(at, 1)[0];
      store.saveOrders(list);
      ui.repaint();
      ui.toast(a('orderGone'), {
        text: gone.name + ' · ' + ui.money(gone.total), label: a('undo'),
        onAction: function () { var l = store.orders(); l.splice(at, 0, gone); store.saveOrders(l); ui.repaint(); }
      });
    });
  }

  /* ---------- tienda ---------- */
  function hhmm(h) { return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0'); }
  function hnum(s) { var p = String(s).split(':'); return Number(p[0]) + Number(p[1] || 0) / 60; }

  function shopView(box) {
    var s = store.settings;
    var days = MN.i18n.t('days');
    box.innerHTML = '<div class="ad-head"><div><h1>' + esc(a('tShop')) + '</h1><p>' + esc(a('shLead')) + '</p></div></div><form novalidate><div class="cards">' +
      '<section class="box"><h2>' + esc(a('contact')) + '</h2><div class="box-fields">' +
      field('s-wa', a('wa'), input('s-wa', s.whatsapp, 'type="tel"')) + field('s-email', a('email'), input('s-email', s.email, 'type="email"')) +
      field('s-address', a('address'), input('s-address', s.address), true) + field('s-fee', a('fee'), input('s-fee', s.delivery, 'type="number" min="0" step="1"'), true) +
      field('s-nes', a('noticeEs'), input('s-nes', s.notice.es), true) + field('s-nen', a('noticeEn'), input('s-nen', s.notice.en), true) + '</div></section>' +
      '<section class="box"><h2>' + esc(a('hoursH')) + '</h2><div class="hours-edit">' + [1, 2, 3, 4, 5, 6, 0].map(function (d) {
        var h = s.hours[d];
        return '<div data-day="' + d + '"><strong>' + esc(days[d]) + '</strong>' +
          '<input class="input" type="time" data-open value="' + hhmm(h ? h[0] : 11) + '"' + (h ? '' : ' disabled') + ' aria-label="' + esc(a('opens') + ' ' + days[d]) + '">' +
          '<input class="input" type="time" data-close-at value="' + hhmm(h ? h[1] : 19) + '"' + (h ? '' : ' disabled') + ' aria-label="' + esc(a('closes') + ' ' + days[d]) + '">' +
          '<label class="check"><input type="checkbox" data-closed' + (h ? '' : ' checked') + '>' + esc(a('closed')) + '</label></div>';
      }).join('') + '</div></section></div><p class="error" hidden style="margin-top:12px"></p><p style="margin-top:20px"><button type="submit" class="btn">' + esc(a('saveShop')) + '</button></p></form>';

    var form = box.querySelector('form');
    form.addEventListener('change', function (e) {
      if (!e.target.hasAttribute('data-closed')) return;
      var row = e.target.closest('[data-day]');
      row.querySelector('[data-open]').disabled = row.querySelector('[data-close-at]').disabled = e.target.checked;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var hours = s.hours.slice();
      var bad = false;
      Array.prototype.forEach.call(form.querySelectorAll('[data-day]'), function (row) {
        var d = Number(row.getAttribute('data-day'));
        if (row.querySelector('[data-closed]').checked) { hours[d] = null; return; }
        var o = hnum(row.querySelector('[data-open]').value), c = hnum(row.querySelector('[data-close-at]').value);
        if (!(c > o)) bad = true;
        hours[d] = [o, c];
      });
      var err = form.querySelector('.error');
      err.hidden = !bad;
      if (bad) { err.textContent = a('badHours'); return; }
      var val = function (id) { return form.querySelector(id).value.trim(); };
      s.whatsapp = val('#s-wa') || s.whatsapp;
      s.email = val('#s-email');
      s.address = val('#s-address') || s.address;
      s.delivery = num(val('#s-fee'), s.delivery);
      s.notice = { es: val('#s-nes'), en: val('#s-nen') };
      s.hours = hours;
      persist(a('contact') + ' · ' + a('hoursH'));
    });
  }

  var VIEWS = { productos: ['tProducts', productsView], talleres: ['tWorkshops', workshopsView], pedidos: ['tOrders', ordersView], tienda: ['tShop', shopView] };

  MN.page(function (main) {
    var orders = store.orders().filter(function (o) { return o.status === 'nuevo'; }).length;
    main.innerHTML = '<p class="ad-note">' + esc(a('note')) + ' <a href="/agencia/">' + esc(MN.i18n.t('demoLink')) + '</a></p>' +
      '<header class="ad-top"><div class="wrap">' + ui.brand() + '<div class="ad-tools"><a href="' + BASE + '">' + esc(a('viewShop')) + '</a>' +
      '<button type="button" data-reset>' + esc(a('reset')) + '</button>' +
      '<div class="lang" role="group" aria-label="' + esc(MN.i18n.t('lang')) + '">' + ['es', 'en'].map(function (l) { return '<button type="button" data-lang="' + l + '" aria-pressed="' + (i18n.lang === l) + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div></div></div></header>' +
      '<nav class="ad-tabs"><div class="wrap" role="tablist" aria-label="' + esc(a('panel')) + '">' + Object.keys(VIEWS).map(function (k) {
        return '<button type="button" role="tab" id="tab-' + k + '" aria-controls="ad-view" aria-selected="' + (k === tab) + '" data-tab="' + k + '">' + esc(a(VIEWS[k][0])) + (k === 'pedidos' && orders ? '<span class="n">' + orders + '</span>' : '') + '</button>';
      }).join('') + '</div></nav><div class="wrap ad-body" id="ad-view" role="tabpanel" aria-labelledby="tab-' + tab + '"></div>';

    VIEWS[tab][1](main.querySelector('#ad-view'));

    main.querySelector('.ad-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      tab = b.getAttribute('data-tab');
      history.replaceState(null, '', '#' + tab);
      ui.repaint();
      document.getElementById('tab-' + tab).focus();
    });
    main.querySelector('[data-reset]').addEventListener('click', function () {
      if (!window.confirm(a('resetAsk'))) return;
      store.reset();
      ui.repaint();
      ui.toast(a('resetDone'));
    });
    return a('panel') + ' · Mercado Nopal';
  });
})();
