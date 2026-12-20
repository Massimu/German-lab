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
const api={topics,questions,prioritize};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioKnowledge=api;
})(globalThis);
