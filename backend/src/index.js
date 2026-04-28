import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import pool from './db.js';
import logger from './logger.js';
import http from 'http';
import { setupRealtimeServer } from './realtime.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api', routes);

app.get('/', (req, res) => res.send({ success: true, message: 'GaliPet backend is running' }));

const server = http.createServer(app);
server.listen(port, async () => {
  logger.info(`Server is listening on http://localhost:${port}`);
  try {
    await pool.query('SELECT 1');
    logger.info('Database connected');
    const { setupDatabase } = await import('./setupDatabase.js');
    await setupDatabase();
    logger.info('Database schema ensured');
    setupRealtimeServer(server);
    logger.info('Realtime messaging initialized');
  } catch (error) {
    logger.error('Database initialization failed:', error);
  }
});
