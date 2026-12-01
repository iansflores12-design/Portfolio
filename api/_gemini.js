// Ayudas compartidas de /api. Los archivos que empiezan con _ no se publican como rutas.
// La clave vive solo en la variable de entorno GEMINI_API_KEY (Vercel → Settings → Environment Variables).

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';
const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function generate(model, body, timeoutMs) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new HttpError(503, 'Falta GEMINI_API_KEY en el servidor.');
  let response;
  try {
    response = await fetch(`${BASE}/${model}:generateContent`, {
      method: 'POST',
      // La clave va en un header, no en la URL, para que no quede en registros.
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new HttpError(504, error.name === 'TimeoutError' ? 'Gemini tardó demasiado.' : 'No se pudo contactar a Gemini.');
  }
  if (!response.ok) {
    // El detalle va al registro del servidor; al navegador solo un mensaje corto.
    console.error('Gemini', response.status, (await response.text()).slice(0, 500));
    throw new HttpError(502, 'Gemini respondió con un error.');
  }
  return response.json();
}

const partsOf = (data) => data?.candidates?.[0]?.content?.parts || [];

// Limita quién puede usar el endpoint (cuesta dinero) y cuánto.
const hits = new Map();
function guard(req, { max = 6, windowMs = 10 * 60 * 1000 } = {}) {
  if (req.method !== 'POST') throw new HttpError(405, 'Método no permitido.');
  const origin = req.headers.origin;
  if (origin) {
    const host = new URL(origin).host;
    const same = host === req.headers.host || /^localhost(:\d+)?$/.test(host);
    if (!same) throw new HttpError(403, 'Origen no permitido.');
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
  if (recent.length >= max) throw new HttpError(429, 'Demasiados intentos. Esperen unos minutos.');
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) hits.clear();
}

const clean = (value, limit) => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, limit);

function reply(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(payload);
}

function fail(res, error) {
  if (error instanceof HttpError) return reply(res, error.status, { error: error.message });
  console.error(error);
  return reply(res, 500, { error: 'Error inesperado.' });
}

module.exports = { HttpError, TEXT_MODEL, IMAGE_MODEL, generate, partsOf, guard, clean, reply, fail };
