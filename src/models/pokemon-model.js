import pool from '../config/db.js';

const SELECT_POKEMON = `SELECT p.id, p.name, p.has_mega_evolution,
  pt.name AS primary_type, st.name AS secondary_type
  FROM pokemon p
  JOIN types pt ON pt.id = p.primary_type_id
  LEFT JOIN types st ON st.id = p.secondary_type_id`;

function toPokemon(row) {
  return {
    id: row.id,
    name: row.name,
    types: [row.primary_type, row.secondary_type].filter(Boolean),
    hasMegaEvolution: Boolean(row.has_mega_evolution),
  };
}

export async function findAll(filters = {}) {
  let sql = `${SELECT_POKEMON} WHERE 1 = 1`;
  const values = [];
  if (filters.type) {
    sql += ' AND (pt.name = ? OR st.name = ?)';
    values.push(filters.type, filters.type);
  }
  if (filters.name) {
    sql += ' AND p.name LIKE ?';
    values.push(`%${filters.name}%`);
  }
  if (filters.hasMegaEvolution !== undefined) {
    sql += ' AND p.has_mega_evolution = ?';
    values.push(filters.hasMegaEvolution);
  }
  sql += ' ORDER BY p.id';
  const [rows] = await pool.query(sql, values);
  return rows.map(toPokemon);
}

export async function findById(id) {
  const [rows] = await pool.query(`${SELECT_POKEMON} WHERE p.id = ?`, [id]);
  return rows[0] ? toPokemon(rows[0]) : undefined;
}

async function getTypeIds(types) {
  const [rows] = await pool.query('SELECT id, name FROM types WHERE name IN (?, ?)', [types[0], types[1] ?? types[0]]);
  const byName = new Map(rows.map((row) => [row.name, row.id]));
  if (types.some((type) => !byName.has(type))) return null;
  return types.map((type) => byName.get(type));
}

export async function create({ id, name, types, hasMegaEvolution }) {
  const typeIds = await getTypeIds(types);
  if (!typeIds) return null;
  await pool.query(
    'INSERT INTO pokemon (id, name, primary_type_id, secondary_type_id, has_mega_evolution) VALUES (?, ?, ?, ?, ?)',
    [id, name.trim(), typeIds[0], typeIds[1] ?? null, hasMegaEvolution],
  );
  return findById(id);
}

export async function update(id, { name, types, hasMegaEvolution }) {
  const typeIds = await getTypeIds(types);
  if (!typeIds) return null;
  const [result] = await pool.query(
    'UPDATE pokemon SET name = ?, primary_type_id = ?, secondary_type_id = ?, has_mega_evolution = ? WHERE id = ?',
    [name.trim(), typeIds[0], typeIds[1] ?? null, hasMegaEvolution, id],
  );
  return result.affectedRows > 0;
}

export async function remove(id) {
  const [result] = await pool.query('DELETE FROM pokemon WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
