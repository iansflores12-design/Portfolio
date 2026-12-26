#!/usr/bin/env python3
"""Genera las páginas en inglés con dirección propia (/en/...) a partir de las españolas.
   Ejecutar después de editar agencia/index.html o agencia/seo-geo/index.html:
       python3 tools/en.py            escribe
       python3 tools/en.py --check    falla si están desactualizadas"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ['agencia/index.html', 'agencia/seo-geo/index.html']
# Textos que solo están en los datos estructurados.
LD = {
    'es': 'en',
    'Diseño y desarrollo web': 'Web design and development',
    'SEO para negocios locales': 'SEO for local businesses',
    'GEO (optimización para motores generativos)': 'GEO (generative engine optimization)',
    'SEO y GEO': 'SEO and GEO',
    'SEO y GEO para negocios locales': 'SEO and GEO for local businesses',
    'Agencia': 'Agency',
    'Planes de Tree': 'Tree plans',
    'Una página a la medida, pago único.': 'One custom page, one-time fee.',
    'Varias secciones, español e inglés, formulario y SEO local básico. Pago único.': 'Several sections, Spanish and English, form and basic local SEO. One-time fee.',
    'Se cotiza según el alcance.': 'Quoted by scope.',
    'Mensualidad (obligatoria con backend)': 'Monthly plan (required with a backend)',
    'Desde el segundo mes. Mantenimiento, corrección de errores y soporte 24/7 con agentes de IA.': 'From the second month. Maintenance, bug fixes and 24/7 support with AI agents.',
}


def translate(src, page):
    known = dict(LD)
    # <etiqueta data-en="inglés">español</etiqueta>
    tag = re.compile(r'<(\w+)([^>]*?)\sdata-en="([^"]*)"([^>]*)>([^<]*)</\1>')
    for m in tag.finditer(src): known[html.unescape(m[5])] = html.unescape(m[3])
    for el in re.findall(r'<[^>]+data-en-content="[^>]+>', src):
        known[html.unescape(re.search(r'\scontent="([^"]*)"', el)[1])] = html.unescape(re.search(r'data-en-content="([^"]*)"', el)[1])
    out = tag.sub(lambda m: f'<{m[1]}{m[2]}{m[4]}>{m[3]}</{m[1]}>', src)
    for data, attr in (('content', 'content'), ('alt', 'alt'), ('label', 'aria-label')):
        def swap(m, data=data, attr=attr):
            el = m[0]; en = re.search(rf'\sdata-en-{data}="([^"]*)"', el)[1]
            el = re.sub(rf'\sdata-en-{data}="[^"]*"', '', el)
            return re.sub(rf'(\s){attr}="[^"]*"', lambda a: f'{a[1]}{attr}="{en}"', el, count=1)
        out = re.sub(rf'<[^>]*\sdata-en-{data}="[^>]*>', swap, out)

    missing = []

    def walk(v, key=None):
        if isinstance(v, dict): return {k: walk(x, k) for k, x in v.items()}
        if isinstance(v, list): return [walk(x, key) for x in v]
        if key in ('name', 'description', 'text', 'serviceType', 'inLanguage'):
            if v not in known and re.search(r'[áéíóúñ¿]', v): missing.append(v)
            return known.get(v, v)
        if key in ('url', 'item', '@id') and '#tree' not in v: return v.replace('ianf.tech/agencia/', 'ianf.tech/en/agencia/')
        return v
    ld = lambda m: m[1] + json.dumps(walk(json.loads(m[2])), ensure_ascii=False) + m[3]
    out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', ld, out, flags=re.S)
    if missing: sys.exit(f'{page}: falta traducir en LD: {missing}')

    path = '/' + page.replace('index.html', '')
    out = out.replace('<html lang="es"', '<html lang="en"').replace(f'data-alt="/en{path}"', f'data-alt="{path}"')
    out = out.replace(f'rel="canonical" href="https://ianf.tech{path}"', f'rel="canonical" href="https://ianf.tech/en{path}"')
    out = out.replace(f'property="og:url" content="https://ianf.tech{path}"', f'property="og:url" content="https://ianf.tech/en{path}"')
    out = out.replace('og:locale" content="es_HN"', 'og:locale" content="en_US"').replace('locale:alternate" content="en_US"', 'locale:alternate" content="es_HN"')
    out = re.sub(r'(<a [^>]*href=")(/agencia/)', r'\1/en\2', out)
    if 'data-en' in out: sys.exit(f'{page}: quedó data-en sin traducir: {re.findall(r"<[^>]*data-en[^>]*>", out)[:3]}')
    return out.replace('<!doctype html>', '<!doctype html>\n<!-- Generado por tools/en.py. Editar la versión en español. -->', 1)


stale = []
for page in PAGES:
    text = translate((ROOT / page).read_text(), page)
    dest = ROOT / 'en' / page
    if '--check' in sys.argv:
        if not dest.exists() or dest.read_text() != text: stale.append(page)
        continue
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text)
if stale: sys.exit(f'Desactualizadas: {stale}. Ejecuta python3 tools/en.py')
