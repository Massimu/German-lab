/* Supplemental practice vocabulary. Ranks describe the source corpus only.
   Stable dictionary IDs allow reviews to sync without copying the whole index. */
(function(root){
'use strict';
const topics=['Science','Work','Health','Travel','Food','Home','Society','Nature','Education','Communication','Culture','Finance','Technology','Emotions'];
const bands=[['all','All ranks'],['5000','Top 5,000'],['10000','Top 10,000'],['20000','Top 20,000'],['50000','Top 50,000']];
function index(rows,dictionary){
 if(!Array.isArray(rows))throw Error('Invalid vocabulary extension');
 return rows.filter(r=>Array.isArray(r)&&r.length===6&&typeof r[0]==='string'&&
  ['n','vblex','adj','adv'].includes(r[1])&&['','der','die','das'].includes(r[2])&&
  Array.isArray(r[3])&&r[3].length&&Number.isInteger(r[4])&&Array.isArray(r[5]))
  .map(([de,type,article,senses,rank,tags])=>{
   const word=dictionary.studyWord({de,type,article,senses});
   return {...word,rank,tags:tags.filter(t=>topics.includes(t))};
  });
}
function browse(words,{query='',topic='',type='',band='all',order='frequency',cards={},events=[],now=Date.now(),offset=0,limit=40}={}){
 const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/ß/g,'ss').trim();
 const q=norm(query),latest=new Map();
 for(const e of [...events].sort((a,b)=>a.at-b.at))if(e.skill==='Wort'&&e.mode!=='review'&&e.mode!=='self-practice')latest.set(e.id,e.ok);
 const result=words.filter(w=>(!q||norm(w.de+' '+w.article+' '+w.en).includes(q))&&
  (!topic||w.tags.includes(topic))&&(!type||w.type===type)&&(band==='all'||w.rank<=Number(band)));
 result.sort((a,b)=>{
  if(order==='review'){
   const priority=w=>cards[w.id]?.due<=now?0:latest.get(w.id)===false?1:!cards[w.id]?2:3;
   const diff=priority(a)-priority(b);if(diff)return diff;
  }
  return a.rank-b.rank||a.de.localeCompare(b.de,'de');
 });
 return {total:result.length,items:result.slice(offset,offset+limit)};
}
const api={topics,bands,index,browse};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioVocabularyExtension=api;
})(globalThis);
