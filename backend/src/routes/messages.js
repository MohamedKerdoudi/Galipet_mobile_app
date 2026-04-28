import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../logger.js';

const router = express.Router();

async function getMessageColumns() {
  const result = await query(
    `SELECT column_name FROM information_schema.columns 
     WHERE table_name = 'messages' AND table_schema = 'public' ORDER BY ordinal_position`
  );
  const cols = {};
  for (const row of result.rows) {
    const n = row.column_name.toLowerCase();
    if (!cols.content && (n === 'content' || n === 'body' || n === 'msg')) cols.content = row.column_name;
    if (!cols.attachment && n.includes('attach')) cols.attachment = row.column_name;
    if (!cols.read && (n === 'read' || n === 'is_read' || n === 'viewed')) cols.read = row.column_name;
  }
  return {
    content: cols.content || 'content',
    attachment: cols.attachment || 'attachment_url',
    read: cols.read || 'read'
  };
}

// ==================== GET UNREAD COUNT ====================
router.get('/unread/count', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const result = await query(
      'SELECT COUNT(*) as unread_count FROM messages WHERE receiver_id = $1 AND read = false',
      [userId]
    );
    res.json({ unread_count: parseInt(result.rows[0].unread_count) });
  } catch (error) {
    logger.error('Error getting unread count:', error);
    res.status(500).json({ error: 'Failed to get unread count' });
  }
});

// ==================== GET CONTACTS FOR MESSAGING ====================
router.get('/contacts', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const userRole = req.user.role; // 'owner' or 'professional'
    const targetRole = userRole === 'owner' ? 'professional' : 'owner';
    const result = await query(
      `SELECT u.id AS contact_id, u.name AS contact_name, u.role AS contact_role,
              (SELECT MAX(created_at) FROM messages 
               WHERE (sender_id = $1 AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = $1)
              ) AS last_at
       FROM users u
       WHERE u.role = $2 AND u.id != $1
       ORDER BY last_at DESC NULLS LAST, u.name ASC`,
      [userId, targetRole]
    );
    const contacts = result.rows.map((r) => ({
      id: r.contact_id,
      name: r.contact_name,
      role: r.contact_role,
      lastActive: r.last_at
    }));
    res.json(contacts);
  } catch (err) {
    logger.error('Error fetching message contacts:', err);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// ==================== GET CONVERSATION WITH SPECIFIC USER ====================
router.get('/conversation/:userId', authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id || req.user.userId;
    const otherUserId = req.params.userId;

    const rows = await query(
      `SELECT m.id, m.sender_id, m.receiver_id, m.content, m.attachment_url, 
              m.created_at, m.read,
              s.name AS sender_name, s.email AS sender_email, s.role AS sender_role,
              r.name AS receiver_name, r.email AS receiver_email, r.role AS receiver_role
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.receiver_id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2) 
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at DESC
       LIMIT 100`,
      [currentUserId, otherUserId]
    );
    res.json(rows.rows);
  } catch (error) {
    logger.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// ==================== SEND MESSAGE ====================
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { receiverId, content, attachmentUrl, bookingId } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ error: 'receiverId et content sont requis.' });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({ error: 'Le message ne peut pas être vide.' });
    }

    // Vérifier que le receiver existe
    const receiverCheck = await query('SELECT id FROM users WHERE id = $1', [receiverId]);
    if (receiverCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Destinataire non trouvé' });
    }

