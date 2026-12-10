// GET /api/verificar-pago?id=PAYMENT_ID
// Le pregunta a Mercado Pago por el pago real. La página solo muestra el ticket
// de "pago aprobado" si Mercado Pago confirma acá que está aprobado,
// así nadie puede fingir un pago escribiendo la dirección a mano.
const { mp } = require('../lib/mp');

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '').replace(/\D/g, '');
  if (!id) return res.status(400).json({ error: 'Falta el id del pago' });
  try {
    const p = await mp('/v1/payments/' + id);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      id: String(p.id),
      estado: p.status,                       // approved, pending, in_process, rejected...
      monto: p.transaction_amount,
      moneda: p.currency_id,
      pedido: p.external_reference || '',
      fecha: p.date_approved || p.date_created,
      medio: p.payment_method_id || '',       // ej: visa, master, account_money
      tipo: p.payment_type_id || '',          // ej: credit_card, debit_card, account_money
      ultimos4: (p.card && p.card.last_four_digits) || '',
      cuotas: p.installments || 1,
      comprador: [p.payer && p.payer.first_name, p.payer && p.payer.last_name].filter(Boolean).join(' '),
    });
  } catch (e) {
    console.error('verificar-pago', id, e.message, e.detalle || '');
    return res.status(e.status === 404 ? 404 : 500).json({ error: 'No pudimos verificar el pago' });
  }
};
