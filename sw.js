/* Increment VERSION on every release that changes cached files. */
const VERSION='v16';
const PREFIX='deutsch-studio:'+new URL(self.registration.scope).pathname+':';
const CACHE=PREFIX+VERSION;
const FILES=['./','./index.html','./style.css','./boot.js','./app.js','./backup.js','./grammar.js','./knowledge.js','./learning.js','./lexicon.js','./review.js','./device.js','./ui-en.js','./sync.js','./manifest.webmanifest','./assets/icon.svg','./LICENSE','./data/studio.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r)));
});
