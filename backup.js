/* Encrypted, explicit backups. Credentials and passwords never enter localStorage. */
(function(root){
 'use strict';
 const encoder=new TextEncoder(),decoder=new TextDecoder();
 const AAD=encoder.encode('deutsch-studio-backup-v1');
 function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
 function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
 async function key(password,salt){
  if(typeof password!=='string'||Array.from(password).length<6)throw Error('Das Backup-Passwort braucht mindestens 6 Zeichen.');
  if(!root.crypto?.subtle)throw Error('Web Crypto benötigt HTTPS.');
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 async function encrypt(state,password){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const k=await key(password,salt),plain=encoder.encode(JSON.stringify(state));
  if(plain.length>5000000)throw Error('Backup ist zu groß.');
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},k,plain);
  return {format:'deutsch-studio-backup-v1',salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ciphertext))};
 }
 async function decrypt(envelope,password){
  if(!envelope||envelope.format!=='deutsch-studio-backup-v1'||typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>7000000)throw Error('Unbekanntes Backup-Format.');
  const salt=bytes(envelope.salt),iv=bytes(envelope.iv);
  if(salt.length!==16||iv.length!==12)throw Error('Ungültiges Backup.');
  const k=await key(password,salt);
  let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD},k,bytes(envelope.ciphertext))}catch(_){throw Error('Passwort falsch oder Backup beschädigt.')}
  return JSON.parse(decoder.decode(plain));
 }
 async function request(url,token,options={}){
  const res=await fetch('https://api.github.com'+url,{...options,cache:'no-store',credentials:'omit',headers:{
   Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',
   ...(options.body?{'Content-Type':'application/json'}:{})}});
  if(res.status===404&&options.allowMissing)return null;
  if(!res.ok){if(res.status===409||res.status===422)throw Error('GitHub-Konflikt. Bitte erneut versuchen.');
   throw Error('GitHub-Fehler '+res.status+'. Token und Rechte prüfen.')}
  return res.json();
 }
 function normalizeRepo(repo){
  repo=String(repo||'').trim();
  if(/^https:\/\/github\.com\//i.test(repo))repo=repo.replace(/^https:\/\/github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/i,'');
  if(!/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repo)||repo.includes('..'))throw Error('Enter a GitHub repository as owner/name or its https://github.com/owner/name URL.');
  return repo;
 }
 async function repoInfo(repo,token){
  if(!/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(repo)||repo.includes('..'))throw Error('Repository als Besitzer/Name eingeben.');
  if(!token)throw Error('GitHub-Token eingeben.');
  const info=await request('/repos/'+repo,token);
  if(info.private!==true)throw Error('Nur private Backup-Repositories sind erlaubt.');
  if(!info.default_branch)throw Error('Das private Repository braucht einen initialen Commit.');
  return info;
 }
 // The authenticated GitHub numeric ID is stable across username changes.
 async function userInfo(token){
  const u=await request('/user',token);
  if(!Number.isSafeInteger(u.id)||u.id<=0)throw Error('GitHub-Konto konnte nicht geprüft werden.');
  return {id:u.id,login:u.login};
 }
 const validProfileId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
 function userFile(id,profileId){
  if(profileId==null)return '/contents/users/'+id+'/progress.enc.json';
  if(!validProfileId(profileId))throw Error('Ungültige Profil-ID.');
  return '/contents/users/'+id+'/profiles/'+profileId.toLowerCase()+'/progress.enc.json';
 }
 async function existing(repo,token,branch,file){
  return request('/repos/'+repo+file+'?ref='+encodeURIComponent(branch),token,{allowMissing:true});
 }
 async function push(repo,token,password,state,profileId){
  repo=normalizeRepo(repo);
  const info=await repoInfo(repo,token),user=await userInfo(token),file=userFile(user.id,profileId);
  const old=await existing(repo,token,info.default_branch,file);
  const envelope=await encrypt(state,password);
  const content=b64(encoder.encode(JSON.stringify(envelope)));
  const body={message:'Update encrypted learning backup',content,branch:info.default_branch};
  if(old){if(old.type!=='file'||!old.sha)throw Error('Backup-Pfad ist keine Datei.');body.sha=old.sha}
  await request('/repos/'+repo+file,token,{method:'PUT',body:JSON.stringify(body)});
  return user;
 }
 async function readBackup(repo,token,password,legacy=false,profileId){
  repo=normalizeRepo(repo);
  const info=await repoInfo(repo,token),user=await userInfo(token);
  const file=legacy?'/contents/backups/progress.enc.json':userFile(user.id,profileId);
  const f=await existing(repo,token,info.default_branch,file);
  if(!f||f.type!=='file')throw Error('Kein Backup gefunden.');
  let content=f.content;
  if(!content||f.encoding!=='base64'){const blob=await request('/repos/'+repo+'/git/blobs/'+f.sha,token);content=blob.content}
  return decrypt(JSON.parse(decoder.decode(bytes(content.replace(/\s/g,'')))),password);
 }
 const pull=(repo,token,password,profileId)=>readBackup(repo,token,password,false,profileId);
 // Legacy backups are read only after an explicit user choice.
 const pullLegacy=(repo,token,password)=>readBackup(repo,token,password,true);
 // Conditional sync uses GitHub's blob SHA to prevent overwriting concurrent edits.
 async function syncRead(repo,token,password,profileId,recovery=false){
  repo=normalizeRepo(repo);
  const info=await repoInfo(repo,token),user=await userInfo(token);
  const f=await existing(repo,token,info.default_branch,userFile(user.id,profileId));
  if(!f)return {user,sha:null,state:null};
  if(f.type!=='file'||!f.sha)throw Error('Backup-Pfad ist keine Datei.');
  let content=f.content;
  if(!content||f.encoding!=='base64')content=(await request('/repos/'+repo+'/git/blobs/'+f.sha,token)).content;
  const envelope=JSON.parse(decoder.decode(bytes(content.replace(/\s/g,''))));
  if(recovery&&!envelope.recovery)throw Error('No recovery key was configured for this backup.');
  const state=await decrypt(recovery?envelope.recovery:envelope,password);
  let recoveryKey=null;
  if(!recovery&&envelope.recoveryKeyWrapped)recoveryKey=(await decrypt(envelope.recoveryKeyWrapped,password)).key;
  if(recovery)recoveryKey=password;
  return {user,sha:f.sha,state,recoveryKey};
 }
 async function syncWrite(repo,token,password,state,expectedSha,profileId,recoveryKey){
  repo=normalizeRepo(repo);
  const info=await repoInfo(repo,token),user=await userInfo(token);
  const envelope=await encrypt(state,password);
  if(recoveryKey){
   envelope.recovery=await encrypt(state,recoveryKey);
   envelope.recoveryKeyWrapped=await encrypt({key:recoveryKey},password);
  }
  const body={message:'Sync encrypted learning progress',content:b64(encoder.encode(JSON.stringify(envelope))),branch:info.default_branch};
  if(expectedSha)body.sha=expectedSha;
  const result=await request('/repos/'+repo+userFile(user.id,profileId),token,{method:'PUT',body:JSON.stringify(body)});
  if(!result.content?.sha)throw Error('GitHub hat keine Datei-ID zurückgegeben.');
  return {user,sha:result.content.sha};
 }
 async function listProfiles(repo,token){
  repo=normalizeRepo(repo);
  await repoInfo(repo,token);const user=await userInfo(token);
  const items=await request('/repos/'+repo+'/contents/users/'+user.id+'/profiles',token,{allowMissing:true});
  if(items&&!Array.isArray(items))throw Error('Invalid profile directory.');
  return (items||[]).filter(x=>x.type==='dir'&&validProfileId(x.name)).map(x=>x.name);
 }
 const api={normalizeRepo,listProfiles,encrypt,decrypt,push,pull,pullLegacy,userInfo,syncRead,syncWrite,validProfileId};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasBackup=api;
})(typeof globalThis!=='undefined'?globalThis:this);
