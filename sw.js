const C = 'numbekery-v5';

// ไม่ดึงไฟล์ล่วงหน้า (เลิกใช้รายชื่อไฟล์ตายตัว กัน 404 เมื่อมีการเปลี่ยนชื่อไฟล์)
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ออนไลน์: ดึงของใหม่เสมอ แล้วเก็บสำเนาไว้  ออฟไลน์: ใช้สำเนาที่เก็บไว้
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // ไม่แตะคำขอไป Google Sheet (ต้องสดเสมอ และห้ามเก็บข้อมูล/รหัสผ่านไว้ในแคช)
  const h = new URL(e.request.url);
  if (h.origin !== location.origin && h.hostname !== 'fonts.googleapis.com' && h.hostname !== 'fonts.gstatic.com') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => {
        const copy = r.clone();
        caches.open(C).then(c => c.put(e.request, copy)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(e.request).then(m => m || caches.match('./')))
  );
});
