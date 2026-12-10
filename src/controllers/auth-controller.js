import * as sessionModel from '../models/session-model.js';
import * as userModel from '../models/user-model.js';
import { checkPassword, hashPassword } from '../utils/password.js';
import { hashToken, createToken } from '../utils/token.js';
import { readBearerToken, readJsonBody, sendError, sendJson, sendNoContent } from '../utils/http.js';
import { validateLogin, validateRegistration } from '../validators/pokemon-validator.js';

export async function register({ request, response }) {
  const data = await readJsonBody(request);
  if (data === null) return sendError(response, 400, 'Invalid JSON body');
  const error = validateRegistration(data);
  if (error) return sendError(response, 400, error);
  const user = await userModel.create({ ...data, passwordHash: await hashPassword(data.password) });
  return sendJson(response, 201, user);
}

export async function login({ request, response }) {
  const data = await readJsonBody(request);
  if (data === null) return sendError(response, 400, 'Invalid JSON body');
  const error = validateLogin(data);
  if (error) return sendError(response, 400, error);
  const credentials = await userModel.findCredentialsByEmail(data.email);
  if (!credentials || !(await checkPassword(data.password, credentials.passwordHash))) return sendError(response, 401, 'Invalid email or password');
  const token = createToken();
  await sessionModel.create(credentials.id, hashToken(token), Number(process.env.SESSION_DAYS || 7));
  const { passwordHash, ...user } = credentials;
  return sendJson(response, 200, { token, user });
}

export async function me({ response, user }) {
  return sendJson(response, 200, user);
}

export async function logout({ request, response }) {
  const token = readBearerToken(request);
  if (token) await sessionModel.removeByTokenHash(hashToken(token));
  return sendNoContent(response);
}
