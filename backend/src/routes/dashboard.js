import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Réservé aux professionnels.' });
  }

  const userId = req.user.userId;
  const period = req.query.period || 'month';
  
  let dateFilter = "NOW() - INTERVAL '30 days'";
  if (period === 'week') dateFilter = "NOW() - INTERVAL '7 days'";
  if (period === 'year') dateFilter = "NOW() - INTERVAL '365 days'";

  const stats = await query(
    `SELECT 
      COALESCE(SUM(price) FILTER (WHERE status = 'Terminé'), 0)::NUMERIC(12,2) AS total_revenue,
      COUNT(*) FILTER (WHERE created_at > ${dateFilter}) AS total_bookings,
      COUNT(*) FILTER (WHERE status = 'Terminé' AND created_at > ${dateFilter}) AS completed_bookings,
      COUNT(*) FILTER (WHERE status = 'Annulé' AND created_at > ${dateFilter}) AS cancelled_bookings,
      COUNT(*) FILTER (WHERE status = 'En attente') AS pending_bookings,
      AVG(price) FILTER (WHERE status = 'Terminé')::NUMERIC(10,2) AS average_booking_value
     FROM bookings 
     WHERE provider_id = $1`,
    [userId]
  );

  const byService = await query(
    `SELECT service_id, COUNT(*) AS count, SUM(price) AS revenue
     FROM bookings 
     WHERE provider_id = $1 AND status = 'Terminé' AND created_at > ${dateFilter}
     GROUP BY service_id`,
    [userId]
  );

  const lastBookings = await query(
    `SELECT b.id, b.title, b.date, b.status, b.price, u.name AS client_name
     FROM bookings b
     LEFT JOIN users u ON u.id = b.user_id
     WHERE b.provider_id = $1
     ORDER BY b.created_at DESC
     LIMIT 10`,
    [userId]
  );

  const avgRating = await query(
    `SELECT AVG(rating)::NUMERIC(3,2) AS average
     FROM reviews 
     WHERE professional_id = $1 AND rating IS NOT NULL`,
    [userId]
  );

  res.json({
    ...stats.rows[0],
    by_service: byService.rows,
    recent_bookings: lastBookings.rows,
    average_rating: avgRating.rows[0]?.average || 0
  });
});

router.get('/revenue-chart', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Réservé aux professionnels.' });
  }

  const days = parseInt(req.query.days || 30, 10);
  const userId = req.user.userId;

  const result = await query(
    `SELECT DATE(date) AS day, SUM(price) AS revenue, COUNT(*) AS count
     FROM bookings 
     WHERE provider_id = $1 AND status = 'Terminé'
       AND date >= NOW() - INTERVAL '${days} days'
     GROUP BY DATE(date)
     ORDER BY day ASC`,
    [userId]
  );

  res.json(result.rows);
});

export default router;