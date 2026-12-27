/* Local study planning from recorded evidence. Plans are derived on demand,
   so synced profiles keep one source of truth and no new account data. */
(function(root){
'use strict';
const DAY=86400000;
const key=q=>q.skill+'|'+q.id;
const cardKey=q=>q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id;
function index(state={},now=Date.now()){
 const latest=new Map(),skills=new Map();
 for(const e of state.events||[]){
  if(!e||!Number.isFinite(e.at)||e.at>now||e.mode==='review'||e.mode==='self-practice')continue;
  const k=key(e),old=latest.get(k);if(!old||e.at>=old.at)latest.set(k,e);
  if(e.at>=now-14*DAY){const s=skills.get(e.skill)||{attempts:0,correct:0};s.attempts++;if(e.ok)s.correct++;skills.set(e.skill,s)}
 }
 return {latest,skills};
}
function assess(q,state,idx,now=Date.now()){
 const k=key(q),last=idx.latest.get(k),card=state.cards?.[cardKey(q)],skill=idx.skills.get(q.skill);
 const mistake=!!state.mistakes?.[k]||!!last&&!last.ok;
 const due=!!card&&Number.isFinite(card.due)&&card.due<=now;
 const hard=!!card&&['hard','again'].includes(card.rating);
 const reason=mistake?'Correct a previous mistake':due?'Scheduled review due':hard?'Revisit a difficult card':!last?'New assessment': 'Refresh a previous answer';
 // Priority is explicit so a plan can be explained in the interface.
 const priority=(mistake?100:0)+(due?55:0)+(hard?25:0)+(!last?18:0)+
  (skill?Math.round(15*(1-skill.correct/skill.attempts)):8);
 return {q,reason,priority,mistake,due,hard,last:last?.at||0};
}
function plan(pools,state={},options={}){
 const now=options.now??Date.now(),limit=Math.max(1,Math.min(20,Math.floor(options.limit||10)));
 const idx=index(state,now),seen=new Set(),groups=[];
 for(const [skill,qs] of Object.entries(pools||{})){
  const unique=new Set(),items=[];
  for(const q of qs||[]){
   if(!q||q.skill!==skill||typeof q.id!=='string'||unique.has(key(q)))continue;
   unique.add(key(q));items.push(assess(q,state,idx,now));
  }
  items.sort((a,b)=>b.priority-a.priority||a.last-b.last||a.q.id.localeCompare(b.q.id));
  if(items.length)groups.push({skill,items});
 }
 groups.sort((a,b)=>b.items[0].priority-a.items[0].priority||a.skill.localeCompare(b.skill));
 const result=[];
 // Interleave skills before taking a second item from any one skill.
 while(result.length<limit&&groups.some(g=>g.items.length)){
  for(const g of groups){
   while(g.items.length&&seen.has(key(g.items[0].q)))g.items.shift();
   if(g.items.length){const item=g.items.shift();seen.add(key(item.q));result.push(item)}
   if(result.length>=limit)break;
  }
 }
 return result;
}
function summary(items){
 const skills=new Map(),reasons=new Map();
 for(const x of items){skills.set(x.q.skill,(skills.get(x.q.skill)||0)+1);reasons.set(x.reason,(reasons.get(x.reason)||0)+1)}
 return {skills:[...skills].map(([skill,count])=>({skill,count})),reasons:[...reasons].map(([reason,count])=>({reason,count}))};
}
function needsReview(q,state={},now=Date.now()){const a=assess(q,state,index(state,now),now);return a.mistake||a.due||a.hard}
const api={key,cardKey,index,assess,plan,summary,needsReview};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudyDirector=api;
})(globalThis);
