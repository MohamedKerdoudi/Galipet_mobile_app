import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { query } from './db.js';
import logger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const migrationsDir = path.join(__dirname, 'migrations');

export async function runMigrations() {
  await query(`CREATE TABLE IF NOT EXISTS migrations (
    id SERIAL PRIMARY KEY,
    filename TEXT UNIQUE NOT NULL,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );`);

  const res = await query('SELECT filename FROM migrations');
  const applied = new Set(res.rows.map((r) => r.filename));

  let files = [];
  try {
    files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
  } catch (e) {
    files = [];
  }

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    await query('BEGIN');
    try {
      await query(sql);
      await query('INSERT INTO migrations(filename) VALUES($1)', [file]);
      await query('COMMIT');
      logger.info(`Migration applied: ${file}`);
    } catch (err) {
      await query('ROLLBACK');
      throw err;
    }
  }
}

export async function setupDatabase() {
  try {
    // Run migrations first (idempotent)
    await runMigrations();
    
    // Ensure essential columns exist for existing schemas
    await query(`ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS name TEXT`);
    // Base tables (idempotent). Many feature tables reference these.
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('owner','professional')),
        phone TEXT,
        address TEXT,
        latitude NUMERIC(10, 8),
        longitude NUMERIC(11, 8),
        is_verified BOOLEAN NOT NULL DEFAULT false,
        verification_status TEXT NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS service_offers (
        id SERIAL PRIMARY KEY,
        professional_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
        at_home BOOLEAN NOT NULL DEFAULT false,
        max_animals INTEGER NOT NULL DEFAULT 1 CHECK (max_animals >= 1),
        active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        provider_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        service_id INTEGER REFERENCES service_offers(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        provider TEXT,
        date TIMESTAMP WITH TIME ZONE NOT NULL,
        status TEXT NOT NULL DEFAULT 'Confirmé',
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS marketplace_products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL DEFAULT 0,
        external_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS latitude NUMERIC(10, 8);`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS longitude NUMERIC(11, 8);`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT false;`);
    await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending';`);

    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES users(id) ON DELETE SET NULL;`);
    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS service_id INTEGER REFERENCES service_offers(id) ON DELETE SET NULL;`);
    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS notes TEXT;`);
    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS price NUMERIC(10, 2) NOT NULL DEFAULT 0;`);
    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS at_home BOOLEAN NOT NULL DEFAULT false;`);
    await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS animal_count INTEGER NOT NULL DEFAULT 1;`);


    await query(`ALTER TABLE service_offers ADD COLUMN IF NOT EXISTS professional_id INTEGER REFERENCES users(id) ON DELETE CASCADE;`);

    await query(`
      CREATE TABLE IF NOT EXISTS locations (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        type TEXT NOT NULL DEFAULT 'professional',
        latitude NUMERIC(10, 8) NOT NULL,
        longitude NUMERIC(11, 8) NOT NULL,
        address TEXT,
        label TEXT,
        role TEXT,
        name TEXT,
        distance NUMERIC(10, 2),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS availabilities (
        id SERIAL PRIMARY KEY,
        professional_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        start_time TIMESTAMP WITH TIME ZONE NOT NULL,
        end_time TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);


    await query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        receiver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        sender_name TEXT,
        content TEXT NOT NULL,
        attachment_url TEXT,
        read BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        plan TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        starts_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        ends_at TIMESTAMP WITH TIME ZONE NOT NULL
      );
    `);


    await query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        amount NUMERIC(10, 2) NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'completed',
        commission NUMERIC(10, 2) NOT NULL DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);


    await query(`
      CREATE TABLE IF NOT EXISTS history (
        id SERIAL PRIMARY KEY,
        booking_id INTEGER UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
        report TEXT,
        completion_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id SERIAL PRIMARY KEY,
        booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        reminder_type TEXT NOT NULL,
        reminder_time TIMESTAMP WITH TIME ZONE NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        sent_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(booking_id, reminder_type)
      );
    `);


    await query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT,
        time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    logger.info('Database tables created/updated successfully');
    
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error; 
  }
}
