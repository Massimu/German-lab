/* Rendering and navigation smoke check in a small DOM double. Does not
   claim browser layout, audio, or live GitHub/AI verification. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path'),{webcrypto}=require('node:crypto');
class Element{
 constructor(tag){
  this.tagName=tag;this.children=[];this._text='';this.value='';this.hidden=false;this.disabled=false;this.style={};this.dataset={};this.attrs={};this.className='';this.open=false;
  this.classList={toggle:(c,on)=>{let a=this.className.split(' ');this.className=on?[...new Set([...a,c])].join(' '):a.filter(x=>x!==c).join(' ')},add:c=>{this.className+=' '+c}};
 }
 set textContent(t){this._text=String(t);this.children=[]}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
 get childNodes(){return this.children} get lastChild(){return this.children.at(-1)} get firstChild(){return this.children[0]}
 append(...c){this.children.push(...c)} prepend(...c){this.children.unshift(...c)}
 replaceChildren(...c){this._text='';this.children=c} setAttribute(k,v){this.attrs[k]=v}
 addEventListener(type,fn,options={}){(this.listeners??={})[type]??=[];this.listeners[type].push({fn,once:options.once})}
 remove(){} focus(){} showModal(){this.open=true} close(){this.open=false;const list=this.listeners?.close||[];if(this.listeners)this.listeners.close=list.filter(x=>!x.once);for(const x of list)x.fn({target:this})}
 click(){if(!this.disabled&&!this.hidden)return this.onclick?.({stopPropagation(){}})}
}
const ids={};for(const id of ['studio','st-body','st-nav','sync-btn','profile-dialog','profile-content','profile-btn','ai-indicator','studio-search'])ids[id]=new Element('div');
const document={getElementById:id=>ids[id]||null,createElement:t=>new Element(t),createTextNode:t=>{const n=new Element('#text');n.textContent=t;return n},body:new Element('body'),querySelectorAll:()=>[],addEventListener(){}};
const storage={};Object.defineProperties(storage,{getItem:{value:k=>storage[k]||null},setItem:{value:(k,v)=>storage[k]=v},removeItem:{value:k=>delete storage[k]}});
const initialState={version:1,level:'A1',cards:{},events:[],saved:{},mistakes:{}};
storage['deutsch-studio-profile-v1:test']=JSON.stringify({id:'test',name:'Test learner',envelope:{}});
let writes=0;
const context={document,localStorage:storage,crypto:webcrypto,TextEncoder,TextDecoder,URL,console,Date,JSON,Math,Array,Map,Set,Promise,Uint8Array,Number,String,Object,RegExp,Error,encodeURIComponent,decodeURIComponent,setTimeout,clearTimeout,setInterval,clearInterval,alert:msg=>{throw Error(msg)},confirm:()=>true,navigator:{onLine:true,serviceWorker:{controller:{}},storage:{persist:async()=>true}},location:{href:'https://example.test/German-lab/'},StudioAssets:{asset:p=>p},Worker:class{postMessage(d){if(d.assets)setTimeout(()=>this.onmessage({data:{id:d.id,result:{available:true,total:d.text.includes('trup')?1:0,unknown:d.text.includes('trup')?[{word:'trup',start:7}]:[]}}}),1);if(d.kind==='init'){context.lastWorkerInit=d;setTimeout(()=>this.onmessage({data:{kind:'ready'}}),1)};if(d.kind==='ask'){context.lastWorkerRequest=d;setTimeout(()=>this.onmessage({data:{kind:'answer',jobId:d.jobId,text:'Korrektur: Es gibt zwei Zimmer.'}}),1)}}terminate(){}},scrollTo(){},addEventListener(){},StudioDevice:{recall:async()=>({id:'test',password:'abc123'})},AtlasBackup:{decrypt:async e=>e.mock||initialState,createLocalCipher:async()=>({encrypt:async value=>{writes++;return {mock:JSON.parse(JSON.stringify(value))}}}),encrypt:async value=>{writes++;return {mock:value}}},StudioSync:{create:()=>({start(){},schedule(){},close(){},configured:true})}};
context.globalThis=context;context.window=context;context.STUDIO_DATA=JSON.parse(fs.readFileSync(path.join(__dirname,'data/studio.json'),'utf8'));vm.createContext(context);
for(const f of ['curriculum-network.js','adaptive-recall.js','vocabulary-extension.js','grammar-contrasts.js','daily-coach.js','ui-en.js','review.js','lexicon.js','grammar.js','extra-grammar.js','advanced-grammar.js','knowledge.js','learning.js','dictionary.js','course.js','coach.js','course-pathway.js','reader.js','workshops.js','extension.js','session.js','tutor-engine.js','atlas-content.js','atlas.js','experience.js','spelling.js','workbook.js','grammar-lab.js','word-links.js','studio-path.js','studio-network.js','studio-connections.js','studio-layers.js','topic-journey.js','grammar-syllabus.js','grammar-contexts.js','grammar-mastery.js','teaching-studio.js','missions.js','assessment.js','production-studio.js','learning-intelligence.js','speaking-studio.js','mock-exam.js','writing-sprints.js','study-director.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),context,{filename:f});
const all=(n)=>[n,...n.children.flatMap(all)],root=ids['st-body'],find=(tag,txt,n=root)=>all(n).find(e=>e.tagName===tag&&e.textContent.includes(txt)&&!e.hidden);
const press=(s,n)=>{const b=find('button',s,n);assert.ok(b,'missing button '+s);b.click();return b};
setTimeout(async()=>{
 try{
 assert.ok(root.textContent.includes('Welcome back, Test learner'));assert.equal(all(root).filter(e=>e.className==='skill-tile').length,4);assert.ok(root.textContent.includes('CONTINUE LEARNING'));assert.ok(root.textContent.includes('Your next five activities'));assert.ok(find('button','Start study plan'));assert.ok(all(ids['st-nav']).some(e=>e.className.includes('desktop-nav')&&e.textContent.includes('Grammar')));
 press('Explore mission');assert.ok(root.textContent.includes('Read for meaning'));
 let choice=all(root).find(e=>e.className==='mission-choice'&&e.textContent==='Die Brötchen');assert.ok(choice);choice.click();press('Check answer');
 await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Correct'));press('Continue');assert.ok(root.textContent.includes('Listen for meaning'));
 press('Writing');const missionDraft=all(root).find(e=>e.tagName==='textarea');missionDraft.value='Ich hätte gern ein Brot.';missionDraft.oninput();
 for(const b of all(root).filter(e=>e.className==='mission-choice'))b.click();
 press('Record writing self-check');await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Mission studio'));press('Today',ids['st-nav']);
 ids['studio-search'].click();const search=all(document.body).filter(e=>e.className.includes('search-dialog')&&e.open).at(-1);assert.ok(search);const field=all(search).find(e=>e.type==='search');field.value='Haus';field.oninput();assert.ok(search.textContent.includes('Haus'));press('Close',search);
 press('Grammar',ids['st-nav']);assert.ok(root.textContent.includes('See how German fits together'));
 const tile=all(root).find(e=>e.className==='lab-tile');assert.ok(tile);tile.click();
 const labDialog=all(document.body).filter(e=>e.className.includes('lab-dialog')&&e.open).at(-1);assert.ok(labDialog);
 const form=all(labDialog).find(e=>e.className==='lab-cell');assert.ok(form);form.click();
 assert.ok(labDialog.textContent.includes('Test this form'));press('Close',labDialog);
 press('Today',ids['st-nav']);press('Skill studio');assert.ok(root.textContent.includes('Start focused practice'));press('Today',ids['st-nav']);press('Words',ids['st-nav']);assert.ok(root.textContent.includes('Explore by situation'));const rf=press('Needs review');assert.equal(rf.attrs['aria-pressed'],'true');press('Needs review');
 const connect=all(root).find(e=>e.className==='word-connect');assert.ok(connect);connect.click();
 const network=all(document.body).filter(e=>e.className.includes('network-dialog')&&e.open).at(-1);assert.ok(network);assert.ok(network.textContent.includes('Learning connections'));press('Close',network);
 press('Today',ids['st-nav']);
 press('Personal practice');assert.ok(root.textContent.includes('Your personal coach'));
 press('5');assert.ok(root.textContent.includes('Start 5 activities'));
 press('Guided conversation');assert.ok(root.textContent.includes('Your goal: Introduce yourself.'));
 press('Ich heiße Alex.');press('Check answer');await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Correct!'));
 press('✦ Explain my answer');const tutor=all(document.body).find(e=>e.className.includes('contextual-tutor')&&e.open);assert.ok(tutor);assert.ok(root.textContent.includes('Correct!'));press('Close',tutor);assert.ok(root.textContent.includes('Correct!'));press('Continue');
 press('Ich komme aus Spanien.');press('Check answer');await new Promise(r=>setTimeout(r,5));press('Finish session');press('Done');
 assert.ok(root.textContent.includes('Meet someone new'));
 press('Sentence builder');
 const bank=()=>all(root).find(n=>n.className==='order-bank');
 const tokens=context.StudioCoach.builders[0].chunks;
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i],b=bank().children.find(n=>n.textContent===t&&!n.disabled);
  assert.ok(b,'missing token '+t);b.click();
  if(i===0){press('Undo');const returned=bank().children.find(n=>n.textContent===t&&!n.disabled);returned.click()}
 }
 press('Check answer');await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Correct!'));
 await context.flushStudioProfile();assert.equal(initialState.events.length,5);assert.ok(writes>0);
 press('Exit');press('Read & write');press('Open learning passage');press('Read & listen');assert.ok(root.textContent.includes('Eine neue Kollegin'));
 press('wohne');assert.ok(root.textContent.includes('live'));press('Explore word or phrase');const lookup=all(document.body).filter(e=>e.className.includes('lookup-dialog')&&e.open).at(-1);assert.ok(lookup);assert.ok(lookup.textContent.includes('live'));press('Close',lookup);
 press('Read and answer');press('In Hannover');press('Check answer');await new Promise(r=>setTimeout(r,5));press('Continue');press('Mit Anna');press('Check answer');await new Promise(r=>setTimeout(r,5));press('Finish session');press('Done');
 press('Write');
 const draft=all(root).find(n=>n.tagName==='textarea');draft.value='Es gibht uwei zimmer.';draft.oninput();
 for(const c of all(root).filter(n=>n.tagName==='input'&&n.type==='checkbox')){c.checked=true;c.onchange()}
 press('Mark writing as practiced');await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Writing practice completed'));
 press('Correct with local AI');await new Promise(r=>setTimeout(r,5));assert.ok(root.textContent.includes('Download model & ask'));assert.ok(root.textContent.includes('Es gibt zwei Zimmer.'));press('Download model & ask');await new Promise(r=>setTimeout(r,25));assert.ok(root.textContent.includes('Korrektur: Es gibt zwei Zimmer.'));assert.equal(context.lastWorkerInit.allowDownload,true);assert.equal(context.lastWorkerRequest.messages.at(-1).content,'Learner text to correct:\nEs gibht uwei zimmer.');assert.equal(all(root).find(n=>n.tagName==='textarea').value,'Es gibht uwei zimmer.');
 press('Today',ids['st-nav']);press('Daily flashcards');assert.ok(root.textContent.includes('Daily review'));assert.ok(root.textContent.includes('Start balanced review'));assert.ok(root.textContent.includes('Next 7 days'));assert.ok(root.textContent.includes('Hard & retry cards'));
 await context.flushStudioProfile();assert.equal(initialState.events.length,8);assert.equal(initialState.aiUses,1);
 press('Course',ids['st-nav']);press('A1');press('Connections');
 const courseNetwork=all(document.body).filter(e=>e.className.includes('network-dialog')&&e.open).at(-1);assert.ok(courseNetwork);assert.ok(courseNetwork.textContent.includes('Connected resources'));press('Close',courseNetwork);
 press('Meet someone new');const phraseTab=press('Phrases');assert.equal(phraseTab.attrs['aria-selected'],'true');assert.equal(JSON.parse(storage['deutsch-studio-route:test']).unitTab,'phrases');press('Overview');press('Start guided lesson');const guided=all(document.body).filter(e=>e.className.includes('guided-lesson')&&e.open).at(-1);assert.ok(guided);press('Next step',guided);assert.ok(guided.textContent.includes('Recall without looking'));press('Next step',guided);assert.ok(guided.textContent.includes('Use it in context'));press('Close',guided);press('All units');press('C2');press('Editorial argument and framing');assert.ok(root.textContent.includes('Vocabulary & collocations'));assert.ok(root.textContent.includes('Grammar in context'));const persisted=JSON.parse(storage['deutsch-studio-route:test']);assert.equal(persisted.page,'Reader');assert.ok(persisted.readerUnit);
 const secondDraft=all(root).find(n=>n.tagName==='textarea');secondDraft.value='Meine zweite Übung.';secondDraft.oninput();await context.flushStudioProfile();
 vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),context,{filename:'app-reloaded.js'});await new Promise(r=>setTimeout(r,25));
 assert.ok(root.textContent.includes('Editorial argument and framing'));assert.equal(all(root).find(n=>n.tagName==='textarea').value,'Meine zweite Übung.');
 // Cached model after an app reload: the context starts it automatically.
 const spec=context.StudioTutor.MODELS.small,base='https://huggingface.co/'+spec.id+'/resolve/'+spec.revision+'/';
 const modelKeys=context.StudioTutor.modelFiles('small').map(x=>({url:base+x}));
 const runtimeKeys=['transformers-3.8.1.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm'].map(x=>({url:'https://example.test/ai-runtime/'+x}));
 const modelCache='deutsch-studio-ai-model-v1:/German-lab/',runtimeCache='deutsch-studio:/German-lab/:ai-wasm-v1';
 context.caches={keys:async()=>[modelCache,runtimeCache],open:async name=>({keys:async()=>name===modelCache?modelKeys:runtimeKeys})};
 vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),context,{filename:'app-reloaded-cached.js'});await new Promise(r=>setTimeout(r,25));
 press('Correct with local AI');await new Promise(r=>setTimeout(r,30));assert.ok(root.textContent.includes('Model files saved on this device'));assert.ok(root.textContent.includes('Korrektur: Es gibt zwei Zimmer.'));assert.equal(context.lastWorkerInit.allowDownload,false);assert.ok(root.textContent.includes('Local AI response')); const nonsenseDraft=all(root).find(n=>n.tagName==='textarea');nonsenseDraft.value='Es is trup';nonsenseDraft.oninput();press('Correct with local AI');await new Promise(r=>setTimeout(r,30));assert.ok(root.textContent.includes('Es ist trup'));assert.ok(root.textContent.includes('Words needing review: “trup”'));assert.ok(context.lastWorkerRequest.messages[0].content.includes('Words needing review: “trup”'));assert.ok(!find('button','Apply suggested correction'));
 // Replay an unfinished quiz from its stable IDs after refresh.
 press('Read & listen');press('Read and answer');const module=context.StudioExtension.modules.find(m=>m.id===persisted.readerUnit);const q=module.questions.find(q=>q.mode==='read');press(q.answer);press('Check answer');await new Promise(r=>setTimeout(r,10));await context.flushStudioProfile();
 vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),context,{filename:'app-reloaded-quiz.js'});await new Promise(r=>setTimeout(r,25));
 assert.ok(root.textContent.includes('2 / 2'));assert.ok(root.textContent.includes(module.questions.filter(q=>q.mode==='read')[1].prompt));
 press('More',ids['st-nav']);press('Knowledge map');assert.ok(root.textContent.includes('10 skill strands at each level'));assert.ok(root.textContent.includes('Control focus, ellipsis and advanced subordination'));press('Control focus, ellipsis and advanced subordination');const atlas=all(document.body).find(e=>e.className.includes('atlas-dialog')&&e.open);assert.ok(atlas);assert.ok(atlas.textContent.includes('Builds on'));assert.ok(atlas.textContent.includes('Reference rules'));press('Close',atlas);
 press('A1');press('Write a short personal message');const a1=all(document.body).filter(e=>e.className.includes('atlas-dialog')&&e.open).at(-1);assert.ok(a1);press('Practice competency',a1);assert.ok(root.textContent.includes('Writing'));assert.ok(root.textContent.includes('Check answer'));



 press('Teaching studio',ids['st-nav']);assert.ok(root.textContent.includes('Learn grammar step by step'));
 press('Noun gender');assert.ok(root.textContent.includes('Start with an example'));press('Check');
 const answer=all(root).find(n=>n.tagName==='input'&&n.type==='text');assert.ok(answer);answer.value='Das';answer.oninput();
 press('Check answer');await new Promise(r=>setTimeout(r,10));assert.ok(root.textContent.includes('Correct'));
 press('Next check');assert.ok(root.textContent.includes('Rebuild the example'));press('← Teaching library');
 press('Interactive references');press('Definite articles');assert.ok(root.textContent.includes('Start with an example'));
 press('Understand');assert.ok(root.textContent.includes('How the pattern works'));
 press('Check');assert.ok(root.textContent.includes('Check your understanding'));
 press('den');press('Check answer');await new Promise(r=>setTimeout(r,10));assert.ok(root.textContent.includes('Correct'));
 press('Next check');assert.ok(root.textContent.includes('Ich helfe'));
 const teachRoute=JSON.parse(storage['deutsch-studio-route:test']);assert.equal(teachRoute.teachId,'def');assert.equal(teachRoute.teachStep,2);
 press('Reveal answer');await new Promise(r=>setTimeout(r,10));press('Continue to transfer');
 assert.ok(root.textContent.includes('Use it in your own words'));
 press('Reflect');assert.ok(root.textContent.includes('checks currently correct'));
 press('Browse lessons');assert.ok(root.textContent.includes('Learn grammar step by step'));
 press('Words',ids['st-nav']);
 const wordButton=all(root).find(n=>n.className==='word-open');assert.ok(wordButton);wordButton.click();
 const wordDialog=all(document.body).filter(e=>e.className.includes('word-dialog')&&e.open).at(-1);assert.ok(wordDialog);
 press('Learn step by step',wordDialog);
 const wordLesson=all(document.body).filter(e=>e.className.includes('teach-dialog')&&e.open).at(-1);assert.ok(wordLesson);
 press('Forms',wordLesson);assert.ok(wordLesson.textContent.includes('Study the forms')||wordLesson.textContent.includes('No inflection table'));
 press('Recall',wordLesson);assert.ok(wordLesson.textContent.includes('Recall without looking'));press('Close',wordLesson);
 press('Course',ids['st-nav']);press('A1');press('Meet someone new');press('Read & write');press('Open learning passage');
 press('Overview');press('Start reading workshop');
 const readingLesson=all(document.body).filter(e=>e.className.includes('teach-dialog')&&e.open).at(-1);assert.ok(readingLesson);
 press('Read',readingLesson);assert.ok(readingLesson.textContent.includes('Read for the main idea'));press('Write',readingLesson);
 assert.ok(readingLesson.textContent.includes('Transfer to writing'));press('Close',readingLesson);
 press('Today',ids['st-nav']);press('Open assessment');press('Start assessment');
 for(let i=0;i<12;i++){
  const choice=all(root).find(e=>e.className==='assessment-option');assert.ok(choice,'assessment option '+i);
  choice.click();press(i===11?'Finish assessment':'Next question');await new Promise(r=>setTimeout(r,5));
  if(i===2){
   await context.flushStudioProfile();
   vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),context,{filename:'app-reloaded-assessment.js'});
   await new Promise(r=>setTimeout(r,35));assert.ok(root.textContent.includes('Question 4 of 12'));
  }
 }
 assert.ok(root.textContent.includes('Practice results'));assert.ok(root.textContent.includes('Review answers and linked grammar'));
 await context.flushStudioProfile();assert.equal(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.filter(e=>e.mode==='diagnostic').length,12);
 press('Start targeted practice');assert.ok(root.textContent.includes('Personal follow-up practice'));
  press('Course',ids['st-nav']);press('All units');press('Not started');
 assert.ok(root.textContent.includes('Your course pathway'));
 press('All units');press('A1');press('Meet someone new');
 assert.ok(root.textContent.includes('Your next steps'));press('Open writing task');
 const transfer=all(document.body).filter(e=>e.className.includes('transfer-dialog')&&e.open).at(-1);assert.ok(transfer);
 const transferText=all(transfer).find(n=>n.tagName==='textarea');transferText.value='Hallo, ich heiße Alex.';transferText.oninput();
 press('Use a name and a place.',transfer);press('Ask a polite question.',transfer);
 press('Show example',transfer);assert.ok(transfer.textContent.includes('Woher kommen Sie?'));
 press('Mark as practiced',transfer);await new Promise(r=>setTimeout(r,15));assert.ok(transfer.textContent.includes('Practice recorded'));
 press('Close',transfer);await context.flushStudioProfile();
 assert.ok(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.some(e=>e.id==='course-transfer:A1-introductions'&&e.mode==='self-practice'));
 const picker=all(root).find(n=>n.tagName==='select'&&n.attrs['aria-label']==='Learn workspace section');assert.ok(picker);
 assert.equal(picker.children.length,6);picker.value='Grammatik';picker.onchange();assert.ok(root.textContent.includes('See how German fits together'));
 const grammarPicker=all(root).find(n=>n.tagName==='select'&&n.attrs['aria-label']==='Learn workspace section');grammarPicker.value='Course';grammarPicker.onchange();
 press('Meet someone new');assert.ok(root.textContent.includes('Explore this unit'));assert.ok(root.textContent.includes('Grammar patterns'));
 press('Grammar',ids['st-nav']);press('Open mastery workspace');
 const mastery=all(document.body).filter(e=>e.className.includes('mastery-dialog')&&e.open).at(-1);assert.ok(mastery);
 assert.ok(mastery.textContent.includes('25 topics'));press('Start 12-topic session',mastery);
 const answerField=all(root).find(n=>n.tagName==='textarea');assert.ok(answerField);answerField.value='Das';answerField.oninput();
 press('Check answer');await new Promise(r=>setTimeout(r,10));assert.ok(root.textContent.includes('Correct!'));
 await context.flushStudioProfile();assert.ok(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.some(e=>e.id.startsWith('mastery:')));
 press('Today',ids['st-nav']);
 press('Plan today’s session');
 const daily=all(document.body).filter(e=>e.className.includes('daily-coach-dialog')&&e.open).at(-1);assert.ok(daily);
 press('Short',daily);assert.ok(daily.textContent.includes('Grammar focus'));
 press('Show answer',daily);assert.ok(daily.textContent.includes('Review this answer'));
 press('Next',daily);press('Close',daily);
 press('Curriculum map');
 const map=all(document.body).filter(e=>e.className.includes('curriculum-dialog')&&e.open).at(-1);assert.ok(map);
 const topic=all(map).find(e=>e.attrs['aria-label']==='Select grammar topic');assert.ok(topic);topic.value='a1-acc';topic.onchange();
 assert.ok(map.textContent.includes('Next connections'));assert.ok(map.textContent.includes('Practice in a situation'));
 press('Close',map);
 press('Smart review');
 const recall=all(document.body).filter(e=>e.className.includes('curriculum-dialog')&&e.open).at(-1);assert.ok(recall);
 assert.ok(recall.textContent.includes('Personal review planner'));press('10 cards',recall);press('Start planned review',recall);
 const deck=all(document.body).filter(e=>e.className.includes('review-dialog')&&e.open).at(-1);assert.ok(deck);assert.ok(deck.textContent.includes('Smart recall'));
 press('Close',deck);
 press('Practice',ids['st-nav']);press('Open sentence studio');
 const production=all(document.body).filter(e=>e.className.includes('production-dialog')&&e.open).at(-1);assert.ok(production);
 assert.ok(production.textContent.includes('Tasks attempted'));press('Start guided session',production);
 const sentence=all(root).find(n=>n.tagName==='textarea');assert.ok(sentence);sentence.value='Ich falsch.';sentence.oninput();
 press('Check answer');await new Promise(r=>setTimeout(r,15));assert.ok(root.textContent.includes('Word comparison'));
 await context.flushStudioProfile();assert.ok(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.some(e=>e.id.startsWith('production:')&&!e.ok));
 press('Continue');assert.ok(root.textContent.includes('Sentence production'));
 press('Today',ids['st-nav']);press('Open learning roadmap');
 const roadmap=all(document.body).filter(e=>e.className.includes('intelligence-dialog')&&e.open).at(-1);assert.ok(roadmap);
 assert.ok(roadmap.textContent.includes('Skill evidence'));assert.ok(roadmap.textContent.includes('Scheduled reviews'));
 press('Close',roadmap);press('Practice',ids['st-nav']);
 press('Speaking studio');
 const speaking=all(document.body).filter(e=>e.className.includes('intelligence-dialog')&&e.open).at(-1);assert.ok(speaking);
 press('Show / hide example',speaking);press('Mark speaking practiced',speaking);
 await new Promise(r=>setTimeout(r,10));await context.flushStudioProfile();
 assert.ok(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.some(e=>e.id.startsWith('speak:')&&e.mode==='self-practice'));
 press('Close',speaking);press('Timed mock studio');
 const mock=all(document.body).filter(e=>e.className.includes('intelligence-dialog')&&e.open).at(-1);assert.ok(mock);
 press('20 minutes',mock);await new Promise(r=>setTimeout(r,10));assert.ok(mock.textContent.includes('Time remaining'));
 const option=all(mock).find(e=>e.className==='mock-option');assert.ok(option);option.click();press('Next question',mock);
 await new Promise(r=>setTimeout(r,10));assert.ok(mock.textContent.includes('Question 2 / 12'));
 press('Close and keep timer',mock);
 press('Timed writing');
 const writing=all(document.body).filter(e=>e.className.includes('intelligence-dialog')&&e.open).at(-1);assert.ok(writing);
 press('10 min',writing);await new Promise(r=>setTimeout(r,10));
 const sprintDraft=all(writing).find(e=>e.tagName==='textarea');assert.ok(sprintDraft);sprintDraft.value='Hallo, kommst du morgen?';sprintDraft.oninput();
 press('Finish writing',writing);await new Promise(r=>setTimeout(r,10));assert.ok(writing.textContent.includes('Self-assessment')||writing.textContent.includes('self-assessment'));
 press('Record writing practiced',writing);await new Promise(r=>setTimeout(r,10));await context.flushStudioProfile();
 assert.ok(JSON.parse(storage['deutsch-studio-profile-v1:test']).envelope.mock.events.some(e=>e.id.startsWith('sprint:')&&e.mode==='self-practice'));
 press('Close',writing);

 press('Course',ids['st-nav']);press('Browse A1–C2 topics');
 const journey=all(document.body).filter(e=>e.className.includes('journey-dialog')&&e.open).at(-1);assert.ok(journey);
 press('From sounds to spelling',journey);
 const lesson=all(document.body).filter(e=>e.className.includes('journey-dialog')&&e.open).at(-1);assert.ok(lesson);
 press('Practice three checks',lesson);press('ß',root);press('Check answer',root);await new Promise(r=>setTimeout(r,10));
 assert.ok(root.textContent.includes('Correct!'));
 console.log('PASS: grammar mastery, native workspace switching, connected study and practice navigation');
 }catch(e){console.error(e);process.exitCode=1}
},100);
