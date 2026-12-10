import { authRoutes } from './auth-routes.js';
import { pokemonRoutes } from './pokemon-routes.js';
import * as sessionModel from '../models/session-model.js';
import { handleError } from '../utils/handle-error.js';
import { hashToken } from '../utils/token.js';
import { readBearerToken, sendError } from '../utils/http.js';

const routes = [...authRoutes, ...pokemonRoutes];

function matchPath(pattern, path) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let index = 0; index < patternParts.length; index += 1) {
    if (patternParts[index].startsWith(':')) params[patternParts[index].slice(1)] = decodeURIComponent(pathParts[index]);
    else if (patternParts[index] !== pathParts[index]) return null;
  }
  return params;
}

async function dispatch(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  let pathExists = false;
  let allowedMethods = new Set();
  for (const route of routes) {
    const params = matchPath(route.path, url.pathname);
    if (!params) continue;
    pathExists = true;
    allowedMethods.add(route.method);
    if (route.method !== request.method) continue;
    let user;
    if (route.auth) {
      const token = readBearerToken(request);
      if (!token) return sendError(response, 401, 'Authentication required');
      user = await sessionModel.findUserByTokenHash(hashToken(token));
      if (!user) return sendError(response, 401, 'Invalid or expired session');
      if (route.role && user.role !== route.role) return sendError(response, 403, 'Insufficient permissions');
    }
    return await route.handler({ request, response, params, query: url.searchParams, user });
  }
  if (pathExists) {
    return sendError(response, 405, 'Method not allowed', { Allow: [...allowedMethods].join(', ') });
  }
  return sendError(response, 404, 'Route not found');
}

export async function router(request, response) {
  const startedAt = Date.now();
  try {
    await dispatch(request, response);
  } catch (error) {
    handleError(response, error);
  } finally {
    console.log(`${request.method} ${request.url} ${response.statusCode} ${Date.now() - startedAt}ms`);
  }
}
