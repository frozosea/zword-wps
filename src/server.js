'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { runCzt, resolveCztJar, MAX_SPEC_BYTES } = require('./typecheck');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number.parseInt(process.env.PORT || '38454', 10);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const MAX_REQUEST_BYTES = MAX_SPEC_BYTES * 2 + 16 * 1024;
const STATIC_FILES = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/manifest.xml', ['manifest.xml', 'application/xml; charset=utf-8']],
  ['/ribbon.xml', ['ribbon.xml', 'application/xml; charset=utf-8']],
  ['/favicon.ico', ['src/icon-32.png', 'image/png']],
  ['/icon-32.png', ['src/icon-32.png', 'image/png']],
  ['/src/addin.js', ['src/addin.js', 'text/javascript; charset=utf-8']],
  ['/taskpane.html', ['src/taskpane.html', 'text/html; charset=utf-8']],
  ['/app.js', ['src/app.js', 'text/javascript; charset=utf-8']],
  ['/i18n.js', ['src/i18n.js', 'text/javascript; charset=utf-8']],
  ['/field-symbols.js', ['src/field-symbols.js', 'text/javascript; charset=utf-8']],
  ['/zspec.js', ['src/zspec.js', 'text/javascript; charset=utf-8']],
  ['/wps-document.js', ['src/wps-document.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['src/style.css', 'text/css; charset=utf-8']]
]);

function headers(type) {
  return {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
  };
}

function send(res, status, type, body) {
  res.writeHead(status, headers(type));
  res.end(body);
}

function sendJson(res, status, body) {
  send(res, status, 'application/json; charset=utf-8', JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_REQUEST_BYTES) {
        tooLarge = true;
        return;
      }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        reject(Object.assign(new Error('Request is too large.'), { status: 413 }));
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON request.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function handle(req, res) {
  const url = new URL(req.url, ORIGIN);
  if (req.method === 'GET' && url.pathname === '/api/health') {
    let cztReady = false;
    try {
      resolveCztJar();
      cztReady = true;
    } catch {}
    return sendJson(res, 200, { ready: cztReady, cztReady });
  }

  if (req.method === 'GET' && STATIC_FILES.has(url.pathname)) {
    const [file, type] = STATIC_FILES.get(url.pathname);
    try {
      return send(res, 200, type, await fs.promises.readFile(path.join(ROOT, file)));
    } catch {
      return sendJson(res, 404, { error: 'Resource not found.' });
    }
  }

  if (req.method !== 'POST' || url.pathname !== '/api/typecheck') {
    return sendJson(res, 404, { error: 'Not found.' });
  }
  if (req.headers.origin !== ORIGIN) return sendJson(res, 403, { error: 'Unexpected request origin.' });
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return sendJson(res, 415, { error: 'Content-Type must be application/json.' });
  }

  try {
    const payload = await readJson(req);
    if (!payload || typeof payload.latex !== 'string' || !payload.latex.trim()) {
      return sendJson(res, 400, { error: 'Добавьте Z-схему или структуру в документ.' });
    }
    const result = await runCzt(payload.latex);
    return sendJson(res, 200, result);
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    return sendJson(res, status, { error: error.message || 'Ошибка локальной проверки CZT.' });
  }
}

async function start() {
  if (!Number.isInteger(PORT) || PORT < 1024 || PORT > 65535) throw new Error('PORT must be between 1024 and 65535.');
  const handler = (req, res) => {
    Promise.resolve(handle(req, res)).catch((error) => {
      if (!res.headersSent) sendJson(res, 500, { error: 'Ошибка локального сервера.' });
      else res.destroy(error);
    });
  };
  const server = http.createServer(handler);
  server.listen(PORT, '127.0.0.1', () => console.log(`ZWord WPS local server: ${ORIGIN}`));
  process.on('SIGINT', () => server.close(() => process.exit(0)));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`ZWord server failed to start: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { handle, start };
