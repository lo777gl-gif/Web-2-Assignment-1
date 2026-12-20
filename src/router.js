const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  { method: 'GET', path: '/', handler: handlers.info },
  { method: 'GET', path: '/api/songs', handler: handlers.list },
  { method: 'POST', path: '/api/songs', handler: handlers.create },
  { method: 'GET', path: '/api/songs/:id', handler: handlers.getOne },
  { method: 'PUT', path: '/api/songs/:id', handler: handlers.replace },
  { method: 'PATCH', path: '/api/songs/:id', handler: handlers.update },
  { method: 'DELETE', path: '/api/songs/:id', handler: handlers.remove },
];

// Returns the :params object if the path matches the pattern, otherwise null
function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');

  const candidates = [];
  for(const r of routes) {
    const params = matchPath(r.path, url.pathname);
    if (params !== null) {
      candidates.push({routes: r, params});
    }
  }
  
  if (candidates.length == 0) {
    throw new HttpError(404, 'Route not found');
  }

  let match = null;
  for (const c of candidates) {
    if (c.routes.method === req.method) {
      match = c;
      break;
    }
  }

  if (!match) {
    throw new HttpError(405, 'Method not allowed');
  }

  await match.routes.handler(req, res, {params: match.params, query: url.searchParams });
}

module.exports = { route };
