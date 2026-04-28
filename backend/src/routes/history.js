import express from 'express';
import pool from '../db.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../logger.js';

const router = express.Router();

// ==================== GET HISTORY ====================
router.get('/', authenticate, async (req, res) => {
  try {
    const { id: userId } = req.user;

    const query = `
      SELECT 
        b.id,
        b.title,
        b.provider,
        b.date,
        b.status,
        b.notes,
        COALESCE(h.report, '') as report,
        COALESCE(h.completion_time, b.date) as completion_time
      FROM bookings b
      LEFT JOIN history h ON b.id = h.booking_id
      WHERE (b.user_id = $1 OR b.provider_id = $1)
        AND b.status = 'Terminé'
      ORDER BY b.date DESC
      LIMIT 100
    `;

    const result = await pool.query(query, [userId]);
    
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// ==================== ADD / UPDATE REPORT ====================
router.post('/:bookingId/report', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { report } = req.body;
    const { id: userId } = req.user;

    // 1. Vérification que le report est bien envoyé
    if (!report || typeof report !== 'string' || report.trim() === '') {
      return res.status(400).json({ error: 'Report content is required' });
    }

    // 2. Vérifier que l'utilisateur est bien le prestataire de ce booking
    const checkQuery = 'SELECT provider_id FROM bookings WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [bookingId]);

    if (!checkResult.rows.length) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (checkResult.rows[0].provider_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized: Only the provider can add a report' });
    }

    // 3. Insertion / Mise à jour du rapport
    const insertQuery = `
      INSERT INTO history (booking_id, report, completion_time)
      VALUES ($1, $2, NOW())
      ON CONFLICT (booking_id) 
      DO UPDATE 
      SET report = $2, 
          completion_time = NOW()
      RETURNING *
    `;

    const result = await pool.query(insertQuery, [bookingId, report.trim()]);

    res.status(201).json({
      message: 'Report added successfully',
      data: result.rows[0]
    });

  } catch (error) {
    logger.error('Error adding report:', error);
    res.status(500).json({ error: 'Failed to add report' });
  }
});

// ==================== GET STATS ====================
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { id: userId } = req.user;

    const query = `
      SELECT 
        COUNT(*) as total_completed,
        COUNT(CASE WHEN date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as completed_this_month
      FROM bookings
      WHERE (user_id = $1 OR provider_id = $1)
        AND status = 'Terminé'
    `;

    const result = await pool.query(query, [userId]);

    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ==================== GET GEOLOCALIZED HISTORY ====================
router.get('/map', authenticate, async (req, res) => {
  try {
    const { id: userId } = req.user;
    const { userRole } = req.query;

    const query = `
      SELECT 
        b.id,
        b.title,
        b.provider,
        b.provider_id,
        b.date,
        b.status,
        b.notes,
        COALESCE(h.report, '') as report,
        COALESCE(h.completion_time, b.date) as completion_time,
        u.latitude,
        u.longitude,
        u.address,
        u.name as provider_name,
        owner.name as owner_name,
        owner.id as owner_id,
        EXTRACT(EPOCH FROM (COALESCE(h.completion_time, b.date) - b.date))::INT as duration_seconds
      FROM bookings b
      LEFT JOIN history h ON b.id = h.booking_id
      LEFT JOIN users u ON b.provider_id = u.id
      LEFT JOIN users owner ON b.user_id = owner.id
      WHERE (b.user_id = $1 OR b.provider_id = $1)
        AND b.status = 'Terminé'
      ORDER BY b.date DESC
      LIMIT 50
    `;

    const result = await pool.query(query, [userId]);
    
    res.json(result.rows.map(row => ({
      id: row.id,
      title: row.title,
      provider: row.provider,
      provider_id: row.provider_id,
      provider_name: row.provider_name,
      owner_name: row.owner_name,
      owner_id: row.owner_id,
      date: row.date,
      status: row.status,
      notes: row.notes,
      report: row.report,
      completion_time: row.completion_time,
      location: {
        latitude: parseFloat(row.latitude || 0),
        longitude: parseFloat(row.longitude || 0),
        address: row.address
      },
      duration: row.duration_seconds
    })));
  } catch (error) {
    logger.error('Error fetching geolocalized history:', error);
    res.status(500).json({ error: 'Failed to fetch geolocalized history' });
  }
});

// ==================== GET SINGLE BOOKING WITH FULL DETAILS ====================
router.get('/:bookingId/details', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { id: userId } = req.user;

    const query = `
      SELECT 
        b.id,
        b.title,
        b.provider,
        b.provider_id,
        b.date,
        b.status,
        b.notes,
        COALESCE(h.report, '') as report,
        COALESCE(h.completion_time, b.date) as completion_time,
        u.latitude,
        u.longitude,
        u.address,
        u.phone,
        u.email,
        u.name as provider_name,
        owner.name as owner_name,
        owner.email as owner_email,
        owner.phone as owner_phone,
        EXTRACT(EPOCH FROM (COALESCE(h.completion_time, b.date) - b.date))::INT as duration_seconds
      FROM bookings b
      LEFT JOIN history h ON b.id = h.booking_id
      LEFT JOIN users u ON b.provider_id = u.id
      LEFT JOIN users owner ON b.user_id = owner.id
      WHERE b.id = $1 AND (b.user_id = $2 OR b.provider_id = $2)
    `;

    const result = await pool.query(query, [bookingId, userId]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Booking not found or unauthorized' });
    }

    const row = result.rows[0];
    res.json({
      id: row.id,
      title: row.title,
      provider: row.provider,
      provider_id: row.provider_id,
      provider_name: row.provider_name,
      provider_contact: {
        email: row.email,
        phone: row.phone
      },
      owner_name: row.owner_name,
      owner_contact: {
        email: row.owner_email,
        phone: row.owner_phone
      },
      date: row.date,
      status: row.status,
      notes: row.notes,
      report: row.report,
      completion_time: row.completion_time,
      location: {
        latitude: parseFloat(row.latitude || 0),
        longitude: parseFloat(row.longitude || 0),
        address: row.address
      },
      duration: row.duration_seconds
    });
  } catch (error) {
    logger.error('Error fetching booking details:', error);
    res.status(500).json({ error: 'Failed to fetch booking details' });
  }
});

export default router;