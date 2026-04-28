import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { query } from '../src/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  try {
    // Ensure DB connection
    await query('SELECT 1');
    // Check column exists
    const resCol = await query("SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'user_id'");
    const hasColumn = resCol.rowCount > 0;
    console.log('Column bookings.user_id exists:', hasColumn);
    // Basic count of non-null user_id
    const resCount = await query('SELECT COUNT(*) AS cnt FROM bookings WHERE user_id IS NOT NULL');
    console.log('Bookings with non-null user_id:', resCount.rows[0].cnt);
    // Quick join sample
    const resJoin = await query('SELECT b.id FROM bookings b LEFT JOIN users u ON u.id = b.user_id LIMIT 1');
    console.log('Sample bookings join row count:', resJoin.rowCount);
    process.exit(0);
  } catch (err) {
    console.error('Verification failed:', err);
    process.exit(1);
  }
}

main();
