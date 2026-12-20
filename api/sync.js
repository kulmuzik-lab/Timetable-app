const fs = require('fs');
const webpush = require('web-push');
const { dueReminders, sendPush } = require('../lib/reminder-engine');

const STATE_FILE = '/tmp/timetable-reminder-state.json';
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BFx5SVi9pEZ3JtUt5L8gX2IhlVpUxZxI1KUr8U-As_PU5xs_loxQscyju5oFjNaUnDdBPghNrmrjb1zzxXf4mJI';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '3wyvldJ5aLYwlhBFSe9GYbUUgp3Vy-ApacIOu2x-X68';

webpush.setVapidDetails('mailto:joel.timetable.reminders@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch (e) { return { clients: {} }; }
}
function writeState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state));
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST required' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (!body.subscription || !body.subscription.endpoint) {
    return res.status(400).json({ error: 'subscription required' });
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

  const tick = [];
  const client = state.clients[id];
  for (const reminder of dueReminders(client)) {
    try {
      await sendPush(client.subscription, reminder);
      client.notifiedPeriods = [...new Set([...(client.notifiedPeriods || []), reminder.key])];
      tick.push({ key: reminder.key, ok: true });
    } catch (error) {
      tick.push({ key: reminder.key, ok: false, error: String(error.message || error) });
    }
  }

  writeState(state);
  res.status(200).json({ ok: true, tick });
};
