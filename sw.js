// Shizuka service worker v8.2: app shell offline cache + notification taps. Gemini API calls kabhi cache nahi hote.
const C='aura-v9-6';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','hologram.js','hud.js','wake.js','mayaui.js','worldmap.png','vstudio.js','milan.js','sos.js','fbconfig.js','track.html'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='shizuka-assets-4').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/.netlify'))return;
  // version.json hamesha network se (update check sahi rahe)
  if(u.pathname.endsWith('version.json'))return;
  // network first (naya deploy turant dikhe), offline ho to cache
  if(/\.vrm$|\/lib\//.test(u.pathname)){e.respondWith(caches.open('shizuka-assets-4').then(c=>c.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
