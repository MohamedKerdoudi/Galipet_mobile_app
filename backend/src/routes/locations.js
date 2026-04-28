import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const rows = await query(
    `SELECT u.id, u.name, u.role, u.phone, u.address AS user_address,
            l.latitude, l.longitude, l.label, l.address AS location_address, l.distance
     FROM locations l
     JOIN users u ON u.id = l.user_id
     ORDER BY u.role, u.name`
  );
  res.json(rows.rows.map((item) => ({
    id: item.id,
    name: item.name,
    role: item.role,
    latitude: Number(item.latitude),
    longitude: Number(item.longitude),
    label: item.label,
    address: item.location_address || item.user_address || null,
    phone: item.phone || null,
    distance: item.distance ? Number(item.distance) : null,
  })));
});

router.post('/me', authenticate, async (req, res) => {
  const userId = req.user.userId;
  const { latitude, longitude, address, label, type } = req.body;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return res.status(400).json({ error: 'latitude et longitude sont requis (number).' });
  }

  const user = await query('SELECT id, name, role FROM users WHERE id = $1', [userId]);
  if (!user.rowCount) return res.status(404).json({ error: 'Utilisateur introuvable.' });

  await query('DELETE FROM locations WHERE user_id = $1', [userId]);
  const inserted = await query(
    `INSERT INTO locations(user_id, type, latitude, longitude, address, label, role, name, updated_at)
     VALUES($1, $2, $3, $4, $5, $6, $7, $8, NOW())
     RETURNING id, user_id, type, latitude, longitude, address, label, role, name, updated_at`,
    [userId, type || (user.rows[0].role === 'professional' ? 'professional' : 'owner'), latitude, longitude, address || null, label || null, user.rows[0].role, user.rows[0].name]
  );
  return res.status(201).json(inserted.rows[0]);
});

// Nearby professionals based on geolocation
router.get('/near', authenticate, async (req, res) => {
  const { lat, lon, radius = 50 } = req.query;
  const latN = parseFloat(lat);
  const lonN = parseFloat(lon);
  const radiusN = parseFloat(radius);
  if (isNaN(latN) || isNaN(lonN)) {
    return res.status(400).json({ error: 'lat et lon sont obligatoires' });
  }
  const result = await query(
    `SELECT u.id, u.name, u.role, u.phone, l.latitude, l.longitude, l.label,
            l.address AS location_address,
            (6371 * acos( cos(radians($1)) * cos(radians(l.latitude)) * cos(radians(l.longitude) - radians($2))
              + sin(radians($1)) * sin(radians(l.latitude)) ) ) AS distance
     FROM locations l
     JOIN users u ON u.id = l.user_id
     WHERE l.latitude IS NOT NULL AND l.longitude IS NOT NULL AND u.role = 'professional'
     HAVING distance <= $3
     ORDER BY distance ASC
     LIMIT 100`,
    [latN, lonN, radiusN]
  );
  res.json(result.rows);
});

export default router;
