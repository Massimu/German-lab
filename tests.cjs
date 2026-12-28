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
 try{await assert.rejects(backup.syncWrite('owner/public','token','long enough test password',{},null,'11111111-1111-4111-8111-111111111111'),/private/)}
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
test('six-character passwords work and existing long passwords remain valid',async()=>{
 for(const password of ['abc123','a much longer existing password']){
  const enc=await backup.encrypt({progress:42},password);
  assert.deepEqual(await backup.decrypt(enc,password),{progress:42});
 }
 await assert.rejects(backup.encrypt({},'12345'),/6 Zeichen/);
});
test('encrypted sync uses private per-user paths and combines divergent or older devices',async()=>{
 const originalFetch=global.fetch,originalStorage=global.localStorage;
 const originalNavigator=Object.getOwnPropertyDescriptor(global,'navigator');
 const originalBackup=global.AtlasBackup;
 const store=new Map(),files=new Map(),pid='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';let version=0;const ev=(id,at)=>({eventId:id,skill:'Wort',id,ok:true,at});const snap=(events=[])=>({version:1,level:'A1',events,cards:{},saved:{},mistakes:{}});let local=snap();
 global.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 Object.defineProperty(global,'navigator',{value:{onLine:true},configurable:true});
 global.AtlasBackup=backup;
 global.fetch=async(url,opt={})=>{
  const path=new URL(url).pathname;
  const response=(status,data)=>({status,ok:status>=200&&status<300,json:async()=>data});
  if(path==='/repos/me/private')return response(200,{private:true,default_branch:'main'});
  if(path==='/user')return response(200,{id:123,login:'me'});
  assert.match(path,/^\/repos\/me\/private\/contents\/users\/123\/(?:profiles\/[a-f0-9-]+\/)?progress\.enc\.json$/);
  let file=files.get(path);
  if(opt.method==='PUT'){
   const body=JSON.parse(opt.body);
   if(file&&body.sha!==file.sha)return response(409,{});
   file={type:'file',encoding:'base64',content:body.content,sha:'sha'+(++version)};files.set(path,file);
   return response(201,{content:{sha:file.sha}});
  }
  return file?response(200,file):response(404,{});
 };
 const sync=require('./sync.js').create({id:pid,password:'abc123',getState:()=>local,
  valid:x=>x?.version===1,apply:async x=>{local=x},onStatus:()=>{}});
 try{
  await sync.connect('me/private','token',null);
  const path='/repos/me/private/contents/users/123/profiles/'+pid+'/progress.enc.json';
  assert.equal(files.get(path).sha,'sha1');
  assert.ok(!Buffer.from(files.get(path).content,'base64').toString().includes('"events"'));
  local.events.push(ev('review',1));await sync.run();assert.equal(files.get(path).sha,'sha2');
  await backup.syncWrite('me/private','token','abc123',snap([ev('other',2)]),files.get(path).sha,pid);
  await sync.run();assert.deepEqual(local.events.map(e=>e.id),['review','other']);
  local.events.push(ev('local',3));
  await backup.syncWrite('me/private','token','abc123',snap([ev('remote',4)]),files.get(path).sha,pid);
  await sync.run();assert.equal(sync.conflict,false);assert.deepEqual(local.events.map(e=>e.id),['review','other','local','remote']);
  await backup.syncWrite('me/private','token','second',snap([ev('second user',5)]),null,other);
  assert.deepEqual((await backup.syncRead('me/private','token','second',other)).state.events.map(e=>e.id),['second user']);
  assert.deepEqual((await backup.syncRead('me/private','token','abc123',pid)).state.events.map(e=>e.id),['review','other','local','remote']);
  await assert.rejects(backup.syncRead('me/private','token','abc123','../bad'),/Profil-ID/);
 }finally{
  sync.close();global.fetch=originalFetch;global.localStorage=originalStorage;global.AtlasBackup=originalBackup;
  if(originalNavigator)Object.defineProperty(global,'navigator',originalNavigator);else delete global.navigator;
 }
});
test('knowledge graph covers lessons and has valid prerequisite links',()=>{
 require('./grammar.js');globalThis.GrammarStudio.chapters.push(...require('./extra-grammar.js'),...require('./advanced-grammar.js'));const k=require('./knowledge.js'),chapters=globalThis.GrammarStudio.chapters;
 const ids=new Set(k.topics.map(t=>t.id)),covered=new Set();
 assert.equal(ids.size,k.topics.length);
 for(const t of k.topics){
  assert.ok(t.requires.every(id=>ids.has(id)&&id!==t.id));
  const qs=k.questions(t,chapters);assert.ok(qs.length);
  for(const n of t.chapters)assert.ok(chapters.some(g=>g.id==='gram:'+n));
  qs.forEach(q=>covered.add(q.id));
 }
 assert.equal(covered.size,chapters.length);
});
test('adaptive practice prioritizes mistakes and due cards',()=>{
 const k=require('./knowledge.js'),qs=['a','b','c'].map(id=>({skill:'Grammatik',id}));
 const ranked=k.prioritize(qs,{mistakes:{'Grammatik|b':{}},cards:{'review:Grammatik:c':{due:1}},now:10,random:()=>0});
 assert.deepEqual(ranked.map(q=>q.id),['b','c','a']);
});
test('contextual cases preserve noun form IDs and correct articles',()=>{
 require('./lexicon.js');const l=require('./learning.js');
 const w={id:'house',de:'Haus',article:'das',en:'house'},f=LexiconStudio.nounForms(w);
 const q=l.caseExercise(w,f,'plural',2);
 assert.equal(q.id,'form|house|plural|2');assert.equal(q.answer,'den');assert.match(q.prompt,/Häusern/);
 assert.equal(l.caseExercise(w,f,'singular',3).answer,'des');
 assert.equal(l.caseExercise(w,{},'singular',0),null);
});
test('daily summaries and streaks use local calendar days',()=>{
 const l=require('./learning.js'),now=new Date(2026,11,20,12),prev=new Date(2026,11,19,23);
 const events=[{skill:'Wort',at:+now},{skill:'Grammatik',at:+prev}];
 assert.equal(l.dailySummary(events,now).Wort,1);
 assert.equal(l.dailySummary(events,now).Grammatik,0);assert.equal(l.streak(events,now),2);
});
test('offline writing suggestions point to exact original text',()=>{
 const l=require('./learning.js'),s='ich ich habe vileicht Zeit.';
 const issues=l.writingChecks(s);
 assert.ok(issues.some(i=>i.replacement==='vielleicht'));
 assert.ok(issues.some(i=>i.reason==='Repeated word'));
 assert.ok(issues.every(i=>s.slice(i.start,i.start+i.original.length)===i.original));
});
test('real bundled German spelling dictionary flags nonsense without inventing meaning',()=>{
 const vm=require('node:vm'),L=require('./learning.js'),T=require('./tutor-engine.js'),S=require('./spelling.js'),sandbox={};
 vm.runInNewContext(fs.readFileSync(__dirname+'/vendor/spelling/nspell.js','utf8'),sandbox);
 const spell=sandbox.StudioSpell(fs.readFileSync(__dirname+'/vendor/spelling/de.aff','utf8'),fs.readFileSync(__dirname+'/vendor/spelling/de.dic','utf8'));
 const base=T.localCorrection('Es is trup',L.writingChecks);
 assert.equal(base.corrected,'Es ist trup');
 assert.equal(base.edits.length,1);assert.equal(base.edits[0].original,'is');
 const unknown=S.reviewWords(base.corrected,spell);assert.equal(unknown.total,1);assert.equal(unknown.unknown[0].word,'trup');
 assert.equal(S.reviewWords('Es ist heute sehr kalt. Ich wohne in einem Haus. In den Häusern ist es warm.',spell).total,0);
 assert.equal(S.reviewWords('Es gibt zwei Zimmer.',spell).total,0);
 assert.equal(S.reviewWords('Ich bin blorpmxyz.',spell).unknown[0].word,'blorpmxyz');
 // Names and unusual compounds are warnings, not replacements.
 assert.equal(S.reviewWords('Meysam ist hier.',spell).unknown[0].word,'Meysam');
 assert.equal(T.correctionShape('Clarification needed: What does trup mean?'), '');
 assert.match(T.buildMessages({mode:'Korrigieren',text:'Es is trup'}).at(0).content,/do NOT invent a meaning/);
});
test('vocabulary themes link only to available dictionary entries',()=>{
 const l=require('./learning.js');
 const words=[{de:'Haus',id:'1'},{de:'Tür',id:'2'}];
 assert.deepEqual(l.themeWords(l.themes[0],words).map(w=>w.id),['1','2']);
 assert.equal(new Set(l.themes.map(t=>t.id)).size,l.themes.length);
});
test('expanded grammar has six lessons per level with valid answers',()=>{
 const lessons=require('./extra-grammar.js');
 assert.equal(lessons.length,36);
 for(const level of data.levels)assert.equal(lessons.filter(g=>g.level===level).length,6);
 assert.ok(lessons.every(g=>g.gap.includes('___')&&g.answer&&g.rule&&g.example));
});
test('full dictionary supports sense search and stable private deck entries',()=>{
 const d=require('./dictionary.js'),rows=[['Haus','n','das',['house']],['gehen','vblex','',['go','walk']]];
 assert.ok(fs.statSync(__dirname+'/sources/apertium-eng-deu.eng-deu.dix').size>1000000);
 const index=d.index(rows),hits=d.search(index,'Haus');
 assert.ok(hits.some(w=>w.de==='Haus'&&w.article==='das'));
 const w=d.studyWord(hits[0]);assert.ok(d.validWord(w));
 assert.ok(!d.validWord({...w,id:'dict:tampered'}));
 assert.equal(d.search(index,'').length,0);
});
test('shell uses content-addressed assets and no numbered release page',()=>{
 const html=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');const fp=JSON.parse(fs.readFileSync(__dirname+'/deployment.json','utf8')).fingerprint;
 const crypto=require('node:crypto');assert.match(fp,/^[a-f0-9]{64}$/);assert.ok(html.includes(fp)&&sw.includes(fp));assert.ok(!fs.readdirSync(__dirname).some(f=>/^release-\d+\.html$/.test(f)));
 for(const m of html.matchAll(/(?:src|href)="(\.\/[^"?]+\.(?:js|css))\?asset=([a-f0-9]+)"/g))assert.equal(m[2],crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/'+m[1])).digest('hex').slice(0,20));
 assert.ok(!/(?:src|href)="\.\/[^"?]+\.(?:js|css)"/.test(html));assert.match(sw,/cache:'reload'/);assert.match(fs.readFileSync(__dirname+'/app.js','utf8'),/Password \(at least 6 characters\)/);
});
test('private repository URL normalization accepts path and full GitHub URL only',()=>{
 assert.equal(backup.normalizeRepo('https://github.com/me/my-private.git'),'me/my-private');
 assert.equal(backup.normalizeRepo('me/my-private'),'me/my-private');
 for(const s of ['https://evil.example/me/repo','https://github.com/me/repo/issues','me/..','me/repo?x=1'])assert.throws(()=>backup.normalizeRepo(s));
});
test('original workbook covers six levels with stable tracked questions and valid reading choices',()=>{
 const w=require('./workbook.js');assert.equal(w.units.length,6);let seen=new Set();
 for(const u of w.units){assert.equal(u.questions.length,6);for(const q of u.questions){assert.ok(!seen.has(q.id)&&q.answer&&q.hint);seen.add(q.id);assert.equal(w.find(q.id),q);if(q.choices)assert.ok(q.choices.includes(q.answer));if(q.audio)assert.equal(q.audio,q.answer)}}
});
test('category filters distinguish grammatical word types and noun genders',()=>{
 const {matchesCategory}=require('./learning.js');assert.ok(matchesCategory({type:'n',article:'der'},'der'));assert.ok(!matchesCategory({type:'n',article:'das'},'der'));assert.ok(matchesCategory({type:'vblex'},'vblex'));assert.ok(matchesCategory({type:'num'},'other'));
});

