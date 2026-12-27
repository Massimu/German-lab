/* Bidirectional learning links derived from actual lesson text and explicit
   curriculum references. Surface matches are candidates, not sense disambiguation. */
(function(root){
'use strict';
const normalize=s=>String(s||'').normalize('NFC').toLocaleLowerCase('de-DE');
const tokens=s=>normalize(s).match(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)||[];
const contentTypes=new Set(['n','vblex','adj','adv']);
function build({words=[],units=[],chapters=[],modules=[],readers=[],themes=[],lex,wordLinks}){
 const forms=new Map(),byId=new Map(words.map(w=>[w.id,w])),resources=new Map(),wordEdges=new Map(),unitEdges=new Map(),topicEdges=new Map(),topicWords=new Map();
 function form(s,w,kind){
  if(!s||tokens(s).length!==1)return;
  const k=normalize(s),a=forms.get(k)||[];
  if(!a.some(x=>x.id===w.id))a.push({id:w.id,kind});
  forms.set(k,a);
 }
 for(const w of words){
  form(w.de,w,'lemma');
  if(w.type==='n'){
   const f=lex?.nounForms(w);
   for(const rows of [f?.singular,f?.plural])for(const r of rows||[])form(r[2],w,'form');
  }
  if(w.type==='vblex'){
   const f=wordLinks?.regularVerb(w)||lex?.verbForms(w);
   for(const r of [...(f?.present||[]),...(f?.pastRows||[])])form(r[1],w,'form');
   form(f?.past,w,'form');form(f?.participle,w,'form');
  }
 }
 function lookup(token){
  const a=forms.get(normalize(token))||[];
  const lemmas=a.filter(x=>x.kind==='lemma');
  return (lemmas.length?lemmas:a).slice(0,4).map(x=>byId.get(x.id)).filter(Boolean);
 }
 function link(map,key,value,identity){
  const a=map.get(key)||[];
  if(!a.some(x=>identity(x)===identity(value)))a.push(value);
  map.set(key,a);
 }
 function register(id,type,title,level,ref){
  if(!resources.has(id))resources.set(id,{id,type,title,level,ref,words:[],links:[]});
  return resources.get(id);
 }
 function relate(a,b,relation){
  const x=resources.get(a),y=resources.get(b);if(!x||!y||a===b)return;
  for(const [from,to] of [[x,y],[y,x]])if(!from.links.some(l=>l.id===to.id&&l.relation===relation))from.links.push({id:to.id,relation});
 }
 function textLink(resource,text,translation=''){
  if(!text)return;
  const hits=new Map();
  for(const token of new Set(tokens(text))){
   const matches=lookup(token);
   // Ambiguous inflections are not assigned to a single word automatically.
   if(matches.length!==1)continue;
   const w=matches[0];hits.set(w.id,w);
  }
  const ids=[...hits.keys()];
  for(const id of ids){
   if(!resource.words.includes(id))resource.words.push(id);
   link(wordEdges,id,{resource:resource.id,text,translation},x=>x.resource+'|'+x.text);
  }
  // Co-occurrence in a short example is stronger evidence than sharing a level.
  if(ids.length<=14)for(const id of ids)for(const other of ids)if(id!==other&&contentTypes.has(byId.get(other)?.type))
   link(unitEdges,id,{id:other,relation:'Same example',resource:resource.id},x=>x.id+'|'+x.resource);
 }
 for(const u of units)register('unit:'+u.id,'unit',u.title,u.level,u.id);
 for(const g of chapters)register(g.id,'grammar',g.title,g.level,g.id);
 for(const m of [...modules,...readers])register('lesson:'+(m.id||m.unitId),'lesson',m.title,m.level,m.id||m.unitId);
 for(const t of themes){
  const r=register('theme:'+t.id,'theme',t.title,null,t.id),ids=[];
  for(const term of t.words||[])for(const w of lookup(term)){
   if(!ids.includes(w.id))ids.push(w.id);
   link(topicEdges,w.id,{id:r.id,relation:'Curated topic'},x=>x.id);
  }
  topicWords.set(r.id,ids);
 }
 for(const u of units){
  const r=resources.get('unit:'+u.id);
  for(const [de,en] of u.phrases||[])textLink(r,de,en);
  for(const n of u.grammar||[])relate(r.id,'gram:'+n,'Grammar in unit');
  relate(r.id,'theme:'+u.theme,'Vocabulary topic');
 }
 for(const g of chapters)textLink(resources.get(g.id),g.example);
 for(const m of [...modules,...readers]){
  const r=resources.get('lesson:'+(m.id||m.unitId));
  relate(r.id,'unit:'+(m.unitId||m.id),'Course connection');
  for(const [de,en] of m.glossary||[])textLink(r,de,en);
  textLink(r,m.text);
 }
 function forWord(w,level){
  const contexts=(wordEdges.get(w.id)||[]).map(x=>({...x,node:resources.get(x.resource)})).filter(x=>x.node)
   .sort((a,b)=>Number(b.node.level===level)-Number(a.node.level===level)||Number(b.node.type==='unit')-Number(a.node.type==='unit'));
  const related=new Map();
  for(const x of unitEdges.get(w.id)||[])if(!related.has(x.id)&&byId.has(x.id))related.set(x.id,{word:byId.get(x.id),reason:x.relation});
  const topics=(topicEdges.get(w.id)||[]).map(x=>({...x,node:resources.get(x.id)})).filter(x=>x.node);
  return {contexts,topics,related:[...related.values()].sort((a,b)=>Number(b.word.level===level)-Number(a.word.level===level))};
 }
 function forResource(id,level){
  const r=resources.get(id);if(!r)return {words:[],topicWords:[],links:[]};
  const ws=r.words.map(id=>byId.get(id)).filter(Boolean).sort((a,b)=>Number(b.level===level)-Number(a.level===level));
  const topicIds=r.type==='theme'?[r.id]:r.links.filter(l=>l.relation==='Vocabulary topic').map(l=>l.id);
  const relatedWords=[...new Set(topicIds.flatMap(id=>topicWords.get(id)||[]))].map(id=>byId.get(id)).filter(w=>w&&!ws.includes(w))
   .sort((a,b)=>Number(b.level===level)-Number(a.level===level));
  return {words:ws,topicWords:relatedWords,links:r.links.map(l=>({...l,node:resources.get(l.id)})).filter(l=>l.node)};
 }
 return {lookup,forWord,forResource,resources};
}
const api={build,tokens,normalize};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioNetwork=api;
})(globalThis);
