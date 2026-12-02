// Datos compartidos de la demo. Nada sale del navegador: todo vive en localStorage.
(function () {
  var DA = (window.DA = window.DA || {});

  DA.base = '/demos/contratistas/';
  DA.clave = 'dosaguas.solicitudes';
  DA.tel = '(713) 555-0148';
  DA.telHref = 'tel:+17135550148';
  DA.correo = 'hola@dosaguas.example';

  DA.lang = function () { return document.documentElement.lang === 'en' ? 'en' : 'es'; };
  DA.t = function (par) { return par ? par[DA.lang() === 'en' ? 1 : 0] : ''; };

  DA.servicios = [
    { id: 'reemplazo-de-techo', ico: 'techo', n: ['Reemplazo de techo', 'Roof replacement'] },
    { id: 'reparacion-de-goteras', ico: 'gota', n: ['Reparación de goteras', 'Leak repair'] },
    { id: 'danos-por-tormenta', ico: 'tormenta', n: ['Daños por tormenta', 'Storm damage'] },
    { id: 'techo-metalico', ico: 'metal', n: ['Techo metálico', 'Metal roofing'] },
    { id: 'cocinas-y-banos', ico: 'cocina', n: ['Cocinas y baños', 'Kitchens and baths'] },
    { id: 'exteriores', ico: 'rodillo', n: ['Canaletas, siding y pintura', 'Gutters, siding and paint'] }
  ];
  DA.servicio = function (id) {
    return DA.servicios.filter(function (s) { return s.id === id; })[0];
  };

  DA.opciones = {
    casa: {
      'una-planta': ['Casa de una planta', 'One-story house'],
      'dos-plantas': ['Casa de dos plantas', 'Two-story house'],
      townhome: ['Townhome o dúplex', 'Townhome or duplex'],
      negocio: ['Local comercial pequeño', 'Small commercial building']
    },
    edad: {
      'menos-10': ['Menos de 10 años', 'Under 10 years'],
      '10-20': ['De 10 a 20 años', '10 to 20 years'],
      'mas-20': ['Más de 20 años', 'Over 20 years'],
      'no-se': ['No sé', 'Not sure']
    },
    material: {
      teja: ['Teja asfáltica (shingle)', 'Asphalt shingle'],
      metal: ['Metal', 'Metal'],
      plano: ['Techo plano', 'Flat roof'],
      'no-se': ['No sé', 'Not sure']
    },
    urgencia: {
      hoy: ['Está entrando agua', 'Water is coming in'],
      semana: ['Esta semana', 'This week'],
      mes: ['Este mes', 'This month'],
      planeando: ['Solo estoy planeando', 'Just planning']
    },
    horario: {
      manana: ['Mañana, 8 a 12', 'Morning, 8 to 12'],
      tarde: ['Tarde, 12 a 5', 'Afternoon, 12 to 5'],
      noche: ['Después de las 5', 'After 5']
    },
    via: {
      llamada: ['Llamada', 'Phone call'],
      texto: ['Mensaje de texto', 'Text message'],
      whatsapp: ['WhatsApp', 'WhatsApp']
    },
    idioma: { es: ['Español', 'Spanish'], en: ['Inglés', 'English'] },
    estado: {
      nueva: ['Nueva', 'New'],
      contactada: ['Contactada', 'Contacted'],
      visita: ['Visita agendada', 'Visit scheduled'],
      enviado: ['Estimado enviado', 'Estimate sent'],
      ganada: ['Obra aprobada', 'Job approved'],
      cerrada: ['Cerrada sin obra', 'Closed, no job']
    }
  };
  DA.op = function (grupo, id) { return id && DA.opciones[grupo][id] ? DA.t(DA.opciones[grupo][id]) : ''; };

  // Códigos postales que atiende la demo, agrupados por zona.
  DA.zonas = {
    'spring-branch': { n: 'Spring Branch', zips: ['77041', '77043', '77055', '77080'] },
    heights: { n: 'Heights y Northside', zips: ['77007', '77008', '77009', '77022'] },
    aldine: { n: 'Aldine', zips: ['77032', '77037', '77039', '77060', '77093'] },
    humble: { n: 'Humble y Atascocita', zips: ['77338', '77346', '77396'] },
    cypress: { n: 'Cypress', zips: ['77429', '77433', '77065', '77095'] },
    katy: { n: 'Katy', zips: ['77449', '77450', '77493', '77494'] },
    alief: { n: 'Alief y Gulfton', zips: ['77072', '77081', '77083', '77099', '77036'] },
    'sugar-land': { n: 'Sugar Land y Stafford', zips: ['77477', '77478', '77479', '77498'] },
    'east-end': { n: 'East End', zips: ['77003', '77011', '77012', '77023'] },
    pasadena: { n: 'Pasadena', zips: ['77502', '77503', '77504', '77505', '77506'] },
    pearland: { n: 'Pearland', zips: ['77581', '77584', '77047', '77048'] },
    baytown: { n: 'Baytown', zips: ['77520', '77521', '77523'] }
  };
  DA.zonaDeZip = function (zip) {
    for (var id in DA.zonas) if (DA.zonas[id].zips.indexOf(zip) > -1) return id;
    return null;
  };

  /* ---------- Solicitudes guardadas ---------- */
  function enDias(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  DA.enDias = enDias;

  // Ejemplos inventados para que el panel no aparezca vacío.
  function ejemplos() {
    var h = 36e5, ahora = Date.now();
    function s(o) { o.ejemplo = true; o.creada = new Date(ahora - o.hace * h).toISOString(); delete o.hace; return o; }
    return [
      s({ id: 'DA-1048', hace: 2, estado: 'nueva', servicio: 'reparacion-de-goteras', urgencia: 'hoy', casa: 'una-planta', edad: '10-20', material: 'teja', zip: '77055', direccion: '', nombre: 'Marisol Cantú', telefono: '(832) 555-0112', correo: '', via: 'whatsapp', idioma: 'es', dia: enDias(1), horario: 'manana', detalle: 'Gotea en el pasillo junto al baño desde la lluvia de anoche. Ya puse una cubeta.' }),
      s({ id: 'DA-1047', hace: 7, estado: 'nueva', servicio: 'danos-por-tormenta', urgencia: 'semana', casa: 'dos-plantas', edad: '10-20', material: 'teja', zip: '77449', direccion: '', nombre: 'Devon Price', telefono: '(281) 555-0167', correo: 'devon.price@correo.example', via: 'texto', idioma: 'en', dia: enDias(2), horario: 'tarde', detalle: 'Shingles in the backyard after the wind. Two spots look bare from the street.' }),
      s({ id: 'DA-1046', hace: 26, estado: 'contactada', servicio: 'cocinas-y-banos', urgencia: 'planeando', casa: 'una-planta', edad: 'no-se', material: 'no-se', zip: '77502', direccion: '', nombre: 'Rogelio Benavides', telefono: '(713) 555-0135', correo: '', via: 'llamada', idioma: 'es', dia: '', horario: 'noche', detalle: 'Queremos cambiar gabinetes y encimera. La cocina es chica, en forma de L.', nota: 'Pidió que lo llamen después de las 6. Enviará fotos.' }),
      s({ id: 'DA-1045', hace: 49, estado: 'visita', visita: enDias(0), visitaHora: '10:00', servicio: 'reemplazo-de-techo', urgencia: 'mes', casa: 'una-planta', edad: 'mas-20', material: 'teja', zip: '77072', direccion: 'Cerca de Bellaire y Wilcrest', nombre: 'Yesenia Orellana', telefono: '(832) 555-0190', correo: 'yorellana@correo.example', via: 'whatsapp', idioma: 'es', dia: enDias(0), horario: 'manana', detalle: 'El techo tiene más de 20 años y se están cayendo granitos en las canaletas.' }),
      s({ id: 'DA-1044', hace: 73, estado: 'visita', visita: enDias(1), visitaHora: '14:30', servicio: 'exteriores', urgencia: 'mes', casa: 'dos-plantas', edad: '10-20', material: 'teja', zip: '77479', direccion: '', nombre: 'Anita Raman', telefono: '(281) 555-0144', correo: 'anita.raman@correo.example', via: 'texto', idioma: 'en', dia: enDias(1), horario: 'tarde', detalle: 'Gutters overflow at the front corner and some siding boards are soft.' }),
      s({ id: 'DA-1043', hace: 118, estado: 'enviado', servicio: 'techo-metalico', urgencia: 'mes', casa: 'una-planta', edad: 'mas-20', material: 'metal', zip: '77521', direccion: '', nombre: 'Ernesto Villalobos', telefono: '(346) 555-0121', correo: '', via: 'llamada', idioma: 'es', dia: '', horario: 'tarde', detalle: 'Quiero cambiar el techo del taller detrás de la casa por lámina nueva.', nota: 'Estimado entregado en persona. Quedó de responder el viernes.' }),
      s({ id: 'DA-1042', hace: 190, estado: 'ganada', servicio: 'cocinas-y-banos', urgencia: 'mes', casa: 'townhome', edad: 'no-se', material: 'no-se', zip: '77008', direccion: '', nombre: 'Paola Ferrufino', telefono: '(713) 555-0173', correo: 'pferrufino@correo.example', via: 'whatsapp', idioma: 'es', dia: '', horario: 'manana', detalle: 'Cambiar la tina por ducha en el baño principal.', nota: 'Aprobado. Pedir azulejo antes del lunes.' }),
      s({ id: 'DA-1041', hace: 260, estado: 'cerrada', servicio: 'reparacion-de-goteras', urgencia: 'semana', casa: 'negocio', edad: '10-20', material: 'plano', zip: '77011', direccion: '', nombre: 'Samuel Okafor', telefono: '(832) 555-0156', correo: '', via: 'llamada', idioma: 'en', dia: '', horario: 'manana', detalle: 'Flat roof over the storage room leaks near the AC unit.', nota: 'El dueño del local lo resolvió por su cuenta.' })
    ];
  }

  DA.leer = function () {
    try {
      var guardado = JSON.parse(localStorage.getItem(DA.clave));
      if (Array.isArray(guardado)) return guardado;
    } catch (e) {}
    var base = ejemplos();
    DA.guardar(base);
    return base;
  };
  DA.guardar = function (lista) {
    try { localStorage.setItem(DA.clave, JSON.stringify(lista)); return true; } catch (e) { return false; }
  };
  DA.restablecer = function () {
    try { localStorage.removeItem(DA.clave); } catch (e) {}
    return DA.leer();
  };
  DA.nuevoId = function (lista) {
    var max = lista.reduce(function (m, s) { return Math.max(m, parseInt(String(s.id).slice(3), 10) || 0); }, 1048);
    return 'DA-' + (max + 1);
  };
  DA.esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  DA.fecha = function (iso, opciones) {
    if (!iso) return '';
    var d = iso.length === 10 ? new Date(iso + 'T12:00:00') : new Date(iso);
    return new Intl.DateTimeFormat(DA.lang() === 'en' ? 'en-US' : 'es-US', opciones || { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  };
})();
