import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const userId = req.user.userId;
  if (req.user.role === 'professional') {
    const bookings = await query(
      `SELECT b.id, b.title, b.date, b.status, b.notes, b.price, b.at_home, b.animal_count,
              b.user_id, b.created_at,
              u.name AS client_name, u.email AS client_email, u.phone AS client_phone
       FROM bookings b
       LEFT JOIN users u ON u.id = b.user_id
       WHERE b.provider_id = $1
       ORDER BY b.date ASC
       LIMIT 100`,
      [userId]
    );
    return res.json(bookings.rows);
  }

  const bookings = await query(
    `SELECT b.id, b.title, b.date, b.status, b.notes, b.price, b.at_home, b.animal_count,
            b.provider_id, b.service_id, b.created_at,
            u.name AS provider_name, u.phone AS provider_phone
     FROM bookings b
     LEFT JOIN users u ON u.id = b.provider_id
     WHERE b.user_id = $1
     ORDER BY b.date ASC
     LIMIT 100`,
    [userId]
  );
  return res.json(bookings.rows);
});

router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ error: 'Seuls les propriétaires peuvent créer une réservation.' });
  }

  const { title, provider, date, status, providerId, serviceId, notes } = req.body;
  if (!title || !date) {
    return res.status(400).json({ error: 'Champs manquants.' });
  }

  let finalProviderId = providerId;
  if (!finalProviderId && provider) {
    const pro = await query("SELECT id FROM users WHERE name = $1 AND role = 'professional' LIMIT 1", [provider]);
    if (pro.rowCount) finalProviderId = pro.rows[0].id;
  }

  const result = await query(
    `INSERT INTO bookings(title, provider, date, status, user_id, provider_id, service_id, notes)
     VALUES($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [title, provider || null, date, status || 'En attente', req.user.userId, finalProviderId || null, serviceId || null, notes || null]
  );

  const booking = result.rows[0];
  
  const reminder24h = new Date(booking.date);
  reminder24h.setHours(reminder24h.getHours() - 24);
  if (reminder24h > new Date()) {
    await query(
      `INSERT INTO reminders (booking_id, user_id, reminder_type, reminder_time) VALUES($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [booking.id, req.user.userId, '24h', reminder24h]
    );
  }

  res.status(201).json(booking);
});

router.get('/:id', authenticate, async (req, res) => {
  const bookingId = parseInt(req.params.id, 10);
  const userId = req.user.userId;
  
  const result = await query(
    `SELECT b.*, 
            u.name AS client_name, u.email AS client_email, u.phone AS client_phone,
            p.name AS provider_name, p.phone AS provider_phone, p.address AS provider_address
     FROM bookings b
     LEFT JOIN users u ON u.id = b.user_id
     LEFT JOIN users p ON p.id = b.provider_id
     WHERE b.id = $1 AND (b.user_id = $2 OR b.provider_id = $2 OR $3 = true)`,
    [bookingId, userId, req.user.role === 'professional']
  );
  
  if (!result.rowCount) return res.status(404).json({ error: 'Réservation introuvable.' });
  res.json(result.rows[0]);
});

router.delete('/:id', authenticate, async (req, res) => {
  const bookingId = parseInt(req.params.id, 10);
  await query('DELETE FROM bookings WHERE id = $1 AND user_id = $2', [bookingId, req.user.userId]);
  res.json({ success: true, message: 'Réservation annulée.' });
});

router.patch('/:id/cancel', authenticate, async (req, res) => {
  const bookingId = parseInt(req.params.id, 10);
  const result = await query(
    'UPDATE bookings SET status = $1 WHERE id = $2 AND (user_id = $2 OR provider_id = $2) RETURNING *',
    ['Annulé', bookingId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Réservation introuvable.' });
  
  await query('UPDATE reminders SET status = $1 WHERE booking_id = $2', ['cancelled', bookingId]);
  res.json(result.rows[0]);
});

router.patch('/:id/accept', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  const bookingId = parseInt(req.params.id, 10);
  const result = await query(
    `UPDATE bookings SET status = $1 WHERE id = $2 AND provider_id = $3 RETURNING *`,
    ['Confirmé', bookingId, req.user.userId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Réservation introuvable.' });
  
  await query(
    `INSERT INTO notifications (user_id, title, description, type) 
     SELECT user_id, 'Réservation confirmée', $1, 'booking' FROM bookings WHERE id = $2`,
    [`Votre réservation "${result.rows[0].title}" a été confirmée.`, bookingId]
  );
  res.json(result.rows[0]);
});

router.patch('/:id/decline', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  const bookingId = parseInt(req.params.id, 10);
  const result = await query(
    `UPDATE bookings SET status = $1 WHERE id = $2 AND provider_id = $3 RETURNING *`,
    ['Refusé', bookingId, req.user.userId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Réservation introuvable.' });
  res.json(result.rows[0]);
});

router.patch('/:id/complete', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  const bookingId = parseInt(req.params.id, 10);
  const result = await query(
    `UPDATE bookings SET status = $1 WHERE id = $2 AND provider_id = $3 RETURNING *`,
    ['Terminé', bookingId, req.user.userId]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Réservation introuvable.' });
  
  const booking = result.rows[0];
  await query(
    `INSERT INTO history (booking_id, completion_time) VALUES($1, NOW()) ON CONFLICT (booking_id) DO NOTHING`,
    [bookingId]
  );
  
  await query(
    `INSERT INTO notifications (user_id, title, description, type) 
     SELECT user_id, 'Prestation terminée', $1, 'completion' FROM bookings WHERE id = $2`,
    [`Votre réservation "${booking.title}" est terminée.`, bookingId]
  );
  res.json(booking);
});

router.get('/stats/summary', authenticate, async (req, res) => {
  const userId = req.user.userId;
  let stats = { upcoming: 0, completed: 0, cancelled: 0, revenue: 0 };
  
  if (req.user.role === 'professional') {
    const result = await query(
      `SELECT 
        COUNT(*) FILTER (WHERE status NOT IN ('Terminé', 'Annulé')) AS upcoming,
        COUNT(*) FILTER (WHERE status = 'Terminé') AS completed,
        COUNT(*) FILTER (WHERE status = 'Annulé') AS cancelled,
        COALESCE(SUM(price) FILTER (WHERE status = 'Terminé'), 0) AS revenue
       FROM bookings WHERE provider_id = $1`,
      [userId]
    );
    if (result.rowCount) stats = result.rows[0];
  } else {
    const result = await query(
      `SELECT 
        COUNT(*) FILTER (WHERE status NOT IN ('Terminé', 'Annulé')) AS upcoming,
        COUNT(*) FILTER (WHERE status = 'Terminé') AS completed,
        COUNT(*) FILTER (WHERE status = 'Annulé') AS cancelled
       FROM bookings WHERE user_id = $1`,
      [userId]
    );
    if (result.rowCount) stats = result.rows[0];
  }
  res.json(stats);
});

export default router;
