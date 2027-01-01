const assert=require('node:assert/strict');
const fs=require('node:fs');
const J=require('./topic-journey.js'),G=require('./grammar-lab.js');
assert.deepEqual(J.levels.map(l=>J.items.filter(t=>t.level===l).length),[10,10,10,12,10,8]);
assert.equal(new Set(J.items.map(t=>t.id)).size,60);
for(const t of J.items){
 assert.ok(t.title&&t.rule&&t.example&&t.task&&t.words.length>=2,t.id);
 assert.ok(G.byId.has(t.chartRef),'Unknown table '+t.id);
 for(const variant of ['check','word','listen']){
  const q=J.question(t.id,variant);
  assert.ok(q.prompt&&q.answer&&q.hint&&q.choices.length===3,t.id);
  assert.equal(new Set(q.choices).size,3,t.id+' duplicate choices');
  assert.ok(q.choices.includes(q.answer));
  assert.deepEqual(J.resolve(q.skill,q.id),q);
  assert.equal(J.resolve('wrong',q.id),null);
 }
 const q=J.question(t.id);
 const events=[{skill:q.skill,id:q.id,ok:true,at:1,mode:'quiz'},
  {skill:q.skill,id:q.id,ok:false,at:2,mode:'quiz'},
  {skill:q.skill,id:q.id,ok:true,at:3,mode:'review'},
  {skill:'Schreibjournal',id:'journey-transfer:'+t.id,ok:true,at:4,mode:'self-practice'}];
 assert.deepEqual(J.progress(t.id,events),{attempted:1,correct:0,practiced:true,total:3});
}
assert.equal(J.resolve('Grammatik','journey:missing:check'),null);
assert.equal(J.correct(J.question('A1-sounds'),'ss'),false);
assert.equal(J.correct(J.question('C1-regional'),'Straße'),false);
assert.equal(J.correct(J.question('C1-regional'),'Strasse'),true);
const sw=fs.readFileSync('sw.js','utf8'),html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
assert.ok(sw.includes('"./topic-journey.js"')&&html.includes('src="./topic-journey.js?asset='));
assert.ok(app.includes('journeyEntry()')&&app.includes('StudioJourney.resolve(skill,id)'));
console.log('Topic journey: 60 topics, 180 checks, reference links and progress passed');
