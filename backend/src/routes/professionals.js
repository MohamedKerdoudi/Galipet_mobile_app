import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET available professionals for a given date/time
// Query params:
// - date: required, format YYYY-MM-DD
// - time: optional, format HH:MM (24h)
// - duration: optional, minutes (default 30) - used if time is not provided
router.get('/available', authenticate, async (req, res) => {
  const date = req.query.date;
  const time = req.query.time;
  const duration = parseInt(req.query.duration) || 30;

  if (!date) {
    return res.status(400).json({ error: 'date parameter is required' });
  }

  try {
    if (time) {
      // Build timestamp from date and time
      const ts = new Date(`${date}T${time}`);
      if (isNaN(ts.getTime())) return res.status(400).json({ error: 'Invalid date/time' });
      const result = await query(
        `SELECT DISTINCT u.id, u.name, u.email, u.phone
         FROM availabilities a
         JOIN users u ON u.id = a.professional_id
         WHERE u.role = 'professional' AND a.start_time <= $1 AND a.end_time >= $1
         ORDER BY u.name ASC`,
        [ts.toISOString()]
      );
      return res.json(result.rows);
    } else {
      const dayStart = new Date(`${date}T00:00:00`);
      const dayEnd = new Date(`${date}T23:59:59`);
      if (isNaN(dayStart.getTime()) || isNaN(dayEnd.getTime())) {
        return res.status(400).json({ error: 'Invalid date' });
      }
      const result = await query(
        `SELECT DISTINCT u.id, u.name, u.email, u.phone
         FROM availabilities a
         JOIN users u ON u.id = a.professional_id
         WHERE u.role = 'professional' AND a.start_time <= $2 AND a.end_time >= $1
         ORDER BY u.name ASC`,
        [dayStart.toISOString(), dayEnd.toISOString()]
      );
      return res.json(result.rows);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch available professionals' });
  }
});

// GET random professionals
router.get('/random', authenticate, async (req, res) => {
  const count = Math.min(parseInt(req.query.count) || 5, 50);
  try {
    const result = await query(
      'SELECT id, name, email, phone FROM users WHERE role = $1 ORDER BY RANDOM() LIMIT $2',
      ['professional', count]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Random professionals fetch failed:', err);
    res.status(500).json({ error: 'Failed to fetch random professionals' });
  }
});

export default router;
