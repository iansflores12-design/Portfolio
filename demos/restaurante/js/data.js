/* Fogón 504 — datos de la demo. Negocio ficticio: nombres, precios, dirección y teléfonos son inventados. */
(function () {
  'use strict';

  var BASE = '/demos/restaurante/';

  var CONFIG = {
    name: 'Fogón 504',
    phone: '(214) 555-0150',
    tel: '+12145550150',
    wa: '12145550150',
    email: 'hola@fogon504.example',
    street: '504 Fogón Lane',
    city: 'Dallas, TX 75208',
    tz: 'America/Chicago',
    taxRate: 0.0825,
    /* 0 = domingo. Minutos desde medianoche. */
    hours: {
      0: [480, 1200],
      1: [480, 1260],
      2: [480, 1260],
      3: [480, 1260],
      4: [480, 1260],
      5: [480, 1380],
      6: [480, 1380]
    }
  };

  function L(es, en) { return { es: es, en: en }; }

  /* Fotos: archivo, tamaño y texto alternativo */
  var PHOTOS = {
    baleada: { file: 'baleada.jpg', alt: L('Tortillas de harina dobladas con limón y chile', 'Folded flour tortillas with lime and pepper') },
    tipico: { file: 'plato-tipico.jpg', alt: L('Carne asada con queso blanco, aguacate y salsas', 'Grilled beef with white cheese, avocado and salsas') },
    chuco: { file: 'pollo-chuco.jpg', alt: L('Pollo frito con plátano frito en caja para llevar', 'Fried chicken with fried plantain in a takeout box') },
    caracol: { file: 'sopa-caracol.jpg', alt: L('Sopa cremosa en cazuela de barro', 'Creamy soup in a clay bowl') },
    marinera: { file: 'sopa-marinera.jpg', alt: L('Sopa de mariscos en olla de barro con limón', 'Seafood soup in a clay pot with lime') },
    pescado: { file: 'pescado-frito.jpg', alt: L('Pescado entero frito con tajadas y arroz', 'Whole fried fish with plantain and rice') },
    pastelitos: { file: 'pastelitos.jpg', alt: L('Pastelitos dorados de masa de maíz', 'Golden corn-masa pastelitos') },
    maduros: { file: 'maduros.jpg', alt: L('Plátano maduro frito', 'Fried sweet plantain') },
    parrillada: { file: 'parrillada.jpg', alt: L('Tabla de carnes asadas con salsas', 'Board of grilled meats with sauces') },
    nacatamal: { file: 'nacatamales.jpg', alt: L('Tamales envueltos en hoja y amarrados', 'Leaf-wrapped tamales tied with string') },
    horchata: { file: 'horchata.jpg', alt: L('Vaso de horchata con canela', 'Glass of horchata with cinnamon') },
    cafe: { file: 'cafe.jpg', alt: L('Dos tazas de barro con café', 'Two clay cups of coffee') },
    tresleches: { file: 'tres-leches.jpg', alt: L('Porción de pastel de tres leches', 'Slice of tres leches cake') },
    asada: { file: 'carne-asada.jpg', alt: L('Carne asada con marcas de parrilla y chiles', 'Grilled beef with char marks and peppers') },
    brasa: { file: 'hero-brasa.jpg', alt: L('Carne en la parrilla sobre fuego de leña', 'Meat on the grill over a wood fire') },
    tortillasGrill: { file: 'parrilla-tortillas.jpg', alt: L('Carne asada y tortillas en la parrilla', 'Carne asada and tortillas on the grill') },
    comal: { file: 'comal-fuego.jpg', alt: L('Tortillas sobre un comal de barro encima del fuego', 'Tortillas on a clay comal over the fire') },
    mano: { file: 'tortilla-mano.jpg', alt: L('Una mano levanta una tortilla del comal', 'A hand lifting a tortilla off the comal') },
    salon: { file: 'salon.jpg', alt: L('Salón de restaurante con mesas de madera', 'Restaurant dining room with wooden tables') },
    mesa: { file: 'mesa-madera.jpg', alt: L('Platos servidos en una mesa de madera', 'Dishes served on a wooden table') },
    compartida: { file: 'mesa-compartida.jpg', alt: L('Varias manos compartiendo platos en una mesa grande', 'Several hands sharing dishes at a large table') },
    reunion: { file: 'reunion.jpg', alt: L('Grupo celebrando en una mesa con flores amarillas', 'Group celebrating at a table with yellow flowers') },
    bandeja: { file: 'bandeja.jpg', alt: L('Plato con arroz, plátano frito y aguacate', 'Plate with rice, fried plantain and avocado') },
    costa: { file: 'costa.jpg', alt: L('Muelle de madera sobre el mar Caribe', 'Wooden pier over the Caribbean') },
    montanas: { file: 'montanas.jpg', alt: L('Montañas verdes bajo un cielo con nubes', 'Green mountains under a cloudy sky') }
  };

  function item(id, price, es, en, desEs, desEn, extra) {
    var o = { id: id, price: price, name: L(es, en), desc: L(desEs, desEn) };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var MENU = [
    {
      id: 'baleadas', name: L('Baleadas', 'Baleadas'), photo: 'mano',
      note: L('Tortilla de harina hecha al momento. Frijoles rojos, mantequilla crema y queso en todas.', 'Flour tortilla made to order. Red beans, Honduran crema and cheese on every one.'),
      items: [
        item('bal-sencilla', 3.75, 'Sencilla', 'Plain', 'Frijoles, mantequilla y queso', 'Beans, crema and cheese', { tags: ['veg'] }),
        item('bal-huevo', 5.25, 'Con huevo', 'With egg', 'La sencilla más huevo revuelto', 'The plain one plus scrambled egg', { tags: ['veg'] }),
        item('bal-aguacate', 6.25, 'Con huevo y aguacate', 'Egg and avocado', 'Huevo revuelto y aguacate maduro', 'Scrambled egg and ripe avocado', { tags: ['veg'] }),
        item('bal-chorizo', 7.5, 'Con chorizo', 'With chorizo', 'Chorizo parrillero, huevo y encurtido', 'Grilled chorizo, egg and pickled onion'),
        item('bal-asada', 8.5, 'Con carne asada', 'With carne asada', 'Res a las brasas picada, aguacate y chimol', 'Chopped grilled beef, avocado and chimol salsa', { home: true, photo: 'baleada' }),
        item('bal-todo', 9.95, 'Con todo', 'The works', 'Carne, huevo, aguacate, plátano maduro y encurtido', 'Beef, egg, avocado, sweet plantain and pickles')
      ]
    },
    {
      id: 'desayunos', name: L('Desayunos', 'Breakfast'), photo: 'comal',
      note: L('Todo el día. Con tortillas de maíz o de harina y café de olla la primera taza.', 'Served all day. Corn or flour tortillas, first cup of coffee included.'),
      items: [
        item('des-tipico', 12.5, 'Desayuno típico', 'Honduran breakfast', 'Huevos, frijoles fritos, plátano maduro, queso, mantequilla y aguacate', 'Eggs, refried beans, sweet plantain, cheese, crema and avocado'),
        item('des-chorizo', 13.95, 'Desayuno con chorizo', 'Chorizo breakfast', 'El típico con chorizo de la casa', 'The Honduran breakfast with house chorizo'),
        item('des-asada', 15.95, 'Desayuno con carne asada', 'Carne asada breakfast', 'El típico con carne a las brasas', 'The Honduran breakfast with grilled beef'),
        item('des-rancheros', 11.5, 'Huevos rancheros', 'Ranchero eggs', 'Huevos en salsa de tomate, frijoles y queso', 'Eggs in tomato sauce, beans and cheese', { tags: ['veg'] })
      ]
    },
    {
      id: 'antojitos', name: L('Antojitos', 'Snacks and starters'), photo: 'pastelitos',
      note: L('Para picar mientras sale lo demás, o para llevar a la casa.', 'To share while the rest comes out, or to take home.'),
      items: [
        item('ant-pastelitos', 9.0, 'Pastelitos de carne (4)', 'Beef pastelitos (4)', 'Masa de maíz rellena de res y arroz, con repollo y salsa', 'Corn masa filled with beef and rice, with slaw and salsa', { home: true, photo: 'pastelitos' }),
        item('ant-enchiladas', 10.5, 'Enchiladas hondureñas (3)', 'Honduran enchiladas (3)', 'Tortilla tostada con carne molida, repollo, queso y huevo duro', 'Crisp tortilla with ground beef, slaw, cheese and boiled egg'),
        item('ant-catrachas', 8.0, 'Catrachas', 'Catrachas', 'Tortilla frita con frijoles y queso rallado', 'Fried tortilla with beans and grated cheese', { tags: ['veg'] }),
        item('ant-tajadas', 7.5, 'Tajadas con repollo', 'Plantain chips with slaw', 'Guineo verde frito, repollo, queso y salsas', 'Fried green banana, slaw, cheese and sauces', { tags: ['veg'] }),
        item('ant-yuca', 12.0, 'Yuca con chicharrón', 'Cassava with pork cracklings', 'Yuca cocida, chicharrón y chimol', 'Boiled cassava, chicharrón and chimol'),
        item('ant-nacatamal', 6.5, 'Nacatamal', 'Nacatamal', 'Masa, cerdo, arroz y papa, cocido en hoja de plátano', 'Masa, pork, rice and potato, steamed in plantain leaf', { photo: 'nacatamal' })
      ]
    },
    {
      id: 'fuertes', name: L('Platos fuertes', 'Main plates'), photo: 'tortillasGrill',
      note: L('La carne se asa con leña de encino. Cada plato sale con tortillas.', 'Meat is grilled over oak. Every plate comes with tortillas.'),
      items: [
        item('fue-tipico', 17.95, 'Plato típico', 'Plato típico', 'Carne asada, chorizo, plátano maduro, frijoles, queso, aguacate y chimol', 'Grilled beef, chorizo, sweet plantain, beans, cheese, avocado and chimol', { home: true, photo: 'tipico' }),
        item('fue-chuco', 13.95, 'Pollo con tajadas', 'Fried chicken with tajadas', 'Pollo frito sobre guineo verde, repollo, aderezo y encurtido', 'Fried chicken over green banana chips, slaw, dressing and pickles', { home: true, photo: 'chuco' }),
        item('fue-asada', 18.5, 'Carne asada', 'Carne asada', 'Res marinada con naranja agria, arroz, frijoles y plátano', 'Beef in sour orange marinade, rice, beans and plantain', { photo: 'asada' }),
        item('fue-chuleta', 15.5, 'Chuleta frita', 'Fried pork chop', 'Chuleta de cerdo, tajadas, repollo y chismol', 'Pork chop, plantain chips, slaw and chismol'),
        item('fue-parrillada2', 38.0, 'Parrillada para dos', 'Mixed grill for two', 'Res, cerdo, pollo y chorizo con cuatro acompañantes', 'Beef, pork, chicken and chorizo with four sides', { home: true, photo: 'parrillada' }),
        item('fue-parrillada4', 72.0, 'Parrillada para cuatro', 'Mixed grill for four', 'La misma fuente, el doble de carne y seis acompañantes', 'Same platter, twice the meat and six sides')
      ]
    },
    {
      id: 'mar', name: L('Del mar', 'From the sea'), photo: 'pescado',
      note: L('Como se come en la costa norte: coco, limón y tajadas.', 'The way the north coast eats it: coconut, lime and plantain.'),
      items: [
        item('mar-pescado', 21.95, 'Pescado frito entero', 'Whole fried fish', 'Tilapia o pargo según el día, tajadas, arroz y encurtido', 'Tilapia or snapper depending on the day, plantain, rice and pickles', { home: true, photo: 'pescado' }),
        item('mar-caracol', 19.5, 'Sopa de caracol', 'Conch soup', 'Leche de coco, yuca, guineo verde y culantro. Viernes a domingo', 'Coconut milk, cassava, green banana and culantro. Friday to Sunday', { home: true, photo: 'caracol', days: [5, 6, 0] }),
        item('mar-marinera', 18.5, 'Sopa marinera', 'Seafood soup', 'Camarón, pescado y jaiba en caldo de coco', 'Shrimp, fish and crab in coconut broth'),
        item('mar-camarones', 17.95, 'Camarones al ajillo', 'Garlic shrimp', 'Con arroz con coco y ensalada', 'With coconut rice and salad'),
        item('mar-tapado', 22.5, 'Tapado costeño', 'Coastal tapado', 'Mariscos, pescado frito, plátano y yuca en coco. Sábado y domingo', 'Seafood, fried fish, plantain and cassava in coconut. Weekends', { days: [6, 0] })
      ]
    },
    {
      id: 'sopas', name: L('Sopas', 'Soups'), photo: 'marinera',
      note: L('Ollas grandes que se acaban. Con arroz, aguacate y tortillas.', 'Big pots that run out. With rice, avocado and tortillas.'),
      items: [
        item('sop-res', 14.0, 'Sopa de res', 'Beef soup', 'Costilla, elote, yuca, repollo y guineo', 'Short rib, corn, cassava, cabbage and banana'),
        item('sop-mondongo', 14.5, 'Mondongo', 'Tripe soup', 'Cocido desde temprano, con verduras. Sábado', 'Slow cooked since early morning, with vegetables. Saturday', { days: [6] }),
        item('sop-gallina', 16.5, 'Sopa de gallina', 'Hen soup', 'Gallina, arroz y huevo duro. Domingo', 'Hen, rice and boiled egg. Sunday', { days: [0] }),
        item('sop-frijoles', 10.5, 'Sopa de frijoles', 'Bean soup', 'Frijol rojo con huevo, plátano y mantequilla', 'Red bean with egg, plantain and crema', { tags: ['veg'] })
      ]
    },
    {
      id: 'extras', name: L('Acompañantes', 'Sides'), photo: 'maduros',
      note: L('Por separado, para completar el plato.', 'On their own, to round out the plate.'),
      items: [
        item('ext-maduros', 4.5, 'Plátano maduro', 'Sweet plantain', 'Con mantequilla crema', 'With crema', { photo: 'maduros', tags: ['veg'] }),
        item('ext-tajadas', 4.0, 'Tajadas', 'Plantain chips', 'Guineo verde frito', 'Fried green banana', { tags: ['veg'] }),
        item('ext-frijoles', 3.5, 'Frijoles fritos', 'Refried beans', 'Rojos, como en casa', 'Red beans, home style', { tags: ['veg'] }),
        item('ext-arroz', 3.5, 'Arroz', 'Rice', 'Blanco o con coco', 'White or coconut', { tags: ['veg'] }),
        item('ext-queso', 4.0, 'Queso frito', 'Fried cheese', 'Queso blanco dorado', 'Golden white cheese', { tags: ['veg'] }),
        item('ext-aguacate', 3.0, 'Aguacate', 'Avocado', 'Medio aguacate', 'Half an avocado', { tags: ['veg'] }),
        item('ext-tortillas', 2.0, 'Tortillas (4)', 'Tortillas (4)', 'De maíz, del comal', 'Corn, off the comal', { tags: ['veg'] })
      ]
    },
    {
      id: 'postres', name: L('Postres', 'Desserts'), photo: 'tresleches',
      note: L('Hechos en la cocina. La semita se hornea por la mañana.', 'Made in house. Semita is baked in the morning.'),
      items: [
        item('pos-tresleches', 6.5, 'Tres leches', 'Tres leches', 'Con canela y crema batida', 'With cinnamon and whipped cream', { home: true, photo: 'tresleches', tags: ['veg'] }),
        item('pos-arroz', 5.0, 'Arroz con leche', 'Rice pudding', 'Tibio, con pasas', 'Warm, with raisins', { tags: ['veg'] }),
        item('pos-torrejas', 6.0, 'Torrejas', 'Torrejas', 'Pan en miel de dulce de rapadura', 'Bread soaked in raw cane syrup', { tags: ['veg'] }),
        item('pos-rosquillas', 5.5, 'Rosquillas en miel', 'Rosquillas in syrup', 'Rosquillas de maíz y queso en miel de rapadura', 'Corn and cheese rings in cane syrup', { tags: ['veg'] }),
        item('pos-semita', 3.5, 'Semita', 'Semita', 'Pan dulce con panela, ideal con café', 'Sweet bread with panela, made for coffee', { tags: ['veg'] })
      ]
    },
    {
      id: 'bebidas', name: L('Bebidas', 'Drinks'), photo: 'horchata',
      note: L('Frescos naturales hechos cada mañana. Vaso de 20 oz.', 'Fresh drinks made every morning. 20 oz glass.'),
      items: [
        item('beb-horchata', 3.95, 'Horchata', 'Horchata', 'Arroz, morro y canela', 'Rice, morro seed and cinnamon', { photo: 'horchata', tags: ['veg'] }),
        item('beb-tamarindo', 3.95, 'Tamarindo', 'Tamarind', 'Natural, poco dulce', 'Natural, lightly sweet', { tags: ['veg'] }),
        item('beb-maracuya', 3.95, 'Maracuyá', 'Passion fruit', 'Con hielo picado', 'With crushed ice', { tags: ['veg'] }),
        item('beb-jamaica', 3.5, 'Jamaica', 'Hibiscus', 'Flor de jamaica fría', 'Iced hibiscus flower', { tags: ['veg'] }),
        item('beb-banano', 3.0, 'Soda de banano', 'Banana soda', 'Botella de 12 oz', '12 oz bottle', { tags: ['veg'] }),
        item('beb-cafe', 2.75, 'Café de olla', 'Pot-brewed coffee', 'Grano de montaña, con canela', 'Mountain-grown beans, with cinnamon', { photo: 'cafe', tags: ['veg'] })
      ]
    }
  ];

  var SPECIALS = [
    { day: 5, item: 'mar-caracol', title: L('Viernes de sopa de caracol', 'Conch soup Friday') },
    { day: 6, item: 'sop-mondongo', title: L('Sábado de mondongo', 'Mondongo Saturday') },
    { day: 0, item: 'sop-gallina', title: L('Domingo de sopa de gallina', 'Hen soup Sunday') }
  ];

  var PACKAGES = [
    {
      id: 'baleadas', price: 12, min: 15, photo: 'mano',
      name: L('Mesa de baleadas', 'Baleada bar'),
      desc: L('Las tortillas se hacen en su evento y cada quien arma la suya.', 'Tortillas made at your event, everyone builds their own.'),
      list: L(['Tortillas de harina al momento', 'Frijoles, mantequilla y queso', 'Huevo, aguacate y chorizo', 'Encurtido y chimol'], ['Flour tortillas made on site', 'Beans, crema and cheese', 'Egg, avocado and chorizo', 'Pickles and chimol'])
    },
    {
      id: 'fogon', price: 19, min: 15, photo: 'bandeja',
      name: L('Del fogón', 'Off the fire'),
      desc: L('El almuerzo completo para reuniones de trabajo, iglesia o familia.', 'A full lunch for work, church or family gatherings.'),
      list: L(['Carne asada y pollo a la leña', 'Arroz, frijoles y plátano maduro', 'Ensalada y chimol', 'Tortillas de maíz'], ['Oak-grilled beef and chicken', 'Rice, beans and sweet plantain', 'Salad and chimol', 'Corn tortillas'])
    },
    {
      id: 'fiesta', price: 27, min: 20, photo: 'pastelitos',
      name: L('Fiesta catracha', 'Catracho party'),
      desc: L('Para quinceaños, bautizos y despedidas.', 'For quinceañeras, baptisms and farewells.'),
      list: L(['Todo lo de Del fogón', 'Pastelitos y catrachas de entrada', 'Dos frescos naturales', 'Tres leches'], ['Everything in Off the fire', 'Pastelitos and catrachas to start', 'Two fresh drinks', 'Tres leches'])
    }
  ];

  var TRAYS = [
    { name: L('50 pastelitos de carne', '50 beef pastelitos'), serves: L('12 a 16 personas', '12 to 16 people'), price: 95 },
    { name: L('Docena de nacatamales', 'Dozen nacatamales'), serves: L('12 personas', '12 people'), price: 72 },
    { name: L('20 baleadas sencillas', '20 plain baleadas'), serves: L('10 a 20 personas', '10 to 20 people'), price: 68 },
    { name: L('Bandeja de carne asada', 'Carne asada tray'), serves: L('10 personas', '10 people'), price: 145 },
    { name: L('Arroz, frijoles y plátano', 'Rice, beans and plantain'), serves: L('10 personas', '10 people'), price: 55 },
    { name: L('Galón de horchata', 'Gallon of horchata'), serves: L('10 a 12 vasos', '10 to 12 glasses'), price: 22 },
    { name: L('Tres leches grande', 'Large tres leches'), serves: L('20 porciones', '20 slices'), price: 70 }
  ];

  var byId = {};
  MENU.forEach(function (section) {
    section.items.forEach(function (it) { it.section = section.id; byId[it.id] = it; });
  });

  window.F504 = {
    BASE: BASE,
    CONFIG: CONFIG,
    MENU: MENU,
    ITEMS: byId,
    PHOTOS: PHOTOS,
    SPECIALS: SPECIALS,
    PACKAGES: PACKAGES,
    TRAYS: TRAYS
  };
})();
