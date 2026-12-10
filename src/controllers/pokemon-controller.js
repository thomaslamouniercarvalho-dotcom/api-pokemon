import * as pokemonModel from '../models/pokemon-model.js';
import { readJsonBody, sendError, sendJson, sendNoContent } from '../utils/http.js';
import { validatePokemon } from '../validators/pokemon-validator.js';

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 1025 ? id : null;
}

export async function list({ response, query }) {
  const type = query.get('type');
  const name = query.get('name');
  const mega = query.get('hasMegaEvolution');
  if (type && !/^(normal|fire|water|electric|grass|ice|fighting|poison|ground|flying|psychic|bug|rock|ghost|dragon|dark|steel|fairy)$/.test(type)) return sendError(response, 400, 'Invalid type filter');
  if (mega !== null && mega !== 'true' && mega !== 'false') return sendError(response, 400, 'hasMegaEvolution must be true or false');
  if (name !== null && name.length > 60) return sendError(response, 400, 'Name filter must contain at most 60 characters');
  const pokemon = await pokemonModel.findAll({ type, name, hasMegaEvolution: mega === null ? undefined : mega === 'true' });
  return sendJson(response, 200, pokemon);
}

export async function show({ response, params }) {
  const id = parseId(params.id);
  if (!id) return sendError(response, 400, 'Id must be an integer from 1 to 1025');
  const pokemon = await pokemonModel.findById(id);
  if (!pokemon) return sendError(response, 404, 'Pokemon not found');
  return sendJson(response, 200, pokemon);
}

export async function create({ request, response }) {
  const data = await readJsonBody(request);
  if (data === null) return sendError(response, 400, 'Invalid JSON body');
  const validationError = validatePokemon(data);
  if (validationError) return sendError(response, 400, validationError);
  const pokemon = await pokemonModel.create(data);
  if (!pokemon) return sendError(response, 400, 'Related type not found');
  response.setHeader('Location', `/api/pokemon/${pokemon.id}`);
  return sendJson(response, 201, pokemon);
}

export async function update({ request, response, params }) {
  const id = parseId(params.id);
  if (!id) return sendError(response, 400, 'Id must be an integer from 1 to 1025');
  const data = await readJsonBody(request);
  if (data === null) return sendError(response, 400, 'Invalid JSON body');
  if (data.id !== undefined && data.id !== id) return sendError(response, 400, 'Body id must match the URL id');
  const validationError = validatePokemon({ ...data, id });
  if (validationError) return sendError(response, 400, validationError);
  const updated = await pokemonModel.update(id, data);
  if (updated === null) return sendError(response, 400, 'Related type not found');
  if (!updated) return sendError(response, 404, 'Pokemon not found');
  return sendJson(response, 200, await pokemonModel.findById(id));
}

export async function remove({ response, params }) {
  const id = parseId(params.id);
  if (!id) return sendError(response, 400, 'Id must be an integer from 1 to 1025');
  if (!(await pokemonModel.remove(id))) return sendError(response, 404, 'Pokemon not found');
  return sendNoContent(response);
}
