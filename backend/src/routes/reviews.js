import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const userId = req.user.userId;
  const type = req.query.type;
  
  if (req.user.role === 'professional' && type !== 'received' || req.user.role === 'owner' && type === 'received') {
    const result = await query(
      `SELECT r.*, u.name AS from_user_name 
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       WHERE r.professional_id = $1
       ORDER BY r.created_at DESC
       LIMIT 50`,
      [userId]
    );
    return res.json(result.rows);
  }
  
  const result = await query(
    `SELECT r.*, u.name AS professional_name 
     FROM reviews r
     LEFT JOIN users u ON u.id = r.professional_id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC
     LIMIT 50`,
    [userId]
  );
  res.json(result.rows);
});

router.post('/', authenticate, async (req, res) => {
  const { professionalId, rating, comment } = req.body;
  if (!professionalId || !rating) {
    return res.status(400).json({ error: 'Notes et evaluation requis.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Evaluation entre 1 et 5.' });
  }

  const result = await query(
    `INSERT INTO reviews(user_id, professional_id, rating, comment)
     VALUES($1, $2, $3, $4)
     RETURNING *`,
    [req.user.userId, professionalId, rating, comment || null]
  );
  res.status(201).json(result.rows[0]);
});

router.get('/professional/:id', async (req, res) => {
  const professionalId = parseInt(req.params.id, 10);
  const result = await query(
    `SELECT r.*, u.name AS user_name 
     FROM reviews r
     LEFT JOIN users u ON u.id = r.user_id
     WHERE r.professional_id = $1 AND r.rating IS NOT NULL
     ORDER BY r.created_at DESC
     LIMIT 20`,
    [professionalId]
  );
  res.json(result.rows);
});

router.get('/google/:professionalId', async (req, res) => {
  const googlePlaceId = req.query.place_id;
  if (!googlePlaceId) {
    return res.status(400).json({ error: 'Place ID requis.' });
  }
  res.json({ reviews: [], message: 'API Google Places non configuree.' });
});

export default router;