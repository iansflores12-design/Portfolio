// POST /api/concepto  { prompt }
// Gemini dibuja la imagen de concepto de la web. Devuelve { mime, data } (base64).
const { IMAGE_MODEL, HttpError, generate, partsOf, guard, clean, reply, fail } = require('./_gemini');

const FRAME = 'A polished website homepage concept, desktop browser viewport, flat modern UI mockup, 16:9, crisp and well composed. No watermarks, no real brand logos, no lorem ipsum. Brief: ';

module.exports = async (req, res) => {
  try {
    guard(req, { max: 4 });
    const prompt = clean(req.body?.prompt, 1400);
    if (prompt.length < 40) throw new HttpError(400, 'Falta la descripción.');
    const data = await generate(IMAGE_MODEL, {
      contents: [{ role: 'user', parts: [{ text: FRAME + prompt }] }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
    }, 55000);
    const image = partsOf(data).map((part) => part.inlineData || part.inline_data).find((item) => item?.data);
    if (!image) throw new HttpError(502, 'Gemini no devolvió una imagen.');
    reply(res, 200, { mime: image.mimeType || image.mime_type || 'image/png', data: image.data });
  } catch (error) {
    fail(res, error);
  }
};
module.exports.config = { maxDuration: 60 };
