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
  const state = readState();
  const tick = [];
  for (const [id, client] of Object.entries(state.clients || {})) {
    for (const reminder of dueReminders(client)) {
      try {
        await sendPush(client.subscription, reminder);
        client.notifiedPeriods = [...new Set([...(client.notifiedPeriods || []), reminder.key])];
        tick.push({ id, key: reminder.key, ok: true });
      } catch (error) {
        tick.push({ id, key: reminder.key, ok: false, error: String(error.message || error) });
        if (error.statusCode === 404 || error.statusCode === 410) delete state.clients[id];
      }
    }
  }
  writeState(state);
  res.status(200).json({ ok: true, tick, at: new Date().toISOString() });
};
