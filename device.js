/* Optional device trust. The password is wrapped with a non-exportable local key.
   Anyone able to use this browser profile can open the remembered learning profile. */
(function(root){
'use strict';
const DB='deutsch-studio-device-v1',STORE='device',KEY='wrapping-key',SESSION='remembered-profile';
function db(){return new Promise((resolve,reject)=>{
 const r=indexedDB.open(DB,1);
 r.onupgradeneeded=()=>r.result.createObjectStore(STORE);
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 r.onblocked=()=>reject(Error('Gerätespeicher blockiert.'));
})}
async function operation(mode,key,value){
 const d=await db();
 return new Promise((resolve,reject)=>{
  const tx=d.transaction(STORE,mode),store=tx.objectStore(STORE);
  const r=value===undefined?store.get(key):value===null?store.delete(key):store.put(value,key);
  let result;r.onsuccess=()=>result=r.result;
  tx.oncomplete=()=>{d.close();resolve(result)};
  tx.onerror=tx.onabort=()=>{d.close();reject(tx.error||Error('Gerätespeicher nicht verfügbar.'))};
 });
}
async function wrappingKey(create){
 let k=await operation('readonly',KEY);
 if(!k&&create){
  k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  await operation('readwrite',KEY,k);
 }
 return k;
}
async function remember(id,password){
 const key=await wrappingKey(true),iv=crypto.getRandomValues(new Uint8Array(12));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(id)},key,new TextEncoder().encode(password));
 await operation('readwrite',SESSION,{id,iv,ciphertext});
}
async function recall(){
 const record=await operation('readonly',SESSION);if(!record)return null;
 const key=await wrappingKey(false);if(!key)return null;
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:new TextEncoder().encode(record.id)},key,record.ciphertext);
 return {id:record.id,password:new TextDecoder().decode(bytes)};
}
async function forget(){await operation('readwrite',SESSION,null)}
const api={remember,recall,forget};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioDevice=api;
})(globalThis);
