import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import pool from '../config/db.js';

try {
  const sql = (await readFile(new URL('../../database/seed.sql', import.meta.url), 'utf8'))
    .replace(/^\s*--.*$/gm, '')
    .replace(/^\uFEFF/, '');
  const statements = sql.split(';').map((part) => part.trim()).filter(Boolean);
  for (const statement of statements) await pool.query(statement);
  const [rows] = await pool.query('SELECT COUNT(*) AS total, MIN(id) AS firstId, MAX(id) AS lastId FROM pokemon');
  console.log(`Seed concluído: ${rows[0].total} Pokémon (ids ${rows[0].firstId} a ${rows[0].lastId}).`);
} finally {
  await pool.end();
}
