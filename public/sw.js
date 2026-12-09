/* Tire Shop Finder service worker: shows alerts pushed by the server (Web Push). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = { body: event.data ? event.data.text() : '' };
    }
    const title = data.title || 'Tire Shop Finder';
    event.waitUntil(
        self.registration.showNotification(title, {
            body: data.body || '',
            icon: '/apple-touch-icon.png',
            badge: '/favicon.svg',
            tag: data.tag,
            data: { url: data.url || '/' },
        }),
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
            for (const w of wins) {
                if (new URL(w.url).origin === self.location.origin && 'focus' in w) {
                    w.navigate(url);
                    return w.focus();
                }
            }
            return self.clients.openWindow(url);
        }),
    );
});
