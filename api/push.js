// Ký và gửi Web Push hộ Apps Script. Không lưu gì: khóa VAPID do Apps Script giữ và gửi kèm mỗi lần.
// GET  → tạo một cặp khóa mới (Apps Script gọi đúng 1 lần rồi cất vào Script Properties)
// POST { vapid: { publicKey, privateKey }, items: [{ sub, data }] } → { status: [201, 410, ...] }
const webpush = require('web-push');

// Chỉ gửi tới máy chủ thông báo của trình duyệt, để hàm này không bị dùng gọi địa chỉ khác
const HOSTS = /^([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

function hostOk(url) {
  try { const u = new URL(url); return u.protocol === 'https:' && !u.port && HOSTS.test(u.hostname); } catch (e) { return false; }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json(webpush.generateVAPIDKeys());
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { vapid, items } = req.body || {};
  if (!vapid || !vapid.publicKey || !vapid.privateKey || !Array.isArray(items) || items.length > 500) return res.status(400).json({ error: 'input' });
  const vapidDetails = { subject: 'https://sachiu-tnv.vercel.app', publicKey: vapid.publicKey, privateKey: vapid.privateKey };
  const status = await Promise.all(items.map(async ({ sub, data } = {}) => {
    if (!sub || !hostOk(sub.endpoint)) return 400;
    try {
      const r = await webpush.sendNotification(sub, JSON.stringify(data || {}), { vapidDetails, TTL: 12 * 3600, urgency: 'high', timeout: 8000 });
      return r.statusCode;
    } catch (e) { return e.statusCode || 500; }
  }));
  res.status(200).json({ status });
};
