import * as SQLite from 'expo-sqlite';

export type Database = SQLite.SQLiteDatabase;

let _db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('assetverify.db');
  await initializeDatabase(_db);
  return _db;
}

async function initializeDatabase(db: Database): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS databases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      filename TEXT NOT NULL,
      imported_at TEXT NOT NULL,
      total_assets INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      database_id INTEGER NOT NULL,
      asset_name TEXT NOT NULL,
      product_type TEXT,
      brand TEXT,
      product TEXT,
      product_description TEXT,
      org_serial_number TEXT,
      imei_no TEXT,
      asset_state TEXT,
      assigned_user TEXT,
      department TEXT,
      floor TEXT,
      site TEXT,
      location TEXT,
      owned_by TEXT,
      FOREIGN KEY (database_id) REFERENCES databases(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      asset_id INTEGER NOT NULL UNIQUE,
      product_type_v TEXT,
      brand_v TEXT,
      product_v TEXT,
      product_description_v TEXT,
      org_serial_number_v TEXT,
      imei_no_v TEXT,
      asset_state_v TEXT,
      assigned_user_v TEXT,
      department_v TEXT,
      floor_v TEXT,
      site_v TEXT,
      location_v TEXT,
      owned_by_v TEXT,
      product_type_updated TEXT,
      brand_updated TEXT,
      product_updated TEXT,
      product_description_updated TEXT,
      org_serial_number_updated TEXT,
      imei_no_updated TEXT,
      asset_state_updated TEXT,
      assigned_user_updated TEXT,
      department_updated TEXT,
      floor_updated TEXT,
      site_updated TEXT,
      location_updated TEXT,
      owned_by_updated TEXT,
      verified_by TEXT,
      updated_at TEXT,
      FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
    );
  `);

  await seedUsers(db);
}

async function seedUsers(db: Database): Promise<void> {
  const existingUsers = await db.getAllAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM users'
  );

  if (existingUsers[0]?.count === 0) {
    await db.runAsync(
      `INSERT OR IGNORE INTO users (username, password) VALUES
        ('admin', 'admin123'),
        ('user1', 'pass1'),
        ('user2', 'pass2'),
        ('user3', 'pass3'),
        ('user4', 'pass4')`
    );
  }
}
