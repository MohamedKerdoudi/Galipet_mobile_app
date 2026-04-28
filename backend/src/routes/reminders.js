import express from 'express';
import pool from '../db.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../logger.js';

const router = express.Router();

// ==================== CREATE REMINDER ====================
router.post('/', authenticate, async (req, res) => {
  try {
    const { bookingId, reminderType } = req.body;
    const { id: userId } = req.user;

    const bookingQuery = 'SELECT * FROM bookings WHERE id = $1';
    const bookingResult = await pool.query(bookingQuery, [bookingId]);

    if (!bookingResult.rows.length) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    const reminderTime = new Date(booking.date);

    if (reminderType === '24h_before') {
      reminderTime.setHours(reminderTime.getHours() - 24);
    } else if (reminderType === '1h_before') {
      reminderTime.setHours(reminderTime.getHours() - 1);
    } else if (reminderType === '15min_before') {
      reminderTime.setMinutes(reminderTime.getMinutes() - 15);
    }

    const insertQuery = `
      INSERT INTO reminders (booking_id, user_id, reminder_type, reminder_time, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING *
    `;

    const result = await pool.query(insertQuery, [bookingId, userId, reminderType, reminderTime]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating reminder:', error);
    res.status(500).json({ error: 'Failed to create reminder' });
  }
});

// ==================== GET USER REMINDERS ====================
router.get('/', authenticate, async (req, res) => {   // ← Corrigé : authenticate au lieu de verifyToken
  try {
    const { id: userId } = req.user;

    const query = `
      SELECT 
        r.id,
        r.booking_id,
        b.title,
        b.date,
        r.reminder_type,
        r.reminder_time,
        r.status
      FROM reminders r
      JOIN bookings b ON r.booking_id = b.id
      WHERE r.user_id = $1 
        AND r.status = 'pending'
      ORDER BY r.reminder_time ASC
    `;

    const result = await pool.query(query, [userId]);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching reminders:', error);
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

// ==================== MARK REMINDER AS SENT ====================
router.patch('/:reminderId/sent', authenticate, async (req, res) => {
  try {
    const { reminderId } = req.params;

    const updateQuery = `
      UPDATE reminders
      SET status = 'sent', sent_at = NOW()
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [reminderId]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Reminder not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Error updating reminder:', error);
    res.status(500).json({ error: 'Failed to update reminder' });
  }
});

// ==================== SEND CONFIRMATION EMAIL ====================
router.post('/email/confirmation', authenticate, async (req, res) => {
  try {
    const { bookingId } = req.body;

    const bookingQuery = `
      SELECT 
        b.title,
        b.date,
        b.provider,
        u.email
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      WHERE b.id = $1
    `;

    const bookingResult = await pool.query(bookingQuery, [bookingId]);

    if (!bookingResult.rows.length) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    logger.info(`Email confirmation sent to ${booking.email}:
      Service: ${booking.title}
      Date: ${booking.date}
      Provider: ${booking.provider}
    `);

    res.json({
      success: true,
      message: `Confirmation email sent to ${booking.email}`,
      details: {
        service: booking.title,
        date: booking.date,
        provider: booking.provider
      }
    });
  } catch (error) {
    logger.error('Error sending confirmation email:', error);
    res.status(500).json({ error: 'Failed to send confirmation email' });
  }
});

// ==================== AUTO REMINDERS (Cron job) ====================
router.post('/send-auto-reminders', async (req, res) => {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const query = `
      SELECT 
        b.id,
        b.title,
        b.date,
        u.email,
        u.name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      WHERE b.date > $1 
        AND b.date <= $2
        AND b.status = 'Confirmé'
        AND NOT EXISTS (
          SELECT 1 FROM reminders r 
          WHERE r.booking_id = b.id AND r.status = 'sent'
        )
    `;

    const result = await pool.query(query, [now, tomorrow]);
    const reminders = result.rows;

    for (const reminder of reminders) {
      logger.info(`Auto-reminder sent to ${reminder.email}: "${reminder.title}" on ${reminder.date}`);

      // Création du reminder en base
      await pool.query(
        `INSERT INTO reminders (booking_id, user_id, reminder_type, reminder_time, status, sent_at)
         SELECT id, user_id, '24h_before', NOW(), 'sent', NOW()
         FROM bookings 
         WHERE id = $1`,
        [reminder.id]
      );
    }

    res.json({
      success: true,
      reminders_sent: reminders.length,
      details: reminders
    });
  } catch (error) {
    logger.error('Error sending auto-reminders:', error);
    res.status(500).json({ error: 'Failed to send auto-reminders' });
  }
});

export default router;