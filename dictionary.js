/* Search the bundled, ungraded Apertium reference. Entries retain their senses. */
(function(root){
'use strict';
const types={n:'n',vblex:'vblex',adj:'adj',adv:'adv',pr:'pr',prn:'pron',det:'det',
 cnjcoo:'conj',cnjsub:'conj',cnjadv:'conj',num:'num',phrase:'phrase',ij:'ij',preadv:'adv',post:'pr',predet:'det'};
function normalize(s){return String(s).normalize('NFC').toLowerCase().replace(/ß/g,'ss').trim()}
// Parse the bundled Apertium bilingual source locally. LR-only pairs translate
// English to German and are excluded from this German-to-English reference.
function parseSource(xml){
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('Invalid dictionary source');
 const allowed=new Set(['s','b','j','a']);
 const surface=node=>{
  if(!node||Array.from(node.children).some(c=>!allowed.has(c.tagName)))return '';
  return Array.from(node.childNodes).map(c=>c.nodeType===3?c.data:
   c.nodeType===1?({b:' ',j:'+',a:"'"}[c.tagName]||''):'').join('').trim();
 };
 const pattern=/^[A-Za-zÄÖÜäöüßÀ-ÿ]+(?:[ '’-][A-Za-zÄÖÜäöüßÀ-ÿ]+){0,4}$/u;
 const groups=new Map();
 for(const entry of doc.querySelectorAll('section > e')){
  if(entry.getAttribute('r')==='LR'||entry.children.length!==1||entry.firstElementChild.tagName!=='p')continue;
  const pair=entry.firstElementChild,left=pair.querySelector('l'),right=pair.querySelector('r');
  const de=surface(right),en=surface(left);
  if(!pattern.test(de)||!pattern.test(en))continue;
  const tags=Array.from(right.querySelectorAll('s'),s=>s.getAttribute('n')),type=tags[0];
  if(!types[type])continue;
  const gender=type==='n'?({m:'der',f:'die',nt:'das'}[tags.find(t=>['m','f','nt'].includes(t))]||''):'';
  const key=JSON.stringify([de,type,gender]);
  if(!groups.has(key))groups.set(key,{de,type,gender,senses:new Set()});
  groups.get(key).senses.add(en);
 }
 return Array.from(groups.values(),v=>[v.de,v.type,v.gender,Array.from(v.senses).sort()]);
}
function index(rows){
 if(!Array.isArray(rows))throw Error('Invalid dictionary');
 return rows.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&types[r[1]]&&Array.isArray(r[3])&&r[3].length)
  .map(([de,type,article,senses])=>({de,type:types[type],article:article||'',senses,
   search:normalize(de+' '+article+' '+senses.join(' '))})).sort((a,b)=>collator.compare(a.de,b.de));
}
function search(index,query,limit=60){
 const q=normalize(query);if(q.length<2)return [];
 const exact=[],prefix=[],other=[];
 for(const w of index){
  const de=normalize(w.de);
  if(de===q)exact.push(w);
  else if(de.startsWith(q))prefix.push(w);
  else if(w.search.includes(q)&&other.length<limit)other.push(w);
 }
 return [...exact,...prefix,...other].slice(0,limit);
}
const collator=new Intl.Collator('de',{sensitivity:'base'});
function browse(index,{query='',category='',offset=0,limit=60}={}){
 const q=normalize(query),exact=[],prefix=[],other=[];
 for(const w of index){
  if(category&&(['der','die','das'].includes(category)?w.article!==category:w.type!==category))continue;
  const de=normalize(w.de);
  if(!q||de===q)exact.push(w);
  else if(de.startsWith(q))prefix.push(w);
  else if(w.search.includes(q))other.push(w);
 }
 const result=[...exact,...prefix,...other];return {total:result.length,items:result.slice(offset,offset+limit)};
}
function studyWord(entry){
 const id='dict:'+encodeURIComponent(JSON.stringify([entry.de,entry.type,entry.article]));
 return {id,de:entry.de,type:entry.type,article:entry.article,en:entry.senses.join('; '),level:'Reference'};
}
function validWord(w){
 return !!w&&typeof w.id==='string'&&w.id.startsWith('dict:')&&w.id.length<1000&&
  typeof w.de==='string'&&w.de.length>0&&w.de.length<=160&&typeof w.en==='string'&&w.en.length>0&&w.en.length<=4000&&
  Object.values(types).includes(w.type)&&['','der','die','das'].includes(w.article)&&w.level==='Reference'&&
  w.id==='dict:'+encodeURIComponent(JSON.stringify([w.de,w.type,w.article]));
}
const api={parseSource,index,search,browse,studyWord,validWord};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioDictionary=api;
})(globalThis);
