self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'POST' || !u.pathname.endsWith('/share-target')) return;
  e.respondWith((async () => {
    const f = await e.request.formData();
    const c = await caches.open('shared');
    for (const k of await c.keys()) await c.delete(k);
    let i = 0;
    for (const file of f.getAll('image')) if (file.size) await c.put('file-' + i++, new Response(file));
    await c.put('text', new Response([f.get('url'), f.get('text'), f.get('title')].join(' ')));
    return Response.redirect('./', 303);
  })());
});
