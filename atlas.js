/* A typed, stable-ID learning graph and evidence-based adaptive plan.
   No AI, server, profile migration, or exam-equivalence claim. */
(function(root){
'use strict';
const source=typeof module!=='undefined'&&module.exports?require('./atlas-content.js'):root.StudioAtlasContent;
const levels=['A1','A2','B1','B2','C1','C2'];
const strands={
 syntax:{label:'Sentence structure',skill:'Grammatik',practice:'Say or write a new sentence using the construction. Identify the finite verb and clause boundaries.'},
 forms:{label:'Grammar & forms',skill:'Wortformen',practice:'Change the subject, object or tense in the example. Check the articles, endings and verb form.'},
 vocabulary:{label:'Vocabulary & collocations',skill:'Wort',practice:'Create two new sentences with the target expression. Keep its preposition, article or collocation correct.'},
 reading:{label:'Reading',skill:'Lesen',practice:'Summarize the text in one or two sentences. Distinguish the facts, the main point and any qualification.'},
 listening:{label:'Listening',skill:'Hören',practice:'Listen without reading, then retell the key points. Compare your retelling with the transcript.'},
 writing:{label:'Writing',skill:'Schreiben',practice:'Write your own short text on the same purpose, with different details. Check word order, spelling, punctuation and suitability for the recipient.'},
 interaction:{label:'Spoken interaction',skill:'Dialog',practice:'Say a reply aloud, then ask a relevant follow-up question. Check that the response addresses the other speaker and the situation.'},
 mediation:{label:'Mediation',skill:'Lesen',practice:'Explain the German information to another person in your own words. Preserve the relevant facts, conditions and uncertainty.'},
 pronunciation:{label:'Pronunciation & fluency',skill:'Hören',practice:'Listen, repeat aloud, and compare vowel sounds, stress and meaningful pauses with the example. This is self-practice, not automatic pronunciation scoring.'},
 register:{label:'Register & pragmatics',skill:'Dialog',practice:'Rephrase the example for a different audience. Preserve meaning, politeness and the appropriate degree of formality.'}
};
const within={syntax:[],forms:[],vocabulary:[],reading:['vocabulary'],listening:['vocabulary'],writing:['syntax','forms'],interaction:['listening','vocabulary'],mediation:['reading','interaction'],pronunciation:['listening'],register:['interaction','writing']};
const key=(q)=>q.skill+'|'+q.id,compId=(level,strand)=>'competency:'+level+':'+strand;
const competencies=source.map(([level,strand,title,guide,example,translation,unit,theme,grammar,...raw])=>{
 const id=compId(level,strand),skill=strands[strand].skill;
 const questions=raw.map((line,i)=>{
  const [prompt,answer,b,c,hint,audio]=line.split('~');
  const listening=strand==='listening'||(strand==='pronunciation'&&(audio||/heard|spoken|recording|listen|which day|emphasis highlights|contrast carries/i.test(prompt)));
  const reading=['reading','mediation'].includes(strand);
  const passage=audio||example;
  return {id:'atlas:'+level+':'+strand+':'+i,nodeId:id,strand,skill,level,title,prompt,answer,hint,choices:b&&c?[answer,b,c]:undefined,
   match:!b&&strand==='writing'?'literal':'normal',
   ...(listening?{kind:'passage',mode:'listen',passage,audio:passage}:reading?{kind:'passage',mode:'read',passage:example}:{})};
 });
 const prev=levels[levels.indexOf(level)-1],requires=[...(prev?[compId(prev,strand)]:[]),...within[strand].map(s=>compId(level,s))];
 return {id,type:'competency',level,strand,title,guide,example,translation,unitId:level+'-'+unit,theme,grammar:grammar.split(',').filter(Boolean).map(n=>'gram:'+n),requires,questions,practice:strands[strand].practice,practiceId:'atlas:'+level+':'+strand+':self'};
});
const byId=new Map(competencies.map(x=>[x.id,x])),questions=competencies.flatMap(x=>x.questions),byQuestion=new Map(questions.map(q=>[q.id,q]));
const forLevel=level=>competencies.filter(x=>x.level===level);
const find=id=>byQuestion.get(id)||null;
const normalize=s=>String(s||'').normalize('NFC').trim().toLowerCase().replace(/ß/g,'ss').replace(/[.!?]+$/g,'').replace(/\s+/g,' ');
const surfaceKey=s=>String(s||'').normalize('NFC').trim().toLocaleLowerCase('de-DE');
const exact=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ');
function correct(q,value){return (Array.isArray(q.answer)?q.answer:[q.answer]).some(a=>(q.match==='literal'||q.choices?exact(a)===exact(value):normalize(a)===normalize(value)))}
function explain(q,value,ok,revealed=false){
 if(revealed)return 'This is the reference answer; revealing it does not demonstrate recall.';
 if(ok)return q.hint;
 if(q.match==='literal'&&normalize(value)===normalize(q.answer))return 'The words match, but capitalization or punctuation needs attention. '+q.hint;
 return 'Compare your choice with the reference. '+q.hint;
}
const slotForSkill={Wort:'vocabulary',Wortformen:'forms',Grammatik:'syntax',Lesen:'reading',Hören:'listening',Schreiben:'writing',Dialog:'interaction',Satzbau:'syntax',Schreibjournal:'writing'};
const posNames={n:'Noun',vblex:'Verb',adj:'Adjective',adv:'Adverb',pr:'Preposition',pron:'Pronoun',det:'Determiner',conj:'Conjunction',num:'Number',ij:'Interjection',phrase:'Expression'};
function build({chapters=[],tables=[],units=[],modules=[],readers=[],themes=[],words=[],questionGroups=[]}={}){
 const nodes=new Map(),edges=[],out=new Map(),incoming=new Map(),dedup=new Set(),wordById=new Map(words.map(w=>[w.id,w])),legacy=new Map();
 function put(n){if(!nodes.has(n.id))nodes.set(n.id,n)}
 function edge(from,to,relation){
  if(!nodes.has(from)||!nodes.has(to)||from===to)return;
  const k=from+'|'+to+'|'+relation;if(dedup.has(k))return;dedup.add(k);
  const e={from,to,relation};edges.push(e);if(!out.has(from))out.set(from,[]);if(!incoming.has(to))incoming.set(to,[]);out.get(from).push(e);incoming.get(to).push(e);
 }
 competencies.forEach(put);
 chapters.forEach(g=>put({...g,type:'grammar'}));
 tables.forEach(t=>put({id:'paradigm:'+t.id,type:'table',title:t.title,level:t.level,ref:t.id}));
 units.forEach(u=>put({id:'unit:'+u.id,type:'unit',title:u.title,level:u.level,ref:u.id}));
 [...modules,...readers].forEach(m=>put({id:'lesson:'+(m.id||m.unitId),type:'lesson',title:m.title,level:m.level,ref:m.id||m.unitId}));
 themes.forEach(t=>put({id:'theme:'+t.id,type:'theme',title:t.title,ref:t.id}));
 words.forEach(w=>put({id:'word:'+w.id,type:'word',title:w.de,level:w.level,ref:w.id,partOfSpeech:posNames[w.type]||w.type||'Other',gender:w.article||null,band:'frequency-based study band'}));
 const themeTerms=new Map();for(const t of themes)for(const term of t.words){const n=surfaceKey(term);if(!themeTerms.has(n))themeTerms.set(n,[]);themeTerms.get(n).push(t.id)}
 for(const c of competencies){
  for(const p of c.requires)edge(c.id,p,'builds on');
  c.grammar.forEach(g=>edge(c.id,g,'explained by'));
  edge(c.id,'unit:'+c.unitId,'applied in');edge(c.id,'theme:'+c.theme,'vocabulary theme');
 }
 for(const t of tables)edge(compId(t.level,'forms'),'paradigm:'+t.id,'reference paradigm');
 // Every grammar rule belongs to at least one same-level competency. Explicit
 // teaching links take precedence; other rules link by their real unit/topic.
 for(const g of chapters){
  const u=units.find(x=>x.grammar?.includes(Number(g.id.slice(5))));
  if(u)edge(g.id,'unit:'+u.id,'applied in');
  if(!incoming.get(g.id)?.some(e=>e.relation==='explained by')){
   const strand=/Kasus|Artikel|Dativ|Akkusativ|Genitiv|Deklination|Adjektiv|Plural|Konjugation|Tempus|Perfekt|Präteritum|Passiv|Pronomen/i.test(g.title)?'forms':/Stil|Register|Höflich|Partikel|Nominal|Modalität/i.test(g.title)?'register':'syntax';
   edge(compId(g.level,strand),g.id,'related rule');
  }
 }
 for(const u of units){
  for(const c of forLevel(u.level))if(c.unitId===u.id||c.theme===u.theme)edge('unit:'+u.id,c.id,'practises');
  edge('unit:'+u.id,'theme:'+u.theme,'vocabulary theme');
  for(const q of u.questions||[])legacy.set(q.id,{level:u.level,unitId:u.id});
 }
 for(const m of [...modules,...readers]){
  edge('lesson:'+(m.id||m.unitId),'unit:'+(m.unitId||m.id),'part of');
  for(const s of ['reading','listening','writing','vocabulary'])edge('lesson:'+(m.id||m.unitId),compId(m.level,s),'practises');
  for(const q of m.questions||[])legacy.set(q.id,{level:m.level,unitId:m.unitId});
 }
 for(const group of questionGroups)for(const q of group)if(!legacy.has(q.id))legacy.set(q.id,{level:q.level,unitId:q.unitId});
 // Exact surface occurrences connect vocabulary to actual passages, phrases
 // and grammar examples. No automatic semantic/CEFR classification is implied.
 const occurrences=new Map();
 function recordText(resource,text,relation){
  for(const token of new Set(String(text||'').match(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)||[])){
   const k=surfaceKey(token);if(!occurrences.has(k))occurrences.set(k,[]);
   const matches=occurrences.get(k);if(!matches.some(x=>x.resource===resource))matches.push({resource,relation});
  }
 }
 for(const u of units)recordText('unit:'+u.id,(u.phrases||[]).map(p=>p[0]).join(' '),'appears in course phrases');
 for(const m of [...modules,...readers])recordText('lesson:'+(m.id||m.unitId),m.text,'appears in passage');
 for(const g of chapters)recordText(g.id,g.example,'appears in grammar example');
 for(const w of words){
  const wid='word:'+w.id;
  edge(wid,compId(w.level,'vocabulary'),'study band');
  if(['n','adj','vblex','pr','pron','det'].includes(w.type))edge(wid,compId(w.level,'forms'),'word forms');
  for(const t of themeTerms.get(surfaceKey(w.de))||[])edge(wid,'theme:'+t,'curated theme');
  const contexts=(occurrences.get(surfaceKey(w.de))||[]).slice().sort((a,b)=>Math.abs(levels.indexOf(nodes.get(a.resource)?.level)-levels.indexOf(w.level))-Math.abs(levels.indexOf(nodes.get(b.resource)?.level)-levels.indexOf(w.level)));
  for(const x of contexts.slice(0,8))edge(wid,x.resource,x.relation);
 }
 function neighbors(id,relation=null){
  return (out.get(id)||[]).filter(e=>!relation||e.relation===relation).map(e=>({...e,node:nodes.get(e.to)}));
 }
 function back(id){return (incoming.get(id)||[]).map(e=>({...e,node:nodes.get(e.from)}))}
 function wordInfo(w){
  const labels=[posNames[w.type]||'Other',...(w.article?[w.article]:[]),w.level==='Reference'?'Dictionary reference':w.level+' · approximate frequency band'];
  return {labels,contexts:(occurrences.get(surfaceKey(w.de))||[]).slice().sort((a,b)=>Math.abs(levels.indexOf(nodes.get(a.resource)?.level)-levels.indexOf(w.level))-Math.abs(levels.indexOf(nodes.get(b.resource)?.level)-levels.indexOf(w.level))).slice(0,6).map(x=>({...x,node:nodes.get(x.resource)})).filter(x=>x.node),themes:(themeTerms.get(surfaceKey(w.de))||[]).map(id=>nodes.get('theme:'+id)).filter(Boolean),
   competencies:[byId.get(compId(w.level,'vocabulary')),['n','adj','vblex','pr','pron','det'].includes(w.type)?byId.get(compId(w.level,'forms')):null].filter(Boolean)};
 }
 function linkedCompetencies(id){
  const connected=[...neighbors(id),...back(id)].map(x=>x.node).filter(n=>n?.type==='competency');
  return [...new Map(connected.map(n=>[n.id,n])).values()];
 }
 function forQuestion(q){
  if(!q)return [];
  if(q.nodeId)return [byId.get(q.nodeId)].filter(Boolean);
  if(byQuestion.has(q.id))return [byId.get(byQuestion.get(q.id).nodeId)];
  if(nodes.has(q.id)&&nodes.get(q.id).type==='grammar'){const level=nodes.get(q.id).level;return linkedCompetencies(q.id).sort((a,b)=>Number(b.level===level)-Number(a.level===level))}
  if(wordById.has(q.id))return wordInfo(wordById.get(q.id)).competencies;
  if(q.id?.startsWith('table:')){const m=/^table:(.+):\d+:\d+$/.exec(q.id);if(m)return linkedCompetencies('paradigm:'+m[1]);}
  if(q.id?.startsWith('form|')){
   try{const w=wordById.get(decodeURIComponent(q.id.split('|')[1]||''));if(w)return [byId.get(compId(w.level,'forms'))].filter(Boolean)}catch(_){}
  }
  const level=q.level||legacy.get(q.id)?.level,strand=slotForSkill[q.skill];
  return [byId.get(compId(level,strand))].filter(Boolean);
 }
 const counts={};for(const n of nodes.values())counts[n.type]=(counts[n.type]||0)+1;
 return {nodes,edges,neighbors,back,linkedCompetencies,forQuestion,wordInfo,counts};
}
// Competency evidence is based on dedicated questions, not on unrelated
// activity counts, self-rated confidence, or the user's selected level.
function evidenceIndex(state){
 const map=new Map();
 for(const e of state.events||[]){if(e.mode==='review')continue;const k=e.skill+'|'+e.id;if(!map.has(k))map.set(k,[]);map.get(k).push(e)}
 for(const a of map.values())a.sort((x,y)=>x.at-y.at);
 return map;
}
function itemEvidence(q,state,index=evidenceIndex(state),now=Date.now()){
 const history=index.get(key(q))||[],last=history.at(-1),successes=history.filter(e=>e.ok&&Number.isFinite(e.at));
 const spaced=successes.length>=2&&successes.at(-1).at-successes[0].at>=86400000;
 const card=state.cards?.[q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id];
 return {attempted:!!last,correct:!!last?.ok,weak:!!last&&!last.ok,retained:!!last?.ok&&spaced,due:!!card&&card.due<=now,last:last?.at||0};
}
function stats(node,state,index=evidenceIndex(state),now=Date.now()){
 const a=node.questions.map(q=>itemEvidence(q,state,index,now)),seen=a.filter(x=>x.attempted).length,correct=a.filter(x=>x.correct).length,retained=a.filter(x=>x.retained).length,weak=a.filter(x=>x.weak).length,due=a.filter(x=>x.due).length;
 return {total:a.length,seen,correct,retained,weak,due,
  status:weak?'Needs review':!seen?'Not assessed':retained===a.length?'Repeated success':correct===a.length?'Demonstrated in these tasks':'In progress',
  selfPracticed:(index.get('AtlasPractice|'+node.practiceId)||[]).some(e=>e.ok)};
}
function overview(level,state,now=Date.now()){
 const index=evidenceIndex(state);
 return forLevel(level).map(node=>({node,...stats(node,state,index,now)}));
}
function recommendations(level,state,now=Date.now()){
 const index=evidenceIndex(state),rank=forLevel(level).map(node=>{
  const s=stats(node,state,index,now);
  const foundation=node.requires.map(id=>byId.get(id)).filter(Boolean).map(n=>({node:n,...stats(n,state,index,now)})).find(r=>r.weak>0);
  // Never force an advanced learner to complete unassessed earlier levels.
  const sameLevelGaps=node.requires.map(id=>byId.get(id)).filter(n=>n?.level===level&&stats(n,state,index,now).seen===0).length;
  const reason=foundation?'Recent error in prerequisite: '+foundation.node.title:s.weak?'Revisit a recent incorrect response.':s.due?'Scheduled flashcard review is due.':s.seen<s.total?'Assess new learning outcomes.':s.retained<s.total?'Repeat on another day to strengthen evidence.':'Review to maintain performance.';
  return {node,foundation:foundation?.node||null,stats:s,reason,priority:100*s.weak+35*s.due+12*(s.total-s.seen)+3*(s.total-s.retained)+(foundation?15:0)-(s.seen?0:8*sameLevelGaps)};
 });
 return rank.sort((a,b)=>b.priority-a.priority||a.node.id.localeCompare(b.node.id));
}
function plan(level,state,{limit=10,diagnostic=false,now=Date.now()}={}){
 const index=evidenceIndex(state),seen=new Set(),result=[],max=Math.max(1,Math.min(20,limit));
 const order=diagnostic?forLevel(level).map(node=>({node})):recommendations(level,state,now);
 const itemOrder=node=>node.questions.map(q=>({q,e:itemEvidence(q,state,index,now)})).sort((a,b)=>
  (Number(b.e.weak)*100+Number(b.e.due)*30+Number(!b.e.attempted)*20+Number(!b.e.retained)*5)-(Number(a.e.weak)*100+Number(a.e.due)*30+Number(!a.e.attempted)*20+Number(!a.e.retained)*5)||a.e.last-b.e.last);
 function add(q){if(q&&!seen.has(q.id)&&result.length<max){seen.add(q.id);result.push(q)}}
 for(const r of order)add(itemOrder(!diagnostic&&r.foundation?r.foundation:r.node)[0]?.q);
 for(const r of order){for(const x of itemOrder(r.node))add(x.q);if(result.length>=max)break}
 return result;
}
const api={levels,strands,competencies,questions,byId,find,forLevel,build,correct,explain,stats,evidenceIndex,overview,recommendations,plan,compId};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioAtlas=api;
})(globalThis);
