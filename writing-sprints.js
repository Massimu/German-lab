/* Original open writing prompts with self-assessment criteria. These are
   practice tasks and do not produce an automated proficiency grade. */
(function(root){
'use strict';
const source=`
@A1
A message to a friend|a1-time|Write a short message inviting a friend to meet tomorrow. Include a time and place.|Name a time|Name a place|Ask a question
Introduce your home|a1-articles|Describe your home in three short sentences.|Name two rooms or objects|Use articles|Use a complete sentence
@A2
A change of plans|a2-weil|Tell a friend why your plans changed and suggest another day.|Explain the reason|Use weil or another reason connector|Suggest a new time
A hotel enquiry|a2-ob|Ask a hotel whether a room is available for two nights.|State the dates or duration|Ask an indirect question|Use a polite opening
@B1
A delayed delivery|b1-pluperf|Write to a shop explaining what happened before you contacted them and what you need now.|Describe the sequence|Explain the problem|Make a clear request
A proposal for a club|b1-condition|Suggest a change to a club meeting and explain what would improve.|State the proposal|Use a hypothetical condition|Give a reason
@B2
A balanced recommendation|b2-contrast|Write a short recommendation comparing two options and acknowledging a disadvantage.|Compare both options|Use a concession|Give a justified recommendation
A formal status update|b2-reported|Summarize a colleague's statement that a review is complete and explain the next step.|Attribute the statement|Distinguish fact from reported speech|State the next step
@C1
An evidence-based summary|c1-modal|Summarize a finding from a small sample and explain what remains uncertain.|Qualify the inference|Name the limitation|Use a coherent formal register
A procedural note|c1-seinzu|Write a formal note explaining what must be checked before approval.|State the requirement|Explain the order of steps|Use precise formal wording
@C2
A nuanced response|c2-negscope|Respond to criticism by distinguishing the method from its application.|Clarify the scope of criticism|Acknowledge a valid concern|Avoid overstating the evidence
An executive synthesis|c2-paraphrase|Write a concise synthesis distinguishing evidence of association from proof of causation.|Preserve the distinction|Use appropriate qualification|Maintain parallel structure
`;
function parse(){let level='',items=[];for(const line of source.trim().split('\n')){
 if(line.startsWith('@')){level=line.slice(1);continue}
 const [title,topic,prompt,...checks]=line.split('|');items.push({id:'sprint:'+level+':'+items.filter(x=>x.level===level).length,level,title,topic,prompt,checks});
}return items}
const items=parse(),durations=[5,10,20];
function create(taskId,minutes=10,now=Date.now(),id=crypto.randomUUID()){
 const task=items.find(t=>t.id===taskId);if(!task||!durations.includes(minutes)||!Number.isSafeInteger(now))return null;
 return {id,taskId,minutes,startedAt:now,deadline:now+minutes*60000,finishedAt:null};
}
function valid(r){return !!r&&typeof r.id==='string'&&/^[a-f0-9-]{36}$/i.test(r.id)&&items.some(t=>t.id===r.taskId)&&durations.includes(r.minutes)&&Number.isSafeInteger(r.startedAt)&&r.deadline===r.startedAt+r.minutes*60000&&(r.finishedAt===null||Number.isSafeInteger(r.finishedAt)&&r.finishedAt>=r.startedAt)}
function remaining(r,now=Date.now()){return valid(r)?Math.max(0,Math.ceil((r.deadline-now)/1000)):0}
const api={items,durations,create,valid,remaining};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioWritingSprints=api;
})(globalThis);
