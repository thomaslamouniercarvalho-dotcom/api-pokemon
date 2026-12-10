import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../../database/seed.sql', import.meta.url), 'utf8');
const pokemonInsert = sql.split('INSERT INTO pokemon')[1];
const ids = [...pokemonInsert.matchAll(/^\((\d+),/gm)]
  .map((match) => Number(match[1]));
const expected = Array.from({ length: 1025 }, (_, index) => index + 1);
const correct = ids.length === 1025
  && new Set(ids).size === 1025
  && ids.every((id, index) => id === expected[index]);

if (!correct) {
  console.error(`Falha: seed.sql contém ${ids.length} registros Pokémon; eram esperados 1.025 IDs únicos de 1 a 1.025.`);
  process.exitCode = 1;
} else {
  console.log('Verificação aprovada: seed.sql contém 1.025 IDs únicos e sequenciais (1–1.025).');
}
