// Shizuka service worker v10.0: app shell offline cache. Gemini/Google API calls kabhi cache nahi hote (sirf apni site ki files).
const C='aura-v10-0';
const SHELL=['./','index.html','app.js','keyvault.js','voicelock.js','sos.js','wake.js','fbconfig.js','track.html','privacy.html','terms.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
// purane cache hatao, lekin shizuka-assets-4 kabhi delete nahi
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='shizuka-assets-4').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // googleapis, firebase, gstatic: hamesha network
  if(u.pathname.endsWith('version.json'))return; // update check hamesha taaza
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:u.pathname.endsWith('track.html')?false:true}).then(r=>r||caches.match('index.html'))))});
