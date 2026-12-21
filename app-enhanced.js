// State
let timetable = {};
let periodTimings = {};
let currentDay = 'monday';
let notificationsEnabled = false;
let notifiedPeriods = new Set();
let compactMode = false;
let userName = 'Joel';
let recessPosition = 4; // Default: after period 4

// Default period timings
const defaultPeriodTimings = {
    period1: { start: '08:00', end: '08:45' },
    period2: { start: '08:45', end: '09:30' },
    period3: { start: '09:30', end: '10:15' },
    period4: { start: '10:15', end: '11:00' },
    recess: { start: '11:00', end: '11:30' },
    period5: { start: '11:30', end: '12:15' },
    period6: { start: '12:15', end: '13:00' },
    period7: { start: '13:00', end: '13:45' },
    period8: { start: '13:45', end: '14:30' }
};

// Default timetable
const defaultTimetable = {
    monday: [
        { subject: '6 A/B', start: '11:30', end: '12:15', room: 'Period 5', periodNum: 5 },
        { subject: '8 B', start: '12:15', end: '13:00', room: 'Period 6', periodNum: 6 },
        { subject: '10', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 },
        { subject: '10', start: '13:45', end: '14:30', room: 'Period 8', periodNum: 8 }
    ],
    tuesday: [
        { subject: '8 B', start: '08:45', end: '09:30', room: 'Period 2', periodNum: 2 },
        { subject: '7 A', start: '09:30', end: '10:15', room: 'Period 3', periodNum: 3 },
        { subject: '7 B', start: '10:15', end: '11:00', room: 'Period 4', periodNum: 4 },
        { subject: '8 A', start: '12:15', end: '13:00', room: 'Period 6', periodNum: 6 },
        { subject: '9', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 },
        { subject: '9', start: '13:45', end: '14:30', room: 'Period 8', periodNum: 8 }
    ],
    wednesday: [
        { subject: '7 B', start: '08:45', end: '09:30', room: 'Period 2', periodNum: 2 },
        { subject: '6 B', start: '10:15', end: '11:00', room: 'Period 4', periodNum: 4 },
        { subject: '7 A', start: '11:30', end: '12:15', room: 'Period 5', periodNum: 5 },
        { subject: '6 A', start: '12:15', end: '13:00', room: 'Period 6', periodNum: 6 },
        { subject: '8 B', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 }
    ],
    thursday: [
        { subject: '7 B', start: '08:00', end: '08:45', room: 'Period 1', periodNum: 1 },
        { subject: '7 A', start: '09:30', end: '10:15', room: 'Period 3', periodNum: 3 },
        { subject: '7 B', start: '10:15', end: '11:00', room: 'Period 4', periodNum: 4 },
        { subject: '8 A', start: '12:15', end: '13:00', room: 'Period 6', periodNum: 6 },
        { subject: '10', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 },
        { subject: '10', start: '13:45', end: '14:30', room: 'Period 8', periodNum: 8 }
    ],
    friday: [
        { subject: '8 A', start: '08:45', end: '09:30', room: 'Period 2', periodNum: 2 },
        { subject: '6 B', start: '09:30', end: '10:15', room: 'Period 3', periodNum: 3 },
        { subject: '8 B', start: '10:15', end: '11:00', room: 'Period 4', periodNum: 4 },
        { subject: '9', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 },
        { subject: '9', start: '13:45', end: '14:30', room: 'Period 8', periodNum: 8 }
    ],
    saturday: [
        { subject: '6 B', start: '08:45', end: '09:30', room: 'Period 2', periodNum: 2 },
        { subject: '6 A', start: '09:30', end: '10:15', room: 'Period 3', periodNum: 3 },
        { subject: '6 A', start: '10:15', end: '11:00', room: 'Period 4', periodNum: 4 },
        { subject: '8 A', start: '11:30', end: '12:15', room: 'Period 5', periodNum: 5 },
        { subject: '7 A', start: '13:00', end: '13:45', room: 'Period 7', periodNum: 7 },
        { subject: '7 B', start: '13:45', end: '14:30', room: 'Period 8', periodNum: 8 }
    ],
    sunday: []
};

// Initialize period timings
periodTimings = JSON.parse(JSON.stringify(defaultPeriodTimings));

// Load timetable from localStorage
function loadTimetable() {
    const saved = localStorage.getItem('timetable');
    if (saved) {
        timetable = JSON.parse(saved);
    } else {
        timetable = JSON.parse(JSON.stringify(defaultTimetable));
        saveTimetable();
    }
}

