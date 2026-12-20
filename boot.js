/* Load the local learning database and keep installed copies up to date. */
(async()=>{
 const body=document.getElementById('st-body');
 if('serviceWorker' in navigator&&location.protocol==='https:'){
  let controlled=!!navigator.serviceWorker.controller,notice=null;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(!controlled){controlled=true;return}
   if(notice)return;
   notice=document.createElement('button');notice.type='button';notice.className='update-notice';
   notice.textContent='Update bereit · Neu laden';
   notice.onclick=async()=>{
    notice.disabled=true;
    try{
     if(window.flushStudioProfile&&!(await window.flushStudioProfile()))throw Error();
     location.reload();
    }catch(_){notice.disabled=false;notice.textContent='Speichern prüfen und erneut laden'}
   };
   document.body.append(notice);
  });
  navigator.serviceWorker.register('./sw.js').then(reg=>{
   const check=()=>{if(navigator.onLine)reg.update().catch(()=>{})};
   addEventListener('online',check);
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
   setInterval(check,3600000);
  }).catch(()=>{});
 }
 try{
  const res=await fetch('./data/studio.json');if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();
  if(!Array.isArray(data.levels)||!data.vocab||!Array.isArray(data.grammar)||!Array.isArray(data.reading)||!Array.isArray(data.starter))throw Error('Ungültige Lerndaten');
  window.STUDIO_DATA=data;
  const script=document.createElement('script');script.src='./app.js';
  script.onerror=()=>{body.textContent='Die Anwendung konnte nicht geladen werden. Bitte neu laden.'};
  document.body.append(script);
 }catch(e){body.textContent='Lerndaten konnten nicht geladen werden. Bitte Internetverbindung prüfen und neu laden.';}
})();
