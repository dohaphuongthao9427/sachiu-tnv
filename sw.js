// Nhận thông báo đẩy. Không lưu trang vào bộ nhớ đệm để web luôn là bản mới nhất.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) { /* tin trống */ }
  e.waitUntil(self.registration.showNotification(d.title || 'SACHIU', { body: d.body || '', icon: '/icon-192.png', data: { tab: d.tab || 'viec' }, lang: 'vi' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const tab = (e.notification.data || {}).tab || 'viec';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    if (cs[0]) { cs[0].postMessage({ tab }); return cs[0].focus(); }
    return self.clients.openWindow('/?tab=' + tab);
  }));
});
