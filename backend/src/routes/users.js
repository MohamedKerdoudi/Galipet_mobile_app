import express from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const router = express.Router();
const jwtSecret = process.env.JWT_SECRET || 'secret-key';

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Token manquant.' });
  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide.' });
  }
};

router.get('/profile', authenticate, async (req, res) => {
  const result = await query('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.userId]);
  if (!result.rowCount) return res.status(404).json({ error: 'Utilisateur introuvable.' });
  res.json(result.rows[0]);
});

router.get('/dashboard', authenticate, async (req, res) => {
  const upcoming = await query('SELECT COUNT(*) FROM bookings WHERE user_id = $1 AND date >= NOW()', [req.user.userId]);
  const completed = await query('SELECT COUNT(*) FROM bookings WHERE user_id = $1 AND date < NOW()', [req.user.userId]);
  const messages = 3;
  const revenue = req.user.role === 'professional' ? 420 : 0;

  res.json({ upcoming: Number(upcoming.rows[0].count), completed: Number(completed.rows[0].count), messages, revenue });
});

router.get('/notifications', authenticate, async (req, res) => {
  const notifications = [
    { id: '1', title: 'Rappel de rendez-vous', description: 'Votre rdv avec Dr. Smith est demain à 14h.', time: '23h' },
    { id: '2', title: 'Nouveau message', description: 'Alex vous a envoyé une nouvelle demande.', time: '1j' },
    { id: '3', title: 'Service confirmé', description: 'Votre séance de toilettage est confirmée.', time: '2j' },
  ]; 
  res.json(notifications);
});

router.get('/reviews', authenticate, async (req, res) => {
  const reviews = [
    { id: '1', author: 'Marine', rating: 5, comment: 'Excellent service et très professionnel.' },
    { id: '2', author: 'Louis', rating: 4, comment: 'Bonne expérience, je recommande.' },
  ];
  res.json(reviews);
});

export default router;
