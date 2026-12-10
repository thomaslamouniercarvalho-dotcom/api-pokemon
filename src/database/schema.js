import 'dotenv/config';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';

const host = process.env.DB_HOST || 'localhost';
const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(host.toLowerCase());
const connection = await mysql.createConnection({
  host,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: isLoopback,
});

try {
  const sql = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8');
  for (const statement of sql.split(';').map((part) => part.trim()).filter(Boolean)) {
    await connection.query(statement);
  }
  console.log('Schema pokemon_api criado/verificado.');
} finally {
  await connection.end();
}
