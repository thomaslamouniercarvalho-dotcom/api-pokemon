import pool from '../config/db.js';

function toUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export async function create({ name, email, passwordHash }) {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name.trim(), email.trim().toLowerCase(), passwordHash],
  );
  return findById(result.insertId);
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [id]);
  return rows[0] ? toUser(rows[0]) : undefined;
}

export async function findCredentialsByEmail(email) {
  const [rows] = await pool.query('SELECT id, name, email, role, password_hash FROM users WHERE email = ?', [email.trim().toLowerCase()]);
  return rows[0] ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash } : undefined;
}
