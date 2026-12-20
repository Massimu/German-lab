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
 addEventListener(){} remove(){} focus(){} showModal(){this.open=true} close(){this.open=false}
 click(){if(!this.disabled&&!this.hidden)return this.onclick?.({stopPropagation(){}})}
}
const ids={};for(const id of ['studio','st-body','st-nav','sync-btn','profile-dialog','profile-content','profile-btn','ai-indicator'])ids[id]=new Element('div');
const document={getElementById:id=>ids[id]||null,createElement:t=>new Element(t),createTextNode:t=>{const n=new Element('#text');n.textContent=t;return n},body:new Element('body'),querySelectorAll:()=>[],addEventListener(){}};
const storage={};Object.defineProperties(storage,{getItem:{value:k=>storage[k]||null},setItem:{value:(k,v)=>storage[k]=v},removeItem:{value:k=>delete storage[k]}});
const initialState={version:1,level:'A1',cards:{},events:[],saved:{},mistakes:{}};
storage['deutsch-studio-profile-v1:test']=JSON.stringify({id:'test',name:'Test learner',envelope:{}});
let writes=0;
const context={document,localStorage:storage,crypto:webcrypto,TextEncoder,TextDecoder,URL,console,Date,JSON,Math,Array,Map,Set,Promise,Uint8Array,Number,String,Object,RegExp,Error,encodeURIComponent,decodeURIComponent,setTimeout,clearTimeout,setInterval,clearInterval,alert:msg=>{throw Error(msg)},confirm:()=>true,navigator:{onLine:true,serviceWorker:{controller:{}},storage:{persist:async()=>true}},location:{href:'https://example.test/German-lab/'},StudioAssets:{asset:p=>p},Worker:class{postMessage(d){if(d.kind==='init')setTimeout(()=>this.onmessage({data:{kind:'ready'}}),1);if(d.kind==='ask'){context.lastWorkerRequest=d;setTimeout(()=>this.onmessage({data:{kind:'answer',jobId:d.jobId,text:'Korrektur: Es gibt zwei Zimmer.'}}),1)}}terminate(){}},scrollTo(){},addEventListener(){},StudioDevice:{recall:async()=>({id:'test',password:'abc123'})},AtlasBackup:{decrypt:async()=>initialState,encrypt:async()=>{writes++;return {}}},StudioSync:{create:()=>({start(){},schedule(){},close(){},configured:true})}};
context.globalThis=context;context.window=context;context.STUDIO_DATA=JSON.parse(fs.readFileSync(path.join(__dirname,'data/studio.json'),'utf8'));vm.createContext(context);
for(const f of ['ui-en.js','review.js','lexicon.js','grammar.js','extra-grammar.js','advanced-grammar.js','knowledge.js','learning.js','dictionary.js','course.js','coach.js','reader.js','extension.js','workbook.js','app.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),context,{filename:f});
const all=(n)=>[n,...n.children.flatMap(all)],root=ids['st-body'],find=(tag,txt,n=root)=>all(n).find(e=>e.tagName===tag&&e.textContent.includes(txt)&&!e.hidden);
const press=(s,n)=>{const b=find('button',s,n);assert.ok(b,'missing button '+s);b.click();return b};
setTimeout(async()=>{
 try{
 assert.ok(root.textContent.includes('Welcome, Test learner'));
 press('Start personal practice');assert.ok(root.textContent.includes('Your personal coach'));
 press('5');assert.ok(root.textContent.includes('Start 5 activities'));
 press('Guided conversation');assert.ok(root.textContent.includes('Your goal: Introduce yourself.'));
 press('Ich heiße Alex.');press('Check answer');assert.ok(root.textContent.includes('Correct!'));
 press('✦ Ask tutor');const tutor=all(document.body).find(e=>e.className.includes('contextual-tutor')&&e.open);assert.ok(tutor);assert.ok(root.textContent.includes('Correct!'));press('Close',tutor);assert.ok(root.textContent.includes('Correct!'));press('Continue');
 press('Ich komme aus Spanien.');press('Check answer');press('Finish session');press('Done');
 assert.ok(root.textContent.includes('Meet someone new'));
 press('Sentence builder');
 const bank=()=>all(root).find(n=>n.className==='order-bank');
 const tokens=context.StudioCoach.builders[0].chunks;
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i],b=bank().children.find(n=>n.textContent===t&&!n.disabled);
  assert.ok(b,'missing token '+t);b.click();
  if(i===0){press('Undo');const returned=bank().children.find(n=>n.textContent===t&&!n.disabled);returned.click()}
 }
 press('Check answer');assert.ok(root.textContent.includes('Correct!'));
 await context.flushStudioProfile();assert.equal(initialState.events.length,3);assert.ok(writes>0);
 press('Exit');press('Open learning passage');assert.ok(root.textContent.includes('Eine neue Kollegin'));
 press('wohne');assert.ok(root.textContent.includes('live'));
 press('Read and answer');press('In Hannover');press('Check answer');press('Continue');press('Mit Anna');press('Check answer');press('Finish session');press('Done');
 const draft=all(root).find(n=>n.tagName==='textarea');draft.value='Ich heiße Alex. Ich wohne in Hannover.';draft.oninput();
 for(const c of all(root).filter(n=>n.tagName==='input'&&n.type==='checkbox')){c.checked=true;c.onchange()}
 press('Mark writing as practiced');assert.ok(root.textContent.includes('Writing practice completed'));
 press('Correct with local AI');assert.ok(root.textContent.includes('Download / start & ask'));press('Download / start & ask');await new Promise(r=>setTimeout(r,25));assert.ok(root.textContent.includes('Korrektur: Es gibt zwei Zimmer.'));assert.equal(context.lastWorkerRequest.messages.at(-1).content,'Ich heiße Alex. Ich wohne in Hannover.');assert.equal(all(root).find(n=>n.tagName==='textarea').value,'Ich heiße Alex. Ich wohne in Hannover.');
 press('Today',ids['st-nav']);press('Daily flashcards');assert.ok(root.textContent.includes('Daily review'));assert.ok(root.textContent.includes('Start balanced review'));
 await context.flushStudioProfile();assert.equal(initialState.events.length,6);assert.equal(initialState.aiUses,1);
 press('Course',ids['st-nav']);press('C2');press('Editorial argument and framing');assert.ok(root.textContent.includes('Vocabulary & collocations'));assert.ok(root.textContent.includes('Grammar in context'));

 console.log('PASS: coach, dialogue, contextual AI, sentence builder, passage, glossary, writing, review navigation');
 }catch(e){console.error(e);process.exitCode=1}
},100);
