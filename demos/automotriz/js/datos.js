/* Contenido de la demo. Todo es inventado: negocio, precios, personas y trabajos.
   Los textos bilingües van como [español, inglés]. */
(function () {
  'use strict';
  var TP = (window.TP = window.TP || {});

  TP.base = '/demos/automotriz/';

  TP.negocio = {
    nombre: 'Taller Pistón',
    direccion: '3150 W Calle Pistón',
    ciudad: 'Phoenix, AZ 85000',
    tel: '(602) 555-0147',
    telHref: 'tel:+16025550147',
    sms: '(602) 555-0182',
    smsHref: 'sms:+16025550182',
    correo: 'hola@tallerpiston.example',
    // minutos desde medianoche; índice 0 = domingo
    horario: [null, [450, 1080], [450, 1080], [450, 1080], [450, 1080], [450, 1080], [480, 900]]
  };

  TP.tipos = [
    { id: 'sedan', n: ['Sedán o compacto', 'Sedan or compact'], corto: ['Sedán', 'Sedan'], ej: ['Corolla, Civic, Sentra', 'Corolla, Civic, Sentra'] },
    { id: 'suv', n: ['SUV mediana o crossover', 'Mid-size SUV or crossover'], corto: ['SUV', 'SUV'], ej: ['RAV4, CR-V, Rogue', 'RAV4, CR-V, Rogue'] },
    { id: 'troca', n: ['Troca o pickup', 'Pickup truck'], corto: ['Troca', 'Truck'], ej: ['F-150, Silverado, Tacoma', 'F-150, Silverado, Tacoma'] },
    { id: 'grande', n: ['SUV grande o van de 3 filas', 'Large SUV or 3-row van'], corto: ['3 filas', '3-row'], ej: ['Tahoe, Sienna, Odyssey', 'Tahoe, Sienna, Odyssey'] }
  ];

  function p(a, b, c, d) { return { sedan: a, suv: b, troca: c, grande: d }; }
  function igual(v) { return p(v, v, v, v); }

  // area: 'mec' ocupa una bahía de mecánica; 'det' la bahía de detailing
  TP.catalogo = [
    { id: 'aceite', g: 'mantenimiento', area: 'mec', min: 45, precio: p(69, 79, 95, 99),
      n: ['Cambio de aceite sintético', 'Synthetic oil change'],
      d: ['Aceite sintético, filtro y revisión de 20 puntos', 'Synthetic oil, filter and a 20-point check'] },
    { id: 'verano', g: 'mantenimiento', area: 'mec', min: 60, precio: p(89, 99, 109, 119),
      n: ['Revisión de verano', 'Summer check'],
      d: ['Aire, batería, refrigerante, mangueras y llantas', 'A/C, battery, coolant, hoses and tires'] },
    { id: 'viaje', g: 'mantenimiento', area: 'mec', min: 75, precio: p(79, 89, 99, 109),
      n: ['Revisión antes de carretera', 'Road trip check'],
      d: ['30 puntos antes de manejar a Rocky Point, Sonora o California', '30 points before you drive to Rocky Point, Sonora or California'] },
    { id: 'frenos', g: 'reparacion', area: 'mec', min: 120, precio: p(189, 219, 259, 279),
      n: ['Frenos, un eje', 'Brakes, one axle'],
      d: ['Pastillas nuevas, revisión de discos y purga', 'New pads, rotor inspection and bleed'] },
    { id: 'aire', g: 'reparacion', area: 'mec', min: 90, precio: p(149, 159, 179, 199),
      n: ['Servicio de aire acondicionado', 'A/C service'],
      d: ['Prueba de presión, búsqueda de fugas y recarga', 'Pressure test, leak search and recharge'] },
    { id: 'diagnostico', g: 'reparacion', area: 'mec', min: 60, precio: igual(95),
      n: ['Diagnóstico con escáner', 'Scan-tool diagnosis'],
      d: ['Luz de check engine, fallas eléctricas y emisiones', 'Check engine light, electrical faults and emissions'] },
    { id: 'bateria', g: 'reparacion', area: 'mec', min: 30, precio: p(179, 199, 229, 239),
      n: ['Batería nueva instalada', 'New battery, installed'],
      d: ['Prueba de carga, batería y limpieza de terminales', 'Load test, battery and terminal cleaning'] },
    { id: 'alineacion', g: 'reparacion', area: 'mec', min: 60, precio: p(99, 109, 129, 139),
      n: ['Alineación y rotación', 'Alignment and rotation'],
      d: ['Alineación de las cuatro ruedas y rotación', 'Four-wheel alignment and tire rotation'] },
    { id: 'lavado', g: 'detailing', area: 'det', min: 60, precio: p(45, 55, 65, 75),
      n: ['Lavado de taller', 'Shop wash'],
      d: ['Exterior a mano, rines y aspirado rápido', 'Hand wash, wheels and a quick vacuum'] },
    { id: 'interior', g: 'detailing', area: 'det', min: 180, precio: p(129, 149, 165, 189),
      n: ['Interior a fondo', 'Deep interior'],
      d: ['Extracción de alfombras y asientos, plásticos y vidrios', 'Carpet and seat extraction, trim and glass'] },
    { id: 'completo', g: 'detailing', area: 'det', min: 270, precio: p(219, 249, 279, 319),
      n: ['Detailing completo', 'Full detail'],
      d: ['Interior a fondo más exterior descontaminado y encerado', 'Deep interior plus decontaminated, waxed exterior'] },
    { id: 'pulido', g: 'detailing', area: 'det', min: 360, precio: p(329, 379, 429, 489),
      n: ['Pulido de pintura', 'Paint polish'],
      d: ['Un paso de corrección de pintura y sellador', 'One-step paint correction and sealant'] },
    { id: 'ceramico', g: 'detailing', area: 'det', min: 540, precio: p(649, 749, 849, 949),
      n: ['Recubrimiento cerámico', 'Ceramic coating'],
      d: ['Corrección de pintura y cerámico; se deja el carro todo el día', 'Paint correction and ceramic; leave the car for the day'] },
    { id: 'faros', g: 'extra', area: 'det', min: 45, precio: igual(65),
      n: ['Restaurar faros', 'Headlight restoration'], d: ['Los dos faros, lijado y protector UV', 'Both headlights, sanded and UV sealed'] },
    { id: 'motor', g: 'extra', area: 'det', min: 30, precio: igual(45),
      n: ['Lavado de motor', 'Engine bay cleaning'], d: ['A baja presión, con protector', 'Low pressure, with dressing'] },
    { id: 'mascotas', g: 'extra', area: 'det', min: 45, precio: p(40, 50, 60, 60),
      n: ['Pelo de mascota', 'Pet hair removal'], d: ['Alfombras, asientos y cajuela', 'Carpets, seats and trunk'] },
    { id: 'olor', g: 'extra', area: 'det', min: 40, precio: igual(55),
      n: ['Quitar olores', 'Odor treatment'], d: ['Tratamiento con ozono', 'Ozone treatment'] },
    { id: 'filtro', g: 'extra', area: 'mec', min: 15, precio: igual(35),
      n: ['Filtro de cabina', 'Cabin air filter'], d: ['El polvo del monzón lo tapa rápido', 'Monsoon dust clogs it fast'] },
    { id: 'rotacion', g: 'extra', area: 'mec', min: 20, precio: igual(25),
      n: ['Rotación de llantas', 'Tire rotation'], d: ['Con revisión de presión y desgaste', 'With pressure and wear check'] }
  ];

  TP.item = function (id) {
    for (var i = 0; i < TP.catalogo.length; i++) if (TP.catalogo[i].id === id) return TP.catalogo[i];
    return null;
  };

  // Qué incluye cada paquete de detailing (para la tabla comparativa)
  TP.matriz = [
    { n: ['Lavado exterior a mano', 'Exterior hand wash'], en: ['lavado', 'completo', 'pulido', 'ceramico'] },
    { n: ['Rines, llantas y guardafangos', 'Wheels, tires and wheel wells'], en: ['lavado', 'completo', 'pulido', 'ceramico'] },
    { n: ['Aspirado de alfombras y asientos', 'Carpet and seat vacuum'], en: ['lavado', 'interior', 'completo'] },
    { n: ['Extracción con agua caliente', 'Hot water extraction'], en: ['interior', 'completo'] },
    { n: ['Piel limpiada y acondicionada', 'Leather cleaned and conditioned'], en: ['interior', 'completo'] },
    { n: ['Tablero, puertas y vidrios por dentro', 'Dash, doors and inside glass'], en: ['interior', 'completo'] },
    { n: ['Descontaminado con barra de arcilla', 'Clay bar decontamination'], en: ['completo', 'pulido', 'ceramico'] },
    { n: ['Pulido a máquina', 'Machine polish'], en: ['pulido', 'ceramico'] },
    { n: ['Protección de la pintura', 'Paint protection'], en: ['completo', 'pulido', 'ceramico'],
      v: { completo: ['Cera, unas semanas', 'Wax, a few weeks'], pulido: ['Sellador, unos meses', 'Sealant, a few months'], ceramico: ['Cerámico, hasta 2 años', 'Ceramic, up to 2 years'] } }
  ];

  TP.servicios = [
    {
      slug: 'aceite', items: ['aceite', 'verano', 'viaje'], area: 'mecanica',
      n: ['Cambio de aceite y mantenimiento', 'Oil changes and maintenance'],
      corto: ['Mantenimiento', 'Maintenance'],
      r: ['Aceite sintético, filtros y una revisión que sí se escribe, para que sepas qué viene después.', 'Synthetic oil, filters and a written check so you know what is coming next.'],
      foto: 'aceite', foto2: 'motor-manos',
      alt: ['Mecánico vertiendo aceite nuevo en un motor', 'Mechanic pouring new oil into an engine'],
      alt2: ['Manos de un mecánico trabajando en el motor', 'A mechanic’s hands working on an engine'],
      tiempo: ['De 45 a 75 minutos', '45 to 75 minutes'],
      cuando: [
        ['Ya toca por millas o por la calcomanía del parabrisas', 'You are due by miles or by the windshield sticker'],
        ['Se prendió la luz de mantenimiento', 'The maintenance light is on'],
        ['Vas a salir a carretera en las próximas semanas', 'You have a long drive coming up'],
        ['El calor está por empezar', 'Summer heat is about to start']
      ],
      incluye: [
        ['Aceite sintético hasta 5 cuartos y filtro nuevo', 'Up to 5 quarts of synthetic oil and a new filter'],
        ['Niveles de refrigerante, frenos, dirección y limpiaparabrisas', 'Coolant, brake, steering and washer fluid levels'],
        ['Presión y desgaste de las cuatro llantas', 'Pressure and wear on all four tires'],
        ['Banda, mangueras y batería a la vista y con probador', 'Belt, hoses and battery checked by eye and tester'],
        ['Reporte con fotos de lo que está bien, lo que vigilar y lo urgente', 'Photo report: fine, keep an eye on it, urgent']
      ],
      pasos: [
        [['Recibimos el carro', 'We check the car in'], ['Anotamos millas, ruidos y lo que te preocupa.', 'We note mileage, noises and anything on your mind.']],
        [['Cambio y revisión', 'Change and check'], ['El carro sube, se drena y mientras tanto revisamos por abajo.', 'The car goes up, drains, and we inspect underneath meanwhile.']],
        [['Te enseñamos el reporte', 'You see the report'], ['Nada extra se hace sin tu sí.', 'Nothing extra happens without your yes.']]
      ],
      faq: [
        [['¿Cada cuánto lo cambio en Phoenix?', 'How often should I change it in Phoenix?'], ['Sigue el manual, pero con tráfico, polvo y más de 100 °F conviene el intervalo de uso severo. Te lo anotamos en la orden.', 'Follow your manual, but traffic, dust and 100 °F days call for the severe-service interval. We write it on your work order.']],
        [['¿Si mi carro usa más de 5 cuartos?', 'What if my car takes more than 5 quarts?'], ['Se cobra el cuarto adicional y lo ves en el estimado antes de empezar.', 'Extra quarts are added and you see it on the estimate first.']]
      ]
    },
    {
      slug: 'frenos', items: ['frenos'], area: 'mecanica',
      n: ['Frenos', 'Brakes'], corto: ['Frenos', 'Brakes'],
      r: ['Pastillas, discos y líquido. Te enseñamos la pieza gastada antes de cambiarla.', 'Pads, rotors and fluid. We show you the worn part before replacing it.'],
      foto: 'frenos', foto2: 'bajo-carro',
      alt: ['Mecánico instalando una pinza de freno sobre el disco', 'Mechanic fitting a brake caliper over the rotor'],
      alt2: ['Vista de la parte inferior de un carro en el elevador', 'Underside of a car on the lift'],
      tiempo: ['De 2 a 3 horas por eje', '2 to 3 hours per axle'],
      cuando: [
        ['Rechinan o suenan a metal al frenar', 'Squealing or grinding when you brake'],
        ['El pedal se va más abajo que antes', 'The pedal goes lower than it used to'],
        ['El volante vibra al frenar en la bajada', 'The steering wheel shakes under braking'],
        ['Se prendió la luz de freno o ABS', 'Brake or ABS light is on']
      ],
      incluye: [
        ['Pastillas cerámicas para un eje', 'Ceramic pads for one axle'],
        ['Medición del grosor de los discos', 'Rotor thickness measurement'],
        ['Limpieza y lubricación de guías', 'Slide pins cleaned and greased'],
        ['Purga y relleno de líquido', 'Fluid bleed and top-off'],
        ['Prueba de manejo antes de entregar', 'Road test before handover']
      ],
      pasos: [
        [['Revisión y medidas', 'Inspect and measure'], ['Quitamos las llantas y medimos pastillas y discos.', 'Wheels off, pads and rotors measured.']],
        [['Estimado con fotos', 'Estimate with photos'], ['Si los discos aguantan, no te los vendemos.', 'If the rotors are good, we do not sell you new ones.']],
        [['Cambio y asentado', 'Replace and bed in'], ['Probamos en calle y te devolvemos las piezas viejas si las quieres.', 'We road test and hand back the old parts if you want them.']]
      ],
      faq: [
        [['¿El precio incluye discos?', 'Does the price include rotors?'], ['No. El precio es de pastillas y mano de obra por eje. Si un disco está por debajo de la medida, lo cotizamos aparte.', 'No. The price covers pads and labor per axle. If a rotor is under spec we quote it separately.']],
        [['¿Puedo traer mis propias piezas?', 'Can I bring my own parts?'], ['Podemos instalarlas, pero entonces la garantía cubre solo la mano de obra.', 'We can install them, but the warranty then covers labor only.']]
      ]
    },
    {
      slug: 'aire-acondicionado', items: ['aire', 'filtro'], area: 'mecanica',
      n: ['Aire acondicionado', 'Air conditioning'], corto: ['Aire', 'A/C'],
      r: ['En julio no es un lujo. Medimos presiones, buscamos la fuga y recargamos con el gas correcto.', 'In July it is not a luxury. We read pressures, find the leak and recharge with the right refrigerant.'],
      foto: 'revision', foto2: 'motor-manos',
      alt: ['Mecánico revisando el compartimiento del motor', 'Mechanic checking the engine bay'],
      alt2: ['Manos de un mecánico trabajando en el motor', 'A mechanic’s hands working on an engine'],
      tiempo: ['1 hora y media', 'About 90 minutes'],
      cuando: [
        ['Sale tibio o solo enfría en la autopista', 'It blows warm, or only cools on the freeway'],
        ['Huele a humedad al prenderlo', 'It smells musty when it starts'],
        ['El compresor hace clic una y otra vez', 'The compressor keeps clicking on and off'],
        ['Hay un charco que no es agua en el piso del copiloto', 'Something other than water pools on the passenger floor']
      ],
      incluye: [
        ['Lectura de presiones alta y baja', 'High and low side pressure readings'],
        ['Búsqueda de fugas con tinte o detector', 'Leak search with dye or sniffer'],
        ['Recarga hasta la capacidad de fábrica', 'Recharge to factory capacity'],
        ['Revisión de ventiladores y condensador', 'Fan and condenser check'],
        ['Temperatura en las rejillas, antes y después', 'Vent temperature, before and after']
      ],
      pasos: [
        [['Medimos', 'We measure'], ['Temperatura de salida y presiones con el motor caliente.', 'Vent temperature and pressures with a warm engine.']],
        [['Buscamos la causa', 'We find the cause'], ['Recargar sin encontrar la fuga es tirar el dinero.', 'Recharging without finding the leak wastes your money.']],
        [['Recargamos y comprobamos', 'Recharge and verify'], ['Anotamos las dos temperaturas en tu orden.', 'Both temperatures go on your work order.']]
      ],
      faq: [
        [['¿La reparación de la fuga está incluida?', 'Is the leak repair included?'], ['El precio cubre prueba y recarga. Si hay que cambiar una pieza, te mandamos el estimado y decides.', 'The price covers testing and recharge. If a part needs replacing we send an estimate and you decide.']],
        [['¿Trabajan con el refrigerante nuevo?', 'Do you handle the newer refrigerant?'], ['Sí, R-134a y R-1234yf. El segundo cuesta más y se refleja en el estimado.', 'Yes, R-134a and R-1234yf. The latter costs more and your estimate reflects it.']]
      ]
    },
    {
      slug: 'diagnostico', items: ['diagnostico'], area: 'mecanica',
      n: ['Check engine y diagnóstico', 'Check engine and diagnostics'], corto: ['Diagnóstico', 'Diagnostics'],
      r: ['El código es solo la pista. Probamos la pieza antes de decirte que está mala.', 'The code is only a clue. We test the part before calling it bad.'],
      foto: 'escaner', foto2: 'revision',
      alt: ['Escáner de diagnóstico conectado a un motor', 'Diagnostic tool working on an engine'],
      alt2: ['Mecánico revisando un motor con el cofre abierto', 'Mechanic checking an engine with the hood up'],
      tiempo: ['1 hora para la primera respuesta', '1 hour for a first answer'],
      cuando: [
        ['Check engine fijo o parpadeando', 'Check engine light solid or flashing'],
        ['No pasó la prueba de emisiones', 'It failed the emissions test'],
        ['Jalonea, se apaga o tarda en prender', 'It jerks, stalls or is slow to start'],
        ['Algo eléctrico falla a ratos', 'Something electrical fails now and then']
      ],
      incluye: [
        ['Lectura de todos los módulos, no solo el motor', 'Every module scanned, not just the engine'],
        ['Datos en vivo y prueba de sensores', 'Live data and sensor tests'],
        ['Revisión de cableado y conectores sospechosos', 'Suspect wiring and connectors checked'],
        ['Explicación en español o inglés', 'Explained in Spanish or English'],
        ['El diagnóstico se descuenta si haces la reparación con nosotros', 'The fee comes off if we do the repair']
      ],
      pasos: [
        [['Cuéntanos cuándo pasa', 'Tell us when it happens'], ['En frío, en subida, con el aire prendido. Cada detalle acorta la búsqueda.', 'Cold, uphill, with the A/C on. Every detail shortens the search.']],
        [['Escáner y pruebas', 'Scan and test'], ['Confirmamos la falla con medidas, no con adivinanzas.', 'We confirm the fault with measurements, not guesses.']],
        [['Opciones por escrito', 'Written options'], ['Lo urgente, lo que puede esperar y cuánto cuesta cada cosa.', 'What is urgent, what can wait and what each costs.']]
      ],
      faq: [
        [['¿Puedo manejar con la luz prendida?', 'Can I drive with the light on?'], ['Si parpadea, no: apaga y llámanos. Si está fija y el carro anda normal, tráelo pronto.', 'If it flashes, no: shut it off and call. If it is solid and the car drives normally, bring it in soon.']],
        [['¿Me ayudan con emisiones?', 'Can you help with emissions?'], ['Diagnosticamos la falla y, después de reparar, te explicamos cuánto manejar antes de volver a la estación.', 'We find the fault and, after the repair, tell you how much to drive before returning to the station.']]
      ]
    },
    {
      slug: 'bateria', items: ['bateria'], area: 'mecanica',
      n: ['Batería y sistema de carga', 'Battery and charging'], corto: ['Batería', 'Battery'],
      r: ['El calor de Phoenix seca las baterías antes de tiempo. Probar la tuya toma diez minutos.', 'Phoenix heat wears batteries out early. Testing yours takes ten minutes.'],
      foto: 'bateria', foto2: 'motor-manos',
      alt: ['Batería naranja dentro del compartimiento del motor', 'Orange battery in an engine bay'],
      alt2: ['Manos de un mecánico trabajando en el motor', 'A mechanic’s hands working on an engine'],
      tiempo: ['30 minutos', '30 minutes'],
      cuando: [
        ['Le cuesta dar marcha por las mañanas', 'Slow cranking in the morning'],
        ['Tiene más de dos veranos encima', 'It has been through more than two summers'],
        ['Hay polvo blanco o verde en las terminales', 'White or green crust on the terminals'],
        ['Las luces bajan cuando prendes el aire', 'Lights dim when the A/C kicks on']
      ],
      incluye: [
        ['Prueba de carga y de alternador', 'Battery load and alternator test'],
        ['Batería del tamaño correcto', 'Correct group-size battery'],
        ['Terminales limpias y protegidas', 'Terminals cleaned and protected'],
        ['Respaldo de memoria para no perder radio ni ajustes', 'Memory saver so radio and settings stay'],
        ['Reciclaje de la batería vieja', 'Old battery recycled']
      ],
      pasos: [
        [['Prueba gratis con la cita', 'Free test with your visit'], ['Si la tuya todavía sirve, te lo decimos.', 'If yours is still good, we say so.']],
        [['Cambio', 'Swap'], ['Instalación y terminales nuevas si hace falta.', 'Install, with new terminals if needed.']],
        [['Comprobación de carga', 'Charging check'], ['Para que el problema no sea el alternador.', 'To make sure the alternator is not the real problem.']]
      ],
      faq: [
        [['¿Van a domicilio?', 'Do you come out?'], ['Por ahora no. Si no prende, te damos números de grúa de la zona.', 'Not for now. If it will not start we can point you to a local tow.']],
        [['¿Qué garantía tiene?', 'What is the warranty?'], ['La del fabricante de la batería, que anotamos en tu orden.', 'The battery maker’s warranty, written on your work order.']]
      ]
    },
    {
      slug: 'suspension', items: ['alineacion', 'rotacion'], area: 'mecanica',
      n: ['Suspensión, llantas y alineación', 'Suspension, tires and alignment'], corto: ['Suspensión', 'Suspension'],
      r: ['Los topes y los hoyos desalinean cualquier carro. Dejamos el volante derecho y las llantas parejas.', 'Speed bumps and potholes knock any car out of line. We straighten the wheel and even out tire wear.'],
      foto: 'llanta', foto2: 'bajo-carro',
      alt: ['Mecánico con guantes aflojando las tuercas de una llanta', 'Gloved mechanic loosening lug nuts on a wheel'],
      alt2: ['Vista de la parte inferior de un carro en el elevador', 'Underside of a car on the lift'],
      tiempo: ['1 hora; más si hay piezas que cambiar', '1 hour; longer if parts are needed'],
      cuando: [
        ['El carro se va hacia un lado', 'The car pulls to one side'],
        ['El volante queda chueco yendo derecho', 'The steering wheel sits off-center'],
        ['Una orilla de la llanta está más gastada', 'One edge of a tire is wearing faster'],
        ['Golpea al pasar topes', 'It clunks over bumps']
      ],
      incluye: [
        ['Alineación computarizada de cuatro ruedas', 'Computerized four-wheel alignment'],
        ['Rotación y ajuste de presión', 'Rotation and pressure set'],
        ['Revisión de rótulas, terminales y amortiguadores', 'Ball joints, tie rods and struts inspected'],
        ['Tuercas apretadas al torque del fabricante', 'Lug nuts torqued to factory spec'],
        ['Hoja con las medidas antes y después', 'Before and after readings']
      ],
      pasos: [
        [['Revisamos el juego', 'Check for play'], ['No se alinea un carro con piezas flojas.', 'You cannot align a car with loose parts.']],
        [['Alineamos', 'Align'], ['Ajustamos a las medidas de fábrica.', 'Set to factory specs.']],
        [['Prueba de calle', 'Road test'], ['Volante centrado o no sale del taller.', 'Wheel centered or it does not leave.']]
      ],
      faq: [
        [['¿Venden llantas?', 'Do you sell tires?'], ['Las conseguimos por pedido con uno o dos días de anticipación y te damos dos o tres opciones.', 'We order them with a day or two of notice and give you two or three options.']],
        [['¿Aprietan a mano al final?', 'Do you finish by torque wrench?'], ['Siempre con torquímetro, y marcamos la tuerca revisada.', 'Always with a torque wrench, and we paint-mark the checked nut.']]
      ]
    },
    {
      slug: 'detailing', items: ['lavado', 'interior', 'completo', 'faros', 'motor', 'mascotas', 'olor'], area: 'detailing',
      n: ['Detailing interior y exterior', 'Interior and exterior detailing'], corto: ['Detailing', 'Detailing'],
      r: ['Polvo, arena, café derramado y pelo de perro. Sale con tiempo, extracción y las manos correctas.', 'Dust, sand, spilled coffee and dog hair. It comes out with time, extraction and careful hands.'],
      foto: 'extraccion', foto2: 'volante',
      alt: ['Mano con guante extrayendo suciedad de la alfombra de un carro', 'Gloved hand extracting dirt from a car carpet'],
      alt2: ['Persona limpiando el volante de un carro', 'Person wiping down a steering wheel'],
      tiempo: ['De 1 a 5 horas según el paquete', '1 to 5 hours depending on package'],
      cuando: [
        ['Vas a vender o entregar el carro', 'You are selling or returning the car'],
        ['Pasó una tormenta de polvo', 'A dust storm just rolled through'],
        ['Los asientos tienen manchas o huele raro', 'Stained seats or a funny smell'],
        ['Hace meses que solo pasa por el lavado de rodillos', 'It has only seen the drive-through wash for months']
      ],
      incluye: [
        ['Lavado a mano con dos cubetas', 'Two-bucket hand wash'],
        ['Rines, llantas y guardafangos', 'Wheels, tires and wells'],
        ['Extracción con agua caliente en tela y alfombra', 'Hot water extraction on cloth and carpet'],
        ['Piel limpiada y acondicionada', 'Leather cleaned and conditioned'],
        ['Vidrios sin rayas por dentro y por fuera', 'Streak-free glass inside and out']
      ],
      pasos: [
        [['Recorremos el carro contigo', 'Walk-around together'], ['Anotamos manchas difíciles y rayones que ya existen.', 'We note tough stains and existing scratches.']],
        [['De arriba hacia abajo', 'Top to bottom'], ['Primero aire y aspirado, luego química suave y extracción.', 'Air and vacuum first, then mild chemicals and extraction.']],
        [['Secado y entrega', 'Dry and deliver'], ['Revisamos juntos antes de cobrar.', 'We look it over together before you pay.']]
      ],
      faq: [
        [['¿Quitan todas las manchas?', 'Does every stain come out?'], ['La mayoría. Tinta, cloro y quemaduras no siempre; te lo decimos al recibirlo.', 'Most do. Ink, bleach and burns not always; we tell you at check-in.']],
        [['¿Saco mis cosas antes?', 'Should I empty the car?'], ['Sí, por favor, incluidas las sillas de bebé si quieres que limpiemos debajo.', 'Yes please, including child seats if you want us to clean underneath.']]
      ]
    },
    {
      slug: 'ceramico', items: ['pulido', 'ceramico'], area: 'detailing',
      n: ['Pulido y recubrimiento cerámico', 'Paint correction and ceramic coating'], corto: ['Cerámico', 'Ceramic'],
      r: ['Primero se corrige la pintura y después se protege. El sol de Arizona no perdona la pintura desnuda.', 'Correct the paint first, then protect it. Arizona sun is hard on bare paint.'],
      foto: 'pulido', foto2: 'pulido-negro',
      alt: ['Manos usando una pulidora orbital sobre la pintura', 'Hands using an orbital polisher on paint'],
      alt2: ['Pulido a máquina sobre un carro negro', 'Machine polishing a black car'],
      tiempo: ['De 6 horas a un día completo', '6 hours to a full day'],
      cuando: [
        ['Se ven remolinos en la pintura bajo el sol', 'Swirl marks show up in direct sun'],
        ['El color se ve opaco o lechoso', 'The color looks dull or chalky'],
        ['El carro duerme a la intemperie', 'The car sleeps outside'],
        ['Acabas de estrenar y quieres que dure', 'It is new to you and you want it to last']
      ],
      incluye: [
        ['Lavado y descontaminado químico y con arcilla', 'Wash plus chemical and clay decontamination'],
        ['Medición del grosor de pintura', 'Paint depth readings'],
        ['Pulido a máquina por secciones', 'Section-by-section machine polish'],
        ['Cerámico en pintura y rines accesibles', 'Coating on paint and reachable wheel faces'],
        ['Instrucciones de cuidado por escrito', 'Written care instructions']
      ],
      pasos: [
        [['Evaluamos la pintura', 'Assess the paint'], ['Medimos y hacemos una sección de prueba que tú ves.', 'We measure and do a test spot you can see.']],
        [['Corregimos', 'Correct'], ['Bajo luz directa, panel por panel.', 'Under direct light, panel by panel.']],
        [['Protegemos y curamos', 'Coat and cure'], ['El carro se queda adentro mientras cura.', 'The car stays indoors while it cures.']]
      ],
      faq: [
        [['¿El cerámico evita rayones?', 'Does ceramic stop scratches?'], ['No. Facilita el lavado y protege del sol y la química; los golpes y las piedras siguen marcando.', 'No. It eases washing and guards against sun and chemicals; impacts and rock chips still mark.']],
        [['¿Cuándo puedo lavarlo?', 'When can I wash it?'], ['Espera siete días. Después, lavado a mano y sin rodillos.', 'Wait seven days. After that, hand wash and skip the brushes.']]
      ]
    }
  ];

  TP.servicio = function (slug) {
    for (var i = 0; i < TP.servicios.length; i++) if (TP.servicios[i].slug === slug) return TP.servicios[i];
    return null;
  };

  TP.trabajos = [
    { f: 'pulido', c: 'pintura', t: 'troca', n: ['Cofre con remolinos', 'Swirled hood'], v: ['Sedán blanco 2019', '2019 white sedan'], d: ['Un paso de pulido en cofre y techo, sellador al final.', 'One-step polish on hood and roof, sealant to finish.'], h: ['5 h', '5 h'], alt: ['Pulidora orbital sobre un cofre blanco', 'Orbital polisher on a white hood'] },
    { f: 'frenos', c: 'mecanica', n: ['Frenos delanteros', 'Front brakes'], v: ['SUV mediana 2017', '2017 mid-size SUV'], d: ['Pastillas gastadas hasta el indicador. Los discos medían bien y se quedaron.', 'Pads worn to the indicator. Rotors measured fine and stayed.'], h: ['2 h', '2 h'], alt: ['Pinza de freno instalada sobre el disco', 'Brake caliper fitted over the rotor'] },
    { f: 'extraccion', c: 'interior', n: ['Alfombra con lodo', 'Muddy carpet'], v: ['Troca de trabajo 2015', '2015 work truck'], d: ['Aspirado, cepillado y tres pasadas de extracción.', 'Vacuum, brush and three extraction passes.'], h: ['3 h 30', '3 h 30'], alt: ['Extracción de lodo en la alfombra', 'Extracting mud from the carpet'] },
    { f: 'escaner', c: 'mecanica', n: ['Check engine intermitente', 'Intermittent check engine'], v: ['Hatchback 2016', '2016 hatchback'], d: ['El código apuntaba a un sensor; la falla era un conector sulfatado.', 'The code pointed to a sensor; the fault was a corroded connector.'], h: ['1 h 30', '1 h 30'], alt: ['Escáner apoyado sobre el motor', 'Scan tool resting on the engine'] },
    { f: 'lavado', c: 'pintura', n: ['Después del monzón', 'After the monsoon'], v: ['SUV de 3 filas 2020', '2020 3-row SUV'], d: ['Prelavado con espuma para levantar la tierra sin rayar.', 'Foam pre-wash to lift dirt without scratching.'], h: ['1 h 30', '1 h 30'], alt: ['Camioneta cubierta de espuma en la bahía de lavado', 'SUV covered in foam in the wash bay'], vertical: true },
    { f: 'bateria', c: 'mecanica', n: ['Batería en pleno julio', 'Battery in mid-July'], v: ['Sedán 2018', '2018 sedan'], d: ['No pasó la prueba de carga. Batería nueva y terminales limpias.', 'Failed the load test. New battery and clean terminals.'], h: ['30 min', '30 min'], alt: ['Batería naranja instalada', 'Orange battery installed'] },
    { f: 'faro', c: 'pintura', n: ['Faros opacos', 'Hazy headlights'], v: ['Cupé 2014', '2014 coupe'], d: ['Lijado en tres granos, pulido y protector UV.', 'Three sanding grits, polish and UV sealant.'], h: ['45 min', '45 min'], alt: ['Faro limpio con gotas de agua', 'Clean headlight with water beads'] },
    { f: 'volante', c: 'interior', n: ['Interior a fondo antes de vender', 'Deep clean before a sale'], v: ['Cupé 2013', '2013 coupe'], d: ['Plásticos, piel y vidrios. El dueño lo fotografió esa misma tarde.', 'Trim, leather and glass. The owner shot sale photos that afternoon.'], h: ['3 h', '3 h'], alt: ['Limpieza del volante y tablero', 'Cleaning the steering wheel and dash'] },
    { f: 'bajo-carro', c: 'mecanica', n: ['Golpeteo en los topes', 'Clunk over speed bumps'], v: ['Pickup 2012', '2012 pickup'], d: ['Bujes de la barra estabilizadora y alineación.', 'Sway bar bushings and alignment.'], h: ['3 h', '3 h'], alt: ['Parte inferior de un vehículo en el elevador', 'Underside of a vehicle on the lift'] },
    { f: 'pulido-negro', c: 'pintura', n: ['Negro sin telarañas', 'Black without the cobwebs'], v: ['Sedán negro 2021', '2021 black sedan'], d: ['Corrección y cerámico. El negro enseña todo, así que se revisa con lámpara.', 'Correction and ceramic. Black shows everything, so we inspect under lamps.'], h: ['1 día', '1 day'], alt: ['Pulido de un panel negro brillante', 'Polishing a glossy black panel'] },
    { f: 'aceite', c: 'mecanica', n: ['Servicio de 60,000 millas', '60,000-mile service'], v: ['Sedán 2020', '2020 sedan'], d: ['Aceite, filtros, bujías y revisión escrita.', 'Oil, filters, spark plugs and a written check.'], h: ['2 h', '2 h'], alt: ['Aceite nuevo entrando al motor', 'Fresh oil pouring into the engine'] },
    { f: 'pintura-mano', c: 'pintura', n: ['Corrección antes de proteger', 'Correction before coating'], v: ['Sedán gris 2022', '2022 gray sedan'], d: ['Panel por panel, con cinta en molduras para no quemarlas.', 'Panel by panel, trim taped off to keep it from burning.'], h: ['6 h', '6 h'], alt: ['Detallador puliendo un carro bajo luces', 'Detailer polishing a car under lights'] }
  ];

  TP.preguntas = [
    { g: ['Citas', 'Appointments'], id: 'citas', q: [
      [['¿Necesito cita?', 'Do I need an appointment?'], ['Para mecánica y detailing sí, así el carro entra a la hora y no se queda esperando. Si algo te dejó tirado, llama y vemos el hueco más cercano.', 'For mechanical work and detailing, yes, so the car goes in on time. If you are stranded, call and we will find the nearest opening.']],
      [['¿Puedo esperar ahí?', 'Can I wait there?'], ['Sí. Hay sala con aire, agua fría y wifi. Para trabajos de más de dos horas conviene dejarlo.', 'Yes. There is an air-conditioned room with cold water and wifi. For jobs over two hours, drop it off.']],
      [['¿Cómo cambio o cancelo mi cita?', 'How do I change or cancel?'], ['En «Mi cita», con tu código. Puedes moverla a otro día libre o cancelarla.', 'Go to “My appointment” with your code. Move it to another open day or cancel it.']],
      [['¿Puedo dejar el carro antes de abrir?', 'Can I drop off before you open?'], ['Hay buzón de llaves junto a la puerta de la bahía 1. Avísanos por mensaje al dejarlo.', 'There is a key drop box next to bay 1. Text us when you leave it.']]
    ] },
    { g: ['Precios y pago', 'Prices and payment'], id: 'precios', q: [
      [['¿El precio de la web es el final?', 'Is the web price final?'], ['Es el precio del trabajo descrito, sin impuestos. Si encontramos algo más, te mandamos el estimado y no seguimos sin tu aprobación.', 'It is the price of the work described, before tax. If we find something else we send an estimate and wait for your approval.']],
      [['¿Cómo puedo pagar?', 'How can I pay?'], ['Efectivo, tarjeta de débito o crédito y Zelle. El pago se hace al recoger.', 'Cash, debit or credit card, and Zelle. You pay at pickup.']],
      [['¿Qué garantía dan?', 'What warranty do you offer?'], ['En mecánica, 12 meses o 12,000 millas en piezas que nosotros ponemos y en la mano de obra. En detailing, revisamos contigo al entregar.', 'Mechanical work: 12 months or 12,000 miles on parts we supply and on labor. Detailing: we walk the car with you at pickup.']],
      [['¿Por qué cambia el precio según el vehículo?', 'Why does price depend on vehicle type?'], ['Una troca lleva más aceite y una van de tres filas tiene el doble de asientos que limpiar.', 'A truck takes more oil, and a three-row van has twice the seats to clean.']]
    ] },
    { g: ['Mecánica', 'Mechanical'], id: 'mecanica', q: [
      [['¿Trabajan carros híbridos o eléctricos?', 'Do you work on hybrids or EVs?'], ['Híbridos: mantenimiento, frenos y aire. No abrimos baterías de alto voltaje. Eléctricos: detailing, llantas y frenos.', 'Hybrids: maintenance, brakes and A/C. We do not open high-voltage packs. EVs: detailing, tires and brakes.']],
      [['¿Me devuelven las piezas viejas?', 'Can I have the old parts?'], ['Sí, pídelas al agendar o al aprobar el estimado.', 'Yes, ask when you book or when you approve the estimate.']],
      [['¿Revisan un carro antes de comprarlo?', 'Do you do pre-purchase inspections?'], ['Sí. Agenda un diagnóstico y anota en comentarios que es para compra.', 'Yes. Book a diagnosis and note that it is a pre-purchase check.']]
    ] },
    { g: ['Detailing', 'Detailing'], id: 'detailing', q: [
      [['¿Hacen detailing a domicilio?', 'Do you offer mobile detailing?'], ['No. La bahía de detailing tiene sombra, agua filtrada y luz para revisar la pintura, y eso no cabe en una cochera.', 'No. Our detail bay has shade, filtered water and inspection lights, which do not fit in a driveway.']],
      [['¿Cuánto dura el cerámico?', 'How long does ceramic last?'], ['Hasta dos años con lavado a mano. A la intemperie y con rodillos dura bastante menos.', 'Up to two years with hand washing. Parked outside and run through brushes, much less.']],
      [['¿Sirve el pulido para un rayón hondo?', 'Will polishing remove a deep scratch?'], ['Si la uña se traba en el rayón, el pulido lo disimula pero no lo borra.', 'If your fingernail catches in it, polishing softens it but will not remove it.']]
    ] },
    { g: ['El taller', 'The shop'], id: 'taller', q: [
      [['¿Hablan inglés?', 'Do you speak English?'], ['Sí, todo el equipo atiende en español e inglés.', 'Yes, everyone here works in Spanish and English.']],
      [['¿Dan transporte?', 'Do you offer a ride?'], ['No tenemos camioneta de cortesía. Estamos a pocos minutos de parada de autobús y la sala está disponible.', 'No courtesy shuttle. We are a short walk from a bus stop and the waiting room is yours.']]
    ] }
  ];
})();
