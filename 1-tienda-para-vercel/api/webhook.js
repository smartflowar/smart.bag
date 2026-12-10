// POST /api/webhook
// Mercado Pago avisa acá cada vez que cambia un pago, aunque el cliente cierre la página.
// Por seguridad no confiamos en lo que llega: volvemos a consultar el pago a Mercado Pago.
// Los pagos aprobados quedan registrados en los "Logs" de Vercel con el pedido y los datos de envío.
const { mp, leerJSON } = require('../lib/mp');

module.exports = async (req, res) => {
  try {
    const body = req.method === 'POST' ? await leerJSON(req).catch(() => ({})) : {};
    const q = req.query || {};
    const tipo = body.type || body.topic || q.type || q.topic;
    const id = String((body.data && body.data.id) || q['data.id'] || q.id || '').replace(/\D/g, '');

    if (tipo === 'payment' && id) {
      const p = await mp('/v1/payments/' + id);
      const envio = (p.metadata && p.metadata.envio) || {};
      console.log(JSON.stringify({
        evento: 'pago',
        estado: p.status,
        pedido: p.external_reference,
        pago_id: p.id,
        monto: p.transaction_amount,
        email: p.payer && p.payer.email,
        envio,
      }));
    }
  } catch (e) {
    console.error('webhook', e.message, e.detalle || '');
  }
  // Siempre respondemos 200 para que Mercado Pago no reintente sin parar.
  return res.status(200).send('ok');
};
