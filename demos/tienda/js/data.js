/* Mercado Nopal: demo ficticia de Tree. Datos de ejemplo y almacenamiento local.
   Nada de esto sale del navegador. */
(function () {
  'use strict';

  var BASE = '/demos/tienda/';
  var KEY = 'mn-tienda-v2';
  var CART = 'mn-cart-v2';
  var ORDERS = 'mn-orders-v2';

  var categories = [
    { id: 'mesa', img: 'set-azul', es: 'Mesa', en: 'Table',
      des: 'Gres y cerámica para comer, servir y tomar café.', den: 'Stoneware and ceramics for eating, serving and coffee.' },
    { id: 'cocina', img: 'cucharas', es: 'Cocina y vidrio', en: 'Kitchen and glass',
      des: 'Tablas, madera aceitada, piedra y vidrio soplado.', den: 'Boards, oiled wood, stone and blown glass.' },
    { id: 'textiles', img: 'lino', es: 'Lino y textiles', en: 'Linen and textiles',
      des: 'Mantelería lavada, mantas y cojines.', den: 'Washed table linen, throws and cushions.' },
    { id: 'jarrones', img: 'jarron-aro', es: 'Jarrones y plantas', en: 'Vases and planters',
      des: 'Jarrones mate, flores secas y macetas.', den: 'Matte vases, dried stems and planters.' },
    { id: 'velas', img: 'vela-nube', es: 'Velas', en: 'Candles',
      des: 'Soya y cera de abeja, vertidas en tandas chicas.', den: 'Soy and beeswax, poured in small batches.' },
    { id: 'canastas', img: 'cestos', es: 'Fibras y canastas', en: 'Baskets and fiber',
      des: 'Palma y fibra natural para guardar, cargar o colgar.', den: 'Palm and natural fiber to store, carry or hang.' }
  ];

  /* [id, cat, img, price, stock, featured, nombre, name, desc, desc en,
     material, material en, medida, size, cuidado, care, origen, origin] */
  var GRES = ['Gres esmaltado', 'Glazed stoneware'];
  var DISH = ['Lavavajillas y microondas.', 'Dishwasher and microwave safe.'];
  var SA = ['Estudio de la tienda, San Antonio', 'Shop studio, San Antonio'];
  var P = [
    ['vajilla-niebla', 'mesa', 'set-azul', 168, 4, 1, 'Vajilla Niebla, 12 piezas', 'Mist dinner set, 12 pieces',
      'Cuatro platos, cuatro boles y cuatro tazas en un azul grisáceo mate.', 'Four plates, four bowls and four cups in a matte blue grey.',
      GRES, 'Platos de 27 cm', '10.5 in plates', DISH, 'Texas', 'Texas'],
    ['plato-leche', 'mesa', 'plato-blanco', 24, 18, 1, 'Plato Blanco Leche', 'Milk white plate',
      'Plato llano con asas cortas y filo irregular.', 'Flat plate with short handles and an uneven edge.',
      GRES, '26 cm', '10 in', DISH, SA[0], SA[1]],
    ['platos-hondos', 'mesa', 'boles', 52, 7, 0, 'Platos hondos surtidos, juego de 4', 'Assorted shallow bowls, set of 4',
      'Cuatro esmaltes distintos que combinan entre sí. Para pasta, pozole o ensalada.', 'Four different glazes that get along. For pasta, pozole or salad.',
      GRES, '22 cm', '8.5 in', DISH, 'Texas', 'Texas'],
    ['plato-arcilla', 'mesa', 'plato-terracota', 22, 14, 0, 'Plato Arcilla', 'Clay plate',
      'Anillos marcados a mano y esmalte rojo ladrillo.', 'Hand-thrown rings with a brick red glaze.',
      GRES, '24 cm', '9.5 in', DISH, SA[0], SA[1]],
    ['bol-laguna', 'mesa', 'bol-azul', 28, 9, 0, 'Bol Laguna', 'Lagoon bowl',
      'Esmalte azul que cambia con la luz. Cada bol sale distinto del horno.', 'A blue glaze that shifts with the light. No two leave the kiln alike.',
      GRES, '16 cm, 600 ml', '6 in, 20 fl oz', DISH, SA[0], SA[1]],
    ['taza-sal', 'mesa', 'taza-gres', 24, 12, 1, 'Taza Sal', 'Salt mug',
      'Blanco con pintas, base sin esmaltar y asa para cuatro dedos.', 'Speckled white with a raw foot and a four-finger handle.',
      GRES, '350 ml', '12 fl oz', DISH, SA[0], SA[1]],
    ['taza-bosque', 'mesa', 'taza-esmalte', 26, 3, 0, 'Taza Bosque', 'Forest mug',
      'Verde profundo con borde más claro.', 'Deep green with a lighter rim.',
      GRES, '300 ml', '10 fl oz', DISH, SA[0], SA[1]],

    ['tabla-pala', 'cocina', 'tabla-pala', 38, 11, 1, 'Tabla de pala en teca', 'Teak paddle board',
      'Para cortar, servir queso o dejar junto a la estufa.', 'To chop on, serve cheese or leave by the stove.',
      ['Teca aceitada', 'Oiled teak'], '40 × 28 cm', '16 × 11 in', ['Lava a mano y pásale aceite mineral.', 'Hand wash and oil now and then.'], 'Hill Country, Texas', 'Texas Hill Country'],
    ['tabla-redonda', 'cocina', 'tabla-redonda', 34, 8, 0, 'Tabla redonda de acacia', 'Round acacia board',
      'Veta marcada, buena para pan y para llevar a la mesa.', 'Bold grain, good for bread and for the table.',
      ['Acacia', 'Acacia'], '35 cm de diámetro', '14 in across', ['No la remojes.', 'Do not soak.'], 'Hill Country, Texas', 'Texas Hill Country'],
    ['cucharas-nogal', 'cocina', 'cucharas', 44, 8, 1, 'Cucharas de nogal con vaso', 'Walnut spoons with holder',
      'Cucharas y palas oscuras, con vaso para tenerlas a mano.', 'Dark spoons and turners with a cup to keep them close.',
      ['Nogal aceitado', 'Oiled walnut'], '5 piezas', '5 pieces', ['Lava, seca y aceita.', 'Wash, dry and oil.'], 'Hill Country, Texas', 'Texas Hill Country'],
    ['medidores-madera', 'cocina', 'cazos', 36, 4, 0, 'Medidores de madera, juego de 4', 'Wooden scoops, set of 4',
      'Cazo, vaso y dos cuencos chicos para sal y especias.', 'Scoop, cup and two small bowls for salt and spices.',
      ['Madera de parota', 'Parota wood'], '4 piezas', '4 pieces', ['Limpia con paño húmedo.', 'Wipe with a damp cloth.'], 'Michoacán, México', 'Michoacán, Mexico'],
    ['mortero-basalto', 'cocina', 'molcajete', 52, 7, 0, 'Molcajete de basalto', 'Basalt molcajete',
      'Con tres patas y su mano. Para salsas y especias recién molidas.', 'Three legs and a pestle, for salsa and freshly ground spice.',
      ['Basalto', 'Basalt'], '20 cm, 3.5 kg', '8 in, 8 lb', ['Cúralo con arroz antes de usarlo.', 'Season with rice before use.'], 'Puebla, México', 'Puebla, Mexico'],
    ['jarra-gris', 'cocina', 'jarra', 42, 6, 0, 'Jarra facetada gris', 'Faceted grey pitcher',
      'Vidrio prensado con relieve de rombos.', 'Pressed glass with a diamond relief.',
      ['Vidrio', 'Glass'], '1.5 L', '1.6 qt', ['Lava a mano.', 'Hand wash.'], 'Jalisco, México', 'Jalisco, Mexico'],
    ['garrafa-roja', 'cocina', 'garrafa', 39, 5, 0, 'Garrafa con tapón rojo', 'Carafe with red stopper',
      'Para agua en la mesa o aceite de la casa.', 'For water at the table or house oil.',
      ['Vidrio soplado', 'Blown glass'], '750 ml', '25 fl oz', ['Lava a mano.', 'Hand wash.'], 'Jalisco, México', 'Jalisco, Mexico'],
    ['vasos-filo-azul', 'cocina', 'vasos', 38, 9, 1, 'Vasos filo azul, juego de 4', 'Blue rim glasses, set of 4',
      'Vidrio reciclado con burbujas pequeñas y un filo azul.', 'Recycled glass with tiny bubbles and a blue lip.',
      ['Vidrio reciclado soplado', 'Blown recycled glass'], '400 ml cada uno', '13.5 fl oz each', ['Lava a mano.', 'Hand wash.'], 'Jalisco, México', 'Jalisco, Mexico'],
    ['copas-cobalto', 'cocina', 'copas', 36, 0, 0, 'Copas cobalto, par', 'Cobalt goblets, pair',
      'Pie corto y azul profundo, para agua fresca o vino.', 'Short stem and deep blue, for agua fresca or wine.',
      ['Vidrio soplado', 'Blown glass'], '280 ml cada una', '9.5 fl oz each', ['Lava a mano.', 'Hand wash.'], 'Jalisco, México', 'Jalisco, Mexico'],

    ['mantel-lino', 'textiles', 'lino', 68, 6, 1, 'Mantel de lino lavado', 'Washed linen tablecloth',
      'Lino prelavado, suave desde el primer día. Escoge color en tienda.', 'Pre-washed linen, soft from day one. Pick a color in the shop.',
      ['Lino', 'Linen'], '150 × 250 cm', '59 × 98 in', ['Lava en frío y no lo planches si no quieres.', 'Cold wash, ironing optional.'], 'Oaxaca, México', 'Oaxaca, Mexico'],
    ['servilletas-lino', 'textiles', 'servilletas-lino', 32, 20, 0, 'Servilletas de lino, juego de 4', 'Linen napkins, set of 4',
      'Color tierra, dobladillo ancho.', 'Earth color with a wide hem.',
      ['Lino', 'Linen'], '45 × 45 cm', '18 × 18 in', ['Lava en frío.', 'Cold wash.'], 'Oaxaca, México', 'Oaxaca, Mexico'],
    ['individual-fibra', 'textiles', 'individual', 14, 24, 0, 'Individual tejido', 'Woven placemat',
      'Fibra trenzada en espiral. Plato y servilleta no incluidos.', 'Spiral-braided fiber. Plate and napkin not included.',
      ['Fibra natural', 'Natural fiber'], '36 cm', '14 in', ['Limpia en seco.', 'Wipe dry.'], 'Puebla, México', 'Puebla, Mexico'],
    ['manta-gruesa', 'textiles', 'manta-trenzada', 118, 3, 0, 'Manta de punto grueso', 'Chunky knit throw',
      'Punto trenzado muy grueso para el sillón o los pies de la cama.', 'Very thick braided knit for the couch or the foot of the bed.',
      ['Algodón', 'Cotton'], '130 × 170 cm', '51 × 67 in', ['Lavado delicado, seca extendida.', 'Gentle wash, dry flat.'], 'Texas', 'Texas'],
    ['manta-greca', 'textiles', 'manta-sillon', 84, 8, 0, 'Manta Greca', 'Greca throw',
      'Greca en negro sobre crudo, con flecos.', 'Black fret on ecru with fringe.',
      ['Algodón tejido', 'Woven cotton'], '130 × 180 cm', '51 × 71 in', ['Lava en frío.', 'Cold wash.'], 'Oaxaca, México', 'Oaxaca, Mexico'],
    ['cojines-par', 'textiles', 'cojines', 58, 5, 0, 'Cojines de algodón, par', 'Cotton cushions, pair',
      'Dos fundas en tonos arena con relleno incluido.', 'Two sand-toned covers, inserts included.',
      ['Algodón', 'Cotton'], '45 × 45 cm', '18 × 18 in', ['Lava la funda a mano.', 'Hand wash the cover.'], 'Hidalgo, México', 'Hidalgo, Mexico'],

    ['jarron-aro', 'jarrones', 'jarron-aro', 48, 7, 1, 'Jarrón Aro', 'Ring vase',
      'Anillo de gres mate con boca corta. Se sostiene solo, con o sin flores.', 'A matte stoneware ring with a short neck. It holds up with or without stems.',
      ['Gres mate', 'Matte stoneware'], '22 cm de alto', '8.5 in tall', ['Limpia con paño húmedo.', 'Wipe with a damp cloth.'], SA[0], SA[1]],
    ['jarron-gota', 'jarrones', 'jarron-boton', 32, 12, 0, 'Jarrón Gota', 'Drop vase',
      'Para una sola rama o tres flores chicas.', 'For one branch or three small blooms.',
      ['Cerámica mate', 'Matte ceramic'], '15 cm', '6 in', ['Lava a mano.', 'Hand wash.'], SA[0], SA[1]],
    ['florero-esfera', 'jarrones', 'jarron-barro', 26, 10, 0, 'Florero Esfera', 'Sphere bud vase',
      'Esfera de barro con eucalipto seco incluido.', 'Clay sphere with dried eucalyptus included.',
      ['Barro natural', 'Natural clay'], '12 cm', '4.5 in', ['Solo para flores secas.', 'Dried stems only.'], 'Oaxaca, México', 'Oaxaca, Mexico'],
    ['pampa-jarron', 'jarrones', 'jarron-pampa', 36, 9, 1, 'Pampa seca con florero', 'Dried pampas with vase',
      'Plumas de pampa y florero blanco, listo para poner.', 'Pampas plumes with a white vase, ready to set down.',
      ['Pampa seca y cerámica', 'Dried pampas and ceramic'], '60 cm de alto', '24 in tall', ['Lejos de corrientes de aire.', 'Keep away from drafts.'], 'Texas', 'Texas'],
    ['floreros-trio', 'jarrones', 'floreros', 46, 7, 0, 'Floreros de barro, trío', 'Clay vases, set of 3',
      'Tres alturas en barro mate.', 'Three heights in matte clay.',
      ['Barro sin esmalte', 'Unglazed clay'], '10, 16 y 22 cm', '4, 6 and 9 in', ['No retienen agua.', 'Not watertight.'], 'Jalisco, México', 'Jalisco, Mexico'],
    ['florero-calado', 'jarrones', 'cuenco', 52, 2, 0, 'Florero calado verde', 'Green carved vase',
      'Esmalte verde con un calado de hojas pequeñas.', 'Green glaze with a carved leaf pattern.',
      ['Cerámica esmaltada', 'Glazed ceramic'], '24 cm', '9.5 in', ['Limpia con paño húmedo.', 'Wipe with a damp cloth.'], 'Michoacán, México', 'Michoacán, Mexico'],
    ['maceta-textura', 'jarrones', 'maceta-blanca', 29, 15, 0, 'Maceta texturizada blanca', 'Textured white planter',
      'Relieve de rombos. La planta no va incluida.', 'Diamond relief. Plant not included.',
      ['Cerámica', 'Ceramic'], '17 cm', '7 in', ['Usa maceta interior con drenaje.', 'Use a nursery pot inside.'], 'Texas', 'Texas'],
    ['maceta-barro', 'jarrones', 'macetas', 19, 28, 0, 'Maceta de barro con plato', 'Clay planter with saucer',
      'Con drenaje y plato a juego. Las plantas no van incluidas.', 'Drainage and matching saucer. Plants not included.',
      ['Barro natural', 'Natural clay'], '16 cm', '6 in', ['Guárdala bajo techo si hay helada.', 'Bring it in during a freeze.'], 'Oaxaca, México', 'Oaxaca, Mexico'],

    ['vela-nube', 'velas', 'vela-nube', 18, 25, 1, 'Vela Nube', 'Cloud candle',
      'Vela de pilar en burbujas, sin aroma.', 'Unscented bubble pillar candle.',
      ['Cera de soya', 'Soy wax'], '8 cm, unas 20 horas', '3 in, about 20 hours', ['Ponla sobre un plato.', 'Set it on a plate.'], SA[0], SA[1]],
    ['velas-delgadas', 'velas', 'velas-delgadas', 14, 30, 0, 'Velas delgadas, juego de 4', 'Thin tapers, set of 4',
      'Blancas y largas, para la mesa.', 'Long white tapers for the table.',
      ['Cera de abeja y soya', 'Beeswax and soy'], '28 cm', '11 in', ['No las dejes sin vigilancia.', 'Never leave unattended.'], SA[0], SA[1]],
    ['vela-lata', 'velas', 'vela-negra', 20, 16, 0, 'Vela en lata negra', 'Black tin candle',
      'Higo y cedro, con mecha de algodón.', 'Fig and cedar with a cotton wick.',
      ['Cera de soya', 'Soy wax'], '180 g, unas 35 horas', '6 oz, about 35 hours', ['Recorta la mecha antes de encender.', 'Trim the wick before lighting.'], SA[0], SA[1]],
    ['vela-cuenco', 'velas', 'vela-vaso', 26, 3, 0, 'Vela en cuenco amarillo', 'Candle in a yellow bowl',
      'Naranja y canela en un cuenco que puedes reusar.', 'Orange and cinnamon in a bowl you can reuse.',
      ['Cera de soya y gres', 'Soy wax and stoneware'], '200 g', '7 oz', ['Recorta la mecha antes de encender.', 'Trim the wick before lighting.'], SA[0], SA[1]],

    ['cesta-mandado', 'canastas', 'cesta-asa', 39, 13, 1, 'Cesta de mandado', 'Market tote basket',
      'Tejido suave con dos asas. Cabe el mandado de la semana.', 'Soft weave with two handles. Holds a week of groceries.',
      ['Fibra natural', 'Natural fiber'], '40 cm de ancho', '16 in wide', ['Evita que se moje.', 'Keep it dry.'], 'Oaxaca, México', 'Oaxaca, Mexico'],
    ['cestos-palma', 'canastas', 'cestos', 33, 9, 0, 'Cestos de palma, juego de 3', 'Palm baskets, set of 3',
      'Tres cestos claros que entran uno en otro.', 'Three pale nesting baskets.',
      ['Palma tejida', 'Woven palm'], '18, 22 y 26 cm', '7, 9 and 10 in', ['Limpia en seco.', 'Wipe dry.'], 'Puebla, México', 'Puebla, Mexico'],
    ['platos-pared', 'canastas', 'platos-tejidos', 64, 4, 0, 'Platos tejidos para pared, juego de 3', 'Woven wall plates, set of 3',
      'Dibujo oscuro sobre fibra natural. Traen lazo para colgar.', 'Dark patterns on natural fiber, with hanging loops.',
      ['Fibra de palma', 'Palm fiber'], '30, 38 y 45 cm', '12, 15 and 18 in', ['Quita el polvo con brocha.', 'Dust with a soft brush.'], 'Sonora, México', 'Sonora, Mexico']
  ];

  var products = P.map(function (r) {
    var m = r[10], c = r[13];
    return {
      id: r[0], cat: r[1], img: r[2], price: r[3], stock: r[4],
      featured: !!r[5], published: true,
      name: { es: r[6], en: r[7] }, desc: { es: r[8], en: r[9] },
      material: { es: m[0], en: m[1] }, size: { es: r[11], en: r[12] },
      care: { es: c[0], en: c[1] }, origin: { es: r[14], en: r[15] }
    };
  });

  /* weekday: 0 domingo ... 6 sábado. Las fechas se calculan a partir de hoy. */
  var workshops = [
    { id: 'torno', img: 'taller-torno', weekday: 6, time: '10:00', hours: 2.5, price: 65, spots: 3, seats: 8,
      name: { es: 'Torno para principiantes', en: 'Wheel throwing for beginners' },
      desc: {
        es: 'Centras el barro, abres y levantas tus primeras dos piezas. Nosotros las esmaltamos y horneamos; las recoges tres semanas después.',
        en: 'Center the clay, open it and pull your first two pieces. We glaze and fire them; you pick them up three weeks later.' },
      includes: { es: ['Barro, esmalte y horneado', 'Delantal prestado', 'Café de olla'],
        en: ['Clay, glaze and firing', 'Apron to borrow', 'Café de olla'] } },
    { id: 'pinta', img: 'taller-pintura', weekday: 5, time: '18:00', hours: 2, price: 45, spots: 6, seats: 12,
      name: { es: 'Pinta tu taza', en: 'Paint your own mug' },
      desc: {
        es: 'Escoges una taza o un plato ya formado y lo pintas con engobes y pincel. Nosotros lo esmaltamos y horneamos.',
        en: 'Choose a formed mug or plate and paint it with slips and brush. We glaze and fire it.' },
      includes: { es: ['Una pieza a elegir', 'Pigmentos y pinceles', 'Horneado'],
        en: ['One piece of your choice', 'Pigments and brushes', 'Firing'] } },
    { id: 'secos', img: 'jarron-pampa', weekday: 0, time: '13:00', hours: 2, price: 58, spots: 2, seats: 8,
      name: { es: 'Arreglos con flores secas', en: 'Dried flower arranging' },
      desc: {
        es: 'Aprendes proporción, altura y color con pampa, eucalipto y gramíneas, y armas un arreglo para tu casa.',
        en: 'Learn proportion, height and color with pampas, eucalyptus and grasses, then build one arrangement for home.' },
      includes: { es: ['Florero de gres', 'Flores secas', 'Tijeras prestadas'],
        en: ['Stoneware vase', 'Dried stems', 'Shears to borrow'] } },
    { id: 'velas', img: 'taller-velas', weekday: 4, time: '18:30', hours: 1.5, price: 38, spots: 7, seats: 10,
      name: { es: 'Velas de temporada', en: 'Seasonal candles' },
      desc: {
        es: 'Mezclas cera de soya con flores secas y especias, y viertes dos velas que te llevas esa noche o al día siguiente.',
        en: 'Blend soy wax with dried flowers and spices and pour two candles to take home that night or the next day.' },
      includes: { es: ['Dos frascos', 'Cera, mecha y aromas', 'Flores secas'],
        en: ['Two jars', 'Wax, wicks and scents', 'Dried flowers'] } }
  ];

  var settings = {
    whatsapp: '+1 (210) 555-0147',
    email: 'hola@mercadonopal.example',
    address: '418 Paseo del Comal, San Antonio, TX 78210',
    delivery: 8,
    notice: { es: 'Apartamos tu pedido 3 días después de confirmarlo', en: 'We hold your order for 3 days once confirmed' },
    /* [abre, cierra] en 24 h; null = cerrado. Índice 0 = domingo */
    hours: [[11, 17], null, [11, 19], [11, 19], [11, 19], [11, 19], [10, 19]]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  function defaults() {
    return { products: clone(products), workshops: clone(workshops), settings: clone(settings) };
  }

  function load() {
    var s = read(KEY, null);
    if (!s || !Array.isArray(s.products) || !Array.isArray(s.workshops) || !s.settings) return defaults();
    return s;
  }

  var state = load();

  var store = {
    BASE: BASE,
    categories: categories,
    get products() { return state.products; },
    get workshops() { return state.workshops; },
    get settings() { return state.settings; },
    visible: function () { return state.products.filter(function (p) { return p.published; }); },
    product: function (id) { return state.products.filter(function (p) { return p.id === id; })[0] || null; },
    category: function (id) { return categories.filter(function (c) { return c.id === id; })[0] || null; },
    workshop: function (id) { return state.workshops.filter(function (w) { return w.id === id; })[0] || null; },
    save: function () { return write(KEY, state); },
    reload: function () { state = load(); },
    reset: function () {
      try { localStorage.removeItem(KEY); localStorage.removeItem(ORDERS); localStorage.removeItem(CART); } catch (e) {}
      state = defaults();
    },

    cart: function () {
      return read(CART, []).filter(function (l) {
        var p = store.product(l.id);
        return p && p.published && p.stock > 0 && l.qty > 0;
      }).map(function (l) {
        return { id: l.id, qty: Math.min(l.qty, store.product(l.id).stock) };
      });
    },
    setQty: function (id, qty) {
      var p = store.product(id);
      if (!p) return 0;
      var cart = store.cart();
      var line = cart.filter(function (l) { return l.id === id; })[0];
      var next = Math.max(0, Math.min(qty, p.stock));
      if (line) line.qty = next; else if (next) cart.push({ id: id, qty: next });
      write(CART, cart.filter(function (l) { return l.qty > 0; }));
      return next;
    },
    add: function (id, qty) {
      var line = store.cart().filter(function (l) { return l.id === id; })[0];
      var had = line ? line.qty : 0;
      return store.setQty(id, had + qty) - had;
    },
    clearCart: function () { write(CART, []); },
    cartCount: function () { return store.cart().reduce(function (n, l) { return n + l.qty; }, 0); },
    cartTotal: function () {
      return store.cart().reduce(function (n, l) { return n + l.qty * store.product(l.id).price; }, 0);
    },

    orders: function () { return read(ORDERS, []); },
    addOrder: function (order) {
      var list = store.orders();
      list.unshift(order);
      write(ORDERS, list.slice(0, 30));
    },
    saveOrders: function (list) { write(ORDERS, list); },

    /* Estado de la tienda según la hora de San Antonio */
    openState: function () {
      var parts = {};
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
          .formatToParts(new Date()).forEach(function (x) { parts[x.type] = x.value; });
      } catch (e) { return null; }
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
      var now = (Number(parts.hour) % 24) + Number(parts.minute) / 60;
      var h = state.settings.hours;
      if (h[day] && now >= h[day][0] && now < h[day][1]) return { open: true, day: day, until: h[day][1] };
      if (h[day] && now < h[day][0]) return { open: false, day: day, nextDay: day, at: h[day][0], today: true };
      for (var i = 1; i <= 7; i++) {
        var d = (day + i) % 7;
        if (h[d]) return { open: false, day: day, nextDay: d, at: h[d][0], tomorrow: i === 1 };
      }
      return { open: false, day: day };
    },

    nextDates: function (weekday, n) {
      var out = [];
      var d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + 1);
      while (out.length < n) {
        if (d.getDay() === weekday) out.push(new Date(d));
        d.setDate(d.getDate() + 1);
      }
      return out;
    }
  };

  window.MN = { store: store };
})();
