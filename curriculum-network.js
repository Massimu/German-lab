/* Explicit learning strands connect existing syllabus topics across levels.
   These are suggested teaching sequences, not mandatory prerequisites.
   Example-word edges are exact, unambiguous lemma matches only. */
(function(root){
'use strict';
const strands=[
 ['Articles and case','a1-gender a1-nom a1-articles a1-acc a2-dative a2-pluraldat b1-gen b1-genname b1-weaknoun'],
 ['Determiners','a1-indef a1-poss a2-poss a2-possplural b1-strongadj'],
 ['Adjective endings','a1-articles a2-weak a2-mixed a2-strong b1-strongadj b2-nomadj c1-attribute c2-attribute'],
 ['Nominal style','a1-capital b2-nominal c1-nominal c1-nomverb c2-nominal c2-nominal-extra'],
 ['Negation and scope','a1-neg b1-brauchen c2-scope c2-negscope c2-scopefocus c2-scopeverb'],
 ['Pronouns','a1-pron a2-reflex b1-pronomperson b2-pronorder c1-focuspart'],
 ['Main clause order','a1-sentence a1-v2 a1-question a1-separate b1-order-adverb c1-wordorder c2-cleft'],
 ['Verb forms','a1-present a1-stem a1-sein a2-past b1-future a1-perfect a2-participle b1-paststrong b1-pluperf b2-future2'],
 ['Perfect auxiliaries','a1-perfect a1-motion a2-prefix a2-ieren a2-participle b1-pluperf'],
 ['Commands','a1-modal a2-imperative-ihr'],
 ['Modality','a1-modal a2-modalpast b1-brauchen b2-double c1-modal c1-modalperf c2-modal'],
 ['Hypothetical meaning','b1-condition b2-irrealis c1-irrealis c2-mood c2-modal'],
 ['Reported speech','a1-question a2-ob a2-dass b1-indirect b2-indirect b2-reported b2-replacement c1-soll c1-reportedtime c2-report'],
 ['Subordinate clauses','a2-weil a2-dass a2-ob b1-purpose b1-concession b2-result c1-discourse c2-contrast'],
 ['Time relations','a1-time a2-before a2-als b1-beforeafter b1-pluperf c1-reportedtime'],
 ['Prepositions','a1-prep a1-location a2-direction a2-preps b1-prepverb b1-da b2-prepgen c1-nomprep'],
 ['Relative clauses','b1-relsub b1-relobj b1-relprep b2-relwas c2-genrel'],
 ['Passive voice','b1-passive b2-statepass b2-passperf b2-modalpass c1-subjectless c1-bekommen c1-seinzu'],
 ['Infinitive clauses','a2-inf b1-infcomma b2-infalt c1-control c1-punct c2-infgroup'],
 ['Participles','a2-participle b2-part1 b2-participle c1-attribute c2-attribute'],
 ['Comparison','a2-compare a2-equal b2-je c2-parallel'],
 ['Connectors','a2-weil b1-concession b1-paired b2-contrast b2-pairs b2-consequence-extra c1-discourse c2-concess'],
 ['Purpose and result','b1-purpose b2-purpose b2-result b2-consequence-extra'],
 ['Focus and register','a1-address b2-register c1-focus c1-particles c1-focuspart c1-doch-extra c2-cleft c2-register'],
 ['Verb complements','a1-modal b1-verbvalency b1-prepverb b1-reflex-prep c1-function c1-correlates c2-correlate'],
 ['Verb clusters','a1-separate a2-prefix b2-double c1-modalperf c1-separable c2-clusters'],
 ['Writing conventions','a1-alphabet a1-capital a2-ordinal b1-infcomma c1-punct c1-spelling c2-hyphen c2-capital'],
 ['Reformulation','b2-nominal b2-nomadj-extra c1-nominal c1-nomverb c2-nominal c2-paraphrase'],
 ['Ellipsis and parallelism','b1-paired b2-pairs c2-ellipsis c2-parallel c2-ellipsis-extra'],
 ['Quantification','a1-indef a1-neg b2-nomadj c2-negscope c2-scopefocus'],
 ['Compounds and derivation','a1-gender a1-plural b1-weaknoun c1-altern c2-genitive-chains']
];
const levels=['A1','A2','B1','B2','C1','C2'];
const levelNo=l=>levels.indexOf(l);
function build(syllabus,{missions=[],contrasts=[],words=[],units=[]}={}){
 const nodes=new Map(syllabus.items.map(t=>[t.id,{topic:t,strands:[],before:new Set(),next:new Set(),related:new Set(),missions:[],contrasts:[],words:[],units:[]}]));
 for(const [name,idsText] of strands){
  const ids=idsText.split(' ').filter(id=>nodes.has(id));
  for(const id of ids){
   const n=nodes.get(id),level=levelNo(n.topic.level);n.strands.push(name);
   const other=ids.filter(x=>x!==id);
   const before=other.filter(x=>levelNo(nodes.get(x).topic.level)<level);
   const after=other.filter(x=>levelNo(nodes.get(x).topic.level)>level);
   const b=Math.max(...before.map(x=>levelNo(nodes.get(x).topic.level)));
   const a=Math.min(...after.map(x=>levelNo(nodes.get(x).topic.level)));
   for(const x of before)if(levelNo(nodes.get(x).topic.level)===b)n.before.add(x);
   for(const x of after)if(levelNo(nodes.get(x).topic.level)===a)n.next.add(x);
   for(const x of other)n.related.add(x);
  }
 }
 const byLemma=new Map();
 for(const w of words){
  if(!['n','vblex','adj','adv'].includes(w.type))continue;
  const k=w.de.normalize('NFC').toLocaleLowerCase('de-DE'),a=byLemma.get(k)||[];
  a.push(w);byLemma.set(k,a);
 }
 const wordTopics=new Map();
 for(const [id,n] of nodes){
  // Same-domain topics are related references, not prerequisite claims.
  if(n.related.size<3)for(const [other,m] of nodes){
   if(other!==id&&m.topic.domain===n.topic.domain&&m.topic.level===n.topic.level)n.related.add(other);
  }
  const tokens=s=>[...new Set((s||'').toLocaleLowerCase('de-DE').match(/[\p{L}\p{M}]+/gu)||[])];
  const found=[];
  for(const token of tokens(n.topic.example)){
   const matches=byLemma.get(token);
   if(matches?.length===1){const w=matches[0];found.push(w);
    const list=wordTopics.get(w.id)||[];list.push(id);wordTopics.set(w.id,list)}
  }
  n.words=found;
  n.missions=missions.filter(m=>m.refs?.includes(id));
  n.contrasts=contrasts.filter(r=>r[0]===id);
  const target=new Set(found.map(w=>w.de.toLocaleLowerCase('de-DE')));
  n.units=units.map(u=>{
   const text=(u.phrases||[]).map(p=>p[0]).join(' ').toLocaleLowerCase('de-DE');
   const seen=new Set(text.match(/[\p{L}\p{M}]+/gu)||[]);
   return {unit:u,hits:[...target].filter(t=>seen.has(t)).length};
  }).filter(x=>x.hits>=2).sort((a,b)=>b.hits-a.hits||Math.abs(levelNo(a.unit.level)-levelNo(n.topic.level))-Math.abs(levelNo(b.unit.level)-levelNo(n.topic.level))).slice(0,3).map(x=>x.unit);
 }
 return {nodes,wordTopics};
}
function view(graph,id){
 const n=graph.nodes.get(id);if(!n)return null;
 const sort=ids=>[...ids].map(x=>graph.nodes.get(x)?.topic).filter(Boolean)
  .sort((a,b)=>Math.abs(levelNo(a.level)-levelNo(n.topic.level))-Math.abs(levelNo(b.level)-levelNo(n.topic.level))||a.title.localeCompare(b.title));
 return {...n,before:sort(n.before),next:sort(n.next),related:sort(n.related)};
}
const api={strands,levels,build,view};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioCurriculumNetwork=api;
})(globalThis);
