// Antes del primer pintado: idioma guardado (misma clave que ianf.tech) y clase "js".
(function () {
  var root = document.documentElement;
  var lang = null;
  try { lang = localStorage.getItem('lang'); } catch (e) {}
  var asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'en' || asked === 'es') { lang = asked; try { localStorage.setItem('lang', asked); } catch (e) {} }
  root.lang = lang === 'en' || lang === 'es' ? lang : (/^en/i.test(navigator.language) ? 'en' : 'es');
  root.classList.add('js');
  // Si el script principal fallara, que la página no quede oculta.
  setTimeout(function () { root.classList.add('traducido'); }, 1500);
})();
