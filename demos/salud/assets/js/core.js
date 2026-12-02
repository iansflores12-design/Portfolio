/* Idioma, cabecera, pie, formatos y entrada al hacer scroll. */
(function () {
  const B = window.Brisa = window.Brisa || {};
  const root = document.documentElement;
  const LKEY = "brisa.lang";
  const read = () => {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "es" || q === "en") return q;
    try { return localStorage.getItem(LKEY) === "en" ? "en" : "es"; } catch (e) { return "es"; }
  };
  B.lang = read();
  const subs = [];
  B.t = (es, en) => B.lang === "en" ? en : es;
  B.tr = o => o ? o[B.lang] : "";
  B.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  B.onLang = fn => { subs.push(fn); fn(); };

  const loc = () => B.lang === "en" ? "en-US" : "es-US";
  B.time = m => {
    const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0"), h12 = h % 12 || 12;
    return `${h12}:${mm} ${h < 12 ? B.t("a.m.", "AM") : B.t("p.m.", "PM")}`;
  };
  B.n = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  B.money = n => "$" + n.toLocaleString("en-US");
  B.dur = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? " " + (m % 60) + " min" : ""}`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  B.fmtDate = (iso, opts) => cap(new Intl.DateTimeFormat(loc(), opts || { weekday: "long", day: "numeric", month: "long" }).format(B.store.toDate(iso)));
  B.when = (date, start) => {
    const today = B.store.now().date;
    const day = date === today ? B.t("Hoy", "Today") : date === B.store.addDays(today, 1) ? B.t("Mañana", "Tomorrow") : B.fmtDate(date, { weekday: "short", day: "numeric", month: "short" });
    return `${day}, ${B.time(start)}`;
  };
  B.openNow = () => {
    const n = B.store.now(), h = B.hours[B.store.weekday(n.date)];
    if (h && n.min >= h[0] && n.min < h[1]) return { open: true, text: B.t(`Abierto ahora, cierra a las ${B.time(h[1])}`, `Open now until ${B.time(h[1])}`) };
    for (let i = h && n.min < h[0] ? 0 : 1; i < 8; i++) {
      const d = B.store.addDays(n.date, i), x = B.hours[B.store.weekday(d)];
      if (x) {
        const day = i === 0 ? B.t("hoy", "today") : i === 1 ? B.t("mañana", "tomorrow") : B.t("el " + B.fmtDate(d, { weekday: "long" }).toLowerCase(), B.fmtDate(d, { weekday: "long" }));
        return { open: false, text: B.t(`Cerrado, abre ${day} a las ${B.time(x[0])}`, `Closed, opens ${day} at ${B.time(x[0])}`) };
      }
    }
  };

  const P = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H6.3a2 2 0 0 0-1.8 1.1L3 10.5c-.6.3-1 1-1 1.7V16c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
  };
  B.icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  /* Logo: tres rachas de viento y las letras BRISA dibujadas. */
  B.logo = () => `<svg viewBox="0 0 158 36" role="img" aria-label="Barbería Brisa"><g fill="none" stroke-width="4.5" stroke-linecap="round"><path stroke="currentColor" d="M3 9c6-5 11-5 17 0s11 5 15 1"/><path style="stroke:var(--coral)" d="M3 18c6-5 11-5 17 0s11 5 15 1"/><path stroke="currentColor" d="M3 27c6-5 11-5 17 0s11 5 15 1"/></g><g fill="none" stroke="currentColor" stroke-width="4.4" transform="translate(48 4)"><path d="M2.2 0V28M0 2.2h10a5.9 5.9 0 0 1 0 11.8H2.2M2.2 14H11a5.9 5.9 0 0 1 0 11.8H0"/><path d="M28.2 28V0M26 2.2h10a6.4 6.4 0 0 1 0 12.8h-7.8M35 15l9 13"/><path d="M55 0v28"/><path d="M83 5C81 2.800 78.5 2.2 75.5 2.2c-4 0-6.5 2.200-6.500 5.600 0 7.400 15 4.800 15 12.400 0 3.600-3 5.600-7.200 5.600-3.400 0-6.200-1-8.300-3.200"/><path d="M89 28 99 1.500 109 28M93 19h12"/></g></svg>`;

  const page = document.body.dataset.page;
  const LINKS = [
    ["servicios", "Servicios y precios", "Services and prices"],
    ["equipo", "Equipo", "Barbers"],
    ["galeria", "Galería", "Gallery"],
    ["contacto", "Preguntas y contacto", "FAQ and contact"],
    ["mi-cita", "Mi cita", "My booking"]
  ];
  const href = id => B.base + id + "/";

  function shell() {
    const top = document.getElementById("top");
    if (top) {
      top.innerHTML = `<div class="wrap">
        <a class="logo" href="${B.base}" aria-label="Barbería Brisa, ${B.t("inicio", "home")}">${B.logo()}</a>
        <nav class="nav" id="nav" aria-label="${B.t("Principal", "Main")}">
          ${LINKS.map(l => `<a href="${href(l[0])}"${page === l[0] ? ' aria-current="page"' : ""}>${B.t(l[1], l[2])}</a>`).join("")}
          <a class="nav-book" href="${href("reservar")}"${page === "reservar" ? ' aria-current="page"' : ""}>${B.t("Reservar cita", "Book a visit")}</a>
        </nav>
        <div class="top-act">
          <div class="lang" role="group" aria-label="${B.t("Idioma", "Language")}">
            <button type="button" data-lang="es" aria-pressed="${B.lang === "es"}" lang="es">ES</button>
            <button type="button" data-lang="en" aria-pressed="${B.lang === "en"}" lang="en">EN</button>
          </div>
          <a class="btn sm" href="${href("reservar")}">${B.t("Reservar", "Book")}</a>
          <button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="${B.t("Menú", "Menu")}">${B.icon("menu")}</button>
        </div></div>`;
    }
    const foot = document.getElementById("foot");
    if (foot) {
      foot.innerHTML = `<div class="wrap">
        <div class="foot-grid">
          <div><a class="logo" href="${B.base}" aria-label="Barbería Brisa">${B.logo()}</a>
            <p>${B.t("Barbería de barrio en Little Havana. Cortes, barba y navaja con cita, en español y en inglés.", "A neighborhood barbershop in Little Havana. Cuts, beards and razor work by appointment, in Spanish and English.")}</p></div>
          <div><h4>${B.t("La barbería", "The shop")}</h4><ul>${LINKS.slice(0, 4).map(l => `<li><a href="${href(l[0])}">${B.t(l[1], l[2])}</a></li>`).join("")}</ul></div>
          <div><h4>${B.t("Tu cita", "Your visit")}</h4><ul>
            <li><a href="${href("reservar")}">${B.t("Reservar", "Book")}</a></li>
            <li><a href="${href("mi-cita")}">${B.t("Cambiar o cancelar", "Change or cancel")}</a></li>
            <li><a href="${B.base}admin/">${B.t("Panel del dueño", "Owner panel")}</a></li></ul></div>
          <div><h4>${B.t("Dónde estamos", "Find us")}</h4><ul>
            <li>${B.biz.street}</li><li>${B.biz.city}</li>
            <li><a href="tel:${B.biz.tel}">${B.biz.phone}</a></li>
            <li>${B.t("Martes a domingo", "Tuesday to Sunday")}</li></ul></div>
        </div>
        <div class="foot-base"><span>${B.t("Barbería Brisa es un negocio inventado para mostrar el trabajo de Tree.", "Barbería Brisa is a made-up business that shows Tree's work.")}</span><a href="/agencia/">${B.t("Ver la agencia Tree", "See the Tree agency")}</a></div>
      </div>`;
    }
    const aviso = document.getElementById("aviso");
    if (aviso) aviso.innerHTML = `${B.t("Demo ficticia de Tree, no es un negocio real.", "Fictional demo by Tree, not a real business.")} <a href="/agencia/">${B.t("Ver la agencia", "See the agency")}</a>`;
  }

  const ATTRS = ["alt", "aria-label", "placeholder", "content"];
  function translate(scope) {
    (scope || document).querySelectorAll("[data-en]").forEach(el => {
      if (el._es === undefined) el._es = el.innerHTML;
      el.innerHTML = B.lang === "en" ? el.dataset.en : el._es;
    });
    ATTRS.forEach(a => (scope || document).querySelectorAll(`[data-en-${a}]`).forEach(el => {
      const k = "_es_" + a;
      if (el[k] === undefined) el[k] = el.getAttribute(a) || "";
      el.setAttribute(a, B.lang === "en" ? el.getAttribute("data-en-" + a) : el[k]);
    }));
  }
  B.translate = translate;

  B.setLang = l => {
    B.lang = l;
    try { localStorage.setItem(LKEY, l); } catch (e) { /* nada */ }
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(null, "", u); }
    root.lang = l;
    shell(); translate(); subs.forEach(f => f());
    /* Cambiar de idioma no repite las animaciones de entrada. */
    document.querySelectorAll(".r").forEach(e => e.classList.add("in"));
    const b = document.querySelector(`[data-lang="${l}"]`);
    if (b) b.focus();
  };

  let io;
  B.reveal = () => {
    const els = document.querySelectorAll(".r:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    io = io || new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add("in"); io.unobserve(x.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  };

  document.addEventListener("click", e => {
    const l = e.target.closest("[data-lang]");
    if (l) { B.setLang(l.dataset.lang); return; }
    const burger = e.target.closest(".burger");
    const nav = document.getElementById("nav");
    if (!nav) return;
    if (burger) {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open);
      burger.innerHTML = B.icon(open ? "x" : "menu");
    } else if (nav.classList.contains("open") && !e.target.closest("#nav")) closeNav();
  });
  function closeNav() {
    const nav = document.getElementById("nav"), b = document.querySelector(".burger");
    if (!nav || !b) return;
    nav.classList.remove("open"); b.setAttribute("aria-expanded", "false"); b.innerHTML = B.icon("menu");
  }
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && document.querySelector(".nav.open")) { closeNav(); document.querySelector(".burger").focus(); }
  });

  /* Avisos: entran y salen por abajo, se detienen al mirarlos y se pueden deslizar. */
  const stack = document.createElement("ol");
  stack.className = "toasts";
  stack.setAttribute("role", "status");
  document.body.appendChild(stack);
  B.toast = (message, action) => {
    const li = document.createElement("li");
    li.className = "toast";
    li.innerHTML = `<span dir="auto">${B.esc(message)}</span>${action ? `<button type="button" class="act">${B.esc(action.label)}</button>` : ""}<button type="button" class="x" aria-label="${B.t("Cerrar aviso", "Dismiss")}">${B.icon("x")}</button>`;
    stack.appendChild(li);
    while (stack.children.length > 3) stack.firstElementChild.remove();
    let left = action ? 7000 : 4000, since = 0, timer = 0, hover = false, startY = null, dy = 0, t0 = 0;
    const close = () => { clearTimeout(timer); document.removeEventListener("visibilitychange", watch); li.classList.add("out"); li.style.transform = ""; setTimeout(() => li.remove(), 220); };
    const stop = () => { if (timer) { clearTimeout(timer); timer = 0; left -= Date.now() - since; } };
    const run = () => { if (!timer && !hover && !document.hidden) { since = Date.now(); timer = setTimeout(close, Math.max(1200, left)); } };
    const watch = () => document.hidden ? stop() : run();
    document.addEventListener("visibilitychange", watch);
    li.addEventListener("pointerenter", () => { hover = true; stop(); });
    li.addEventListener("pointerleave", () => { hover = false; run(); });
    li.addEventListener("focusin", () => { hover = true; stop(); });
    li.addEventListener("focusout", () => { hover = false; run(); });
    li.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; startY = e.clientY; dy = 0; t0 = Date.now(); li.setPointerCapture(e.pointerId); li.classList.add("drag"); });
    li.addEventListener("pointermove", e => { if (startY === null) return; const d = e.clientY - startY; dy = d > 0 ? d : d / 6; li.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (startY === null) return; startY = null; li.classList.remove("drag"); if (dy > 40 || (dy > 8 && dy / (Date.now() - t0) > .11)) close(); else li.style.transform = ""; };
    li.addEventListener("pointerup", end);
    li.addEventListener("pointercancel", end);
    li.querySelector(".x").addEventListener("click", close);
    if (action) li.querySelector(".act").addEventListener("click", () => { close(); action.fn(); });
    run();
  };

  root.lang = B.lang;
  shell();
  translate();
  document.addEventListener("DOMContentLoaded", () => B.reveal());
})();
