import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

function parseDateValue(value) {
  if (value == null) return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value !== 'string') return value;
  const v = value.trim();
  // ISO format: 2026-02-21T10:00:00
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(v)) {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  // dd/mm/yyyyT HH:mm:ss
  const ddm = v.match(/^(\d{2})\/(\d{2})\/(\d{4})T(\d{2}):(\d{2}):(\d{2})$/);
  if (ddm) {
    const day = parseInt(ddm[1], 10);
    const month = parseInt(ddm[2], 10) - 1;
    const year = parseInt(ddm[3], 10);
    const hh = parseInt(ddm[4], 10);
    const mm = parseInt(ddm[5], 10);
    const ss = parseInt(ddm[6], 10);
    const dt = new Date(year, month, day, hh, mm, ss);
    return dt.toISOString();
  }
  // Fallback: try Date parsing
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

router.get('/', authenticate, async (req, res) => {
  const availabilities = await query('SELECT id, start_time, end_time FROM availabilities WHERE professional_id = $1 ORDER BY start_time ASC', [req.user.userId]);
  res.json(availabilities.rows);
});

router.post('/', authenticate, async (req, res) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ error: 'Accès réservé aux professionnels.' });
  }

  const { startTime, endTime } = req.body;
  const _start = parseDateValue(startTime);
  const _end = parseDateValue(endTime);
  if (!_start || !_end) {
    return res.status(400).json({ error: 'Champs manquants.' });
  }

  const result = await query(
    'INSERT INTO availabilities(professional_id, start_time, end_time) VALUES($1, $2, $3) RETURNING id, start_time, end_time',
    [req.user.userId, _start, _end]
  );

  res.status(201).json(result.rows[0]);
});

router.delete('/:id', authenticate, async (req, res) => {
  const availabilityId = parseInt(req.params.id, 10);
  await query('DELETE FROM availabilities WHERE id = $1 AND professional_id = $2', [availabilityId, req.user.userId]);
  res.json({ success: true });
});

export default router;
