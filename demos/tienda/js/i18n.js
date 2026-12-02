/* Textos de interfaz en español e inglés */
(function () {
  'use strict';

  var D = {
    es: {
      demo: 'Demo ficticia de Tree, no es un negocio real', demoLink: 'Conocer Tree',
      skip: 'Saltar al contenido', brandSub: 'Casa y taller · San Antonio',
      nav_catalog: 'Catálogo', nav_workshops: 'Talleres', nav_story: 'Historia', nav_visit: 'Visítanos', nav_home: 'Inicio',
      menu: 'Menú', close: 'Cerrar', lang: 'Idioma', cart: 'Pedido', cartAria: 'Ver tu pedido, {n} piezas',
      openNow: 'Abierto ahora, hasta las {h}', closedToday: 'Cerrado. Abre hoy a las {h}', closedTomorrow: 'Cerrado. Abre mañana a las {h}', closedDay: 'Cerrado. Abre el {d} a las {h}', closed: 'Cerrado',

      home_title: 'Mercado Nopal · Cerámica y cosas para la casa en San Antonio',
      home_h1: 'Cosas para la casa, hechas a mano',
      home_lead: 'Gres, madera, vidrio, lino y velas en San Antonio. Armas tu pedido aquí, lo confirmas por WhatsApp y lo recoges en la tienda.',
      home_cta: 'Ver el catálogo', home_cta2: 'Ver talleres',
      home_new: 'Recién puesto en la mesa', home_new_lead: 'Piezas que acabamos de acomodar en la tienda',
      seeAll: 'Ver todo el catálogo',
      home_cats: 'Compra por rincón de la casa', pieces: '{n} piezas', piece: '1 pieza',
      home_r1_h: 'Salen del horno para usarse',
      home_r1_p: 'El gres de la tienda se tornea, esmalta y hornea en tandas chicas. Cada ficha dice de qué está hecha la pieza, cuánto mide y cómo lavarla.',
      home_r1_cta: 'Ver piezas de mesa',
      home_r2_h: 'Aprende a hacerlo tú',
      home_r2_p: 'En la mesa larga del fondo damos talleres de torno, pintura de cerámica, flores secas y velas. Grupos chicos, en español o en inglés.',
      home_r2_cta: 'Ver fechas',
      home_r3_h: 'Regalos listos para entregar',
      home_r3_p: 'Envolvemos en papel kraft con listón sin costo. Si es para una boda o una oficina, armamos varias cajas iguales.',
      home_r3_cta: 'Preguntar por regalos',
      home_ws: 'Próximos talleres',
      home_how: 'Cómo pedir',
      how1_h: 'Arma tu pedido', how1_p: 'Agrega las piezas que quieres. El total aparece antes de enviar nada.',
      how2_h: 'Confírmalo por WhatsApp', how2_p: 'El mensaje sale ya escrito. Te respondemos con disponibilidad y forma de pago.',
      how3_h: 'Recoge o recibe en casa', how3_p: 'Pasas por la tienda o te lo llevamos dentro de San Antonio.',
      home_visit_h: 'Ven a tocar las piezas', home_visit_p: 'Una casa clara con repisas hasta el techo, la mesa de trabajo al fondo y estacionamiento en la calle de atrás.',
      directions: 'Cómo llegar',

      cat_title: 'Catálogo', cat_lead: 'Precios en dólares y existencias de la tienda. Cada pieza hecha a mano varía un poco.',
      all: 'Todo', search: 'Buscar', search_ph: 'Taza, jarrón, vela', sort: 'Ordenar', sort_featured: 'Destacados', sort_low: 'Precio menor', sort_high: 'Precio mayor', sort_name: 'Nombre', inStock: 'Solo disponibles',
      results: '{n} piezas', results1: '1 pieza', empty_h: 'No encontramos esa pieza', empty_p: 'Prueba con otra palabra o escríbenos, a veces está en bodega.', clear: 'Quitar filtros', categories: 'Categorías',

      add: 'Agregar al pedido', addShort: 'Agregar', added: 'Agregado al pedido', maxed: 'Ya tienes en tu pedido todas las que quedan', viewCart: 'Ver pedido', soldOut: 'Agotado', left: 'Quedan {n}', left1: 'Queda 1', available: 'Disponible', ask: 'Preguntar por WhatsApp', notify: 'Pedir aviso',
      qty: 'Cantidad', less: 'Quitar una', more: 'Agregar una', material: 'Material', size: 'Medida', care: 'Cuidado', origin: 'Origen',
      handmade: 'Hecha a mano: el color y la forma cambian un poco de una pieza a otra.',
      pickup: 'Recoge en la tienda, sin costo', delivery: 'Entrega en San Antonio por {m}', wrap: 'Envoltura de regalo incluida si la pides',
      related: 'Va bien con esto', notFound_h: 'Esta pieza ya no está', notFound_p: 'Puede que se haya vendido o cambiado de nombre.', backCatalog: 'Volver al catálogo',
      breadcrumb: 'Ruta',

      cart_title: 'Tu pedido', cart_lead: 'Revisa las piezas y dinos cómo las quieres recibir. Nada se cobra en esta página.',
      cart_empty_h: 'Tu pedido está vacío', cart_empty_p: 'Empieza por lo que más se lleva la gente a casa.', remove: 'Quitar', subtotal: 'Piezas', total: 'Total estimado', taxes: 'El impuesto de venta se suma al confirmar.', deliveryLine: 'Entrega', free: 'Sin costo',
      how_receive: 'Cómo lo quieres', opt_pickup: 'Lo recojo en la tienda', opt_delivery: 'Entrega en San Antonio',
      name: 'Tu nombre', name_err: 'Escribe tu nombre para saber de quién es el pedido', addr: 'Dirección de entrega', addr_err: 'Escribe la dirección de entrega', date: 'Día preferido', note: 'Nota (opcional)', note_ph: 'Es regalo, paso después de las 5, etc.',
      compose: 'Preparar mensaje de WhatsApp',
      wa_title: 'Así llega tu mensaje', wa_demo: 'Esto es una demo: no se envía nada. En la web de un negocio real, el botón abre WhatsApp con este texto ya escrito.', copy: 'Copiar mensaje', copied: 'Mensaje copiado', copyFail: 'No se pudo copiar. Selecciona el texto y cópialo.', done: 'Listo', to: 'Para',
      msg_order: 'Hola, Mercado Nopal. Quiero hacer este pedido:', msg_total: 'Total estimado', msg_name: 'Nombre', msg_mode: 'Entrega', msg_addr: 'Dirección', msg_date: 'Día preferido', msg_note: 'Nota',
      msg_ask: 'Hola, Mercado Nopal. Tengo una pregunta sobre: {p} ({m}).', msg_notify: 'Hola, Mercado Nopal. Avísenme cuando vuelva: {p}.', msg_gift: 'Hola, Mercado Nopal. Quiero preguntar por regalos para varias personas.',
      orderSaved: 'También quedó anotado en el panel de la demo.',

      ws_title: 'Talleres en la mesa larga', ws_lead: 'Clases chicas dentro de la tienda, con materiales incluidos. En español e inglés, desde los 14 años.',
      ws_next: 'Próximas fechas', ws_spots: 'Quedan {n} lugares', ws_spot1: 'Queda 1 lugar', ws_full: 'Lleno, pide lista de espera', ws_dur: '{h} horas', ws_person: 'por persona', ws_includes: 'Incluye', ws_book: 'Apartar lugar', ws_wait: 'Lista de espera',
      ws_form: 'Apartar: {w}', ws_people: 'Personas', ws_date: 'Fecha', ws_send: 'Preparar mensaje',
      msg_ws: 'Hola, Mercado Nopal. Quiero apartar {n} lugar(es) en "{w}". Fecha: {d}. Nombre: {name}',
      ws_group_h: 'Taller para tu grupo', ws_group_p: 'Cumpleaños, equipos de trabajo o despedidas: cerramos la mesa para ustedes de lunes a viernes, de 6 a 12 personas.', ws_group_cta: 'Pedir fecha', msg_group: 'Hola, Mercado Nopal. Quiero preguntar por un taller privado para un grupo.',
      faq: 'Preguntas comunes',
      ws_q1: '¿Y si no puedo ir?', ws_a1: 'Avísanos con 48 horas y te cambiamos de fecha.',
      ws_q2: '¿Pueden ir niños?', ws_a2: 'Pinta tu taza admite desde los 8 años con un adulto. Los demás, desde los 14.',
      ws_q3: '¿Qué me pongo?', ws_a3: 'Ropa que se pueda manchar. Para el torno, uñas cortas ayudan.',
      ws_q4: '¿Cuándo recojo mi pieza?', ws_a4: 'La cerámica tarda unas tres semanas entre secado y horno. Te escribimos cuando salga.',

      st_title: 'Una mesa, dos idiomas', st_lead: 'Mercado Nopal es una tienda inventada para esta demo. Así contaría su historia una tienda de barrio como esta.',
      st1_h: 'Empezó en una cochera', st1_p: 'Inés Ocampo instaló un torno y un horno chico en la cochera de su familia. Los sábados abría la puerta, ponía café y vendía las tazas que salían bien. La gente venía por una y se quedaba a platicar.',
      st2_h: 'De la cochera a la casa clara', st2_p: 'Cuando la cochera no alcanzó, rentaron una casa, pintaron todo de blanco y pusieron una mesa larga al fondo. Ahí se enseña, se empaca y se come. Sigue siendo el centro de la tienda.',
      st3_h: 'Cómo escogemos', st3_p: 'Primero usamos cada pieza en casa. Si el esmalte aguanta, si el asa no quema y si la canasta soporta el mandado, entra al estante. Preguntamos quién la hizo y lo escribimos en la ficha.',
      st_from: 'De dónde llegan las piezas', st_from_lead: 'Lo que no hacemos aquí lo compramos a talleres chicos que trabajan con las mismas manos y materiales.',
      st_p1: 'Aquí en la tienda', st_p1d: 'Tazas, platos, jarrones y velas', st_p2: 'Hill Country', st_p2d: 'Tablas y cucharas de madera', st_p3: 'Oaxaca', st_p3d: 'Lino, mantas y barro natural', st_p4: 'Jalisco', st_p4d: 'Vidrio soplado y floreros', st_p5: 'Puebla', st_p5d: 'Fibra tejida y piedra volcánica',
      st_quote: 'Si una pieza no se puede usar, no la queremos en la mesa.',
      st_cta_h: 'Pasa a conocernos', st_cta_p: 'Abrimos de martes a domingo.',

      vi_title: 'Visítanos', vi_lead: 'Una casa clara al sur del centro. Entra por la puerta verde.',
      address: 'Dirección', hours: 'Horario', today: 'Hoy', contact: 'Contacto', whatsapp: 'WhatsApp', email: 'Correo', parking: 'Estacionamiento', parking_p: 'Gratis en la calle de atrás y en el lote de la esquina después de las 5.', access: 'Acceso', access_p: 'Rampa en la entrada y baño accesible. Los pasillos miden lo suficiente para silla de ruedas y carriola.',
      map_alt: 'Mapa ilustrado: la tienda está en Paseo del Comal, entre la calle Ocotillo y la calle Mezquite, a una cuadra del río.', map_note: 'Mapa ilustrado de una dirección inventada', map_river: 'Río', map_park: 'Parque', map_here: 'Mercado Nopal', map_parking: 'Lote',
      write: 'Escríbenos', write_p: 'Pregunta por una pieza, un pedido grande o un taller.', topic: 'Sobre qué', topic_piece: 'Una pieza', topic_big: 'Pedido grande o evento', topic_ws: 'Talleres', topic_other: 'Otra cosa', message: 'Mensaje', message_err: 'Escribe tu mensaje', send: 'Preparar mensaje',
      vi_q1: '¿Hacen envíos fuera de San Antonio?', vi_a1: 'Textiles, velas y canastas sí. La cerámica y el vidrio solo en entrega local o en tienda.',
      vi_q2: '¿Puedo cambiar una pieza?', vi_a2: 'Dentro de 14 días, sin uso y con tu recibo. Las piezas rotas en la entrega se reponen.',
      vi_q3: '¿Aceptan efectivo?', vi_a3: 'Efectivo, tarjeta y Zelle en tienda.',
      vi_q4: '¿Atienden en inglés?', vi_a4: 'Sí, en español y en inglés.',

      foot_shop: 'Tienda', foot_visit: 'Visita', foot_panel: 'Panel del dueño (demo)', foot_note: 'Negocio, nombres, dirección, teléfono y precios son inventados. Fotos de Unsplash.', foot_by: 'Hecho por Tree',
      closedDayShort: 'Cerrado',
      days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
    },

    en: {
      demo: 'Fictional demo by Tree, not a real business', demoLink: 'About Tree',
      skip: 'Skip to content', brandSub: 'Home and studio · San Antonio',
      nav_catalog: 'Shop', nav_workshops: 'Workshops', nav_story: 'Our story', nav_visit: 'Visit', nav_home: 'Home',
      menu: 'Menu', close: 'Close', lang: 'Language', cart: 'Order', cartAria: 'View your order, {n} items',
      openNow: 'Open now until {h}', closedToday: 'Closed. Opens today at {h}', closedTomorrow: 'Closed. Opens tomorrow at {h}', closedDay: 'Closed. Opens {d} at {h}', closed: 'Closed',

      home_title: 'Mercado Nopal · Handmade home goods in San Antonio',
      home_h1: 'Things for the home, made by hand',
      home_lead: 'Stoneware, wood, glass, linen and candles in San Antonio. Build your order here, confirm it on WhatsApp and pick it up at the shop.',
      home_cta: 'Shop the catalog', home_cta2: 'See workshops',
      home_new: 'On the table now', home_new_lead: 'Pieces we just set out in the shop',
      seeAll: 'See the whole catalog',
      home_cats: 'Shop by corner of the house', pieces: '{n} pieces', piece: '1 piece',
      home_r1_h: 'Out of the kiln and into use',
      home_r1_p: 'Our stoneware is thrown, glazed and fired in small batches. Every listing says what the piece is made of, how big it is and how to wash it.',
      home_r1_cta: 'See tableware',
      home_r2_h: 'Learn to make it yourself',
      home_r2_p: 'At the long table in the back we teach wheel throwing, mug painting, dried flowers and candles. Small groups, in English or Spanish.',
      home_r2_cta: 'See dates',
      home_r3_h: 'Gifts ready to hand over',
      home_r3_p: 'Free kraft paper and ribbon wrapping. For a wedding or an office we can build several matching boxes.',
      home_r3_cta: 'Ask about gifts',
      home_ws: 'Coming workshops',
      home_how: 'How ordering works',
      how1_h: 'Build your order', how1_p: 'Add the pieces you want. You see the total before anything is sent.',
      how2_h: 'Confirm on WhatsApp', how2_p: 'The message is already written. We reply with availability and how to pay.',
      how3_h: 'Pick up or get it delivered', how3_p: 'Stop by the shop or we bring it to you inside San Antonio.',
      home_visit_h: 'Come hold the pieces', home_visit_p: 'A bright house with shelves up to the ceiling, the work table in the back and parking on the street behind.',
      directions: 'Get directions',

      cat_title: 'Shop', cat_lead: 'Prices in dollars with shop stock. Each handmade piece varies a little.',
      all: 'All', search: 'Search', search_ph: 'Mug, vase, candle', sort: 'Sort', sort_featured: 'Featured', sort_low: 'Lowest price', sort_high: 'Highest price', sort_name: 'Name', inStock: 'In stock only',
      results: '{n} pieces', results1: '1 piece', empty_h: 'We could not find that piece', empty_p: 'Try another word or message us, sometimes it is in the back.', clear: 'Clear filters', categories: 'Categories',

      add: 'Add to order', addShort: 'Add', added: 'Added to your order', maxed: 'Your order already has all we have left', viewCart: 'View order', soldOut: 'Sold out', left: '{n} left', left1: '1 left', available: 'In stock', ask: 'Ask on WhatsApp', notify: 'Ask to be notified',
      qty: 'Quantity', less: 'One less', more: 'One more', material: 'Material', size: 'Size', care: 'Care', origin: 'Origin',
      handmade: 'Handmade: color and shape change slightly from piece to piece.',
      pickup: 'Free pickup at the shop', delivery: 'San Antonio delivery for {m}', wrap: 'Gift wrap included if you ask',
      related: 'Goes well with', notFound_h: 'That piece is gone', notFound_p: 'It may have sold or changed names.', backCatalog: 'Back to the shop',
      breadcrumb: 'Breadcrumb',

      cart_title: 'Your order', cart_lead: 'Check the pieces and tell us how you want them. Nothing is charged on this page.',
      cart_empty_h: 'Your order is empty', cart_empty_p: 'Start with what people take home most.', remove: 'Remove', subtotal: 'Pieces', total: 'Estimated total', taxes: 'Sales tax is added when we confirm.', deliveryLine: 'Delivery', free: 'Free',
      how_receive: 'How you want it', opt_pickup: 'I will pick it up', opt_delivery: 'Deliver in San Antonio',
      name: 'Your name', name_err: 'Add your name so we know whose order it is', addr: 'Delivery address', addr_err: 'Add the delivery address', date: 'Preferred day', note: 'Note (optional)', note_ph: 'It is a gift, I come after 5, etc.',
      compose: 'Prepare WhatsApp message',
      wa_title: 'This is your message', wa_demo: 'This is a demo: nothing is sent. On a real business site, the button opens WhatsApp with this text already written.', copy: 'Copy message', copied: 'Message copied', copyFail: 'Could not copy. Select the text and copy it.', done: 'Done', to: 'To',
      msg_order: 'Hi Mercado Nopal. I would like to place this order:', msg_total: 'Estimated total', msg_name: 'Name', msg_mode: 'Delivery', msg_addr: 'Address', msg_date: 'Preferred day', msg_note: 'Note',
      msg_ask: 'Hi Mercado Nopal. I have a question about: {p} ({m}).', msg_notify: 'Hi Mercado Nopal. Please let me know when this is back: {p}.', msg_gift: 'Hi Mercado Nopal. I would like to ask about gifts for several people.',
      orderSaved: 'It was also logged in the demo owner panel.',

      ws_title: 'Workshops at the long table', ws_lead: 'Small classes inside the shop, materials included. In English and Spanish, ages 14 and up.',
      ws_next: 'Next dates', ws_spots: '{n} spots left', ws_spot1: '1 spot left', ws_full: 'Full, join the waitlist', ws_dur: '{h} hours', ws_person: 'per person', ws_includes: 'Includes', ws_book: 'Save a spot', ws_wait: 'Join waitlist',
      ws_form: 'Save a spot: {w}', ws_people: 'People', ws_date: 'Date', ws_send: 'Prepare message',
      msg_ws: 'Hi Mercado Nopal. I would like {n} spot(s) in "{w}". Date: {d}. Name: {name}',
      ws_group_h: 'A workshop for your group', ws_group_p: 'Birthdays, work teams or bridal showers: we close the table for you Monday to Friday, 6 to 12 people.', ws_group_cta: 'Request a date', msg_group: 'Hi Mercado Nopal. I would like to ask about a private group workshop.',
      faq: 'Common questions',
      ws_q1: 'What if I cannot make it?', ws_a1: 'Tell us 48 hours ahead and we move you to another date.',
      ws_q2: 'Can kids come?', ws_a2: 'Paint your own mug takes ages 8 and up with an adult. The rest are 14 and up.',
      ws_q3: 'What should I wear?', ws_a3: 'Clothes that can get dirty. For the wheel, short nails help.',
      ws_q4: 'When do I get my piece?', ws_a4: 'Pottery takes about three weeks to dry and fire. We message you when it is out.',

      st_title: 'One table, two languages', st_lead: 'Mercado Nopal is a shop invented for this demo. This is how a neighborhood shop like it might tell its story.',
      st1_h: 'It began in a garage', st1_p: 'Inés Ocampo set up a wheel and a small kiln in her family’s garage. On Saturdays she opened the door, made coffee and sold the mugs that came out well. People came for one and stayed to talk.',
      st2_h: 'From the garage to a bright house', st2_p: 'When the garage ran out of room they rented a house, painted it white and set a long table in the back. It is where we teach, pack and eat. It is still the center of the shop.',
      st3_h: 'How we choose', st3_p: 'We use each piece at home first. If the glaze holds, the handle stays cool and the basket carries the groceries, it goes on the shelf. We ask who made it and write it on the listing.',
      st_from: 'Where the pieces come from', st_from_lead: 'What we do not make here we buy from small workshops that work with the same hands and materials.',
      st_p1: 'Here at the shop', st_p1d: 'Mugs, plates, vases and candles', st_p2: 'Hill Country', st_p2d: 'Wooden boards and spoons', st_p3: 'Oaxaca', st_p3d: 'Linen, throws and natural clay', st_p4: 'Jalisco', st_p4d: 'Blown glass and vases', st_p5: 'Puebla', st_p5d: 'Woven fiber and volcanic stone',
      st_quote: 'If a piece cannot be used, we do not want it on the table.',
      st_cta_h: 'Come meet us', st_cta_p: 'Open Tuesday to Sunday.',

      vi_title: 'Visit us', vi_lead: 'A bright house just south of downtown. Come in through the green door.',
      address: 'Address', hours: 'Hours', today: 'Today', contact: 'Contact', whatsapp: 'WhatsApp', email: 'Email', parking: 'Parking', parking_p: 'Free on the street behind us and in the corner lot after 5.', access: 'Access', access_p: 'Ramp at the entrance and an accessible restroom. Aisles fit a wheelchair or stroller.',
      map_alt: 'Illustrated map: the shop is on Paseo del Comal, between Ocotillo and Mezquite streets, one block from the river.', map_note: 'Illustrated map of an invented address', map_river: 'River', map_park: 'Park', map_here: 'Mercado Nopal', map_parking: 'Lot',
      write: 'Message us', write_p: 'Ask about a piece, a large order or a workshop.', topic: 'About', topic_piece: 'A piece', topic_big: 'Large order or event', topic_ws: 'Workshops', topic_other: 'Something else', message: 'Message', message_err: 'Write your message', send: 'Prepare message',
      vi_q1: 'Do you ship outside San Antonio?', vi_a1: 'Textiles, candles and baskets, yes. Pottery and glass are local delivery or pickup only.',
      vi_q2: 'Can I exchange a piece?', vi_a2: 'Within 14 days, unused and with your receipt. Pieces broken in delivery are replaced.',
      vi_q3: 'Do you take cash?', vi_a3: 'Cash, card and Zelle in the shop.',
      vi_q4: 'Do you speak Spanish?', vi_a4: 'Yes, Spanish and English.',

      foot_shop: 'Shop', foot_visit: 'Visit', foot_panel: 'Owner panel (demo)', foot_note: 'Business, names, address, phone and prices are invented. Photos from Unsplash.', foot_by: 'Made by Tree',
      closedDayShort: 'Closed',
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    }
  };

  var lang = 'es';
  try {
    var q = new URLSearchParams(location.search).get('lang');
    var saved = localStorage.getItem('mn-lang');
    lang = D[q] ? q : D[saved] ? saved : 'es';
    if (D[q]) localStorage.setItem('mn-lang', q);
  } catch (e) {}

  var i18n = {
    get lang() { return lang; },
    set: function (l) {
      if (!D[l]) return;
      lang = l;
      try { localStorage.setItem('mn-lang', l); } catch (e) {}
      document.documentElement.lang = l;
    },
    t: function (key, vars) {
      var s = D[lang][key];
      if (s === undefined) s = D.es[key] !== undefined ? D.es[key] : key;
      if (vars && typeof s === 'string') {
        Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
      }
      return s;
    },
    pick: function (obj) { return obj ? (obj[lang] || obj.es || '') : ''; }
  };

  document.documentElement.lang = lang;
  window.MN.i18n = i18n;
})();
