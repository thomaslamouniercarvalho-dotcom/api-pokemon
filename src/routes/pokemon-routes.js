import * as pokemonController from '../controllers/pokemon-controller.js';

export const pokemonRoutes = [
  { method: 'GET', path: '/api/pokemon', handler: pokemonController.list },
  { method: 'GET', path: '/api/pokemon/:id', handler: pokemonController.show },
  { method: 'POST', path: '/api/pokemon', handler: pokemonController.create, auth: true, role: 'admin' },
  { method: 'PUT', path: '/api/pokemon/:id', handler: pokemonController.update, auth: true, role: 'admin' },
  { method: 'DELETE', path: '/api/pokemon/:id', handler: pokemonController.remove, auth: true, role: 'admin' },
];
