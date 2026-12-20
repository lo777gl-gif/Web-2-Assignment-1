const http = require('node:http');
const { route } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function handleError(res, error) {
  if (!(error instanceof HttpError)) {
    console.error(error);
    error = new HttpError(500, 'Internal server error');
  }
  if (res.headersSent) {
    res.end();
    return;
  }
  sendError(res, error);
}

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - start}ms`);
  });
  
  try {
    await route(req, res);
  } catch (error) {
    handleError(res, error);
  }
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});