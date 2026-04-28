// Simple migrations check: run migrations and list applied ones
import { runMigrations } from '../src/setupDatabase.js';
import { query } from '../src/db.js';

(async () => {
  try {
    await runMigrations();
    const res = await query('SELECT filename, applied_at FROM migrations ORDER BY applied_at');
    console.log('Applied migrations:');
    if (res.rows.length === 0) {
      console.log('  (no migrations applied)');
    } else {
      for (const r of res.rows) {
        console.log(`  - ${r.filename} at ${r.applied_at}`);
      }
    }
    process.exit(0);
  } catch (err) {
    console.error('Migration check failed:', err);
    process.exit(1);
  }
})();
