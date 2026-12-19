/* Load the versioned databases before starting the application. */
(async()=>{
 const body=document.getElementById('st-body'),levels=['A1','A2','B1','B2','C1','C2'];
 async function load(path){const r=await fetch('./data/'+path+'.json');if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
 try{
  const [vocabRows,grammar,reading,starter]=await Promise.all([
   Promise.all(levels.map(l=>load('vocab-'+l))),load('grammar'),load('reading'),load('starter')
  ]);
  if(!vocabRows.every(Array.isArray)||![grammar,reading,starter].every(Array.isArray))throw Error('Ungültige Lerndaten');
  window.STUDIO_DATA={levels,vocab:Object.fromEntries(levels.map((l,i)=>[l,vocabRows[i]])),grammar,reading,starter};
  const script=document.createElement('script');script.src='./app.js';
  script.onerror=()=>{body.textContent='Die Anwendung konnte nicht geladen werden. Bitte neu laden.'};
  document.body.append(script);
 }catch(e){body.textContent='Lerndaten konnten nicht geladen werden. Bitte Internetverbindung prüfen und neu laden.';}
 if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
