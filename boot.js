/* Load one consistent application release and safely update installed copies. */
(async()=>{
 const body=document.getElementById('st-body'),version=StudioRelease.version;
 let registration,available=null,checking=false;
 const base=new URL('./',document.baseURI);
 function notify(next){
  available=next;
  // Dialogs are in the browser's top layer. Put a second notice INSIDE the
  // active dialog, so a locked profile or registration never hides the update.
  const target=document.querySelector('dialog[open]');
  const button=(container,cls)=>{
   if(!container||container.querySelector('[data-studio-update]'))return;
   const b=document.createElement('button');b.type='button';b.dataset.studioUpdate='1';b.className=cls;
   b.textContent='Update available · '+available+' — reload safely';
   b.onclick=async()=>{
    b.disabled=true;
    try{
     if(window.flushStudioProfile&&!(await window.flushStudioProfile()))throw Error('Local progress has not been saved.');
     // A fresh URL avoids a cached legacy navigation and retains this origin's
     // private profiles, encrypted credentials, and separately cached AI model.
     const nextURL=new URL('./',base);nextURL.searchParams.set('release',available);nextURL.searchParams.set('refresh',Date.now());
     location.replace(nextURL.href);
    }catch(e){b.disabled=false;b.textContent='Save progress, then retry update';}
   };
   container.prepend(b);
  };
  button(document.getElementById('studio'),'update-banner');
  button(target,'update-banner');
 }
 async function check(){
  if(checking||!navigator.onLine)return;checking=true;
  try{
   // A changing query prevents even legacy workers or HTTP caches from
   // returning an obsolete release descriptor.
   const url=new URL('./release.json',base);url.searchParams.set('ts',Date.now());
   const r=await fetch(url,{cache:'no-store'});if(r.ok){const x=await r.json();if(/^v[0-9]+$/.test(x.version)&&Number(x.version.slice(1))>Number(version.slice(1)))notify(x.version)}
  }catch(_){/* Offline mode keeps using the fully cached release. */}
  finally{checking=false}
  registration?.update().catch(()=>{});
 }
 if('serviceWorker' in navigator&&isSecureContext){
  navigator.serviceWorker.addEventListener('controllerchange',()=>check());
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{registration=reg;check()}).catch(()=>{});
  addEventListener('online',check);addEventListener('focus',check);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
  setInterval(check,300000);
  // When the user opens a dialog after an update has been detected, it should
  // still be possible to see and use the update action.
  new MutationObserver(()=>{if(available)notify(available)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 }
 try{
  const res=await fetch(StudioRelease.asset('./data/studio.json'));if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();
  if(!Array.isArray(data.levels)||!data.vocab||!Array.isArray(data.grammar)||!Array.isArray(data.reading)||!Array.isArray(data.starter))throw Error('Invalid learning data');
  window.STUDIO_DATA=data;
  const script=document.createElement('script');script.src=StudioRelease.asset('./app.js');
  script.onerror=()=>{body.textContent='The app could not load. Reopen the current release online.'};
  document.body.append(script);
 }catch(e){body.textContent='Learning data could not be loaded. Check your connection and reopen the app.';}
 check();
})();
