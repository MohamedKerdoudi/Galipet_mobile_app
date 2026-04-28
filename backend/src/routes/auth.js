import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const router = express.Router();
const jwtSecret = process.env.JWT_SECRET || 'secret-key';

router.post('/signup', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Tous les champs sont requis.' });
  }

  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount) return res.status(409).json({ error: 'Email déjà utilisé.' });

  const hash = await bcrypt.hash(password, 10);
  const result = await query('INSERT INTO users(name, email, password_hash, role) VALUES($1, $2, $3, $4) RETURNING id, name, email, role', [name, email, hash, role]);
  return res.status(201).json({ user: result.rows[0] });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await query('SELECT id, name, email, password_hash, role FROM users WHERE email = $1', [email]);
  if (!result.rowCount) return res.status(401).json({ error: 'Identifiants invalides.' });

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Identifiants invalides.' });

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

export default router;
