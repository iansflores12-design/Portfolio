/* Datos ficticios de la demo. L(es, en) guarda los dos idiomas. */
(function () {
  const L = (es, en) => ({ es, en });
  const B = window.Brisa = window.Brisa || {};
  B.base = "/demos/salud/";
  B.img = n => B.base + "img/" + n + ".webp";
  B.biz = {
    name: "Barbería Brisa",
    phone: "(305) 555-0142",
    tel: "+13055550142",
    email: "hola@barberiabrisa.example",
    street: "218 Brisa Court",
    city: "Little Havana, Miami, FL 33135"
  };
  /* 0 = domingo. Minutos desde medianoche. */
  B.hours = { 0: [600, 900], 1: null, 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1200], 6: [510, 1080] };

  B.groups = [
    { id: "cortes", name: L("Cortes", "Haircuts"), img: "corte-14",
      intro: L("Todos incluyen consulta, perfilado de nuca y peinado con producto.", "All include a consultation, neckline cleanup and styling.") },
    { id: "barba", name: L("Barba y navaja", "Beard and razor"), img: "serv-afeitado",
      intro: L("Toalla caliente, espuma montada al momento y hoja nueva en cada servicio.", "Hot towel, fresh lather and a new blade every time.") },
    { id: "combos", name: L("Combos", "Combos"), img: "serv-nuca",
      intro: L("Una sola cita, un solo barbero y menos que pagando por separado.", "One visit, one barber, and less than booking them apart.") },
    { id: "extras", name: L("Extras y color", "Extras and color"), img: "serv-lavado",
      intro: L("Se pueden reservar solos o pedir en la silla si queda tiempo.", "Book them on their own, or ask in the chair if there is time.") }
  ];

  const S = (id, group, es, en, min, price, des, den) => ({ id, group, name: L(es, en), min, price, desc: L(des, den) });
  B.services = [
    S("clasico", "cortes", "Corte clásico", "Classic cut", 45, 30, "Tijera y máquina, con la raya y el largo como te gustan.", "Scissor and clipper, parted and sized the way you like it."),
    S("fade", "cortes", "Fade bajo, medio o alto", "Low, mid or high fade", 45, 35, "Degradado a máquina y remate con shaver o navaja.", "Clipper fade finished with a foil shaver or razor."),
    S("tijera", "cortes", "Corte largo a tijera", "Long scissor cut", 60, 42, "Para melenas, rizos y cortes que piden capas.", "For long hair, curls and anything that needs layers."),
    S("nino", "cortes", "Corte infantil", "Kids cut", 30, 22, "Hasta 12 años. Con calma y sin prisas.", "Ages 12 and under. Patient and unhurried."),
    S("senior", "cortes", "Corte 65 o más", "Seniors 65+", 30, 24, "El corte de siempre, con precio de vecino.", "Your usual cut at a neighbor's price."),
    S("barba", "barba", "Arreglo de barba", "Beard trim", 30, 20, "Forma, largo y contornos a navaja, con aceite al final.", "Shape, length and razor edges, finished with beard oil."),
    S("afeitado", "barba", "Afeitado con toalla caliente", "Hot towel shave", 45, 38, "Dos toallas, preafeitado, navaja y bálsamo frío.", "Two towels, pre-shave, straight razor and a cool balm."),
    S("lineas", "barba", "Perfilado", "Line up", 15, 12, "Frente, patillas y nuca entre un corte y otro.", "Hairline, sideburns and neck between cuts."),
    S("combo", "combos", "Fade y barba", "Fade and beard", 75, 50, "El pedido más común: se funden patilla y barba en una sola línea.", "Sideburn and beard blended into one clean line."),
    S("ritual", "combos", "El ritual Brisa", "The Brisa ritual", 90, 72, "Corte, lavado, toalla caliente y afeitado o barba. Café incluido.", "Cut, wash, hot towel and shave or beard. Coffee included."),
    S("padrehijo", "combos", "Padre e hijo", "Parent and child", 60, 50, "Un corte adulto y uno infantil, uno detrás del otro.", "One adult cut and one kids cut, back to back."),
    S("diseno", "extras", "Diseño a navaja", "Razor design", 15, 15, "Líneas o figura sencilla. Para algo grande, escríbenos antes.", "Lines or a simple shape. Text us first for bigger work."),
    S("lavado", "extras", "Lavado y peinado", "Wash and style", 15, 12, "Champú, masaje corto y peinado con pomada o crema.", "Shampoo, short massage and pomade or cream styling."),
    S("color", "extras", "Camuflaje de canas", "Gray blending", 30, 28, "Tono semipermanente que baja las canas sin borrarlas.", "Semi-permanent tone that softens gray without erasing it.")
  ];

  const all = B.services.map(s => s.id);
  const without = (...x) => all.filter(id => !x.includes(id));
  B.barbers = [
    { id: "yoel", name: "Yoel Marrero", first: "Yoel", img: "equipo-1",
      role: L("Maestro barbero y dueño", "Master barber and owner"),
      bio: L("Aprendió con navaja en la barbería de su tío y abrió Brisa para cortar sin apuro. Es quien más pide tijera sobre peine y raya marcada. Si no sabes qué hacerte, empieza por su silla.",
             "Learned the razor at his uncle's shop and opened Brisa to cut without rushing. He is the one for scissor over comb and a sharp side part. If you are not sure what to get, start in his chair."),
      tags: L("Clásicos, tijera sobre peine, afeitado", "Classics, scissor over comb, shaves"),
      langs: L("Español e inglés", "Spanish and English"),
      off: [0, 1], lunch: 780, services: all },
    { id: "andres", name: "Andrés Quintana", first: "Andrés", img: "equipo-3",
      role: L("Fades y diseños", "Fades and designs"),
      bio: L("Mide el degradado con la vista y lo repasa dos veces con la luz de la ventana. Trae fotos de referencia: le gusta ajustar el corte a la forma de tu cabeza antes de encender la máquina.",
             "Reads a fade by eye and checks it twice against the window light. Bring reference photos: he likes to fit the cut to your head shape before the clippers come on."),
      tags: L("Skin fade, diseños a navaja, texturas", "Skin fades, razor designs, texture"),
      langs: L("Español e inglés", "Spanish and English"),
      off: [1, 2], lunch: 810, services: without("senior", "color") },
    { id: "ramiro", name: "Ramiro Paz", first: "Ramiro", img: "equipo-2",
      role: L("Barba y navaja", "Beard and razor"),
      bio: L("La toalla caliente es lo suyo. Trabaja la barba en seco primero y a navaja después, y te explica cómo mantenerla en casa sin comprar media tienda.",
             "Hot towels are his thing. He shapes the beard dry first, then with the razor, and shows you how to keep it at home without buying half the shop."),
      tags: L("Afeitado, barba larga, perfilado", "Shaves, long beards, line ups"),
      langs: L("Español", "Spanish"),
      off: [1, 3], lunch: 750, services: without("nino", "padrehijo") },
    { id: "dani", name: "Dani Ferrer", first: "Dani", img: "equipo-4",
      role: L("Rizos, largos y niños", "Curls, long hair and kids"),
      bio: L("Corta el rizo en seco para ver cómo cae de verdad. Con los niños negocia, enseña la máquina antes de usarla y nunca sujeta a nadie contra la silla.",
             "Cuts curls dry to see how they really fall. With kids he negotiates, shows the clippers before using them and never holds anyone down."),
      tags: L("Corte a tijera, rizos, cortes infantiles", "Scissor cuts, curls, kids"),
      langs: L("Español e inglés", "Spanish and English"),
      off: [1, 4], lunch: 840, services: without("afeitado") }
  ];

  const G = (n, tag, es, en, barber, service, shape) => ({ img: "corte-" + n, tag, name: L(es, en), barber, service, shape });
  B.gallery = [
    G("04", "fade", "Texturizado con fade medio", "Textured crop, mid fade", "andres", "fade"),
    G("01", "barba", "Pompadour con barba fundida", "Pompadour with blended beard", "andres", "combo", "sq"),
    G("08", "fade", "Taper bajo y barba recortada", "Low taper and short beard", "yoel", "combo", "tall"),
    G("03", "diseno", "Fade con líneas a navaja", "Fade with razor lines", "andres", "diseno"),
    G("06", "clasico", "Pompadour clásico", "Classic pompadour", "yoel", "clasico", "sq"),
    G("12", "fade", "Skin fade corto", "Short skin fade", "andres", "fade", "tall"),
    G("02", "barba", "Barba perfilada a tijera", "Scissor-shaped beard", "ramiro", "barba"),
    G("07", "clasico", "Peinado hacia un lado", "Side-swept quiff", "dani", "tijera", "tall"),
    G("13", "clasico", "Crop con flequillo corto", "Crop with short fringe", "dani", "clasico", "sq"),
    G("05", "fade", "Buzz cut con fade alto", "High-fade buzz cut", "andres", "fade"),
    G("09", "clasico", "Corte militar suave", "Soft crew cut", "yoel", "clasico", "sq"),
    G("11", "fade", "Raya marcada y fade", "Hard part and fade", "yoel", "fade", "tall"),
    G("14", "clasico", "Tijera sobre peine", "Scissor over comb", "yoel", "clasico"),
    G("10", "barba", "Curly crop con barba", "Curly crop with beard", "ramiro", "combo", "sq")
  ];

  B.service = id => B.services.find(s => s.id === id);
  B.barber = id => B.barbers.find(b => b.id === id);
})();
