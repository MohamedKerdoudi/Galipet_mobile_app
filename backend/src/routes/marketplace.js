import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import checkoutRouter from './marketplace_checkout.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await query('SELECT id, name, description, price FROM marketplace_products ORDER BY name ASC LIMIT 20');
  res.json(products.rows);
});

// Checkout route (payments) - minimal implementation, no DB changes
router.use('/checkout', checkoutRouter);

export default router;
