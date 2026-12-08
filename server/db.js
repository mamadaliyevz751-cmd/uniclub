'use strict';
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const url = process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL oʻrnatilmagan. .env.example faylini koʻring.'); process.exit(1); }
const local = /localhost|127\.0\.0\.1|\/var\/run|host=\//.test(url);
const pool = new Pool({
  connectionString: url,
  ssl: process.env.PGSSL === 'false' || local ? false : { rejectUnauthorized: false },
  max: Number(process.env.PG_POOL_MAX || 5),
  idleTimeoutMillis: 30000
});
pool.on('error', e => console.error('PG pool xatosi:', e.message));

async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock(424242)'); // amallarni ketma-ket bajarish (yoʻqolgan yangilanishlarsiz)
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) { try { await c.query('ROLLBACK'); } catch (_) {} throw e; }
  finally { c.release(); }
}
async function migrate() { await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')); }
module.exports = { pool, tx, migrate };
