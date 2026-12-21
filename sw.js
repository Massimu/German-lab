/* Offline shell. The build tool derives fingerprints from actual file bytes. */
const BASE=new URL(self.registration.scope);
const PREFIX='deutsch-studio:'+BASE.pathname+':';
/* BUILD ASSETS START */
const FINGERPRINT="ca1bc10171937d54e28c8422ee31758420c81c8517c1019343037a0fe286d3cb";
const ASSETS={"./style.css":"b9aeb96198c0c185412e","./boot.js":"3d5cd16198a7abd51a93","./app.js":"5cbed69ccc4fc3a54a96","./ai-worker.js":"5a4df8a781fc4f4dd698","./backup.js":"5c6a1dbe24d6a5a0e065","./grammar.js":"4b932d8a1d81fb592eb5","./extra-grammar.js":"c524fbb0afee78e49a7e","./advanced-grammar.js":"169b25edb4d4aa709f0a","./knowledge.js":"917667f8f259c30bf73d","./learning.js":"ceef81f89116827e3916","./dictionary.js":"88d8087b1a009f075adc","./lexicon.js":"47b2a242f102213a83d4","./review.js":"8a027d7c9d8202915f72","./device.js":"7b6c87e2e8a8dbc4e18d","./ui-en.js":"e1871b123270c8cf14c1","./sync.js":"de85bd73340cebf13bce","./workbook.js":"d13ab5ac867e8bb16854","./course.js":"e90c3f657b8d725b1dc4","./coach.js":"7979907c61f03f2cdc33","./reader.js":"4868e1749ee2bde1c2fa","./workshops.js":"7eb356ed880919e81915","./extension.js":"390b6767e1ee24028c05","./session.js":"5afbdc4e4d7341d3502e","./tutor-engine.js":"63abcb60db64998cbd65","./atlas-content.js":"c0f674e4b1d5de37eb70","./atlas.js":"75a7db27bd08678d7fb9","./experience.js":"b7754b7c781ac99362a2","./spelling.js":"c3dedeab8a7429628f6e","./spell-worker.js":"298064d2b453d7252fe2","./vendor/spelling/nspell.js":"0861a4dde950e91f7e34","./vendor/spelling/de.aff":"57fdd1b16aac2131003c","./vendor/spelling/de.dic":"b5c781a0cf6f285fb6b9","./manifest.webmanifest":"77265c23fd4c09a20e7f","./assets/icon.svg":"55306d58033e9b99ee4f","./LICENSE":"0ae0485a5bd37a63e636","./data/studio.json":"fc29bb77a4a192928d79","./sources/apertium-eng-deu.eng-deu.dix":"13183a4cb4d437208961"};
/* BUILD ASSETS END */
const CACHE=PREFIX+'shell-'+FINGERPRINT;
const assetURL=p=>{const url=new URL(p,BASE);url.searchParams.set('asset',ASSETS[p]);return url.href};
const FILES=[new URL('./',BASE).href,new URL('./index.html',BASE).href,...Object.keys(ASSETS).map(assetURL),new URL('./assets/icon.svg',BASE).href];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Only app-owned shell caches are cleaned up. Preserve local models and profile data.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX+'shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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
 if(url.pathname===new URL('./deployment.json',BASE).pathname){e.respondWith(fetch(r,{cache:'no-store'}));return}
 if(r.mode==='navigate'){
  e.respondWith(fetch(r,{cache:'reload'}).then(response=>{if(response.ok)return response;throw Error('Navigation unavailable')}).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('./index.html',BASE).href))));return;
 }
 // Fingerprinted assets cannot accidentally be served from an obsolete shell.
 if(url.searchParams.has('asset')){e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r,{cache:'reload'})));return}
 e.respondWith(fetch(r,{cache:'reload'}).catch(()=>caches.open(CACHE).then(c=>c.match(r)).then(v=>v||Response.error())));
});
