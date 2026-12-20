/* Opt-in encrypted GitHub sync. A private repository and a scoped token are required.
   Browser timers run only while the app is active. Conflicting edits never auto-overwrite. */
(function(root){
'use strict';
const CONFIG='deutsch-studio-sync-v1:', META='deutsch-studio-sync-meta-v1:';
const copy=x=>JSON.parse(JSON.stringify(x));
async function digest(x){
 const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(x)));
 return Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
}
function decision(localHash,baseHash,remoteSha,baseSha){
 const localChanged=localHash!==baseHash,remoteChanged=remoteSha!==baseSha;
 if(localChanged&&remoteChanged)return 'conflict';
 if(remoteChanged)return 'pull';
 if(localChanged)return 'push';
 return 'current';
}
function create({id,password,getState,valid,apply,onStatus}){
 let config=null,active=true,running=false,again=false,timer=null,interval=null,firstPending=0,status='Nicht eingerichtet',conflict=false;
 const set=(s,c=false)=>{status=s;conflict=c;onStatus(s,c,!!config)};
 function meta(){try{return JSON.parse(localStorage.getItem(META+id))||{}}catch(_){return {}}}
 function baseline(sha,hash){localStorage.setItem(META+id,JSON.stringify({sha,hash}))}
 async function store(c){
  let enc=await AtlasBackup.encrypt(c,password);
  localStorage.setItem(CONFIG+id,JSON.stringify(enc));config=c;
 }
 function schedule(){
  if(!active||!config)return;
  if(!firstPending)firstPending=Date.now();
  clearTimeout(timer);
  timer=setTimeout(()=>{firstPending=0;run()},Math.min(5000,Math.max(0,30000-(Date.now()-firstPending))));
 }
 async function run(force){
  if(!active||!config)return;
  if(running){again=true;return}
  if(!navigator.onLine){set('Offline · lokal gespeichert');return}
  running=true;set('Synchronisiere …');
  try{
   const snapshot=copy(getState()),hash=await digest(snapshot),m=meta();
   const remote=await AtlasBackup.syncRead(config.repo,config.token,password,config.profileId);
   if(!active)return;
   if(remote.state&&!valid(remote.state))throw Error('Ungültiger Fortschritt auf GitHub.');
   let action=force==='local'?'push':force==='remote'?'pull':decision(hash,m.hash,remote.sha,m.sha);
   if(action==='conflict'){set('Konflikt · beide Geräte wurden geändert. Bitte auswählen.',true);return}
   if(action==='pull'){
    if(!remote.state){set('Remote-Datei fehlt · bitte Konflikt prüfen.',true);return}
    if(await digest(getState())!==hash){again=true;return}
    await apply(copy(remote.state));if(!active)return;
    baseline(remote.sha,await digest(remote.state));
   }else if(action==='push'){
    if(!active)return;
    const saved=await AtlasBackup.syncWrite(config.repo,config.token,password,snapshot,remote.sha,config.profileId,config.recoveryKey);
    if(!active)return;baseline(saved.sha,hash);
    if(await digest(getState())!==hash)again=true;
   }
   set('Synchronisiert · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
  }catch(e){if(active)set('Sync fehlgeschlagen: '+e.message+' · lokal gespeichert.',conflict)}
  finally{running=false;if(again&&active){again=false;schedule()}}
 }
 async function start(){
  try{
   let raw=localStorage.getItem(CONFIG+id);
   if(raw){config=await AtlasBackup.decrypt(JSON.parse(raw),password);if(active){set('Sync eingerichtet');await run()}}
   else set('Nicht eingerichtet');
  }catch(e){if(active)set('Sync-Einstellungen konnten nicht entsperrt werden.')}
  if(active)interval=setInterval(()=>run(),300000);
 }
 // Initial connection never replaces an existing remote backup without an explicit choice.
 async function inspect(repo,token,profileId){return AtlasBackup.syncRead(repo,token,password,profileId)}
 function newRecoveryKey(){return Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('')}
 async function enableRecovery(){
  if(!config||running)throw Error('Sync is not ready.');
  if(config.recoveryKey)return config.recoveryKey;
  await run();
  if(conflict||!config)throw Error('Resolve sync conflicts first.');
  const c=config,remote=await AtlasBackup.syncRead(c.repo,c.token,password,c.profileId);
  if(!remote.state||await digest(remote.state)!==await digest(getState()))throw Error('Sync the latest progress first.');
  const recoveryKey=newRecoveryKey();
  const saved=await AtlasBackup.syncWrite(c.repo,c.token,password,remote.state,remote.sha,c.profileId,recoveryKey);
  await store({...c,recoveryKey});baseline(saved.sha,await digest(remote.state));return recoveryKey;
 }
 async function connect(repo,token,choice,profileId=id,initialRecoveryKey=null){
  if(running)throw Error('Sync läuft bereits.');
  const remote=await inspect(repo,token,profileId);
  if(remote.state&&!valid(remote.state))throw Error('Ungültiger Fortschritt auf GitHub.');
  if(remote.state&&choice!=='remote')throw Error('Vorhandenes Backup zuerst ausdrücklich übernehmen.');
  if(!active)throw Error('Profil gesperrt.');
  if(remote.state){await apply(copy(remote.state));baseline(remote.sha,await digest(remote.state));}
  else{
   const snap=copy(getState()),hash=await digest(snap);
   const saved=await AtlasBackup.syncWrite(repo,token,password,snap,null,profileId,initialRecoveryKey);baseline(saved.sha,hash);
  }
  await store({repo,token,profileId,recoveryKey:remote.recoveryKey||initialRecoveryKey||null});set('Synchronisiert');schedule();
 }
 // Move an older account-wide backup into this profile's folder. Keep the old file.
 async function migrate(){
  if(!active||!config||config.profileId||running)throw Error('Migration derzeit nicht möglich.');
  await run();
  if(!active||!config||conflict)throw Error('Zuerst den Sync-Konflikt lösen.');
  const c=config,old=await inspect(c.repo,c.token,null);
  if(!old.state||await digest(old.state)!==await digest(getState()))throw Error('Lokaler und alter GitHub-Stand stimmen nicht überein.');
  const target=await inspect(c.repo,c.token,id);
  if(target.sha)throw Error('Dieser Profilordner existiert bereits. Bitte neu verbinden.');
  if(!active)throw Error('Profil gesperrt.');
  const saved=await AtlasBackup.syncWrite(c.repo,c.token,password,old.state,null,id);
  if(!active)throw Error('Profil gesperrt.');
  await store({...c,profileId:id});baseline(saved.sha,await digest(old.state));
  set('Profilordner eingerichtet');schedule();
 }
 function disconnect(){clearTimeout(timer);localStorage.removeItem(CONFIG+id);localStorage.removeItem(META+id);config=null;set('Nicht eingerichtet')}
 function close(){active=false;clearTimeout(timer);clearInterval(interval);config=null}
 return {start,schedule,run,inspect,connect,migrate,enableRecovery,get repo(){return config?.repo||null},get recoveryKey(){return config?.recoveryKey||null},disconnect,close,get profileId(){return config?.profileId||null},get status(){return status},get configured(){return !!config},get conflict(){return conflict}};
}
const api={create,decision,digest};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSync=api;
})(globalThis);
