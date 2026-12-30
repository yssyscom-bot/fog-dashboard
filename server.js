import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { loadConfig, validateConfig } from './src/config.js';
import { FogApiError, FogClient } from './src/fog-client.js';
import { RESOURCES, asArray } from './src/resources.js';

const PUBLIC_DIR = fileURLToPath(new URL('./public/', import.meta.url));
const MAX_BODY_BYTES = 1_000_000;
const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/app.js', { file: 'app.js', type: 'text/javascript; charset=utf-8' }],
  ['/styles.css', { file: 'styles.css', type: 'text/css; charset=utf-8' }],
]);

function sendJson(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

function sendText(res, status, text, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    ...headers,
  });
  res.end(text);
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function safeEqual(actual, expected) {
  const left = Buffer.from(String(actual));
  const right = Buffer.from(String(expected));
  return left.length === right.length && timingSafeEqual(left, right);
}

function isAuthorized(req, dashboard) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;

  let decoded;
  try {
    decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  } catch {
    return false;
  }

  const separator = decoded.indexOf(':');
  if (separator < 0) return false;
  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);
  return safeEqual(username, dashboard.username) && safeEqual(password, dashboard.password);
}

function readJsonBody(req) {
  return new Promise((resolvePromise, rejectPromise) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        rejectPromise(httpError(413, 'Request body is too large.'));
        return;
      }
      if (!chunks.length) {
        resolvePromise({});
        return;
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
          rejectPromise(httpError(400, 'JSON body must be an object.'));
          return;
        }
        resolvePromise(parsed);
      } catch {
        rejectPromise(httpError(400, 'Request body contains invalid JSON.'));
      }
    });
    req.on('error', rejectPromise);
  });
}

async function handleResource(req, res, pathname, fog) {
  const match = pathname.match(/^\/api\/resources\/([a-z-]+)(?:\/(\d+)(?:\/(task|cancel))?)?$/);
  if (!match) return false;

  const [, resourceName, id, action] = match;
  const resource = RESOURCES[resourceName];
  if (!resource) throw httpError(404, `Unknown resource: ${resourceName}`);

  if (action === 'task') {
    if (req.method !== 'POST') throw httpError(405, 'Method not allowed.');
    if (!resource.tasking) throw httpError(403, 'This resource does not support tasks.');
    const body = await readJsonBody(req);
    const taskTypeID = Number(body.taskTypeID);
    if (!Number.isInteger(taskTypeID) || taskTypeID < 1) {
      throw httpError(400, 'taskTypeID must be a positive integer.');
    }
    const result = await fog.createTask(resource, id, taskTypeID);
    sendJson(res, 200, { ok: true, result });
    return true;
  }

  if (action === 'cancel') {
    if (req.method !== 'DELETE') throw httpError(405, 'Method not allowed.');
    if (!resource.cancelable) throw httpError(403, 'This resource cannot be cancelled.');
    await fog.cancel(resource, id);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (!id) {
    if (req.method === 'GET') {
      sendJson(res, 200, await fog.list(resource));
      return true;
    }
    if (req.method === 'POST') {
      if (!resource.writable) throw httpError(403, 'This resource is read-only.');
      const body = await readJsonBody(req);
      sendJson(res, 200, await fog.create(resource, body));
      return true;
    }
    throw httpError(405, 'Method not allowed.');
  }

  if (req.method === 'GET') {
    sendJson(res, 200, await fog.get(resource, id));
    return true;
  }
  if (req.method === 'PUT') {
    if (!resource.writable) throw httpError(403, 'This resource is read-only.');
    const body = await readJsonBody(req);
    sendJson(res, 200, await fog.update(resource, id, body));
    return true;
  }
  if (req.method === 'DELETE') {
    if (!resource.writable) throw httpError(403, 'This resource is read-only.');
    await fog.remove(resource, id);
    sendJson(res, 200, { ok: true });
    return true;
  }

  throw httpError(405, 'Method not allowed.');
}

async function handleApi(req, res, pathname, config, fog) {
  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true });
    return;
  }
  if (pathname === '/api/config' && req.method === 'GET') {
    sendJson(res, 200, { fogUrl: config.fog.baseUrl });
    return;
  }
  if (pathname === '/api/system/info' && req.method === 'GET') {
    sendJson(res, 200, await fog.systemInfo());
    return;
  }
  if (pathname === '/api/overview' && req.method === 'GET') {
    const [system, hosts, images, tasks, multicastSessions] = await Promise.all([
      fog.systemInfo(),
      fog.list(RESOURCES.hosts),
      fog.list(RESOURCES.images),
      fog.list(RESOURCES.tasks),
      fog.list(RESOURCES['multicast-sessions']),
    ]);
    sendJson(res, 200, {
      system,
      hosts: asArray(hosts),
      images: asArray(images),
      tasks: asArray(tasks),
      multicastSessions: asArray(multicastSessions),
    });
    return;
  }

  if (await handleResource(req, res, pathname, fog)) return;
  throw httpError(404, 'API route not found.');
}

async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    throw httpError(405, 'Method not allowed.');
  }
  const asset = STATIC_FILES.get(pathname);
  if (!asset) throw httpError(404, 'Page not found.');

  const content = await readFile(join(PUBLIC_DIR, asset.file));
  res.writeHead(200, {
    'Content-Type': asset.type,
    'Content-Length': content.length,
  });
  res.end(req.method === 'HEAD' ? undefined : content);
}

export function createRequestHandler({ config, fog }) {
  return async (req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');

    try {
      if (!isAuthorized(req, config.dashboard)) {
        const headers = { 'WWW-Authenticate': 'Basic realm="FOG Dashboard", charset="UTF-8"' };
        if ((req.url || '').startsWith('/api/')) {
          sendJson(res, 401, { error: 'Authentication required.' }, headers);
        } else {
          sendText(res, 401, 'Authentication required.', headers);
        }
        return;
      }

      const pathname = new URL(req.url || '/', 'http://localhost').pathname;
      if (pathname.startsWith('/api/')) {
        await handleApi(req, res, pathname, config, fog);
      } else {
        await serveStatic(req, res, pathname);
      }
    } catch (error) {
      const status = error instanceof FogApiError ? 502 : error.status || 500;
      const message = error instanceof FogApiError || error.status ? error.message : 'Internal server error.';
      if (res.headersSent) {
        res.end();
        return;
      }
      sendJson(res, status, { error: message });
    }
  };
}

export function createApp(options) {
  return createServer(createRequestHandler(options));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  try {
    const config = loadConfig();
    validateConfig(config);
    const fog = new FogClient(config.fog);
    const server = createApp({ config, fog });
    server.listen(config.port, config.host, () => {
      console.log(`FOG Dashboard listening on http://${config.host}:${config.port}`);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
