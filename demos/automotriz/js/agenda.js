/* Agenda de la demo. Vive solo en localStorage de este navegador: no se envía nada. */
(function () {
  'use strict';
  var TP = (window.TP = window.TP || {});
  var CLAVE = 'tp_agenda_v1';
  var PASO = 30;
  // Bahías físicas del taller ficticio
  var BAHIAS = [
    { id: 'm1', area: 'mec', n: ['Bahía 1', 'Bay 1'] },
    { id: 'm2', area: 'mec', n: ['Bahía 2', 'Bay 2'] },
    { id: 'd1', area: 'det', n: ['Detailing', 'Detail bay'] }
  ];
  var ESTADOS = [
    { id: 'pedida', n: ['Pedida', 'Requested'] },
    { id: 'confirmada', n: ['Confirmada', 'Confirmed'] },
    { id: 'taller', n: ['En el taller', 'In the shop'] },
    { id: 'lista', n: ['Lista para recoger', 'Ready for pickup'] },
    { id: 'entregada', n: ['Entregada', 'Delivered'] },
    { id: 'cancelada', n: ['Cancelada', 'Cancelled'] }
  ];

  var memoria = null; // respaldo si localStorage no está disponible

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fecha(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2], 12); }
  function hoy() { return iso(new Date()); }
  function sumar(s, n) { var d = fecha(s); d.setDate(d.getDate() + n); return iso(d); }
  function horarioDe(s) { return TP.negocio.horario[fecha(s).getDay()]; }

  function codigo(existentes) {
    var letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var c;
    do {
      c = 'TP-';
      for (var i = 0; i < 4; i++) c += letras.charAt(Math.floor(Math.random() * letras.length));
    } while (existentes.some(function (x) { return x.codigo === c; }));
    return c;
  }

  function totales(ids, tipo) {
    var t = { precio: 0, mec: 0, det: 0, min: 0 };
    ids.forEach(function (id) {
      var it = TP.item(id);
      if (!it) return;
      t.precio += it.precio[tipo] || 0;
      t[it.area] += it.min;
      t.min += it.min;
    });
    return t;
  }

  // Reparte el trabajo en tramos: primero mecánica, después detailing, y busca bahía libre
  function acomodar(data, dia, inicio, ids, ignorar) {
    var h = horarioDe(dia);
    if (!h) return null;
    if (data.bloqueos.some(function (b) { return b.dia === dia && b.todo; })) return null;
    var t = totales(ids, 'sedan');
    var tramos = [];
    var cursor = inicio;
    var areas = ['mec', 'det'];
    for (var a = 0; a < areas.length; a++) {
      var area = areas[a];
      var dur = t[area];
      if (!dur) continue;
      var fin = cursor + dur;
      if (cursor < h[0] || fin > h[1]) return null;
      var libre = null;
      for (var i = 0; i < BAHIAS.length; i++) {
        var b = BAHIAS[i];
        if (b.area !== area) continue;
        var ocupada = data.citas.some(function (c) {
          if (c.dia !== dia || c.estado === 'cancelada' || c.codigo === ignorar) return false;
          return c.tramos.some(function (s) { return s.bahia === b.id && s.ini < fin && s.ini + s.dur > cursor; });
        }) || data.bloqueos.some(function (x) {
          return x.dia === dia && !x.todo && (x.bahia === b.id || x.bahia === 'todas') && x.ini < fin && x.fin > cursor;
        });
        if (!ocupada) { libre = b.id; break; }
      }
      if (!libre) return null;
      tramos.push({ bahia: libre, ini: cursor, dur: dur });
      cursor = fin;
    }
    return tramos.length ? tramos : null;
  }

  function horasLibres(dia, ids, ignorar) {
    var data = leer();
    var h = horarioDe(dia);
    if (!h || !ids.length) return [];
    var ahora = new Date();
    var minAhora = ahora.getHours() * 60 + ahora.getMinutes();
    var out = [];
    for (var m = h[0]; m < h[1]; m += PASO) {
      if (dia === hoy() && m < minAhora + 60) continue;
      if (dia < hoy()) break;
      if (acomodar(data, dia, m, ids, ignorar)) out.push(m);
    }
    return out;
  }

  // Siguiente día en que el taller abre, contando desde `desde`
  function abierto(desde, saltos) {
    var d = desde, n = saltos;
    while (true) {
      if (horarioDe(d)) { if (n === 0) return d; n--; }
      d = sumar(d, 1);
    }
  }

  function semilla() {
    var data = { v: 1, creada: hoy(), citas: [], bloqueos: [], mensajes: [] };
    // [días hábiles desde hoy, inicio, items, tipo, vehículo, nombre, tel, estado, nota]
    var filas = [
      [0, 450, ['aceite'], 'sedan', 'Corolla 2018 plata', 'Lupita Márquez', '0113', 'lista', ''],
      [0, 480, ['frenos'], 'suv', 'Rogue 2019 azul', 'Héctor Villaseñor', '0126', 'taller', 'Rechina del lado derecho.'],
      [0, 510, ['completo'], 'grande', 'Sienna 2017 blanca', 'Karen Whitfield', '0131', 'taller', 'Dos sillas de bebé.'],
      [0, 630, ['aire', 'filtro'], 'troca', 'Silverado 2015 roja', 'Efraín Robledo', '0144', 'confirmada', 'Solo enfría en el freeway.'],
      [0, 840, ['diagnostico'], 'sedan', 'Civic 2016 negro', 'Dayana Ortiz', '0158', 'confirmada', 'No pasó emisiones.'],
      [1, 450, ['verano'], 'suv', 'CR-V 2020 gris', 'Marcos Treviño', '0162', 'confirmada', ''],
      [1, 480, ['pulido'], 'sedan', 'Camry 2021 negro', 'Anthony Reyes', '0170', 'confirmada', ''],
      [1, 540, ['alineacion'], 'troca', 'Tacoma 2019 verde', 'Yesenia Palacios', '0175', 'pedida', 'El volante queda chueco.'],
      [1, 780, ['bateria'], 'sedan', 'Sentra 2017 blanco', 'Omar Castañeda', '0183', 'pedida', ''],
      [2, 450, ['viaje'], 'grande', 'Tahoe 2018 negra', 'Familia Zepeda', '0188', 'pedida', 'Salen a Rocky Point el sábado.'],
      [5, 450, ['ceramico'], 'troca', 'F-150 2023 azul', 'Rogelio Ibarra', '0191', 'confirmada', 'La trae a las 7:30.'],
      [3, 600, ['frenos', 'rotacion'], 'sedan', 'Elantra 2018 rojo', 'Brenda Quiñones', '0194', 'confirmada', ''],
      [3, 480, ['interior', 'mascotas'], 'suv', 'RAV4 2016 blanca', 'Steve Nakamura', '0197', 'pedida', 'Viaja con dos perros.'],
      [4, 540, ['aceite', 'lavado'], 'sedan', 'Accord 2019 gris', 'Paola Sandoval', '0109', 'confirmada', '']
    ];
    filas.forEach(function (f) {
      var dia = abierto(hoy(), f[0]);
      var tramos = acomodar(data, dia, f[1], f[2]);
      // Si ese día cierra antes (sábado), se busca el primer hueco libre
      for (var m = 450; !tramos && m < 1080; m += PASO) tramos = acomodar(data, dia, m, f[2]);
      if (!tramos) return;
      data.citas.push({
        codigo: codigo(data.citas), dia: dia, ini: tramos[0].ini, tramos: tramos, items: f[2].slice(), tipo: f[3],
        vehiculo: f[4], nombre: f[5], tel: '(480) 555-' + f[6], estado: f[7], nota: f[8],
        total: totales(f[2], f[3]).precio, origen: 'demo', creada: hoy(), espera: false
      });
    });
    // el día hábil anterior, ya entregado, para que la semana no empiece vacía
    var ayer = sumar(hoy(), -1);
    while (!horarioDe(ayer)) ayer = sumar(ayer, -1);
    [
      [480, ['aceite', 'rotacion'], 'suv', 'Forester 2017 verde', 'Nadia Fuentes', '0111'],
      [600, ['frenos'], 'sedan', 'Altima 2015 plata', 'Chuy Barrera', '0116'],
      [540, ['interior'], 'sedan', 'Mazda3 2019 rojo', 'Kevin Aldana', '0152']
    ].forEach(function (f) {
      var tramos = acomodar(data, ayer, f[0], f[1]);
      if (!tramos) return;
      data.citas.push({
        codigo: codigo(data.citas), dia: ayer, ini: tramos[0].ini, tramos: tramos, items: f[1].slice(), tipo: f[2],
        vehiculo: f[3], nombre: f[4], tel: '(480) 555-' + f[5], estado: 'entregada', nota: '',
        total: totales(f[1], f[2]).precio, origen: 'demo', creada: ayer, espera: false
      });
    });
    data.mensajes.push(
      { id: 'm1', nombre: 'Julián Ferreira', tel: '(623) 555-0120', texto: '¿Hacen alineación a trocas levantadas con rines de 22?', dia: hoy(), leido: false },
      { id: 'm2', nombre: 'Amanda Soto', tel: '(480) 555-0139', texto: 'Quiero saber si el cerámico se puede en un carro recién pintado de la defensa.', dia: sumar(hoy(), -1), leido: true }
    );
    return data;
  }

  function leer() {
    var data = null;
    try { data = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { data = memoria; }
    if (!data || data.v !== 1 || !Array.isArray(data.citas)) { data = semilla(); guardar(data); }
    return data;
  }

  function guardar(data) {
    memoria = data;
    try { localStorage.setItem(CLAVE, JSON.stringify(data)); } catch (e) { /* modo privado: queda en memoria */ }
  }

  function crear(c) {
    var data = leer();
    var tramos = acomodar(data, c.dia, c.ini, c.items);
    if (!tramos) return null;
    var cita = {
      codigo: codigo(data.citas), dia: c.dia, ini: c.ini, tramos: tramos, items: c.items.slice(), tipo: c.tipo,
      vehiculo: c.vehiculo, nombre: c.nombre, tel: c.tel, nota: c.nota || '', espera: !!c.espera,
      estado: c.estado || 'pedida', total: totales(c.items, c.tipo).precio, origen: c.origen || 'web', creada: hoy()
    };
    data.citas.push(cita);
    guardar(data);
    return cita;
  }

  function buscar(cod) {
    var c = String(cod || '').trim().toUpperCase().replace(/\s+/g, '');
    if (c && c.indexOf('TP-') !== 0) c = 'TP-' + c.replace(/^TP/, '');
    return leer().citas.filter(function (x) { return x.codigo === c; })[0] || null;
  }

  function cambiar(cod, cambios) {
    var data = leer();
    var cita = data.citas.filter(function (x) { return x.codigo === cod; })[0];
    if (!cita) return null;
    Object.keys(cambios).forEach(function (k) { cita[k] = cambios[k]; });
    guardar(data);
    return cita;
  }

  function mover(cod, dia, ini) {
    var data = leer();
    var cita = data.citas.filter(function (x) { return x.codigo === cod; })[0];
    if (!cita) return null;
    var tramos = acomodar(data, dia, ini, cita.items, cod);
    if (!tramos) return null;
    cita.dia = dia; cita.ini = ini; cita.tramos = tramos;
    guardar(data);
    return cita;
  }

  TP.agenda = {
    bahias: BAHIAS, estados: ESTADOS, paso: PASO,
    estado: function (id) { return ESTADOS.filter(function (e) { return e.id === id; })[0]; },
    iso: iso, fecha: fecha, hoy: hoy, sumar: sumar, horarioDe: horarioDe,
    totales: totales, horasLibres: horasLibres, leer: leer, guardar: guardar,
    crear: crear, buscar: buscar, cambiar: cambiar, mover: mover,
    reiniciar: function () { var d = semilla(); guardar(d); return d; },
    recordar: function (cod) {
      try {
        var l = JSON.parse(localStorage.getItem('tp_mis') || '[]').filter(function (x) { return x !== cod; });
        l.unshift(cod);
        localStorage.setItem('tp_mis', JSON.stringify(l.slice(0, 5)));
      } catch (e) { /* sin almacenamiento */ }
    },
    mias: function () {
      try { return JSON.parse(localStorage.getItem('tp_mis') || '[]'); } catch (e) { return []; }
    }
  };
})();
