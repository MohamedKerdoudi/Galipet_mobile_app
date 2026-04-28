import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import Stripe from 'stripe';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

router.get('/plans', async (req, res) => {
  const result = await query('SELECT * FROM subscription_plans ORDER BY price ASC');
  res.json(result.rows);
});

router.get('/', authenticate, async (req, res) => {
  const result = await query(
    `SELECT s.id, s.plan, s.status, s.starts_at, s.ends_at, sp.price, sp.features
     FROM subscriptions s
     LEFT JOIN subscription_plans sp ON sp.name = s.plan
     WHERE s.user_id = $1
     ORDER BY s.starts_at DESC
     LIMIT 10`,
    [req.user.userId]
  );
  res.json(result.rows);
});

router.post('/create-subscription', authenticate, async (req, res) => {
  const { planName } = req.body;
  if (!planName) return res.status(400).json({ error: 'Nom du plan requis.' });

  const plan = await query('SELECT * FROM subscription_plans WHERE name = $1', [planName]);
  if (!plan.rowCount) return res.status(404).json({ error: 'Plan introuvable.' });
  
  const selectedPlan = plan.rows[0];
  if (selectedPlan.price === 0) {
    const result = await query(
      `INSERT INTO subscriptions(user_id, plan, status, starts_at, ends_at)
       VALUES($1, $2, 'active', NOW(), NULL)
       RETURNING *`,
      [req.user.userId, planName]
    );
    return res.status(201).json(result.rows[0]);
  }

  try {
    const customer = await stripe.customers.create({
      email: req.user.email,
      metadata: { userId: req.user.userId.toString() },
    });

    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: selectedPlan.stripe_price_id || `price_${planName.toLowerCase()}` }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    const endsAt = new Date(subscription.current_period_end * 1000);
    const result = await query(
      `INSERT INTO subscriptions(user_id, plan, status, stripe_subscription_id, starts_at, ends_at)
       VALUES($1, $2, $3, $4, NOW(), $5)
       RETURNING *`,
      [req.user.userId, planName, 'active', subscription.id, endsAt]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Subscription error:', err);
    res.status(500).json({ error: 'Erreur de création d\'abonnement.' });
  }
});

router.post('/cancel', authenticate, async (req, res) => {
  const subscription = await query(
    'SELECT * FROM subscriptions WHERE user_id = $1 AND status = $2 ORDER BY starts_at DESC LIMIT 1',
    [req.user.userId, 'active']
  );
  if (!subscription.rowCount) return res.status(404).json({ error: 'Aucun abonnement actif.' });

  const sub = subscription.rows[0];
  if (sub.stripe_subscription_id) {
    try {
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (err) {
      console.error('Cancel error:', err);
    }
  }

  await query('UPDATE subscriptions SET status = $1 WHERE id = $2', ['cancelled', sub.id]);
  res.json({ success: true, message: 'Abonnement annulé.' });
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder');
  } catch (err) {
    console.error('Webhook error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object;
    await query(
      `UPDATE subscriptions SET status = $1, ends_at = $2 WHERE stripe_subscription_id = $3`,
      [subscription.status, new Date(subscription.current_period_end * 1000), subscription.id]
    );
  } else if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object;
    await query(
      `UPDATE subscriptions SET status = 'cancelled' WHERE stripe_subscription_id = $1`,
      [subscription.id]
    );
  }

  res.json({ received: true });
});

router.post('/', authenticate, async (req, res) => {
  const { plan, stripeCustomerId } = req.body;
  if (!plan) return res.status(400).json({ error: 'Plan requis.' });

  const startsAt = new Date();
  const endsAt = new Date();
  endsAt.setMonth(endsAt.getMonth() + 1);

  const result = await query(
    `INSERT INTO subscriptions(user_id, plan, status, starts_at, ends_at)
     VALUES($1, $2, 'active', $3, $4)
     RETURNING id, plan, status, starts_at, ends_at`,
    [req.user.userId, plan, startsAt, endsAt]
  );
  res.status(201).json(result.rows[0]);
});

export default router;