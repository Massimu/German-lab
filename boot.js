/* Coherent, verified PWA shell updates; private data is never cleared. */
(async()=>{
 const body=document.getElementById('st-body'),fingerprint=StudioAssets.fingerprint,base=new URL('./',document.baseURI);
 let registration,available=null,checking=false,reloading=false,booting=true;
 async function descriptor(timeout=3500){
  if(!navigator.onLine)return null;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const url=new URL('./deployment.json',base);url.searchParams.set('ts',Date.now());
   const r=await fetch(url,{cache:'no-store',signal:controller.signal});
   if(!r.ok)return null;const x=await r.json();return /^[a-f0-9]{64}$/.test(x.fingerprint)?x.fingerprint:null;
  }catch(_){return null}finally{clearTimeout(timer)}
 }
 async function shellMessage(kind,timeout=1400){
  const sw=navigator.serviceWorker?.controller;if(!sw||typeof MessageChannel==='undefined')return null;
  return new Promise(resolve=>{const c=new MessageChannel(),timer=setTimeout(()=>{c.port1.close();resolve(null)},timeout);
   c.port1.onmessage=e=>{clearTimeout(timer);c.port1.close();resolve(e.data)};try{sw.postMessage({kind},[c.port2])}catch(_){clearTimeout(timer);c.port1.close();resolve(null)}});
 }
 function notify(next){
  available=next;
  const addNotice=(container)=>{
   if(!container||container.querySelector('[data-studio-update]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.studioUpdate='1';b.className='update-banner';
   b.textContent='New design available — refresh app';
   b.onclick=async()=>{b.disabled=true;b.textContent='Preparing the new design…';try{await refresh()}catch(e){b.disabled=false;b.textContent=e.message||'Update unavailable — try again online'}};
   container.prepend(b);
  };
  addNotice(document.getElementById('studio'));addNotice(document.querySelector('dialog[open]'));
 }
 async function refresh(){
  if(reloading)return false;
  if(!navigator.onLine){throw Error('Reconnect to refresh the app.')}
  reloading=true;
  try{
   if(window.flushStudioProfile&&!(await window.flushStudioProfile()))throw Error('Save progress, then retry update');
   const target=await descriptor()||available||fingerprint;
   try{await registration?.update()}catch(_){}
   // Give a new verified worker time to activate. Do not remove the working
   // shell if the network is unavailable during the update.
   let info=await shellMessage('studio-shell-info',700);
   if(info&&info.fingerprint!==target)for(let i=0;i<8;i++){
    await new Promise(resolve=>setTimeout(resolve,350));info=await shellMessage('studio-shell-info',500);
    if(info?.fingerprint===target)break;
   }
   if(info?.fingerprint===target)await shellMessage('studio-clean-shell',1000);
   else if(info&&target!==fingerprint){reloading=false;notify(target);throw Error('New files are still updating — tap to retry')}
   // No storage clearing, unregistering, or resetting the account. A fresh
   // navigation preserves the same origin, profile, route and downloaded AI.
   const url=new URL('./',base);url.searchParams.set('refresh',Date.now());
   location.replace(url.href);return true;
  }catch(e){reloading=false;throw e}
 }
 window.StudioRefresh=async()=>{try{return await refresh()}catch(e){alert(e.message);return false}};
 async function check(){
  if(checking||reloading||!navigator.onLine)return;checking=true;
  try{
   const next=await descriptor();
   if(next&&next!==fingerprint){
    notify(next);try{await registration?.update()}catch(_){}
    // Automatic refresh is limited to the idle dashboard, never a lesson,
    // draft, active quiz, review, AI job or profile dialog.
    if(!booting&&document.visibilityState==='visible'&&window.studioCanAutoRefresh?.()){
     const info=await shellMessage('studio-shell-info',700);
     if(info?.fingerprint===next)try{
      if(sessionStorage.getItem('studio-shell-refresh')!==next){
       sessionStorage.setItem('studio-shell-refresh',next);await refresh();
      }
     }catch(_){}
    }
   }
  }finally{checking=false}
 }
 if('serviceWorker' in navigator&&isSecureContext){
  navigator.serviceWorker.addEventListener('controllerchange',()=>check());
  try{registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})}catch(_){}
  addEventListener('online',check);addEventListener('focus',check);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
  setInterval(check,120000);
  new MutationObserver(()=>{if(available)notify(available)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  // During a fresh launch, before any exercise, credentials or profile is
  // loaded, switch automatically if the new verified worker already controls
  // this page. One guard per target prevents a reload loop.
  const next=await descriptor(2000);
  if(next&&next!==fingerprint){
   const info=await shellMessage('studio-shell-info',700);
   try{
    if(info?.fingerprint===next&&sessionStorage.getItem('studio-shell-refresh')!==next){
     sessionStorage.setItem('studio-shell-refresh',next);await refresh();return;
    }
   }catch(_){}
   notify(next);registration?.update().catch(()=>{});
  }
 }
 try{
  const res=await fetch(StudioAssets.asset('./data/studio.json'));if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();
  if(!Array.isArray(data.levels)||!data.vocab||!Array.isArray(data.grammar)||!Array.isArray(data.reading)||!Array.isArray(data.starter))throw Error('Invalid learning data');
  window.STUDIO_DATA=data;
  const script=document.createElement('script');script.src=StudioAssets.asset('./app.js');
  script.onerror=()=>{body.textContent='The app could not load. Reopen Deutsch Studio online.'};
  document.body.append(script);
 }catch(e){body.textContent='Learning data could not be loaded. Check your connection and reopen the app.';}
 booting=false;check();
})();
