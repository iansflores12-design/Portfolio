# Fogón 504: reglas de diseño de esta demo

Negocio ficticio. Estas reglas salen de las correcciones de Ian y del encargo.

## Identidad
- Estilo pedido por Ian: "para restaurante estilo la estancia" (solo el lenguaje visual, marca propia).
- Noche `#0b0a09`, oro `#dabd70`, marfil `#f4eee1`. Líneas finas y dobles doradas.
- Parisienne para títulos, Figtree ligera para el texto. Botones en mayúsculas, esquinas de 2 px.
- Escenas a sangre con foto de brasa y texto a un lado que alterna. Secciones y puntos numerados.
- La reserva siempre a mano: botón dorado en la cabecera y barra inferior en el celular.
- Firma: las cinco estrellas en la posición de la bandera de Honduras, solo en pie e historia.
- Panel del dueño claro con barra negra y oro, como el de La Estancia.
- La versión clara anterior (cal, añil y brasa) no se conserva en la carpeta.

## Fotos
- Comida de aspecto contemporáneo y antojable, como la carne asada de la portada.
  Porque las fotos caseras (baleada sobre papel aluminio) bajaban el nivel de toda la página.
- Antes de descargar o generar cualquier imagen se pide permiso con fuente, licencia y tamaño.

## Movimiento (skills de Emil Kowalski)
- Solo entran al hacer scroll las filas imagen y texto que alternan. Carta, precios y horarios no se mueven.
- Curva `cubic-bezier(0.23, 1, 0.32, 1)`; interacciones por debajo de 300 ms; presión `scale(0.97)`.
- Hover solo con puntero fino. Con movimiento reducido quedan los fundidos.

## Avisos
- Estilo Sileo, en JS puro (`js/toast.js`), porque Sileo es solo para React.
- Toda acción que se pueda revertir ofrece "Deshacer". Sumar uno en el contador no genera aviso.
