/* Avisos al estilo Sileo, escritos en JS puro: una píldora que baja, se abre
   para mostrar el detalle y se puede descartar deslizando hacia arriba. */
(function () {
  'use strict';
  var F = window.F504, s = F.i18n.s;
  var LIFE = 3600, LIFE_ACTION = 5600, MAX = 3;
  var ICONS = {
    ok: '<path d="M5 10.500l3.500 3.500L15 7"/>',
    info: '<path d="M10 9v5.500M10 5.800v.1"/>',
    error: '<path d="M10 5.500v6M10 14.400v.1"/>'
  };
  var live = {};
  var stack = document.createElement('section');
  stack.className = 'toasts';
  stack.setAttribute('aria-label', 'Avisos');
  stack.setAttribute('aria-live', 'polite');
  document.body.appendChild(stack);

  function dismiss(toast) {
    if (toast.gone) return;
    toast.gone = true;
    clearTimeout(toast.timer);
    if (toast.id && live[toast.id] === toast) delete live[toast.id];
    var el = toast.el;
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(function () { el.remove(); }, 260);
  }

  function arm(toast) {
    clearTimeout(toast.timer);
    toast.started = Date.now();
    toast.timer = setTimeout(function () { dismiss(toast); }, toast.left);
  }
  function hold(toast) {
    clearTimeout(toast.timer);
    toast.left = Math.max(1200, toast.left - (Date.now() - toast.started));
  }

  /* Deslizar hacia arriba para cerrar: basta un gesto rápido */
  function swipe(toast) {
    var el = toast.el, startY = null, dy = 0, t0 = 0;
    el.addEventListener('pointerdown', function (e) {
      if (startY !== null || e.target.closest('button, a')) return;
      startY = e.clientY;
      t0 = Date.now();
      dy = 0;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* puntero ya soltado */ }
      el.classList.add('is-drag');
      hold(toast);
    });
    el.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      var d = e.clientY - startY;
      dy = d < 0 ? d : Math.sqrt(d) * 2; /* hacia abajo ofrece resistencia */
      el.style.transform = 'translateY(' + dy + 'px)';
    });
    function end() {
      if (startY === null) return;
      startY = null;
      el.classList.remove('is-drag');
      el.style.transform = '';
      var speed = Math.abs(dy) / Math.max(1, Date.now() - t0);
      if (dy < -40 || (dy < -8 && speed > 0.11)) dismiss(toast);
      else arm(toast);
    }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /* opts: { title, text, type: 'ok'|'info'|'error', id, action: { label, href | run } } */
  function show(opts) {
    if (opts.id && live[opts.id]) dismiss(live[opts.id]);
    var type = opts.type || 'ok';
    var el = document.createElement('div');
    el.className = 'toast toast-' + type;
    if (type === 'error') el.setAttribute('role', 'alert');
    el.innerHTML = '<div class="toast-head"><span class="toast-icon" aria-hidden="true"><svg viewBox="0 0 20 20">' + ICONS[type] + '</svg></span>' +
      '<p class="toast-title"></p><button type="button" class="toast-close"><span aria-hidden="true">×</span></button></div>' +
      '<div class="toast-more"><div><p class="toast-text"></p></div></div>';
    el.querySelector('.toast-title').textContent = opts.title;
    el.querySelector('.toast-close').setAttribute('aria-label', s('Cerrar aviso', 'Dismiss'));

    var more = el.querySelector('.toast-more > div'), text = el.querySelector('.toast-text');
    if (opts.text) text.textContent = opts.text; else text.remove();

    var toast = { el: el, id: opts.id, left: opts.action ? LIFE_ACTION : LIFE };
    if (opts.action) {
      var act = document.createElement(opts.action.href ? 'a' : 'button');
      act.className = 'toast-action';
      act.textContent = opts.action.label;
      if (opts.action.href) act.href = opts.action.href; else act.type = 'button';
      act.addEventListener('click', function () {
        if (opts.action.run) opts.action.run();
        dismiss(toast);
      });
      more.appendChild(act);
    }
    if (!opts.text && !opts.action) el.querySelector('.toast-more').remove();

    el.querySelector('.toast-close').addEventListener('click', function () { dismiss(toast); });
    el.addEventListener('mouseenter', function () { hold(toast); });
    el.addEventListener('mouseleave', function () { arm(toast); });
    el.addEventListener('focusin', function () { hold(toast); });
    el.addEventListener('focusout', function () { arm(toast); });
    swipe(toast);

    stack.prepend(el);
    if (toast.id) live[toast.id] = toast;
    el.__toast = toast;
    var all = stack.querySelectorAll('.toast:not(.is-out)');
    for (var i = MAX; i < all.length; i++) dismiss(all[i].__toast);

    void el.offsetWidth; /* fija el estado inicial para que la transición corra */
    el.classList.add('is-in');
    arm(toast);
    return toast;
  }

  document.addEventListener('visibilitychange', function () {
    stack.querySelectorAll('.toast:not(.is-out)').forEach(function (el) {
      if (document.hidden) hold(el.__toast); else arm(el.__toast);
    });
  });

  F.toast = show;
})();
