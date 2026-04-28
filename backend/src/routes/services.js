import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const services = await query('SELECT id, title, description, price, at_home, max_animals FROM service_offers ORDER BY title ASC');
  res.json(services.rows.map((item) => ({ ...item, atHome: item.at_home, maxAnimals: item.max_animals })));
});

router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  }

  const { title, description, price, atHome, maxAnimals } = req.body;
  if (!title || !description || !price) {
    return res.status(400).json({ error: 'Champs manquants.' });
  }

  const result = await query(
    'INSERT INTO service_offers(professional_id, title, description, price, at_home, max_animals) VALUES($1, $2, $3, $4, $5, $6) RETURNING id, professional_id, title, description, price, at_home, max_animals',
    [req.user.userId, title, description, price, atHome || false, maxAnimals || 1]
  );

  res.status(201).json({ ...result.rows[0], atHome: result.rows[0].at_home, maxAnimals: result.rows[0].max_animals });
});

export default router;
