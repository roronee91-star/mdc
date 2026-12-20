// 물댄동산교회 앱(홈 화면 설치)용 서비스 워커
//  늘 인터넷에서 새것을 먼저 받음(사이트를 고치면 앱에도 바로 반영). 인터넷이 끊겼을 때만 지난번에 받아 둔 것을 보여 줌.
//  교회 서버(Supabase) 등 다른 주소는 건드리지 않음.
const CACHE = 'mdc-app-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);                       // (주의: 화면 열기 요청에 옵션을 붙이면 오류가 나서 그대로 보냄)
      if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      throw err;
    }
  })());
});
