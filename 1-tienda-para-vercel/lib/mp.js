// Ayudas compartidas para hablar con la API de Mercado Pago.
const API = 'https://api.mercadopago.com';

function token() {
  const t = process.env.MP_ACCESS_TOKEN;
  if (!t) throw new Error('Falta la variable MP_ACCESS_TOKEN');
  return t;
}

async function mp(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + token(),
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error('Mercado Pago respondió ' + res.status);
    err.status = res.status;
    err.detalle = data;
    throw err;
  }
  return data;
}

// Dirección pública del sitio, ej. https://smartbag.vercel.app (sin barra final)
function sitio(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return 'https://' + host;
}

// Lee el cuerpo JSON aunque la plataforma no lo haya leído antes.
async function leerJSON(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20000) throw new Error('Cuerpo demasiado grande');
  }
  return JSON.parse(raw || '{}');
}

const texto = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

module.exports = { mp, sitio, leerJSON, texto };
