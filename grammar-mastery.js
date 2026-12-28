/* Grammar mastery evidence is derived from encrypted quiz events. Three
   independently identified tasks per topic are tracked across separate days. */
(function(root){
'use strict';
const S=typeof module!=='undefined'&&module.exports?require('./grammar-syllabus.js'):root.StudioSyllabus;
const C=typeof module!=='undefined'&&module.exports?require('./grammar-contexts.js'):root.StudioGrammarContexts;
const levels=['A1','A2','B1','B2','C1','C2'],variants=['form','order','context'],DAY=86400000;
function question(id,variant='context'){
 const x=S.find(id);if(!x||!variants.includes(variant))return null;
 const ctx=C.contexts.get(id);if(!ctx)return null;
 const base=variant==='context'?ctx:S.question(id,variant);
 return {id:'mastery:'+id+':'+variant,skill:'Grammatik',level:x.level,topic:id,variant,
  prompt:base.prompt,answer:base.answer,hint:x.rule,match:'literal',reference:variant==='order'};
}
function resolve(id){
 if(typeof id!=='string')return null;
 const m=/^mastery:([a-z0-9-]+):(form|order|context)$/.exec(id);
 return m?question(m[1],m[2]):null;
}
function exact(s){return String(s??'').normalize('NFC').trim().replace(/\s+/g,' ')}
function correct(q,value){
 const a=Array.isArray(q.answer)?q.answer:[q.answer];
 return a.some(v=>exact(v)===exact(value)||(q.variant==='order'&&/[.!?]$/.test(v)&&exact(v).slice(0,-1)===exact(value)));
}
function evidence(events=[],now=Date.now()){
 const out=new Map();
 for(const e of [...events].filter(e=>e&&e.skill==='Grammatik'&&Number.isFinite(e.at)&&e.at<=now&&e.mode!=='review'&&e.mode!=='self-practice').sort((a,b)=>a.at-b.at)){
  const q=resolve(e.id);if(!q)continue;
  if(!out.has(q.topic))out.set(q.topic,new Map());
  const topic=out.get(q.topic),old=topic.get(q.variant)||{attempts:0,first:null,last:null,ok:false};
  old.attempts++;old.last=e.at;old.ok=!!e.ok;
  if(!e.ok)old.first=null;else if(old.first===null)old.first=e.at;
  topic.set(q.variant,old);
 }
 return out;
}
function status(id,index,now=Date.now()){
 const seen=index.get(id)||new Map(),rows=variants.map(v=>({variant:v,...(seen.get(v)||{attempts:0,first:null,last:null,ok:false})}));
 const correct=rows.filter(r=>r.ok).length,retained=rows.filter(r=>r.ok&&r.first!==null&&r.last-r.first>=DAY).length;
 const kind=retained===3?'retained':correct===3?'ready':rows.some(r=>r.attempts&&!r.ok)?'review':rows.some(r=>r.attempts)?'learning':'new';
 return {id,rows,correct,retained,kind};
}
function overview(level,events=[],now=Date.now()){
 const idx=evidence(events,now);
 return S.items.filter(x=>x.level===level).map(topic=>({topic,...status(topic.id,idx,now)}));
}
function plan(level,events=[],limit=12,now=Date.now()){
 const rank={review:4,new:3,learning:2,ready:1,retained:0};
 return overview(level,events,now).map((s,i)=>{
  const rows=[...s.rows].sort((a,b)=>Number(!!b.attempts&&!b.ok)-Number(!!a.attempts&&!a.ok)||
   Number(!b.attempts)-Number(!a.attempts)||Number(now-b.last>=DAY)-Number(now-a.last>=DAY)||a.attempts-b.attempts);
  // When all forms are correct, prefer a form that still needs a spaced retest.
  rows.sort((a,b)=>Number(b.ok&&b.first===b.last&&now-b.last>=DAY)-Number(a.ok&&a.first===a.last&&now-a.last>=DAY));
  return {q:question(s.topic.id,rows[0].variant),score:rank[s.kind]*10+(3-s.correct),i};
 }).sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,Math.max(0,Math.min(25,limit))).map(x=>x.q);
}
// A due retest must be a successful variant with enough elapsed time since
// its first success after the most recent error.
function retests(level,events=[],limit=12,now=Date.now()){
 const rows=overview(level,events,now).flatMap(x=>x.rows
  .filter(r=>r.ok&&r.first!==null&&r.last-r.first<DAY&&now-r.first>=DAY)
  .map(r=>({q:question(x.topic.id,r.variant),due:r.first+DAY})));
 return rows.sort((a,b)=>a.due-b.due||a.q.id.localeCompare(b.q.id)).slice(0,Math.max(0,Math.min(25,limit))).map(x=>x.q);
}
const api={levels,variants,DAY,question,resolve,correct,evidence,status,overview,plan,retests};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioGrammarMastery=api;
})(globalThis);
