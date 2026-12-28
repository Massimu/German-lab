/* Timed, original self-study mocks. The timer uses an absolute deadline so
   closing or refreshing the app does not reset the clock. */
(function(root){
'use strict';
const A=typeof module!=='undefined'&&module.exports?require('./assessment.js'):root.StudioAssessment;
const durations=[10,20,30];
function create(level,minutes=20,now=Date.now(),random=Math.random,id=crypto.randomUUID()){
 if(!durations.includes(minutes)||!Number.isSafeInteger(now))return null;
 const run=A.create(level,random);if(!run)return null;
 for(let i=run.ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[run.ids[i],run.ids[j]]=[run.ids[j],run.ids[i]];[run.choices[i],run.choices[j]]=[run.choices[j],run.choices[i]]}
 return {id,run,startedAt:now,deadline:now+minutes*60000,minutes,finishedAt:null};
}
function valid(x){
 return !!x&&typeof x.id==='string'&&/^[a-f0-9-]{36}$/i.test(x.id)&&A.validRun(x.run)&&durations.includes(x.minutes)&&
  Number.isSafeInteger(x.startedAt)&&x.deadline===x.startedAt+x.minutes*60000&&
  (x.finishedAt===null||Number.isSafeInteger(x.finishedAt)&&x.finishedAt>=x.startedAt);
}
function remaining(x,now=Date.now()){return valid(x)?Math.max(0,Math.ceil((x.deadline-now)/1000)):0}
function answer(x,value,now=Date.now()){
 if(!valid(x)||x.finishedAt!==null||remaining(x,now)<=0||x.run.answers.length>=x.run.ids.length)return null;
 const i=x.run.answers.length;if(!x.run.choices[i].includes(value))return null;
 return {...x,run:{...x.run,answers:[...x.run.answers,value],finished:i+1===x.run.ids.length},finishedAt:i+1===x.run.ids.length?now:null};
}
function finish(x,now=Date.now()){
 if(!valid(x)||x.finishedAt!==null||now<x.deadline)return null;
 return {...x,finishedAt:Math.max(now,x.startedAt)};
}
function report(x){
 if(!valid(x)||x.finishedAt===null)return null;
 const r=A.report(x.run);if(!r)return null;
 return {skills:r,answered:x.run.answers.length,total:x.run.ids.length,expired:!x.run.finished};
}
function records(x){
 if(!valid(x)||x.finishedAt===null)return [];
 return x.run.answers.map((v,i)=>{const q=A.find(x.run.ids[i]);return {eventId:'mock:'+x.id+':'+q.id,skill:q.skill,id:q.id,ok:v===q.answer,mode:'mock',at:x.finishedAt}});
}
const api={durations,create,valid,remaining,answer,finish,report,records};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioMock=api;
})(globalThis);
