// Corre antes del primer pintado: tema e idioma guardados, y la analítica en cola.
(function () {
  var root = document.documentElement;
  var theme = null, lang = null;
  try { theme = localStorage.getItem('theme'); lang = localStorage.getItem('lang'); } catch (e) {}
  var light = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches;
  root.dataset.theme = theme || (light ? 'light' : 'dark');
  var asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'en' || asked === 'es') { try { localStorage.setItem('lang', asked); } catch (e) {} }
  // Páginas con una dirección por idioma (data-alt): manda la dirección. Solo se salta a la otra si la
  // persona ya eligió idioma; nunca por el navegador, porque Google rastrea en inglés y perdería la española.
  if (root.dataset.alt) {
    var wanted = (asked === 'en' || asked === 'es') ? asked : lang;
    if (wanted && wanted !== root.lang) location.replace(root.dataset.alt + location.hash);
  } else {
    root.lang = (asked === 'en' || asked === 'es') ? asked : lang || (/^en/i.test(navigator.language) ? 'en' : 'es');
  }

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };
  function load(src) { var s = document.createElement('script'); s.defer = true; s.src = src; document.head.appendChild(s); }
  if (!/^(localhost|127\.)/.test(location.hostname)) {
    load('/_vercel/insights/script.js');
    load('/_vercel/speed-insights/script.js');
  }
  // [EDITAR] Project ID de Microsoft Clarity. Mientras esté vacío no se carga.
  var clarity = '';
  if (clarity) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    load('https://www.clarity.ms/tag/' + clarity);
  }
})();