test('expanded curriculum covers 48 new grammar lessons across six levels and linked domains',()=>{
 const a=require('./advanced-grammar.js'),k=require('./knowledge.js');assert.equal(a.length,48);
 for(const level of data.levels)assert.equal(a.filter(g=>g.level===level).length,8);
 for(const g of a){assert.ok(g.answer&&g.gap.includes('___')&&g.english&&g.rule&&g.example);assert.ok(k.topicIdsForQuestion({id:g.id}).includes(g.topic))}
});
test('knowledge mastery uses recent history and weak topics are ranked',()=>{
 const k=require('./knowledge.js'),q={skill:'Grammatik',id:'gram:0'};
 const s={level:'A1',events:[{...q,ok:true,at:1},{...q,ok:false,at:2}],mistakes:{'Grammatik|gram:0':{at:2}},cards:{}};
 const m=k.mastery([q],s);assert.equal(m.covered,1);assert.equal(m.accuracy,33);assert.equal(m.weak,1);
 assert.equal(k.recommendedTopics(GrammarStudio.chapters,s)[0].topic.id,'sentences');
 assert.ok(k.linkedTopics('travel').some(t=>t.id==='prepositions'));
 const context=k.tutorContext({level:'A1',topic:'cases',material:'dem Mann',state:{mistakes:{},token:'secret'},resolve:()=>null});assert.ok(context.includes('dem Mann'));assert.ok(!context.includes('secret'));
});
test('full reference can be browsed and filtered without entering a search',()=>{
 const d=require('./dictionary.js'),idx=d.index([['Haus','n','das',['house']],['Mann','n','der',['man']],['gehen','vblex','',['go']]]);
 assert.equal(d.browse(idx).total,3);assert.equal(d.browse(idx,{category:'das'}).items[0].de,'Haus');assert.equal(d.browse(idx,{offset:1,limit:1}).items.length,1);assert.equal(d.browse(idx,{query:'house'}).items[0].de,'Haus');
});
test('combining device learning histories preserves independent events and most recent review',()=>{
 const {mergeProgress}=require('./sync.js'),a={version:1,level:'A1',cards:{x:{due:5,days:2,last:3}},events:[{eventId:'a',skill:'Wort',id:'x',ok:false,at:1}],saved:{x:true},mistakes:{'Wort|x':{expected:'x',at:1}}};
 const b={version:1,level:'B1',cards:{x:{due:8,days:3,last:4}},events:[{eventId:'b',skill:'Wort',id:'x',ok:true,at:2}],saved:{y:true},mistakes:{}};
 const m=mergeProgress(a,b);assert.equal(m.events.length,2);assert.equal(m.cards.x.last,4);assert.deepEqual(m.saved,{x:true,y:true});assert.equal(m.level,'A1');assert.equal(m.mistakes['Wort|x'],undefined);
});

test('GitHub connection preflight identifies read access and explains permission errors without leaking token',async()=>{
 const original=global.fetch,secret='github_pat_this_is_test_secret';
 let fail=null,method;
 global.fetch=async(url,opt)=>{
  method=opt.method;
  const path=new URL(url).pathname;
  const data=path==='/user'?{id:123,login:'me'}:path.endsWith('/contents')?[]:{private:true,full_name:'me/private',default_branch:'main'};
  if(path.endsWith('/contents')&&fail)return {ok:false,status:fail,json:async()=>({message:'Resource not accessible by personal access token '+secret}),headers:{get:()=>null}};
  return {ok:true,status:200,json:async()=>data};
 };
 try{
  assert.deepEqual(await backup.checkConnection('https://github.com/me/private.git',secret),{login:'me',repo:'me/private',branch:'main'});
  assert.equal(method,undefined);
  fail=403;
  await assert.rejects(backup.checkConnection('me/private',secret),e=>e.message.includes('Read repository contents (GitHub 403)')&&e.message.includes('Read and write')&&!e.message.includes(secret));
  fail=429;
  await assert.rejects(backup.checkConnection('me/private',secret),/rate limiting/);
 }finally{global.fetch=original}
});

test('structured course covers all six levels, every grammar lesson, and stable scenario exercises',()=>{
 const course=require('./course.js');
 const chapters=global.GrammarStudio.chapters;
 assert.equal(course.units.length,24);
 const ids=course.units.flatMap(u=>course.grammarQuestions(u,chapters).map(q=>q.id));
 assert.equal(new Set(ids).size,chapters.length);
 assert.equal(ids.length,chapters.length);
 const qids=course.units.flatMap(u=>u.questions.map(q=>q.id));
 assert.equal(qids.length,216); assert.equal(new Set(qids).size,qids.length);
 for(const l of data.levels)assert.equal(course.units.filter(u=>u.level===l).length,4);
 for(const u of course.units){
  assert.ok(course.grammarQuestions(u,chapters).every(q=>q.level===u.level));
  assert.equal(u.questions.length,9);
  for(const q of u.questions){assert.equal(course.find(q.id),q);if(q.choices)assert.ok(q.choices.includes(q.answer));assert.ok(q.hint&&q.answer);if(q.skill==='Hören')assert.ok(q.audio)}
 }
 const u=course.units[0],q=u.questions[0],state={events:[{skill:q.skill,id:q.id,ok:true,at:1}]};
 assert.equal(course.progress(u,chapters,state).correct,1);
 state.events.push({skill:q.skill,id:q.id,ok:false,at:2});
 assert.equal(course.progress(u,chapters,state).correct,0);
 assert.equal(course.nextUnit(u.level,chapters,state),u);
});

test('course adaptive practice prioritizes mistakes and still-unseen material',()=>{
 const course=require('./course.js'),qs=course.units[0].questions.slice(0,3);
 const state={events:[{skill:qs[0].skill,id:qs[0].id,ok:true,at:1},{skill:qs[1].skill,id:qs[1].id,ok:false,at:2}]};
 assert.deepEqual(course.practiceOrder(qs,state,100,()=>0).map(q=>q.id),[qs[1].id,qs[2].id,qs[0].id]);
});

test('all 24 course units have stable contextual missions with valid dialogue and sentence questions',()=>{
 const course=require('./course.js'),coach=require('./coach.js');
 assert.equal(coach.situations.length,24);
 assert.equal(coach.builders.length,72);
 assert.equal(coach.items.length,120);
 assert.equal(new Set(coach.items.map(q=>q.id)).size,120);
 for(const u of course.units){
  const qs=coach.forUnit(u.id);assert.equal(qs.length,5);
  assert.equal(qs.filter(q=>q.kind==='dialog').length,2);
  assert.equal(qs.filter(q=>q.kind==='order').length,3);
  for(const q of qs){assert.equal(coach.find(q.id),q);assert.equal(q.level,u.level);assert.ok(q.hint);if(q.kind==='order')assert.equal(q.chunks.join(' '),q.answer);else{assert.ok(q.choices.includes(q.answer));assert.ok(q.partner&&q.goal&&q.audio);assert.equal(new Set(q.choices).size,3)}}
 }
 const q=coach.items[0],state={events:[{skill:q.skill,id:q.id,ok:true,at:1}]};
 assert.equal(coach.stats(coach.forUnit(coach.situations[0].unitId),state).correct,1);
 state.events.push({skill:q.skill,id:q.id,ok:false,at:2});assert.equal(coach.stats([q],state).correct,0);
});
test('local coach selects unique activities across skills, prefers weak pools and respects the session size',()=>{
 const c=require('./coach.js'),pools=Object.fromEntries(c.skills.map(skill=>[skill,Array.from({length:5},(_,i)=>({skill,id:skill+':'+i}))]));
 const state={events:[{skill:'Wort',id:'Wort:0',ok:false,at:100}]};
 const plan=c.plan({pools,state,limit:10,now:100,random:()=>0});
 assert.equal(plan.length,10);
 assert.equal(new Set(plan.map(q=>q.skill+'|'+q.id)).size,10);
 assert.equal(new Set(plan.slice(0,8).map(q=>q.skill)).size,8);
 assert.equal(plan[0].id,'Wort:0');
 assert.equal(c.plan({pools,state,limit:5,now:100,random:()=>0}).length,5);
 assert.equal(c.plan({pools:{},state,limit:15}).length,0);
});
test('new mission skills contribute to the existing daily progress',()=>{
 const l=require('./learning.js'),now=new Date(2026,11,20,12),events=[{skill:'Dialog',at:+now},{skill:'Satzbau',at:+now}];
 assert.equal(l.dailySummary(events,now).Dialog,1);
 assert.equal(l.dailySummary(events,now).Satzbau,1);
});

