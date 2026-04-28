import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/slots', authenticate, async (req, res) => {
  const userId = req.user.userId;
  const result = await query(
    'SELECT * FROM calendar_slots WHERE professional_id = $1 ORDER BY day_of_week, start_time',
    [userId]
  );
  res.json(result.rows);
});

router.post('/slots', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  }
  const { dayOfWeek, startTime, endTime } = req.body;
  if (dayOfWeek === undefined || !startTime || !endTime) {
    return res.status(400).json({ error: 'Champs manquants.' });
  }
  const result = await query(
    `INSERT INTO calendar_slots(professional_id, day_of_week, start_time, end_time)
     VALUES($1, $2, $3, $4) RETURNING *`,
    [req.user.userId, dayOfWeek, startTime, endTime]
  );
  res.status(201).json(result.rows[0]);
});

router.delete('/slots/:id', authenticate, async (req, res) => {
  const slotId = parseInt(req.params.id, 10);
  await query('DELETE FROM calendar_slots WHERE id = $1 AND professional_id = $2', [slotId, req.user.userId]);
  res.json({ success: true });
});

router.get('/unavailability', authenticate, async (req, res) => {
  const result = await query(
    'SELECT * FROM calendar_unavailability WHERE professional_id = $1 ORDER BY start_time',
    [req.user.userId]
  );
  res.json(result.rows);
});

router.post('/unavailability', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  }
  const { startTime, endTime, reason } = req.body;
  if (!startTime || !endTime) {
    return res.status(400).json({ error: 'Dates requises.' });
  }
  const result = await query(
    `INSERT INTO calendar_unavailability(professional_id, start_time, end_time, reason)
     VALUES($1, $2, $3, $4) RETURNING *`,
    [req.user.userId, startTime, endTime, reason || null]
  );
  res.status(201).json(result.rows[0]);
});

router.delete('/unavailability/:id', authenticate, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await query('DELETE FROM calendar_unavailability WHERE id = $1 AND professional_id = $2', [id, req.user.userId]);
  res.json({ success: true });
});

router.get('/available-times', async (req, res) => {
  const { professionalId, date } = req.query;
  if (!professionalId || !date) {
    return res.status(400).json({ error: 'Paramètres manquants.' });
  }

  const targetDate = new Date(date);
  const dayOfWeek = targetDate.getDay();

  const slots = await query(
    `SELECT start_time, end_time FROM calendar_slots 
     WHERE professional_id = $1 AND day_of_week = $2 AND is_available = true`,
    [professionalId, dayOfWeek]
  );

  const unavailability = await query(
    `SELECT start_time, end_time FROM calendar_unavailability 
     WHERE professional_id = $1 AND start_time <= $2 AND end_time >= $2`,
    [professionalId, targetDate]
  );

  const booked = await query(
    `SELECT date FROM bookings 
     WHERE provider_id = $1 AND DATE(date) = $2 AND status NOT IN ('Annulé', 'Refusé')`,
    [professionalId, date]
  );

  const availableTimes = [];
  for (const slot of slots.rows) {
    const [startHour, startMin] = slot.start_time.split(':').map(Number);
    const [endHour, endMin] = slot.end_time.split(':').map(Number);
    for (let h = startHour; h < endHour; h++) {
      const timeStr = `${h.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`;
      const isBooked = booked.rows.some(b => {
        const bDate = new Date(b.date);
        return bDate.getHours() === h && bDate.getMinutes() === startMin;
      });
      if (!isBooked) {
        const isUnavailable = unavailability.rows.some(u => {
          const uStart = new Date(u.start_time);
          const uEnd = new Date(u.end_time);
          const checkTime = new Date(targetDate);
          checkTime.setHours(h, startMin, 0, 0);
          return checkTime >= uStart && checkTime < uEnd;
        });
        if (!isUnavailable) {
          availableTimes.push(timeStr);
        }
      }
    }
  }

  res.json(availableTimes);
});

export default router;