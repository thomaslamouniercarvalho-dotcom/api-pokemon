import pool from '../config/db.js';

export async function create(userId, tokenHash, days) {
  await pool.query(
    'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? DAY))',
    [userId, tokenHash, days],
  );
}

export async function findUserByTokenHash(tokenHash) {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, u.role FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [tokenHash],
  );
  return rows[0];
}

export async function removeByTokenHash(tokenHash) {
  await pool.query('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
}
