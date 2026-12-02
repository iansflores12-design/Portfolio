/* Validación y pantalla de confirmación, común a pedido, reserva y eventos */
(function () {
  'use strict';
  var F = window.F504, s = F.i18n.s, esc = F.fmt.esc;

  function digits(v) { return String(v).replace(/\D/g, ''); }

  /* rules: { idDelCampo: función que devuelve el mensaje de error o '' } */
  function validate(rules) {
    var first = null;
    Object.keys(rules).forEach(function (id) {
      var field = document.getElementById(id), note = document.getElementById('e-' + id);
      var message = rules[id]();
      if (note) note.textContent = message;
      if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (message && !first) first = field;
    });
    if (first) {
      var focusable = first.matches('input,select,textarea') ? first : first.querySelector('input');
      if (focusable) focusable.focus();
    }
    return !first;
  }

  var check = {
    name: function (id) {
      return function () {
        return document.getElementById(id).value.trim().length < 2 ? s('Escriba su nombre', 'Enter your name') : '';
      };
    },
    phone: function (id) {
      return function () {
        var n = digits(document.getElementById(id).value);
        return n.length === 10 || (n.length === 11 && n[0] === '1') ? '' : s('Escriba un teléfono de 10 dígitos', 'Enter a 10-digit phone number');
      };
    }
  };

  /* Recuerda nombre y teléfono para la siguiente vez, solo en este navegador */
  function remember(nameId, phoneId) {
    var saved = F.store.read('me', {});
    var name = document.getElementById(nameId), phone = document.getElementById(phoneId);
    if (saved.name && !name.value) name.value = saved.name;
    if (saved.phone && !phone.value) phone.value = saved.phone;
  }
  function keep(name, phone) { F.store.write('me', { name: name, phone: phone }); }

  /* Confirmación con la vista previa del mensaje */
  function done(el, opts) {
    var link = F.shop.waLink(opts.message);
    el.innerHTML = '<div class="done">' +
      '<p><span class="code">' + esc(opts.code) + '</span></p>' +
      '<h1 tabindex="-1">' + opts.title + '</h1>' +
      '<p>' + opts.lead + '</p>' +
      '<div class="bubble">' + esc(opts.message) + '</div>' +
      '<div class="actions">' +
      '<a class="btn btn-primary" href="' + link + '" target="_blank" rel="noopener">' + s('Abrir en WhatsApp', 'Open in WhatsApp') + '</a>' +
      '<button type="button" class="btn btn-line" data-copy>' + s('Copiar mensaje', 'Copy message') + '</button>' +
      '</div>' +
      '<p class="hint">' + s('Demo: el número de WhatsApp es inventado, así que el mensaje no llega a nadie. Lo que acaba de guardar aparece en el ',
        'Demo: the WhatsApp number is made up, so the message reaches nobody. What you just saved shows up in the ') +
      '<a href="' + F.BASE + 'admin/' + opts.panel + '">' + s('panel del dueño', 'owner dashboard') + '</a>.</p>' +
      '<p><button type="button" class="btn btn-line btn-small" data-again>' + opts.again + '</button></p></div>';
    el.hidden = false;
    el.querySelector('[data-copy]').addEventListener('click', function () { F.copy(opts.message, s('Mensaje copiado', 'Message copied')); });
    el.querySelector('[data-again]').addEventListener('click', opts.onAgain);
    window.scrollTo(0, 0);
    el.querySelector('h1').focus({ preventScroll: true });
  }

  F.forms = { validate: validate, check: check, remember: remember, keep: keep, done: done };
})();