// Save timetable to localStorage
function saveTimetable() {
    localStorage.setItem('timetable', JSON.stringify(timetable));
    persistReminderState();
}

// Load period timings
function loadPeriodTimings() {
    const saved = localStorage.getItem('periodTimings');
    if (saved) {
        periodTimings = JSON.parse(saved);
    }
}

// Save period timings
function savePeriodTimings() {
    localStorage.setItem('periodTimings', JSON.stringify(periodTimings));
    persistReminderState();
}

// Load recess position
function loadRecessPosition() {
    const saved = localStorage.getItem('recessPosition');
    if (saved) {
        recessPosition = parseInt(saved);
    }
    const selector = document.getElementById('recess-position');
    if (selector) {
        selector.value = recessPosition;
    }
}

// Save recess position
function saveRecessPosition() {
    localStorage.setItem('recessPosition', recessPosition);
}

// Load user name
function loadUserName() {
    const saved = localStorage.getItem('userName');
    if (saved) {
        userName = saved;
    }
    updateUserName();
}

// Save user name
function saveUserName() {
    localStorage.setItem('userName', userName);
}

// Update user name in header
function updateUserName() {
    const headerTitle = document.querySelector('#widget-view .header h1');
    if (headerTitle) {
        headerTitle.textContent = `📚 ${userName}'s Timetable`;
    }
}

// Change user name
function changeUserName() {
    const newName = prompt('Enter your name:', userName);
    if (newName && newName.trim()) {
        userName = newName.trim();
        saveUserName();
        updateUserName();
    }
}

// Helper functions
function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function timeToMinutes(time) {
    if (!time) return 0;
    const [hours, minutes] = time.split(':');
    return parseInt(hours) * 60 + parseInt(minutes);
}

function formatTimeRemaining(minutes) {
    if (minutes <= 0) return 'Ending now';
    if (minutes < 60) return `⏰ ${minutes} min remaining`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `⏰ ${hours}h ${mins}m remaining`;
}

function getCurrentDay() {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[new Date().getDay()];
}

function getCurrentTimeInMinutes() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
}

// Notification / reminder helpers
const REMINDER_DB = 'timetable-reminders';
const REMINDER_LEAD_MINUTES = 5;
let reminderTimerId = null;

function isIosDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandaloneApp() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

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

function loadNotifiedKeys() {
    try {
        const saved = JSON.parse(localStorage.getItem('notifiedPeriods') || '[]');
        notifiedPeriods = new Set(Array.isArray(saved) ? saved : []);
    } catch (error) {
        notifiedPeriods = new Set();
    }
}

function saveNotifiedKeys() {
    localStorage.setItem('notifiedPeriods', JSON.stringify([...notifiedPeriods]));
}

async function persistReminderState() {
    try {
        const db = await openReminderDb();
        await new Promise((resolve, reject) => {
            const tx = db.transaction('state', 'readwrite');
            tx.objectStore('state').put({
                timetable,
                notificationsEnabled,
                notifiedPeriods: [...notifiedPeriods],
                leadMinutes: REMINDER_LEAD_MINUTES,
                updatedAt: Date.now()
            }, 'app');
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        db.close();
    } catch (error) {
        console.log('Reminder state save skipped:', error);
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SYNC_REMINDERS' });
    }
    scheduleExactReminderCheck();
    scheduleBackgroundReminders();
    syncPushSubscription();
}

function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

async function getVapidPublicKey() {
    const response = await fetch('/api/vapid-public-key');
    if (!response.ok) throw new Error('Push server unavailable');
    const data = await response.json();
    return data.publicKey;
}

async function syncPushSubscription() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        return false;
    }
    try {
        const registration = await navigator.serviceWorker.ready;
        let subscription = await registration.pushManager.getSubscription();

        if (!notificationsEnabled) {
            if (subscription) {
                await fetch('/api/sync', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscription,
                        timetable,
                        notificationsEnabled: false,
                        notifiedPeriods: [...notifiedPeriods],
                        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
                    })
                });
            }
            return false;
        }

        const publicKey = await getVapidPublicKey();
        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey)
            });
        }
        const response = await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                subscription,
                timetable,
                notificationsEnabled,
                notifiedPeriods: [...notifiedPeriods],
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
            })
        });
        return response.ok;
    } catch (error) {
        console.log('Push subscribe/sync failed:', error);
        return false;
    }
}

