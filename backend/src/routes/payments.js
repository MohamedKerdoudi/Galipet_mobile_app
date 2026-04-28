import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

router.post('/create-payment-intent', authenticate, async (req, res) => {
  try {
    const { amount, currency = 'eur' } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Montant invalide.' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { userId: req.user.userId.toString() },
    });

    const result = await query(
      `INSERT INTO payments(user_id, amount, type, status, stripe_payment_id, commission)
       VALUES($1, $2, 'booking', 'pending', $3, $4)
       RETURNING id`,
      [req.user.userId, amount, paymentIntent.id, (amount * 0.1).toFixed(2)]
    );

    res.json({ clientSecret: paymentIntent.client_secret, paymentId: result.rows[0].id });
  } catch (err) {
    console.error('Payment intent error:', err);
    res.status(500).json({ error: 'Erreur de paiement.' });
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder');
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    await query(
      `UPDATE payments SET status = 'completed' WHERE stripe_payment_id = $1`,
      [paymentIntent.id]
    );
  } else if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    await query(
      `UPDATE payments SET status = 'failed' WHERE stripe_payment_id = $1`,
      [paymentIntent.id]
    );
  }

  res.json({ received: true });
});

router.get('/', authenticate, async (req, res) => {
  const result = await query(
    'SELECT id, amount, type, status, commission, created_at FROM payments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [req.user.userId]
  );
  res.json(result.rows);
});

router.post('/checkout', authenticate, async (req, res) => {
  const { amount, type } = req.body;
  if (!amount || !type) return res.status(400).json({ error: 'Montant et type requis.' });

  const commission = Number((Number(amount) * 0.1).toFixed(2));
  const result = await query(
    `INSERT INTO payments(user_id, amount, type, status, commission) 
     VALUES($1, $2, $3, $4, $5) 
     RETURNING id, amount, type, status, commission, created_at`,
    [req.user.userId, amount, type, 'completed', commission]
  );

  res.status(201).json(result.rows[0]);
});

router.post('/refund', authenticate, async (req, res) => {
  const { paymentId, amount } = req.body;
  if (!paymentId) return res.status(400).json({ error: 'ID de paiement requis.' });

  const payment = await query('SELECT stripe_payment_id FROM payments WHERE id = $1 AND user_id = $2', [paymentId, req.user.userId]);
  if (!payment.rowCount) return res.status(404).json({ error: 'Paiement introuvable.' });

  try {
    const refund = await stripe.refunds.create({
      payment_intent: payment.rows[0].stripe_payment_id,
      amount: amount ? Math.round(amount * 100) : undefined,
    });

    await query('UPDATE payments SET status = $1 WHERE id = $2', ['refunded', paymentId]);
    res.json({ refundId: refund.id, status: refund.status });
  } catch (err) {
    console.error('Refund error:', err);
    res.status(500).json({ error: 'Erreur de remboursement.' });
  }
});

export default router;