test('all 24 units have original passages, distinct stable questions and writing criteria',()=>{
 const course=require('./course.js'),reader=require('./reader.js');
 assert.equal(reader.texts.length,24);assert.equal(reader.questions.length,72);
 assert.equal(new Set(reader.questions.map(q=>q.id)).size,72);
 for(const u of course.units){
  const t=reader.forUnit(u.id);assert.ok(t);assert.equal(t.level,u.level);
  assert.ok(t.text.split(/\s+/).length>=30);assert.equal(t.glossary.length,3);
  assert.equal(t.questions.filter(q=>q.mode==='read').length,2);
  assert.equal(t.questions.filter(q=>q.mode==='listen').length,1);
  assert.ok(t.writing.prompt&&t.writing.sample&&t.writing.rubric.length===3);
  for(const q of t.questions){assert.equal(reader.find(q.id),q);assert.equal(q.level,u.level);assert.ok(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,3)}
  const parts=reader.segments(t.text,t.glossary);
  assert.equal(parts.map(p=>p.text).join(''),t.text);
  assert.ok(parts.some(p=>p.meaning));
 }
});
test('review partition separates actual scheduled and new cards, oldest first; mixed introduces at most eight',()=>{
 const r=require('./review.js'),items=['new1','later','due2','due1',...Array.from({length:10},(_,i)=>'fresh'+i)].map(id=>({id}));
 const groups=r.partition(items,{due1:{due:5},due2:{due:8},later:{due:50}},q=>q.id,10);
 assert.deepEqual(groups.scheduled.map(q=>q.id),['due1','due2']);
 assert.deepEqual(groups.later.map(q=>q.id),['later']);
 assert.equal(groups.fresh.length,11);
 assert.deepEqual(r.sessionPlan(groups,'due',20).map(q=>q.id),['due1','due2']);
 assert.equal(r.sessionPlan(groups,'mixed',20).length,10);
 assert.equal(r.sessionPlan(groups,'mixed',1)[0].id,'due1');
 assert.equal(r.sessionPlan(groups,'new',8).length,8);
});
test('guided writing completion contributes to daily practice, separately from correct writing answers',()=>{
 const l=require('./learning.js'),now=new Date(2026,11,20,12),events=[{skill:'Schreibjournal',at:+now}];
 assert.equal(l.dailySummary(events,now).Schreibjournal,1);assert.equal(l.dailySummary(events,now).Schreiben,0);
});

test('extension curriculum preserves 36 prior lessons and adds 14 original workshops',()=>{
 const E=require('./extension.js'),C=require('./course.js');
 assert.equal(E.modules.length,50);assert.equal(E.questions.length,364);assert.equal(E.modules.filter(m=>!m.id.includes(':workshop-')).length,36);assert.equal(E.questions.filter(q=>!q.id.includes(':workshop-')).length,252);
 assert.equal(new Set(E.questions.map(q=>q.id)).size,E.questions.length);
 for(const [l,n] of Object.entries({A1:4,A2:4,B1:10,B2:10,C1:11,C2:11})) assert.equal(E.forLevel(l).length,n);
 for(const m of E.modules){
  assert.ok(C.units.some(u=>u.id===m.unitId&&u.level===m.level));
  assert.ok(m.text.length>100&&m.writing.sample&&m.writing.prompt&&m.glossary.length===3);
  assert.equal(m.questions.length,m.id.includes(':workshop-')?8:7);
  for(const q of m.questions){assert.equal(E.find(q.id),q);assert.ok(q.answer&&q.hint);if(q.choices){assert.ok(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,q.choices.length)}}
 }
});
test('personal phrases use valid deterministic dictionary identities and common writing errors are detected',()=>{
 const D=require('./dictionary.js'),L=require('./learning.js');
 const w=D.studyWord({de:'in Betracht kommen',type:'phrase',article:'',senses:['be worth considering']});assert.ok(D.validWord(w));
 const errors=L.writingChecks('Es gibht uwei zimmer.');assert.ok(errors.some(e=>e.replacement==='gibt'));assert.ok(errors.some(e=>e.replacement==='zwei'));assert.ok(errors.some(e=>e.replacement==='Zimmer'));
});

