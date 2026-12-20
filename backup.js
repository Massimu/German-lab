/* Encrypted progress backups. Tokens are stored only inside encrypted local envelopes. */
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
 // The local unlocked session derives its key once, then uses a new random
 // AES-GCM IV for every checkpoint. Exported/GitHub backups still use a fresh salt.
 async function createLocalCipher(password,existing=null){
  const salt=existing?.salt?bytes(existing.salt):crypto.getRandomValues(new Uint8Array(16));
  if(salt.length!==16)throw Error('Invalid local backup salt.');
  const k=await key(password,salt);
  return {async encrypt(state){
   const iv=crypto.getRandomValues(new Uint8Array(12)),plain=encoder.encode(JSON.stringify(state));
   if(plain.length>5000000)throw Error('Backup ist zu groß.');
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},k,plain);
   return {format:'deutsch-studio-backup-v1',salt:b64(salt),iv:b64(iv),ciphertext:b64(new Uint8Array(ciphertext))};
  }};
 }
 async function encrypt(state,password){return (await createLocalCipher(password)).encrypt(state)}
 async function decrypt(envelope,password){
  if(!envelope||envelope.format!=='deutsch-studio-backup-v1'||typeof envelope.ciphertext!=='string'||envelope.ciphertext.length>7000000)throw Error('Unbekanntes Backup-Format.');
  const salt=bytes(envelope.salt),iv=bytes(envelope.iv);
  if(salt.length!==16||iv.length!==12)throw Error('Ungültiges Backup.');
  const k=await key(password,salt);
  let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:AAD},k,bytes(envelope.ciphertext))}catch(_){throw Error('Passwort falsch oder Backup beschädigt.')}
  return JSON.parse(decoder.decode(plain));
 }
 // Keep credentials out of errors and distinguish the actual failed API operation.
 async function request(url,token,options={}){
  const {allowMissing=false,stage='GitHub request',...fetchOptions}=options;
  let res;
  try{
   res=await fetch('https://api.github.com'+url,{...fetchOptions,cache:'no-store',credentials:'omit',headers:{
    Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',
    ...(fetchOptions.body?{'Content-Type':'application/json'}:{})}});
  }catch(_){throw Error(stage+': could not reach GitHub. Check your internet connection and try again.')}
  if(res.status===404&&allowMissing)return null;
  if(!res.ok){
   let message='';try{message=String((await res.json()).message||'').split(token).join('[redacted]').replace(/(?:github_pat_|ghp_|gho_|ghu_|ghs_|ghr_)[A-Za-z0-9_]+/g,'[redacted]').slice(0,350)}catch(_){}
   const header=name=>res.headers?.get?.(name);
   let hint='Check the repository and token.';
   if(res.status===401)hint='Token is invalid, expired or revoked. Generate a new fine-grained token.';
   else if(res.status===403||res.status===429){
    if(res.status===429||header('x-ratelimit-remaining')==='0'||/rate limit|abuse/i.test(message))hint='GitHub is rate limiting requests. Wait and retry later.';
    else hint='Check token Resource owner, selected private repository, and Repository permissions → Contents → Read and write (Metadata: read).';
   }else if(res.status===404)hint='Repository or file not found. Make sure the token includes this private repository and the default branch has an initial README commit.';
   else if(res.status===409)hint='GitHub conflict. Ensure the repository has an initial commit, then retry.';
   else if(res.status===422)hint='GitHub rejected the request. Check branch rules or concurrent writes and retry.';
   throw Error(stage+' (GitHub '+res.status+')'+(message?': '+message+'.':'.')+' '+hint);
  }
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
  const info=await request('/repos/'+repo,token,{stage:'Verify private repository'});
  if(info.private!==true)throw Error('Nur private Backup-Repositories sind erlaubt.');
  if(!info.default_branch)throw Error('Das private Repository braucht einen initialen Commit.');
  return info;
 }
 // The authenticated GitHub numeric ID is stable across username changes.
 async function userInfo(token){
  const u=await request('/user',token,{stage:'Verify GitHub account'});
  if(!Number.isSafeInteger(u.id)||u.id<=0)throw Error('GitHub-Konto konnte nicht geprüft werden.');
  return {id:u.id,login:u.login};
 }
 const validProfileId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
 function userFile(id,profileId){
  if(!validProfileId(profileId))throw Error('Ungültige Profil-ID.');
  return '/contents/users/'+id+'/profiles/'+profileId.toLowerCase()+'/progress.enc.json';
 }
 async function existing(repo,token,branch,file){
  return request('/repos/'+repo+file+'?ref='+encodeURIComponent(branch),token,{allowMissing:true,stage:'Read encrypted progress'});
 }
 // GitHub commits already retain encrypted progress revisions. Browse metadata
 // and decrypt only the chosen revision, in the learner's own browser.
 async function listRevisions(repo,token,profileId,page=1){
  repo=normalizeRepo(repo);const info=await repoInfo(repo,token),user=await userInfo(token);
  const path=userFile(user.id,profileId).replace(/^\/contents\//,'');
  const list=await request('/repos/'+repo+'/commits?sha='+encodeURIComponent(info.default_branch)+'&path='+encodeURIComponent(path)+ '&per_page=30&page='+Math.max(1,Math.floor(page)||1),token,{stage:'Find progress history'});
  if(!Array.isArray(list))throw Error('Invalid backup history.');
  return list.filter(c=>/^[a-f0-9]{40}$/i.test(c.sha)).map(c=>({sha:c.sha,date:c.commit?.committer?.date||c.commit?.author?.date||''}));
 }
 async function readRevision(repo,token,password,profileId,sha,recovery=false){
  if(!/^[a-f0-9]{40}$/i.test(sha))throw Error('Invalid backup revision.');
  repo=normalizeRepo(repo);await repoInfo(repo,token);const user=await userInfo(token);
  const f=await existing(repo,token,sha,userFile(user.id,profileId));
  if(!f||f.type!=='file')throw Error('Backup not found in this revision.');
  let content=f.content;if(!content||f.encoding!=='base64')content=(await request('/repos/'+repo+'/git/blobs/'+f.sha,token,{stage:'Read historical backup'})).content;
  const envelope=JSON.parse(decoder.decode(bytes(content.replace(/\s/g,''))));
  return decrypt(recovery?envelope.recovery:envelope,password);
 }
 // Conditional sync uses GitHub's blob SHA to prevent overwriting concurrent edits.
 async function syncRead(repo,token,password,profileId,recovery=false){
  repo=normalizeRepo(repo);
  const info=await repoInfo(repo,token),user=await userInfo(token);
  const f=await existing(repo,token,info.default_branch,userFile(user.id,profileId));
  if(!f)return {user,sha:null,state:null};
  if(f.type!=='file'||!f.sha)throw Error('Backup-Pfad ist keine Datei.');
  let content=f.content;
  if(!content||f.encoding!=='base64')content=(await request('/repos/'+repo+'/git/blobs/'+f.sha,token,{stage:'Read encrypted backup content'})).content;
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
  const result=await request('/repos/'+repo+userFile(user.id,profileId),token,{method:'PUT',body:JSON.stringify(body),stage:'Write encrypted progress'});
  if(!result.content?.sha)throw Error('GitHub hat keine Datei-ID zurückgegeben.');
  return {user,sha:result.content.sha};
 }
 async function listProfiles(repo,token){
  repo=normalizeRepo(repo);
  await repoInfo(repo,token);const user=await userInfo(token);
  const items=await request('/repos/'+repo+'/contents/users/'+user.id+'/profiles',token,{allowMissing:true,stage:'Find existing profiles'});
  if(items&&!Array.isArray(items))throw Error('Invalid profile directory.');
  return (items||[]).filter(x=>x.type==='dir'&&validProfileId(x.name)).map(x=>x.name);
 }
 // Read-only preflight; writing is verified only by the actual encrypted backup.
 async function checkConnection(repo,token){
  repo=normalizeRepo(repo);token=String(token||'').trim();
  const info=await repoInfo(repo,token),user=await userInfo(token);
  const items=await request('/repos/'+repo+'/contents?ref='+encodeURIComponent(info.default_branch),token,{stage:'Read repository contents'});
  if(!Array.isArray(items))throw Error('The repository root is not readable.');
  return {login:user.login,repo:info.full_name||repo,branch:info.default_branch};
 }
 const api={checkConnection,normalizeRepo,listProfiles,listRevisions,readRevision,createLocalCipher,encrypt,decrypt,userInfo,syncRead,syncWrite,validProfileId};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasBackup=api;
})(typeof globalThis!=='undefined'?globalThis:this);
