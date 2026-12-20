const CACHE_NAME = 'timetable-v8-lock-screen-push';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/app-enhanced.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

const REMINDER_DB = 'timetable-reminders';
const REMINDER_LEAD_MINUTES = 5;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
      .then(() => checkAndNotifyReminders())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const isAppShell = event.request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.startsWith('/api/');

  if (isAppShell) {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response && response.ok && event.request.method === 'GET' && !url.pathname.startsWith('/api/')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then(response => {
        if (response && response.ok && event.request.method === 'GET') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});

self.addEventListener('message', event => {
  if (event.data && (event.data.type === 'SYNC_REMINDERS' || event.data.type === 'CHECK_REMINDERS')) {
    event.waitUntil(checkAndNotifyReminders());
  }
});

self.addEventListener('periodicsync', event => {
  if (event.tag === 'period-reminders') {
    event.waitUntil(checkAndNotifyReminders());
  }
});

self.addEventListener('push', event => {
  let payload = { title: 'Next period soon', body: 'A class is starting soon.', tag: 'period-reminder' };
  try {
    if (event.data) payload = { ...payload, ...event.data.json() };
  } catch (error) {
    if (event.data) payload.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(payload.title || 'Next period soon', {
      body: payload.body || 'A class is starting soon.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: payload.tag || 'period-reminder',
      renotify: true,
      requireInteraction: false,
      silent: false,
      vibrate: [250, 100, 250, 100, 250],
      data: { url: '/' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

function openReminderDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(REMINDER_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('state')) {
        db.createObjectStore('state');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readReminderState() {
  const db = await openReminderDb();
  const state = await new Promise((resolve, reject) => {
    const tx = db.transaction('state', 'readonly');
    const request = tx.objectStore('state').get('app');
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return state;
}

async function writeReminderState(state) {
  const db = await openReminderDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('state', 'readwrite');
    tx.objectStore('state').put(state, 'app');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

function timeToMinutes(time) {
  if (!time) return 0;
  const [hours, minutes] = time.split(':');
  return parseInt(hours, 10) * 60 + parseInt(minutes, 10);
}

function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

function getCurrentDayName() {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()];
}

async function checkAndNotifyReminders() {
  let state;
  try {
    state = await readReminderState();
  } catch (error) {
    return;
  }

  if (!state || !state.notificationsEnabled || !state.timetable) {
    return;
  }

  const day = getCurrentDayName();
  const periods = state.timetable[day] || [];
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const notified = new Set(state.notifiedPeriods || []);
  const lead = state.leadMinutes || REMINDER_LEAD_MINUTES;
  let changed = false;

  for (const period of periods) {
    if (period.substituted || !period.start) continue;

    const [hours, minutes] = period.start.split(':').map(Number);
    const start = new Date(now);
    start.setHours(hours, minutes, 0, 0);
    const msUntilStart = start.getTime() - now.getTime();
    const timeUntilStart = Math.max(1, Math.ceil(msUntilStart / 60000));
    const key = `${todayKey}-${day}-${period.start}-${period.subject}`;

    if (msUntilStart > 0 && msUntilStart <= lead * 60 * 1000 && !notified.has(key)) {
      await self.registration.showNotification('Next period soon', {
        body: `${period.subject}${period.room ? ' · ' + period.room : ''} starts in ${timeUntilStart} min (${formatTime(period.start)})`,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: key,
        renotify: true,
        requireInteraction: false,
        silent: false,
        vibrate: [250, 100, 250, 100, 250],
        data: { url: '/' }
      });
      notified.add(key);
      changed = true;

      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach(client => client.postMessage({ type: 'REMINDER_FIRED', key }));
    }
  }

  if (changed) {
    state.notifiedPeriods = [...notified];
    await writeReminderState(state);
  }
}
