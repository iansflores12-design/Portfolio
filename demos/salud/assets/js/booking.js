/* Reservar y Mi cita. Todo se guarda en este navegador. */
(function () {
  const B = window.Brisa, S = B.store, t = B.t, tr = B.tr, esc = B.esc;
  const $ = (s, el) => (el || document).querySelector(s);
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const digits = s => String(s || "").replace(/\D/g, "");
  const HORIZON = 21;

  /* ---------- piezas comunes ---------- */
  function dayStrip(name, barber, service, selected, ignore) {
    const today = S.now().date;
    let html = "";
    for (let i = 0; i < HORIZON; i++) {
      const d = S.addDays(today, i);
      const free = service ? S.freeSlots(barber, service, d, ignore).length : (B.hours[S.weekday(d)] ? 1 : 0);
      const f = o => B.fmtDate(d, o).replace(".", "");
      const label = B.fmtDate(d) + (free ? "" : t(", sin horas libres", ", no openings"));
      html += `<label class="opt"><input type="radio" name="${name}" value="${d}" ${d === selected ? "checked" : ""} ${free ? "" : "disabled"} aria-label="${esc(label)}">
        <span aria-hidden="true"><small>${f({ weekday: "short" })}</small><b>${f({ day: "numeric" })}</b><small>${f({ month: "short" })}</small></span></label>`;
    }
    return `<div class="daystrip" role="radiogroup" aria-label="${t("Día", "Day")}">${html}</div>`;
  }
  function firstDay(barber, service, ignore) {
    const today = S.now().date;
    for (let i = 0; i < HORIZON; i++) {
      const d = S.addDays(today, i);
      if (S.freeSlots(barber, service, d, ignore).length) return d;
    }
    return null;
  }
  function timeGrid(name, slots, selected) {
    if (!slots.length) return `<p class="empty">${t("Ese día ya no quedan horas. Prueba con otro día o con otro barbero.", "No times left that day. Try another day or barber.")}</p>`;
    const groups = [[t("Mañana", "Morning"), 0, 720], [t("Tarde", "Afternoon"), 720, 1020], [t("Al final del día", "Evening"), 1020, 1440]];
    return groups.map(g => {
      const list = slots.filter(s => s.start >= g[1] && s.start < g[2]);
      if (!list.length) return "";
      return `<p class="group-t">${g[0]}</p><div class="opts times" role="radiogroup" aria-label="${g[0]}">${list.map(s => `<label class="opt"><input type="radio" name="${name}" value="${s.start}" ${s.start === selected ? "checked" : ""}><span>${B.time(s.start)}</span></label>`).join("")}</div>`;
    }).join("");
  }

  function ics(a) {
    const s = B.service(a.serviceId), b = B.barber(a.barberId);
    const stamp = (date, m) => date.replace(/-/g, "") + "T" + String(Math.floor(m / 60)).padStart(2, "0") + String(m % 60).padStart(2, "0") + "00";
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Brisa demo//ES", "BEGIN:VEVENT", "UID:" + a.code + "@barberiabrisa.example",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""), "DTSTART;TZID=America/New_York:" + stamp(a.date, a.start), "DTEND;TZID=America/New_York:" + stamp(a.date, a.start + a.dur),
      "SUMMARY:" + tr(s.name) + " - " + B.biz.name + " (demo)", "DESCRIPTION:" + t("Con ", "With ") + b.name + ". " + t("Código ", "Code ") + a.code,
      "LOCATION:" + B.biz.street + "\\, " + B.biz.city.replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: "brisa-" + a.code + ".ics" });
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    B.toast(t("Archivo de calendario descargado", "Calendar file downloaded"));
  }

  function rows(a) {
    const s = B.service(a.serviceId), b = B.barber(a.barberId);
    return `<dl>
      <div><dt>${t("Servicio", "Service")}</dt><dd>${tr(s.name)}</dd></div>
      <div><dt>${t("Barbero", "Barber")}</dt><dd>${b.name}</dd></div>
      <div><dt>${t("Día", "Day")}</dt><dd>${B.fmtDate(a.date)}</dd></div>
      <div><dt>${t("Hora", "Time")}</dt><dd class="num">${B.time(a.start)} – ${B.time(a.start + a.dur)}</dd></div>
      <div><dt>${t("Nombre", "Name")}</dt><dd dir="auto">${esc(a.name)}</dd></div>
      ${a.note ? `<div><dt>${t("Nota", "Note")}</dt><dd dir="auto">${esc(a.note)}</dd></div>` : ""}
    </dl><div class="total"><span>${t("Se paga en el local", "Pay at the shop")}</span><b class="num">${B.money(s.price)}</b></div>`;
  }

  /* ---------- Reservar ---------- */
  function bookingPage() {
    const root = $("#book-root");
    const st = { barber: "any", service: null, date: null, time: null, name: "", phone: "", note: "", done: params.get("hecha") };
    const qb = params.get("barbero"), qs = params.get("servicio"), qd = params.get("fecha"), qh = params.get("hora"), foto = params.get("foto");
    if (B.barber(qb)) st.barber = qb;
    if (B.service(qs) && (st.barber === "any" || B.barber(st.barber).services.includes(qs))) st.service = qs;
    if (st.service) {
      st.date = qd && S.freeSlots(st.barber, st.service, qd).length ? qd : firstDay(st.barber, st.service);
      if (qh && S.freeSlots(st.barber, st.service, st.date).some(x => x.start === +qh)) st.time = +qh;
    }
    const photoRef = B.gallery.find(g => g.img === foto);
    let refNote = !!photoRef;

    const barberOpts = () => `<label class="opt"><input type="radio" name="barber" value="any" ${st.barber === "any" ? "checked" : ""}><span><span class="any">${B.icon("users")}</span><b>${t("Cualquiera", "Anyone")}</b><small>${t("El primero libre", "First one free")}</small></span></label>` +
      B.barbers.map(b => `<label class="opt"><input type="radio" name="barber" value="${b.id}" ${st.barber === b.id ? "checked" : ""}><span><img src="${B.img(b.img)}" alt=""><b>${b.first}</b><small>${tr(b.role)}</small></span></label>`).join("");

    function serviceOpts() {
      const b = B.barber(st.barber);
      return B.groups.map(g => `<p class="group-t">${tr(g.name)}</p><div class="opts services">${B.services.filter(s => s.group === g.id).map(s => {
        const off = b && !b.services.includes(s.id);
        return `<label class="opt svc"><input type="radio" name="service" value="${s.id}" ${st.service === s.id ? "checked" : ""} ${off ? "disabled" : ""}><span><b>${tr(s.name)}</b><em class="num">${B.money(s.price)}</em><small>${off ? t("No lo hace " + b.first, b.first + " does not offer it") : B.dur(s.min)}</small></span></label>`;
      }).join("")}</div>`).join("");
    }

    function paintDays() {
      $("#days").innerHTML = dayStrip("date", st.barber, st.service, st.date);
      const sel = $("#days input:checked");
      if (sel) { const strip = $("#days .daystrip"); strip.scrollLeft = Math.max(0, sel.parentElement.offsetLeft - strip.offsetLeft - 80); }
    }
    function paintTimes() {
      const box = $("#times");
      if (!st.service) { box.innerHTML = `<p class="empty">${t("Elige un servicio y aquí salen las horas libres.", "Choose a service and the open times appear here.")}</p>`; return; }
      if (!st.date) { box.innerHTML = `<p class="empty">${t("No quedan horas en las próximas tres semanas con esa combinación.", "No openings in the next three weeks for that choice.")}</p>`; return; }
      box.innerHTML = timeGrid("time", S.freeSlots(st.barber, st.service, st.date), st.time);
    }
    function paintTicket() {
      const s = B.service(st.service), b = B.barber(st.barber);
      const v = (x, empty) => x ? `<dd>${x}</dd>` : `<dd class="vacio">${empty || t("Sin elegir", "Not chosen")}</dd>`;
      $("#summary").innerHTML = `<dl>
        <div><dt>${t("Barbero", "Barber")}</dt>${v(b ? b.name : t("El primero libre", "First one free"))}</div>
        <div><dt>${t("Servicio", "Service")}</dt>${v(s && tr(s.name))}</div>
        <div><dt>${t("Día", "Day")}</dt>${v(st.date && B.fmtDate(st.date))}</div>
        <div><dt>${t("Hora", "Time")}</dt>${v(st.time != null && B.time(st.time))}</div>
        <div><dt>${t("Duración", "Length")}</dt>${v(s && B.dur(s.min), "–")}</div>
      </dl><div class="total"><span>${t("Total en el local", "Total at the shop")}</span><b class="num">${s ? B.money(s.price) : "$0"}</b></div>`;
      $("#s1").classList.add("done");
      $("#s2").classList.toggle("done", !!st.service);
      $("#s3").classList.toggle("done", st.time != null);
      $("#s4").classList.toggle("done", st.name.trim().length > 1 && digits(st.phone).length >= 10);
    }

    function done() {
      const a = S.find(st.done);
      if (!a) { st.done = null; history.replaceState(null, "", location.pathname); return form(); }
      root.innerHTML = `<div class="done-card"><div class="ticket"><div class="in">
          <h2 tabindex="-1" id="done-t">${a.status === "cancelada" ? t("Cita cancelada", "Booking cancelled") : t("Tu silla queda apartada", "Your chair is saved")}</h2>
          <p class="muted">${t("Guarda este código para cambiar o cancelar:", "Keep this code to change or cancel:")}</p>
          <p class="code">${a.code}</p>${rows(a)}
          <p class="small">${t("Demo: la reserva solo existe en este navegador y no se envió ningún mensaje.", "Demo: this booking only exists in this browser and no message was sent.")}</p>
        </div></div>
        <div class="btns"><button type="button" class="btn" id="ics">${t("Añadir al calendario", "Add to calendar")}</button>
          <a class="btn ghost" href="${B.base}mi-cita/?codigo=${a.code}">${t("Ver o cambiar", "View or change")}</a>
          <a class="btn ghost" href="${B.base}reservar/">${t("Reservar otra", "Book another")}</a></div></div>`;
      $("#ics").onclick = () => ics(a);
    }

    function form() {
      root.innerHTML = `<div class="book">
        <form id="form" novalidate>
          <fieldset class="step" id="s1"><legend><i aria-hidden="true">1</i>${t("Con quién", "Who with")}</legend><div class="opts barbers">${barberOpts()}</div></fieldset>
          <fieldset class="step" id="s2"><legend><i aria-hidden="true">2</i>${t("Qué te hacemos", "What you need")}</legend><div id="svcs">${serviceOpts()}</div></fieldset>
          <fieldset class="step" id="s3"><legend><i aria-hidden="true">3</i>${t("Cuándo", "When")}</legend><div id="days"></div><div id="times" aria-live="polite"></div></fieldset>
          <fieldset class="step" id="s4"><legend><i aria-hidden="true">4</i>${t("Tus datos", "Your details")}</legend>
            <div class="fields">
              <div class="field"><label for="f-name">${t("Nombre", "Name")}</label><input id="f-name" name="name" autocomplete="off" maxlength="60" value="${esc(st.name)}" aria-describedby="e-name" required><span class="err" id="e-name"></span></div>
              <div class="field"><label for="f-phone">${t("Teléfono", "Phone")}</label><input id="f-phone" name="phone" type="tel" maxlength="20" inputmode="tel" autocomplete="off" placeholder="(305) 555-0123" value="${esc(st.phone)}" aria-describedby="h-phone e-phone" required><span class="hint" id="h-phone">${t("Es una demo: usa un número inventado.", "This is a demo: use a made-up number.")}</span><span class="err" id="e-phone"></span></div>
              <div class="field full"><label for="f-note">${t("Algo que debamos saber (opcional)", "Anything we should know (optional)")}</label><textarea id="f-note" name="note" maxlength="200">${esc(st.note)}</textarea></div>
            </div>
          </fieldset>
        </form>
        <aside class="ticket" aria-label="${t("Resumen de tu cita", "Your booking summary")}"><div class="in">
          <h2>${t("Tu cita", "Your visit")}</h2><div id="summary" aria-live="polite"></div>
          <button class="btn" type="submit" form="form">${t("Confirmar reserva", "Confirm booking")}</button>
          <p class="form-err" id="form-err" role="alert"></p>
          <p class="small">${t("Puedes cambiarla o cancelarla hasta 3 horas antes.", "You can change or cancel up to 3 hours before.")}</p>
        </div></aside></div>`;
      if (refNote && !st.note) { st.note = t("Quiero el corte de la galería: ", "I want this gallery cut: ") + tr(photoRef.name); $("#f-note").value = st.note; refNote = false; }
      paintDays(); paintTimes(); paintTicket();

      const f = $("#form");
      f.addEventListener("change", e => {
        const n = e.target.name;
        if (n === "barber") {
          st.barber = e.target.value;
          if (st.service && st.barber !== "any" && !B.barber(st.barber).services.includes(st.service)) st.service = null;
          $("#svcs").innerHTML = serviceOpts();
          refreshDates();
        }
        if (n === "service") { st.service = e.target.value; refreshDates(); }
        if (n === "date") { st.date = e.target.value; st.time = null; paintTimes(); }
        if (n === "time") st.time = +e.target.value;
        $("#form-err").textContent = "";
        paintTicket();
      });
      f.addEventListener("input", e => {
        if (["name", "phone", "note"].includes(e.target.name)) {
          st[e.target.name] = e.target.value;
          e.target.removeAttribute("aria-invalid");
          const er = $("#e-" + e.target.name); if (er) er.textContent = "";
          paintTicket();
        }
      });
      f.addEventListener("submit", submit);
    }

    function refreshDates() {
      if (!st.service) { st.date = null; st.time = null; }
      else {
        if (!st.date || !S.freeSlots(st.barber, st.service, st.date).length) st.date = firstDay(st.barber, st.service);
        if (st.time != null && !S.freeSlots(st.barber, st.service, st.date).some(x => x.start === st.time)) st.time = null;
      }
      paintDays(); paintTimes();
    }

    function submit(e) {
      e.preventDefault();
      const fail = (msg, el) => { $("#form-err").textContent = msg; el.scrollIntoView({ block: "center" }); const i = el.matches("input") ? el : el.querySelector("input:not(:disabled)"); if (i) i.focus({ preventScroll: true }); };
      if (!st.service) return fail(t("Falta elegir el servicio.", "Choose a service."), $("#s2"));
      if (st.time == null || !st.date) return fail(t("Falta elegir la hora.", "Choose a time."), $("#s3"));
      let bad = null;
      const check = (id, ok, msg) => { const i = $("#f-" + id); if (!ok) { i.setAttribute("aria-invalid", "true"); $("#e-" + id).textContent = msg; bad = bad || i; } };
      check("name", st.name.trim().length > 1, t("Escribe tu nombre.", "Enter your name."));
      check("phone", digits(st.phone).length >= 10, t("Escribe los 10 números, con el código de área.", "Enter all 10 digits, with area code."));
      if (bad) return fail(t("Revisa tus datos.", "Check your details."), bad);
      const slot = S.freeSlots(st.barber, st.service, st.date).find(x => x.start === st.time);
      if (!slot) { st.time = null; paintTimes(); paintTicket(); return fail(t("Esa hora se acaba de ocupar. Elige otra.", "That time was just taken. Pick another."), $("#s3")); }
      const a = S.add({ barberId: st.barber === "any" ? S.pickBarber(slot.barbers, st.date) : st.barber, serviceId: st.service, date: st.date, start: st.time, dur: B.service(st.service).min, name: st.name.trim(), phone: st.phone.trim(), note: st.note.trim() });
      S.remember(a.code);
      st.done = a.code;
      history.replaceState(null, "", location.pathname + "?hecha=" + a.code);
      done();
      scrollTo(0, 0);
      $("#done-t").focus({ preventScroll: true });
    }

    B.onLang(() => st.done ? done() : form());
  }

  /* ---------- Mi cita ---------- */
  function minePage() {
    const root = $("#mine-root");
    const st = { code: null, view: null, date: null, time: null, barber: null };
    const q = (params.get("codigo") || "").toUpperCase();
    if (q && S.mine().includes(q) && S.find(q)) st.code = q;

    const STATUS = { confirmada: ["Confirmada", "Confirmed"], cancelada: ["Cancelada", "Cancelled"], llego: ["Atendida", "Completed"], noshow: ["No llegó", "No-show"] };
    const minutesLeft = a => { const n = S.now(); return Math.round((S.toDate(a.date) - S.toDate(n.date)) / 864e5) * 1440 + a.start - n.min; };

    function side() {
      const mine = S.mine().map(S.find).filter(Boolean);
      return `<div class="panel"><h2>${t("Buscar mi cita", "Find my booking")}</h2>
        <form id="lookup" novalidate><div class="fields">
          <div class="field"><label for="l-code">${t("Código", "Code")}</label><input id="l-code" autocomplete="off" autocapitalize="characters" placeholder="BR-XXXX" value="${esc(q)}"></div>
          <div class="field"><label for="l-last">${t("Últimos 4 números del teléfono", "Last 4 digits of your phone")}</label><input id="l-last" inputmode="numeric" maxlength="4" autocomplete="off"></div>
        </div><button class="btn" type="submit">${t("Ver mi cita", "Show my booking")}</button><p class="form-err" id="l-err" role="alert"></p></form>
        ${mine.length ? `<h3 style="margin-top:24px;font-size:20px">${t("Reservadas en este dispositivo", "Booked on this device")}</h3><ul class="mine">${mine.map(a => `<li><button type="button" data-open="${a.code}"><b>${a.code}</b><span class="num">${B.when(a.date, a.start)}</span></button></li>`).join("")}</ul>` : ""}
        <p class="demo-tip">${t("Para probar sin reservar: código", "To try it without booking: code")} <b>BR-DEMO</b> ${t("y teléfono terminado en", "and phone ending in")} <b>0147</b>. <button type="button" class="link" id="fill" style="border:0;background:none;padding:0;font:inherit;cursor:pointer">${t("Rellenar", "Fill it in")}</button></p></div>`;
    }

    function detail() {
      const a = st.code && S.find(st.code);
      if (!a) return `<div class="empty"><h3 style="margin-bottom:8px">${t("Aquí aparece tu cita", "Your booking shows here")}</h3><p>${t("Escribe el código que te dimos al reservar. Si todavía no tienes cita,", "Enter the code you got when booking. If you have none yet,")} <a class="link" href="${B.base}reservar/">${t("reserva una", "book one")}</a>.</p></div>`;
      const left = minutesLeft(a), future = left > 0, editable = a.status === "confirmada" && left >= 180;
      let actions = "";
      if (editable && !st.view) actions = `<div class="btns" style="margin-top:20px"><button type="button" class="btn" data-act="change">${t("Cambiar día u hora", "Change day or time")}</button><button type="button" class="btn ghost" data-act="cancel">${t("Cancelar cita", "Cancel booking")}</button></div>`;
      else if (a.status === "confirmada" && future && !editable) actions = `<p class="demo-tip">${t("Faltan menos de 3 horas. Para cambiarla, llama al", "Less than 3 hours to go. To change it, call")} <a href="tel:${B.biz.tel}">${B.biz.phone}</a>.</p>`;
      else if (a.status !== "confirmada" || !future) actions = `<div class="btns" style="margin-top:20px"><a class="btn" href="${B.base}reservar/?barbero=${a.barberId}&servicio=${a.serviceId}">${t("Reservar de nuevo", "Book again")}</a></div>`;
      if (st.view === "cancel") actions = `<div class="confirm-box" role="alertdialog" aria-labelledby="c-t"><p id="c-t"><strong>${t("¿Cancelar la cita del", "Cancel the booking on")} ${B.fmtDate(a.date).toLowerCase()}?</strong><br>${t("La hora queda libre para otra persona.", "The time opens up for someone else.")}</p><div class="btns"><button type="button" class="btn sm" data-act="cancel-yes">${t("Sí, cancelar", "Yes, cancel it")}</button><button type="button" class="btn ghost sm" data-act="back">${t("Conservarla", "Keep it")}</button></div></div>`;
      let change = "";
      if (st.view === "change") {
        const who = B.barbers.filter(b => b.services.includes(a.serviceId));
        change = `<form class="change" id="change"><h3>${t("Elige el nuevo horario", "Pick the new time")}</h3>
          <div class="field" style="margin-bottom:16px"><label for="c-barber">${t("Barbero", "Barber")}</label><select id="c-barber" name="barber">${who.map(b => `<option value="${b.id}" ${b.id === st.barber ? "selected" : ""}>${b.name}</option>`).join("")}</select></div>
          ${dayStrip("cdate", st.barber, a.serviceId, st.date, a.code)}
          <div>${st.date ? timeGrid("ctime", S.freeSlots(st.barber, a.serviceId, st.date, a.code), st.time) : `<p class="empty">${t("Sin horas libres con este barbero.", "No openings with this barber.")}</p>`}</div>
          <div class="btns" style="margin-top:20px"><button class="btn" type="submit" ${st.time == null ? "disabled" : ""}>${t("Guardar cambio", "Save change")}</button><button type="button" class="btn ghost" data-act="back">${t("Dejar como estaba", "Keep as it was")}</button></div></form>`;
      }
      return `<div class="cita">
        <div class="ticket"><div class="in"><span class="status ${a.status}">${t(...STATUS[a.status])}</span>
        <h2 class="code" tabindex="-1" id="c-code">${a.code}</h2>${rows(a)}</div></div>
        ${actions}${change}${a.status === "confirmada" && future && !st.view ? `<p style="margin-top:16px"><button type="button" class="btn ghost sm" data-act="ics">${t("Añadir al calendario", "Add to calendar")}</button></p>` : ""}</div>`;
    }

    function paint(focus) {
      const strip = $("#detail .daystrip"), x = strip ? strip.scrollLeft : 0;
      $("#detail").innerHTML = detail();
      const s2 = $("#detail .daystrip"); if (s2) s2.scrollLeft = x;
      if (focus) { const el = $(focus); if (el) el.focus({ preventScroll: true }); }
    }
    function render() {
      root.innerHTML = `<div class="lookup"><div id="side">${side()}</div><div id="detail">${detail()}</div></div>`;
    }
    /* Deshacer solo si el horario anterior sigue libre. */
    function undoable(code, patch) {
      return { label: t("Deshacer", "Undo"), fn: () => {
        const a = Object.assign({}, S.find(code), patch);
        if (!S.slotFree(B.barber(a.barberId), a.date, a.start, a.dur, code, true)) return B.toast(t("Ese horario ya se ocupó", "That time is taken now"));
        S.update(code, patch); st.view = null; render(); paint("#c-code");
        B.toast(t("Cambio deshecho", "Change undone"));
      } };
    }
    function open(code) {
      Object.assign(st, { code, view: null });
      paint("#c-code");
      if (matchMedia("(max-width:900px)").matches) $("#detail").scrollIntoView();
    }

    root.addEventListener("submit", e => {
      e.preventDefault();
      if (e.target.id === "lookup") {
        const code = $("#l-code").value.trim().toUpperCase(), last = digits($("#l-last").value);
        const a = S.find(code);
        if (!a || last.length !== 4 || !digits(a.phone).endsWith(last)) { $("#l-err").textContent = t("No encontramos una cita con esos datos. Revisa el código y los 4 números.", "We found no booking with those details. Check the code and the 4 digits."); return; }
        $("#l-err").textContent = "";
        S.remember(a.code);
        open(a.code);
      }
      if (e.target.id === "change" && st.time != null) {
        const a = S.find(st.code);
        if (!S.freeSlots(st.barber, a.serviceId, st.date, a.code).some(x => x.start === st.time)) { st.time = null; return paint(); }
        const code = st.code, before = Object.assign({}, a);
        S.update(code, { barberId: st.barber, date: st.date, start: st.time });
        st.view = null;
        render(); paint("#c-code");
        B.toast(t("Tu cita quedó con el horario nuevo", "Your booking has its new time"), undoable(code, { barberId: before.barberId, date: before.date, start: before.start }));
      }
    });
    root.addEventListener("click", e => {
      const o = e.target.closest("[data-open]"), act = e.target.closest("[data-act]");
      if (o) return open(o.dataset.open);
      if (e.target.closest("#fill")) { $("#l-code").value = "BR-DEMO"; $("#l-last").value = "0147"; $("#lookup button[type=submit]").focus(); return; }
      if (!act) return;
      const a = S.find(st.code), what = act.dataset.act;
      if (what === "ics") return ics(a);
      if (what === "back") { st.view = null; return paint("#c-code"); }
      if (what === "cancel") { st.view = "cancel"; return paint(".confirm-box button"); }
      if (what === "cancel-yes") {
        S.update(a.code, { status: "cancelada" }); st.view = null; render(); paint("#c-code");
        return B.toast(t("Cita cancelada", "Booking cancelled"), undoable(a.code, { status: "confirmada" }));
      }
      if (what === "change") {
        Object.assign(st, { view: "change", barber: a.barberId, time: null });
        st.date = S.freeSlots(a.barberId, a.serviceId, a.date, a.code).length ? a.date : firstDay(a.barberId, a.serviceId, a.code);
        return paint("#c-barber");
      }
    });
    root.addEventListener("change", e => {
      if (st.view !== "change") return;
      const a = S.find(st.code), n = e.target.name;
      if (n === "barber") { st.barber = e.target.value; st.time = null; if (!st.date || !S.freeSlots(st.barber, a.serviceId, st.date, a.code).length) st.date = firstDay(st.barber, a.serviceId, a.code); paint("#c-barber"); }
      if (n === "cdate") { st.date = e.target.value; st.time = null; paint(`input[name=cdate][value="${st.date}"]`); }
      if (n === "ctime") { st.time = +e.target.value; paint(`input[name=ctime][value="${st.time}"]`); }
    });
    addEventListener("storage", e => { if (e.key === S.KEY) render(); });
    B.onLang(render);
  }

  if (page === "reservar") bookingPage();
  if (page === "mi-cita") minePage();
})();