function reminderOptions(body, tag) {
    return {
        body,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: tag || 'period-reminder',
        renotify: true,
        requireInteraction: false,
        silent: false,
        vibrate: [250, 100, 250, 100, 250],
        data: { url: '/' }
    };
}

async function sendNotification(title, body, tag) {
    if (!notificationsEnabled || !('Notification' in window) || Notification.permission !== 'granted') {
        return false;
    }

    const options = reminderOptions(body, tag);

    try {
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification(title, options);
            return true;
        }
        new Notification(title, options);
        return true;
    } catch (error) {
        console.error('Notification error:', error);
        try {
            new Notification(title, options);
            return true;
        } catch (fallbackError) {
            console.error('Notification fallback error:', fallbackError);
            return false;
        }
    }
}

async function registerBackgroundReminderSync() {
    if (!notificationsEnabled || !('serviceWorker' in navigator)) return;
    try {
        const registration = await navigator.serviceWorker.ready;
        if ('periodicSync' in registration) {
            await registration.periodicSync.register('period-reminders', {
                minInterval: 15 * 60 * 1000
            });
        }
    } catch (error) {
        console.log('Periodic reminder sync unavailable:', error);
    }
}

async function scheduleBackgroundReminders() {
    if (!notificationsEnabled || !('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }
    if (!('serviceWorker' in navigator) || typeof TimestampTrigger === 'undefined') {
        return;
    }

    try {
        const registration = await navigator.serviceWorker.ready;
        const existing = await registration.getNotifications({ includeTriggered: true });
        existing.forEach(notification => {
            if (notification.tag && notification.data && notification.data.scheduled) {
                notification.close();
            }
        });

        const now = Date.now();
        const day = getCurrentDay();
        const periods = timetable[day] || [];

        for (const period of periods) {
            if (period.substituted) continue;
            const start = new Date();
            const [hours, minutes] = period.start.split(':').map(Number);
            start.setHours(hours, minutes, 0, 0);
            const fireAt = start.getTime() - REMINDER_LEAD_MINUTES * 60 * 1000;
            if (fireAt <= now) continue;

            const mins = Math.max(1, Math.round((start.getTime() - fireAt) / 60000));
            const todayKey = new Date().toISOString().slice(0, 10);
            await registration.showNotification('Next period soon', {
                ...reminderOptions(
                    `${period.subject}${period.room ? ' · ' + period.room : ''} starts in ${mins} min (${formatTime(period.start)})`,
                    `${todayKey}-${day}-${period.start}-${period.subject}`
                ),
                data: { url: '/', scheduled: true },
                showTrigger: new TimestampTrigger(fireAt)
            });
        }
    } catch (error) {
        console.log('Scheduled notifications unavailable:', error);
    }
}

function getNextReminderDelayMs() {
    const day = getCurrentDay();
    const periods = (timetable[day] || []).slice().sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
    const now = new Date();

    for (const period of periods) {
        if (period.substituted || !period.start) continue;
        const reminderAt = periodStartDate(period, now).getTime() - REMINDER_LEAD_MINUTES * 60 * 1000;
        const delay = reminderAt - now.getTime();
        if (delay > 0) return delay;
        const startDelay = periodStartDate(period, now).getTime() - now.getTime();
        if (startDelay > 0) return 500;
    }
    return null;
}

function scheduleExactReminderCheck() {
    if (reminderTimerId) {
        clearTimeout(reminderTimerId);
        reminderTimerId = null;
    }
    if (!notificationsEnabled) return;

    const delay = getNextReminderDelayMs();
    if (delay == null) return;

    reminderTimerId = setTimeout(() => {
        checkUpcomingPeriods();
        scheduleExactReminderCheck();
    }, Math.max(500, delay));
}

async function requestNotifications() {
    if (!('Notification' in window)) {
        alert('This browser does not support notifications. Open the installed Home Screen app.');
        return;
    }

    if (isIosDevice() && !isStandaloneApp()) {
        alert('On iPhone, add this app to the Home Screen first. Then open the installed app and tap Notify.');
        return;
    }

    if (notificationsEnabled) {
        notificationsEnabled = false;
        localStorage.setItem('notificationsEnabled', 'false');
        persistReminderState();
        alert('🔕 Notifications disabled');
        updateNotificationButton();
        return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
        notificationsEnabled = true;
        localStorage.setItem('notificationsEnabled', 'true');
        updateNotificationButton();
        const pushReady = await syncPushSubscription();
        await persistReminderState();
        await registerBackgroundReminderSync();

        const shown = await sendNotification(
            "Joel's Timetable",
            'Reminders are on. Lock the phone; the next class reminder will still arrive.',
            'reminder-test'
        );

        if (shown && pushReady) {
            alert('✅ Notifications enabled. Lock-screen reminders are on. A test alert was sent.');
        } else if (shown) {
            alert('✅ Test alert sent. Lock-screen reminders need the installed app and push permission.');
        } else {
            alert('Permission granted, but the test alert could not be shown. Reopen the installed app and try again.');
        }
        checkUpcomingPeriods();
        scheduleExactReminderCheck();
    } else {
        notificationsEnabled = false;
        localStorage.setItem('notificationsEnabled', 'false');
        alert('❌ Notifications denied. Enable them in phone Settings for this app.');
        updateNotificationButton();
    }
}

function checkNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'granted') {
        notificationsEnabled = localStorage.getItem('notificationsEnabled') === 'true';
    } else {
        notificationsEnabled = false;
    }
    updateNotificationButton();
}

