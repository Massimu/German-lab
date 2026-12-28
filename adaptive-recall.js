/* Explainable retrieval planning. No learner data is copied into the index.
   Distinct topic families prevent multiple variants of one rule crowding a
   session. Review ratings and assessed answers are kept separate. */
(function(root){
'use strict';
const DAY=86400000;
const key=q=>q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id;
function family(q){
 if(q.skill==='Grammatik'){
  const m=/^(?:mastery:([^:]+):(?:form|order|context)|(?:syllabus|contrast):([^:]+))$/.exec(q.id);
  if(m)return 'grammar:'+String(m[1]||m[2]);
 }
 return q.skill+'|'+q.id;
}
function plan({scheduled=[],mistakes=[],retests=[],fresh=[],state={},level='A1',scope='all',limit=20,now=Date.now()}){
 const n=Math.max(1,Math.min(30,Math.floor(limit)||20)),cards=state.cards||{},recent=new Map();
 for(const e of state.events||[]){
  if(!e||!Number.isFinite(e.at)||e.at>now||e.mode==='self-practice')continue;
  const f=family(e);recent.set(f,Math.max(recent.get(f)||0,e.at));
 }
 const candidates=new Map();
 function add(items,kind,base){
  for(const q of items){
   if(!q||!q.id||!q.skill)continue;
   if(scope==='level'&&q.level&&q.level!==level)continue;
   const k=key(q),f=family(q),card=cards[k],last=recent.get(f)||0;
   // Avoid introducing another variant of a recently exposed topic.
   if(kind==='new'&&(card||now-last<DAY))continue;
   const reason=kind==='due'&&['again','hard'].includes(card?.rating)?'Difficult and due':
    kind==='due'?'Scheduled review due':kind==='mistake'?'Correct a previous mistake':
    kind==='retest'?'Spaced grammar retest':'New material';
   const score=base+(q.level===level?5:0)+(kind==='due'&&Number.isFinite(card?.due)?Math.min(4,Math.max(0,(now-card.due)/DAY)):0);
   const item={q,reason,kind,score,last,f};
   if(!candidates.has(k)||candidates.get(k).score<score)candidates.set(k,item);
  }
 }
 add(scheduled,'due',100);add(mistakes,'mistake',90);add(retests,'retest',80);add(fresh,'new',20);
 const sorted=[...candidates.values()].sort((a,b)=>b.score-a.score||a.last-b.last||key(a.q).localeCompare(key(b.q)));
 const result=[],used=new Set();let newCount=0;
 // Preserve priority bands while interleaving skills within each band.
 for(const kinds of [['due'],['mistake'],['retest'],['new']]){
  const pool=sorted.filter(x=>kinds.includes(x.kind)),skills=[...new Set(pool.map(x=>x.q.skill))];
  while(pool.length&&result.length<n){
   let added=false;
   for(const skill of skills){
    const i=pool.findIndex(x=>x.q.skill===skill&&!used.has(x.f));
    if(i<0)continue;
    const [x]=pool.splice(i,1);
    if(x.kind==='new'&&newCount>=Math.min(6,n))continue;
    used.add(x.f);result.push(x);if(x.kind==='new')newCount++;added=true;
    if(result.length>=n)break;
   }
   if(!added)break;
  }
 }
 return result;
}
const api={DAY,key,family,plan};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioAdaptiveRecall=api;
})(globalThis);
