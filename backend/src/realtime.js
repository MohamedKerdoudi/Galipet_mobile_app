import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import logger from './logger.js';
import { query } from './db.js';

let wss;
const clients = new Map(); // userId -> ws

export function setupRealtimeServer(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    // Authenticate via token in query param
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    let userId;
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret-key');
        userId = payload.userId;
      } catch {
        ws.close();
        return;
      }
    }
    if (!userId) {
      ws.close();
      return;
    }

    // Register connection
    clients.set(userId, ws);
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });
    ws.on('close', () => { clients.delete(userId); });

    ws.on('message', async (message) => {
      try {
        const payload = JSON.parse(message.toString());
        // Expecting { type: 'send_message', toUserId, content, bookingId, attachmentUrl }
         if (payload.type === 'send_message' && payload.toUserId && payload.content) {
           const senderId = Number(userId);
           const toUserId = Number(payload.toUserId);
           const content = payload.content;
           const attachmentUrl = payload.attachmentUrl || null;

           // Persist message
           const res = await query(
             `INSERT INTO messages(sender_id, receiver_id, content, attachment_url, created_at)
              VALUES($1, $2, $3, $4, NOW()) RETURNING *`,
             [senderId, toUserId, content, attachmentUrl]
           );
           const newMessage = res.rows[0];

           // Fetch human names for sender/receiver
           const names = await query(`SELECT (SELECT name FROM users WHERE id = $1) AS sender_name,
                                            (SELECT name FROM users WHERE id = $2) AS receiver_name`, [senderId, toUserId]);
           const payloadToSend = {
             event: 'new_message',
             data: {
               id: Number(newMessage.id),
               sender_id: Number(newMessage.sender_id),
               receiver_id: Number(newMessage.receiver_id),
               content: newMessage.content,
               attachment_url: newMessage.attachment_url,
               created_at: newMessage.created_at,
               read: newMessage.read,
               sender_name: names.rows[0].sender_name,
               receiver_name: names.rows[0].receiver_name,
             },
           };

           // Forward to receiver if connected
           const recWs = clients.get(toUserId);
           if (recWs && recWs.readyState === 1) {
             recWs.send(JSON.stringify(payloadToSend));
           }
           // Also acknowledge to sender
           ws.send(JSON.stringify(payloadToSend));

           // Create notification for receiver (best-effort)
           try {
             const notifTitle = 'Nouveau message';
             const notifDesc = `Vous avez reçu un nouveau message de ${names.rows[0].sender_name}`;
             await query(
               'INSERT INTO notifications(user_id, title, description, type) VALUES($1, $2, $3, $4)',
               [toUserId, notifTitle, notifDesc, 'message']
             );
           } catch (notifErr) {
             console.error('WebSocket notification failed:', notifErr);
           }
         }
      } catch (err) {
        logger.error('Realtime message handling error', err);
      }
    });
  });

  // Keep alive
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping(() => {});
    });
  }, 30000);
}
