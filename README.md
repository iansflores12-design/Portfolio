# ianf.tech

Sitio estático en HTML, CSS y JS, sin compilación. Se despliega en Vercel.

## Verlo en local

```bash
python3 -m http.server 4173
```


## Capítulos

`/` portada, `/agencia/` (Tree), `/agencia/seo-geo/` (SEO y GEO, película 3D), `/encuesta/` (cuestionario a pantalla completa), `/cleargrade/`, `/agroresilience/`, `/sobre-mi/`.

## Editar

| Qué | Dónde |
|---|---|
| Textos (español en el HTML, inglés en `data-en`) | cada `index.html` |
| Email y WhatsApp | `js/config.js` |
| Preguntas de la encuesta | `encuesta/preguntas.js` |
| Webs demo por rubro | `demos/` |
| Proyectos, setup, recomendaciones, blog | `js/projects.js`, `js/setup.js`, `js/recs.js`, `js/blog.js` |
| Colores | `css/styles.css` |
| Project ID de Clarity | `js/boot.js` |

## Inglés de la agencia

`/en/agencia/` y `/en/agencia/seo-geo/` se generan desde el español. Después de editar esas páginas:

```bash
python3 tools/en.py
```

## Película 3D de SEO y GEO

`tools/seo-geo/`: `pantallas.js` hace las pantallas, `render.py` renderiza los 276 cuadros (un Google Pixel 11 Pro negro a escala) con Blender (`pip install bpy`) y `empaquetar.sh` los pasa a WebP en `assets/seo-geo/`.

## Imágenes de los casos

Están en `assets/cleargrade/` y `assets/agroresilience/`; se insertan en el `index.html` de cada capítulo.

## Encuesta

`encuesta/` envía las respuestas al formulario de Google de Tree.
