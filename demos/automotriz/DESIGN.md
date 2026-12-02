# Taller Pistón: reglas de diseño

Demo ficticia. Estas reglas salen de lo que Ian pidió y corrigió; sirven para no volver atrás.

## Dirección

- **Mundo:** piso de concreto, esmalte naranja de seguridad, órdenes de trabajo, calor de Phoenix.
- **Color:** concreto `#efeeea`, grasa `#17191b`, naranja `#b93e0c`. El naranja solo marca acción o selección.
- **Tipo:** Archivo (condensada al 72% en títulos), IBM Plex Mono para códigos y pasos.
- **Firma:** la marca de torque, un trazo inclinado. Aparece en el menú activo, las listas y la comparación de paquetes.

## Reglas

| Regla | Por qué |
| --- | --- |
| Páginas reales y completas, nunca una vista dentro de un recuadro con botones para alternar | Ian rechazó las demos así por horrendas |
| Filas imagen/texto que se alternan; solo ellas entran al hacer scroll | Lo pidió Ian; el resto entrando sería ruido |
| Sin reseñas, premios ni cifras presentadas como reales; teléfonos 555-01xx | Es ficción y se dice arriba |
| HTML, CSS y JS sin compilación ni frameworks | Se publica tal cual |
| Toasts propios al estilo Sileo (`js/avisos.js`) | Sileo es solo React; Ian escogió la versión propia |

## Movimiento

- Curva `cubic-bezier(.23, 1, .32, 1)`; cajones `cubic-bezier(.32, .72, 0, 1)`.
- Solo `transform`, `opacity`, `clip-path` y color. Nunca `transition: all`.
- Pulsar encoge a 0.97. Hover solo con puntero fino. Lo hecho con teclado no se anima.
- Lo destructivo se mantiene presionado 2 s; con teclado basta Enter en el paso de confirmación.
- Con movimiento reducido quedan los fundidos, sin desplazamientos.
