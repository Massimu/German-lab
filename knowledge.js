/* A curated study graph. Edges describe useful prerequisites, not exam requirements. */
(function(root){
'use strict';
const topics=[
 ['sentences','Sentence building','A1',[0,1,2,21,22,23,30,32,41,42,47,48,57,58,66,67,73,78,82,83],[]],
 ['articles','Articles and cases','A1',[3,4,5,12,17,18,19,35,36],[ ]],
 ['pronouns','Pronouns and reference','A1',[6,12,25,33,34,46,60,72,81],['articles']],
 ['verbs','Verb forms and tense','A1',[7,8,9,10,15,16,24,31,43,52,59,68,75],['sentences']],
 ['negation','Negation and modality','A1',[11,10,37,38,51,62,74,77],['verbs']],
 ['prepositions','Prepositions and cases','A1',[13,14,20,34,45,46,61,72],['articles']],
 ['adjectives','Adjectives and comparison','A2',[26,27,28,29,44,55,65,76],['articles']],
 ['subjunctive','Subjunctive and reported speech','B1',[37,38,49,50,51,69,74],['verbs','sentences']],
 ['passive','Passive and alternatives','B1',[39,40,53,54,63,64],['verbs']],
 ['style','Advanced style and register','B2',[56,65,70,71,76,78,79,80,81,83],['sentences','adjectives']]
].map(([id,title,level,chapters,requires])=>({id,title,level,chapters,requires}));
// Cross-link applied lessons to the relevant grammatical foundations.
const links=['articles','articles','prepositions','style','prepositions','verbs',
 'prepositions','verbs','verbs','sentences','adjectives','prepositions',
 'articles','sentences','sentences','pronouns','adjectives','pronouns',
 'passive','subjunctive','adjectives','prepositions','prepositions','sentences',
 'style','negation','sentences','sentences','passive','prepositions',
 'sentences','verbs','sentences','adjectives','sentences','style'];
links.forEach((id,i)=>topics.find(t=>t.id===id).chapters.push(84+i));
// Additional reference paths connect the expanded lessons by teaching level.
for(const [i,level] of ['A1','A2','B1','B2','C1','C2'].entries()){
 topics.push({id:'extension-'+level,title:level+' · Applied grammar',level,
  chapters:Array.from({length:6},(_,j)=>84+i*6+j),
  requires:i?['extension-'+['A1','A2','B1','B2','C1'][i-1]]:['articles']});
}
const advanced=typeof module!=='undefined'&&module.exports?require('./advanced-grammar.js'):root.GrammarStudio.chapters.filter(g=>g.topic);
for(const g of advanced){const t=topics.find(t=>t.id===g.topic);if(t)t.chapters.push(Number(g.id.slice(5)));}
const themeLinks={home:['articles','prepositions'],travel:['prepositions','verbs'],food:['articles','adjectives'],work:['sentences','style'],health:['verbs','pronouns'],nature:['adjectives','style'],society:['style','subjunctive'],communication:['sentences','pronouns'],family:['articles','pronouns'],shopping:['articles','adjectives'],time:['sentences','verbs'],education:['sentences','verbs'],technology:['verbs','passive'],science:['passive','style'],politics:['subjunctive','style'],finance:['articles','style'],feelings:['adjectives','negation'],housing:['prepositions','articles'],culture:['style','sentences'],media:['subjunctive','style'],law:['passive','style'],environment:['passive','style'],sports:['verbs','adjectives'],public:['prepositions','pronouns']};
function linkedTopics(themeId){return (themeLinks[themeId]||[]).map(id=>topics.find(t=>t.id===id)).filter(Boolean);}
function topicIdsForQuestion(q){
 if(!q)return [];
 const n=/^gram:(\d+)$/.exec(q.id||'');if(n)return topics.filter(t=>t.chapters.includes(Number(n[1]))).map(t=>t.id);
 if(q.id?.startsWith('form|'))return ['articles','prepositions'];
 if(q.id?.startsWith('table:')){
  const id=q.id.split(':')[1];return [id==='prep'?'prepositions':/verb|tense/.test(id)?'verbs':/adj/.test(id)?'adjectives':/personal|relative|reflexive/.test(id)?'pronouns':'articles'];
 }
 return [];
}
function mastery(qs,state){
 const keys=new Set(qs.map(q=>q.skill+'|'+q.id)),attempts=new Map();
 for(const e of state.events||[]){if(e.mode==='review')continue;const k=e.skill+'|'+e.id;if(!keys.has(k))continue;const a=attempts.get(k)||[];a.push(!!e.ok);if(a.length>5)a.shift();attempts.set(k,a);}
 let observed=0,total=0,weak=0;
 for(const q of qs){const k=q.skill+'|'+q.id,a=attempts.get(k);if(!a?.length)continue;observed++;let value=0,weight=0;a.forEach((v,i)=>{value+=Number(v)*(i+1);weight+=i+1});total+=value/weight;if(state.mistakes?.[k]||!a.at(-1))weak++;}
 return {covered:observed,total:qs.length,accuracy:observed?Math.round(100*total/observed):null,weak};
}
function recommendedTopics(chapters,state){
 const order=['A1','A2','B1','B2','C1','C2'],level=order.indexOf(state.level);
 const ranked=topics.filter(t=>!t.id.startsWith('extension-')).map(t=>{
  const qs=questions(t,chapters).filter(q=>order.indexOf(q.level)<=level),result=mastery(qs,state);
  const due=qs.filter(q=>{const c=state.cards?.['review:'+q.skill+':'+q.id];return !!c&&c.due<=Date.now()}).length;
  const prerequisites=t.requires.map(id=>topics.find(x=>x.id===id)).filter(Boolean).map(p=>({topic:p,stats:mastery(questions(p,chapters).filter(q=>order.indexOf(q.level)<=level),state)}));
  const gap=prerequisites.find(p=>p.stats.covered&&p.stats.accuracy<65);
  return {topic:t,questions:qs,stats:result,foundation:gap?.topic||null,score:result.weak*20+due*3+(result.covered?100-result.accuracy:30)+(result.total-result.covered)/Math.max(1,result.total)*8};
 }).filter(r=>r.questions.length);return ranked.sort((a,b)=>b.score-a.score);
}
// Give the offline model only the selected study item and a small summary of
// relevant learning difficulty; account credentials are never included.
function tutorContext({level,topic='',material='',state,resolve}){
 const recent=Object.values(state?.mistakes||{}).sort((a,b)=>b.at-a.at).slice(0,3).map(m=>{const q=resolve?.(m.skill,m.id);return q?String(q.prompt).slice(0,140)+' → '+String(q.answer).slice(0,100):String(m.expected).slice(0,100)});
 return ['Level: '+level,topic?'Topic: '+String(topic).slice(0,100):'',material?'Reference material: '+String(material).slice(0,420):'',recent.length?'Recent weak areas: '+recent.join('; '):''].filter(Boolean).join('\n');
}
function questions(topic,chapters){
 const ids=new Set(topic.chapters.map(n=>'gram:'+n));
 return chapters.filter(g=>ids.has(g.id)).map(g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule,level:g.level}));
}
// Favor unresolved mistakes and due cards. A small random component varies sessions.
function prioritize(items,{mistakes={},cards={},now=Date.now(),random=Math.random}={}){
 return items.map(q=>{
  const k=q.skill+'|'+q.id,cardKey=q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id,c=cards[cardKey];
  return {q,score:(mistakes[k]?8:0)+(c&&c.due<=now?4:0)+(c?.rating==='hard'?2:0)+random()};
 }).sort((a,b)=>b.score-a.score).map(x=>x.q);
}
const api={topics,questions,prioritize,linkedTopics,topicIdsForQuestion,mastery,recommendedTopics,tutorContext};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioKnowledge=api;
})(globalThis);
