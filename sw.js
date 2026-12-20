/* Offline shell. The build tool derives fingerprints from actual file bytes. */
const BASE=new URL(self.registration.scope);
const PREFIX='deutsch-studio:'+BASE.pathname+':';
/* BUILD ASSETS START */
const FINGERPRINT="ee1a5e2abd67422fab182c696fec9e8e254248b2e818499a980d006d8d8ef8bc";
const ASSETS={"./style.css":"3685127a71ec197512d8","./boot.js":"3d5cd16198a7abd51a93","./app.js":"e3c4be250b2d92acc182","./ai-worker.js":"21740746fc11f4d40303","./backup.js":"5c6a1dbe24d6a5a0e065","./grammar.js":"f361f7b43d0ab1378783","./extra-grammar.js":"c524fbb0afee78e49a7e","./advanced-grammar.js":"169b25edb4d4aa709f0a","./knowledge.js":"9bdf5d117fb7aecaec7d","./learning.js":"3932bf55799da8c3c77e","./dictionary.js":"88d8087b1a009f075adc","./lexicon.js":"47b2a242f102213a83d4","./review.js":"fb73829037acfe82e00d","./device.js":"7b6c87e2e8a8dbc4e18d","./ui-en.js":"e1871b123270c8cf14c1","./sync.js":"907981f64d305e8740cf","./workbook.js":"d13ab5ac867e8bb16854","./course.js":"aba4fb95d8ac763808a1","./coach.js":"efa7a487c35df5cd2d98","./reader.js":"4868e1749ee2bde1c2fa","./extension.js":"caad40d380f3d15930c0","./session.js":"9535f63b209cef1c53db","./tutor-engine.js":"626b0cf4f333e6d82efb","./manifest.webmanifest":"fbe89acd8905d081b293","./assets/icon.svg":"55306d58033e9b99ee4f","./LICENSE":"0ae0485a5bd37a63e636","./data/studio.json":"fc29bb77a4a192928d79","./sources/apertium-eng-deu.eng-deu.dix":"13183a4cb4d437208961"};
/* BUILD ASSETS END */
const CACHE=PREFIX+'shell-'+FINGERPRINT;
const assetURL=p=>{const url=new URL(p,BASE);url.searchParams.set('asset',ASSETS[p]);return url.href};
const FILES=[new URL('./',BASE).href,new URL('./index.html',BASE).href,...Object.keys(ASSETS).map(assetURL),new URL('./assets/icon.svg',BASE).href];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Only app-owned shell caches are cleaned up. Preserve local models and profile data.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE&&k!==PREFIX+'ai-wasm-v1').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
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