function updateNotificationButton() {
    const btn = document.getElementById('notifications-btn');
    if (btn) {
        btn.textContent = notificationsEnabled ? '🔔 On' : '🔕 Notify';
        btn.classList.toggle('notifications-active', notificationsEnabled);
    }
}

function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function periodStartDate(period, baseDate = new Date()) {
    const [hours, minutes] = (period.start || '00:00').split(':').map(Number);
    const start = new Date(baseDate);
    start.setHours(hours, minutes, 0, 0);
    return start;
}

function minutesUntil(date, now = new Date()) {
    return Math.ceil((date.getTime() - now.getTime()) / 60000);
}

function checkUpcomingPeriods() {
    if (!notificationsEnabled) return;

    const day = getCurrentDay();
    const periods = timetable[day] || [];
    const now = new Date();
    const todayKey = localDateKey(now);

    periods.forEach(period => {
        if (period.substituted || !period.start) return;

        const start = periodStartDate(period, now);
        const msUntilStart = start.getTime() - now.getTime();
        const notificationKey = `${todayKey}-${day}-${period.start}-${period.subject}`;

        if (msUntilStart > 0 && msUntilStart <= REMINDER_LEAD_MINUTES * 60 * 1000) {
            if (!notifiedPeriods.has(notificationKey)) {
                const mins = Math.max(1, minutesUntil(start, now));
                sendNotification(
                    'Next period soon',
                    `${period.subject}${period.room ? ' · ' + period.room : ''} starts in ${mins} min (${formatTime(period.start)})`,
                    notificationKey
                );
                notifiedPeriods.add(notificationKey);
                saveNotifiedKeys();
                persistReminderState();
            }
        }
    });
}

