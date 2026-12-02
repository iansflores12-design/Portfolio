/* Agenda de la demo en localStorage. Nada sale del navegador. */
(function () {
  const B = window.Brisa;
  const KEY = "brisa.agenda.v1", MINE = "brisa.mias.v1";
  const pad = n => String(n).padStart(2, "0");
  let memory = {};
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return memory[k] || null; } };
  const set = (k, v) => { memory[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };

  /* La hora que cuenta es la de Miami, no la del visitante. */
  function now() {
    const p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date()).forEach(x => p[x.type] = x.value);
    return { date: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute };
  }
  const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
  const weekday = s => toDate(s).getDay();
  const works = (barber, date) => !!B.hours[weekday(date)] && !barber.off.includes(weekday(date));

  function rng(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  const NAMES = ["Luis Ortega", "Kevin Santos", "Marco Díaz", "Julio Herrera", "Anthony Cruz", "Pedro Salas", "David Romero", "Héctor Vidal", "Samuel Peña", "Óscar Lima", "Jordan Reyes", "Mateo Rivas", "Iván Soto", "Chris Medina", "Rafael Nieto", "Emilio Duarte", "Nelson Vega", "Adrián Mora", "Gabriel Luna", "Tony Acosta"];
  const overlaps = (list, start, dur) => list.some(a => start < a.start + a.dur && a.start < start + dur);

  function seedDay(date) {
    const out = [];
    const today = now().date;
    const ahead = Math.round((toDate(date) - toDate(today)) / 864e5);
    B.barbers.forEach(b => {
      if (!works(b, date)) return;
      const r = rng(date + b.id);
      const [open, close] = B.hours[weekday(date)];
      const fill = ahead <= 0 ? .68 : ahead < 3 ? .46 : ahead < 7 ? .32 : .18;
      let t = open;
      let i = 0;
      while (t < close - 30) {
        if (t >= b.lunch && t < b.lunch + 60) { t = b.lunch + 60; continue; }
        if (r() < fill) {
          const pool = b.services.filter(id => ["clasico", "fade", "barba", "combo", "fade", "afeitado", "tijera", "nino", "lineas"].includes(id));
          const s = B.service(pool[Math.floor(r() * pool.length)]);
          const lunchClash = t < b.lunch && t + s.min > b.lunch;
          if (t + s.min <= close && !lunchClash) {
            const n = Math.floor(r() * NAMES.length);
            out.push({ code: "S" + date.slice(5).replace("-", "") + b.id.slice(0, 2).toUpperCase() + i++, type: "cita", barberId: b.id, serviceId: s.id, date, start: t, dur: s.min,
              name: NAMES[n], phone: "(305) 555-01" + pad(Math.floor(r() * 99)), note: "", status: ahead < 0 || (ahead === 0 && t + s.min <= now().min) ? (r() < .08 ? "noshow" : "llego") : "confirmada", source: r() < .6 ? "web" : "panel" });
            t += Math.ceil(s.min / 15) * 15;
            continue;
          }
        }
        t += 30;
      }
    });
    return out;
  }

  function demoBooking(list) {
    let date = addDays(now().date, 2);
    const b = B.barber("yoel");
    while (!works(b, date)) date = addDays(date, 1);
    const dur = 45;
    for (let t = B.hours[weekday(date)][0] + 60; t < 1100; t += 15) {
      const day = list.filter(a => a.date === date && a.barberId === "yoel" && a.status !== "cancelada");
      if (!overlaps(day, t, dur) && !(t < b.lunch + 60 && b.lunch < t + dur)) {
        list.push({ code: "BR-DEMO", type: "cita", barberId: "yoel", serviceId: "fade", date, start: t, dur, name: "Carlos Méndez", phone: "(305) 555-0147", note: "Fade medio, arriba solo tijera.", status: "confirmada", source: "web" });
        return;
      }
    }
  }

  function state() {
    let st = get(KEY);
    const today = now().date;
    const fresh = !st || !Array.isArray(st.list);
    if (fresh) st = { days: [], list: [] };
    let changed = fresh;
    for (let i = -7; i <= 21; i++) {
      const d = addDays(today, i);
      if (!st.days.includes(d)) { st.days.push(d); st.list.push(...seedDay(d)); changed = true; }
    }
    const demo = st.list.find(a => a.code === "BR-DEMO");
    if (!demo || demo.date < today) { st.list = st.list.filter(a => a.code !== "BR-DEMO"); demoBooking(st.list); changed = true; }
    if (changed) set(KEY, st);
    return st;
  }

  const active = a => a.status !== "cancelada";
  const forDay = (date, barberId) => state().list.filter(a => a.date === date && (!barberId || a.barberId === barberId)).sort((a, b) => a.start - b.start);
  const find = code => state().list.find(a => a.code === code);

  function slotFree(barber, date, start, dur, ignore, owner) {
    if (!works(barber, date)) return false;
    const [open, close] = B.hours[weekday(date)];
    const n = now();
    /* El dueño puede anotar a alguien que acaba de entrar; la web no. */
    if (date < n.date || (!owner && date === n.date && start < n.min + 15)) return false;
    if (start < open || start + dur > close) return false;
    if (start < barber.lunch + 60 && barber.lunch < start + dur) return false;
    return !overlaps(forDay(date, barber.id).filter(a => active(a) && a.code !== ignore), start, dur);
  }

  /* Devuelve [{start, barbers:[ids]}] cada 30 minutos, o cada 15 si el servicio es corto. */
  function freeSlots(barberId, serviceId, date, ignore, owner) {
    const s = B.service(serviceId);
    const hours = B.hours[weekday(date)];
    if (!s || !hours) return [];
    const who = B.barbers.filter(b => (barberId === "any" || b.id === barberId) && b.services.includes(serviceId));
    const out = [];
    const step = s.min <= 15 ? 15 : 30;
    for (let t = hours[0]; t + s.min <= hours[1]; t += step) {
      const ids = who.filter(b => slotFree(b, date, t, s.min, ignore, owner)).map(b => b.id);
      if (ids.length) out.push({ start: t, barbers: ids });
    }
    return out;
  }

  function nextFree(barberId, serviceId) {
    const today = now().date;
    const b = B.barber(barberId);
    const sid = serviceId || (b && b.services.includes("fade") ? "fade" : b ? b.services[0] : "fade");
    for (let i = 0; i < 21; i++) {
      const date = addDays(today, i);
      const slots = freeSlots(barberId, sid, date);
      if (slots.length) return { date, start: slots[0].start, serviceId: sid };
    }
    return null;
  }

  /* Con "cualquiera", se asigna quien tenga menos citas ese día. */
  function pickBarber(ids, date) {
    return ids.slice().sort((x, y) => forDay(date, x).filter(active).length - forDay(date, y).filter(active).length)[0];
  }

  function newCode() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let c;
    do { c = "BR-" + Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join(""); } while (find(c));
    return c;
  }

  function add(entry) {
    const st = state();
    const item = Object.assign({ code: newCode(), type: "cita", note: "", status: "confirmada", source: "web" }, entry);
    st.list.push(item);
    set(KEY, st);
    return item;
  }
  function update(code, patch) {
    const st = state();
    const item = st.list.find(a => a.code === code);
    if (!item) return null;
    Object.assign(item, patch);
    set(KEY, st);
    return item;
  }
  function remove(code) {
    const st = state();
    st.list = st.list.filter(a => a.code !== code);
    set(KEY, st);
  }
  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(MINE); } catch (e) { /* nada */ }
    memory = {};
  }

  B.store = {
    KEY, now, toDate, iso, addDays, weekday, works, slotFree, forDay, find, freeSlots, nextFree, pickBarber, add, update, remove, reset, overlaps,
    all: () => state().list,
    mine: () => get(MINE) || [],
    remember: code => { const m = get(MINE) || []; if (!m.includes(code)) set(MINE, [code, ...m].slice(0, 12)); }
  };
})();