test('local encryption derives once but uses unique IVs compatible with existing backup format',async()=>{
 const initial=await backup.encrypt({events:[]},'abc123'),cipher=await backup.createLocalCipher('abc123',initial);
 const one=await cipher.encrypt({events:[1]}),two=await cipher.encrypt({events:[1,2]});
 assert.equal(one.salt,initial.salt);assert.equal(two.salt,initial.salt);assert.notEqual(one.iv,two.iv);
 assert.deepEqual(await backup.decrypt(two,'abc123'),{events:[1,2]});
});
test('resume route is profile-scoped, validates IDs, and recovers a confirmed quiz answer',()=>{
 const S=require('./session'),m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const route={page:'Reader',readerUnit:'B1-work',scroll:721,quiz:{questions:[{skill:'Wort',id:'w1'},{skill:'Grammatik',id:'g2'}],index:0,score:0,startedAt:100,title:'Test',missed:[]}};
 assert.ok(S.write(storage,'profile1',route));assert.equal(S.read(storage,'profile2'),null);
 const cached=S.read(storage,'profile1');assert.equal(cached.readerUnit,'B1-work');assert.equal(cached.scroll,721);
 const recovered=S.recoverQuiz(cached.quiz,{events:[{skill:'Wort',id:'w1',at:99,ok:false},{skill:'Wort',id:'w1',at:101,ok:true}]});
 assert.equal(recovered.index,1);assert.equal(recovered.score,1);assert.equal(S.sanitize({page:'untrusted'}),null);
});
test('tutor request uses the actual learner answer, level and relevant task, not unrelated mistakes',()=>{
 const T=require('./tutor-engine');
 const messages=T.buildMessages({mode:'Korrigieren',text:'Es gibht uwei zimmer.',level:'A1',topic:'My apartment'});
 assert.match(messages[0].content,/Correct ONLY/);assert.match(messages[0].content,/CEFR A1/);assert.equal(messages.at(-1).content,'Learner text to correct:\nEs gibht uwei zimmer.');
 assert.equal(T.correctionShape('Corrected: Es gibt zwei Zimmer.\nChanges: gibt, zwei, Zimmer.'),'Es gibt zwei Zimmer.');
 assert.equal(T.correctionShape('This is a German lesson.'),'');
 const local=T.localCorrection('Es gibht uwei zimmer.',require('./learning').writingChecks);assert.equal(local.corrected,'Es gibt zwei Zimmer.');
 assert.match(T.buildMessages({mode:'Feedback',text:'mein Wohnung',material:'Reference: meine Wohnung'})[0].content,/Reference: meine Wohnung/);
 assert.equal(T.extractAnswer([{generated_text:[{role:'user',content:'question'},{role:'assistant',content:'answer'}]}]),'answer');
 assert.equal(T.extractAnswer([{generated_text:[{role:'user',content:'question'}]}]),'');
});
test('cache detection recognizes model files and runtime separately; never confuses model choices',()=>{
 const T=require('./tutor-engine'),m=T.MODELS.small,base='https://huggingface.co/'+m.id+'/resolve/'+m.revision+'/';
 const keys=T.modelFiles('small').map(x=>base+x);
 const runtime=['transformers-3.8.1.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm'].map(x=>'https://example.com/ai-runtime/'+x);
 assert.equal(T.cacheInventory(keys,'small',runtime).ready,true);assert.equal(T.cacheInventory(keys,'balanced',runtime).ready,false);assert.equal(T.cacheInventory(keys,'small',runtime.slice(0,2)).ready,false);
});
test('model cache uses exact revision and complete file inventory',()=>{
 const T=require('./tutor-engine'),files=T.modelFiles('small');
 const base=T.modelBase('small'),runtime=['transformers-3.8.1.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm'].map(x=>'https://example.test/ai-runtime/'+x);
 assert.equal(T.cacheInventory(files.map(x=>base+x),'small',runtime).ready,true);
 assert.equal(T.cacheInventory(files.map(x=>base.replace(T.MODELS.small.revision,'main')+x),'small',runtime).ready,false);
 assert.equal(T.cacheInventory(files.filter(x=>x!=='generation_config.json').map(x=>base+x),'small',runtime).ready,false);
 assert.equal(T.cacheInventory(files.map(x=>'https://not-huggingface.co/'+base+x),'small',runtime).ready,false);
 assert.deepEqual(T.modelLoadPolicy(),{allowLocalModels:true,allowRemoteModels:false,localFilesOnly:true});
 assert.deepEqual(T.modelLoadPolicy(true),{allowLocalModels:false,allowRemoteModels:true,localFilesOnly:false});
});
test('warm model cache restarts without copying or downloading exact cached weights',async()=>{
 const T=require('./tutor-engine'),base=T.modelBase('small'),files=T.modelFiles('small'),name='model-cache',stores=new Map();let writes=0,downloads=0;
 const newStore=()=>{const entries=new Map();return {async match(k){return entries.get(k)},async put(k,v){writes++;entries.set(k,v)},async keys(){return [...entries.keys()].map(url=>({url}))}}};
 const storage={async keys(){return [...stores.keys()]},async open(n){if(!stores.has(n))stores.set(n,newStore());return stores.get(n)}};
 const legacy=await storage.open(T.LEGACY_MODEL_CACHE);
 await legacy.put(base+files[0],{saved:true});
 // Download once: emulate Transformers.js cache-first lookup.
 const start=async allowDownload=>{const cache=await T.openModelCache(storage,name,'small');const policy=T.modelLoadPolicy(allowDownload);
  for(const file of files){const url=base+file;const hit=await cache.match(url);if(hit)continue;
   if(!policy.allowRemoteModels)throw Error('Missing saved model file');
   downloads++;await cache.put(url,{saved:true});
  }
  return cache;
 };
 const first=await start(true);assert.equal(downloads,files.length-1);
 const firstWrites=writes;
 const warm=await start(false);assert.equal(downloads,files.length-1);assert.equal(writes,firstWrites);assert.equal(warm.hits.size,files.length);
 assert.equal(await warm.match(base.replace(T.MODELS.small.revision,'main')+files[0]),undefined);
 await assert.rejects(warm.put(base.replace(T.MODELS.small.revision,'main')+files[0],{}),/unpinned/);
 assert.equal((await first.keys()).length,files.length);
 // Browser eviction: cache-only restart must refuse to download, explicit repair can recover.
 stores.delete(name);await assert.rejects(start(false),/Missing saved/);assert.equal(downloads,files.length-1);
 await start(true);assert.equal(downloads,2*(files.length-1));
});
test('worker passes the cache-only flag to the actual pipeline interface on a saved restart',async()=>{
 // Run the browser-worker script with a miniature pipeline and CacheStorage,
 // in a separate process to avoid mutating other tests' global state.
 const {execFileSync}=require('node:child_process');
 const script=`
 const assert=require('node:assert/strict'),fs=require('node:fs');
 const T=require('./tutor-engine'),files=T.modelFiles('small'),base=T.modelBase('small');
 const entries=new Map(),posts=[];let transfers=0;
 global.self=global;global.postMessage=x=>posts.push(x);
 const cache={match:async k=>entries.get(k),put:async(k,v)=>entries.set(k,v),keys:async()=>[...entries.keys()].map(url=>({url}))};
 global.caches={open:async()=>cache,keys:async()=>['model']};
 global.testTransfer=()=>++transfers;
 global.testFiles=files;
 global.testBase=base;
 const uri=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
 const policy=uri(fs.readFileSync('./tutor-engine.js','utf8'));
 const mock=uri("export const env={};export async function pipeline(task,id,options){for(const file of globalThis.testFiles){const key=globalThis.testBase+file;if(await env.customCache.match(key))continue;if(!env.allowRemoteModels||options.local_files_only)throw Error('local_files_only=true: file was not found locally');globalThis.testTransfer();await env.customCache.put(key,{saved:true})}return async()=>[{generated_text:'answer'}]}");
 (async()=>{await import('./ai-worker.js');const init=allowDownload=>self.onmessage({data:{kind:'init',model:'small',allowDownload,policy,runtime:mock,cacheName:'model'}});
 await init(true);assert.equal(posts.at(-1).kind,'ready');assert.equal(transfers,files.length);
 await init(false);assert.equal(posts.at(-1).kind,'ready');assert.equal(transfers,files.length);
 entries.delete(base+files.at(-1));await init(false);assert.equal(posts.at(-1).kind,'error');assert.equal(posts.at(-1).cacheMiss,true);assert.equal(transfers,files.length);
 await init(true);assert.equal(posts.at(-1).kind,'ready');assert.equal(transfers,files.length+1);
 })().catch(e=>{console.error(e);process.exitCode=1});
 `;
 execFileSync(process.execPath,['-e',script],{cwd:__dirname,stdio:'pipe'});
});
test('service worker activation preserves model, runtime and other non-shell data',async()=>{
 const vm=require('node:vm');const callbacks={},deleted=[];
 const prefix='deutsch-studio:/German-lab/:',keys=[prefix+'shell-old',prefix+'ai-wasm-v1',prefix+'future-data','deutsch-studio-ai-model-v1:/German-lab/','transformers-cache'];
 const self={registration:{scope:'https://example.test/German-lab/'},addEventListener:(name,fn)=>callbacks[name]=fn,clients:{claim:async()=>{}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/sw.js','utf8'),{self,URL,caches:{keys:async()=>keys,delete:async k=>deleted.push(k)}});
 let done;callbacks.activate({waitUntil:p=>done=p});await done;
 assert.deepEqual(deleted,[prefix+'shell-old']);
});
test('historical recovery reads a specific encrypted commit, without modifying GitHub',async()=>{
 const originalFetch=global.fetch,pid='11111111-1111-4111-8111-111111111111',sha='a'.repeat(40);
 const prior={version:1,level:'A1',events:[{eventId:'before',skill:'Wort',id:'w1',ok:true,at:1}],cards:{},saved:{},mistakes:{}};
 const encrypted=await backup.encrypt(prior,'abc123'),content=Buffer.from(JSON.stringify(encrypted)).toString('base64');let writes=0;
 global.fetch=async(url,opt={})=>{
  const u=new URL(url),respond=data=>({ok:true,status:200,json:async()=>data});
  if(opt.method==='PUT')writes++;
  if(u.pathname==='/repos/me/private')return respond({private:true,default_branch:'main'});
  if(u.pathname==='/user')return respond({id:123,login:'me'});
  if(u.pathname.endsWith('/commits')){assert.equal(u.searchParams.get('path'),'users/123/profiles/'+pid+'/progress.enc.json');assert.equal(u.searchParams.get('page'),'2');return respond([{sha,commit:{committer:{date:'2026-12-20T22:00:00Z'}}}])}
  assert.equal(u.searchParams.get('ref'),sha);return respond({type:'file',sha:'oldblob',encoding:'base64',content});
 };
 try{
  assert.deepEqual(await backup.listRevisions('me/private','token',pid,2),[{sha,date:'2026-12-20T22:00:00Z'}]);
  assert.deepEqual(await backup.readRevision('me/private','token','abc123',pid,sha),prior);
  await assert.rejects(backup.readRevision('me/private','token','wrong password',pid,sha));assert.equal(writes,0);
 }finally{global.fetch=originalFetch}
});

test('competency atlas covers all levels and every strand with stable, valid assessments',()=>{
 const A=require('./atlas'),C=require('./course'),levels=A.levels;
 assert.equal(A.competencies.length,60);assert.equal(A.questions.length,120);
 assert.equal(new Set(A.questions.map(q=>q.id)).size,120);
 const grammar=new Set(globalThis.GrammarStudio.chapters.map(g=>g.id));
 for(const l of levels){
  const nodes=A.forLevel(l);assert.equal(nodes.length,10);
  assert.deepEqual(new Set(nodes.map(n=>n.strand)),new Set(Object.keys(A.strands)));
  for(const n of nodes){
   assert.ok(n.guide&&n.example&&n.translation&&n.practice&&C.units.some(u=>u.id===n.unitId));
   assert.ok(n.grammar.every(g=>grammar.has(g)));
   for(const q of n.questions){assert.equal(A.find(q.id),q);assert.ok(q.answer&&q.hint);assert.equal(A.correct(q,q.answer),true);if(q.choices){assert.equal(q.choices.length,3);for(const wrong of q.choices.filter(x=>x!==q.answer))assert.equal(A.correct(q,wrong),false)}}
  }
 }
 const visited=new Set(),active=new Set();
 function visit(n){assert.ok(!active.has(n.id),'prerequisite cycle');if(visited.has(n.id))return;active.add(n.id);for(const id of n.requires){const other=A.byId.get(id);assert.ok(other);assert.ok(levels.indexOf(other.level)<=levels.indexOf(n.level));visit(other)}active.delete(n.id);visited.add(n.id)}
 A.competencies.forEach(visit);assert.equal(visited.size,60);
 const q=A.find('atlas:A1:writing:1');assert.equal(A.correct(q,'ich bin müde'),false);assert.match(A.explain(q,'ich bin müde',false),/capitalization or punctuation/);
});
test('typed learning graph connects all grammar rules, tables, vocabulary bands and lessons',()=>{
 const A=require('./atlas'),C=require('./course'),E=require('./extension'),R=require('./reader'),L=require('./learning');
 const words=data.levels.flatMap(level=>data.vocab[level].map(([id,de,en,type,article])=>({id,de,en,type,article,level})));
 const graph=A.build({chapters:globalThis.GrammarStudio.chapters,tables:globalThis.GrammarStudio.tables,units:C.units,modules:E.modules,readers:R.texts,themes:L.themes,words});
 assert.equal(graph.counts.competency,60);assert.equal(graph.counts.grammar,168);assert.equal(graph.counts.table,37);
 assert.equal(graph.counts.word,words.length);assert.equal(graph.counts.lesson,E.modules.length+R.texts.length);
 assert.ok(graph.edges.every(e=>graph.nodes.has(e.from)&&graph.nodes.has(e.to)));
 assert.ok(globalThis.GrammarStudio.chapters.every(g=>graph.linkedCompetencies(g.id).length>0));
 assert.ok(globalThis.GrammarStudio.tables.every(t=>graph.linkedCompetencies('paradigm:'+t.id).length>0));
 assert.ok(words.every(w=>graph.wordInfo(w).labels.length&&graph.wordInfo(w).competencies.length));
 const haus=words.find(w=>w.de==='Haus');assert.ok(haus);assert.ok(graph.wordInfo(haus).contexts.length>0);
 const q=A.questions[0];assert.equal(graph.forQuestion(q)[0].id,q.nodeId);
 assert.ok(graph.forQuestion(C.units[0].questions[0]).length);
 const word=words[0];assert.ok(graph.forQuestion({skill:'Wort',id:word.id}).length);
 assert.ok(graph.edges.some(e=>e.relation==='appears in passage'));
});
test('competency planner distinguishes unassessed, incorrect, demonstrated, repeated and self-reported work',()=>{
 const A=require('./atlas'),node=A.byId.get(A.compId('A1','syntax')),state={events:[],cards:{},mistakes:{}};
 const now=Date.UTC(2026,0,10,12),ev=(q,ok,at)=>({skill:q.skill,id:q.id,ok,at});
 assert.equal(A.stats(node,state).status,'Not assessed');
 state.events.push({skill:'AtlasPractice',id:node.practiceId,ok:true,at:now});assert.equal(A.stats(node,state).selfPracticed,true);assert.equal(A.stats(node,state).seen,0);
 state.events.push(...node.questions.map(q=>ev(q,true,now)));assert.equal(A.stats(node,state).status,'Demonstrated in these tasks');
 state.events.push(...node.questions.map(q=>ev(q,true,now+60000)));assert.equal(A.stats(node,state).retained,0);
 state.events.push(...node.questions.map(q=>ev(q,true,now+86400000)));assert.equal(A.stats(node,state).status,'Repeated success');
 state.events.push(ev(node.questions[0],false,now+86401000));assert.equal(A.stats(node,state).status,'Needs review');
 assert.equal(A.recommendations('A1',state)[0].node.id,node.id);
 for(const l of A.levels){const qs=A.plan(l,{events:[],cards:{}},{diagnostic:true,limit:10});assert.equal(qs.length,10);assert.equal(new Set(qs.map(q=>q.strand)).size,10);assert.ok(qs.every(q=>q.level===l))}
 const freshC2=A.plan('C2',{events:[],cards:{}},{limit:10});assert.ok(freshC2.every(q=>q.level==='C2'));
 const prev=A.byId.get(A.compId('C1','syntax'));const weak={events:[ev(prev.questions[0],false,now)],cards:{}};
 assert.ok(A.recommendations('C2',weak).some(r=>r.foundation?.id===prev.id));
 assert.ok(A.plan('C2',weak).some(q=>q.level==='C1'));
});

test('new review ratings cannot masquerade as assessed competency or erase a tested mistake',()=>{
 const A=require('./atlas'),S=require('./sync'),Session=require('./session'),C=require('./course'),Coach=require('./coach');
 const node=A.byId.get(A.compId('A1','syntax')),q=node.questions[0],at=Date.now();
 const checked={skill:q.skill,id:q.id,at,ok:false,mode:'quiz',eventId:'tested'},rating={skill:q.skill,id:q.id,at:at+10,ok:true,mode:'review',eventId:'rated'};
 const blank={version:1,level:'A1',events:[],cards:{},saved:{},mistakes:{}};
 assert.equal(A.stats(node,{...blank,events:[rating]}).seen,0);
 assert.equal(A.stats(node,{...blank,events:[checked,rating]}).weak,1);
 const mistake={skill:q.skill,id:q.id,at,expected:q.hint},k=q.skill+'|'+q.id;
 const merged=S.mergeProgress({...blank,events:[checked],mistakes:{[k]:mistake}},{...blank,events:[rating]});
 assert.ok(merged.mistakes[k]);assert.equal(merged.events.length,2);
 const resumed=Session.recoverQuiz({questions:[{skill:q.skill,id:q.id}],index:0,score:0,missed:[],startedAt:at},{...blank,events:[rating]});
 assert.equal(resumed.index,0);assert.equal(Coach.stats([q],{...blank,events:[rating]}).correct,0);
 const u=C.units[0],uq=u.questions[0];assert.equal(C.progress(u,globalThis.GrammarStudio.chapters,{...blank,events:[{skill:uq.skill,id:uq.id,ok:true,mode:'review',at}]}).correct,0);
});

test('offline lookup prefers lesson meaning and offers verified forms without inventing translations',()=>{
 const X=require('./experience.js');
 const words=[{id:'house',de:'Haus',en:'house',type:'n',article:'das'},{id:'learn',de:'lernen',en:'learn',type:'vblex'}];
 const L=X.lexicon(words,[{id:'lesson1',glossary:[['das Haus','the house']]}],{
  nounForms:w=>w.id==='house'?{plural:[['Dativ','den','Häusern']]}:null,
  verbForms:w=>w.id==='learn'?{present:[['ich','lerne']]}:null
 });
 assert.equal(L.lookup('das Haus',[['das Haus','the building']])[0].meaning,'the building');
 assert.ok(L.lookup('Häusern').some(x=>x.word.id==='house'&&x.source==='Verified noun form'));
 assert.ok(L.lookup('lerne').some(x=>x.word.id==='learn'));
 assert.equal(L.lookup('unbekanntes Fantasiewort').length,0);
 assert.deepEqual(X.tokens('Ich lerne. Äpfel, Häuser!'),['Ich','lerne','Äpfel','Häuser']);
});
test('review forecast counts every scheduled card once, including overdue and difficult',()=>{
 const X=require('./experience.js'),R=require('./review.js'),now=new Date(2026,11,21,12).getTime(),today=new Date(2026,11,21).getTime(),tomorrow=new Date(2026,11,22).getTime(),outside=new Date(2026,11,28).getTime();
 const plan=X.calendar({a:{rating:'hard',due:today-1000},b:{rating:'good',due:now+1000},c:{rating:'again',due:tomorrow},d:{rating:'easy',due:outside}},now);
 assert.equal(plan.days[0].due,2);assert.equal(plan.days[0].hard,1);assert.equal(plan.days[1].due,1);assert.equal(plan.overdue,1);assert.equal(plan.after,1);assert.equal(plan.hard,2);
 assert.equal(X.difficulty({rating:'hard',due:now+10000}).tone,'hard');
 assert.equal(X.difficulty().label,'New');
 assert.ok(R.schedule({days:90},'hard',now).days<=7);assert.ok(R.schedule({days:90},'easy',now).days>R.schedule({days:90},'hard',now).days);
});
test('unified graph search returns matching vocabulary, grammar and competency references',()=>{
 const X=require('./experience.js'),graph={nodes:new Map([['g',{id:'g',type:'grammar',title:'Dativ',level:'A1',rule:'Dative forms'}],['c',{id:'c',type:'competency',title:'Dative objects',level:'A2'}],['w',{id:'w',type:'word',title:'Dativ'}]])};
 const results=X.searchGraph(graph,[{id:'haus',de:'Haus',article:'das',en:'house',level:'A1'}],'haus','A1');
 assert.equal(results[0].ref,'haus');
 assert.equal(X.searchGraph(graph,[],'dative','A1').length,2);
 assert.equal(X.searchGraph(graph,[],'d','A1').length,0);
 assert.ok(Object.values(X.diagrams).every(d=>d.lines.every(line=>line.every(v=>v.length===2&&v[0]&&v[1]))));
});

test('shell installation verifies every asset before activating; stale deploy cannot erase a working cache',async()=>{
 const vm=require('node:vm'),{webcrypto}=require('node:crypto'),prefix='deutsch-studio:/German-lab/:';
 const fingerprint=JSON.parse(fs.readFileSync(__dirname+'/deployment.json')).fingerprint;
 const shell=prefix+'shell-'+fingerprint,old=prefix+'shell-previous',legacy=prefix+'v3',model='deutsch-studio-ai-model-v1:/German-lab/',runtime=prefix+'ai-wasm-v1';
 const files=new Map([[old,new Map()],[legacy,new Map()],[model,new Map()],[runtime,new Map()]]);
 let fail=false,skipped=0,claimed=0;
 const callbacks={},self={registration:{scope:'https://example.test/German-lab/'},addEventListener:(name,fn)=>callbacks[name]=fn,skipWaiting:async()=>skipped++,clients:{claim:async()=>claimed++}};
 const caches={open:async key=>{if(!files.has(key))files.set(key,new Map());return{put:async(k,v)=>files.get(key).set(typeof k==='string'?k:k.url,v),match:async k=>files.get(key).get(typeof k==='string'?k:k.url)}},keys:async()=>[...files.keys()],delete:async key=>files.delete(key)};
 const fetch=async req=>{const url=new URL(typeof req==='string'?req:req.url),path=url.pathname.split('/German-lab/')[1];return new Response(fail&&path==='style.css'?'stale css':fs.readFileSync(__dirname+'/'+path))};
 vm.runInNewContext(fs.readFileSync(__dirname+'/sw.js','utf8'),{self,URL,Request,Response,caches,fetch,crypto:webcrypto,Uint8Array});
 let done;const deliver=name=>{callbacks[name]({waitUntil:p=>done=p});return done};
 fail=true;await assert.rejects(deliver('install'),/does not match/);assert.equal(skipped,0);assert.ok(files.has(old)&&files.has(model)&&files.has(legacy)&&files.has(runtime));
 fail=false;await deliver('install');assert.equal(skipped,1);assert.ok(files.get(shell).size>=35);assert.ok(files.has(old));
 await deliver('activate');assert.equal(claimed,1);assert.ok(files.has(shell)&&files.has(model)&&files.has(runtime));assert.ok(!files.has(old)&&!files.has(legacy));
});
test('new visual system supports responsive navigation and semantic card colors',()=>{
 const css=fs.readFileSync(__dirname+'/style.css','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8'),app=fs.readFileSync(__dirname+'/app.js','utf8');
 assert.match(html,/width=device-width, initial-scale=1, viewport-fit=cover/);
 assert.doesNotMatch(html,/maximum-scale|user-scalable=no/);
 assert.match(css,/grid-template-areas:"header header" "nav content"/);
 assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/@media\(max-width:360px\)/);
 for(const cls of ['gender-m','gender-f','gender-n','verb-color','grammar-color','writing-color','reading-color','listening-color','dialog-color','level-a1','level-a2','level-b1','level-b2','level-c1','level-c2'])assert.ok(css.includes('.'+cls+'{'),cls);
 assert.match(app,/cardColor\(q\)\+/);
 assert.match(app,/Refresh app appearance/);
 assert.doesNotMatch(fs.readFileSync(__dirname+'/boot.js','utf8'),/localStorage\.clear|indexedDB\.deleteDatabase|unregister\(/);
});
test('grammar lab charts and tracked questions are valid across every level',()=>{
 const lab=require('./grammar-lab.js'),ids=new Set(),counts={};
 for(const c of lab.charts){
  assert.ok(c.title&&c.rule&&c.example&&c.english);
  assert.ok(c.rows.every(r=>r.length===c.cols.length),c.id);
  counts[c.level]=(counts[c.level]||0)+1;
  for(const q of lab.questions(c)){
   assert.ok(q.answer&&q.prompt&&q.hint);assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
   assert.deepEqual(lab.question(q.id),q);
  }
 }
 for(const level of data.levels)assert.ok(counts[level]>=6,level);
 assert.equal(lab.question('lab:missing:0:1'),null);
 assert.equal(lab.byId.get('def').rows[2][1],'dem');
 assert.equal(lab.byId.get('poss-euer').rows[0][2],'eure');
});
test('word links inspect inflections, ambiguity and separable verbs without guessing unknown verbs',()=>{
 require('./lexicon.js');const lex=globalThis.LexiconStudio,links=require('./word-links.js'),lab=require('./grammar-lab.js');
 const words=[{id:'n',de:'Haus',type:'n',article:'das'},{id:'v',de:'arbeiten',type:'vblex'},{id:'s',de:'aufstehen',type:'vblex'}];
 const index=links.build(words,lex,lab);
 assert.ok(index.lookup('Häuser').some(x=>x.word?.id==='n'));
 assert.ok(index.lookup('arbeitest').some(x=>x.word?.id==='v'));
 assert.ok(index.lookup('stehe','Ich stehe früh auf.').some(x=>x.word?.id==='s'));
 assert.ok(index.lookup('dem').some(x=>x.chart==='def'));
 const v=links.regularVerb(words[1]);assert.equal(v.participle,'gearbeitet');assert.equal(v.present[1][1],'arbeitest');
 assert.equal(links.regularVerb({de:'schließen',type:'vblex'}),null);
 assert.equal(links.regularVerb({de:'reparieren',type:'vblex'}).participle,'repariert');
 assert.equal(links.regularVerb({de:'öffnen',type:'vblex'}).present[1][1],'öffnest');
 for(const q of links.verbQuestions(words[1],lex,lab))assert.deepEqual(links.resolveVerbQuestion(q.id,words,lex,lab),q);
});
test('workspace recommendations use recent assessed evidence and handle empty history',()=>{
 const path=require('./studio-path.js'),now=Date.now();
 assert.equal(path.skills.length,8);
 assert.equal(path.focus([],now).length,8);
 const events=[
  {skill:'Grammatik',ok:false,at:now,mode:'quiz'},
  {skill:'Wort',ok:true,at:now,mode:'quiz'},
  {skill:'Wort',ok:false,at:now,mode:'review'},
  {skill:'Lesen',ok:false,at:now-20*86400000,mode:'quiz'}
 ];
 const stats=path.evidence(events,now);
 assert.equal(stats.Wort.attempts,1);
 assert.equal(stats.Lesen.recent,0);
 assert.equal(path.focus(events,now)[0].id,'Grammatik');
 assert.equal(path.week(events,new Date(now)).at(-1).count,3);
});
test('learning network links real examples, topics and rules in both directions',()=>{
 const net=require('./studio-network.js').build({
  words:[{id:'house',de:'Haus',type:'n',level:'A1'},{id:'small',de:'klein',type:'adj',level:'A1'},{id:'the',de:'das',type:'det',level:'A1'}],
  units:[{id:'home',title:'At home',level:'A1',theme:'home',grammar:[1],phrases:[['Das Haus ist klein.','The house is small.']]}],
  chapters:[{id:'gram:1',title:'Articles',level:'A1',example:'Das Haus.'}],
  themes:[{id:'home',title:'Home',words:['Haus','klein']}]
 });
 const word=net.forWord({id:'house'},'A1'),unit=net.forResource('unit:home','A1');
 assert.ok(word.contexts.some(c=>c.node.id==='unit:home'));
 assert.ok(word.topics.some(t=>t.node.id==='theme:home'));
 assert.ok(word.related.some(x=>x.word.id==='small'));
 assert.ok(unit.words.some(w=>w.id==='the'));
 assert.ok(unit.links.some(x=>x.node.id==='gram:1'));
 assert.ok(net.forResource('gram:1').links.some(x=>x.node.id==='unit:home'));
});

test('workspace hierarchy preserves routes and validates study tabs',()=>{
 const L=require('./studio-layers.js');
 assert.equal(L.context('Wörter').group,'Learn');
 assert.equal(L.context('Reader',{readerTitle:'A passage'}).crumbs.at(-1).label,'A passage');
 assert.equal(L.context('Reader',{readerTitle:'A passage'}).active,'Course');
 assert.equal(L.validUnitTab('grammar'),'grammar');
 assert.equal(L.validUnitTab('unknown'),'overview');
 assert.equal(L.validReaderTab('write'),'write');
 assert.equal(L.validReaderTab('unknown'),'overview');
});

test('study director prioritizes evidence and interleaves skills without duplicate items',()=>{
 const D=require('./study-director.js'),now=200000000;
 const word={skill:'Wort',id:'w'},grammar={skill:'Grammatik',id:'g'},newWord={skill:'Wort',id:'new'};
 const state={events:[{...word,ok:false,at:now-100}],mistakes:{'Wort|w':{}},cards:{'review:Grammatik:g':{due:now-1,rating:'hard'}}};
 const plan=D.plan({Wort:[newWord,word,word],Grammatik:[grammar]},state,{limit:3,now});
 assert.deepEqual(plan.map(x=>x.q.id),['w','g','new']);
 assert.equal(plan[0].reason,'Correct a previous mistake');
 assert.equal(plan[1].reason,'Scheduled review due');
 assert.equal(D.summary(plan).skills.length,2);
 assert.equal(D.needsReview(newWord,state,now),false);
});
test('study director ignores self ratings and future evidence as assessments',()=>{
 const D=require('./study-director.js'),q={skill:'Grammatik',id:'g'},now=200000000;
 const state={events:[{...q,ok:false,mode:'review',at:now-5},{...q,ok:false,mode:'self-practice',at:now-4},{...q,ok:false,at:now+5}]};
 const idx=D.index(state,now);
 assert.equal(idx.latest.size,0);
 assert.equal(D.assess(q,state,idx,now).reason,'New assessment');
 assert.deepEqual(D.plan({},state,{now}),[]);
});

test('teaching library covers all grammar references and resolves every check',()=>{
 const T=require('./teaching-studio.js'),L=require('./grammar-lab.js');
 assert.equal(T.all().length,L.charts.length);
 for(const level of data.levels)assert.equal(T.all().filter(x=>x.level===level&&x.authored).length,3);
 for(const entry of T.all()){
  const l=T.lesson(entry.id);assert.ok(l.goal&&l.steps.length&&l.forms.length&&l.model);
  for(const q of l.checks){assert.ok(q.choices.includes(q.answer));assert.ok(q.explanation);assert.deepEqual(T.find(q.id),q)}
  for(const q of l.forms)assert.deepEqual(L.question(q.id),q);
 }
 assert.equal(T.find('teach:missing:0'),null);
});
test('teaching route retains Unicode reference and bounds stage positions',()=>{
 const S=require('./session.js');
 const r=S.sanitize({page:'Teaching studio',teachId:'verb-können',teachStep:90,teachCheck:90});
 assert.equal(r.teachId,'verb-können');assert.equal(r.teachStep,4);assert.equal(r.teachCheck,10);
 assert.equal(S.sanitize({page:'Teaching studio',teachId:'../bad'}).teachId,null);
});

test('grammar syllabus has unique topics, valid references and retrievable checks at every level',()=>{
 const S=require('./grammar-syllabus.js'),L=require('./grammar-lab.js'),ids=new Set();
 assert.equal(S.items.length,150);
 for(const level of data.levels)assert.equal(S.summary(level).total,25);
 for(const x of S.items){
  assert.ok(!ids.has(x.id),x.id);ids.add(x.id);
  assert.ok(x.rule&&x.example&&x.prompt&&x.answer);
  if(x.chartRef)assert.ok(L.byId.has(x.chartRef),x.id+' → '+x.chartRef);
  for(const variant of ['form','order']){
   const q=S.question(x.id,variant);assert.deepEqual(S.fromQuestion(q.id),q);
  }
  assert.equal(S.lesson(x.id).checks.length,2);
 }
 assert.equal(S.fromQuestion('syllabus:unknown'),null);
});

test('connected missions resolve every stage and grammar link across all levels',()=>{
 const M=require('./missions.js'),S=require('./grammar-syllabus.js'),ids=new Set();
 for(const level of data.levels)assert.equal(M.items.filter(m=>m.level===level).length,3);
 for(const m of M.items){
  assert.ok(!ids.has(m.id));ids.add(m.id);
  for(const ref of m.refs)assert.ok(S.find(ref),ref);
  assert.ok(m.write.task&&m.write.model&&m.write.criteria.length>=2);
  for(const stage of M.stages.filter(s=>s!=='write')){
   const q=M.question(m.id,stage);assert.ok(q&&q.choices.includes(q.answer)&&q.hint);
   assert.equal(new Set(q.choices).size,3);
   assert.deepEqual(M.resolve(q.skill,q.id),q);assert.equal(M.resolve('wrong',q.id),null);
  }
 }
 assert.equal(M.question('missing','read'),null);
});
test('mission completion uses assessed successes and distinguishes self-practice',()=>{
 const M=require('./missions.js'),m=M.items[0],q=M.question(m.id,'read');
 const events=[{...q,ok:false},{...q,ok:true},{id:'mission:'+m.id+':write',skill:'Schreiben',ok:true,mode:'self-practice'}];
 const p=M.progress(m.id,events);assert.equal(p.count,2);assert.equal(p.next,'listen');
 assert.equal(M.progress(m.id,[{...q,skill:'Hören',ok:true}]).count,0);
 assert.equal(M.recommend(m.level,events).id,m.id);
});
test('mission route validates stage and identifiers',()=>{
 const S=require('./session.js');assert.equal(S.sanitize({page:'Mission studio',missionId:'shopping',missionStage:'write'}).missionId,'shopping');
 const bad=S.sanitize({page:'Mission studio',missionId:'../bad',missionStage:'invalid'});assert.equal(bad.missionId,null);assert.equal(bad.missionStage,null);
});

test('diagnostic bank covers six skills at every level with valid curriculum links',()=>{
 const A=require('./assessment.js'),S=require('./grammar-syllabus.js'),ids=new Set();
 for(const l of data.levels){
  const run=A.create(l,()=>0.4);assert.ok(A.validRun(run));assert.equal(run.ids.length,12);
  for(const skill of A.skills)assert.equal(A.items.filter(q=>q.level===l&&q.skill===skill).length,2);
 }
 for(const q of A.items){
  assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(S.find(q.ref),q.ref);
  assert.equal(new Set(q.choices).size,3);assert.ok(q.choices.includes(q.answer)&&q.hint);
  assert.equal(A.question(q.skill,q.id).id,q.id);assert.equal(A.question('wrong',q.id),null);
  if(['Lesen','Hören','Dialog'].includes(q.skill))assert.ok(q.stimulus);
 }
});
test('diagnostic reports validate checkpoints and count distinct evidence',()=>{
 const A=require('./assessment.js'),r=A.create('B2',()=>0.5);
 r.answers=r.ids.map(id=>A.find(id).answer);r.finished=true;
 assert.ok(A.validRun(r));assert.equal(Object.values(A.report(r)).reduce((n,s)=>n+s.correct,0),12);
 const bad={...r,ids:r.ids.map(()=>r.ids[0])};assert.equal(A.validRun(bad),false);
 const q=A.find(r.ids[0]),events=[{...q,mode:'diagnostic',ok:false,at:1},{...q,mode:'diagnostic',ok:true,at:2}];
 const e=A.evidence(events,'B2').find(s=>s.skill===q.skill);assert.equal(e.attempted,1);assert.equal(e.correct,1);
});
test('follow-up planning prioritizes unresolved errors without duplicate tasks',()=>{
 const A=require('./assessment.js'),q=A.items.find(q=>q.level==='A1'),events=[{...q,mode:'diagnostic',ok:false,at:10}];
 const plan=A.plan(events,'A1',8,20);assert.equal(plan[0].q.id,q.id);assert.equal(plan[0].reason,'Previous error');
 assert.equal(new Set(plan.map(x=>x.q.id)).size,8);
 events.push({...q,mode:'quiz',ok:true,at:15});
 assert.notEqual(A.plan(events,'A1',8,20)[0].reason,'Previous error');
 assert.deepEqual(A.plan(events,'unknown'),[]);
});
test('course pathway provides original writing tasks for every core unit',()=>{
 const C=require('./course.js'),P=require('./course-pathway.js');
 assert.equal(Object.keys(P.transfers).length,C.units.length);
 for(const u of C.units){
  assert.equal(P.transfers[u.id].length,4);
  const p=P.build(u,require('./grammar.js').chapters||[],[],{events:[],cards:{}},100);
  assert.equal(p.status,'new');assert.ok(p.transfer);assert.ok(p.counts.total>0);
 }
});
test('course pathway distinguishes assessed evidence, due cards and self practice',()=>{
 const C=require('./course.js'),P=require('./course-pathway.js'),u=C.units[0],q=u.questions[0],now=1000;
 const base={events:[{...q,ok:false,mode:'quiz',at:10},{...q,ok:true,mode:'review',at:20}],cards:{}};
 let p=P.build(u,[],[],base,now);
 assert.equal(p.recommendation.id,'repair');assert.equal(p.counts.correct,0);
 base.events.push({...q,ok:true,mode:'quiz',at:30});
 base.events.push({skill:'Schreibjournal',id:'course-transfer:'+u.id,ok:true,mode:'self-practice',at:40});
 base.cards[P.cardKey(q)]={due:900,days:1};
 p=P.build(u,[],[],base,now);
 assert.equal(p.recommendation.id,'review');assert.equal(p.counts.correct,1);assert.equal(p.practiced,true);
 assert.equal(P.filter([{plan:p}],'review').length,1);
 base.cards[P.cardKey(q)].due=1100;
 p=P.build(u,[],[],base,now);assert.equal(p.counts.review,0);assert.equal(p.status,'active');
});
test('curriculum connections use explicit references and exact unambiguous forms',()=>{
 const C=require('./studio-connections.js');
 const units=[{id:'a',level:'A1',theme:'home',grammar:[1],phrases:[['Haus Buch']]},{id:'b',level:'A2',theme:'home',grammar:[1,2],phrases:[]}];
 const chapters=[{id:'gram:1'},{id:'gram:2'}];
 const competencies=[{id:'c1',unitId:'a',grammar:['gram:1'],requires:[]},{id:'c2',unitId:'b',grammar:['gram:2'],requires:['c1']}];
 const words=[{id:'haus',de:'Haus',type:'n'},{id:'buch1',de:'Buch',type:'n'},{id:'buch2',de:'Buch',type:'n'}];
 const index=C.build({units,chapters,competencies,words});
 const a=index.forUnit('a'),b=index.forUnit('b');
 assert.deepEqual(a.words.map(w=>w.id),['haus']);assert.equal(a.after[0].id,'c2');assert.equal(b.before[0].id,'c1');
 assert.equal(a.related[0].unit.id,'b');assert.deepEqual(a.related[0].shared,[1]);
 assert.equal(index.forGrammar('gram:1').units.length,2);assert.equal(index.forGrammar('gram:2').skills[0].id,'c2');
 assert.equal(index.forUnit('missing').grammar.length,0);
});
test('workspace picker is native and loaded with the app',()=>{
 const fs=require('node:fs'),html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8');
 assert.match(app,/el\('select','','workspace-switcher-select'\)/);
 assert.match(html,/<script src="\.\/studio-connections\.js\?asset=[a-f0-9]+"/);
});
test('grammar mastery covers every topic with three resolvable checks and a reference',()=>{
 const S=require('./grammar-syllabus.js'),L=require('./grammar-lab.js'),C=require('./grammar-contexts.js'),M=require('./grammar-mastery.js');
 assert.equal(C.contexts.size,S.items.length);
 for(const x of S.items){
  assert.ok(L.byId.has(x.chartRef),x.id);
  assert.ok(C.contexts.get(x.id).prompt.includes('___'),x.id);
  for(const v of M.variants){const q=M.question(x.id,v);assert.deepEqual(M.resolve(q.id),q);assert.ok(M.correct(q,q.answer));}
 }
});
test('grammar retention needs all variants repeated after a day and resets on errors',()=>{
 const M=require('./grammar-mastery.js'),id='a1-gender',start=1000;
 let events=M.variants.map(v=>({skill:'Grammatik',id:M.question(id,v).id,ok:true,at:start,mode:'quiz'}));
 assert.equal(M.status(id,M.evidence(events,start),start).kind,'ready');
 events.push(...events.map(e=>({...e,at:start+M.DAY})));
 assert.equal(M.status(id,M.evidence(events,start+M.DAY),start+M.DAY).kind,'retained');
 events.push({...events[0],ok:false,at:start+M.DAY+1});
 assert.equal(M.status(id,M.evidence(events,start+M.DAY+1),start+M.DAY+1).kind,'review');
 assert.equal(M.evidence([{...events[0],mode:'review'},{...events[0],at:start+M.DAY}],start).size,0);
});
test('grammar plan selects distinct level topics and respects exact spelling',()=>{
 const M=require('./grammar-mastery.js'),plan=M.plan('C2',[],12,1000);
 assert.equal(plan.length,12);assert.equal(new Set(plan.map(q=>q.topic)).size,12);assert.ok(plan.every(q=>q.level==='C2'));
 const q=M.question('a1-capital','context');assert.ok(M.correct(q,'Zeitung'));assert.equal(M.correct(q,'zeitung'),false);
 assert.deepEqual(M.plan('unknown',[],12),[]);
});
test('spaced grammar retests become available only after 24 hours',()=>{
 const M=require('./grammar-mastery.js'),q=M.question('a1-gender','context'),e={skill:'Grammatik',id:q.id,ok:true,at:1000,mode:'quiz'};
 assert.equal(M.retests('A1',[e],12,1000+M.DAY-1).length,0);
 assert.equal(M.retests('A1',[e],12,1000+M.DAY)[0].id,q.id);
 assert.equal(M.retests('A2',[e],12,1000+M.DAY).length,0);
 assert.equal(M.retests('A1',[e,{...e,at:1000+M.DAY}],12,1000+M.DAY).length,0);
});

test('daily coach creates bounded, unique, level-aware plans for every level',()=>{
 const dc=require('./daily-coach.js'),course=require('./course.js'),mastery=require('./grammar-mastery.js');
 for(const level of course.levels){
  const unit=course.units.find(u=>u.level===level);
  const grammar=mastery.plan(level,[],25);
  for(const length of Object.keys(dc.lengths)){
   const run=dc.build({unit,grammar,events:[],length,id:'test',date:new Date(2026,11,28)});
   assert.equal(run.day,'2026-12-28');assert.equal(run.level,level);
   assert.deepEqual(run.stages.map(s=>s.kind),['grammar','input','speak','write','review']);
   const refs=run.stages.flatMap(s=>s.questions).map(dc.key);
   assert.equal(new Set(refs).size,refs.length);
   for(const stage of run.stages)assert.ok(stage.questions.length<=dc.lengths[length]);
   assert.ok(run.stages[0].questions.every(q=>mastery.resolve(q.id)?.level===level));
   assert.ok(run.stages[1].questions.some(q=>q.skill==='Lesen'));
   assert.ok(run.stages[1].questions.some(q=>q.skill==='Hören'));
   let next=run;for(let i=0;i<5;i++)next=dc.advance(next);
   assert.equal(next.finished,true);assert.equal(run.stage,0);
  }
 }
});
test('daily coach prioritizes unresolved evidence and ignores self ratings',()=>{
 const dc=require('./daily-coach.js'),pool=['a','b','c'].map(id=>({skill:'Grammatik',id}));
 const events=[{skill:'Grammatik',id:'a',ok:false,at:1},{skill:'Grammatik',id:'b',ok:true,at:2},
  {skill:'Grammatik',id:'c',ok:false,at:3,mode:'self-practice'}];
 assert.equal(dc.ranked(pool,events)[0].id,'a');
 assert.equal(dc.ranked(pool,events)[1].id,'c');
 assert.equal(dc.ranked([...pool,...pool],events,new Set(['Grammatik|a'])).length,2);
});

test('extended vocabulary is unique, ranked, linked to stable dictionary IDs and separate from core',()=>{
 const ext=require('./vocabulary-extension.js'),dict=require('./dictionary.js'),rows=require('./data/vocabulary-extension.json');
 const words=ext.index(rows,dict),core=new Set(Object.values(data.vocab).flat().map(r=>r[1].toLowerCase()));
 assert.ok(words.length>=8500);assert.equal(new Set(words.map(w=>w.id)).size,words.length);
 assert.ok(words.every(w=>!core.has(w.de.toLowerCase())&&w.rank>0&&w.rank<=50000&&dict.validWord(w)));
 assert.ok(words.filter(w=>w.type==='n').every(w=>['der','die','das'].includes(w.article)));
 assert.ok(words.every(w=>w.tags.every(t=>ext.topics.includes(t))));
 const science=ext.browse(words,{topic:'Science',limit:20});assert.ok(science.total>0);
 assert.ok(science.items.every(w=>w.tags.includes('Science')));
 const due=words.at(-1),ranked=ext.browse(words,{order:'review',cards:{[due.id]:{due:1}},now:2,limit:1});
 assert.equal(ranked.items[0].id,due.id);
});
test('grammar contrasts link to real syllabus topics with checkable answers',()=>{
 const c=require('./grammar-contrasts.js'),s=require('./grammar-syllabus.js'),levels=new Set();
 for(const r of c.rows){
  const q=c.question(r[0],s);assert.ok(q);assert.ok(q.choices.includes(q.answer));
  assert.notEqual(q.choices[0],q.choices[1]);assert.ok(r[3][0]&&r[3][1]&&r[4][0]&&r[4][1]);levels.add(q.level);
 }
 assert.equal(levels.size,6);assert.equal(new Set(c.rows.map(r=>r[0])).size,c.rows.length);
});

test('curriculum sequences cover every syllabus topic and never point backwards',()=>{
 const N=require('./curriculum-network.js'),S=require('./grammar-syllabus.js'),M=require('./missions.js'),C=require('./grammar-contrasts.js');
 const g=N.build(S,{missions:M.items,contrasts:C.rows,words:[{id:'hund',de:'Hund',type:'n'}],units:[]});
 assert.equal(g.nodes.size,S.items.length);
 for(const t of S.items){
  const n=N.view(g,t.id);assert.ok(n.strands.length,t.id+' has no strand');
  for(const x of n.before)assert.ok(N.levels.indexOf(x.level)<N.levels.indexOf(t.level));
  for(const x of n.next)assert.ok(N.levels.indexOf(x.level)>N.levels.indexOf(t.level));
  assert.ok(n.missions.every(m=>m.refs.includes(t.id)));
 }
 assert.ok(N.view(g,'a1-acc').next.length);
});
test('adaptive recall prioritizes due cards and avoids repeated grammar families',()=>{
 const R=require('./adaptive-recall.js'),now=200000000;
 const a={skill:'Grammatik',id:'mastery:a1-acc:form',level:'A1'},b={...a,id:'mastery:a1-acc:context'},
  c={skill:'Wort',id:'word',level:'A1'},d={skill:'Grammatik',id:'mastery:a1-neg:form',level:'A1'};
 const state={cards:{[R.key(a)]:{due:now-100,rating:'hard'}},events:[{...d,at:now-1000,ok:true,mode:'quiz'}]};
 const plan=R.plan({scheduled:[a],mistakes:[b],fresh:[c,d],state,now});
 assert.equal(plan[0].reason,'Difficult and due');assert.equal(plan.filter(x=>R.family(x.q)===R.family(a)).length,1);
 assert.ok(plan.some(x=>x.q.id==='word'));assert.ok(!plan.some(x=>x.q.id===d.id));
});
test('adaptive recall respects limits and current-level filtering',()=>{
 const R=require('./adaptive-recall.js'),fresh=Array.from({length:20},(_,i)=>({skill:'Wort',id:'w'+i,level:i<10?'A1':'C1'}));
 const plan=R.plan({fresh,state:{},level:'A1',scope:'level',limit:30,now:200000000});
 assert.equal(plan.length,6);assert.ok(plan.every(x=>x.q.level==='A1'));
});
test('review intervals adapt to lapses without rewarding early repetitions',()=>{
 const R=require('./review.js'),now=200000000;
 const first=R.schedule(null,'easy',now),early=R.schedule(first,'easy',now+1000);
 assert.equal(early.days,first.days);assert.equal(early.ease,first.ease);
 const failed=R.schedule(early,'again',now+2000);
 assert.equal(failed.lapses,1);assert.equal(failed.reps,0);assert.equal(failed.due,now+602000);
 assert.equal(R.schedule(failed,'good',now+603000).days,1);
 assert.ok(R.schedule({days:200,rating:'good'},'easy',now).days<=365);
});
test('feature panel foregrounds meet text contrast targets',()=>{
 const luminance=hex=>{
  const rgb=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 };
 const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const bg of ['143b43','176c62'])for(const fg of ['f5fffb','c6eee2'])assert.ok(ratio(bg,fg)>=4.5);
 assert.ok(ratio('123e37','c4f1df')>=4.5);
 const css=fs.readFileSync(__dirname+'/contrast.css','utf8');
 assert.match(css,/\.daily-coach-banner button\.primary\s*\{/);
});
test('private device pairing roundtrips without exposing credentials',async()=>{
 const P=require('./device-pairing.js');
 const c={repo:'Example/private-repo',token:'github_pat_secret_test',profileId:'12345678-1234-1234-1234-123456789abc'};
 const now=1700000000000,p=await P.create(c,now);
 assert.ok(!p.package.includes(c.token)&&!p.package.includes(c.repo));
 assert.deepEqual(await P.open(p.package,p.key,now+1000),c);
 await assert.rejects(P.open(p.package,'0'.repeat(32),now),/invalid/);
 const parts=p.package.split('.');parts[2]=(parts[2][0]==='A'?'B':'A')+parts[2].slice(1);
 await assert.rejects(P.open(parts.join('.'),p.key,now),/invalid/);
 await assert.rejects(P.open(p.package,p.key,now+30*60*1000),/expired/);
 await assert.rejects(P.open(p.package,p.key,now-300001),/expired/);
 await assert.rejects(P.create({...c,repo:'owner/../bad'}),/Invalid/);
 await assert.rejects(P.create({...c,token:''}),/Invalid/);
 await assert.rejects(P.create({...c,profileId:'invalid'}),/Invalid/);
});
test('sentence production covers all levels and links to real grammar topics',()=>{
 const P=require('./production-studio.js'),S=require('./grammar-syllabus.js'),ids=new Set();
 for(const l of data.levels){
  const qs=P.items.filter(q=>q.level===l);assert.ok(qs.length>=8);
  assert.ok(new Set(qs.map(q=>q.type)).size>=3);
  for(const q of qs){assert.ok(!ids.has(q.id));ids.add(q.id);assert.equal(S.find(q.topic)?.level,l);assert.ok(q.hint&&q.prompt&&P.correct(q,q.answer[0]));}
 }
});
test('sentence comparison preserves German capitalization and umlauts',()=>{
 const P=require('./production-studio.js'),q=P.items.find(x=>x.topic==='a1-neg');
 assert.ok(P.correct(q,'  Ich habe kein Auto  '));assert.ok(!P.correct(q,'Ich habe kein auto.'));
 assert.ok(!P.correct(P.items.find(x=>x.topic==='a1-perfect'),'Ich habe Deutsch gelernen.'));
 const ops=P.diff('Ich sehe der Hund.','Ich sehe den Hund.');
 assert.ok(ops.some(x=>x.kind==='change'&&x.given==='der'&&x.reference==='den'));
 assert.ok(P.diff('Ich Hund.','Ich sehe den Hund.').some(x=>x.kind==='missing'));
 assert.ok(P.diff('Ich sehe den alten Hund.','Ich sehe den Hund.').some(x=>x.kind==='extra'));
});
test('production planner prioritizes errors and filters topics and formats',()=>{
 const P=require('./production-studio.js'),q=P.items.find(x=>x.level==='B1'&&x.type==='repair');
 const plan=P.plan('B1',[{skill:'Schreiben',id:q.id,ok:false,at:100}],{},{now:200,limit:4});
 assert.equal(plan[0].q.id,q.id);assert.equal(plan[0].reason,'Previous error');
 assert.ok(P.plan('B1',[],{},{topic:q.topic,type:q.type}).every(x=>x.q.topic===q.topic&&x.q.type===q.type));
 assert.equal(P.plan('A1',[],{},{topic:q.topic}).length,0);
});
test('roadmap separates levels, self ratings and delayed recall',()=>{
 const I=require('./learning-intelligence.js'),day=I.DAY,now=1700000000000;
 const resources=[{skill:'Grammatik',id:'g',level:'A1'},{skill:'Wort',id:'w',level:'B1'}];
 const events=[{skill:'Grammatik',id:'g',ok:true,at:now-3*day},{skill:'Grammatik',id:'g',ok:true,at:now},
  {skill:'Wort',id:'w',ok:false,at:now},{skill:'Grammatik',id:'g',ok:false,at:now,mode:'review'}];
 const p=I.build(resources,events,{'review:Grammatik:g':{due:now-1}},'A1',now);
 const g=p.rows.find(x=>x.skill==='Grammatik');assert.equal(g.attempted,1);assert.equal(g.correct,1);assert.equal(g.retained,1);
 assert.equal(p.rows.find(x=>x.skill==='Wort').attempted,0);assert.equal(p.due,1);assert.equal(p.forecast.length,7);
 const reset=I.build(resources,[...events,{skill:'Grammatik',id:'g',ok:false,at:now+1}],{},'A1',now+1);
 assert.equal(reset.rows.find(x=>x.skill==='Grammatik').retained,0);assert.equal(reset.next[0].kind,'repair');
});
test('timed mock keeps deadline and records only submitted answers once',()=>{
 const M=require('./mock-exam.js'),A=require('./assessment.js'),now=1700000000000,id='12345678-1234-1234-1234-123456789abc';
 let x=M.create('B2',10,now,()=>.5,id);assert.ok(M.valid(x));assert.equal(M.remaining(x,now),600);
 assert.equal(M.create('A1',7,now,Math.random,id),null);assert.equal(M.answer(x,'invalid',now),null);
 const q=A.find(x.run.ids[0]);x=M.answer(x,q.answer,now+1000);assert.equal(x.run.answers.length,1);
 assert.equal(M.answer(x,x.run.choices[1][0],x.deadline),null);assert.equal(M.finish(x,x.deadline-1),null);
 x=M.finish(x,x.deadline);assert.ok(M.report(x).expired);assert.equal(M.report(x).answered,1);
 assert.equal(M.records(x).length,1);assert.ok(M.records(x)[0].ok);assert.equal(M.finish(x,x.deadline+1),null);
});
test('mock completion and speaking links cover all six levels',()=>{
 const M=require('./mock-exam.js'),A=require('./assessment.js'),S=require('./speaking-studio.js'),G=require('./grammar-syllabus.js');
 for(const level of data.levels){
  let x=M.create(level,20,1700000000000,Math.random,'12345678-1234-1234-1234-123456789abc');
  for(const id of x.run.ids)x=M.answer(x,A.find(id).answer,x.startedAt+1);
  assert.equal(M.report(x).expired,false);assert.equal(M.records(x).length,12);
  const ts=S.items.filter(t=>t.level===level);assert.equal(ts.length,3);assert.ok(ts.every(t=>G.find(t.topic)?.level===level&&t.model));
 }
});
test('advanced expression practice is connected to its grammar level',()=>{
 const P=require('./production-studio.js'),G=require('./grammar-syllabus.js');
 for(const l of ['B2','C1','C2']){
  const qs=P.items.filter(q=>q.level===l&&q.type==='collocation');assert.equal(qs.length,4);
  assert.ok(qs.every(q=>G.find(q.topic)?.level===l&&P.correct(q,q.answer[0])));
 }
});
test('writing sprints have linked criteria and fixed deadlines',()=>{
 const W=require('./writing-sprints.js'),G=require('./grammar-syllabus.js'),now=1700000000000,id='12345678-1234-1234-1234-123456789abc';
 for(const l of data.levels){
  const tasks=W.items.filter(t=>t.level===l);assert.equal(tasks.length,2);
  for(const t of tasks){assert.equal(G.find(t.topic)?.level,l);assert.equal(t.checks.length,3)}
 }
 const r=W.create(W.items[0].id,5,now,id);assert.ok(W.valid(r));assert.equal(W.remaining(r,now),300);
 assert.equal(W.remaining(r,now+300000),0);assert.equal(W.create(W.items[0].id,1,now,id),null);
 assert.ok(!W.valid({...r,deadline:r.deadline+1}));
});
