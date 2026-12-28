/* Opt-in encrypted GitHub sync. A private repository and a scoped token are required.
   Browser timers run only while the app is active. Conflicting edits never auto-overwrite. */
(function(root){
'use strict';
const pairing=typeof module!=='undefined'&&module.exports?require('./device-pairing.js'):root.StudioPairing;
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
function mergeProgress(local,remote){
 const merged=copy(local),key=e=>e.eventId||JSON.stringify([e.skill,e.id,e.at,e.ok]);
 merged.events=[...new Map([...remote.events,...local.events].map(e=>[key(e),e])).values()].sort((a,b)=>a.at-b.at).slice(-20000);
 merged.cards={...remote.cards};for(const [id,c] of Object.entries(local.cards||{})){const other=merged.cards[id];if(!other||(c.last||0)>=(other.last||0))merged.cards[id]=c;}
 merged.saved={...remote.saved,...local.saved};merged.customWords={...remote.customWords,...local.customWords};
 merged.mistakes={...remote.mistakes,...local.mistakes};const latest=new Map();for(const e of merged.events)if(e.mode!=='review')latest.set(e.skill+'|'+e.id,e);
 for(const [k,e] of latest)if(e.ok)delete merged.mistakes[k];else{const m=merged.mistakes[k];if(!m)merged.mistakes[k]={skill:e.skill,id:e.id,expected:'Review this activity',at:e.at};}
 merged.aiUses=Math.max(local.aiUses||0,remote.aiUses||0);return merged;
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
   let action=force==='merge'?'merge':force==='local'?'push':force==='remote'?'pull':decision(hash,m.hash,remote.sha,m.sha);
   // All copies belong to the same validated profile. Learning history is
   // additive: never let an older device or recovered revision erase activity.
   if(!remote.state&&m.sha){set('Remote backup is missing. Reconnect or restore from history; local progress was kept.',true);return}
   if(remote.state&&action!=='current'){
    if(await digest(getState())!==hash){again=true;return}
    const merged=action==='pull'?mergeProgress(remote.state,snapshot):mergeProgress(snapshot,remote.state);
    if(!valid(merged))throw Error('Combined progress exceeds the supported profile limits.');
    const mergedHash=await digest(merged),remoteHash=await digest(remote.state);
    // Persist the union before uploading, then protect later local changes
    // with an optimistic digest check. GitHub enforces the remote blob SHA.
    if(mergedHash!==hash){await apply(merged);if(!active)return}
    if(await digest(getState())!==mergedHash){again=true;return}
    let sha=remote.sha;
    if(mergedHash!==remoteHash){const saved=await AtlasBackup.syncWrite(config.repo,config.token,password,merged,remote.sha,config.profileId,config.recoveryKey);sha=saved.sha;}
    if(!active)return;baseline(sha,mergedHash);
    if(await digest(getState())!==mergedHash)again=true;
   }else if(!remote.state&&action!=='current'){
    const saved=await AtlasBackup.syncWrite(config.repo,config.token,password,snapshot,null,config.profileId,config.recoveryKey);
    if(!active)return;baseline(saved.sha,hash);if(await digest(getState())!==hash)again=true;
   }
   set('Synchronisiert · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
  }catch(e){if(active)set('Sync fehlgeschlagen: '+e.message+' · lokal gespeichert.',conflict)}
  finally{running=false;if(again&&active){again=false;schedule()}}
 }
 async function start(){
  try{
   let raw=localStorage.getItem(CONFIG+id);
   if(raw){const c=await AtlasBackup.decrypt(JSON.parse(raw),password);if(!AtlasBackup.validProfileId(c.profileId)){set('Reconnect your private repository');return}config=c;if(active){set('Sync eingerichtet');await run()}}
   else set('Nicht eingerichtet');
  }catch(e){if(active)set('Sync-Einstellungen konnten nicht entsperrt werden.')}
  if(active)interval=setInterval(()=>run(),300000);
 }
 // Initial connection never replaces an existing remote backup without an explicit choice.
 async function inspect(repo,token,profileId){return AtlasBackup.syncRead(repo,token,password,profileId)}
 async function history(page=1){if(!config)throw Error('Connect your private repository first.');return AtlasBackup.listRevisions(config.repo,config.token,config.profileId,page)}
 async function historical(sha,secret=null,recovery=false){
  if(!config)throw Error('Connect your private repository first.');
  const x=await AtlasBackup.readRevision(config.repo,config.token,secret||password,config.profileId,sha,recovery);
  if(!valid(x))throw Error('The previous backup is not compatible.');return x;
 }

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
  if(remote.state&&!['remote','merge'].includes(choice))throw Error('Confirm combining the existing backup first.');
  if(!active)throw Error('Profil gesperrt.');
  if(remote.state){const current=copy(getState()),combined=mergeProgress(current,remote.state);if(!valid(combined))throw Error('Combined progress is invalid.');await apply(combined);baseline(remote.sha,await digest(remote.state));}
  else{
   const snap=copy(getState()),hash=await digest(snap);
   const saved=await AtlasBackup.syncWrite(repo,token,password,snap,null,profileId,initialRecoveryKey);baseline(saved.sha,hash);
  }
  await store({repo,token,profileId,recoveryKey:remote.recoveryKey||initialRecoveryKey||null});set('Synchronisiert');schedule();
 }
 async function exportPairing(){
  if(!active||!config)throw Error('Unlock and connect your private profile first.');
  return pairing.create({repo:config.repo,token:config.token,profileId:config.profileId});
 }
 function disconnect(){clearTimeout(timer);localStorage.removeItem(CONFIG+id);localStorage.removeItem(META+id);config=null;set('Nicht eingerichtet')}
 function close(){active=false;clearTimeout(timer);clearInterval(interval);config=null}
 return {start,schedule,run,inspect,connect,enableRecovery,history,historical,exportPairing,get repo(){return config?.repo||null},get recoveryKey(){return config?.recoveryKey||null},disconnect,close,get profileId(){return config?.profileId||null},get status(){return status},get configured(){return !!config},get conflict(){return conflict}};
}
const api={create,decision,digest,mergeProgress};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSync=api;
})(globalThis);
