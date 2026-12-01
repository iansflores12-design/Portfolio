// Lo que habla con el servidor: arma las respuestas para Gemini, llama a /api y prepara el
// texto y la imagen que se mandan al Google Form. La clave de Gemini nunca pasa por aquí.

// Texto de cada respuesta para Gemini; en la paleta se agregan los colores reales.
export function describe(questions, answers) {
  return questions.filter((question) => {
    const value = answers[question.id];
    return Array.isArray(value) ? value.length : typeof value === 'string' && value.trim();
  }).map((question) => {
    const value = answers[question.id];
    let text = Array.isArray(value) ? value.join('; ') : value.trim();
    if (question.type === 'scale') text += ` de ${question.scale.max}`;
    const swatch = question.swatches?.[question.options?.indexOf(value)];
    if (swatch) text += ` (${swatch.join(', ')})`;
    return { pregunta: question.title, respuesta: text };
  });
}

async function post(url, body, timeoutMs) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`${url} ${response.status}`);
  return response.json();
}

export const analyze = (respuestas) => post('/api/analizar', { respuestas }, 45000);
export const drawConcept = (prompt) => post('/api/concepto', { prompt }, 65000);

// Google Sheets corta cada celda en 50,000 caracteres: la imagen se reduce hasta que quepa.
const LIMIT = 45000;
export async function shrink(image) {
  const source = await new Promise((resolve, reject) => {
    const picture = new Image();
    picture.onload = () => resolve(picture);
    picture.onerror = reject;
    picture.src = `data:${image.mime};base64,${image.data}`;
  });
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  for (const [width, quality] of [[640, 0.62], [520, 0.55], [420, 0.5], [340, 0.45], [260, 0.4]]) {
    canvas.width = width;
    canvas.height = Math.round((width * source.naturalHeight) / source.naturalWidth);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/jpeg', quality);
    if (url.length <= LIMIT) return url;
  }
  return '';
}

// Resumen en texto plano para la celda del formulario.
export function toText(a) {
  const palette = a.paleta.map((color) => `  ${color.hex} ${color.nombre}: ${color.porque}`).join('\n');
  const why = a.por_que.map((item) => `  - ${item}`).join('\n');
  return [
    `RESUMEN\n${a.resumen}`,
    `TEMA: ${a.tema}`,
    `PALETA\n${palette}`,
    `LETRAS: títulos ${a.tipografia.titulos} · texto ${a.tipografia.texto}\n${a.tipografia.porque}`,
    `ESTILO: ${a.estilo.referencia} · botones ${a.estilo.botones} · esquinas ${a.estilo.esquinas} · imágenes ${a.estilo.imagenes} · movimiento ${a.estilo.movimiento}\n${a.estilo.porque}`,
    `SECCIONES: ${a.estructura.join(' → ')}`,
    `POR QUÉ\n${why}`,
    `PROMPT DE LA IMAGEN\n${a.prompt_imagen}`,
  ].join('\n\n');
}
