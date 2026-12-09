// Production web server for the Angular build (Linux App Service / any Node host).
//
//   npm run build && node server.mjs
//
// - Serves dist/editor-app/browser under BASE_PATH (must match the baseHref in angular.json).
// - Falls back to index.html for client-side routes (/docx, /pdf, /pptx, ...).
// - Proxies BASE_PATH/api/* to the DOCX import service (DOCX_API_URL).
// - Needs no npm dependencies.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_PATH = (process.env.BASE_PATH ?? '/angular-multiformat-document-viewer').replace(/\/+$/, '');
const PORT = Number(process.env.PORT ?? process.env.WEBSITES_PORT ?? 8080);
const DOCX_API_URL = new URL(process.env.DOCX_API_URL ?? 'http://localhost:5000');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist', 'editor-app', 'browser');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
}

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function serveStatic(req, res, relPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(relPath);
  } catch {
    return send(res, 400, 'Bad request');
  }
  if (decoded.includes('\0')) return send(res, 400, 'Bad request');

  let file = path.join(ROOT, decoded);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return send(res, 403, 'Forbidden');

  let found = await isFile(file);
  if (!found) {
    // A request that looks like a file (has an extension) is a real 404;
    // anything else is a client-side route, so hand it to the SPA.
    if (path.extname(decoded)) return send(res, 404, 'Not found');
    file = path.join(ROOT, 'index.html');
    found = await isFile(file);
    if (!found) return send(res, 500, 'Build output not found. Run "npm run build" first.');
  }

  const ext = path.extname(file).toLowerCase();
  const isIndex = path.basename(file) === 'index.html';
  // Hashed bundles are immutable; index.html and the unhashed pdfviewer lib must revalidate.
  const hashed = /[-.][A-Z0-9]{8}\.(js|css|woff2?)$/i.test(file);
  res.writeHead(200, {
    ...SECURITY_HEADERS,
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : isIndex ? 'no-cache' : 'public, max-age=3600',
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}

function proxyApi(req, res, apiPath) {
  const upstream = http.request(
    {
      protocol: DOCX_API_URL.protocol,
      hostname: DOCX_API_URL.hostname,
      port: DOCX_API_URL.port,
      method: req.method,
      path: apiPath,
      headers: { ...req.headers, host: DOCX_API_URL.host },
    },
    (upRes) => {
      res.writeHead(upRes.statusCode ?? 502, { ...SECURITY_HEADERS, ...upRes.headers });
      upRes.pipe(res);
    },
  );
  upstream.on('error', () => {
    if (!res.headersSent) send(res, 502, 'Document import service is unavailable.');
    else res.destroy();
  });
  req.pipe(upstream);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const { pathname } = url;

  if (pathname === '/healthz') return send(res, 200, 'ok');

  // The load balancer sends everything for the domain here, so "/" is redirected to the app.
  if (pathname === '/') return send(res, 302, '', { Location: `${BASE_PATH}/` });
  if (pathname === BASE_PATH) return send(res, 301, '', { Location: `${BASE_PATH}/${url.search}` });
  if (!pathname.startsWith(`${BASE_PATH}/`)) return send(res, 404, 'Not found');

  const rest = pathname.slice(BASE_PATH.length); // always starts with "/"

  if (rest.startsWith('/api/')) return proxyApi(req, res, rest + url.search);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  }
  return serveStatic(req, res, rest === '/' ? 'index.html' : rest);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serving ${ROOT} at http://0.0.0.0:${PORT}${BASE_PATH}/`);
});
