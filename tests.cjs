const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const data=JSON.parse(fs.readFileSync(__dirname+'/data/studio.json','utf8'));
const backup=require('./backup.js');
test('six vocabulary bands and unique spellings',()=>{
 const ids=new Set(),words=new Set();
 for(const l of data.levels){
  assert.ok(data.vocab[l].length>=1000);
  for(const [id,de,en] of data.vocab[l]){
   assert.ok(id&&de&&en&&!ids.has(id)&&!words.has(de.toLowerCase()));
   ids.add(id);words.add(de.toLowerCase());
  }
 }
 assert.equal(data.levels.length,6);
});
test('grammar and reading cover each band',()=>{
 for(const l of data.levels){
  assert.ok(data.grammar.filter(x=>x.level===l&&x.answer&&x.gap.includes('___')).length>=12);
  assert.ok(data.reading.filter(x=>x.level===l&&x.choices.includes(x.answer)).length>=3);
 }
});
test('encrypted backup roundtrip and wrong password',async()=>{
 const state={version:1,events:[{skill:'Wort',id:'test'}]};
 const enc=await backup.encrypt(state,'long enough test password');
 assert.deepEqual(await backup.decrypt(enc,'long enough test password'),state);
 await assert.rejects(backup.decrypt(enc,'wrong password'));
});
test('public backup repositories are rejected',async()=>{
 const original=global.fetch;
 global.fetch=async()=>({ok:true,status:200,json:async()=>({private:false,default_branch:'main'})});
 try{await assert.rejects(backup.push('owner/public','token','long enough test password',{}),/private/)}
 finally{global.fetch=original}
});
test('interactive grammar covers all levels and has valid paradigms',()=>{
 require('./grammar.js');
 const {chapters,tables,tableQuestion}=globalThis.GrammarStudio;
 for(const level of data.levels)assert.ok(chapters.filter(c=>c.level===level).length>=8);
 assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length);
 assert.ok(chapters.every(c=>c.answer&&c.gap.includes('___')&&c.rule&&c.example));
 assert.equal(new Set(tables.map(t=>t.id)).size,tables.length);
 for(const t of tables)for(const row of t.rows)assert.equal(row.length,t.cols.length,t.id);
 assert.equal(tableQuestion('table:bestimmt:2:0').answer,'dem');
 assert.equal(tableQuestion('table:poss:mein:1:0').answer,'meinen');
 assert.equal(tableQuestion('table:tenses:gehen:0:2').answer,'bin gegangen');
});
test('lexicon uses known noun forms and avoids guessing unknown plurals',()=>{
 require('./lexicon.js');const {nounForms,verbForms}=globalThis.LexiconStudio;
 assert.deepEqual(nounForms({de:'Mann',article:'der'}).singular[2],['Dativ','dem','Mann']);
 assert.deepEqual(nounForms({de:'Haus',article:'das'}).plural[2],['Dativ','den','Häusern']);
 assert.deepEqual(nounForms({de:'Student',article:'der'}).singular[1],['Akkusativ','den','Studenten']);
 assert.equal(nounForms({de:'UnbekanntesWort',article:'das'}).plural,null);
 assert.equal(verbForms({de:'gehen'}).participle,'gegangen');
});
test('review scheduling separates hard, good, easy and retry',()=>{
 const r=require('./review.js'),now=100000;
 assert.equal(r.schedule(null,'again',now).due,now+600000);
 assert.ok(r.schedule(null,'hard',now).due<r.schedule(null,'good',now).due);
 assert.ok(r.schedule(null,'good',now).due<r.schedule(null,'easy',now).due);
 assert.ok(!r.due(r.schedule(null,'easy',now),now));
 assert.throws(()=>r.schedule(null,'unknown',now));
});
test('sync detects concurrent changes and never silently overwrites',()=>{
 const {decision}=require('./sync.js');
 assert.equal(decision('a','a','sha1','sha1'),'current');
 assert.equal(decision('b','a','sha1','sha1'),'push');
 assert.equal(decision('a','a','sha2','sha1'),'pull');
 assert.equal(decision('b','a','sha2','sha1'),'conflict');
});
