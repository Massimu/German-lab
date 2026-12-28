/* Password-free transport for an already authorized GitHub connection.
   The random key and encrypted package must travel separately. Neither is stored. */
(function(root){
'use strict';
const TTL=30*60*1000, aad=new TextEncoder().encode('deutsch-studio-device-pairing-v1');
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const encode=b=>btoa(Array.from(b,x=>String.fromCharCode(x)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function decode(s){
 if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Invalid pairing package.');
 return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
}
function validate(c){
 if(!c||typeof c.repo!=='string'||!/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]{1,100}$/i.test(c.repo)||c.repo.includes('..')
  ||typeof c.token!=='string'||!/^[^\s]{1,512}$/.test(c.token)
  ||typeof c.profileId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c.profileId))
  throw Error('Invalid private connection.');
 return {repo:c.repo,token:c.token,profileId:c.profileId};
}
async function keyFrom(bytes){return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])}
async function create(connection,now=Date.now()){
 const c=validate(connection),raw=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await keyFrom(raw);
 const data=new TextEncoder().encode(JSON.stringify({...c,issuedAt:now,expiresAt:now+TTL}));
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},key,data);
 const pairingKey=hex(raw).match(/.{1,4}/g).join('-');
 return {package:'DS1.'+encode(iv)+'.'+encode(new Uint8Array(encrypted)),key:pairingKey};
}
async function open(bundle,pairingKey,now=Date.now()){
 let payload;
 try{
  if(typeof bundle!=='string'||bundle.length>8192||typeof pairingKey!=='string')throw Error();
  const parts=bundle.trim().split('.'),h=pairingKey.replace(/[\s-]/g,'');
  if(parts.length!==3||parts[0]!=='DS1'||!/^[0-9a-f]{32}$/i.test(h))throw Error();
  const iv=decode(parts[1]),cipher=decode(parts[2]);
  if(iv.length!==12||cipher.length<16)throw Error();
  const key=await keyFrom(Uint8Array.from(h.match(/../g),x=>parseInt(x,16)));
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad},key,cipher);
  payload=JSON.parse(new TextDecoder().decode(plain));
 }catch(_){throw Error('Pairing key or package is invalid.')}
 if(!Number.isSafeInteger(payload.issuedAt)||!Number.isSafeInteger(payload.expiresAt)||payload.expiresAt-payload.issuedAt!==TTL||now<payload.issuedAt-300000||now>=payload.expiresAt)
  throw Error('Pairing package expired. Create a new one on the signed-in device.');
 return validate(payload);
}
const api={create,open};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioPairing=api;
})(globalThis);
