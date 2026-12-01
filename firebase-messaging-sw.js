// Service worker for push notifications (must stay in the same folder as index.html) — VIVI Kontrola upd236
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
importScripts('firebase-config.js');
// A tap on ANY notification (shown by the app itself or by Firebase in the background) opens the place it is about.
// The app is already open → it gets the link as a message and jumps there without reloading; closed → it opens at the link.
// This listener is registered before firebase.messaging(), so it runs first and Firebase's own click handling is skipped.
self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {}, f = d.FCM_MSG || {};
  const link = d.link || (f.data && f.data.link) || (f.fcmOptions && f.fcmOptions.link) || (f.notification && f.notification.click_action) || self.registration.scope;
  e.stopImmediatePropagation();
  e.notification.close();
  e.waitUntil((async () => {
    const ws = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = ws.find(x => x.url.startsWith(self.registration.scope));
    if (w) {
      try { await w.focus(); } catch (_) {}
      w.postMessage({ viviLink: link });
      return;
    }
    await clients.openWindow(link);
  })());
});
self.addEventListener('install', () => self.skipWaiting());            // the new version takes over at once
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
firebase.initializeApp(self.VIVI_FIREBASE_CONFIG);
firebase.messaging();
