/* Learning recommendations use recorded evidence only. These estimates are
   navigation aids and do not certify a CEFR level. No model or network needed. */
(function(root){
'use strict';
const skills=[
 {id:'Wort',label:'Vocabulary',detail:'Recall words and expressions',icon:'words'},
 {id:'Wortformen',label:'Word forms',detail:'Articles, cases and inflections',icon:'forms'},
 {id:'Grammatik',label:'Grammar',detail:'Patterns, rules and tables',icon:'grammar'},
 {id:'Lesen',label:'Reading',detail:'Understand texts in context',icon:'book'},
 {id:'Hören',label:'Listening',detail:'Listen and identify meaning',icon:'audio'},
 {id:'Schreiben',label:'Writing',detail:'Produce and revise German',icon:'write'},
 {id:'Dialog',label:'Conversation',detail:'Respond in everyday situations',icon:'chat'},
 {id:'Satzbau',label:'Sentence building',detail:'Arrange words into sentences',icon:'build'}
];
function evidence(events,now=Date.now()){
 const out=Object.fromEntries(skills.map(s=>[s.id,{attempts:0,correct:0,recent:0,recentCorrect:0}]));
 for(const e of events||[]){
  const s=out[e.skill];if(!s||e.mode==='review'||e.mode==='self-practice'||!Number.isFinite(e.at)||e.at>now)continue;
  s.attempts++;if(e.ok)s.correct++;
  if(e.at>=now-14*86400000){s.recent++;if(e.ok)s.recentCorrect++}
 }
 return out;
}
function focus(events,now=Date.now()){
 const stats=evidence(events,now);
 return skills.map(s=>({...s,...stats[s.id],priority:stats[s.id].recent?
  1-stats[s.id].recentCorrect/stats[s.id].recent+1/(stats[s.id].recent+2):0.7}))
  .sort((a,b)=>b.priority-a.priority||a.attempts-b.attempts);
}
function week(events,now=new Date()){
 return Array.from({length:7},(_,i)=>{
  const d=new Date(now);d.setDate(d.getDate()-6+i);d.setHours(0,0,0,0);
  const end=new Date(d);end.setDate(end.getDate()+1);
  return {date:d,count:(events||[]).filter(e=>e.at>=+d&&e.at<+end).length};
 });
}
const api={skills,evidence,focus,week};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioPath=api;
})(globalThis);
