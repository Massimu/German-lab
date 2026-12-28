/* Lightweight, explicit curriculum connections for the study workspace.
   Shared themes and grammar references are evidence of a link, not proof
   that a learner has mastered either topic. */
(function(root){
'use strict';
const normalize=s=>String(s||'').normalize('NFC').toLocaleLowerCase('de-DE');
function build({units=[],chapters=[],competencies=[],words=[],levels=['A1','A2','B1','B2','C1','C2']}={}){
 const unitMap=new Map(units.map(u=>[u.id,u])),grammarMap=new Map(chapters.map(g=>[g.id,g]));
 const skills=new Map(competencies.map(c=>[c.id,c])),byUnit=new Map(),byGrammar=new Map(),nextSkills=new Map(),lemmas=new Map();
 function index(map,key,value){if(!map.has(key))map.set(key,[]);map.get(key).push(value)}
 for(const c of competencies){index(byUnit,c.unitId,c);for(const id of c.grammar||[])index(byGrammar,id,c);for(const id of c.requires||[])index(nextSkills,id,c)}
 for(const w of words){if(!['n','vblex','adj','adv'].includes(w.type))continue;index(lemmas,normalize(w.de),w)}
 const distance=(a,b)=>Math.abs(levels.indexOf(a)-levels.indexOf(b));
 function forUnit(id){
  const u=unitMap.get(id);if(!u)return {grammar:[],words:[],skills:[],before:[],after:[],related:[]};
  const grammar=(u.grammar||[]).map(n=>grammarMap.get('gram:'+n)).filter(Boolean);
  const own=byUnit.get(id)||[],ownIds=new Set(own.map(c=>c.id));
  const before=[...new Map(own.flatMap(c=>(c.requires||[]).map(k=>skills.get(k))).filter(c=>c&&!ownIds.has(c.id)).map(c=>[c.id,c])).values()];
  const after=[...new Map(own.flatMap(c=>nextSkills.get(c.id)||[]).filter(c=>!ownIds.has(c.id)).map(c=>[c.id,c])).values()];
  const seen=new Set(),examples=[];
  for(const [text] of u.phrases||[])for(const token of String(text).match(/[\p{L}\p{M}]+/gu)||[]){
   const matches=lemmas.get(normalize(token))||[];
   // Only link unambiguous exact written forms. Inflection and sense are not inferred.
   if(matches.length!==1||seen.has(matches[0].id))continue;
   seen.add(matches[0].id);examples.push(matches[0]);
  }
  const related=units.filter(v=>v.id!==id).map(v=>{
   const shared=(v.grammar||[]).filter(n=>(u.grammar||[]).includes(n)),theme=v.theme===u.theme;
   return {unit:v,shared,theme,score:shared.length*3+Number(theme)*2};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score||distance(a.unit.level,u.level)-distance(b.unit.level,u.level)||a.unit.id.localeCompare(b.unit.id));
  return {grammar,words:examples,skills:own,before,after,related};
 }
 function forGrammar(id){
  return {units:units.filter(u=>(u.grammar||[]).some(n=>'gram:'+n===id)),skills:byGrammar.get(id)||[]};
 }
 return {forUnit,forGrammar};
}
const api={build};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioConnections=api;
})(globalThis);
