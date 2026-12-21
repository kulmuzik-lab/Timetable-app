const http = require('http');
const fs = require('fs');
const path = require('path');
const webpush = require('web-push');
const { dueReminders, sendPush } = require('./lib/reminder-engine');

const PORT = process.env.PORT || 8787;
const ROOT = __dirname;
const STATE_FILE = path.join(ROOT, '.reminder-state.json');

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BFx5SVi9pEZ3JtUt5L8gX2IhlVpUxZxI1KUr8U-As_PU5xs_loxQscyju5oFjNaUnDdBPghNrmrjb1zzxXf4mJI';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '3wyvldJ5aLYwlhBFSe9GYbUUgp3Vy-ApacIOu2x-X68';

webpush.setVapidDetails(
  'mailto:joel.timetable.reminders@example.com',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json'
};

function readState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch (error) {
    return { clients: {} };
  }
}

function writeState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8') || '{}';
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function runTick() {
  const state = readState();
  const results = [];
  for (const [id, client] of Object.entries(state.clients || {})) {
    const due = dueReminders(client);
    for (const reminder of due) {
      try {
        await sendPush(client.subscription, {
          title: reminder.title,
          body: reminder.body,
          tag: reminder.key
        });
        client.notifiedPeriods = [...new Set([...(client.notifiedPeriods || []), reminder.key])];
        results.push({ id, key: reminder.key, ok: true });
      } catch (error) {
        results.push({
          id,
          key: reminder.key,
          ok: false,
          error: String(error.message || error),
          statusCode: error.statusCode || null,
          body: error.body || null
        });
        if (error.statusCode === 404 || error.statusCode === 410) {
          delete state.clients[id];
        }
      }
    }
  }
  writeState(state);
  return results;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (url.pathname === '/api/vapid-public-key' && req.method === 'GET') {
      sendJson(res, 200, { publicKey: VAPID_PUBLIC_KEY });
      return;
    }

    if (url.pathname === '/api/sync' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body.subscription || !body.subscription.endpoint) {
        sendJson(res, 400, { error: 'subscription required' });
        return;
      }
      const state = readState();
      const id = body.subscription.endpoint;
      const previous = state.clients[id] || {};
      state.clients[id] = {
        subscription: body.subscription,
        timetable: body.timetable || previous.timetable || {},
        notificationsEnabled: body.notificationsEnabled !== false,
        notifiedPeriods: body.notifiedPeriods || previous.notifiedPeriods || [],
        timeZone: body.timeZone || previous.timeZone || 'Asia/Kolkata',
        updatedAt: Date.now()
      };
      writeState(state);
      const tick = await runTick();
      sendJson(res, 200, { ok: true, tick });
      return;
    }

    if (url.pathname === '/api/tick' && (req.method === 'GET' || req.method === 'POST')) {
      const tick = await runTick();
      sendJson(res, 200, { ok: true, tick, at: new Date().toISOString() });
      return;
    }

    let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
    filePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
    const abs = path.join(ROOT, filePath);
    if (!abs.startsWith(ROOT) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(abs);
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (filePath === '/sw.js' || filePath === '/index.html' || filePath === '/app-enhanced.js') {
      headers['Cache-Control'] = 'no-cache';
    }
    res.writeHead(200, headers);
    fs.createReadStream(abs).pipe(res);
  } catch (error) {
    sendJson(res, 500, { error: String(error.message || error) });
  }
});

server.listen(PORT, () => {
  console.log(`Timetable reminder server on ${PORT}`);
});

setInterval(() => {
  runTick().then(results => {
    if (results.length) console.log('tick', results);
  }).catch(err => console.error('tick failed', err));
}, 15000);
