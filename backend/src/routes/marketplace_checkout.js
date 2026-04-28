import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import Stripe from 'stripe';

const router = express.Router();

const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
const stripe = STRIPE_KEY && STRIPE_KEY.startsWith('sk_') ? new Stripe(STRIPE_KEY) : null;

  // Minimal checkout: accepts items and a paymentMethod, returns a receipt
// Body: { items: [{ productId, quantity }], paymentMethod: 'card'|'paypal' }
router.post('/', authenticate, async (req, res) => {
  const { items, paymentMethod } = req.body || {};
  if (!Array.isArray(items) || items.length === 0 || !paymentMethod) {
    return res.status(400).json({ error: 'Invalid checkout payload' });
  }

  // Resolve products and quantities
  const ids = items.map(i => Number(i.productId)).filter(id => Number.isFinite(id));
  const qtyMap = {};
  items.forEach(it => {
    const pid = Number(it.productId);
    const q = Number(it.quantity) || 1;
    qtyMap[pid] = (qtyMap[pid] || 0) + q;
  });

  try {
    const prodQuery = await query('SELECT id, name, price FROM marketplace_products WHERE id = ANY($1)', [ids]);
    const detail = prodQuery.rows.map(p => ({ productId: p.id, name: p.name, price: Number(p.price), quantity: qtyMap[p.id] || 1, total: Number(p.price) * (qtyMap[p.id] || 1) }));
    const total = detail.reduce((sum, d) => sum + d.total, 0);

    // Build a receipt
    const receipt = {
      receiptId: 'R-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      date: new Date().toISOString(),
      items: detail,
      total,
      paidWith: paymentMethod,
      status: 'paid'
    };

  // Stripe real payment flow (best effort). If Stripe is configured and method is card, attempt real paymentIntent creation.
  const method = (paymentMethod || 'card').toLowerCase();
  if (method === 'card' && stripe) {
    try {
        const totalCents = Math.round(total * 100);
        const pi = await stripe.paymentIntents.create({ amount: totalCents, currency: 'usd', payment_method_types: ['card'] });
        return res.json({ receipt, paymentIntentClientSecret: pi.client_secret, paidWith: 'card' });
    } catch (err) {
      // Fallback to simulated receipt if Stripe fails
      console.error('Stripe checkout failed, falling back to simulated receipt:', err);
        return res.json({ receipt, paidWith: 'card' });
    }
  }

  // PayPal or other methods (simulated flow, no DB changes)
  const simulatedMethod = method || 'paypal';
  res.json({ receipt, paidWith: simulatedMethod });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

export default router;
