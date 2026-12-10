import 'dotenv/config';
import pool from '../config/db.js';

try {
  const [rows] = await pool.query(`SELECT COUNT(*) AS total, COUNT(DISTINCT id) AS uniqueIds,
    MIN(id) AS firstId, MAX(id) AS lastId,
    SUM(primary_type_id IS NULL) AS missingPrimaryTypes
    FROM pokemon`);
  const result = rows[0];
  console.log(JSON.stringify(result, null, 2));
  if (Number(result.total) !== 1025
    || Number(result.uniqueIds) !== 1025
    || Number(result.firstId) !== 1
    || Number(result.lastId) !== 1025
    || Number(result.missingPrimaryTypes) !== 0) {
    process.exitCode = 1;
    console.error('Falha: o banco não contém os 1.025 registros esperados.');
  } else {
    console.log('Verificação aprovada: 1.025 Pokémon distintos registrados.');
  }
} finally {
  await pool.end();
}
