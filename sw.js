/* Increment VERSION on every release that changes cached files. */
const VERSION='v18';
const PREFIX='deutsch-studio:'+new URL(self.registration.scope).pathname+':';
const CACHE=PREFIX+VERSION;
const BASE=new URL(self.registration.scope);
const SHELL=['./','./index.html','./release-18.html'];
const ASSETS=['./release.js','./style.css','./boot.js','./app.js','./ai-worker.js','./backup.js','./grammar.js','./extra-grammar.js','./sources/apertium-eng-deu.eng-deu.dix','./knowledge.js','./learning.js','./dictionary.js','./lexicon.js','./review.js','./device.js','./ui-en.js','./sync.js','./workbook.js','./manifest.webmanifest','./assets/icon.svg','./LICENSE','./data/studio.json'];
const assetURL=p=>{const url=new URL(p,BASE);url.searchParams.set('release',VERSION);return url.href};
const FILES=[...SHELL.map(p=>new URL(p,BASE).href),...ASSETS.map(assetURL),new URL('./assets/icon.svg',BASE).href];
// Reload from HTTP origin, rather than copying the browser's stale cache.
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Keep AI runtime and model caches across app releases. Never touch IndexedDB
// or localStorage, and don't touch another app's caches on this origin.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE&&/^v\d+$/.test(k.slice(PREFIX.length))).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;
 // AI assets are fetched only on explicit start, pinned and verified before caching.
 const assets=[
  ['transformers-3.8.1.min.js','https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1','aa5002b70e789798da263f5f99c62bd3e8fcd0c119258a493c40c180648365fa','text/javascript'],
  ['ort-wasm-simd-threaded.jsep.mjs','https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/ort-wasm-simd-threaded.jsep.mjs','08fb86ec433c78bfb032c5d84a68b8e8e5a8d81268fa39e24314179a5767a5b9','text/javascript'],
  ['ort-wasm-simd-threaded.jsep.wasm','https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/ort-wasm-simd-threaded.jsep.wasm','c46655e8a94afc45338d4cb2b840475f88e5012d524509916e505079c00bfa39','application/wasm']
 ];
 const asset=assets.find(([name])=>r.url===new URL('./ai-runtime/'+name,self.registration.scope).href);
 if(r.method==='GET'&&asset){
  e.respondWith((async()=>{
   const cache=await caches.open(PREFIX+'ai-wasm-v1'),cached=await cache.match(r);
   if(cached)return cached;
   const response=await fetch(asset[1],{credentials:'omit'});
   if(!response.ok)throw Error('AI runtime download failed');
   const bytes=await response.arrayBuffer();
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
   if(hash!==asset[2])throw Error('AI runtime integrity check failed');
   const verified=new Response(bytes,{headers:{'Content-Type':asset[3]}});
   await cache.put(r,verified.clone());return verified;
  })());return;
 }
 if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 const url=new URL(r.url);
 if(url.pathname===new URL('./release.json',BASE).pathname){e.respondWith(fetch(r,{cache:'no-store'}));return}
 if(r.mode==='navigate'){
  e.respondWith(fetch(r,{cache:'reload'}).then(response=>{if(response.ok)return response;throw Error('Navigation unavailable')}).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('./index.html',BASE).href))));return;
 }
 // New HTML requests release-qualified assets, so they cannot be fulfilled
 // by a legacy worker's unversioned cache. Unversioned URLs stay network-first.
 if(url.searchParams.get('release')===VERSION){e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r,{cache:'reload'})));return}
 e.respondWith(fetch(r,{cache:'reload'}).catch(()=>caches.open(CACHE).then(c=>c.match(r)).then(v=>v||Response.error())));
});
