class HttpError extends Error {
  constructor(status, message, { details, headers } = {}) {
    super(message);
    this.status = status;
    this.details = details;
    this.headers = headers;
  }
}

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', ...headers,});
  res.end(JSON.stringify(body));
}

function sendError(res, error) {
  const body = { error: { status: error.status, message: error.message } };
  if (error.details) {
    body.error.details = error.details;
  }
  sendJson(res, error.status, body, error.headers);
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body must be a JSON object');
  }
  return body;
}

module.exports = { HttpError, sendJson, sendError, parseBody };
