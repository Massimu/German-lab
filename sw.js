/* Offline shell. The build tool derives fingerprints from actual file bytes. */
const BASE=new URL(self.registration.scope);
const PREFIX='deutsch-studio:'+BASE.pathname+':';
/* BUILD ASSETS START */
const FINGERPRINT="036d9ec8d5153dd25823805fbd5a1f28398816db0b521dd03be896e1bdd396de";
const ASSETS={"./topic-journey.js":"42fb32eff6d48bf55ff6","./writing-sprints.js":"7b4ccb5e6b0743f6b222","./learning-intelligence.js":"c111d8c9918678fe865b","./speaking-studio.js":"eab8cb9765a901762625","./mock-exam.js":"e8ced46105510e88c497","./learning-intelligence.css":"89d9fe3a0f56242fd736","./production-studio.js":"a297459eac594c0a6666","./production-studio.css":"cabb8bbfeff41c5d1842","./device-pairing.js":"4c20d9220be773d8bbb1","./contrast.css":"e01f4f42f184b9680a36","./curriculum-network.js":"9e40e154901c4aca4734","./adaptive-recall.js":"36f94af7a5ae8e93dd66","./vocabulary-extension.js":"6766000c4a5152c976e1","./data/vocabulary-extension.json":"23491b639f934c4264a5","./grammar-contrasts.js":"ad6b6c5b99d72c4e6039","./daily-coach.js":"52011fa215305cb15565","./daily-coach.css":"e762d4c6d6d6bb670631","./grammar-contexts.js":"d6fed6fe56a68e137a81","./grammar-mastery.js":"0945df933ef465a8bfc0","./grammar-mastery.css":"7a3fac53a80585828d02","./studio-connections.js":"ae967c4b6e949c045adc","./course-pathway.js":"a6ab708177d973df3384","./course-pathway.css":"f8d772c94bf0c9bd07f4","./assessment.js":"4a1a94de186cd8595895","./assessment.css":"523f18d3eb4ac088ad42","./missions.js":"80a1786e632f388bacf3","./missions.css":"d9b47f929d9621b744ec","./grammar-syllabus.js":"756f539153033ed49110","./teaching-studio.js":"d61de2ceb0308c562bb8","./teaching-studio.css":"88e0eeaa72e3c06b8a96","./study-director.js":"fd34037839f70d2bff67","./study-workspace.css":"3770a234111fc51b859f","./studio-layers.css":"d2ec51449125202cb144","./studio-layers.js":"35efc5b39853b63b1903","./studio-network.js":"5e733daca91c4322a591","./studio-shell.css":"4155e1336660b9735933","./studio-path.js":"57c0579a638d7a387de0","./assets/learning-orbit.svg":"c7a51bc785204157bb6b","./grammar-lab.js":"455e1dba88c0275e2111","./word-links.js":"56f6047a126c55c5cdd0","./style.css":"a693d53d345d0749da3a","./boot.js":"1fa45f55e96483dd983b","./app.js":"6b08950c1a107ff94285","./ai-worker.js":"5a4df8a781fc4f4dd698","./backup.js":"5c6a1dbe24d6a5a0e065","./grammar.js":"7d1e81972839b8e1fb1d","./extra-grammar.js":"c524fbb0afee78e49a7e","./advanced-grammar.js":"169b25edb4d4aa709f0a","./knowledge.js":"917667f8f259c30bf73d","./learning.js":"ceef81f89116827e3916","./dictionary.js":"88d8087b1a009f075adc","./lexicon.js":"47b2a242f102213a83d4","./review.js":"3f1c55cc8e85b7674f55","./device.js":"7b6c87e2e8a8dbc4e18d","./ui-en.js":"e1871b123270c8cf14c1","./sync.js":"d0005d9ace8925974a6b","./workbook.js":"d13ab5ac867e8bb16854","./course.js":"e90c3f657b8d725b1dc4","./coach.js":"7979907c61f03f2cdc33","./reader.js":"4868e1749ee2bde1c2fa","./workshops.js":"7eb356ed880919e81915","./extension.js":"390b6767e1ee24028c05","./session.js":"b5785831f47bc49be71a","./tutor-engine.js":"63abcb60db64998cbd65","./atlas-content.js":"c0f674e4b1d5de37eb70","./atlas.js":"75a7db27bd08678d7fb9","./experience.js":"b7754b7c781ac99362a2","./spelling.js":"c3dedeab8a7429628f6e","./spell-worker.js":"298064d2b453d7252fe2","./vendor/spelling/nspell.js":"0861a4dde950e91f7e34","./vendor/spelling/de.aff":"57fdd1b16aac2131003c","./vendor/spelling/de.dic":"b5c781a0cf6f285fb6b9","./manifest.webmanifest":"878a33cf540833c0ad7b","./assets/icon.svg":"d88b14bfc377a7b679bf","./LICENSE":"0ae0485a5bd37a63e636","./data/studio.json":"fc29bb77a4a192928d79","./sources/apertium-eng-deu.eng-deu.dix":"13183a4cb4d437208961"};
/* BUILD ASSETS END */
const CACHE=PREFIX+'shell-'+FINGERPRINT;
const assetURL=p=>{const url=new URL(p,BASE);url.searchParams.set('asset',ASSETS[p]);return url.href};
const indexURL=new URL('./index.html',BASE).href,rootURL=BASE.href;
async function verifiedAsset(request,expected){
 const response=await fetch(request,{cache:'reload'});
 if(!response.ok)throw Error('Missing app asset');
 const bytes=await response.clone().arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(digest.slice(0,20)!==expected)throw Error('Deployment asset does not match the app shell');
 return response;
}
async function installShell(){
 // Install atomically: a CDN may briefly serve stale bytes during deployment.
 // Keep the old shell active until every replacement asset has passed its digest.
 const cache=await caches.open(CACHE);
 try{
  const html=await fetch(new Request(indexURL+'?shell='+FINGERPRINT,{cache:'reload'}));
  if(!html.ok||!(await html.clone().text()).includes('fingerprint:'+JSON.stringify(FINGERPRINT)))throw Error('App HTML does not match the shell');
  await cache.put(indexURL,html.clone());await cache.put(rootURL,html);
  const items=Object.entries(ASSETS);
  for(let i=0;i<items.length;i+=5)await Promise.all(items.slice(i,i+5).map(async([p,digest])=>{
   const url=assetURL(p),response=await verifiedAsset(url,digest);
   if(p==='./assets/icon.svg')await cache.put(new URL(p,BASE).href,response.clone());
   await cache.put(url,response);
  }));
 }catch(e){await caches.delete(CACHE);throw e}
 await self.skipWaiting();
}
async function cleanOldShells(){
 // Only known caches owned by the UI. Never remove any model/runtime cache,
 // device storage, localStorage, IndexedDB or private repository contents.
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith(PREFIX+'shell-')||(k.startsWith(PREFIX)&&/^v\d+$/.test(k.slice(PREFIX.length))))).map(k=>caches.delete(k)));
}
self.addEventListener('install',e=>e.waitUntil(installShell()));
self.addEventListener('activate',e=>e.waitUntil(cleanOldShells().then(()=>self.clients.claim())));
self.addEventListener('message',e=>{
 if(e.data?.kind==='studio-shell-info')e.ports?.[0]?.postMessage({fingerprint:FINGERPRINT});
 if(e.data?.kind==='studio-clean-shell')e.waitUntil(cleanOldShells().then(()=>e.ports?.[0]?.postMessage({fingerprint:FINGERPRINT,clean:true})));
});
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
 if(r.mode==='navigate'&&(url.pathname===BASE.pathname||url.pathname===new URL(indexURL).pathname)){
  // An installed worker serves its coherent verified shell, even during a
  // Pages deployment. The boot updater activates the next complete shell.
  e.respondWith(caches.open(CACHE).then(async c=>await c.match(indexURL)||fetch(r,{cache:'reload'})));return;
 }
 // Fingerprinted assets must match exactly, not a mutable file at an old URL.
 if(url.searchParams.has('asset')&&url.pathname.startsWith(BASE.pathname)){
  const digest=url.searchParams.get('asset');
  if(/^[a-f0-9]{20}$/.test(digest)){e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||verifiedAsset(r,digest)).catch(()=>Response.error()));return}
 }
 e.respondWith(fetch(r,{cache:'reload'}).catch(()=>caches.open(CACHE).then(c=>c.match(r)).then(v=>v||Response.error())));
});
