import bcrypt from 'bcrypt';
import { query } from './src/db.js';

async function insertSampleData() {
  try {
    const hash = await bcrypt.hash('password', 10);

    await query(
      "INSERT INTO users(name, email, password_hash, role) VALUES('Med', 'med@example.com', $1, 'owner') ON CONFLICT (email) DO NOTHING",
      [hash]
    );
    await query(
      "INSERT INTO users(name, email, password_hash, role) VALUES('Sophie', 'sophie@example.com', $1, 'professional') ON CONFLICT (email) DO NOTHING",
      [hash]
    );

    const medUser = await query("SELECT id FROM users WHERE email = 'med@example.com'");
    const sophieUser = await query("SELECT id FROM users WHERE email = 'sophie@example.com'");

    if (medUser.rows.length) {
      await query(
        "INSERT INTO bookings(title, provider, provider_id, date, status, user_id, service_id) VALUES('Consultation vétérinaire', 'Sophie Dubois', $1, NOW() + INTERVAL '1 day', 'Confirmé', $2, NULL) ON CONFLICT DO NOTHING",
        [sophieUser.rows[0].id, medUser.rows[0].id]
      );
    }

    await query("INSERT INTO marketplace_products(name, description, price) VALUES('Croquettes Premium', 'Croquettes pour chiens adultes', 29.99) ON CONFLICT DO NOTHING");
    await query("INSERT INTO marketplace_products(name, description, price) VALUES('Jouet pour chat', 'Jouet interactif', 15.50) ON CONFLICT DO NOTHING");
    await query("INSERT INTO marketplace_products(name, description, price) VALUES('Assurance santé animale', 'Protection complète pour votre chien ou chat', 49.90) ON CONFLICT DO NOTHING");

    await query(
      "INSERT INTO service_offers(title, description, price, at_home, max_animals) VALUES('Toilettage complet', 'Toilettage à domicile avec bain et coupe', 45.00, true, 2) ON CONFLICT DO NOTHING"
    );
    await query(
      "INSERT INTO service_offers(title, description, price, at_home, max_animals) VALUES('Séance d'éducation', 'Cours de dressage individuel', 60.00, false, 1) ON CONFLICT DO NOTHING"
    );

    if (sophieUser.rows.length) {
      await query(
        "INSERT INTO locations(user_id, type, latitude, longitude, label) VALUES($1, 'professional', 48.8566, 2.3522, 'Sophie Dubois - Paris') ON CONFLICT DO NOTHING",
        [sophieUser.rows[0].id]
      );
      await query(
        "INSERT INTO availabilities(professional_id, start_time, end_time) VALUES($1, NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day' + INTERVAL '2 hours') ON CONFLICT DO NOTHING",
        [sophieUser.rows[0].id]
      );
    }

    if (medUser.rows.length) {
      await query(
        "INSERT INTO locations(user_id, type, latitude, longitude, label) VALUES($1, 'owner', 43.6108, 3.8767, 'Med - Montpellier') ON CONFLICT DO NOTHING",
        [medUser.rows[0].id]
      );
      await query(
        "INSERT INTO subscriptions(user_id, plan, status, starts_at, ends_at) VALUES($1, 'Premium', 'active', NOW(), NOW() + INTERVAL '1 month') ON CONFLICT DO NOTHING",
        [medUser.rows[0].id]
      );
    }

    console.log('Sample data inserted');
  } catch (error) {
    console.error('Error inserting sample data:', error);
  }
}

insertSampleData();