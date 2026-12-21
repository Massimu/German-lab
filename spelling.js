/* Private, local dictionary checking. Unknown forms are advisory, not grammar errors. */
(function(root){
'use strict';
function reviewWords(text,checker){
 const unknown=[],seen=new Set();let total=0;
 // Do not mistake URLs, email addresses, or numbers for German words.
 const source=String(text||'').replace(/https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[a-z]{2,}/giu,m=>' '.repeat(m.length));
 for(const m of source.matchAll(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)){
  const word=m[0].normalize('NFC');if(seen.has(word))continue;seen.add(word);
  if(checker.correct(word))continue;
  total++;
  if(unknown.length<12)unknown.push({word,start:m.index});
 }
 return {unknown,total,available:true};
}
let worker=null,sequence=0;
const pending=new Map();
function rejectAll(){for(const item of pending.values()){clearTimeout(item.timer);item.resolve({unknown:[],total:0,available:false})}pending.clear();worker?.terminate();worker=null}
function check(text){
 return new Promise(resolve=>{
  try{
   if(!worker){
    worker=new Worker(StudioAssets.asset('./spell-worker.js'));
    worker.onmessage=({data})=>{const job=pending.get(data.id);if(!job)return;clearTimeout(job.timer);pending.delete(data.id);job.resolve(data.result)};
    worker.onerror=rejectAll;
   }
   const id=++sequence,timer=setTimeout(rejectAll,25000);pending.set(id,{resolve,timer});
   worker.postMessage({id,text:String(text||'').slice(0,5000),assets:{logic:StudioAssets.asset('./spelling.js'),library:StudioAssets.asset('./vendor/spelling/nspell.js'),aff:StudioAssets.asset('./vendor/spelling/de.aff'),dic:StudioAssets.asset('./vendor/spelling/de.dic')}});
  }catch(_){rejectAll();resolve({unknown:[],total:0,available:false})}
 });
}
const api={reviewWords,check};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSpelling=api;
})(globalThis);
