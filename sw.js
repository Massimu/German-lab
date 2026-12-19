/* Increment VERSION on every release that changes cached files. */
const VERSION='v2';
const PREFIX='deutsch-studio:'+new URL(self.registration.scope).pathname+':';
const CACHE=PREFIX+VERSION;
const FILES=['./','./index.html','./style.css','./boot.js','./app.js','./backup.js','./manifest.webmanifest','./assets/icon.svg','./LICENSE',
 ...['A1','A2','B1','B2','C1','C2'].map(l=>'./data/vocab-'+l+'.json'),
 ...['grammar','reading','starter'].map(n=>'./data/'+n+'.json')];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r)));
});
