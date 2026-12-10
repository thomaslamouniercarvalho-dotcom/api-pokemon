export function sendJson(response, status, data, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers,
  });
  response.end(JSON.stringify(data));
}

export function sendError(response, status, message, headers = {}) {
  return sendJson(response, status, { error: message }, headers);
}

export function sendNoContent(response) {
  response.writeHead(204);
  response.end();
}

export async function readJsonBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 1_000_000) throw Object.assign(new Error('Request body is too large'), { status: 413 });
  }
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

export function readBearerToken(request) {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
}
