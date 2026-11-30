import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(__dirname, '..', 'pulse_store.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      price_clp INTEGER NOT NULL,
      price_usd REAL NOT NULL,
      badge TEXT,
      is_popular INTEGER DEFAULT 0,
      features_json TEXT NOT NULL,
      feature_vector_json TEXT NOT NULL,
      display_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_email TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_token_masked TEXT NOT NULL,
      currency TEXT NOT NULL,
      total_amount REAL NOT NULL,
      items_json TEXT NOT NULL,
      steam_key TEXT NOT NULL,
      drm_free_token TEXT NOT NULL,
      player_segment TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const seedProducts = [
    {
      id: 'standard',
      slug: 'edicion-estandar',
      name: 'Edición Estándar',
      subtitle: 'El ciclo completo de 7 días',
      description:
        'Vive la historia completa de Pulse: 7 días para pagar la renta, decenas de ramas estúpidas, humor negro y múltiples finales sin intermediarios.',
      price_clp: 3990,
      price_usd: 4.49,
      badge: null,
      is_popular: 0,
      features: [
        'Juego base completo (Windows / macOS / Linux)',
        'Steam Key oficial activable al instante',
        'Descarga directa DRM-Free sin restricciones',
        'Múltiples finales y árbol narrativo completo'
      ],
      // [narrativeDepth, musicArtAffinity, collectorAffinity, budgetLevel]
      feature_vector: [0.65, 0.2, 0.15, 0.3],
      display_order: 1
    },
    {
      id: 'deluxe',
      slug: 'edicion-deluxe',
      name: 'Edición Deluxe',
      subtitle: 'Inmersión audiovisual completa',
      description:
        'La forma recomendada de experimentar Pulse. Incluye la banda sonora original (OST) y el artbook digital con bocetos, sprites y pixel-arts en calidad original.',
      price_clp: 5990,
      price_usd: 6.49,
      badge: 'Más Popular',
      is_popular: 1,
      features: [
        'Todo lo incluido en la Edición Estándar',
        'Banda Sonora Original (OST) en FLAC y MP3',
        'Artbook Digital con sprites y pixel-arts en calidad original',
        'Acceso anticipado a notas del director'
      ],
      feature_vector: [0.9, 0.8, 0.55, 0.65],
      display_order: 2
    },
    {
      id: 'supporter',
      slug: 'supporter-pack',
      name: 'Supporter Pack',
      subtitle: 'Para coleccionistas del desarrollo indie',
      description:
        'Apoya directamente al estudio independiente detrás de Pulse y llévate piezas exclusivas junto a tu nombre inmortalizado en el juego.',
      price_clp: 9990,
      price_usd: 10.99,
      badge: 'Edición Coleccionista',
      is_popular: 0,
      features: [
        'Todo lo incluido en la Edición Deluxe',
        'Wallpaper Pack animado (Desktop & Mobile)',
        'Tu nombre en los créditos de agradecimientos',
        'Pack de avatares y sprites Pixel-Art exclusivos'
      ],
      feature_vector: [0.9, 0.95, 0.98, 0.95],
      display_order: 3
    }
  ];

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (countRow.count === 0) {
    const insert = db.prepare(`
      INSERT INTO products (
        id, slug, name, subtitle, description,
        price_clp, price_usd, badge, is_popular,
        features_json, feature_vector_json, display_order
      ) VALUES (
        @id, @slug, @name, @subtitle, @description,
        @price_clp, @price_usd, @badge, @is_popular,
        @features_json, @feature_vector_json, @display_order
      )
    `);

    const insertMany = db.transaction((items) => {
      for (const item of items) {
        insert.run({
          ...item,
          features_json: JSON.stringify(item.features),
          feature_vector_json: JSON.stringify(item.feature_vector)
        });
      }
    });

    insertMany(seedProducts);
  } else {
    const updateProducts = db.prepare(
      'UPDATE products SET price_clp = @price_clp, price_usd = @price_usd, description = @description, features_json = @features_json WHERE id = @id'
    );
    const syncMany = db.transaction((items) => {
      for (const item of items) {
        updateProducts.run({
          id: item.id,
          price_clp: item.price_clp,
          price_usd: item.price_usd,
          description: item.description,
          features_json: JSON.stringify(item.features)
        });
      }
    });
    syncMany(seedProducts);
  }
}

export function getAllProducts() {
  const rows = db
    .prepare('SELECT * FROM products ORDER BY display_order ASC')
    .all();

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    priceClp: row.price_clp,
    priceUsd: row.price_usd,
    badge: row.badge,
    isPopular: Boolean(row.is_popular),
    features: JSON.parse(row.features_json),
    featureVector: JSON.parse(row.feature_vector_json)
  }));
}

export function getProductsByIds(ids) {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const all = getAllProducts();
  const map = new Map(all.map((p) => [p.id, p]));
  return ids.map((id) => map.get(id)).filter(Boolean);
}

export function createOrderRecord(order) {
  const stmt = db.prepare(`
    INSERT INTO orders (
      id, customer_email, payment_method, payment_token_masked,
      currency, total_amount, items_json, steam_key,
      drm_free_token, player_segment, created_at
    ) VALUES (
      @id, @customer_email, @payment_method, @payment_token_masked,
      @currency, @total_amount, @items_json, @steam_key,
      @drm_free_token, @player_segment, @created_at
    )
  `);
  stmt.run(order);
}

export function getOrderById(id) {
  return db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
}

export function logAnalyticsEvent(eventType, payload) {
  db.prepare(
    'INSERT INTO analytics_events (event_type, payload_json, created_at) VALUES (?, ?, ?)'
  ).run(eventType, JSON.stringify(payload), new Date().toISOString());
}

export default db;
