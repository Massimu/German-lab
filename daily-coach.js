/* A deterministic daily practice planner. Plans contain resource IDs only.
   Assessed answers and self-reported practice remain separate evidence. */
(function(root){
'use strict';
const lengths={short:2,standard:3,extended:5};
const key=q=>q.skill+'|'+q.id;
const day=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function ranked(pool,events,used=new Set()){
 const latest=new Map();
 for(const e of [...(events||[])].sort((a,b)=>a.at-b.at)){
  if(e.mode==='self-practice'||e.mode==='review')continue;
  latest.set(e.skill+'|'+e.id,e);
 }
 const unique=new Map();
 for(const q of pool||[])if(q&&q.id&&q.skill&&!used.has(key(q))&&!unique.has(key(q)))unique.set(key(q),q);
 const score=q=>{const e=latest.get(key(q));return !e?2:!e.ok?3:1};
 return [...unique.values()].sort((a,b)=>score(b)-score(a)||(latest.get(key(a))?.at||0)-(latest.get(key(b))?.at||0));
}
function build({unit,grammar=[],events=[],length='standard',date=new Date(),id}){
 if(!unit||!id)throw Error('A course unit and session ID are required');
 const count=lengths[length]||lengths.standard,used=new Set();
 const pick=(pool,n)=>ranked(pool,events,used).slice(0,n).map(q=>{used.add(key(q));return {skill:q.skill,id:q.id}});
 const stages=[
  {kind:'grammar',questions:pick(grammar,count)},
  {kind:'input',questions:[]},
  {kind:'speak',questions:[]},
  {kind:'write',questions:[]},
  {kind:'review',questions:[]}
 ];
 const input=stages[1].questions;
 for(const skill of ['Lesen','Hören'])input.push(...pick(unit.questions.filter(q=>q.skill===skill),1));
 input.push(...pick(unit.questions.filter(q=>['Lesen','Hören'].includes(q.skill)),Math.max(0,count-input.length)));
 const unresolved=new Set();
 for(const e of [...(events||[])].sort((a,b)=>a.at-b.at)){
  if(e.mode==='self-practice'||e.mode==='review')continue;
  const k=e.skill+'|'+e.id;if(e.ok)unresolved.delete(k);else unresolved.add(k);
 }
 const reviewPool=[...grammar,...unit.questions].filter(q=>unresolved.has(key(q)));
 stages[4].questions=pick([...reviewPool,...ranked([...grammar,...unit.questions.filter(q=>q.skill!=='Schreiben')],events)],count);
 return {id,day:day(date),unitId:unit.id,level:unit.level,length,stages,stage:0,index:0,checked:null,checks:[false,false],finished:false};
}
function advance(run){
 const next={...run,stage:run.stage+1,index:0,checked:null,checks:[false,false]};
 if(next.stage>=next.stages.length)next.finished=true;
 return next;
}
const api={lengths,key,day,ranked,build,advance};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioDailyCoach=api;
})(globalThis);
