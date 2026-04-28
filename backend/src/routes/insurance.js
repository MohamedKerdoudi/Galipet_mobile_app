import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/claims', authenticate, async (req, res) => {
  const result = await query(
    'SELECT * FROM insurance_claims WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [req.user.userId]
  );
  res.json(result.rows);
});

router.post('/claims', authenticate, async (req, res) => {
  const { bookingId, claimType, description, amount, documents } = req.body;
  if (!claimType || !description) {
    return res.status(400).json({ error: 'Type et description requis.' });
  }

  const result = await query(
    `INSERT INTO insurance_claims(user_id, booking_id, claim_type, description, amount, documents)
     VALUES($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [req.user.userId, bookingId || null, claimType, description, amount || null, JSON.stringify(documents || [])]
  );
  res.status(201).json(result.rows[0]);
});

router.get('/claims/:id', authenticate, async (req, res) => {
  const claimId = parseInt(req.params.id, 10);
  const result = await query(
    'SELECT * FROM insurance_claims WHERE id = $1 AND user_id = $2',
    [claimId, req.user.userId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Sinistre introuvable.' });
  res.json(result.rows[0]);
});

router.patch('/claims/:id', authenticate, async (req, res) => {
  const claimId = parseInt(req.params.id, 10);
  const { status } = req.body;
  
  const result = await query(
    'UPDATE insurance_claims SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
    [status, claimId, req.user.userId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Sinistre introuvable.' });
  res.json(result.rows[0]);
});

export default router;