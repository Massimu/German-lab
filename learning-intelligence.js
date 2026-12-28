/* Explainable planning from recorded answers. Unknown items are excluded from
   level estimates. Self ratings and flashcard flips are not assessed evidence. */
(function(root){
'use strict';
const DAY=86400000,levels=['A1','A2','B1','B2','C1','C2'];
const skills=['Wort','Grammatik','Lesen','Hören','Dialog','Schreiben'];
const key=(skill,id)=>skill+'|'+id;
function build(resources,events=[],cards={},level='A1',now=Date.now()){
 const lookup=new Map();
 for(const r of resources||[])if(r?.id&&skills.includes(r.skill)&&levels.includes(r.level))lookup.set(key(r.skill,r.id),r);
 const latest=new Map(),history=new Map();
 for(const e of [...events].filter(Boolean).sort((a,b)=>a.at-b.at)){
  if(!e||!Number.isFinite(e.at)||e.at>now||['review','self-practice'].includes(e.mode))continue;
  const k=key(e.skill,e.id),r=lookup.get(k);if(!r||r.level!==level)continue;
  const h=history.get(k)||{firstCorrect:null,retained:false};
  if(!e.ok){h.firstCorrect=null;h.retained=false}
  else if(h.firstCorrect===null)h.firstCorrect=e.at;
  else if(e.at-h.firstCorrect>=2*DAY)h.retained=true;
  history.set(k,h);latest.set(k,e);
 }
 const rows=skills.map(skill=>{
  const es=[...latest].filter(([k,e])=>e.skill===skill),correct=es.filter(([,e])=>e.ok).length;
  const retained=es.filter(([k])=>history.get(k)?.retained).length;
  const recent=es.filter(([,e])=>e.at>=now-14*DAY),missed=recent.filter(([,e])=>!e.ok).length;
  return {skill,attempted:es.length,correct,retained,recent:recent.length,missed,
   priority:!recent.length?0.65:(missed+1)/(recent.length+2)};
 }).sort((a,b)=>b.priority-a.priority||a.attempted-b.attempted);
 const due=Object.entries(cards).filter(([,c])=>Number.isFinite(c?.due)&&c.due<=now).sort((a,b)=>a[1].due-b[1].due);
 const errors=[...latest].filter(([,e])=>!e.ok).sort((a,b)=>b[1].at-a[1].at).map(([k,e])=>({resource:lookup.get(k),at:e.at}));
 const next=[];
 if(errors.length)next.push({kind:'repair',title:'Repair a recent mistake',reason:errors[0].resource.title||errors[0].resource.id,resource:errors[0].resource});
 if(due.length)next.push({kind:'review',title:'Review due flashcards',reason:due.length+' scheduled cards are due'});
 const weak=rows[0];if(weak)next.push({kind:'skill',skill:weak.skill,title:'Practice '+weak.skill,reason:weak.recent?weak.missed+' recent errors across '+weak.recent+' distinct tasks':'No recent assessed evidence for this skill'});
 const forecast=Array.from({length:7},(_,i)=>{
  const start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()+i);
  const end=new Date(start);end.setDate(end.getDate()+1);
  return {date:+start,count:Object.values(cards).filter(c=>Number.isFinite(c?.due)&&(i===0?c.due<+end:c.due>=+start&&c.due<+end)).length};
 });
 return {level,rows,next,forecast,errors,due:due.length};
}
const api={build,skills,levels,key,DAY};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioIntelligence=api;
})(globalThis);
