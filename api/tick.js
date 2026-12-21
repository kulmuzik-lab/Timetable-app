const webpush = require('web-push');
const { dueReminders, sendPush } = require('../lib/reminder-engine');
const { readState, writeState } = require('../lib/reminder-store');

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BFx5SVi9pEZ3JtUt5L8gX2IhlVpUxZxI1KUr8U-As_PU5xs_loxQscyju5oFjNaUnDdBPghNrmrjb1zzxXf4mJI';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '3wyvldJ5aLYwlhBFSe9GYbUUgp3Vy-ApacIOu2x-X68';

webpush.setVapidDetails('mailto:joel.timetable.reminders@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

module.exports = async (req, res) => {
  try {
  const state = await readState();
  const tick = [];
  for (const [id, client] of Object.entries(state.clients || {})) {
    for (const reminder of dueReminders(client)) {
      try {
        await sendPush(client.subscription, {
          title: reminder.title,
          body: reminder.body,
          tag: reminder.tag || reminder.key
        });
        client.notifiedPeriods = [...new Set([...(client.notifiedPeriods || []), reminder.key])];
        tick.push({ id, key: reminder.key, ok: true });
      } catch (error) {
        tick.push({ id, key: reminder.key, ok: false, error: String(error.message || error) });
        if (error.statusCode === 404 || error.statusCode === 410) delete state.clients[id];
      }
    }
  }
  await writeState(state);
  res.status(200).json({ ok: true, tick, at: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error.message || error) });
  }
};
