import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

// PostgreSQL Connection Pool
const poolConfig: pg.PoolConfig = {
  connectionString: process.env.DATABASE_URL || undefined,
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD !== undefined ? process.env.PGPASSWORD : 'postgres',
  database: process.env.PGDATABASE || 'nostrarant',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 4000,
};

export const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]:', err.message);
});

/**
 * Execute parameterized query with automatic error handling
 */
export async function query<T extends pg.QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<pg.QueryResult<T>> {
  const start = Date.now();
  try {
    const res = await pool.query<T>(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development' && duration > 200) {
      console.log(`[PG Query Slow] ${duration}ms: ${text.slice(0, 80)}`);
    }
    return res;
  } catch (err: any) {
    console.error(`[PG Query Failed]: ${err.message} | Query: ${text}`);
    throw err;
  }
}

/**
 * Check connection status
 */
export async function checkDbConnection(): Promise<{ connected: boolean; message: string; database?: string }> {
  try {
    const res = await pool.query('SELECT NOW() as server_time, current_database() as db_name');
    return {
      connected: true,
      message: 'PostgreSQL connection healthy',
      database: res.rows[0]?.db_name,
    };
  } catch (err: any) {
    return {
      connected: false,
      message: `Database connection failed: ${err.message}`,
    };
  }
}

/**
 * Initialize Database Schema from schema.sql
 */
export async function initializeDatabase(): Promise<void> {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const ddl = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(ddl);
      console.log('✅ PostgreSQL Schema initialized successfully.');
    }
  } catch (err: any) {
    console.error('⚠️ Could not initialize database schema automatically:', err.message);
  }
}

/**
 * Safe database data reset (clears user records, preserves schema tables)
 */
export async function safeResetDatabase(): Promise<{ success: boolean; message: string }> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Truncate tables in reverse dependency order
    await client.query('TRUNCATE TABLE forecast_records CASCADE');
    await client.query('TRUNCATE TABLE purchase_order_items CASCADE');
    await client.query('TRUNCATE TABLE purchase_orders CASCADE');
    await client.query('TRUNCATE TABLE sales_records CASCADE');
    await client.query('TRUNCATE TABLE recipes CASCADE');
    await client.query('TRUNCATE TABLE menu_items CASCADE');
    await client.query('TRUNCATE TABLE inventory_movements CASCADE');
    await client.query('TRUNCATE TABLE ingredients CASCADE');
    await client.query('TRUNCATE TABLE suppliers CASCADE');
    await client.query('TRUNCATE TABLE restaurants CASCADE');
    await client.query('COMMIT');
    return { success: true, message: 'All operational data reset successfully. Database is now clean.' };
  } catch (err: any) {
    await client.query('ROLLBACK');
    throw new Error(`Failed to reset database: ${err.message}`);
  } finally {
    client.release();
  }
}
