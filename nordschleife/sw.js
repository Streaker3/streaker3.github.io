// Offline-Speicher: Spieldaten einmal laden, Programmdateien bei jedem Start auffrischen
const V='nordschleife-8085faf630',A='nordschleife-assets-ccecf6b3da';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('nordschleife-')&&n!==V&&n!==A).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(u.pathname.includes('/assets/')&&!u.pathname.endsWith('.json')){e.respondWith(caches.open(A).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.status===200)c.put(e.request,r.clone()).catch(()=>{});return r}));return}
 e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k)).catch(()=>{})}return r}).catch(()=>caches.match(e.request)))});
