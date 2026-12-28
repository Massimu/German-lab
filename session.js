/* Durable device-local navigation. Only IDs, position and scroll are stored
   here. Learner drafts are stored in the separate encrypted workspace. */
(function(root){
'use strict';
const pages=['Start','Course','Wörter','Training','More','Grammatik','Wissen','Workbook','Fehler','Fortschritt','KI Tutor','Quellen','Reader','Review','Coach','Skill studio','Teaching studio','Mission studio','Assessment studio'];
const routeKey=id=>'deutsch-studio-route:'+id,workspaceKey=id=>'deutsch-studio-workspace:'+id;
function cleanRef(q){return q&&typeof q.id==='string'&&q.id.length<500&&typeof q.skill==='string'&&q.skill.length<40?{id:q.id,skill:q.skill}:null}
function sanitize(raw){
 if(!raw||!pages.includes(raw.page))return null;
 const str=(s,max=150)=>typeof s==='string'?s.slice(0,max):null;
 const pos=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const route={page:raw.page,missionId:typeof raw.missionId==='string'&&/^[a-z]{1,60}$/.test(raw.missionId)?raw.missionId:null,missionStage:['read','listen','dialog','followup','write'].includes(raw.missionStage)?raw.missionStage:null,level:['A1','A2','B1','B2','C1','C2'].includes(raw.level)?raw.level:null,selectedUnit:str(raw.selectedUnit),readerUnit:str(raw.readerUnit),unitTab:['overview','phrases','practice','reading','grammar','connections'].includes(raw.unitTab)?raw.unitTab:'overview',readerTab:['overview','read','vocabulary','write'].includes(raw.readerTab)?raw.readerTab:'overview',teachId:typeof raw.teachId==='string'&&/^[\p{L}\p{N}_-]{1,80}$/u.test(raw.teachId)?raw.teachId:null,teachStep:Math.min(4,pos(raw.teachStep)),teachCheck:Math.min(10,pos(raw.teachCheck)),scroll:Math.min(1000000,pos(raw.scroll)),quiz:null,review:null};
 if(raw.quiz&&Array.isArray(raw.quiz.questions)&&raw.quiz.questions.length<=150){
  const q=raw.quiz.questions.map(cleanRef);
  if(q.length&&q.every(Boolean))route.quiz={questions:q,index:Math.min(q.length,pos(raw.quiz.index)),score:Math.min(q.length,pos(raw.quiz.score)),title:str(raw.quiz.title,200)||'Practice session',missed:Array.isArray(raw.quiz.missed)?raw.quiz.missed.map(cleanRef).filter(Boolean).slice(0,150):[],startedAt:pos(raw.quiz.startedAt)};
 }
 if(raw.review&&Array.isArray(raw.review.items)&&raw.review.items.length<=100){
  const items=raw.review.items.map(x=>{const ref=cleanRef(x);return ref?{...ref,repeats:Math.min(2,pos(x.repeats))}:null});
  if(items.length&&items.every(Boolean))route.review={items,index:Math.min(items.length,pos(raw.review.index)),title:str(raw.review.title,200)||'Review',ratings:Object.fromEntries(['again','hard','good','easy'].map(k=>[k,Math.min(100,pos(raw.review.ratings?.[k]))])),flipped:!!raw.review.flipped,repeatLimit:Number.isInteger(raw.review.repeatLimit)?Math.min(2,pos(raw.review.repeatLimit)):2};
 }
 return route;
}
function read(storage,id){try{return sanitize(JSON.parse(storage.getItem(routeKey(id))))}catch(_){return null}}
function write(storage,id,route){try{const valid=sanitize(route);if(valid)storage.setItem(routeKey(id),JSON.stringify(valid));return !!valid}catch(_){return false}}
function clear(storage,id){storage.removeItem(routeKey(id));storage.removeItem(workspaceKey(id))}
function recoverQuiz(q,state){
 if(!q)return null;
 // A refresh may happen after a committed answer but before "Continue".
 // Count that event at most once and return to the next unanswered question.
 const at=q.startedAt||0,events=state.events||[];let index=q.index,score=q.score,missed=[...q.missed];
 while(index<q.questions.length){
  const item=q.questions[index],e=events.find(e=>e.mode!=='review'&&e.at>=at&&e.skill===item.skill&&e.id===item.id);
  if(!e)break;
  if(e.ok)score++;else missed.push(item);index++;
 }
 return {...q,index,score:Math.min(score,q.questions.length),missed};
}
const api={read,write,clear,sanitize,recoverQuiz,workspaceKey};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSession=api;
})(globalThis);
