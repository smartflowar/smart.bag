// POST /api/crear-pago
// Crea una "preferencia" de Checkout Pro y devuelve el link de pago de Mercado Pago.
// Cuando el pago se aprueba, Mercado Pago devuelve al cliente a tu página
// con ?collection_status=approved&payment_id=... y la página muestra el ticket.
const PRECIOS = require('../lib/precios');
const { mp, sitio, leerJSON, texto } = require('../lib/mp');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Usá POST' });
  }
  try {
    const body = await leerJSON(req);
    const pack = PRECIOS[Number(body.pack)];
    if (!pack) return res.status(400).json({ error: 'Pack inválido' });

    const d = body.envio || {};
    const email = texto(d.email, 120);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }
    const pedido = texto(body.pedido, 20).replace(/[^A-Za-z0-9-]/g, '') || 'SB-' + Date.now();
    const base = sitio(req);
    const tel = texto(d.tel, 30).replace(/\D/g, '');
    const dni = texto(d.dni, 12).replace(/\D/g, '');
    const calle = texto(d.calle, 120);
    const numero = (calle.match(/\d+/) || [''])[0];

    const preferencia = {
      items: [{
        id: 'smartbag-' + Number(body.pack),
        title: pack.titulo,
        description: 'Bolsa de compras plegable Smartbag',
        category_id: 'home',
        quantity: 1,
        currency_id: 'ARS',
        unit_price: pack.total,
      }],
      payer: {
        name: texto(d.nombre, 60),
        surname: texto(d.apellido, 60),
        email,
        phone: tel ? { area_code: '', number: tel } : undefined,
        identification: dni ? { type: 'DNI', number: dni } : undefined,
        address: {
          zip_code: texto(d.cp, 10),
          street_name: [calle, texto(d.depto, 40), texto(d.ciudad, 60), texto(d.prov, 40)].filter(Boolean).join(', ').slice(0, 250),
          street_number: numero ? Number(numero) : undefined,
        },
      },
      back_urls: {
        success: base + '/',
        pending: base + '/',
        failure: base + '/',
      },
      auto_return: 'approved',
      external_reference: pedido,
      notification_url: base + '/api/webhook',
      statement_descriptor: 'SMARTBAG',
      metadata: {
        pedido,
        envio: {
          nombre: texto(d.nombre, 60), apellido: texto(d.apellido, 60), dni,
          tel, calle, depto: texto(d.depto, 40), ciudad: texto(d.ciudad, 60),
          provincia: texto(d.prov, 40), cp: texto(d.cp, 10),
        },
      },
    };

    const r = await mp('/checkout/preferences', { method: 'POST', body: JSON.stringify(preferencia) });
    return res.status(200).json({ url: r.init_point, id: r.id, pedido });
  } catch (e) {
    console.error('crear-pago', e.message, e.detalle || '');
    return res.status(500).json({ error: 'No pudimos iniciar el pago. Probá de nuevo en un rato.' });
  }
};
