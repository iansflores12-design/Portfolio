/* Panel del dueño: agenda por barbero sobre el mismo localStorage que la web. */
(function () {
  const B = window.Brisa, S = B.store, t = B.t, tr = B.tr, esc = B.esc;
  const $ = s => document.querySelector(s);
  const PX = 1.4; /* píxeles por minuto */
  const st = { date: S.now().date, view: "agenda", barber: "yoel", last: null };
  while (!B.hours[S.weekday(st.date)]) st.date = S.addDays(st.date, 1);
  const STATUS = { confirmada: ["Confirmada", "Confirmed"], llego: ["Atendida", "Completed"], noshow: ["No llegó", "No-show"], cancelada: ["Cancelada", "Cancelled"] };
  const svc = a => a.type === "bloqueo" ? t("Bloqueado", "Blocked") : tr(B.service(a.serviceId).name);
  const live = a => a.status !== "cancelada";
  const cita = a => a.type !== "bloqueo" && live(a);

  function bar() {
    $("#abar").innerHTML = `<a class="logo" href="${B.base}" aria-label="Barbería Brisa">${B.logo()}</a><h1>${t("Panel del dueño", "Owner panel")}</h1>
      <div class="right"><div class="lang" role="group" aria-label="${t("Idioma", "Language")}"><button type="button" data-lang="es" aria-pressed="${B.lang === "es"}">ES</button><button type="button" data-lang="en" aria-pressed="${B.lang === "en"}">EN</button></div>
      <a class="btn ghost sm" href="${B.base}">${t("Ver el sitio", "View site")}</a>
      <button type="button" class="btn ghost sm" data-a="reset">${t("Reiniciar demo", "Reset demo")}</button></div>`;
  }

  function dayMinutes(date) {
    const h = B.hours[S.weekday(date)];
    if (!h) return { used: 0, cap: 0 };
    const who = B.barbers.filter(b => S.works(b, date));
    const used = S.forDay(date).filter(cita).filter(a => a.status !== "noshow").reduce((n, a) => n + a.dur, 0);
    return { used, cap: who.length * (h[1] - h[0] - 60) };
  }

  function week() {
    const monday = S.addDays(st.date, -((S.weekday(st.date) + 6) % 7));
    return `<div class="week" role="group" aria-label="${t("Semana", "Week")}">${Array.from({ length: 7 }, (_, i) => {
      const d = S.addDays(monday, i), m = dayMinutes(d), n = S.forDay(d).filter(cita).length, pct = m.cap ? Math.round(m.used / m.cap * 100) : 0;
      return `<button type="button" data-date="${d}" aria-pressed="${d === st.date}" aria-label="${B.fmtDate(d)}: ${B.hours[S.weekday(d)] ? B.n(n, t("cita", "booking"), t("citas", "bookings")) : t("cerrado", "closed")}">
        <small>${B.fmtDate(d, { weekday: "short" }).replace(".", "")}</small><b>${B.fmtDate(d, { day: "numeric" })}</b>
        <small>${B.hours[S.weekday(d)] ? n + `<span class="n"> ${n === 1 ? t("cita", "booked") : t("citas", "booked")}</span>` : t("Cerr.", "Off")}</small><span class="bar"><i style="width:${Math.min(100, pct)}%"></i></span></button>`;
    }).join("")}</div>`;
  }

  function stats() {
    const list = S.forDay(st.date), c = list.filter(cita), m = dayMinutes(st.date);
    const money = c.filter(a => a.status !== "noshow").reduce((n, a) => n + B.service(a.serviceId).price, 0);
    const lost = list.filter(a => a.type !== "bloqueo" && (a.status === "cancelada" || a.status === "noshow")).length;
    return `<dl class="stats">
      <div><dt>${t("Citas del día", "Bookings today")}</dt><dd>${c.length}</dd><small>${B.n(c.filter(a => a.source === "web").length, t("llegó por la web", "came from the website"), t("llegaron por la web", "came from the website"))}</small></div>
      <div><dt>${t("Ocupación de sillas", "Chair occupancy")}</dt><dd>${m.cap ? Math.round(m.used / m.cap * 100) : 0}%</dd><small>${(m.used / 60).toFixed(1)} ${t("de", "of")} ${(m.cap / 60).toFixed(0)} ${t("horas", "hours")}</small></div>
      <div><dt>${t("Ingreso previsto", "Expected revenue")}</dt><dd>${B.money(money)}</dd><small>${t("sin propinas", "before tips")}</small></div>
      <div><dt>${t("Canceladas o no llegaron", "Cancelled or no-show")}</dt><dd>${lost}</dd><small>${t("en el día", "on this day")}</small></div></dl>`;
  }

  function agenda() {
    const h = B.hours[S.weekday(st.date)];
    if (!h) return `<p class="empty">${t("Lunes cerrado. Elige otro día.", "Closed on Mondays. Pick another day.")}</p>`;
    const [open, close] = h, height = (close - open) * PX, n = S.now();
    const top = m => (m - open) * PX;
    let hours = "";
    for (let m = Math.ceil(open / 60) * 60; m < close; m += 60) hours += `<span style="top:${top(m) + (m === open ? 12 : 0)}px">${B.time(m).replace(":00", "")}</span>`;
    const heads = B.barbers.map(b => {
      const c = S.forDay(st.date, b.id).filter(cita);
      return `<div class="ahead${b.id === st.barber ? " sel" : ""}" data-b="${b.id}"><img src="${B.img(b.img)}" alt=""><span style="min-width:0"><b>${b.name}</b><small>${S.works(b, st.date) ? B.n(c.length, t("cita", "booking"), t("citas", "bookings")) : t("Libre hoy", "Day off")}</small></span></div>`;
    }).join("");
    const cols = B.barbers.map(b => {
      const sel = b.id === st.barber ? " sel" : "";
      if (!S.works(b, st.date)) return `<div class="col off${sel}" data-b="${b.id}" style="height:${height}px">${t("Día libre", "Day off")}</div>`;
      const ev = S.forDay(st.date, b.id).filter(live).map(a => {
        const cls = a.type === "bloqueo" ? "block" : a.status;
        const short = a.dur < 40 ? " short" : "";
        const label = `${B.time(a.start)}, ${a.type === "bloqueo" ? esc(a.note || t("Bloqueado", "Blocked")) : esc(a.name) + ", " + svc(a) + ", " + t(...STATUS[a.status])}`;
        return `<button type="button" class="ev ${cls}${short}${a.code === st.last ? " nueva" : ""}" data-code="${a.code}" style="top:${top(a.start) + 1}px;height:${a.dur * PX - 2}px" aria-label="${label}">
          <b dir="auto">${a.type === "bloqueo" ? t("Bloqueado", "Blocked") : esc(a.name)}</b><span>${B.time(a.start).replace(/ .*/, "")} · ${a.type === "bloqueo" ? esc(a.note) : svc(a)}</span></button>`;
      }).join("");
      const lunch = `<div class="ev lunch" style="top:${top(b.lunch) + 1}px;height:${60 * PX - 2}px">${t("Almuerzo", "Lunch")}</div>`;
      const nowline = st.date === n.date && n.min > open && n.min < close ? `<div class="nowline" style="top:${top(n.min)}px"></div>` : "";
      return `<div class="col${sel}" data-b="${b.id}" data-col="${b.id}" style="height:${height}px;--half:${30 * PX}px;--half-1:${30 * PX - 1}px">${lunch}${ev}${nowline}</div>`;
    }).join("");
    return `<div class="btabs" role="group" aria-label="${t("Barbero", "Barber")}">${B.barbers.map(b => `<button type="button" class="chip" data-tab="${b.id}" aria-pressed="${b.id === st.barber}">${b.first}</button>`).join("")}</div>
      <div class="agenda"><div class="agrid"><div class="ahead" aria-hidden="true"></div>${heads}</div>
      <div class="agrid" style="padding-block:0"><div class="hoursc" style="height:${height}px">${hours}</div>${cols}</div></div>
      <div class="legend"><span><i></i>${t("Confirmada", "Confirmed")}</span><span><i class="l2"></i>${t("Atendida", "Completed")}</span><span><i class="l3"></i>${t("No llegó", "No-show")}</span><span><i class="l4"></i>${t("Bloqueado o almuerzo", "Blocked or lunch")}</span><span>${t("Toca un espacio vacío para anotar una cita.", "Click an empty space to add a booking.")}</span></div>`;
  }

  function listView() {
    const list = S.forDay(st.date).filter(a => a.type !== "bloqueo");
    if (!list.length) return `<p class="empty">${t("No hay citas este día.", "No bookings on this day.")}</p>`;
    return `<div class="tablewrap" tabindex="0" role="region" aria-label="${t("Citas del día", "Bookings of the day")}"><table class="tbl"><thead><tr><th>${t("Hora", "Time")}</th><th>${t("Cliente", "Client")}</th><th>${t("Servicio", "Service")}</th><th>${t("Barbero", "Barber")}</th><th>${t("Estado", "Status")}</th><th><span class="sr">${t("Acciones", "Actions")}</span></th></tr></thead><tbody>
      ${list.map(a => `<tr><td class="num">${B.time(a.start)}</td><td><b dir="auto">${esc(a.name)}</b><br><span class="muted num">${esc(a.phone)}</span></td><td>${svc(a)}</td><td>${B.barber(a.barberId).first}</td><td><span class="status ${a.status}">${t(...STATUS[a.status])}</span></td><td><button type="button" class="btn ghost sm" data-code="${a.code}">${t("Abrir", "Open")}</button></td></tr>`).join("")}
    </tbody></table></div>`;
  }

  function paint() {
    $("#main").innerHTML = `<div class="tool">
        <h2>${B.fmtDate(st.date)}</h2>
        <button type="button" class="btn ghost sm" data-a="prev" aria-label="${t("Día anterior", "Previous day")}">${B.icon("left")}</button>
        <button type="button" class="btn ghost sm" data-a="today">${t("Hoy", "Today")}</button>
        <button type="button" class="btn ghost sm" data-a="next" aria-label="${t("Día siguiente", "Next day")}">${B.icon("right")}</button>
        <input type="date" id="pick" value="${st.date}" aria-label="${t("Ir a una fecha", "Go to date")}">
        <div class="seg" role="group" aria-label="${t("Vista", "View")}"><button type="button" data-view="agenda" aria-pressed="${st.view === "agenda"}">${t("Agenda", "Calendar")}</button><button type="button" data-view="lista" aria-pressed="${st.view === "lista"}">${t("Lista", "List")}</button></div>
        <button type="button" class="btn ghost sm" data-a="block">${t("Bloquear hora", "Block time")}</button>
        <button type="button" class="btn sm" data-a="new">${t("Nueva cita", "New booking")}</button>
      </div>${week()}${stats()}${st.view === "agenda" ? agenda() : listView()}`;
  }
  const say = (msg, undo) => B.toast(msg, undo && { label: t("Deshacer", "Undo"), fn: () => { undo(); paint(); B.toast(t("Cambio deshecho", "Change undone")); } });

  /* ---------- diálogos ---------- */
  const dlg = $("#dlg");
  const show = html => { dlg.innerHTML = `<div class="in">${html}</div>`; if (!dlg.open) dlg.showModal(); };

  function detail(code) {
    const a = S.find(code);
    if (!a) return;
    const b = B.barber(a.barberId);
    const when = `${B.fmtDate(a.date)}, ${B.time(a.start)} – ${B.time(a.start + a.dur)}`;
    if (a.type === "bloqueo") {
      return show(`<h2 id="dlg-t">${t("Hora bloqueada", "Blocked time")}</h2><p class="muted">${when}</p><dl><div><dt>${t("Barbero", "Barber")}</dt><dd>${b.name}</dd></div><div><dt>${t("Motivo", "Reason")}</dt><dd>${esc(a.note) || "–"}</dd></div></dl>
        <div class="btns"><button type="button" class="btn sm" data-do="remove" data-code="${a.code}">${t("Liberar la hora", "Free this time")}</button><button type="button" class="btn ghost sm" data-do="close">${t("Cerrar", "Close")}</button></div>`);
    }
    const btn = (what, es, en, cls) => `<button type="button" class="btn sm ${cls || "ghost"}" data-do="${what}" data-code="${a.code}">${t(es, en)}</button>`;
    let actions = "";
    if (a.status === "confirmada") actions = btn("llego", "Marcar atendida", "Mark completed", " ") + btn("noshow", "No llegó", "No-show") + btn("move", "Mover", "Move") + btn("cancelada", "Cancelar cita", "Cancel booking");
    else actions = btn("confirmada", "Volver a confirmada", "Back to confirmed", " ");
    show(`<h2 id="dlg-t" dir="auto">${esc(a.name)}</h2><p><span class="status ${a.status}">${t(...STATUS[a.status])}</span></p>
      <dl><div><dt>${t("Cuándo", "When")}</dt><dd>${when}</dd></div><div><dt>${t("Servicio", "Service")}</dt><dd>${svc(a)}, ${B.money(B.service(a.serviceId).price)}</dd></div>
      <div><dt>${t("Barbero", "Barber")}</dt><dd>${b.name}</dd></div><div><dt>${t("Teléfono", "Phone")}</dt><dd class="num">${esc(a.phone)}</dd></div>
      ${a.note ? `<div><dt>${t("Nota", "Note")}</dt><dd>${esc(a.note)}</dd></div>` : ""}<div><dt>${t("Código", "Code")}</dt><dd>${a.code}</dd></div>
      <div><dt>${t("Origen", "Source")}</dt><dd>${a.source === "web" ? t("Reservada en la web", "Booked online") : t("Anotada en el panel", "Added in the panel")}</dd></div></dl>
      <div class="btns">${actions}<button type="button" class="btn ghost sm" data-do="close">${t("Cerrar", "Close")}</button></div>`);
  }

  /* Formulario único para nueva cita, bloqueo y mover. */
  function editor(kind, preset) {
    const f = Object.assign({ barberId: st.barber, serviceId: "fade", date: st.date < S.now().date ? S.now().date : st.date, start: null, dur: 30, name: "", phone: "", note: "", code: null }, preset);
    const title = kind === "new" ? t("Nueva cita", "New booking") : kind === "block" ? t("Bloquear hora", "Block time") : t("Mover cita", "Move booking");
    const field = (id, label, control, full) => `<div class="field${full ? " full" : ""}"><label for="${id}">${label}</label>${control}</div>`;
    const input = (id, val, extra) => `<input id="${id}" value="${esc(val)}" autocomplete="off" ${extra || ""}>`;
    show(`<h2 id="dlg-t">${title}</h2><form id="ed" novalidate><div class="fields">
      ${field("e-b", t("Barbero", "Barber"), `<select id="e-b">${B.barbers.map(b => `<option value="${b.id}">${b.name}</option>`).join("")}</select>`)}
      ${kind === "block" ? field("e-d", t("Duración", "Length"), `<select id="e-d">${[30, 60, 90, 120, 240].map(m => `<option value="${m}">${B.dur(m)}</option>`).join("")}</select>`)
        : field("e-s", t("Servicio", "Service"), `<select id="e-s"></select>`)}
      ${field("e-date", t("Día", "Day"), input("e-date", f.date, `type="date" min="${S.now().date}"`))}
      ${field("e-t", t("Hora", "Time"), `<select id="e-t"></select>`)}
      ${kind === "new" ? field("e-n", t("Nombre del cliente", "Client name"), input("e-n", "", 'maxlength="60"')) + field("e-p", t("Teléfono (inventado)", "Phone (made up)"), input("e-p", "", 'type="tel" maxlength="20" placeholder="(305) 555-0123"')) : ""}
      ${kind !== "move" ? field("e-note", kind === "block" ? t("Motivo", "Reason") : t("Nota", "Note"), input("e-note", "", 'maxlength="200"'), true) : ""}
      </div><p class="form-err" id="e-err" role="alert"></p>
      <div class="btns"><button class="btn sm" type="submit">${t("Guardar", "Save")}</button><button type="button" class="btn ghost sm" data-do="close">${t("Cancelar", "Cancel")}</button></div></form>`);

    const el = id => document.getElementById(id);
    el("e-b").value = f.barberId;
    if (kind === "block") el("e-d").value = f.dur;
    function services() {
      if (kind === "block") return;
      const b = B.barber(el("e-b").value), cur = el("e-s").value || f.serviceId;
      const list = kind === "move" ? [f.serviceId] : b.services;
      el("e-s").innerHTML = list.map(id => `<option value="${id}">${tr(B.service(id).name)} (${B.dur(B.service(id).min)})</option>`).join("");
      el("e-s").value = list.includes(cur) ? cur : list[0];
      el("e-s").disabled = kind === "move";
      if (kind === "move") Array.from(el("e-b").options).forEach(o => o.disabled = !B.barber(o.value).services.includes(f.serviceId));
    }
    function times() {
      const b = B.barber(el("e-b").value), date = el("e-date").value, cur = +(el("e-t").value || f.start);
      const h = date && B.hours[S.weekday(date)];
      const dur = kind === "block" ? +el("e-d").value : B.service(el("e-s").value).min;
      const list = [];
      if (h) for (let m = h[0]; m + dur <= h[1]; m += 15) if (S.slotFree(b, date, m, dur, f.code, true)) list.push(m);
      el("e-t").innerHTML = list.length ? list.map(m => `<option value="${m}">${B.time(m)}</option>`).join("") : `<option value="">${t("Sin horas libres", "No open times")}</option>`;
      const n = S.now();
      const best = list.includes(cur) ? cur : date === n.date ? list.find(m => m >= n.min - 15) : list[0];
      if (best != null) el("e-t").value = best;
    }
    services(); times();
    el("ed").addEventListener("change", e => { if (e.target.id === "e-b") services(); if (e.target.id !== "e-t") times(); });
    el("ed").addEventListener("submit", e => {
      e.preventDefault();
      const barberId = el("e-b").value, date = el("e-date").value, start = el("e-t").value === "" ? null : +el("e-t").value;
      if (start == null) return el("e-err").textContent = t("No hay hora libre con esa combinación.", "There is no open time for that choice.");
      let item;
      const before = kind === "move" ? Object.assign({}, S.find(f.code)) : null;
      if (kind === "move") item = S.update(f.code, { barberId, date, start });
      else if (kind === "block") item = S.add({ type: "bloqueo", barberId, date, start, dur: +el("e-d").value, note: el("e-note").value.trim(), name: "", phone: "", serviceId: null, source: "panel" });
      else {
        const name = el("e-n").value.trim();
        if (name.length < 2) return el("e-err").textContent = t("Falta el nombre del cliente.", "Add the client name.");
        const serviceId = el("e-s").value;
        item = S.add({ barberId, serviceId, date, start, dur: B.service(serviceId).min, name, phone: el("e-p").value.trim(), note: el("e-note").value.trim(), source: "panel" });
      }
      Object.assign(st, { date, barber: barberId, last: item.code });
      const code = item.code;
      const msg = kind === "move" ? `${t("Cita movida a las", "Booking moved to")} ${B.time(start)}` : kind === "block" ? `${t("Hora bloqueada a las", "Time blocked at")} ${B.time(start)}` : `${t("Cita anotada a las", "Booking added at")} ${B.time(start)}`;
      dlg.close(); paint();
      say(msg, kind === "move" ? () => S.update(code, { barberId: before.barberId, date: before.date, start: before.start }) : () => S.remove(code));
    });
  }

  document.addEventListener("click", e => {
    const q = s => e.target.closest(s);
    let x;
    if (e.target === dlg) return dlg.close();
    if ((x = q("[data-do]"))) {
      const what = x.dataset.do, code = x.dataset.code;
      if (what === "close") return dlg.close();
      let msg, undo;
      if (what === "move") { const a = S.find(code); return editor("move", { code, barberId: a.barberId, serviceId: a.serviceId, date: a.date, start: a.start }); }
      if (what === "remove") {
        const copy = Object.assign({}, S.find(code));
        S.remove(code);
        msg = t("Hora liberada", "Time freed"); undo = () => S.add(copy);
      } else if (what === "reset-yes") {
        S.reset(); st.last = null; msg = t("Agenda de ejemplo restaurada", "Sample calendar restored");
      } else {
        const a = S.find(code), before = a.status;
        S.update(code, { status: what });
        const done = { llego: ["marcada como atendida", "marked completed"], noshow: ["marcada como no llegó", "marked as no-show"], cancelada: ["cancelada", "cancelled"], confirmada: ["confirmada de nuevo", "confirmed again"] }[what];
        msg = `${t("Cita de", "Booking for")} ${a.name} ${t(...done)}`; undo = () => S.update(code, { status: before });
      }
      dlg.close(); paint(); return say(msg, undo);
    }
    if ((x = q("[data-code]"))) return detail(x.dataset.code);
    if ((x = q("[data-date]"))) { st.date = x.dataset.date; paint(); return document.querySelector(`[data-date="${st.date}"]`).focus(); }
    if ((x = q("[data-view]"))) { st.view = x.dataset.view; paint(); return document.querySelector(`[data-view="${st.view}"]`).focus(); }
    if ((x = q("[data-tab]"))) { st.barber = x.dataset.tab; paint(); return document.querySelector(`[data-tab="${st.barber}"]`).focus(); }
    if ((x = q("[data-a]"))) {
      const a = x.dataset.a;
      if (a === "prev" || a === "next" || a === "today") { st.date = a === "today" ? S.now().date : S.addDays(st.date, a === "next" ? 1 : -1); paint(); return document.querySelector(`[data-a="${a}"]`).focus(); }
      if (a === "new") return editor("new");
      if (a === "block") return editor("block", { dur: 30 });
      if (a === "reset") return show(`<h2 id="dlg-t">${t("¿Reiniciar la demo?", "Reset the demo?")}</h2><p>${t("Se borran las citas y bloqueos creados en este navegador y vuelve la agenda de ejemplo.", "Bookings and blocks created in this browser are erased and the sample calendar comes back.")}</p><div class="btns"><button type="button" class="btn sm" data-do="reset-yes">${t("Reiniciar", "Reset")}</button><button type="button" class="btn ghost sm" data-do="close">${t("Cancelar", "Cancel")}</button></div>`);
    }
    if ((x = q("[data-col]")) && e.target === x) {
      const h = B.hours[S.weekday(st.date)];
      const start = h[0] + Math.floor((e.clientY - x.getBoundingClientRect().top) / PX / 30) * 30;
      if (st.date >= S.now().date) editor("new", { barberId: x.dataset.col, start });
    }
  });
  document.addEventListener("change", e => { if (e.target.id === "pick" && e.target.value) { st.date = e.target.value; paint(); } });
  addEventListener("storage", e => { if (e.key === S.KEY) paint(); });
  B.onLang(() => { bar(); paint(); if (dlg.open) dlg.close(); });
})();
