const POKEMON_TYPES = new Set([
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground',
  'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
]);

export function validatePokemon(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Body must be a JSON object';
  if (!Number.isInteger(data.id) || data.id < 1 || data.id > 1025) return 'Id must be an integer from 1 to 1025';
  if (typeof data.name !== 'string' || data.name.trim().length < 1 || data.name.trim().length > 60) return 'Name must contain 1 to 60 characters';
  if (!Array.isArray(data.types) || data.types.length < 1 || data.types.length > 2) return 'Types must contain one or two values';
  if (data.types.some((type) => typeof type !== 'string' || !POKEMON_TYPES.has(type))) return 'Types must be valid Pokémon types';
  if (new Set(data.types).size !== data.types.length) return 'Types cannot contain duplicates';
  if (typeof data.hasMegaEvolution !== 'boolean') return 'hasMegaEvolution must be a boolean';
  return null;
}

export function validateRegistration(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Body must be a JSON object';
  if (typeof data.name !== 'string' || data.name.trim().length < 1 || data.name.length > 100) return 'Name must contain 1 to 100 characters';
  if (typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'Email must be valid';
  if (typeof data.password !== 'string' || data.password.length < 8) return 'Password must contain at least 8 characters';
  return null;
}

export function validateLogin(data) {
  if (!data || typeof data.email !== 'string' || typeof data.password !== 'string') return 'Email and password are required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'Email must be valid';
  return null;
}
