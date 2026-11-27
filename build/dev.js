'use strict';

/**
 * Minimal static server for local development.
 * Serves the project root, rebuilds when anything in /data changes.
 * Run with: npm run dev
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const { ROOT } = require('./lib/util');
const { build } = require('./build');

const PORT = Number(process.env.PORT) || 4321;
const HOST = '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function send(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://' + HOST).pathname);
  } catch (error) {
    return send(res, 400, 'Bad request');
  }

  let filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) return send(res, 403, 'Forbidden');

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    const notFound = path.join(ROOT, '404.html');
    const body = fs.existsSync(notFound) ? fs.readFileSync(notFound) : Buffer.from('Not found');
    return send(res, 404, body, 'text/html; charset=utf-8');
  }

  const ext = path.extname(filePath).toLowerCase();
  const stream = fs.createReadStream(filePath);
  res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  stream.pipe(res);
});

let timer = null;
fs.watch(path.join(ROOT, 'data'), { recursive: false }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      build();
      console.log('  rebuilt after data change');
    } catch (error) {
      console.error('  build failed:', error.message);
    }
  }, 150);
});

server.listen(PORT, HOST, () => {
  const address = server.address();
  console.log('\n  ZEE-R Innovations — local server');
  console.log('  http://' + HOST + ':' + address.port + '/');
  console.log('  Watching /data for changes. Press Ctrl+C to stop.\n');
});
