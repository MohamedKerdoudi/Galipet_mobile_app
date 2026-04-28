import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Returns available 30-minute slots for a given professional on a specific date
// Query params:
// - professionalId (optional): id of the professional, defaults to authenticated user
// - date (required): 'YYYY-MM-DD'
// - duration (optional): slot duration in minutes, defaults to 30
router.get('/', authenticate, async (req, res) => {
  const professionalId = req.query.professionalId ? Number(req.query.professionalId) : req.user.userId;
  const date = req.query.date;
  const duration = parseInt(req.query.duration) || 30;

  if (!date) return res.status(400).json({ error: 'date parameter is required (YYYY-MM-DD)' });

  try {
    const availRes = await query(
      `SELECT id, start_time, end_time
       FROM availabilities
       WHERE professional_id = $1
       AND start_time >= $2::timestamp
       AND start_time < ($2::timestamp + INTERVAL '1 day')
       ORDER BY start_time ASC`,
      [professionalId, date]
    );

    const slots = [];
    const durMs = duration * 60000;

    for (const av of availRes.rows) {
      let cur = new Date(av.start_time);
      const end = new Date(av.end_time);
      while (cur < end) {
        const next = new Date(cur.getTime() + durMs);
        if (next <= end) {
          slots.push({ availability_id: av.id, start: cur.toISOString(), end: next.toISOString() });
        }
        cur = next;
      }
    }

    res.json({ slots });
  } catch (err) {
    res.status(500).json({ error: 'Error computing slots' });
  }
});

export default router;
