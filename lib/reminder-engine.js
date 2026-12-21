const webpush = require('web-push');

const LEAD_MS = 5 * 60 * 1000;

function getZonedParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hourCycle: 'h23'
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map(p => [p.type, p.value]));
  const weekdayMap = { Sun: 'sunday', Mon: 'monday', Tue: 'tuesday', Wed: 'wednesday', Thu: 'thursday', Fri: 'friday', Sat: 'saturday' };
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    dayName: weekdayMap[parts.weekday],
    hour: parseInt(parts.hour, 10),
    minute: parseInt(parts.minute, 10),
    second: parseInt(parts.second, 10)
  };
}

function zonedStartMs(dateKey, start, timeZone) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const [hours, minutes] = start.split(':').map(Number);
  // Convert a wall-clock time in timeZone to UTC millis.
  const utcGuess = Date.UTC(year, month - 1, day, hours, minutes, 0);
  const parts = getZonedParts(new Date(utcGuess), timeZone);
  const asIfUtc = Date.UTC(
    parseInt(parts.dateKey.slice(0, 4), 10),
    parseInt(parts.dateKey.slice(5, 7), 10) - 1,
    parseInt(parts.dateKey.slice(8, 10), 10),
    parts.hour,
    parts.minute,
    parts.second
  );
  const offset = asIfUtc - utcGuess;
  return utcGuess - offset;
}

function formatDisplayTime(start) {
  const [hours, minutes] = start.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${ampm}`;
}

function dueReminders(client, now = new Date()) {
  if (!client || !client.notificationsEnabled || !client.subscription || !client.timetable) {
    return [];
  }
  const timeZone = client.timeZone || 'Asia/Kolkata';
  const parts = getZonedParts(now, timeZone);
  const periods = client.timetable[parts.dayName] || [];
  const notified = new Set(client.notifiedPeriods || []);
  const due = [];

  for (const period of periods) {
    if (!period || period.substituted || !period.start) continue;
    const startMs = zonedStartMs(parts.dateKey, period.start, timeZone);
    const msUntilStart = startMs - now.getTime();
    const key = `${parts.dateKey}-${parts.dayName}-${period.start}-${period.subject}`;
    if (msUntilStart > 0 && msUntilStart <= LEAD_MS && !notified.has(key)) {
      const mins = Math.max(1, Math.ceil(msUntilStart / 60000));
      due.push({
        key,
        tag: key,
        title: 'Next period soon',
        body: `${period.subject}${period.room ? ' · ' + period.room : ''} starts in ${mins} min (${formatDisplayTime(period.start)})`
      });
    }
  }
  return due;
}

async function sendPush(subscription, payload) {
  await webpush.sendNotification(subscription, JSON.stringify(payload), {
    TTL: 60,
    urgency: 'high'
  });
}

module.exports = {
  LEAD_MS,
  dueReminders,
  sendPush,
  getZonedParts
};