// Update widget view
function updateWidgetView() {
    const now = new Date();
    const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    document.getElementById('current-time').textContent = now.toLocaleTimeString('en-US', timeOptions);
    document.getElementById('current-day').textContent = now.toLocaleDateString('en-US', { weekday: 'long' });
    
    const day = getCurrentDay();
    const periods = timetable[day] || [];
    const sortedPeriods = periods.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
    
    const currentMinutes = getCurrentTimeInMinutes();
    
    let currentPeriod = null;
    let nextPeriod = null;
    
    for (let i = 0; i < sortedPeriods.length; i++) {
        const period = sortedPeriods[i];
        const startMinutes = timeToMinutes(period.start);
        const endMinutes = timeToMinutes(period.end);
        
        if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
            currentPeriod = period;
            nextPeriod = sortedPeriods[i + 1] || null;
            break;
        } else if (currentMinutes < startMinutes) {
            nextPeriod = period;
            break;
        }
    }
    
    const currentCard = document.getElementById('current-period-card');
    if (currentPeriod) {
        document.getElementById('current-period-name').textContent = currentPeriod.subject;
        document.getElementById('current-period-time').textContent = 
            `${formatTime(currentPeriod.start)} - ${formatTime(currentPeriod.end)}`;
        document.getElementById('current-period-room').textContent = 
            currentPeriod.room || '';
        
        const endMinutes = timeToMinutes(currentPeriod.end);
        const remaining = endMinutes - currentMinutes;
        document.getElementById('time-remaining').textContent = 
            formatTimeRemaining(remaining);
        
        if (currentPeriod.substituted) {
            currentCard.classList.add('substituted');
        } else {
            currentCard.classList.remove('substituted');
        }
        
        currentCard.style.display = 'block';
    } else {
        document.getElementById('current-period-name').textContent = 'Free Period';
        document.getElementById('current-period-time').textContent = 'No class right now';
        document.getElementById('current-period-room').textContent = '';
        document.getElementById('time-remaining').textContent = '';
        currentCard.classList.remove('substituted');
        currentCard.style.display = 'block';
    }
    
    const nextCard = document.getElementById('next-period-card');
    if (nextPeriod) {
        document.getElementById('next-period-name').textContent = nextPeriod.subject;
        document.getElementById('next-period-time').textContent = 
            `${formatTime(nextPeriod.start)} - ${formatTime(nextPeriod.end)}`;
        document.getElementById('next-period-room').textContent = 
            nextPeriod.room || '';
        
        if (nextPeriod.substituted) {
            nextCard.classList.add('substituted');
        } else {
            nextCard.classList.remove('substituted');
        }
        
        nextCard.style.display = 'block';
    } else {
        document.getElementById('next-period-name').textContent = 'No more classes';
        document.getElementById('next-period-time').textContent = 'Enjoy your day!';
        document.getElementById('next-period-room').textContent = '';
        nextCard.classList.remove('substituted');
        nextCard.style.display = 'block';
    }
    
    const todayDiv = document.getElementById('today-periods');
    if (sortedPeriods.length === 0) {
        todayDiv.innerHTML = '<div class="empty-state"><p>No classes scheduled for today</p></div>';
    } else {
        todayDiv.innerHTML = sortedPeriods.map(period => {
            const startMinutes = timeToMinutes(period.start);
            const endMinutes = timeToMinutes(period.end);
            const isActive = currentMinutes >= startMinutes && currentMinutes < endMinutes;
            const isSubstituted = period.substituted || false;
            
            let itemClass = 'schedule-item';
            if (isActive) itemClass += ' active';
            if (isSubstituted) itemClass += ' substituted';
            
            return `
                <div class="${itemClass}">
                    <div class="schedule-item-info">
                        <div class="schedule-item-name">${period.subject}</div>
                        ${period.room ? `<div class="schedule-item-room">${period.room}</div>` : ''}
                    </div>
                    <div class="schedule-item-time">
                        ${formatTime(period.start)} - ${formatTime(period.end)}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    checkUpcomingPeriods();
}

// Update edit view
function updateEditView() {
    const periods = timetable[currentDay] || [];
    const periodsDiv = document.getElementById('periods-list');
    
    if (periods.length === 0) {
        periodsDiv.innerHTML = '<div class="empty-state"><p>No periods added yet</p></div>';
    } else {
        const periodsWithIndex = periods.map((period, origIndex) => ({
            ...period,
            originalIndex: origIndex
        }));
        
        const sortedPeriods = periodsWithIndex.sort((a, b) => 
            timeToMinutes(a.start) - timeToMinutes(b.start)
        );
        
        periodsDiv.innerHTML = sortedPeriods.map((period) => `
            <div class="period-item" data-index="${period.originalIndex}">
                <div class="period-item-info">
                    <h4>${period.subject}</h4>
                    <p>${formatTime(period.start)} - ${formatTime(period.end)}</p>
                    ${period.room ? `<p>${period.room}</p>` : ''}
                </div>
                <div class="period-item-actions">
                    <button class="edit-period-btn" data-index="${period.originalIndex}">Edit</button>
                    <button class="delete-period-btn" data-index="${period.originalIndex}">Delete</button>
                </div>
            </div>
        `).join('');
        
        document.querySelectorAll('.edit-period-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                editPeriod(parseInt(this.dataset.index));
            });
        });
        
        document.querySelectorAll('.delete-period-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                deletePeriod(parseInt(this.dataset.index));
            });
        });
    }
}

// Update week view with dynamic recess position
function updateWeekView() {
    const tbody = document.getElementById('week-grid-body');
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = getCurrentDay();
    const currentMinutes = getCurrentTimeInMinutes();
    
    const todayPeriods = (timetable[currentDay] || []).sort((a, b) => 
        timeToMinutes(a.start) - timeToMinutes(b.start)
    );
    
    let currentPeriodNum = null;
    let nextPeriodNum = null;
    
    for (let i = 0; i < todayPeriods.length; i++) {
        const period = todayPeriods[i];
        const startMinutes = timeToMinutes(period.start);
        const endMinutes = timeToMinutes(period.end);
        
        if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
            currentPeriodNum = period.periodNum;
            nextPeriodNum = todayPeriods[i + 1] ? todayPeriods[i + 1].periodNum : null;
            break;
        } else if (currentMinutes < startMinutes) {
            nextPeriodNum = period.periodNum;
            break;
        }
    }
    
    const periodRows = [];
    
    for (let i = 1; i <= 8; i++) {
        periodRows.push({ num: i, label: `Period ${i}` });
        
        if (i === recessPosition) {
            periodRows.push({ num: 'recess', label: 'RECESS' });
        }
    }
    
    tbody.innerHTML = periodRows.map(periodRow => {
        if (periodRow.num === 'recess') {
            return `
                <tr class="recess-row">
                    <td class="recess-cell-merged" colspan="7">BREAK TIME</td>
                </tr>
            `;
        }
        
        const cells = days.map((day, dayIndex) => {
            const periods = timetable[day] || [];
            const periodData = periods.find(p => p.periodNum === periodRow.num);
            const subject = periodData ? periodData.subject : '';
            
            let cellClass = 'period-cell';
            
            if (subject) {
                cellClass += ' has-class';
                
                if (periodData && periodData.substituted) {
                    cellClass += ' substituted';
                }
                
                if (day === currentDay) {
                    if (periodRow.num === currentPeriodNum) {
                        cellClass += ' current';
                    } else if (periodRow.num === nextPeriodNum) {
                        cellClass += ' next';
                    }
                }
            }
            
            if (day === currentDay && subject) {
                cellClass += ' today-column';
            }
            
            return `<td class="${cellClass}">${subject}</td>`;
        }).join('');
        
        return `
            <tr>
                <td class="period-header">${periodRow.num}</td>
                ${cells}
            </tr>
        `;
    }).join('');
}

// Update period timings view
function updateTimingsView() {
    const timingsDiv = document.getElementById('timings-list');
    const periodNames = [
        { key: 'period1', label: 'Period 1' },
        { key: 'period2', label: 'Period 2' },
        { key: 'period3', label: 'Period 3' },
        { key: 'period4', label: 'Period 4' },
        { key: 'recess', label: 'Recess' },
        { key: 'period5', label: 'Period 5' },
        { key: 'period6', label: 'Period 6' },
        { key: 'period7', label: 'Period 7' },
        { key: 'period8', label: 'Period 8' }
    ];
    
    timingsDiv.innerHTML = periodNames.map(({ key, label }) => {
        const timing = periodTimings[key] || { start: '', end: '' };
        return `
            <div class="timing-item">
                <div class="timing-item-header">
                    <h4>${label}</h4>
                </div>
                <div class="timing-inputs">
                    <input type="time" id="timing-${key}-start" value="${timing.start}" />
                    <input type="time" id="timing-${key}-end" value="${timing.end}" />
                </div>
            </div>
        `;
    }).join('');
}

// Show view
function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');
    
    if (viewId === 'widget-view') {
        updateWidgetView();
    } else if (viewId === 'edit-view') {
        updateEditView();
    } else if (viewId === 'week-view') {
        updateWeekView();
    } else if (viewId === 'timings-view') {
        updateTimingsView();
    }
}

// Show modal
function showModal() {
    document.getElementById('period-modal').classList.add('active');
}

// Hide modal
function hideModal() {
    document.getElementById('period-modal').classList.remove('active');
    document.getElementById('period-form').reset();
    document.getElementById('edit-index').value = '';
    document.getElementById('modal-title').textContent = 'Add Period';
    document.getElementById('timing-preview').classList.remove('visible');
}

// Update timing preview
function updateTimingPreview(fillFromPeriod = false) {
    const periodNum = document.getElementById('period-number').value;
    const preview = document.getElementById('timing-preview');
    const startInput = document.getElementById('period-start');
    const endInput = document.getElementById('period-end');
    
    if (!periodNum) {
        preview.classList.remove('visible');
        return;
    }
    
    const timingKey = `period${periodNum}`;
    const timing = periodTimings[timingKey];
    
    if (timing) {
        if (fillFromPeriod && startInput && endInput) {
            startInput.value = timing.start;
            endInput.value = timing.end;
        }
        preview.innerHTML = `
            <strong>Period ${periodNum}:</strong> 
            ${formatTime((startInput && startInput.value) || timing.start)} - ${formatTime((endInput && endInput.value) || timing.end)}
        `;
        preview.classList.add('visible');
    } else {
        preview.classList.remove('visible');
    }
}

// Add period
function addPeriod() {
    document.getElementById('modal-title').textContent = 'Add Period';
    document.getElementById('edit-index').value = '';
    document.getElementById('period-day').value = currentDay;
    document.getElementById('period-start').value = '';
    document.getElementById('period-end').value = '';
    showModal();
}

// Edit period
function editPeriod(index) {
    const period = timetable[currentDay][index];
    document.getElementById('modal-title').textContent = 'Edit Period';
    document.getElementById('edit-index').value = index;
    document.getElementById('edit-day').value = currentDay;
    document.getElementById('period-day').value = currentDay;
    document.getElementById('period-subject').value = period.subject;
    document.getElementById('period-number').value = period.periodNum || '';
    document.getElementById('period-start').value = period.start || '';
    document.getElementById('period-end').value = period.end || '';
    document.getElementById('period-substituted').checked = period.substituted || false;
    updateTimingPreview(false);
    showModal();
}

// Delete period
function deletePeriod(index) {
    if (confirm('Delete this period?')) {
        timetable[currentDay].splice(index, 1);
        saveTimetable();
        
        setTimeout(() => {
            updateEditView();
            updateWidgetView();
            if (document.getElementById('week-view').classList.contains('active')) {
                updateWeekView();
            }
        }, 0);
    }
}

// Clear day
function clearDay() {
    if (confirm(`Clear all periods for ${currentDay}?`)) {
        timetable[currentDay] = [];
        saveTimetable();
        
        updateEditView();
        updateWidgetView();
        if (document.getElementById('week-view').classList.contains('active')) {
            updateWeekView();
        }
    }
}

// Save period
function savePeriod(e) {
    e.preventDefault();
    
    const subject = document.getElementById('period-subject').value;
    const periodNum = parseInt(document.getElementById('period-number').value);
    const selectedDay = document.getElementById('period-day').value;
    const editIndex = document.getElementById('edit-index').value;
    const editDay = document.getElementById('edit-day').value;
    const substituted = document.getElementById('period-substituted').checked;
    
    const timingKey = `period${periodNum}`;
    const timing = periodTimings[timingKey];
    const start = document.getElementById('period-start').value || (timing && timing.start);
    const end = document.getElementById('period-end').value || (timing && timing.end);
    
    if (!start || !end) {
        alert('Please set a start and end time for this period.');
        return;
    }
    
    const period = {
        subject: subject,
        start: start,
        end: end,
        room: `Period ${periodNum}`,
        periodNum: periodNum,
        substituted: substituted
    };
    
    if (editIndex !== '') {
        const dayToEdit = editDay || currentDay;
        
        if (dayToEdit !== selectedDay) {
            timetable[dayToEdit].splice(parseInt(editIndex), 1);
            
            if (!timetable[selectedDay]) {
                timetable[selectedDay] = [];
            }
            timetable[selectedDay].push(period);
        } else {
            timetable[dayToEdit][parseInt(editIndex)] = period;
        }
    } else {
        if (!timetable[selectedDay]) {
            timetable[selectedDay] = [];
        }
        timetable[selectedDay].push(period);
    }
    
    saveTimetable();
    hideModal();
    
    if (selectedDay === currentDay || editDay === currentDay) {
        updateEditView();
    }
    updateWidgetView();
    if (document.getElementById('week-view').classList.contains('active')) {
        updateWeekView();
    }
}

// Reset to empty
function resetToDefault() {
    if (confirm('Clear entire timetable? This will delete ALL periods from ALL days.')) {
        Object.keys(timetable).forEach(day => {
            timetable[day] = [];
        });
        saveTimetable();
        
        updateEditView();
        updateWidgetView();
        if (document.getElementById('week-view').classList.contains('active')) {
            updateWeekView();
        }
        
        alert('Entire timetable cleared!');
    }
}

// Save period timings from inputs
function saveTimingsFromInputs() {
    const keys = ['period1', 'period2', 'period3', 'period4', 'recess', 'period5', 'period6', 'period7', 'period8'];
    
    keys.forEach(key => {
        const start = document.getElementById(`timing-${key}-start`).value;
        const end = document.getElementById(`timing-${key}-end`).value;
        periodTimings[key] = { start, end };
    });
    
    savePeriodTimings();
    alert('Period timings saved!');
}

// Apply timings to schedule
function applyTimingsToSchedule() {
    if (!confirm('This will update all period timings in your schedule. Continue?')) return;
    
    const periodMap = {
        1: 'period1', 2: 'period2', 3: 'period3', 4: 'period4',
        5: 'period5', 6: 'period6', 7: 'period7', 8: 'period8'
    };
    
    Object.keys(timetable).forEach(day => {
        timetable[day].forEach(period => {
            if (period.periodNum && periodMap[period.periodNum]) {
                const timingKey = periodMap[period.periodNum];
                const timing = periodTimings[timingKey];
                if (timing) {
                    period.start = timing.start;
                    period.end = timing.end;
                }
            }
        });
    });
    
    saveTimetable();
    
    updateEditView();
    updateWidgetView();
    if (document.getElementById('week-view').classList.contains('active')) {
        updateWeekView();
    }
    
    alert('Schedule updated with new timings!');
    showView('widget-view');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTimetable();
    loadPeriodTimings();
    loadRecessPosition();
    loadUserName();
    loadNotifiedKeys();
    checkNotificationPermission();
    
    updateWidgetView();
    persistReminderState();
    registerBackgroundReminderSync();
    scheduleExactReminderCheck();
    setInterval(() => {
        updateWidgetView();
        checkUpcomingPeriods();
    }, 10000);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            updateWidgetView();
            checkUpcomingPeriods();
            persistReminderState();
        }
    });
    
    // Event listeners
    document.getElementById('edit-btn').addEventListener('click', () => {
        showView('edit-view');
    });
    
    document.getElementById('week-view-btn').addEventListener('click', () => {
        showView('week-view');
    });
    
    document.getElementById('back-btn').addEventListener('click', () => {
        showView('widget-view');
    });
    
    document.getElementById('back-from-week-btn').addEventListener('click', () => {
        showView('widget-view');
    });
    
    document.getElementById('timings-btn').addEventListener('click', () => {
        showView('timings-view');
    });
    
    document.getElementById('back-from-timings-btn').addEventListener('click', () => {
        showView('edit-view');
    });
    
    document.getElementById('add-period-btn').addEventListener('click', addPeriod);
    document.getElementById('cancel-btn').addEventListener('click', hideModal);
    document.getElementById('period-form').addEventListener('submit', savePeriod);
    document.getElementById('period-number').addEventListener('change', () => updateTimingPreview(true));
    document.getElementById('period-start').addEventListener('change', () => updateTimingPreview(false));
    document.getElementById('period-end').addEventListener('change', () => updateTimingPreview(false));
    document.getElementById('period-start').addEventListener('input', () => updateTimingPreview(false));
    document.getElementById('period-end').addEventListener('input', () => updateTimingPreview(false));
    
    const headerTitle = document.querySelector('#widget-view .header h1');
    if (headerTitle) {
        headerTitle.addEventListener('click', changeUserName);
        headerTitle.style.cursor = 'pointer';
    }
    
    document.getElementById('clear-day-btn').addEventListener('click', clearDay);
    document.getElementById('reset-default-btn').addEventListener('click', resetToDefault);
    document.getElementById('save-timings-btn').addEventListener('click', saveTimingsFromInputs);
    document.getElementById('apply-timings-btn').addEventListener('click', applyTimingsToSchedule);
    document.getElementById('notifications-btn').addEventListener('click', requestNotifications);
    
    // Recess position selector
    document.getElementById('recess-position').addEventListener('change', (e) => {
        recessPosition = parseInt(e.target.value);
        saveRecessPosition();
        updateWeekView();
        alert('Recess position updated! Week view refreshed.');
    });
    
    // Day tabs
    document.querySelectorAll('.day-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentDay = tab.dataset.day;
            updateEditView();
            if (currentDay === getCurrentDay()) {
                updateWidgetView();
            }
        });
    });
    
    // Service worker: register + activate quickly for fast installed-app opens
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').then(reg => {
            reg.update();
            persistReminderState();
            registerBackgroundReminderSync();
        }).catch(err => {
            console.log('Service worker registration failed:', err);
        });

        navigator.serviceWorker.addEventListener('message', event => {
            if (event.data && event.data.type === 'REMINDER_FIRED' && event.data.key) {
                notifiedPeriods.add(event.data.key);
                saveNotifiedKeys();
            }
        });
    }
});
