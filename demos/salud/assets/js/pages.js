/* Inicio, servicios, equipo, galería y contacto. */
(function () {
  const B = window.Brisa, S = B.store, t = B.t, tr = B.tr;
  const $ = s => document.querySelector(s);
  const book = q => B.base + "reservar/" + (q ? "?" + new URLSearchParams(q) : "");
  const page = document.body.dataset.page;
  const photo = (n, alt, extra) => `<img src="${B.img(n)}" alt="${B.esc(alt)}" loading="lazy" ${extra || ""}>`;
  const workDays = b => [2, 3, 4, 5, 6, 0].filter(d => B.hours[d] && !b.off.includes(d));
  const DAY = [["Do", "Su"], ["Lu", "Mo"], ["Ma", "Tu"], ["Mi", "We"], ["Ju", "Th"], ["Vi", "Fr"], ["Sá", "Sa"]];
  const DAYL = [["Domingo", "Sunday"], ["Lunes", "Monday"], ["Martes", "Tuesday"], ["Miércoles", "Wednesday"], ["Jueves", "Thursday"], ["Viernes", "Friday"], ["Sábado", "Saturday"]];

  function item(s, tag) {
    return `<li class="item"><${tag}>${tr(s.name)}</${tag}><span class="price num">${B.money(s.price)}</span>
      <p>${tr(s.desc)}</p><div class="meta"><span>${B.dur(s.min)}</span><a class="link" href="${book({ servicio: s.id })}">${t("Reservar", "Book")}<span class="sr"> ${tr(s.name)}</span></a></div></li>`;
  }

  function visit() {
    const el = $("#visita");
    if (!el) return;
    const today = S.weekday(S.now().date), st = B.openNow();
    const rows = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr${d === today ? ' class="today"' : ""}><th scope="row">${t(...DAYL[d])}</th><td>${B.hours[d] ? B.time(B.hours[d][0]) + " – " + B.time(B.hours[d][1]) : t("Cerrado", "Closed")}</td></tr>`).join("");
    el.innerHTML = `<div>
        <h2>${t("Pásate por la barbería", "Stop by the shop")}</h2>
        <p class="prox" style="margin-top:16px"><span class="dot${st.open ? "" : " off"}"></span>${st.text}</p>
        <table class="hours"><caption class="sr">${t("Horario semanal", "Weekly hours")}</caption><tbody>${rows}</tbody></table>
        <ul class="contact-list">
          <li>${B.icon("pin")}<span>${B.biz.street}, ${B.biz.city}</span></li>
          <li>${B.icon("phone")}<a href="tel:${B.biz.tel}">${B.biz.phone}</a></li>
          <li>${B.icon("car")}<span>${t("Parquímetros en la calle y estacionamiento pequeño detrás.", "Street meters and a small lot out back.")}</span></li>
        </ul>
      </div>
      <figure class="map">${map()}<figcaption>${t("Mapa ilustrativo. La dirección es inventada.", "Illustrative map. The address is made up.")}</figcaption></figure>`;
  }
  function map() {
    let g = "";
    [70, 190, 310, 430].forEach(y => g += `<rect x="0" y="${y}" width="560" height="16" fill="#1d1a12"/>`);
    [60, 200, 330, 470].forEach(x => g += `<rect x="${x}" y="0" width="16" height="500" fill="#1d1a12"/>`);
    return `<svg viewBox="0 0 560 500" role="img" aria-label="${t("Plano de la manzana con la barbería marcada", "Block plan with the shop marked")}">
      <rect width="560" height="500" fill="#0b0a07"/>
      <rect x="352" y="214" width="104" height="82" rx="6" fill="#15130d"/><rect x="82" y="330" width="106" height="88" rx="6" fill="#15130d"/>
      ${g}<rect x="0" y="302" width="560" height="30" fill="#2a2314"/>
      <g font-family="Figtree, sans-serif" font-size="15" fill="#c3bcab">
        <text x="20" y="322">Calle Ocho (SW 8th St)</text><text x="352" y="202">Brisa Court</text>
        <text x="100" y="379">${t("Parque", "Park")}</text><text x="368" y="262">P</text><text x="388" y="262">${t("detrás", "lot")}</text></g>
      <g transform="translate(272 168)"><rect x="-54" y="-22" width="108" height="62" rx="10" fill="#cda340"/>
        <g fill="none" stroke-width="4" stroke-linecap="round" transform="translate(-20 -12)"><path stroke="#070707" d="M0 8c7-6 13-6 20 0s13 6 20 0"/><path stroke="#070707" d="M0 18c7-6 13-6 20 0s13 6 20 0"/></g>
        <text y="30" text-anchor="middle" font-family="Figtree, sans-serif" font-size="14" font-weight="600" fill="#070707">Brisa</text></g>
    </svg>`;
  }

  const nextLine = b => {
    const n = S.nextFree(b.id);
    if (!n) return `<span class="dot off"></span>${t("Sin huecos en tres semanas", "No openings in three weeks")}`;
    return `<span class="dot"></span>${t("Próximo hueco", "Next opening")}: ${B.when(n.date, n.start)}`;
  };

  const P = {};
  P.inicio = () => {
    const st = B.openNow();
    $("#hero-meta").innerHTML = `<span><i class="dot${st.open ? "" : " off"}"></i>${st.text}</span><span>${t("Cortes desde", "Cuts from")} $22</span>`;
    $("#huecos").innerHTML = B.barbers.map(b => {
      const n = S.nextFree(b.id);
      const q = n ? { barbero: b.id, servicio: n.serviceId, fecha: n.date, hora: n.start } : { barbero: b.id };
      return `<li><a class="hueco" href="${book(q)}"><img src="${B.img(b.img)}" alt="" width="52" height="52"><span>
        <b class="num">${n ? B.when(n.date, n.start) : t("Sin huecos", "Fully booked")}</b>
        <small>${t("con", "with")} ${b.first}${n ? ", " + tr(B.service(n.serviceId).name).toLowerCase() : ""}</small></span></a></li>`;
    }).join("");
    $("#top-services").innerHTML = ["fade", "clasico", "combo", "barba", "ritual"].map(id => item(B.service(id), "h3")).join("");
    $("#team-mini").innerHTML = B.barbers.map(b => `<li class="r"><a href="${B.base}equipo/#${b.id}"><div class="ph">${photo(b.img, t("Retrato de ", "Portrait of ") + b.name)}</div><h3>${b.name}</h3><p>${tr(b.role)}</p></a></li>`).join("");
    $("#strip").innerHTML = ["04", "01", "03", "08", "12", "06"].map(n => {
      const g = B.gallery.find(x => x.img === "corte-" + n);
      return `<li><a href="${B.base}galeria/#${g.img}">${photo(g.img, tr(g.name))}</a></li>`;
    }).join("");
    visit();
  };

  P.servicios = () => {
    $("#group-tabs").innerHTML = B.groups.map(g => `<a class="chip" href="#${g.id}">${tr(g.name)}</a>`).join("");
    $("#menu-groups").innerHTML = B.groups.map((g, i) => `
      <section class="row${i % 2 ? " flip" : ""}" id="${g.id}" aria-labelledby="h-${g.id}">
        <div class="media r">${photo(g.img, tr(g.name))}</div>
        <div class="text r"><h2 id="h-${g.id}">${tr(g.name)}</h2><p>${tr(g.intro)}</p>
          <ul class="menu">${B.services.filter(s => s.group === g.id).map(s => item(s, "h3")).join("")}</ul></div>
      </section>`).join("");
  };

  P.equipo = () => {
    const tones = ["", " flip dark", " sand", " flip"];
    $("#team-rows").innerHTML = B.barbers.map((b, i) => `
      <section class="row${tones[i]}" id="${b.id}" aria-labelledby="h-${b.id}">
        <div class="media r">${photo(b.img, t("Retrato de ", "Portrait of ") + b.name, 'style="object-position:50% 18%"')}</div>
        <div class="text r">
          <h2 id="h-${b.id}">${b.name}</h2>
          <p><strong>${tr(b.role)}</strong></p>
          <p>${tr(b.bio)}</p>
          <dl class="facts">
            <div><dt>${t("Especialidad", "Specialty")}</dt><dd>${tr(b.tags)}</dd></div>
            <div><dt>${t("Idiomas", "Languages")}</dt><dd>${tr(b.langs)}</dd></div>
          </dl>
          <ul class="days" aria-label="${t("Días que atiende", "Working days")}: ${workDays(b).map(d => t(...DAYL[d])).join(", ")}">
            ${[1, 2, 3, 4, 5, 6, 0].map(d => `<li aria-hidden="true" class="${workDays(b).includes(d) ? "" : "off"}">${t(...DAY[d])}</li>`).join("")}
          </ul>
          <p class="prox">${nextLine(b)}</p>
          <div class="btns"><a class="btn" href="${book({ barbero: b.id })}">${t("Reservar con", "Book with")} ${b.first}</a></div>
        </div>
      </section>`).join("");
  };

  let filter = "all", current = null;
  const TAGS = [["all", "Todos", "All"], ["fade", "Fades", "Fades"], ["clasico", "Clásicos", "Classics"], ["barba", "Barba", "Beards"], ["diseno", "Diseños", "Designs"]];
  const visible = () => B.gallery.filter(g => filter === "all" || g.tag === filter);
  function grid() {
    const list = visible();
    $("#filters").innerHTML = TAGS.map(x => `<button type="button" class="chip" data-f="${x[0]}" aria-pressed="${filter === x[0]}">${t(x[1], x[2])}</button>`).join("");
    $("#gal").innerHTML = list.map(g => `<li class="${g.shape || ""}"><button type="button" data-g="${g.img}">
      <img src="${B.img(g.img)}" alt="${B.esc(tr(g.name))}" loading="lazy"><span><b>${tr(g.name)}</b><small>${t("Con", "With")} ${B.barber(g.barber).first}</small></span></button></li>`).join("");
    $("#gal-count").textContent = B.n(list.length, t("corte", "cut"), t("cortes", "cuts"));
  }
  function lightbox(id) {
    const g = B.gallery.find(x => x.img === id);
    if (!g) return;
    current = id;
    const s = B.service(g.service), b = B.barber(g.barber), d = $("#lightbox");
    d.innerHTML = `<div class="lb"><img src="${B.img(g.img)}" alt="${B.esc(tr(g.name))}">
      <div class="info"><h2 id="lb-title">${tr(g.name)}</h2>
        <p>${t("Corte de", "Cut by")} ${b.name}.</p>
        <dl class="facts"><div><dt>${t("Servicio", "Service")}</dt><dd>${tr(s.name)}</dd></div><div><dt>${t("Duración", "Length")}</dt><dd>${B.dur(s.min)}</dd></div><div><dt>${t("Precio", "Price")}</dt><dd>${B.money(s.price)}</dd></div></dl>
        <a class="btn" href="${book({ barbero: b.id, servicio: s.id, foto: g.img })}">${t("Pedir este corte", "Book this cut")}</a>
        <div class="nav-lb"><button type="button" class="btn ghost sm" data-step="-1">${t("Anterior", "Previous")}</button><button type="button" class="btn ghost sm" data-step="1">${t("Siguiente", "Next")}</button><button type="button" class="btn ghost sm" data-close>${t("Cerrar", "Close")}</button></div>
      </div></div>`;
    if (!d.open) d.showModal();
    swipe(d.querySelector(".lb>img"));
  }
  /* La foto sigue al dedo; pasa por distancia o por un gesto rapido. */
  function swipe(img) {
    const still = matchMedia("(prefers-reduced-motion:reduce)");
    let x0 = null, dx = 0, t0 = 0;
    img.draggable = false;
    img.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" || !e.isPrimary) return;
      x0 = e.clientX; dx = 0; t0 = Date.now(); img.style.transition = "none"; img.setPointerCapture(e.pointerId);
    });
    img.addEventListener("pointermove", e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) < 8) return; /* un toque con pulso no mueve la foto */
      img.style.transform = `translateX(${visible().length > 1 ? dx : dx / 5}px)`;
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      const pass = visible().length > 1 && (Math.abs(dx) > img.clientWidth * .3 || (Math.abs(dx) > 24 && Math.abs(dx) / (Date.now() - t0) > .11));
      img.style.transition = still.matches ? "none" : "transform .2s cubic-bezier(.32,.72,0,1)";
      if (!pass) { img.style.transform = ""; return; }
      const dir = dx < 0 ? 1 : -1;
      img.style.transform = `translateX(${-dir * 100}%)`;
      setTimeout(() => {
        const list = visible(), i = list.findIndex(g => g.img === current);
        lightbox(list[(i + dir + list.length) % list.length].img);
        const next = document.querySelector("#lightbox .lb>img");
        if (still.matches) return;
        next.style.transform = `translateX(${dir * 100}%)`;
        next.getBoundingClientRect();
        next.style.transition = "transform .2s cubic-bezier(.32,.72,0,1)";
        next.style.transform = "";
      }, still.matches ? 0 : 200);
    };
    img.addEventListener("pointerup", end);
    img.addEventListener("pointercancel", end);
  }
  function step(n) {
    const list = visible(), i = list.findIndex(g => g.img === current);
    lightbox(list[(i + n + list.length) % list.length].img);
    const btn = document.querySelector(`#lightbox [data-step="${n}"]`);
    if (btn) btn.focus();
  }
  P.galeria = () => { grid(); if ($("#lightbox").open) lightbox(current); };
  if (page === "galeria") {
    document.addEventListener("click", e => {
      const f = e.target.closest("[data-f]"), g = e.target.closest("[data-g]"), s = e.target.closest("[data-step]");
      if (f) { filter = f.dataset.f; grid(); document.querySelector(`[data-f="${filter}"]`).focus(); }
      if (g) lightbox(g.dataset.g);
      if (s) step(+s.dataset.step);
      if (e.target.closest("[data-close]") || e.target.id === "lightbox") $("#lightbox").close();
    });
    document.addEventListener("keydown", e => {
      if (!$("#lightbox").open) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
  }

  const CREDITS = [["Michael DeMoya", "J99pG-3RHwc, Q82AM6BWBPM"], ["Reza Ghaemi", "5P-eClxMg1s"], ["Ilia", "e3T9DZ1g2Aw"], ["Georgi Kyurpanov", "XTAtx9UhNBo"], ["SoyBreno", "LtLSu-2dvAU"], ["Golden Horn Bridge", "zCRuERlg1_A"], ["Ebi Zandi", "pJtzDjsRAxQ"], ["Jamakassi", "YyqdjtemqIU"], ["Ahmad Ebadi", "S3GxGKyGPWM"], ["Mr Shave", "4k60yfGy7fU"], ["Amritpal Singh", "wE-GAKR9WaY"], ["Damian Barczak", "5st86wYikQQ"], ["Mitchell Orr", "xO8OpsasyZA"], ["André Reis", "z0Cyh9nGLFY"], ["Nathan Fertig", "5EIW3DDX6dw"], ["Amir Javadzadeh", "OmlPIy03PGk"], ["Or Hakim", "DKcfu8E7l_0"], ["Eye Speak", "7GH0B02mBtU"], ["William Argueta", "1Wxm71sR51s"], ["Agustin Fernandez", "m21YynrKdsw, Sb5TuW7Nr1o, 6AhYcZMcKZI"], ["Jonathan Cooper", "Nh-A851W2ro"], ["Victor Sirbu", "TGdKH24tX7I"], ["Redd Francisco", "WHLG1uhxLUA"]];

  P.contacto = () => {
    visit();
    const st = B.openNow();
    $("#aside-contact").innerHTML = `<h3>${t("¿No está tu duda?", "Still wondering?")}</h3>
      <p class="prox"><span class="dot${st.open ? "" : " off"}"></span>${st.text}</p>
      <p class="muted small">${t("Llámanos o escríbenos un texto. Si estamos cortando, devolvemos la llamada entre cliente y cliente.", "Call or text us. If we are mid-cut, we call back between clients.")}</p>
      <div class="btns"><a class="btn" href="tel:${B.biz.tel}">${t("Llamar", "Call")} ${B.biz.phone}</a><a class="btn ghost" href="sms:${B.biz.tel}">${t("Enviar un texto", "Send a text")}</a></div>
      <p class="small muted" style="margin-top:14px">${t("Número de ejemplo: no contesta nadie.", "Sample number: nobody will answer.")}</p>`;
    $("#credits").innerHTML = CREDITS.map(c => `<li>${c[0]}</li>`).join("");
  };

  B.onLang(() => { if (P[page]) P[page](); });

  /* Los bloques que pinta este archivo necesitan reconocer el ancla al cargar. */
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash) {
    if (page === "galeria" && hash.startsWith("corte-")) lightbox(hash);
    else { const el = document.getElementById(hash); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
  }
  addEventListener("storage", e => { if (e.key === S.KEY && P[page] && page !== "galeria") { P[page](); B.reveal(); } });
})();