const cols = await getMessageColumns();

     // Insérer le message avec noms de colonnes dynamiques
     const result = await query(
       `INSERT INTO messages(sender_id, receiver_id, ${cols.content}, ${cols.attachment}, created_at)
        VALUES($1, $2, $3, $4, NOW())
        RETURNING id, sender_id, receiver_id, ${cols.content} as content, ${cols.attachment} as attachment_url, created_at, ${cols.read} as read`,
       [userId, receiverId, content.trim(), attachmentUrl || null]
     );

     const message = result.rows[0];

     // Récupérer les noms et rôles
     const names = await query(
       `SELECT 
         (SELECT name FROM users WHERE id = $1) AS sender_name,
         (SELECT name FROM users WHERE id = $2) AS receiver_name,
         (SELECT role FROM users WHERE id = $1) AS sender_role,
         (SELECT role FROM users WHERE id = $2) AS receiver_role`,
       [userId, receiverId]
     );

     // Créer une notification pour le destinataire (receiver)
     try {
       const notificationTitle = 'Nouveau message';
       const notificationDescription = `Vous avez reçu un nouveau message de ${names.rows[0].sender_name}`;
       await query(
         'INSERT INTO notifications(user_id, title, description, type) VALUES($1, $2, $3, $4)',
         [receiverId, notificationTitle, notificationDescription, 'message']
       );
     } catch (err) {
       console.error('Notification write failed:', err);
     }

     res.status(201).json({
       ...message,
       sender_name: names.rows[0].sender_name,
       receiver_name: names.rows[0].receiver_name,
       sender_role: names.rows[0].sender_role,
       receiver_role: names.rows[0].receiver_role
     });
  } catch (error) {
    logger.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// ==================== MARK MESSAGE AS READ ====================
router.patch('/:messageId/read', authenticate, async (req, res) => {
  try {
    const messageId = req.params.messageId;
    const userId = req.user.id || req.user.userId;

    // Vérifier que l'utilisateur est le destinataire
    const msgCheck = await query(
      'SELECT * FROM messages WHERE id = $1 AND receiver_id = $2',
      [messageId, userId]
    );

    if (msgCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

const cols = await getMessageColumns();
     const result = await query(
       `UPDATE messages SET ${cols.read} = true WHERE id = $1 RETURNING *`,
       [messageId]
     );

    res.json({ message: 'Message marqué comme lu', data: result.rows[0] });
  } catch (error) {
    logger.error('Error marking message as read:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// ==================== GET CONVERSATION WITH SPECIFIC USER ====================
router.get('/conversation/:userId', authenticate, async (req, res) => {
  try {
    const currentUserId = req.user.id || req.user.userId;
    const otherUserId = req.params.userId;

    const cols = await getMessageColumns();
    const rows = await query(
      `SELECT m.id, m.sender_id, m.receiver_id, m.${cols.content} as content, ${cols.attachment} as attachment_url, 
              m.created_at, m.${cols.read} as read,
              s.name AS sender_name, s.email AS sender_email, s.role AS sender_role,
              r.name AS receiver_name, r.email AS receiver_email, r.role AS receiver_role
       FROM messages m
       LEFT JOIN users s ON s.id = m.sender_id
       LEFT JOIN users r ON r.id = m.receiver_id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2) 
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at DESC
       LIMIT 100`,
      [currentUserId, otherUserId]
    );
    res.json(rows.rows);
  } catch (error) {
    logger.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

// ==================== GET ALL MESSAGES WITH CONVERSATIONS ====================
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
const cols = await getMessageColumns();
     const rows = await query(
       `SELECT m.id, m.sender_id, m.receiver_id, m.${cols.content} as content, ${cols.attachment} as attachment_url, 
               m.created_at, m.${cols.read} as read,
               s.name AS sender_name, s.email AS sender_email, s.role AS sender_role,
               r.name AS receiver_name, r.email AS receiver_email, r.role AS receiver_role
        FROM messages m
        LEFT JOIN users s ON s.id = m.sender_id
        LEFT JOIN users r ON r.id = m.receiver_id
        WHERE m.sender_id = $1 OR m.receiver_id = $1
        ORDER BY m.created_at DESC
        LIMIT 200`,
       [userId]
     );
    res.json(rows.rows);
  } catch (error) {
    logger.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// ==================== SHARE APPOINTMENT INFO ====================
router.post('/share-appointment', authenticate, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { receiverId, bookingId, bookingDetails } = req.body;

    if (!receiverId || !bookingDetails) {
      return res.status(400).json({ error: 'Paramètres manquants' });
    }

    // Créer un message spécial avec les infos du rendez-vous
    const message = `📅 **Informations de Rendez-vous**\n` +
      `Titre: ${bookingDetails.title}\n` +
      `Date: ${bookingDetails.date}\n` +
      `Lieu: ${bookingDetails.location}\n` +
      `Notes: ${bookingDetails.notes || 'Aucune'}`;

const cols = await getMessageColumns();
     const result = await query(
       `INSERT INTO messages(sender_id, receiver_id, ${cols.content}, ${cols.attachment}, created_at)
        VALUES($1, $2, $3, $4, NOW())
        RETURNING id, sender_id, receiver_id, ${cols.content} as content, ${cols.attachment} as attachment_url, created_at, ${cols.read} as read`,
       [userId, receiverId, content.trim(), attachmentUrl || null]
     );

    res.status(201).json({ message: 'Informations partagées', data: result.rows[0] });
  } catch (error) {
    logger.error('Error sharing appointment:', error);
    res.status(500).json({ error: 'Failed to share appointment' });
  }
});

export default router;
