# Prompt mejorado y guion de la película 3D

## Prompt

Crea una página de scroll a pantalla completa para Tree, con calidad de lanzamiento de producto. El único protagonista es un Google Pixel 11 Pro negro (Obsidian): un modelo 3D real, con sus texturas, renderizado en Blender y movido por el scroll. Las pantallas de reservas, panel, previa y AgroResilience son capturas reales; las del buscador, el perfil, la IA y la página genérica son ejemplos.

- **El teléfono nunca se detiene.** Gira, se acerca y se aleja de forma continua, también mientras se lee un mensaje.
- **Un mensaje cada vez**, sin tarjeta ni fondo. Sube con el scroll, se queda fijo unos segundos de recorrido y se va hacia arriba al mismo ritmo del scroll.
- **Cada mensaje demuestra una capacidad**, y la pantalla del teléfono es la prueba.
- Un título corto, con las palabras que Ian usa al vender, y una frase de apoyo. Sin cifras ni promesas que no se puedan comprobar.
- Español e inglés, móvil y escritorio, versión estática para movimiento reducido.

## Guion

Sale de una venta simulada: Ian vendiendo su web a un barbero de Miami. Los cuadros son los de `data-beat`.

| # | Cuadros | Mensaje | Pantalla | Teléfono |
|---|---|---|---|---|
| 1 | 0-17 | Te quedaste fuera de casa. ¿Dónde buscas un cerrajero? | "cerrajero cerca de mí" en el buscador | Entra casi de canto |
| 2 | 28-41 | Así te buscan a ti. | "barbería cerca de mí" | Gira al otro lado |
| 3 | 52-65 | Instagram es un cartel en la calle. | Del perfil a los resultados | Vuelve y se acerca |
| 4 | 76-89 | En Maps compites. Tu web es tu propio ring. | De los resultados a la web | Cruza de lado |
| 5 | 100-114 | Tus clientes agendan solos. | Reserva de Barbería Brisa | Primer plano |
| 6 | 125-137 | Y a ti te avisa el móvil. | Panel con el aviso de cita | Llega tras una vuelta completa |
| 7 | 148-173 | ¿Y si le preguntan a una IA? | Respuesta que cita la web | Se abre en capas y se cierra |
| 8 | 184-198 | Ves la previa antes de pagar el resto. | Otra marca: Lumara | Se inclina |
| 9 | 208-222 | ¿Te la hace tu primo con una IA? | Página genérica, luego la web de Brisa | Se acerca |
| 10 | 233-246 | Nominado global en NASA Space Apps. | AgroResilience | Se aleja |
| 11 | 260-275 | Hablemos de tu negocio. | Espalda con el logo de Tree y HiLight | Media vuelta |

El modelo actual está hecho a mano en `render.py`. Falta sustituirlo por un modelo real con licencia comercial.
