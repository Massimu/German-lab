/* Load the versioned learning database before starting the application. */
(async()=>{
 const body=document.getElementById('st-body');
 try{
  const res=await fetch('./data/studio.json');if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();
  if(!Array.isArray(data.levels)||!data.vocab||!Array.isArray(data.grammar)||!Array.isArray(data.reading)||!Array.isArray(data.starter))throw Error('Ungültige Lerndaten');
  window.STUDIO_DATA=data;
  const script=document.createElement('script');script.src='./app.js';
  script.onerror=()=>{body.textContent='Die Anwendung konnte nicht geladen werden. Bitte neu laden.'};
  document.body.append(script);
 }catch(e){body.textContent='Lerndaten konnten nicht geladen werden. Bitte Internetverbindung prüfen und neu laden.';}
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
