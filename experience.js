/* Deterministic learning UI helpers. No network, model, or profile migration. */
(function(root){
'use strict';
const key=s=>String(s??'').normalize('NFC').trim().toLocaleLowerCase('de').replace(/\s+/g,' ');
const tokens=s=>String(s??'').match(/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu)||[];
function lexicon(words,modules,forms){
 const exact=new Map(),inflected=new Map(),phrases=new Map();
 function put(map,k,value){if(!k)return;const a=map.get(k)||[];if(!a.some(x=>x.word?.id===value.word?.id&&x.meaning===value.meaning&&x.form===value.form))a.push(value);map.set(k,a)}
 for(const w of words){
  const v={word:w,meaning:w.en,form:w.de,source:'Study vocabulary'};
  put(exact,key(w.de),v);if(w.article)put(exact,key(w.article+' '+w.de),v);
  const f=forms?.nounForms?.(w),verb=forms?.verbForms?.(w);
  for(const rows of [f?.singular,f?.plural])for(const r of rows||[])if(r[2]){put(inflected,key(r[2]),{...v,form:r[2],source:'Verified noun form'});put(inflected,key(r[1]+' '+r[2]),{...v,form:r[1]+' '+r[2],source:'Verified noun form'})}
  for(const r of verb?.present||[])put(inflected,key(r[1]),{...v,form:r[1],source:'Verified verb form'});
 }
 for(const m of modules)for(const [de,en] of m.glossary||[])put(phrases,key(de),{meaning:en,form:de,source:'Curated expression',resource:m.id||m.unitId});
 function lookup(text,context=[]){
  const k=key(text.replace(/^[\s“„"'(]+|[\s”"'.,!?;:)]+$/g,''));
  const local=context.filter(([de])=>key(de)===k).map(([de,en])=>({meaning:en,form:de,source:'Meaning in this lesson'}));
  const options=[...local,...(phrases.get(k)||[]),...(exact.get(k)||[]),...(inflected.get(k)||[])];
  return [...new Map(options.map(x=>[key(x.meaning)+'|'+(x.word?.type||''),x])).values()].slice(0,8)
 }
 return {lookup};
}
// Local-calendar day boundaries, including daylight-saving changes.
function calendar(cards,now=Date.now(),length=7){
 const start=new Date(now);start.setHours(0,0,0,0);const days=[];
 for(let i=0;i<length;i++){const d=new Date(start);d.setDate(d.getDate()+i);const end=new Date(d);end.setDate(end.getDate()+1);days.push({date:d.getTime(),end:end.getTime(),due:0,hard:0})}
 let overdue=0,after=0,hard=0;
 for(const c of Object.values(cards||{})){if(!Number.isFinite(c.due))continue;const difficult=['again','hard'].includes(c.rating);if(difficult)hard++;
  if(c.due<start.getTime()){overdue++;days[0].due++;if(difficult)days[0].hard++;continue}
  const d=days.find(d=>c.due>=d.date&&c.due<d.end);if(!d){after++;continue}d.due++;if(difficult)d.hard++;
 }
 return {days,overdue,after,hard};
}
function difficulty(card,now=Date.now()){
 if(!card)return {label:'New',tone:'new'};
 if(card.rating==='again'||card.rating==='hard')return {label:card.rating==='again'?'Retry':'Hard',tone:'hard'};
 return {label:card.rating==='easy'?'Easy':card.rating==='good'?'Good':'Scheduled',tone:card.due<=now?'due':'known'};
}
function searchGraph(graph,words,query,level,limit=24){
 const q=key(query);if(q.length<2)return [];
 const results=[];
 function score(text,detail){const t=key(text),d=key(detail);return t===q?100:t.startsWith(q)?65:t.includes(q)?42:d.includes(q)?14:0}
 for(const n of graph.nodes.values()){
  if(n.type==='word')continue;
  const s=score(n.title,[n.rule,n.example,n.guide,n.level].join(' '));
  if(s)results.push({kind:n.type,title:n.title,level:n.level,ref:n.id,score:s+(n.level===level?5:0)});
 }
 for(const w of words){const title=(w.article?w.article+' ':'')+w.de,s=Math.max(score(w.de,w.en),score(title,w.en));if(s)results.push({kind:'word',title,level:w.level,ref:w.id,score:s+(w.level===level?5:0),meaning:w.en})}
 return results.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'de')).slice(0,limit);
}
// Original diagrams. Roles explicitly label syntax; no guessed parse.
const diagrams={
 0:{title:'Verb in position 2',lines:[[['Heute','Position 1'],['lerne','Finite verb'],['ich Deutsch.','Rest']],[['Ich','Position 1'],['lerne','Finite verb'],['heute Deutsch.','Rest']]],explain:'The first slot may be a time expression or a subject; the finite verb stays in the second slot.'},
 1:{title:'Verb first in yes/no questions',lines:[[['Lernst','Finite verb'],['du','Subject'],['Deutsch?','Rest']]],explain:'Start the question with the finite verb.'},
 5:{title:'Who does what to whom?',lines:[[['Der Mann','Nominative'],['sieht','Finite verb'],['den Hund.','Accusative']],[['Der Hund','Nominative'],['sieht','Finite verb'],['den Mann.','Accusative']]],explain:'The article changes with the role. In these examples der marks the subject and den the masculine direct object.'},
 9:{title:'The sentence bracket',lines:[[['Ich','Subject'],['stehe','Finite verb'],['um sieben Uhr','Middle field'],['auf.','Prefix']]],explain:'The separable prefix closes the bracket.'},
 10:{title:'Modal verb bracket',lines:[[['Ich','Subject'],['möchte','Finite verb'],['heute','Middle field'],['lernen.','Infinitive']]],explain:'The modal is conjugated and the main verb is an infinitive at the end.'},
 14:{title:'Place or destination?',lines:[[['Ich bin','Location'],['in der Küche.','Dative']],[['Ich gehe','Destination'],['in die Küche.','Accusative']]],explain:'With two-way prepositions, a location uses dative; a directed destination uses accusative. Not all movement takes accusative.'},
 15:{title:'Perfect tense bracket',lines:[[['Ich','Subject'],['habe','Auxiliary'],['gestern','Middle field'],['gelernt.','Participle']]],explain:'The auxiliary is finite; the participle is at the end.'},
 19:{title:'Two objects',lines:[[['Ich','Nominative'],['gebe','Finite verb'],['dem Kind','Dative'],['das Buch.','Accusative']]],explain:'The recipient is dative, the thing given is accusative.'},
 21:{title:'Main clause vs subordinate clause',lines:[[['Ich bleibe zu Hause,','Main clause'],['weil','Connector'],['es','Subject'],['regnet.','Finite verb']]],explain:'Weil normally sends the finite verb to the end of its clause.'},
 33:{title:'Relative pronoun and verb',lines:[[['Das ist der Mann,','Antecedent'],['den','Accusative'],['ich','Subject'],['kenne.','Finite verb']]],explain:'Den agrees with Mann in gender and number; its role in the relative clause is accusative.'},
 39:{title:'From active to passive',lines:[[['Die Ärztin','Agent'],['untersucht','Finite verb'],['den Patienten.','Accusative']],[['Der Patient','Nominative'],['wird','Auxiliary'],['untersucht.','Participle']]],explain:'The active direct object becomes the passive subject. The agent need not be mentioned.'},
 49:{title:'Reported speech',lines:[[['Er sagt:','Reporting'],['„Ich bin müde.“','Direct speech']],[['Er sagt,','Reporting'],['er','Subject'],['sei','Konjunktiv I'],['müde.','Rest']]],explain:'Konjunktiv I can mark that the statement is being reported rather than affirmed by the reporter.'},
 55:{title:'Participle as adjective',lines:[[['Der Mann,','Noun'],['der wartet,','Relative clause'],['liest.','Finite verb']],[['Der','Article'],['wartende','Modifier'],['Mann','Noun'],['liest.','Finite verb']]],explain:'A present participle can condense a relative clause and takes an adjective ending.'},
 57:{title:'Correlated comparison',lines:[[['Je mehr','Connector'],['du übst,','Subordinate clause'],['desto besser','Connector'],['sprichst du.','Main clause']]],explain:'The first clause uses subordinate order; the second puts the finite verb after the comparative phrase.'},
 70:{title:'Action to noun phrase',lines:[[['Die Firma','Subject'],['prüft','Finite verb'],['die Daten.','Object']],[['Die Prüfung','Nominalization'],['der Daten','Genitive'],['erfolgt durch die Firma.','Rest']]],explain:'Nominal style packages an action into a noun phrase. Verbal style often reads more directly.'},
 78:{title:'Change the focus',lines:[[['Morgen','Time / focus'],['besprechen','Finite verb'],['wir den Plan.','Rest']],[['Den Plan','Object / focus'],['besprechen','Finite verb'],['wir morgen.','Rest']]],explain:'Fronting a different constituent changes the information structure without changing the verb-second rule.'}
};
const api={key,tokens,lexicon,calendar,difficulty,searchGraph,diagrams};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioExperience=api;
})(globalThis);
