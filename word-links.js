/* Conservative form lookup. Ambiguous forms are shown as alternatives.
   This is a reference index, not an automatic sentence parser. */
(function(root){
'use strict';
const key=s=>String(s||'').normalize('NFC').toLocaleLowerCase('de');
const functions=[
 ['der','Definite article or relative pronoun','def'],['die','Definite article or relative pronoun','def'],
 ['das','Definite article, demonstrative or relative pronoun','def'],['den','Accusative masculine or dative plural article','def'],
 ['dem','Dative masculine/neuter article','def'],['des','Genitive masculine/neuter article','def'],
 ['ein','Indefinite article','ein'],['eine','Indefinite article','ein'],['einen','Accusative masculine indefinite article','ein'],
 ['einem','Dative indefinite article','ein'],['einer','Dative/genitive feminine indefinite article','ein'],
 ['kein','Negative determiner','kein'],['keine','Negative determiner','kein'],['nicht','Negation','negation'],
 ['ich','First-person singular pronoun','personal'],['mich','Accusative of ich','personal'],['mir','Dative of ich','personal'],
 ['du','Second-person singular pronoun','personal'],['dich','Accusative of du','personal'],['dir','Dative of du','personal'],
 ['ihm','Dative of er or es','personal'],['ihnen','Dative plural pronoun','personal'],['sich','Reflexive pronoun','reflexive'],
 ['weil','Reason conjunction · verb final','subordinate'],['dass','Statement conjunction · verb final','subordinate'],
 ['ob','Indirect yes/no question · verb final','nclause'],['wenn','Condition or repeated time','time-clauses'],
 ['als','Single past time or comparison','time-clauses'],['wann','Time question','time-clauses'],
 ['obwohl','Concession · verb final','concessive'],['trotzdem','Sentence adverb · verb second','concessive'],
 ['damit','Purpose conjunction or pronominal adverb','purpose'],['zu','Preposition or infinitive marker','infinitive'],
 ['mit','Preposition with dative','prep-dat'],['bei','Preposition with dative','prep-dat'],['von','Preposition with dative','prep-dat'],
 ['für','Preposition with accusative','prep-acc'],['ohne','Preposition with accusative','prep-acc'],
 ['auf','Two-way preposition or separable prefix','two-way'],['in','Two-way preposition','two-way'],
 ['an','Two-way preposition or prefix','two-way'],['über','Two-way preposition','two-way'],
 ['sei','Konjunktiv I of sein','verb-sein'],['wäre','Konjunktiv II of sein','verb-sein'],
 ['hätte','Konjunktiv II of haben','verb-haben'],['würde','Konjunktiv II of werden','verb-werden'],
 ['worden','Participle of werden in the perfect process passive','passive'],
 ['doch','Contrast or modal particle; interpretation depends on context','modal-particles'],
 ['ja','Yes or modal particle; interpretation depends on context','modal-particles'],
 ['nur','Focus particle','precision'],['sondern','Corrective coordinating conjunction','precision'],
 ['je','First part of je … desto','correlative'],['desto','Second part of je … desto','correlative']
];
const separable=[
 ['aufstehen','auf','stehe|stehst|steht|stehen|steht|stehen','aufgestanden','sein'],
 ['anrufen','an','rufe|rufst|ruft|rufen|ruft|rufen','angerufen','haben'],
 ['einkaufen','ein','kaufe|kaufst|kauft|kaufen|kauft|kaufen','eingekauft','haben'],
 ['ankommen','an','komme|kommst|kommt|kommen|kommt|kommen','angekommen','sein'],
 ['mitkommen','mit','komme|kommst|kommt|kommen|kommt|kommen','mitgekommen','sein'],
 ['aufmachen','auf','mache|machst|macht|machen|macht|machen','aufgemacht','haben'],
 ['zuhören','zu','höre|hörst|hört|hören|hört|hören','zugehört','haben'],
 ['teilnehmen','teil','nehme|nimmst|nimmt|nehmen|nehmt|nehmen','teilgenommen','haben']
];
// A deliberately bounded list: irregular and separable verbs must not be
// inferred from spelling alone. The auxiliary here is haben for these senses.
const regularSet=new Set(('lernen machen spielen kaufen fragen sagen leben wohnen hören kochen suchen brauchen öffnen schließen').split(' '));
regularSet.delete('schließen'); // strong verb
for(const v of ('arbeiten antworten warten reden kosten helfen').split(' '))if(v!=='helfen')regularSet.add(v);
for(const v of ('besuchen bezahlen benutzen erklären erzählen verkaufen bestellen verändern versuchen erinnern erleben entdecken entwickeln erreichen erlauben erwarten '+
 'studieren telefonieren informieren organisieren diskutieren akzeptieren interessieren reparieren kontrollieren formulieren '+
 'fragen antworten fragen üben erklären planen hoffen wünschen zeigen fragen glauben fragen spielen tanzen lachen reisen '+
 'wohnen leben lernen üben sammeln feiern malen bauen testen planen prüfen ändern rechnen zeichnen regnen '+
 'sparen teilen folgen danken melden setzen stellen legen setzen nutzen wechseln handeln wandern').split(' ')){
 // Reisen, wandern, folgen and ändern may select sein or have special behavior.
 if(v.endsWith('en')&&!['reisen','wandern','folgen','regnen','handeln'].includes(v))regularSet.add(v);
}
const persons=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
function regularVerb(w){
 if(w?.type!=='vblex'||!regularSet.has(w.de))return null;
 const verb=w.de,stem=verb.slice(0,-2),e=/(?:[td]|[^aeiouäöülrmn][mn])$/.test(stem),sibilant=/[sßxz]$/.test(stem);
 const present=[stem+'e',stem+(e?'est':sibilant?'t':'st'),stem+(e?'et':'t'),verb,stem+(e?'et':'t'),verb];
 const pastStem=stem+(e?'e':'')+'te',past=[pastStem,pastStem+'st',pastStem,pastStem+'n',pastStem+'t',pastStem+'n'];
 const noGe=/^(be|emp|ent|er|ge|miss|ver|zer)/.test(verb)||verb.endsWith('ieren');
 return {present:persons.map((p,i)=>[p,present[i]]),past:past[0],pastRows:persons.map((p,i)=>[p,past[i]]),
  participle:(noGe?'':'ge')+stem+(e?'et':'t'),aux:'haben'};
}
function verbQuestions(w,lex,lab){
 const regular=regularVerb(w),known=lab.byId.get('verb-'+w.de),v=regular||lex.verbForms(w);
 if(!v)return [];
 const forms={present:v.present};
 if(regular)forms.past=regular.pastRows;
 else if(known)forms.past=known.rows.map(r=>[r[0],r[2]]);
 return Object.entries(forms).flatMap(([tense,rows])=>rows.map(([person,form],i)=>({
  skill:'Grammatik',id:'vform:'+encodeURIComponent(w.id)+':'+tense+':'+i,
  prompt:w.de+' · '+(tense==='present'?'Präsens':'Präteritum')+' · '+person,
  answer:form,hint:person+' '+form
 })));
}
function resolveVerbQuestion(id,words,lex,lab){
 const m=/^vform:([^:]+):(present|past):([0-5])$/.exec(id);if(!m)return null;
 let wordId;try{wordId=decodeURIComponent(m[1])}catch{return null}
 const w=words.find(w=>w.id===wordId);return w?verbQuestions(w,lex,lab).find(q=>q.id===id)||null:null;
}
function chartRefs(w){
 if(!w)return [];
 if(w.type==='n')return ['def','ein','adj-mixed','relative'];
 if(w.type==='vblex')return ['bracket','past','subordinate','conditional'];
 if(w.type==='adj')return ['adj-weak','adj-mixed','adj-strong','comparison'];
 if(w.type==='pr')return ['prep-dat','prep-acc','two-way','prepositional-verb'];
 if(w.type==='pron'||w.type==='det')return ['personal','def','relative'];
 if(w.type==='conj')return ['subordinate','concessive','time-clauses'];
 return ['v2','focus'];
}
function build(words,lex,lab){
 const forms=new Map(),lemmas=new Map();
 function put(form,entry){
  if(!form||form==='—')return;
  const k=key(form),a=forms.get(k)||[];
  if(!a.some(x=>x.word?.id===entry.word?.id&&x.chart===entry.chart&&x.role===entry.role))a.push({...entry,form});
  forms.set(k,a);
 }
 for(const w of words){
  if(!lemmas.has(key(w.de)))lemmas.set(key(w.de),w);
  put(w.de,{word:w,role:w.type,chart:chartRefs(w)[0]});
  const n=w.type==='n'?lex.nounForms(w):null;
  for(const rows of [n?.singular,n?.plural])for(const [c,a,form] of rows||[]){
   put(form,{word:w,role:c+(rows===n?.plural?' plural':' singular'),chart:'def'});
  }
  const v=w.type==='vblex'?(regularVerb(w)||lex.verbForms(w)):null;
  for(const [person,form] of v?.present||[])put(form,{word:w,role:'Präsens · '+person,chart:'verb-'+w.de});
  for(const [person,form] of v?.pastRows||[])put(form,{word:w,role:'Präteritum · '+person,chart:'past'});
  if(v){put(v.past,{word:w,role:'Präteritum',chart:'verb-'+w.de});put(v.participle,{word:w,role:'Partizip II',chart:'past'})}
  if(w.type==='adj'&&['klein','groß','gut','neu','alt','schnell','schön','lang','kurz','kalt','warm','teuer','billig','wichtig','richtig','frei','klar','schlecht','leicht','schwer'].includes(w.de)){
   const stem=w.de==='teuer'?'teur':w.de;
   for(const e of ['e','en','em','er','es'])put(stem+e,{word:w,role:'Adjektiv · -'+e,chart:'adj-mixed'});
  }
 }
 for(const c of lab.charts.filter(c=>c.id.startsWith('verb-'))){
  const w=lemmas.get(c.id.slice(5));if(!w)continue;
  for(const row of c.rows)for(const col of [1,2,6,7]){
   const f=row[col];put(f,{word:w,role:c.cols[col]+' · '+row[0],chart:c.id});
  }
 }
 for(const [form,role,chart] of functions)put(form,{role,chart,meaning:role});
 function lookup(token,sentence=''){
  const all=[...(forms.get(key(token))||[])],tokens=key(sentence).match(/[\p{L}\p{M}]+/gu)||[];
  // A separated prefix is proposed only when both pieces occur in the sentence.
  for(const [lemma,prefix,finite,part] of separable){
   const w=lemmas.get(key(lemma));if(!w)continue;
   if(tokens.includes(prefix)&&(finite.split('|').includes(key(token))||key(token)===prefix&&finite.split('|').some(f=>tokens.includes(f))))
    all.unshift({word:w,form:token,role:'Trennbares Verb · '+lemma,chart:'bracket'});
   if(key(token)===part)all.unshift({word:w,form:token,role:'Partizip II · '+lemma,chart:'past'});
  }
  // German nouns are capitalized; retain alternatives for sentence-initial words.
  return all.sort((a,b)=>Number(b.word?.de===token)-Number(a.word?.de===token)).slice(0,12);
 }
 return {lookup};
}
const api={build,chartRefs,regularVerb,verbQuestions,resolveVerbQuestion};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioWordLinks=api;
})(globalThis);
