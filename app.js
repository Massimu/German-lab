
(()=>{
'use strict';
const DATA=window.STUDIO_DATA;
const $=id=>document.getElementById(id);
const dialog=$('studio'),body=$('st-body'),nav=$('st-nav');
const blank=()=>({version:1,level:'A1',cards:{},events:[],saved:{},mistakes:{}});
let state=blank(),sessionProfile=null,profileWrites=Promise.resolve(),profileError=false,cloud=null;
const PROFILE_PREFIX='deutsch-studio-profile-v1:';
function profiles(){return Object.keys(localStorage).filter(k=>k.startsWith(PROFILE_PREFIX)).map(k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}}).filter(x=>x&&x.id&&x.name&&x.envelope)}
// Coalesce rapid changes while encryption is running. Flush waits for the entire queue.
let pendingProfile=null,writingProfile=false;
function queueProfile(){
 const session=sessionProfile;if(!session)return Promise.resolve();
 pendingProfile={session,snapshot:JSON.parse(JSON.stringify(state))};
 if(!writingProfile){
  writingProfile=true;
  profileWrites=(async()=>{
   try{
    while(pendingProfile){
     const {session,snapshot}=pendingProfile;pendingProfile=null;
     try{
      const envelope=await session.cipher.encrypt(snapshot);
      localStorage.setItem(PROFILE_PREFIX+session.id,JSON.stringify({id:session.id,name:session.name,envelope}));
      profileError=false;
     }catch(_){profileError=true;alert('Profile could not be saved. Export a backup from Progress.');}
    }
   }finally{writingProfile=false}
  })();
 }
 return profileWrites;
}
function valid(x){
 const map=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 return !!x&&x.version===1&&DATA.levels.includes(x.level)&&map(x.cards)&&map(x.saved)&&map(x.mistakes)&&Array.isArray(x.events)&&x.events.length<=20000&&
 Object.values(x.cards).every(c=>map(c)&&Number.isFinite(c.due)&&Number.isFinite(c.days)&&c.days>=0)&&
 x.events.every(e=>map(e)&&typeof e.skill==='string'&&typeof e.id==='string'&&typeof e.ok==='boolean'&&Number.isFinite(e.at))&&
 (x.customWords===undefined||(map(x.customWords)&&Object.keys(x.customWords).length<=1000&&Object.entries(x.customWords).every(([id,w])=>id===w?.id&&StudioDictionary.validWord(w))))&&
 Object.values(x.mistakes).every(m=>map(m)&&typeof m.skill==='string'&&typeof m.id==='string'&&typeof m.expected==='string'&&Number.isFinite(m.at));
}
function save(){if(!sessionProfile)return Promise.resolve(false);const c=cloud,indicator=$('profile-btn');if(indicator)indicator.title='Saving encrypted progress …';return queueProfile().then(()=>{if(indicator)indicator.title=profileError?'Progress save failed — export a backup':'Progress saved on this device';if(c===cloud&&!profileError)c?.schedule();return !profileError});}
const el=(tag,txt='',cls='')=>{let n=document.createElement(tag);if(txt!=='')n.textContent=StudioEnglish.translate(txt);if(cls)n.className=cls;return n};
const add=(p,...cs)=>{cs.filter(Boolean).forEach(c=>p.append(c));return p};
const btn=(txt,fn,cls='')=>{let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};
const row=(...cs)=>add(el('div','','st-row'),...cs);
const card=(...cs)=>add(el('div','','card'),...cs);
const note=t=>el('p',t,'st-note');
const norm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/ß/g,'ss').replace(/[.!?]+$/g,'').replace(/\s+/g,' ');
const starters=DATA.starter.map(([id,de,en,type,article,rank,example])=>({id:'starter:'+id,de,en,type,article,example,level:'A1'}));
const starterSpellings=new Set(starters.map(w=>w.de.toLowerCase()));
const words=[...starters,...DATA.levels.flatMap(l=>DATA.vocab[l].map(([id,de,en,type,article,rank])=>({id,de,en,type,article,level:l}))).filter(w=>w.level!=='A1'||!starterSpellings.has(w.de.toLowerCase()))];
const wordName=w=>(w.article?w.article+' ':'')+w.de;
// The full lexical graph is only needed when a learner opens a graph view.
let atlasGraphCache=null;
const atlasGraph=new Proxy({}, {get:(_,key)=>{
 if(!atlasGraphCache)atlasGraphCache=StudioAtlas.build({chapters:GrammarStudio.chapters,tables:GrammarStudio.tables,units:StudioCourse.units,modules:StudioExtension.modules,readers:StudioReader.texts,themes:StudioLearning.themes,words,
  questionGroups:[StudioCoach.items,StudioWorkbook.units.flatMap(u=>u.questions),DATA.reading]});
 return atlasGraphCache[key];
}});

const studyLexicon=StudioExperience.lexicon(words,[...StudioExtension.modules,...StudioReader.texts,...StudioCourse.units.map(u=>({id:u.id,glossary:u.phrases}))],LexiconStudio);
function localLookup(text,context=[]){
 const personal=StudioExperience.lexicon(Object.values(state.customWords||{}),[],LexiconStudio).lookup(text,context);
 return [...new Map([...personal,...studyLexicon.lookup(text,context)].map(x=>[x.meaning+'|'+(x.word?.type||''),x])).values()].slice(0,8);
}
function reviewBadge(c){const status=StudioExperience.difficulty(c);return el('span',status.label,'memory-tag memory-'+status.tone)}
function dateLabel(ts){return new Date(ts).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}
function niceInterval(c){return !c?'Not scheduled yet':c.due<=Date.now()?'Due now':'Next review · '+dateLabel(c.due)}
// Build the morphology index lazily. Personal words may be added after launch.
let wordLinkIndex=null,wordLinkSignature='';
function linkedForms(token,sentence=''){
 const personal=Object.values(state.customWords||{}),signature=personal.map(w=>w.id).sort().join('|');
 if(!wordLinkIndex||signature!==wordLinkSignature){
  wordLinkIndex=StudioWordLinks.build([...words,...personal],LexiconStudio,StudioGrammarLab);
  wordLinkSignature=signature;
 }
 return wordLinkIndex.lookup(token,sentence);
}
function wordGrammarLinks(w,close){
 const ids=[...new Set([...(w.type==='vblex'&&StudioGrammarLab.byId.has('verb-'+w.de)?['verb-'+w.de]:[]),...StudioWordLinks.chartRefs(w)])].filter(id=>StudioGrammarLab.byId.has(id));
 return row(...ids.map(id=>btn(StudioGrammarLab.byId.get(id).title,()=>{close?.();openLabChart(id)},'lab-link')));
}
function sentenceText(text,cls='study-text',context=[]){
 const p=el('p','',cls+' study-text');p.lang='de';p.setAttribute('translate','no');
 const re=/[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*/gu;let pos=0;
 for(const m of text.matchAll(re)){
  if(m.index>pos)p.append(document.createTextNode(text.slice(pos,m.index)));
  const span=el('button',m[0],'lookup-token');span.type='button';span.textContent=m[0];span.setAttribute('aria-label','Inspect '+m[0]);span.onclick=e=>{e.stopPropagation();if(window.getSelection?.()?.toString().trim())return;translateSelection(m[0],context,text)};p.append(span);pos=m.index+m[0].length;
 }
 if(pos<text.length)p.append(document.createTextNode(text.slice(pos)));
 return p;
}
function studyMapSearch(){
 const d=el('dialog','','grammar-dialog search-dialog'),input=el('input'),results=el('div','','search-results'),status=note('Search across German words, English meanings, grammar and learning content.');
 input.type='search';input.placeholder='Try: dative, Haus, Konjunktiv';input.setAttribute('aria-label','Search the learning studio');
 function draw(){
  results.replaceChildren();const q=input.value.trim();if(q.length<2){status.textContent='Enter at least two characters.';return}
  const labItems=StudioGrammarLab.charts.filter(c=>[c.title,c.topic,c.level,c.rule,...c.rows.flat()].join(' ').toLowerCase().includes(q.toLowerCase())).slice(0,8).map(c=>({kind:'lab',title:c.title,level:c.level,ref:c.id}));
  const syllabusItems=StudioSyllabus.items.filter(x=>[x.title,x.domain,x.rule,x.example,x.level].join(' ').toLowerCase().includes(q.toLowerCase()))
   .sort((a,b)=>Number(b.level===state.level)-Number(a.level===state.level)).slice(0,6)
   .map(x=>({kind:'syllabus',title:x.title,level:x.level,ref:x.id}));
  const missionItems=StudioMissions.items.filter(m=>[m.title,m.level,m.read.text,...m.refs.map(id=>StudioSyllabus.find(id)?.title||'')].join(' ').toLowerCase().includes(q.toLowerCase())).map(m=>({kind:'mission',title:m.title,level:m.level,ref:m.id}));
  const items=[...missionItems,...syllabusItems,...labItems,...StudioExperience.searchGraph(atlasGraph,studyWords(),q,state.level)].slice(0,24);status.textContent=items.length+' top matches';
  for(const item of items){const b=btn('',()=>{d.close();if(item.kind==='mission')openMission(item.ref);else if(item.kind==='syllabus')openSyllabus(item.ref);else if(item.kind==='lab')openLabChart(item.ref);else if(item.kind==='word')wordDetail(studyWords().find(w=>w.id===item.ref));else{const n=atlasGraph.nodes.get(item.ref);if(n.type==='table')openFormTable(n.ref);else if(n.type==='theme'){const t=StudioLearning.themes.find(t=>'theme:'+t.id===n.id);if(t)themeDetail(t,StudioLearning.themeWords(t,words))}else openAtlasResource(n)}},'search-result');add(b,el('span',item.kind,'resource-kind'),add(el('div'),el('strong',item.title),item.meaning?note(item.meaning):null),el('span',item.level||'','level-chip'));results.append(b)}
  if(!items.length)results.append(btn('Search full dictionary',()=>{d.close();dictionaryDialog(q)},'primary'));
 }
 add(d,row(el('h2','Find anything'),btn('Close',()=>d.close())),input,status,results,btn('Browse full reference dictionary',()=>{d.close();dictionaryDialog(input.value)}));input.oninput=draw;d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();input.focus();
}
if($('studio-search'))$('studio-search').onclick=studyMapSearch;
function openFormTable(id){const t=GrammarStudio.tables.find(x=>x.id===id);if(!t)return;const d=el('dialog','','grammar-dialog');add(d,row(el('h2',t.title),btn('Close',()=>d.close())),note(t.desc),interactiveTable(t),atlasLinks(atlasGraph.linkedCompetencies('paradigm:'+id),'Connected learning competencies'));d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal()}
function interactiveTable(t){
 const panel=el('section','','visual-table'),table=el('table'),head=el('tr'),info=el('div','','table-inspector');
 t.cols.forEach(v=>head.append(el('th',v)));table.append(head);
 info.append(note('Tap any form to inspect it, practice recall or make a flashcard.'));
 t.rows.forEach((r,i)=>{const tr=el('tr');r.forEach((v,j)=>{if(!j){tr.append(el('th',v));return}const td=el('td'),q=t.id==='prep'||v==='—'?null:GrammarStudio.tableQuestion('table:'+t.id+':'+i+':'+(j-1));if(!q){td.append(el('span',v));tr.append(td);return}
 const b=btn(v,()=>{info.replaceChildren(el('strong',r[0]+' · '+t.cols[j]),el('p',v,'table-answer'),row(btn('Listen',()=>speakWord(v),'subtle-button'),btn('Test this form',()=>{document.querySelectorAll('dialog[open]').forEach(x=>x.close());quiz([q],{title:t.title})},'primary'),btn('Flashcard',()=>reviewDeck([cardFromQuestion(q)],t.title))))},'form-cell');td.append(b);tr.append(td)});table.append(tr)});
 return add(panel,add(el('div','','table-scroll'),table),info);
}
function grammarVisual(g){
 const spec=g&&StudioExperience.diagrams[Number(g.id.slice(5))];if(!spec)return null;
 const colors={'Finite verb':'verb','Auxiliary':'verb','Participle':'verb','Infinitive':'verb','Konjunktiv I':'verb','Prefix':'verb','Nominative':'nom','Subject':'nom','Accusative':'acc','Object':'acc','Dative':'dat','Genitive':'dat','Connector':'connector'};
 return add(el('section','','grammar-visual'),el('h3',spec.title),...spec.lines.map(line=>add(el('div','','syntax-line'),...line.map(([text,role])=>add(btn('',()=>translateSelection(text),'syntax-block syntax-'+(colors[role]||'other')),el('small',role),el('strong',text))))),note(spec.explain));
}
function sectionNav(items){
 const nav=el('nav','','study-section-nav');nav.setAttribute('aria-label','In this lesson');
 for(const [label,id] of items)nav.append(btn(label,()=>{const target=$(id);target?.scrollIntoView?.({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})},'subtle-button'));
 return nav;
}
function anchor(id,n){if(n)n.id=id;return n}
function visualGrammarLibrary(){
 const d=el('dialog','','grammar-dialog visual-library'),grid=el('div','','visual-library-grid');
 for(const [id,spec] of Object.entries(StudioExperience.diagrams)){const g=GrammarStudio.chapters.find(g=>g.id==='gram:'+id);if(!g)continue;
 const b=btn('',()=>{d.close();openAtlasResource(atlasGraph.nodes.get(g.id))},'visual-library-tile');add(b,el('span',g.level,'level-chip'),el('strong',spec.title),add(el('div','','syntax-preview'),...spec.lines[0].map((v,i)=>el('span',v[1],'syntax-preview-part syntax-preview-'+(i%4)))));grid.append(b)}
 add(d,row(el('h2','Visual grammar'),btn('Close',()=>d.close())),note('Sentence maps show important patterns. Tap a card to study the rule and practice it.'),grid);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function learningJourney(){
 const list=el('div','','journey-track');
 for(const l of DATA.levels){const rows=StudioAtlas.overview(l,state),done=rows.filter(r=>r.correct===r.total).length;
  const b=btn('',()=>{state.level=l;save();go('Course')},'journey-step'+levelClass(l)+(l===state.level?' selected':''));b.setAttribute('aria-pressed',String(l===state.level));add(b,el('span',l,'journey-marker'),el('strong',done+'/10'),el('small','skills'),progressBar(done*10,l+' demonstrated skills'));list.append(b)}
 return add(el('section','','journey-card card'),row(el('h2','Your learning journey'),btn('Knowledge map',()=>go('Wissen'),'subtle-button')),list,note('Skills demonstrated in the included assessments. Choose any level to continue.'))
}
function reviewCalendar(){
 const plan=StudioExperience.calendar(state.cards),track=el('div','','calendar-track'),max=Math.max(1,...plan.days.map(d=>d.due));
 for(const [i,d] of plan.days.entries()){const bar=el('span','','calendar-bar'),hard=el('span','','calendar-hard');bar.style.height=(d.due?Math.max(8,d.due/max*100):3)+'%';hard.style.height=(d.due?d.hard/d.due*100:0)+'%';bar.append(hard);add(track,add(el('div','','calendar-day'+(i===0?' today':'')),el('strong',String(d.due)),add(el('div','','calendar-slot'),bar),el('small',i===0?'Today':new Date(d.date).toLocaleDateString(undefined,{weekday:'short'}))))}
 return add(el('section','','card calendar-card'),row(el('h2','Next 7 days'),el('span',plan.hard+' hard / retry','memory-tag memory-hard')),track,note(plan.overdue+' overdue · '+plan.after+' beyond this week. Orange marks hard / retry cards.'))
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let page='Start',worker=null,aiState='idle',busy=false,aiStatus='',aiError='',task='Korrigieren',timer=null;
const levelClass=level=>DATA.levels.includes(level)?' level-'+level.toLowerCase():'';
const primaryPages=[['Start','Today','⌂'],['Course','Course','▤'],['Wörter','Words','Aa'],['Training','Practice','▷'],['More','More','⋯']];
const allPages=[['Grammatik','Grammar','Study rules and interactive tables'],['Wissen','Knowledge map','Explore connections between topics'],['Workbook','Workbook','Original structured exercises'],['Fehler','Mistakes','Retry unresolved answers'],['Fortschritt','Progress','Review skill performance and backups'],['KI Tutor','AI tutor','Local explanations, corrections and conversation'],['Quellen','Sources & privacy','Content origins, licenses and data handling']];
let missionId=null,missionStage=null;
let teachId=null,teachStep=0,teachCheck=0,teachFilter=null,teachLibraryMode='map';
let selectedUnit=null,readerUnit=null,unitTab='overview',readerTab='overview',readerTabUnit=null,activeQuiz=false,quizCheckpoint=null,reviewCheckpoint=null;
let workspace={drafts:{}},pendingWorkspace=null,workspaceWrites=Promise.resolve(),writingWorkspace=false,workspaceError=false;
function persistRoute(scroll=Math.round(window.scrollY||0)){
 if(sessionProfile)StudioSession.write(localStorage,sessionProfile.id,{page,level:state.level,selectedUnit,readerUnit,unitTab,readerTab,teachId,teachStep,teachCheck,missionId,missionStage,scroll,quiz:quizCheckpoint,review:reviewCheckpoint});
}
function queueWorkspace(){
 if(!sessionProfile)return;
 pendingWorkspace={session:sessionProfile,value:JSON.parse(JSON.stringify(workspace))};
 if(!writingWorkspace){
  writingWorkspace=true;
  workspaceWrites=(async()=>{try{while(pendingWorkspace){
   const {session,value}=pendingWorkspace;pendingWorkspace=null;
   try{const envelope=await session.cipher.encrypt(value);localStorage.setItem(StudioSession.workspaceKey(session.id),JSON.stringify(envelope));workspaceError=false}
   catch(_){workspaceError=true;}
  }}finally{writingWorkspace=false}})();
 }
 return workspaceWrites;
}
function loadDraft(id){return workspace.drafts[id]||{text:'',checks:[]}}
function saveDraft(id,text,checks=[]){
 if(!sessionProfile)return;
 workspace.drafts[id]={text:String(text).slice(0,5000),checks:checks.map(Boolean),at:Date.now()};
 const keys=Object.keys(workspace.drafts).sort((a,b)=>workspace.drafts[b].at-workspace.drafts[a].at);
 for(const key of keys.slice(24))delete workspace.drafts[key];queueWorkspace();
}
function updateDraftStatus(status){status.textContent=workspaceError?'Draft could not be saved on this device.':'Draft saved privately on this device; completion syncs to your private GitHub.'}
function clearSessionPosition(){quizCheckpoint=null;reviewCheckpoint=null}
let scrollTimer;addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>persistRoute(),100)},{passive:true});
addEventListener('pagehide',()=>{clearTimeout(scrollTimer);persistRoute();});

function event(skill,id,ok,expected='',mode='quiz'){
 state.events.push({eventId:crypto.randomUUID(),skill,id,ok,mode,at:Date.now()});if(state.events.length>20000)state.events=state.events.slice(-20000);
 let k=skill+'|'+id;if(mode!=='review'&&mode!=='self-practice'){if(!ok)state.mistakes[k]={skill,id,expected,at:Date.now()};else delete state.mistakes[k]}return save();
}
function go(p){hideSelection();document.querySelectorAll('dialog.grammar-dialog[open]').forEach(x=>x.close());activeQuiz=false;clearSessionPosition();page=p;if(p==='Course'){selectedUnit=null;unitTab='overview'}render();window.scrollTo(0,0);persistRoute(0)}
function levelSelect(){let s=el('select');s.setAttribute('aria-label','Language level');DATA.levels.forEach(l=>{let o=el('option',l);o.value=l;s.append(o)});s.value=state.level;s.onchange=()=>{state.level=s.value;selectedUnit=null;save();render()};return s}
// The workspace, section switcher and detail panels share one route model.
function workspaceNavigation(){
 if(page==='Start')return null;
 const unit=page==='Course'?StudioCourse.units.find(u=>u.id===selectedUnit):null;
 const reader=page==='Reader'?(StudioExtension.modules.find(m=>m.id===readerUnit)||StudioReader.texts.find(t=>t.id===readerUnit||t.unitId===readerUnit)):null;
 const model=StudioLayers.context(page,{unitTitle:unit?.title||'',readerTitle:reader?.title||''});
 const trail=el('nav','','workspace-breadcrumbs');trail.setAttribute('aria-label','Breadcrumb');
 model.crumbs.forEach((c,i)=>{
  if(i)trail.append(el('span','›','crumb-separator'));
  const part=c.route?btn(c.label,()=>go(c.route),'crumb-link'):el('span',c.label,'crumb-current');
  if(!c.route)part.setAttribute('aria-current','page');trail.append(part);
 });
 // A native selector keeps every section reachable at any text size and
 // avoids the shrinking flex buttons that previously overlapped on phones.
 const section=el('div','','workspace-switcher');
 if(model.tabs.length){
  const label=el('label',model.group+' workspace','workspace-switcher-label');
  const select=el('select','','workspace-switcher-select');select.setAttribute('aria-label',model.group+' workspace section');
  for(const [route,title] of model.tabs){const option=el('option',title);option.value=route;select.append(option)}
  select.value=model.active;select.onchange=()=>{if(model.tabs.some(([route])=>route===select.value)&&select.value!==model.active)go(select.value)};
  add(label,select);section.append(label);
 }
 return add(el('div','','workspace-navigation'),trail,model.tabs.length?section:null);
}
// Accessible tabs keep related actions inside the current learning item.
let layerSequence=0;
function layerTabs(items,initial,onChange=()=>{}){
 const id='layer-'+(++layerSequence),shell=el('section','','layer-workspace'),bar=el('div','','layer-tabbar');
 bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Study sections');
 const buttons=[],panels=[];
 function select(index,focus=false,notify=true){
  buttons.forEach((b,i)=>{const active=i===index;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;panels[i].hidden=!active});
  if(focus)buttons[index].focus?.();if(notify)onChange(items[index][0]);
 }
 items.forEach(([key,label,panel],i)=>{
  const b=btn(label,()=>select(i),'layer-tab');b.id=id+'-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',id+'-panel-'+i);
  b.onkeydown=e=>{let j;if(e.key==='ArrowRight')j=(i+1)%items.length;else if(e.key==='ArrowLeft')j=(i+items.length-1)%items.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=items.length-1;else return;e.preventDefault();select(j,true)};
  panel.id=id+'-panel-'+i;panel.className+=' layer-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',b.id);
  buttons.push(b);panels.push(panel);bar.append(b);
 });
 add(shell,bar,...panels);const index=items.findIndex(x=>x[0]===initial);select(index<0?0:index,false,false);return shell;
}
function render(){
 nav.replaceChildren();const active=page==='Reader'?'Course':['Coach','Review','Skill studio'].includes(page)?'Training':primaryPages.some(x=>x[0]===page)?page:'More';
 function navButton(p,label,icon,isDesktop=false){
  const selected=isDesktop?page===p:active===p;
  const b=btn('',()=>go(p),(selected?'selected ':'')+(isDesktop?'desktop-nav':''));
  const glyph=el('span',icon,'nav-icon');glyph.dataset.icon=({Start:'home',Course:'book',Wörter:'words',Training:'practice',More:'more',Review:'review',Grammatik:'grammar',Wissen:'map','KI Tutor':'spark',Fortschritt:'progress'})[p]||'more';glyph.setAttribute('aria-hidden','true');add(b,glyph,el('span',label));
  if(selected)b.setAttribute('aria-current','page');nav.append(b);
 }
 nav.append(el('span','WORKSPACE','nav-group-label'));
 primaryPages.forEach(([p,label,icon])=>navButton(p,label,icon));
 nav.append(el('div','','nav-divider'));nav.append(el('span','LIBRARY & PROGRESS','nav-group-label'));
 for(const [p,label,icon] of [['Review','Review','↻'],['Grammatik','Grammar','§'],['Wissen','Knowledge','◇'],['Teaching studio','Teaching studio','▤'],['KI Tutor','AI tutor','✦'],['Fortschritt','Progress','▥']])navButton(p,label,icon,true);
 body.dataset.view=page;body.replaceChildren();const contextNav=workspaceNavigation();if(contextNav)body.append(contextNav);updateAIIndicator();let views={'Start':home,'Skill studio':skillStudio,'Course':course,'More':morePage,'Wörter':vocab,'Grammatik':grammar,'Wissen':knowledge,'Teaching studio':teachingStudio,'Mission studio':missionStudio,'Assessment studio':assessmentStudio,'Training':practice,'Coach':coach,'Reader':readerView,'Review':reviewCenter,'Workbook':workbook,'KI Tutor':tutor,'Fehler':mistakes,'Fortschritt':progress,'Quellen':sources};views[page]();persistRoute();
}
function sectionHeading(title,subtitle){return add(el('div','','section-heading'),el('h1',title),subtitle?note(subtitle):null)}
function levelRail(){let rail=el('div','','level-rail');rail.setAttribute('aria-label','Choose study level');for(const l of DATA.levels){let b=btn(l,()=>{state.level=l;selectedUnit=null;save();render()},(l===state.level?'selected':'')+levelClass(l));b.setAttribute('aria-pressed',String(l===state.level));rail.append(b)}return rail}
function progressBar(value,label){let p=el('progress');p.max=100;p.value=value;p.setAttribute('aria-label',label);return p}
function actionTile(title,description,icon,fn,tone=''){
 return add(btn('',fn,'action-tile '+tone),el('span',icon,'action-icon'),add(el('span','','action-copy'),el('strong',title),el('small',description)),el('span','›','action-chevron'))
}
function refreshAppearanceButton(){return btn('Refresh app appearance',async()=>{if(window.StudioRefresh)await window.StudioRefresh();else alert('Open the app online to refresh its appearance.')},'refresh-button')}
function morePage(){add(body,sectionHeading('Your studio','Reference, personal review and app settings.'),row(btn('Skill studio',()=>go('Skill studio'),'primary'),btn('Install app',()=>{if(!$('install-app').hidden)$('install-app').click();else alert('The app is already installed.')})),add(el('div','','action-grid'),...allPages.map(([id,title,desc],i)=>actionTile(title,desc,['§','⌘','▤','↻','▥','✦','ⓘ'][i],()=>go(id),['tone-yellow','tone-purple','tone-blue','tone-orange','tone-mint','tone-purple','tone-rose'][i]))),card(el('h2','Account & backup'),homeSyncStatus(),row(btn('Manage GitHub sync',syncPanel,'primary'),btn('Profile',()=>{profileMenu();pd.showModal()}))),card(el('h2','App appearance'),note('Reload only the application files. Profiles, progress, saved AI models and private backups are preserved.'),refreshAppearanceButton()))}

function openUnit(u){activeQuiz=false;clearSessionPosition();page='Course';if(selectedUnit!==u.id)unitTab='overview';selectedUnit=u.id;render();window.scrollTo(0,0);persistRoute(0)}
function unitStats(u){return StudioCourse.progress(u,GrammarStudio.chapters,state)}
function unitTile(u,i){
 const s=unitStats(u),ms=missionStatus(u),b=btn('',()=>openUnit(u),'unit-tile'+levelClass(u.level));
 add(b,el('span',String(i+1).padStart(2,'0'),'unit-index'),add(el('div','','unit-copy'),el('strong',u.title),note(u.goal),progressBar(s.percent,u.title+' correct answers'),el('small',s.correct+' / '+s.total+' correct · '+ms.correct+'/'+ms.total+' mission tasks')),el('span','›','action-chevron'));return b
}
function missionStatus(u){
 return StudioCoach.stats(StudioCoach.forUnit(u.id),state)
}
function missionDialog(u){
 const situation=StudioCoach.situations.find(s=>s.unitId===u.id);
 quiz(situation.questions,{title:situation.title,onDone:()=>openUnit(u)})
}
function missionOrder(u){quiz(StudioCoach.builders.filter(q=>q.unitId===u.id),{title:'Build sentences · '+u.title,onDone:()=>openUnit(u)})}
const coachPoolCache=new Map();
function coachPools(u){
 const cacheKey=state.level+'|'+u.id;
 if(coachPoolCache.has(cacheKey))return coachPoolCache.get(cacheKey);
 const gqs=StudioCourse.grammarQuestions(u,GrammarStudio.chapters),theme=StudioLearning.themes.find(t=>t.id===u.theme);
 const topical=theme?StudioLearning.themeWords(theme,words).filter(w=>w.level===state.level):[];
 const vocab=[...new Map([...topical,...levelWords()].map(w=>[w.id,w])).values()].map(questionWord);
 const extra=[...StudioExtension.forLevel(state.level).flatMap(m=>m.questions),...StudioAtlas.forLevel(state.level).flatMap(m=>m.questions)];
 const courseQuestions=[...u.questions,...StudioReader.forUnit(u.id).questions,...extra],mission=StudioCoach.forUnit(u.id);
 const pools={Wort:[...vocab,...extra.filter(q=>q.skill==='Wort')],Wortformen:[...contextualCases(),...extra.filter(q=>q.skill==='Wortformen')],Grammatik:[...gqs,...extra.filter(q=>q.skill==='Grammatik')],Lesen:courseQuestions.filter(q=>q.skill==='Lesen'),Hören:courseQuestions.filter(q=>q.skill==='Hören'),Schreiben:courseQuestions.filter(q=>q.skill==='Schreiben'),Dialog:[...mission.filter(q=>q.skill==='Dialog'),...extra.filter(q=>q.skill==='Dialog')],Satzbau:mission.filter(q=>q.skill==='Satzbau')};
 // Keep only the most recent unit pools to bound memory on phones.
 if(coachPoolCache.size>=3)coachPoolCache.delete(coachPoolCache.keys().next().value);
 coachPoolCache.set(cacheKey,pools);return pools;
}
function skillLabel(id){return StudioPath.skills.find(s=>s.id===id)?.label||id}
function directedPlan(limit=5,u=StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state)){
 return StudyDirector.plan(coachPools(u),state,{limit});
}
function directedPreview(items){
 const list=el('div','','director-list');
 for(const [i,item] of items.entries()){
  const q=item.q;
  list.append(add(el('div','','director-step'),el('span',String(i+1).padStart(2,'0'),'director-index'),
   add(el('div'),el('strong',skillLabel(q.skill)),el('small',item.reason)),
   el('span',q.level||state.level,'level-chip')));
 }
 return list;
}
function directorCard(){
 const items=directedPlan(5),summary=StudyDirector.summary(items);
 return add(el('section','','director-panel'),
  add(el('div','','director-heading'),add(el('div'),el('span','PERSONAL STUDY PLAN','section-label'),
   el('h2','Your next five activities'),note('A balanced plan from your recorded answers and review schedule.')),
   el('span',summary.skills.length+' skills','quiet-pill')),
  directedPreview(items.slice(0,3)),
  row(btn('Start study plan',()=>quiz(items.map(x=>x.q),{title:'Personal study plan',onDone:()=>go('Start')}),'primary'),
   btn('Adjust session',()=>go('Coach'),'subtle-button')));
}
function groupQuestions(qs){
 const pools={};for(const q of qs){if(!q)continue;(pools[q.skill]||=[]).push(q)}return pools;
}
function unitDirector(u,qs){
 const items=StudyDirector.plan(groupQuestions(qs),state,{limit:5});
 if(!items.length)return null;
 return card(el('span','UNIT STUDY PLAN','section-label'),el('h2','Practice this unit intelligently'),
  note('Review mistakes and due cards first, with a mix of available skills.'),directedPreview(items.slice(0,3)),
  btn('Start targeted unit practice',()=>quiz(items.map(x=>x.q),{title:u.title,onDone:()=>openUnit(u)}),'primary'));
}
function coach(){
 const u=StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state),pools=coachPools(u);
 let duration=10,plan=[];
 const buttons=el('div','','coach-length'),summary=el('div','','coach-skills'),start=btn('Start session',()=>quiz(plan,{title:'Personal practice',onDone:()=>go('Coach')}),'primary coach-start');
 const choices=[5,10,15].map(n=>{const b=btn(String(n),()=>{duration=n;draw()},'coach-length-button');return [n,b]});
 buttons.append(...choices.map(x=>x[1]));
 function draw(){
  const directed=StudyDirector.plan(pools,state,{limit:duration});plan=directed.map(x=>x.q);summary.replaceChildren();
  choices.forEach(([n,b])=>{b.classList.toggle('selected',duration===n);b.setAttribute('aria-pressed',String(duration===n))});
  const groups=new Map();for(const q of plan)groups.set(q.skill,(groups.get(q.skill)||0)+1);
  for(const [skill,n] of groups)summary.append(add(el('div','','coach-skill'),el('span',skill),el('strong',String(n))));
  const preview=directedPreview(directed.slice(0,3));summary.append(preview);
  start.textContent='Start '+plan.length+' activities';start.disabled=!plan.length;
 }
 add(body,dailyCoachEntry(),sectionHeading('Your personal coach','Practice a balanced mix of skills at your chosen level.'),levelRail(),
 add(el('div','','coach-hero'),el('span','PERSONAL PRACTICE','coach-eyebrow'),el('h2',u.title),note('Based on your recent answers and the next course unit. No AI model is required.'),el('h3','How much would you like to practice?'),buttons,note('The number is your exercise count, not a time estimate.'),summary,start),
 el('h2','Focus on a skill'),add(el('div','','action-grid'),
 actionTile('Guided conversation','Choose natural responses in a two-turn scenario','↔',()=>missionDialog(u),'tone-mint'),
 actionTile('Sentence builder','Tap words into the correct order','Aa',()=>missionOrder(u),'tone-blue'),
 actionTile('Review mistakes','Work on unresolved answers','↻',()=>go('Fehler'),'tone-orange'),
 actionTile('Local AI conversation','Practice freely with your optional tutor','✦',()=>startRoleplay(u),'tone-purple')),
 card(el('h2','Learning goals'),note('An activity is counted when you check an answer. Your accuracy—not the number of taps—drives recommendations.'),btn('Continue your course',()=>openUnit(u))));
 draw();
}
function startRoleplay(u){
 contextualTutor(u.title,u.goal+'; '+u.phrases.map(p=>p[0]).join(' | '),'Gespräch','Spielen wir diese Situation. Bitte beginne mit einer kurzen Frage.',true);
}
// Build the cross-resource index only when a learner opens a network view.
let learningNetworkCache=null;
function learningNetwork(){
 if(!learningNetworkCache)learningNetworkCache=StudioNetwork.build({words,units:StudioCourse.units,chapters:GrammarStudio.chapters,
  modules:StudioExtension.modules,readers:StudioReader.texts,themes:StudioLearning.themes,lex:LexiconStudio,wordLinks:StudioWordLinks});
 return learningNetworkCache;
}
function openNetworkResource(n){
 if(!n)return;
 if(['unit','lesson'].includes(n.type)&&DATA.levels.includes(n.level)&&state.level!==n.level){state.level=n.level;save()}
 if(n.type==='unit'){const u=StudioCourse.units.find(x=>x.id===n.ref);if(u){state.level=u.level;save();openUnit(u)}}
 else if(n.type==='lesson'){const m=StudioExtension.modules.find(x=>x.id===n.ref);if(m)openExtension(m);else{readerUnit=n.ref;go('Reader')}}
 else if(n.type==='grammar'){
  const g=GrammarStudio.chapters.find(x=>x.id===n.ref);if(!g)return;
  const d=el('dialog','','grammar-dialog network-rule-dialog');
  add(d,row(el('h2',g.title),btn('Close',()=>d.close())),el('span',g.level,'level-chip'),note(g.rule),sentenceText(g.example,'st-output'),
   row(btn('Practice rule',()=>{d.close();quiz([resolveQuestion('Grammatik',g.id)],{title:g.title})},'primary'),
    btn('Explore connections',()=>{d.close();networkExplorer('resource',n.id)})));
  d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
 }
 else if(n.type==='theme'){const t=StudioLearning.themes.find(x=>x.id===n.ref);if(t)themeDetail(t,StudioLearning.themeWords(t,words))}
}
function networkExplorer(kind,id){
 const net=learningNetwork(),d=el('dialog','','grammar-dialog network-dialog'),content=el('div','','network-content'),trail=[];
 function visit(k,key,remember=true){
  if(remember)trail.push({kind:k,id:key});
  content.replaceChildren();let node,word,contexts=[],related=[],links=[],ws=[],topics=[],topicWords=[];
  if(k==='word'){
   word=words.find(w=>w.id===key)||Object.values(state.customWords||{}).find(w=>w.id===key)||vocabularyExtensionIndex.get(key);if(!word)return;
   const r=net.forWord(word,state.level);contexts=r.contexts;related=r.related;topics=r.topics;node={title:wordName(word),level:word.level,type:'word'};
  }else{
   node=net.resources.get(key);if(!node)return;
   const r=net.forResource(key,state.level);ws=r.words;links=r.links;topicWords=r.topicWords;
  }
  const header=add(el('div','','network-center'),el('span',node.type+' · '+(node.level||'Topic'),'section-label'),el('h2',node.title),
   word?note(word.en):null,row(trail.length>1?btn('← Back',()=>{trail.pop();const p=trail.at(-1);visit(p.kind,p.id,false)},'subtle-button'):null,
    btn('Open study item',()=>{d.close();word?wordDetail(word):openNetworkResource(node)},'primary')));
  const path=el('nav','','network-trail');path.setAttribute('aria-label','Connection trail');
  trail.forEach((item,i)=>{
   const title=item.kind==='word'?(words.find(w=>w.id===item.id)?.de||'Word'):(net.resources.get(item.id)?.title||'Resource');
   if(i)path.append(el('span','›','crumb-separator'));
   path.append(i===trail.length-1?el('strong',title):btn(title,()=>{trail.splice(i+1);visit(item.kind,item.id,false)},'network-trail-link'));
  });
  content.append(path,header);
  if(contexts.length){
   const section=add(el('section','','network-group'),el('h3','Examples in lessons'),note('Written forms found in course material.'));
   for(const c of contexts.slice(0,8)){
    const b=btn('',()=>visit('resource',c.node.id),'network-link-card');
    add(b,el('span',c.node.type+' · '+c.node.level,'section-label'),el('strong',c.node.title),el('small',c.text.length>150?c.text.slice(0,147)+'…':c.text,'network-excerpt'));section.append(b);
   }content.append(section);
  }
  if(links.length){
   const section=add(el('section','','network-group'),el('h3','Connected resources'));
   for(const l of links){const b=btn('',()=>visit('resource',l.node.id),'network-link-card');add(b,el('span',l.relation,'section-label'),el('strong',l.node.title));section.append(b)}
   content.append(section);
  }
  if(topics.length){
   const section=add(el('section','','network-group'),el('h3','Vocabulary topics'));
   for(const t of topics)section.append(btn(t.node.title,()=>visit('resource',t.node.id),'network-shortcut'));
   content.append(section);
  }
  if(topicWords.length){
   const section=add(el('section','','network-group'),el('h3','More from this topic'),note('Curated topic vocabulary, including words not used in the example.'));
   const chips=el('div','','network-chips');
   for(const w of topicWords.slice(0,30))chips.append(btn(wordName(w),()=>visit('word',w.id),'word-chip '+wordColor(w)));
   add(section,chips);content.append(section);
  }
  if(ws.length||related.length){
   const section=add(el('section','','network-group'),el('h3',word?'Words in the same example':'Vocabulary in this material'));
   const chips=el('div','','network-chips');
   const list=word?related.map(r=>r.word):ws;
   for(const w of list.slice(0,30))chips.append(btn(wordName(w),()=>visit('word',w.id),'word-chip '+wordColor(w)));
   add(section,chips);content.append(section);
  }
  if(!contexts.length&&!related.length&&!ws.length&&!links.length&&!topics.length&&!topicWords.length)content.append(note('No verified connections in the current lesson index.'));
 }
 add(d,row(el('strong','Learning connections'),btn('Close',()=>d.close())),content);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);visit(kind,id);d.showModal();
}
function networkStrip(title,description,items){
 return add(el('section','','network-strip'),add(el('div','','network-strip-head'),el('span','LEARNING NETWORK','section-label'),el('h2',title),note(description)),
  add(el('div','','network-strip-items'),...items));
}
// Course planning uses the same assessed answers and review dates as practice.
let courseFilter='all';
function pathway(u){return StudioPathway.build(u,GrammarStudio.chapters,StudioCoach.forUnit(u.id),state)}
const pathwayLabels={new:'Not started',active:'In progress',review:'Review due',practiced:'Practiced'};
function pathwayAction(u,plan){
 const r=plan.recommendation;
 if(r.id==='transfer')return transferPractice(u);
 if(r.id==='repair')return quiz(r.questions.slice(0,6),{title:u.title+' · Retry missed activities',onDone:()=>openUnit(u)});
 if(r.id==='review')return reviewDeck(r.questions.map(cardFromQuestion),u.title,{ordered:true,onDone:()=>openUnit(u)});
 return quiz(r.questions.slice(0,6),{title:u.title+' · '+r.label,onDone:()=>openUnit(u)});
}
function pathwayPanel(u){
 const plan=pathway(u),p=el('section','','path-planner');
 add(p,el('span','PERSONAL PATHWAY','section-label'),el('h2','Your next steps'),
  note(plan.counts.correct+' / '+plan.counts.total+' assessed activities correct · '+plan.counts.review+' to review'),
  btn(plan.recommendation.label,()=>pathwayAction(u,plan),'primary'));
 const stages=el('div','','path-stage-grid');
 for(const stage of plan.stages){
  const tile=add(el('div','','path-stage'),el('strong',stage.label),note(stage.correct+' / '+stage.total+' correct · '+stage.attempted+' attempted'),
   progressBar(100*stage.correct/Math.max(1,stage.total),stage.label));
  if(stage.total)tile.append(btn('Practice',()=>quiz(stage.questions.slice(0,6),{title:u.title+' · '+stage.label,onDone:()=>openUnit(u)}),'subtle-button'));
  stages.append(tile);
 }
 stages.append(add(el('div','','path-stage'),el('strong','Use it yourself'),note(plan.practiced?'Self-practice recorded':'Write your own response'),btn('Open writing task',()=>transferPractice(u),'subtle-button')));
 p.append(stages);return p;
}
function transferPractice(u){
 const plan=pathway(u),task=plan.transfer;if(!task)return;
 const id=plan.transferId,stored=loadDraft(id),d=el('dialog','','grammar-dialog transfer-dialog');
 const area=el('textarea');area.value=stored.text||'';area.maxLength=5000;area.rows=5;area.lang='de';area.placeholder='Write your own German response';area.setAttribute('aria-label','German response');
 const status=note('Your draft is encrypted on this device. Completion syncs with your profile.');
 const checks=[!!stored.checks?.[0],!!stored.checks?.[1]],toggles=[];
 const done=btn('Mark as practiced',async()=>{
  if(!area.value.trim()||!checks.every(Boolean))return;
  done.disabled=true;const ok=await event('Schreibjournal',id,true,'Self-reported course writing practice','self-practice');
  status.textContent=ok?'Practice recorded. This is self-assessed.':'Could not save completion. Check device storage.';
  if(!ok)update();
 },'primary');
 function update(){done.disabled=!area.value.trim()||!checks.every(Boolean)}
 function persist(){saveDraft(id,area.value,checks);workspaceWrites.then(()=>updateDraftStatus(status));update()}
 area.oninput=persist;
 task.slice(2).forEach((label,i)=>{
  const b=btn(label,()=>{checks[i]=!checks[i];b.setAttribute('aria-pressed',String(checks[i]));persist()},'transfer-check');
  b.setAttribute('aria-pressed',String(checks[i]));toggles.push(b);
 });
 const model=el('p',task[1],'st-output');model.hidden=true;
 const show=btn('Show example',()=>{model.hidden=!model.hidden;show.textContent=model.hidden?'Show example':'Hide example'},'subtle-button');
 add(d,row(el('span',u.level+' · WRITING TRANSFER','section-label'),btn('Close',()=>d.close())),el('h2',u.title),note(task[0]),area,
  el('h3','Check your response'),...toggles,row(show,btn('Get feedback',()=>contextualTutor(u.title,task[0]+'\nExample: '+task[1],'Korrigieren',area.value||'Explain the task before I write.'),'ai-action')),
  model,done,status);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();update();
}
// Explicit curriculum links are inexpensive to build and share stable IDs with
// the grammar and competency views. The full lexical graph remains available.
let connectionIndex=null;
function curriculumConnections(){
 if(!connectionIndex)connectionIndex=StudioConnections.build({units:StudioCourse.units,chapters:GrammarStudio.chapters,
  competencies:StudioAtlas.competencies,words,levels:DATA.levels});
 return connectionIndex;
}
function connectedStudyPanel(u){
 const links=curriculumConnections().forUnit(u.id);
 const panel=add(el('section','','connected-study'),el('span','CONNECTED STUDY','section-label'),
  el('h2','Explore this unit'),note('Follow the grammar, words and skills used in this lesson.'));
 const grid=el('div','','connected-study-grid');
 function group(title,items,expanded=false){if(!items.length)return;
  const section=el('details','','connected-study-group');section.open=expanded;
  grid.append(add(section,el('summary',title+' · '+items.length),add(el('div','','connected-study-items'),...items)));
 }
 const link=(title,detail,fn)=>add(btn('',fn,'connected-study-link'),el('strong',title),el('small',detail));
 group('Grammar patterns',links.grammar.slice(0,4).map(g=>link(g.title,g.level+' · Rule',()=>openAtlasResource({...g,type:'grammar'}))),true);
 group('Words in the examples',links.words.slice(0,6).map(w=>link(wordName(w),w.en,()=>wordDetail(w))));
 group('Skills to practise',links.skills.slice(0,4).map(c=>link(c.title,c.level+' · Competency',()=>atlasDetail(c))));
 group('Builds on',links.before.slice(0,4).map(c=>link(c.title,c.level+' · Prerequisite skill',()=>atlasDetail(c))));
 group('Prepares you for',links.after.slice(0,4).map(c=>link(c.title,c.level+' · Follow-on skill',()=>atlasDetail(c))));
 group('Practice in context',[link('Read & write','Unit passage',()=>openReader(u)),link('Real-life mission','Conversation and sentence building',()=>{unitTab='practice';openUnit(u)})]);
 group('Related units',links.related.slice(0,3).map(({unit,shared,theme})=>link(unit.title,
  unit.level+' · '+(shared.length?shared.length+' shared grammar patterns':'Shared vocabulary topic'),
  ()=>{state.level=unit.level;save();openUnit(unit)})));
 add(panel,grid,btn('Open full learning network',()=>networkExplorer('resource','unit:'+u.id),'network-shortcut'));
 return panel;
}
function grammarConnections(id){
 const links=curriculumConnections().forGrammar(id);
 if(!links.units.length&&!links.skills.length)return null;
 const open=fn=>{document.querySelectorAll('dialog.grammar-dialog[open]').forEach(d=>d.close());fn()};
 return add(el('section','','connected-study'),el('h3','Use this rule in context'),
  add(el('div','','connected-study-grid'),...links.units.slice(0,4).map(u=>btn(u.level+' · '+u.title,()=>open(()=>{state.level=u.level;save();openUnit(u)}),'connected-study-link')),
   ...links.skills.slice(0,3).map(c=>btn(c.level+' · '+c.title,()=>open(()=>atlasDetail(c)),'connected-study-link'))));
}
function coursePathCard(u,index,plan=pathway(u)){
 const s=unitStats(u),tile=el('article','','pathway-card');
 add(tile,add(el('div','','pathway-card-top'),el('span',String(index+1).padStart(2,'0'),'pathway-number'),el('span',u.level,'level-chip')),
  el('h3',u.title),note(u.goal),el('span',pathwayLabels[plan.status],'path-status'),progressBar(s.percent,u.title+' progress'),el('small',s.correct+' / '+s.total+' correct','st-note'),
  add(el('div','','pathway-tags'),el('span',u.phrases.length+' example phrases'),el('span',(u.grammar||[]).length+' grammar rules')),
  row(btn(u.title,()=>openUnit(u),'primary'),btn('Connections',()=>networkExplorer('resource','unit:'+u.id),'subtle-button')));
 return tile;
}
// The topic journey complements the core course. It shares the normal quiz,
// review, vocabulary, chart and private progress systems.
function journeyEntry(){
 const topics=StudioJourney.items.filter(t=>t.level===state.level);
 const stats=topics.map(t=>StudioJourney.progress(t.id,state.events));
 return add(el('section','','journey-entry'),add(el('div'),el('span','TOPIC JOURNEY','section-label'),
  el('h2','Explore the complete topic pathway'),
  note(state.level+' · '+topics.length+' guided topics · '+stats.reduce((n,x)=>n+x.correct,0)+' / '+stats.reduce((n,x)=>n+x.total,0)+' checks correct')),
  btn('Browse A1–C2 topics',()=>openJourney(state.level),'primary'));
}
function openJourney(initial=state.level){
 const d=el('dialog','','grammar-dialog journey-dialog'),level=el('select'),search=el('input'),grid=el('div','','journey-grid'),summary=note('');
 level.setAttribute('aria-label','Topic level');search.type='search';search.placeholder='Search topics or vocabulary';search.setAttribute('aria-label','Search topic journey');
 for(const l of [...StudioJourney.levels,'All levels']){const o=el('option',l);o.value=l;level.append(o)}level.value=initial;
 let filter='all';
 const filters=el('div','','st-row'),buttons=[];
 function draw(){
  const term=norm(search.value),base=StudioJourney.items.filter(t=>level.value==='All levels'||t.level===level.value);
  const rows=base.map(t=>({t,p:StudioJourney.progress(t.id,state.events)}));
  summary.textContent=rows.length+' topics · '+rows.filter(x=>x.p.correct===x.p.total).length+' with both checks correct · '+rows.filter(x=>x.p.practiced).length+' self-practiced';
  const visible=rows.filter(({t,p})=>(filter==='all'||(filter==='new'?!p.attempted:filter==='review'?p.attempted>p.correct:p.correct===p.total))&&
   norm([t.title,t.rule,t.level,...t.words.flatMap(w=>[w.de,w.en])].join(' ')).includes(term));
  grid.replaceChildren();
  for(const {t,p} of visible){
   const b=btn('',()=>{d.close();openJourneyLesson(t.id)},'journey-tile');
   add(b,el('span',t.level+' · '+(p.correct===p.total?'Checks correct':p.attempted?'In progress':'New'),'section-label'),
    el('strong',t.title),note(p.correct+'/'+p.total+' checks correct'),progressBar(100*p.correct/p.total,t.title+' checks'));grid.append(b);
  }
  if(!visible.length)grid.append(note('No topics match. Change the level, search or filter.'));
  for(const [v,b] of buttons)b.setAttribute('aria-pressed',String(filter===v));
 }
 for(const [v,label] of [['all','All topics'],['new','Not started'],['review','Needs review'],['done','Checks correct']]){
  const b=btn(label,()=>{filter=v;draw()},'subtle-button');buttons.push([v,b]);filters.append(b);
 }
 level.onchange=draw;search.oninput=draw;
 add(d,row(el('h2','Topic journey'),btn('Close',()=>d.close())),note('Original lessons connecting explanations, vocabulary, reference tables and practice.'),
  row(level,search),filters,summary,grid);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function openJourneyLesson(id){
 const t=StudioJourney.find(id);if(!t)return;
 const d=el('dialog','','grammar-dialog journey-dialog'),p=StudioJourney.progress(id,state.events);
 const questions=['check','word','listen'].map(v=>StudioJourney.question(id,v));
 function practice(){d.close();quiz(questions,{title:t.title,onDone:()=>openJourneyLesson(id)})}
 function cards(){d.close();reviewDeck(questions.map(cardFromQuestion),t.title,{ordered:true,onDone:()=>openJourneyLesson(id)})}
 const draftId='journey-transfer:'+id,draft=loadDraft(draftId),writing=el('textarea'),status=note(''),model=el('details');
 writing.value=draft.text;writing.placeholder='Write your response in German';writing.maxLength=5000;writing.lang='de';
 writing.setAttribute('aria-label','Your practice response');
 writing.oninput=()=>{saveDraft(draftId,writing.value);status.textContent=sessionProfile?'Draft saved on this device.':'Sign in to save this draft.'};
 add(model,el('summary','Compare with the example'),el('p',t.example,'st-output'),note('Check whether your response meets the task. This example is one possible form.'));
 const transfer=add(el('section','','journey-section'),el('h3','Use it yourself'),note(t.task),writing,model,status,
  btn(p.practiced?'Practice already recorded':'Mark self-practice complete',async()=>{
   if(!writing.value.trim()){status.textContent='Write a response first.';return}
   saveDraft(draftId,writing.value);
   const ok=await event('Schreibjournal',draftId,true,'Self-assessed topic practice','self-practice');
   status.textContent=ok?'Self-practice recorded. This is not a graded result.':'Could not save progress.';
  },'subtle-button'));
 const vocab=add(el('section','','journey-section'),el('h3','Connected vocabulary'));
 for(const w of t.words){
  const found=studyWords().find(x=>norm(x.de)===norm(w.de));
  vocab.append(add(el('div','','journey-word'),add(el('div'),el('strong',w.de),note(w.en)),
   row(btn('Listen',()=>speakWord(w.de),'subtle-button'),btn('Save word',()=>saveStudyText(w.de,w.en),'subtle-button'),
    found?btn('Word details',()=>{d.close();wordDetail(found)},'subtle-button'):null)));
 }
 const example=add(el('section','','teach-example'),el('span','IN CONTEXT','section-label'),el('strong',t.example,'teach-sentence'),
  row(btn('Listen to example',()=>speakWord(t.example),'subtle-button'),btn('Explore words',()=>translateSelection(t.example),'subtle-button')));
 add(d,row(btn('← Topic list',()=>{d.close();openJourney(t.level)},'subtle-button'),btn('Close',()=>d.close())),
  add(el('header','','teach-hero'),add(el('div'),el('span',t.level+' · GUIDED TOPIC','teach-kicker'),el('h2',t.title),note(t.rule))),
  example,t.usageNote?add(el('aside','','teach-example'),el('strong','Usage note'),note(t.usageNote)):null,row(btn('Practice three checks',practice,'primary'),btn('Flip cards',cards,'subtle-button')),
  note(p.correct+'/'+p.total+' checks correct · '+(p.practiced?'Self-practice recorded':'Self-practice pending')),
  btn('Open related grammar table',()=>{d.close();openLabChart(t.chartRef)},'subtle-button'),vocab,transfer);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}

function course(){
 const u=StudioCourse.units.find(x=>x.id===selectedUnit);
 if(u){unitDetail(u);return}
 const items=StudioCourse.units.filter(u=>u.level===state.level);
 const stats=items.map(unitStats),correct=stats.reduce((a,b)=>a+b.correct,0),total=stats.reduce((a,b)=>a+b.total,0);
 const plans=items.map(u=>({u,plan:pathway(u)}));
 const next=(plans.find(p=>p.plan.status==='review')||plans.find(p=>p.plan.status==='active')||plans.find(p=>p.plan.status==='new')||plans[0]).u;
 const cards=el('div','','pathway-cards'),filters=el('div','','path-filters'),filterButtons=[];
 function drawCards(){const visible=StudioPathway.filter(plans,courseFilter);cards.replaceChildren(...visible.map(p=>coursePathCard(p.u,items.indexOf(p.u),p.plan)));
  if(!visible.length)cards.append(note('No units match this filter. Choose All units to see the full pathway.'));
  filterButtons.forEach(([mode,b])=>b.setAttribute('aria-pressed',String(mode===courseFilter)));
 }
 for(const [mode,label] of [['all','All units'],['new','Not started'],['active','In progress'],['review','Review due'],['practiced','Practiced']]){
  const b=btn(label,()=>{courseFilter=mode;drawCards()},'path-filter');filterButtons.push([mode,b]);filters.append(b);
 }
 drawCards();
 const hero=add(el('section','','course-network-hero'),add(el('div'),el('span','COURSE PATHWAY','path-eyebrow'),
  el('h1',state.level+' learning journey'),note(StudioCourse.descriptions[DATA.levels.indexOf(state.level)]),
  progressBar(Math.round(100*correct/Math.max(1,total)),'Course progress'),el('small',correct+' / '+total+' exercises correct','st-note')),
  btn('Continue learning',()=>openUnit(next),'path-primary'));
 add(body,hero,levelRail(),journeyEntry(),
  add(el('section','','workspace-section'),add(el('div','','workspace-section-head'),add(el('div'),el('span','CORE UNITS','section-label'),el('h2','Your course pathway')),
   btn('Knowledge map',()=>go('Wissen'),'text-action')),
   filters,cards),
  networkStrip('Explore connected learning','Move between rules, vocabulary and practical tasks.',[
   btn('Grammar lab',()=>go('Grammatik'),'network-shortcut'),btn('Word explorer',()=>go('Wörter'),'network-shortcut'),
   btn('Skill studio',()=>go('Skill studio'),'network-shortcut'),btn('Workbook',()=>go('Workbook'),'network-shortcut')]),
  atlasLevelCard(state.level),
  add(el('details','','lab-reference'),el('summary','Additional topic lessons'),extensionList(StudioExtension.forLevel(state.level))));
}
function readerStats(t){
 const s=StudioCoach.stats(t.questions,state),written=state.events.some(e=>e.skill==='Schreibjournal'&&e.id===t.writing.id&&e.ok);
 return {...s,written};
}
function openReader(u){readerUnit=u.id;go('Reader')}
function openExtension(m){readerUnit=m.id;go('Reader')}
function extensionList(items){
 if(!items.length)return null;
 return add(el('section','','extension-list'),el('h2','Deepen your German'),note('Original topic lessons · vocabulary, comprehension, grammar and writing.'),...items.map(m=>{
  const stats=readerStats(m);
  return add(btn('',()=>openExtension(m),'unit-tile extension-tile'+levelClass(m.level)),el('span',m.level,'level-chip'),add(el('div','','unit-copy'),el('strong',m.title),note(stats.correct+'/'+stats.total+' activities · '+(stats.written?'Writing practiced':'Writing to practice')),progressBar(Math.round(100*stats.correct/stats.total),m.title+' progress')),el('span','›','action-chevron'));
 }));
}
function readingText(t){
 const line=el('p','','reader-passage study-text'),gloss=el('div','','reader-gloss');gloss.hidden=true;line.lang='de';
 for(const part of StudioReader.segments(t.text,t.glossary)){
  if(part.meaning){const b=btn(part.text,()=>{if(window.getSelection?.()?.toString().trim())return;gloss.replaceChildren(el('strong',part.text),note(part.meaning),row(...StudioExperience.tokens(part.text).map(token=>btn(token,()=>translateSelection(token,t.glossary,t.text),'lab-link'))),row(btn('Explore word or phrase',()=>translateSelection(part.term,t.glossary,t.text),'primary'),btn('Save vocabulary',()=>saveStudyText(part.term,part.meaning),'subtle-button'),btn('Link grammar',()=>linkGrammar(part.text,[],t),'subtle-button'),btn('Listen',()=>speakWord(part.text),'subtle-button')));gloss.hidden=false},'reader-word');line.append(b)}
  else{const span=sentenceText(part.text,'reader-inline',t.glossary);line.append(...Array.from(span.childNodes))}
 }
 gloss.setAttribute('role','status');
 return add(el('div','','reader-text'),line,gloss);
}
function readerView(){
 const extension=StudioExtension.modules.find(m=>m.id===readerUnit),u=StudioCourse.units.find(x=>x.id===(extension?.unitId||readerUnit))||StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state),t=extension||StudioReader.forUnit(u.id),s=readerStats(t);
 const back=()=>extension?openExtension(extension):openReader(u),read=t.questions.filter(q=>q.mode==='read'),listen=t.questions.filter(q=>q.mode==='listen');
 const passage=el('details','','reader-panel');add(passage,el('summary','Study the transcript'),readingText(t));
 const readBtn=btn('Read and answer',()=>quiz(read,{title:t.title,onDone:back}),'primary');
 const listenBtn=btn('Listen and answer',()=>quiz(listen,{title:'Listening · '+t.title,onDone:back}),'primary');
 const draft=el('textarea');draft.placeholder='Write your own German text here …';draft.lang='de';draft.maxLength=1800;draft.rows=6;
 const checklist=el('div','','writing-checklist'),sample=el('div','','writing-sample');sample.hidden=true;
 const storedDraft=loadDraft(t.writing.id);draft.value=storedDraft.text||'';
 const status=note(s.written?'Writing task already practiced. Your draft is private on this device.':'Draft is encrypted and saved on this device. Completion syncs to your private GitHub.');
 const count=note('0 words'),draftStatus=note(''),checks=[];
 const done=btn('Mark writing as practiced',async()=>{if(!draft.value.trim()||!checks.every(c=>c.checked))return;done.disabled=true;status.textContent='Saving completion …';const ok=await event('Schreibjournal',t.writing.id,true,'Self-reported writing practice','self-practice');status.textContent=ok?'Writing practice completed and saved. This is self-assessed, not a language score.':'Completion could not be stored. Check device storage.';},'primary');done.disabled=true;
 function update(persist=true){const n=draft.value.trim()?draft.value.trim().split(/\s+/).length:0;count.textContent=n+' words';done.disabled=!n||!checks.every(c=>c.checked);if(persist){saveDraft(t.writing.id,draft.value,checks.map(c=>c.checked));draftStatus.textContent='Saving private draft …';workspaceWrites.then(()=>updateDraftStatus(draftStatus))}}
 for(const goal of t.writing.rubric){const c=el('input');c.type='checkbox';c.checked=!!storedDraft.checks?.[checks.length];checks.push(c);c.onchange=()=>update();checklist.append(add(el('label','','writing-check'),c,el('span',goal)))}
 draft.oninput=()=>update();update(false);
 const example=btn('Show model answer',()=>{sample.hidden=!sample.hidden;example.textContent=sample.hidden?'Show model answer':'Hide model answer'},'subtle-button');
 add(sample,el('strong',t.id?.includes(':workshop-')?'Concise model excerpt · develop your own complete response':'Example response'),el('p',t.writing.sample));
 const feedback=el('div','','writing-ai-feedback');
 const correct=btn('Correct with local AI',()=>{
  if(!draft.value.trim()){status.textContent='Write a response first.';return}
  if(busy){status.textContent='A local response is already running. Please wait.';return}
  feedback.replaceChildren(tutorPanel({mode:'Korrigieren',topic:t.title,material:t.writing.prompt+'; Checklist: '+t.writing.rubric.join(', '),getText:()=>draft.value,setText:value=>{draft.value=value;update()},auto:true}));
 },'ai-action');
 if(readerTabUnit!==readerUnit){readerTabUnit=readerUnit;readerTab='overview'}
 const overview=add(el('div','','study-pane'),btn('Start reading workshop',()=>guidedPassage(t),'primary'),atlasLinks(atlasGraph.linkedCompetencies('lesson:'+(t.id||t.unitId)),'Skills in this passage'),
  add(el('section','','reader-intro'),el('strong',s.correct+' / '+s.total+(extension?' lesson exercises correct':' comprehension questions correct')),
   progressBar(Math.round(s.correct/Math.max(1,s.total)*100),'Comprehension progress'),
   add(el('div','','action-grid'),actionTile('Reading','Study the passage and answer '+read.length+' questions','R',()=>quiz(read,{title:t.title,onDone:back}),'tone-blue'),
    actionTile('Listening','Hear the passage without seeing it','♪',()=>quiz(listen,{title:'Listening · '+t.title,onDone:back}),'tone-mint'))),
  networkStrip('Connect this passage','Explore the words used in this lesson.',
   [btn('Open learning network',()=>networkExplorer('resource','lesson:'+(t.id||t.unitId)),'network-shortcut')]));
 const reading=add(el('div','','study-pane'),card(el('h2','Read & explore'),
  note('Tap highlighted expressions for meanings, or select text for translation, grammar and examples.'),passage,
  row(readBtn,listenBtn,btn('✦ Explore the passage',()=>contextualTutor('Explore '+t.title,t.text,'Erklären','Explain the main ideas, useful expressions and grammar in this passage.')))));
 const writing=add(el('div','','study-pane'),add(el('section','','card writing-studio'),el('h2','Guided writing'),
  el('p',t.writing.prompt,'writing-prompt'),draft,count,draftStatus,el('h3','Self-check your response'),checklist,row(example,correct),feedback,sample,done,status));
 const tabs=[['overview','Overview',overview],['read','Read & listen',reading],
  ...(extension?[['vocabulary','Vocabulary & grammar',add(el('div','','study-pane'),extensionActivities(extension,u,back))]]:[]),
  ['write','Write',writing]];
 if(!tabs.some(t=>t[0]===readerTab))readerTab='overview';
 add(body,row(btn(extension?'← All course lessons':'← Back to unit',()=>extension?go('Course'):openUnit(u)),el('span',u.level,'level-chip')),
  sectionHeading(t.title,'Read, listen and write in context.'),
  layerTabs(tabs,readerTab,key=>{readerTab=key;persistRoute()}));
}
function extensionActivities(m,u,back){
 const phrases=m.questions.filter(q=>q.skill==='Wort'),grammar=m.questions.filter(q=>q.skill==='Grammatik');
 const linked=StudioCourse.grammarQuestions(u,GrammarStudio.chapters);
 const terms=m.glossary.map(([de,en])=>card(el('strong',de),note(en),row(btn('Listen',()=>speakWord(de),'subtle-button'),btn('Save phrase',()=>saveStudyText(de,en),'subtle-button'),aiButton('Expression in context',de+' — '+en+'\n'+m.text))));
 return add(el('div','','extension-activities'),atlasLinks(atlasGraph.linkedCompetencies('lesson:'+m.id),'Learning connections'),card(el('h2','Vocabulary & collocations'),...terms,row(btn('Recall expressions',()=>quiz(phrases,{title:m.title,onDone:back}),'primary'),btn('Flip cards',()=>reviewDeck(phrases.map(cardFromQuestion),m.title)))),
 card(el('h2','Grammar in context'),...grammar.map(q=>add(el('div','','context-rule'),el('p',q.prompt,'st-output'),note(q.hint))),row(btn('Practice grammar',()=>quiz(grammar,{title:m.title,onDone:back}),'primary'),btn('Grammar cards',()=>reviewDeck(grammar.map(cardFromQuestion),m.title)),btn('Bookmark related rule',()=>linkGrammar(m.text,u.grammar.map(n=>'gram:'+n)))),
 el('h3','Connected grammar reference'),...linked.map(q=>{const g=GrammarStudio.chapters.find(g=>g.id===q.id);const d=el('details');add(d,el('summary',g.title),note(g.rule),sentenceText(g.example,'st-output'),row(btn('Practice',()=>quiz([q],{title:g.title,onDone:back})),aiButton(g.title,g.rule+' · '+g.example)));return d})),
 card(el('h2','Master the lesson'),row(btn('Mixed session',()=>quiz(StudioCourse.practiceOrder(m.questions,state),{title:m.title,onDone:back}),'primary'),btn('Review all cards',()=>reviewDeck(m.questions.filter(q=>q.skill!=='Hören').map(cardFromQuestion),m.title)),btn('Parent course unit',()=>openUnit(u)))));
}
// A short teaching sequence reuses the course's own examples and assessment
// IDs. Only checked answers affect progress. Reading a step is never scored.
function guidedLesson(u,step=0){
 const d=el('dialog','','grammar-dialog guided-lesson'),content=el('div','','guided-content');
 const stages=['Explore','Recall','Apply','Reflect'];
 const grammar=StudioCourse.grammarQuestions(u,GrammarStudio.chapters);
 const mission=StudioCoach.situations.find(x=>x.unitId===u.id);
 const reading=StudioReader.forUnit(u.id);
 function close(){d.close()}
 function draw(){
  content.replaceChildren();
  const tabs=el('div','','guided-steps');
  stages.forEach((name,i)=>{
   const b=btn((i+1)+' · '+name,()=>{step=i;draw()},'guided-step');
   if(i===step)b.setAttribute('aria-current','step');tabs.append(b);
  });
  add(content,el('span',u.level+' · Guided lesson','section-label'),el('h2',u.title),tabs);
  if(step===0){
   add(content,el('h3','Notice the language'),note('Read or listen to each example. Reveal the meaning when you need it.'));
   for(const [de,en] of u.phrases){
    const meaning=el('details','','guided-meaning');
    add(meaning,el('summary','Reveal English'),note(en));
    add(content,add(el('article','','guided-example'),sentenceText(de,'phrase-german',[[de,en]]),meaning,btn('Listen',()=>speakWord(de),'subtle-button')));
   }
   const g=GrammarStudio.chapters.find(c=>c.id===grammar[0]?.id);
   if(g)add(content,add(el('section','','guided-rule'),el('strong',g.title),note(g.rule),sentenceText(g.example,'st-output')));
  }else if(step===1){
   add(content,el('h3','Recall without looking'),note('Answer a short set, then use the feedback to revisit the patterns you missed.'),
    btn('Start recall practice',()=>{close();quiz([...StudioCourse.practiceOrder(u.questions,state).slice(0,5),...StudioCourse.practiceOrder(grammar,state).slice(0,5)],{title:u.title+' · Recall',onDone:()=>guidedLesson(u,2)})},'primary'));
  }else if(step===2){
   add(content,el('h3','Use it in context'),note('Apply the phrases in a conversation or work with a passage.'),
    row(mission?btn('Conversation task',()=>{close();quiz(mission.questions,{title:mission.title,onDone:()=>guidedLesson(u,3)})},'primary'):null,
     reading?btn('Read and write',()=>{close();openReader(u)}):null));
  }else{
   const st=unitStats(u);
   add(content,el('h3','Review and continue'),note(st.correct+' of '+st.total+' unit exercises are currently correct.'),
    progressBar(st.percent,'Unit progress'),
    row(btn('Review mistakes',()=>{close();go('Fehler')}),btn('Review unit cards',()=>{close();reviewDeck(u.questions.map(cardFromQuestion),u.title)}),
     btn('Back to unit',()=>{close();openUnit(u)},'primary')));
  }
  add(content,row(step>0?btn('Previous step',()=>{step--;draw()},'subtle-button'):null,
   step<3?btn('Next step',()=>{step++;draw()},'primary'):null));
 }
 add(d,row(el('strong','Guided learning'),btn('Close',close)),content);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function unitDetail(u){
 const s=unitStats(u),ms=missionStatus(u),reading=StudioReader.forUnit(u.id),rs=readerStats(reading);
 const theme=StudioLearning.themes.find(t=>t.id===u.theme),linked=theme?StudioLearning.themeWords(theme,words):[];
 const gqs=StudioCourse.grammarQuestions(u,GrammarStudio.chapters),returnTo=()=>openUnit(u);
 const choose=qs=>StudioCourse.practiceOrder(qs,state),selected=qs=>quiz(shuffle(qs),{title:u.title,onDone:returnTo});
 const pane=()=>el('div','','study-pane');
 const overview=pane(),phrases=pane(),practice=pane(),read=pane(),grammar=pane(),connections=pane();
 add(overview,pathwayPanel(u),connectedStudyPanel(u),add(el('section','','guided-launch'),add(el('div'),el('span','GUIDED LEARNING','section-label'),
  el('h2','Learn this unit step by step'),note('Explore examples, recall the forms, apply them and review.')),
  btn('Start guided lesson',()=>guidedLesson(u),'primary')),
  card(el('h2','Your unit progress'),el('div',s.correct+' / '+s.total+' correct','unit-counter'),progressBar(s.percent,'Unit progress'),
   row(btn('Start mixed practice',()=>selected([...choose(u.questions).slice(0,6),...choose(gqs).slice(0,4)]),'primary'),btn('Practice all',()=>selected([...u.questions,...gqs])))),
  unitDirector(u,[...u.questions,...gqs,...StudioCoach.forUnit(u.id)]),
  atlasLinks(curriculumConnections().forUnit(u.id).skills,'Skills in this situation'),
  networkStrip('Explore this unit’s connections','Vocabulary and rules found in this unit and its examples.',
   [btn('Open learning network',()=>networkExplorer('resource','unit:'+u.id),'network-shortcut')]));
 add(phrases,el('h2','Learn useful phrases'));
 u.phrases.forEach(([de,en],i)=>{
  const tr=el('p',en,'phrase-translation');tr.hidden=true;
  const show=btn('Show English',()=>{tr.hidden=!tr.hidden;show.textContent=tr.hidden?'Show English':'Hide English'},'subtle-button');
  const q=u.questions.find(q=>q.id==='course:'+u.id+':'+i+':meaning');
  add(phrases,add(el('article','','phrase-card'),sentenceText(de,'phrase-german',[[de,en]]),tr,
   row(btn('▶ Listen',()=>speakWord(de),'subtle-button'),show,q?btn('Flashcard',()=>reviewDeck([cardFromQuestion(q)],u.title),'subtle-button'):null,
    aiButton('Phrase in context',de+' — '+en))));
 });
 add(practice,el('h2','Real-life mission'),
  add(el('section','','mission-card'),add(el('div','','mission-heading'),el('span','↔','mission-symbol'),
   add(el('div'),el('h3',StudioCoach.situations.find(x=>x.unitId===u.id).title),note(ms.correct+' / '+ms.total+' mission tasks correct'))),
   progressBar(Math.round(100*ms.correct/Math.max(1,ms.total)),'Mission progress'),
   add(el('div','','action-grid'),actionTile('Guided conversation','Choose the best response','↔',()=>missionDialog(u),'tone-mint'),
    actionTile('Sentence builder','Arrange the German words','Aa',()=>missionOrder(u),'tone-blue')),
   row(btn('Start full mission',()=>quiz([...StudioCoach.situations.find(x=>x.unitId===u.id).questions,...StudioCoach.builders.filter(q=>q.unitId===u.id)],{title:'Real-life mission',onDone:returnTo}),'primary'),
    btn('Speak with local AI',()=>startRoleplay(u)))),
  el('h2','Practice the situation'),
  add(el('div','','action-grid'),actionTile('Comprehension','Read and choose the meaning','R',()=>selected(u.questions.filter(q=>q.skill==='Lesen')),'tone-blue'),
   actionTile('Listening','Hear the phrase and select it','♪',()=>selected(u.questions.filter(q=>q.skill==='Hören')),'tone-mint'),
   actionTile('Writing','Build the German sentence','W',()=>selected(u.questions.filter(q=>q.skill==='Schreiben')),'tone-orange'),
   actionTile('Flashcards','Recall and rate your memory','↻',()=>reviewDeck(u.questions.filter(q=>q.skill!=='Hören').map(cardFromQuestion),u.title),'tone-purple')));
 add(read,el('h2','Read, listen and write'),add(el('section','','reader-unit-card'),
  add(el('div'),el('h3',reading.title),note(rs.correct+'/'+rs.total+' comprehension questions correct · '+(rs.written?'Writing practiced':'Writing to practice'))),
  btn('Open learning passage',()=>openReader(u),'primary')));
 add(grammar,card(el('h2','Grammar for this unit'),note(gqs.length+' linked lessons · each rule includes an example and exercise'),
  btn('Explore grammar coverage map',()=>{teachId=null;teachLibraryMode='map';teachFilter=u.level;go('Teaching studio')},'subtle-button'),
  ...gqs.map(q=>{const g=GrammarStudio.chapters.find(g=>g.id===q.id),details=el('details','','rule-disclosure');
   add(details,el('summary',g.title),note(StudioReview.explanations[Number(g.id.slice(5))]||''),el('p',g.rule),sentenceText(g.example,'st-output'),
    row(btn('Practice',()=>selected([q])),btn('Flashcard',()=>reviewDeck([cardFromQuestion(q)],g.title)),
     btn('Connections',()=>networkExplorer('resource',g.id),'subtle-button'),aiButton('Explain grammar',g.title+' · '+g.rule+' · '+g.example)));return details}),
  row(btn('Grammar drill',()=>selected(choose(gqs)),'primary'),btn('Grammar flashcards',()=>reviewDeck(gqs.map(cardFromQuestion),u.title)))));
 add(connections,networkStrip('Explore this unit’s connections','Follow vocabulary, grammar and examples across the learning library.',
  [btn('Open learning network',()=>networkExplorer('resource','unit:'+u.id),'network-shortcut')]),
  card(el('h2','Connected vocabulary'),note(theme?.title||'Vocabulary'),
   add(el('div','','word-chip-list'),...linked.slice(0,12).map(w=>btn(wordName(w),()=>wordDetail(w),'word-chip '+wordColor(w)))),
   row(linked.length?btn('Study all topic words',()=>themeDetail(theme,linked)):null,linked.length?btn('Vocabulary flashcards',()=>reviewDeck(linked.map(wordCard),theme.title)):null)),
  extensionList(StudioExtension.forUnit(u.id)),card(el('h2','Try it with your tutor'),note('Optional local AI can role-play this situation, explain a phrase or give writing feedback.'),
   btn('Start AI role-play',()=>startRoleplay(u),'ai-action')));
 add(body,row(btn('← All units',()=>go('Course')),el('span',u.level,'level-chip')),sectionHeading(u.title,u.goal),
  layerTabs(StudioLayers.unitTabs.map(([key,label],i)=>[key,label,[overview,phrases,practice,read,grammar,connections][i]]),unitTab,
   key=>{unitTab=key;persistRoute()}),
  courseNext(u));
}
function courseNext(u){const index=StudioCourse.units.findIndex(x=>x.id===u.id),next=StudioCourse.units[index+1];return card(el('h2','Continue your pathway'),next?note(next.level+' · '+next.title):note('You reached the last core course unit. Continue with the C2 knowledge map and review.'),next?btn('Next course unit',()=>{state.level=next.level;save();openUnit(next)},'primary'):btn('Explore C2 competencies',()=>go('Wissen'),'primary'),btn('Back to course',()=>go('Course')))}
function studyWords(){return [...words,...Object.values(state.customWords||{})]}
function levelWords(){return words.filter(w=>w.level===state.level)}
// The home workspace brings the next lesson, review queue and skill practice
// together. All recommendations are derived from the existing profile.
/* Guided daily sessions use the existing encrypted workspace and profile event
   pipeline. Audio is held only in memory and is discarded when the dialog closes. */
function dailyCoachEntry(){
 const run=workspace.dailyCoach,active=run&&!run.finished;
 return add(el('section','','daily-coach-banner'),
  add(el('div','','daily-coach-copy'),el('span','DAILY GERMAN COACH','section-label'),
   el('h2',active?'Continue your daily session':'Your daily learning studio'),
   note(active?'Pick up where you stopped, with your answers and review plan intact.':'A guided mix of grammar, comprehension, speaking, writing and targeted review.')),
  btn(active?'Resume session':'Plan today’s session',openDailyCoach,'primary'));
}
function openDailyCoach(){
 const d=el('dialog','','grammar-dialog daily-coach-dialog'),content=el('div','','daily-coach-content');
 let recorder=null,stream=null,audioURL=null,recordRequest=0,recording=false;
 const disposeAudio=()=>{
  recordRequest++;if(recorder&&recorder.state==='recording')recorder.stop();
  if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;recorder=null;recording=false;
  if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null}
 };
 function persist(){queueWorkspace()}
 function stageNext(){
  workspace.dailyCoach=StudioDailyCoach.advance(workspace.dailyCoach);persist();
  const r=workspace.dailyCoach;
  if(r.finished&&!state.events.some(e=>e.skill==='CoachPractice'&&e.id===r.id))
   event('CoachPractice',r.id,true,'Daily coach session completed','self-practice');
  disposeAudio();draw();
 }
 function start(length){
  const u=StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state);
  // Grammar mastery uses independently identified forms and retests.
  const grammar=[...StudioGrammarMastery.retests(state.level,state.events,5),...StudioGrammarMastery.plan(state.level,state.events,25)];
  workspace.dailyCoach=StudioDailyCoach.build({unit:u,grammar,events:state.events,length,id:crypto.randomUUID()});
  persist();draw();
 }
 function draw(){
  content.replaceChildren();
  const r=workspace.dailyCoach;
  add(content,row(el('span','DAILY GERMAN COACH','section-label'),btn('Close',()=>d.close(),'subtle-button')));
  if(!r||(r.finished&&r.day!==StudioDailyCoach.day())){
   add(content,el('h2','Plan your session'),note('Choose a session length. The coach prioritizes recent mistakes and new material at your study level.'),
    ...[['short','Short'],['standard','Standard'],['extended','Extended']].map(([k,label])=>btn(label+' · '+StudioDailyCoach.lengths[k]+' questions per review block',()=>start(k),'daily-length')));
   return;
  }
  if(r.finished){
   add(content,el('h2','Session complete'),note('Your assessed answers and completion have been saved to your profile. Speaking and writing were self-assessed.'),
    row(btn('Start another session',()=>{workspace.dailyCoach=null;persist();draw()},'primary'),btn('View progress',()=>{d.close();go('Fortschritt')})));
   return;
  }
  const u=StudioCourse.units.find(x=>x.id===r.unitId),stage=r.stages[r.stage];
  if(!u||!stage){add(content,note('This saved session is unavailable. Your profile progress remains intact.'),btn('Plan a new session',()=>{workspace.dailyCoach=null;persist();draw()}));return}
  const labels={grammar:'Grammar focus',input:'Read and listen',speak:'Speaking practice',write:'Writing practice',review:'Targeted review'};
  add(content,el('h2',u.level+' · '+u.title),note('Step '+(r.stage+1)+' of '+r.stages.length+' · '+labels[stage.kind]));
  const progress=el('progress');progress.max=r.stages.length;progress.value=r.stage;progress.setAttribute('aria-label','Session progress');content.append(progress);
  const steps=el('div','','daily-step-list');
  r.stages.forEach((s,i)=>steps.append(el('span',labels[s.kind],i<r.stage?'done':i===r.stage?'current':'')));content.append(steps);
  if(['grammar','input','review'].includes(stage.kind)){
   const ref=stage.questions[r.index],q=ref&&resolveQuestion(ref.skill,ref.id);
   if(!q){add(content,note('This block has no available questions at the current position.'),btn('Continue',stageNext,'primary'));return}
   add(content,el('h3',labels[stage.kind]+' · '+(r.index+1)+' / '+stage.questions.length),note(q.prompt));
   if(q.audio)add(content,btn('Play German audio',()=>speakWord(q.audio),'subtle-button'));
   if(r.checked!==null){
    add(content,el('strong',r.checked?'Correct':'Review this answer'),note('Answer: '+(Array.isArray(q.answer)?q.answer[0]:q.answer)),note(q.hint||''),
     row(btn('Explain',()=>contextualTutor(labels[stage.kind],q.prompt+'\nAnswer: '+(Array.isArray(q.answer)?q.answer[0]:q.answer),'Erklären','Explain the rule and give an example.'),'subtle-button'),
      btn('Next',()=>{r.index++;r.checked=null;persist();if(r.index>=stage.questions.length)stageNext();else draw()},'primary')));
    return;
   }
   const feedback=note('');feedback.setAttribute('aria-live','polite');
   let selected=null,input=null;
   const check=(reveal=false)=>{
    if(r.checked!==null)return;
    const value=q.choices?selected:input.value;
    if(!reveal&&(value===null||!String(value).trim())){feedback.textContent='Choose or enter an answer first.';return}
    const ok=!reveal&&(q.variant?StudioGrammarMastery.correct(q,value):StudioAtlas.correct(q,value));
    r.checked=ok;event(q.skill,q.id,ok,q.hint||String(q.answer));persist();draw();
   };
   if(q.choices){
    const choices=el('div','','daily-choices');
    q.choices.forEach(v=>{const b=btn(v,()=>{selected=v;for(const x of choices.children)x.setAttribute('aria-pressed',String(x===b))},'daily-choice');b.setAttribute('aria-pressed','false');choices.append(b)});content.append(choices);
   }else{input=el('input');input.type='text';input.lang='de';input.setAttribute('aria-label','Your answer');content.append(input);
    const keys=el('div','','german-keyboard');
    for(const ch of ['ä','ö','ü','ß','Ä','Ö','Ü'])keys.append(btn(ch,()=>{
     input.setRangeText(ch,input.selectionStart??input.value.length,input.selectionEnd??input.value.length,'end');input.focus();
    },'subtle-button'));content.append(keys)}
   add(content,row(btn('Check answer',()=>check(),'primary'),btn('Show answer',()=>check(true),'subtle-button')),feedback);return;
  }
  if(stage.kind==='speak'){
   add(content,el('h3','Speak in this situation'),note(u.goal),note('Say a short response aloud. You can compare it with the example and optionally record yourself on this device.'));
   const example=el('div','','daily-example');example.hidden=true;
   u.phrases.forEach(p=>example.append(add(el('div'),el('strong',p[0]),note(p[1]))));
   add(content,row(btn('Show / hide example',()=>{example.hidden=!example.hidden}),btn('Listen to example',()=>speakWord(u.phrases[0][0]))),example);
   const playback=el('audio');playback.controls=true;playback.hidden=true;
   const info=note('Recording is optional and stays in memory until you close this session.');
   const rec=btn('Record myself',async()=>{
    if(recording){if(recorder?.state==='recording')recorder.stop();return}
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){info.textContent='Recording is unavailable in this browser. You can still practice aloud.';return}
    const request=++recordRequest;rec.disabled=true;
    try{
     const s=await navigator.mediaDevices.getUserMedia({audio:true});
     if(request!==recordRequest){s.getTracks().forEach(t=>t.stop());return}
     stream=s;const chunks=[];recorder=new MediaRecorder(s);
     recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
     recorder.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(request!==recordRequest)return;
      if(audioURL)URL.revokeObjectURL(audioURL);
      audioURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||'audio/webm'}));
      playback.src=audioURL;playback.hidden=false;recording=false;rec.textContent='Record again';info.textContent='Playback is local and is discarded when you leave this step.';
     };
     recorder.start();recording=true;rec.textContent='Stop recording';info.textContent='Recording locally …';
    }catch(_){info.textContent='Microphone access was unavailable or denied. Practice aloud to continue.'}
    finally{rec.disabled=false}
   },'subtle-button');
   add(content,rec,playback,info,btn('Mark speaking practiced',stageNext,'primary'));return;
  }
  if(stage.kind==='write'){
   const task=StudioPathway.transfers[u.id],draftId='daily-coach:'+r.id+':writing',draft=loadDraft(draftId);
   if(!task){add(content,note('Write a short response to this situation: '+u.goal));}
   else add(content,el('h3','Write your own response'),note(task[0]));
   const area=el('textarea');area.lang='de';area.rows=5;area.maxLength=5000;area.value=draft.text||'';area.placeholder='Write in German …';area.setAttribute('aria-label','German writing draft');
   const result=el('div','','daily-feedback'),checks=r.checks||[false,false];
   const done=btn('Finish writing practice',()=>{saveDraft(draftId,area.value,checks);stageNext()},'primary');
   function update(){done.disabled=!area.value.trim()||!checks.every(Boolean)}
   area.oninput=()=>{saveDraft(draftId,area.value,checks);result.replaceChildren();update()};
   content.append(area);
   add(content,row(btn('Check spelling and basic rules',async()=>{
    const value=area.value;if(!value.trim())return;
    result.textContent='Checking …';
    try{const review=writingReview(value),full=await review.complete;if(area.value!==value)return;
     result.replaceChildren(note(spellingSummary(full.spelling)));
     for(const edit of review.base.edits)result.append(note(edit.original+' → '+edit.replacement+' · '+edit.reason));
    }catch(_){result.textContent='The spelling checker is unavailable.'}
   }),btn('Get local AI feedback',()=>{if(!area.value.trim()){result.textContent='Write a response first.';return}
    contextualTutor(u.title,task?task[0]:u.goal,'Korrigieren',area.value)
   })));
   content.append(result);
   if(task){const example=el('p',task[1],'daily-example');example.hidden=true;
    add(content,btn('Show / hide model response',()=>{example.hidden=!example.hidden}),example)}
   (task?task.slice(2,4):['I addressed the situation.','I reviewed my German response.']).forEach((label,i)=>{
    const b=btn(label,()=>{checks[i]=!checks[i];b.setAttribute('aria-pressed',String(checks[i]));saveDraft(draftId,area.value,checks);persist();update()},'daily-choice');
    b.setAttribute('aria-pressed',String(!!checks[i]));content.append(b);
   });
   content.append(done);update();
  }
 }
 d.addEventListener('close',()=>{disposeAudio();d.remove()},{once:true});
 d.append(content);document.body.append(d);draw();d.showModal();
}

function home(){
 const counts=StudioLearning.dailySummary(state.events),todayCount=Object.values(counts).reduce((a,b)=>a+b,0);
 const streak=StudioLearning.streak(state.events),due=Object.values(state.cards).filter(c=>c.due<=Date.now()).length;
 const goal=[5,10,20].includes(state.dailyGoal)?state.dailyGoal:10;
 const u=StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state),us=unitStats(u);
 const focus=StudioPath.focus(state.events),week=StudioPath.week(state.events);
 const mast=add(el('section','','workspace-intro'),
  add(el('div'),el('span',new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),'workspace-date'),
   el('h1',sessionProfile?'Welcome back, '+sessionProfile.name:'Your German workspace'),
   note('A clear path through your German learning.')),
  add(el('div','','workspace-level'),el('span','Study level','section-label'),levelSelect()));
 const art=el('img');art.src=StudioAssets.asset('./assets/learning-orbit.svg');art.alt='';art.className='path-art';
 const hero=add(el('section','','path-feature'),
  add(el('div','','path-feature-copy'),el('span','CONTINUE LEARNING','path-eyebrow'),
   el('h2',u.title),note(u.goal),
   add(el('div','','path-meta'),el('span',u.level+' · Course unit','path-badge'),el('span',us.correct+' / '+us.total+' exercises correct')),
   progressBar(us.percent,'Current unit progress'),
   row(btn('Continue learning',()=>openUnit(u),'path-primary'),btn('View course',()=>go('Course'),'path-secondary'))),art);
 const activity=el('section','','activity-panel');
 const bars=el('div','','activity-bars'),max=Math.max(1,...week.map(d=>d.count));
 for(const [i,d] of week.entries()){
  const bar=el('span','','activity-bar');bar.style.height=Math.max(3,100*d.count/max)+'%';
  bars.append(add(el('div','','activity-day'+(i===6?' is-today':'')),
   add(el('div','','activity-track'),bar),el('small',d.date.toLocaleDateString(undefined,{weekday:'short'}))));
 }
 add(activity,add(el('div','','activity-heading'),el('span','YOUR ACTIVITY','section-label'),el('span','7 days','quiet-pill')),
  add(el('div','','activity-number'),el('strong',todayCount+' / '+goal),el('span','activities today')),
  progressBar(Math.min(100,todayCount/goal*100),'Daily goal'),bars,
  add(el('div','','activity-foot'),el('span',streak+' day streak'),btn('Progress',()=>go('Fortschritt'),'text-action')));
 const next=add(el('section','','workspace-section'),
  add(el('div','','workspace-section-head'),add(el('div'),el('span','PRACTICE','section-label'),el('h2','Your next steps')),
   btn('Practice center',()=>go('Training'),'text-action')),
  add(el('div','','workspace-cards'),
   actionTile('Daily flashcards',due?due+' cards due for review':'Explore your review queue','↻',dueReview,'tone-purple'),
   actionTile('Personal practice','A balanced session based on your answers','▷',()=>go('Coach'),'tone-mint'),
   actionTile('Mistake notebook',Object.keys(state.mistakes).length+' unresolved items','!',()=>go('Fehler'),'tone-orange')));
 const skillGrid=add(el('section','','workspace-section'),
  add(el('div','','workspace-section-head'),add(el('div'),el('span','SKILLS','section-label'),el('h2','Explore your skills')),
   btn('Skill studio',()=>go('Skill studio'),'text-action')),
  add(el('div','','skill-grid'),...focus.slice(0,4).map(s=>skillTile(s))));
 add(body,mast,add(el('section','','recall-panel'),el('span','PERSONAL ROADMAP','section-label'),el('h2','Plan your next steps'),note('Connect recent mistakes, skill evidence and scheduled reviews.'),btn('Open learning roadmap',intelligenceRoadmap,'primary')),dailyCoachEntry(),add(el('section','','recall-panel'),el('span','SMART LEARNING','section-label'),el('h2','Connect and remember'),note('Explore the grammar pathway or build a review from your learning history.'),row(btn('Smart review',()=>adaptiveRecall(),'primary'),btn('Curriculum map',()=>curriculumMap(),'subtle-button'))),add(el('div','','workspace-feature-grid'),hero,activity),missionHome(),assessmentHome(),directorCard(),
  add(el('div','','teaching-entry'),actionTile('Teaching studio','Guided explanations, worked examples and practice','§',()=>go('Teaching studio'),'tone-mint')),next,skillGrid,
  add(el('div','','workspace-bottom'),btn('Grammar lab',()=>go('Grammatik'),'workspace-shortcut'),
   btn('Word explorer',()=>go('Wörter'),'workspace-shortcut'),btn('Learning map',()=>go('Wissen'),'workspace-shortcut')),
  add(el('div','','dashboard-footer'),homeSyncStatus(),btn('Manage sync',syncPanel,'text-action')));
}
function skillTile(s){
 const b=btn('',()=>go('Skill studio'),'skill-tile');
 b.onclick=()=>{skillFocus=s.id;go('Skill studio')};
 add(b,el('span',s.icon==='words'?'Aa':s.icon==='grammar'?'§':s.icon==='audio'?'♪':s.icon==='write'?'✎':s.icon==='chat'?'↔':s.icon==='build'?'▤':'◇','skill-symbol'),
  el('strong',s.label),el('small',s.recent?s.recentCorrect+' / '+s.recent+' recent correct':'No recent assessment','st-note'));
 return b;
}
let skillFocus='Grammatik';
function skillStudio(){
 const all=StudioPath.focus(state.events),s=all.find(x=>x.id===skillFocus)||all[0],pools=coachPools(StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state));
 const pool=pools[s.id]||[],chooser=el('div','','skill-selector');
 for(const item of StudioPath.skills){
  const b=btn(item.label,()=>{skillFocus=item.id;render()},'skill-choice');
  b.setAttribute('aria-pressed',String(item.id===s.id));chooser.append(b);
 }
 const start=()=>quiz(StudioKnowledge.prioritize(pool,state).slice(0,15),{title:s.label+' practice',onDone:()=>go('Skill studio')});
 const cards=()=>reviewDeck(StudioKnowledge.prioritize(pool,state).slice(0,30).map(cardFromQuestion),s.label+' cards');
 add(body,sectionHeading('Skill studio','Choose a skill and practice at your current study level.'),levelRail(),chooser,
  add(el('section','','skill-focus-panel'),el('span',state.level+' · Focused practice','section-label'),el('h2',s.label),
   note(s.detail),note(s.recent?s.recentCorrect+' of '+s.recent+' recent assessed answers correct.':'No recent assessed answers for this skill yet.'),
   row(btn('Start focused practice',start,'primary'),pool.length?btn('Review as cards',cards):null),
   !pool.length?note('No focused exercises are available for this level yet.'):null),
  card(el('h2','Related learning tools'),row(btn('Course pathway',()=>go('Course')),btn('Grammar lab',()=>go('Grammatik')),
   btn('Word explorer',()=>go('Wörter')),btn('Personal coach',()=>go('Coach')))));
}
function dailyPlan(){
 const counts=StudioLearning.dailySummary(state.events),goal=Number.isInteger(state.dailyGoal)&&[5,10,20].includes(state.dailyGoal)?state.dailyGoal:10;
 const total=Object.values(counts).reduce((a,b)=>a+b,0),streak=StudioLearning.streak(state.events);
 let progress=el('progress');progress.max=goal;progress.value=Math.min(total,goal);progress.setAttribute('aria-label','Daily practice goal');
 let select=el('select');select.setAttribute('aria-label','Daily goal');
 [5,10,20].forEach(n=>{let o=el('option',n+' activities');o.value=String(n);select.append(o)});select.value=String(goal);
 select.onchange=()=>{state.dailyGoal=Number(select.value);save();render()};
 return card(el('h2','Daily learning plan'),note(total+' / '+goal+' activities today · '+streak+' day streak'),progress,
  row(btn('Start guided session',()=>go('Coach'),'primary'),select),
  note('Practise words, article cases and grammar with extra attention to your mistakes.'));
}
function smartPlan(){
 const recommendation=StudioAtlas.recommendations(state.level,state)[0];if(!recommendation)return null;
 const n=recommendation.foundation||recommendation.node;
 return card(el('h2','Recommended next step'),el('strong',n.level+' · '+n.title),note(recommendation.reason),
  row(btn('Study competency',()=>atlasDetail(n),'primary'),btn('Adaptive review',()=>atlasSession(state.level,false)),btn('Learning map',()=>go('Wissen'))));
}
function contextualCases(){
 const pool=[];
 for(const w of levelWords()){
  if(w.type!=='n')continue;
  const f=LexiconStudio.nounForms(w);if(!f)continue;
  for(const number of ['singular','plural'])if(f[number]){
   for(let i=0;i<4;i++){let q=StudioLearning.caseExercise(w,f,number,i);if(q)pool.push(q)}
  }
 }
 return pool;
}
function guidedSession(){
 const grammar=GrammarStudio.chapters.filter(g=>g.level===state.level).map(g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:StudioReview.explanations[Number(g.id.slice(5))]||g.rule}));
 const choose=(pool,n)=>StudioKnowledge.prioritize(pool,state).slice(0,n);
 const weak=Object.values(state.mistakes).map(m=>resolveQuestion(m.skill,m.id)).filter(Boolean);
 const reading=DATA.reading.filter(r=>r.level===state.level).map(readQuestion);
 const workbook=StudioWorkbook.units.filter(u=>u.level===state.level).flatMap(u=>u.questions);
 const courseQuestions=StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state).questions;
 const recommended=StudioKnowledge.recommendedTopics(GrammarStudio.chapters,state)[0];
 const focus=recommended?StudioKnowledge.questions(recommended.foundation||recommended.topic,GrammarStudio.chapters).filter(q=>q.level===state.level):grammar;
 const qs=[...choose(weak,3),...choose(levelWords().map(questionWord),3),...choose(contextualCases(),2),...choose(focus.length?focus:grammar,3),...choose(reading,1),...StudioCourse.practiceOrder(courseQuestions,state).slice(0,3),...choose(workbook,1)];
 if(qs.length)quiz(shuffle([...new Map(qs.map(q=>[q.skill+'|'+q.id,q])).values()]));else alert('No exercises available for this level.');
}
function caseSession(){
 const qs=StudioKnowledge.prioritize(contextualCases(),state).slice(0,12);
 if(qs.length)quiz(qs);else alert('No verified noun forms available at this level.');
}
function homeSyncStatus(){
 let n=note(sessionProfile?syncStatus:'Melde dich mit einem Profil an, um Fortschritt zu sichern.');n.id='home-sync-status';return n;
}
function vocabularyRoutes(onChoose){
 const evidence=new Map();
 for(const e of state.events||[])if(e.skill==='Wort'&&e.mode!=='review'&&e.mode!=='self-practice')evidence.set(e.id,!!e.ok);
 const pool=levelWords(),routes=StudioLearning.themes.map(t=>{
  const ws=pool.filter(w=>t.words.includes(w.de)),due=ws.filter(w=>state.cards[w.id]?.due<=Date.now()).length;
  const seen=ws.filter(w=>evidence.has(w.id)).length,weak=ws.filter(w=>evidence.get(w.id)===false).length;
  return {t,ws,due,seen,weak,score:due*3+weak*4+(ws.length-seen)/Math.max(1,ws.length)};
 }).filter(r=>r.ws.length).sort((a,b)=>b.score-a.score);
 const panel=el('section','','vocab-routes'),grid=el('div','','vocab-route-grid');
 add(panel,el('span','CONNECTED VOCABULARY','section-label'),el('h2','Explore by situation'),note('Topics are ranked using your due cards and recent answers.'));
 for(const {t,ws,due,seen,weak} of routes.slice(0,6)){
  const b=btn('',()=>onChoose(t.id),'vocab-route');
  add(b,el('strong',t.title),note(ws.length+' words · '+due+' due · '+weak+' recent errors'),
   progressBar(Math.round(100*seen/ws.length),t.title+' assessed words'));grid.append(b);
 }
 panel.append(grid);return panel;
}
function vocab(){
 let search=el('input');search.placeholder='Search German or English';search.type='search';search.setAttribute('aria-label','Search vocabulary');let list=el('div','','st-list word-grid'),count=note(''),only=false,limit=60,translations=true,allLevels=false,reviewOnly=false;
 let category=el('select');category.setAttribute('aria-label','Word category');
 [['','All parts of speech'],['der','Masculine nouns · der'],['die','Feminine nouns · die'],['das','Neuter nouns · das'],['n','All nouns'],['vblex','Verbs'],['adj','Adjectives'],['adv','Adverbs'],['pr','Prepositions'],['pron','Pronouns'],['det','Determiners'],['conj','Conjunctions'],['other','Other words']].forEach(([v,t])=>{let o=el('option',t);o.value=v;category.append(o)});
 let theme=el('select');theme.setAttribute('aria-label','Vocabulary theme');[['','All themes'],...StudioLearning.themes.map(t=>[t.id,t.title])].forEach(([v,t])=>{let o=el('option',t);o.value=v;theme.append(o)});
 category.onchange=theme.onchange=()=>{limit=60;draw()};
 const colorFilters=el('div','','word-color-filters');
 colorFilters.setAttribute('aria-label','Filter vocabulary by word color');
 for(const [value,label,color] of [['der','der','gender-m'],['die','die','gender-f'],['das','das','gender-n'],['vblex','Verbs','verb-color'],['','All words','other-color']]){
  const b=btn(label,()=>{category.value=value;limit=60;draw();colorState()},'word-chip '+color);
  b.dataset.category=value;colorFilters.append(b)
 }
 function colorState(){for(const b of colorFilters.children)b.setAttribute('aria-pressed',String(b.dataset.category===category.value))}
 category.onchange=()=>{limit=60;draw();colorState()};colorState();

 let allLevelButton=btn('All levels',()=>{allLevels=!allLevels;allLevelButton.textContent=allLevels?'Current level':'All levels';allLevelButton.setAttribute('aria-pressed',String(allLevels));limit=60;draw()});allLevelButton.setAttribute('aria-pressed','false');
 let filter=btn('★ Gemerkte',()=>{only=!only;filter.textContent=only?'Alle Wörter':'★ Gemerkte';limit=60;draw()});
 let reviewFilter=btn('Needs review',()=>{reviewOnly=!reviewOnly;reviewFilter.setAttribute('aria-pressed',String(reviewOnly));limit=60;draw()},'subtle-button');reviewFilter.setAttribute('aria-pressed','false');
 let trans=btn('Englisch ausblenden',()=>{translations=!translations;trans.textContent=translations?'Englisch ausblenden':'Englisch anzeigen';draw()});
 let more=btn('Mehr anzeigen',()=>{limit+=60;draw()});
 function draw(){
  const idx=reviewOnly?StudyDirector.index(state):null;
  let q=norm(search.value),selectedTheme=StudioLearning.themes.find(t=>t.id===theme.value),a=(allLevels||only?studyWords():levelWords()).filter(w=>(!reviewOnly||(()=>{const a=StudyDirector.assess({skill:'Wort',id:w.id},state,idx);return a.mistake||a.due||a.hard})())&&(!only||state.saved[w.id])&&(!q||norm(wordName(w)+' '+w.en).includes(q))&&(!category.value||StudioLearning.matchesCategory(w,category.value))&&(!selectedTheme||selectedTheme.words.includes(w.de)));
  count.textContent=a.length+' results';list.replaceChildren();
  a.slice(0,limit).forEach(w=>{
   let star=btn(state.saved[w.id]?'★':'☆',e=>{e.stopPropagation();if(state.saved[w.id])state.saved[w.id]=false;else state.saved[w.id]=true;save();draw()});
   star.setAttribute('aria-label','Wort merken');let open=btn(wordName(w),()=>wordDetail(w),'word-open');
   let forms=w.type==='n'?LexiconStudio.nounForms(w):null;
   let hint=forms?'Nomen · '+(forms.plural?'Plural: '+forms.plural[0].slice(1).join(' '):'Kasus und Artikel'):typeName(w.type);
   let item=add(el('div','','st-item word-tile '+wordColor(w)),add(el('div'),el('span',w.level+' · '+typeName(w.type),'word-tile-label'),open,translations?el('p',w.en,'word-tile-meaning'):null,note(hint),reviewBadge(state.cards[w.id])),star);
   const connections=btn('Connections',e=>{e.stopPropagation();networkExplorer('word',w.id)},'word-connect');
   add(item.children[0],connections);
   item.onclick=()=>wordDetail(w);open.onclick=e=>{e.stopPropagation();wordDetail(w)};list.append(item);
  });
  more.hidden=a.length<=limit;
 }
 search.oninput=()=>{limit=60;draw()};
 const controls=add(el('section','','vocab-control-panel'),el('span','WORD EXPLORER','section-label'),el('h1','Vocabulary workspace'),
  note('Search, filter and open a word to explore its forms and lesson connections.'),search,
  add(el('div','','vocab-filters'),levelSelect(),allLevelButton,category,theme),colorFilters,row(filter,reviewFilter,trans,btn('Artikel & Fälle',articleReference)));
 add(body,controls,vocabularyRoutes(id=>{theme.value=id;allLevels=false;allLevelButton.textContent='All levels';allLevelButton.setAttribute('aria-pressed','false');limit=60;draw();search.scrollIntoView({block:'start'})}),
  row(btn('Full dictionary',dictionaryDialog,'primary'),btn('Extended vocabulary',vocabularyExtension),btn('Personal word deck',personalDeck),btn('Level expressions',expressionLibrary)),count,list,more);draw();
}
let vocabularyExtensionPromise=null,vocabularyExtensionIndex=new Map();
function loadVocabularyExtension(){
 if(!vocabularyExtensionPromise){
  vocabularyExtensionPromise=Promise.resolve().then(()=>fetch(StudioAssets.asset('./data/vocabulary-extension.json')))
   .then(r=>{if(!r.ok)throw Error('Vocabulary extension unavailable');return r.json()})
   .then(rows=>{
    const words=StudioVocabularyExtension.index(rows,StudioDictionary);
    vocabularyExtensionIndex=new Map(words.map(w=>[w.id,w]));return words;
   }).catch(e=>{vocabularyExtensionPromise=null;throw e});
 }
 return vocabularyExtensionPromise;
}
function vocabularyExtension(){
 const d=el('dialog','','grammar-dialog dictionary-dialog'),list=el('div','','st-list'),status=note('Loading vocabulary …');
 const query=el('input');query.type='search';query.placeholder='Search German or English';query.setAttribute('aria-label','Search extended vocabulary');
 function select(label,entries){const s=el('select');s.setAttribute('aria-label',label);
  for(const [v,t] of entries){const o=el('option',t);o.value=v;s.append(o)}s.value=entries[0][0];return s}
 const topic=select('Topic',[['','All topics'],...StudioVocabularyExtension.topics.map(t=>[t,t])]);
 const type=select('Word type',[['','All word types'],['n','Nouns'],['vblex','Verbs'],['adj','Adjectives'],['adv','Adverbs']]);
 const band=select('Frequency',[['all','All ranks'],...StudioVocabularyExtension.bands.slice(1)]);
 const order=select('Order',[['frequency','Source frequency'],['review','Due and difficult first']]);
 let words=null,offset=0,result=[],total=0,timer;
 const prev=btn('Previous',()=>{offset=Math.max(0,offset-40);draw()});
 const next=btn('Next page',()=>{offset+=40;draw()});
 const practice=btn('Practice matching words',()=>{
  if(result.length){d.close();reviewDeck(result.slice(0,20).map(wordCard),'Extended vocabulary',{ordered:true})}
 },'primary');
 function draw(){
  if(!words)return;
  const found=StudioVocabularyExtension.browse(words,{query:query.value,topic:topic.value,type:type.value,band:band.value,
   order:order.value,cards:state.cards,events:state.events,offset,limit:40});
  result=found.items;total=found.total;list.replaceChildren();
  status.textContent=total.toLocaleString()+' matches · '+(total?offset+1:0)+'–'+Math.min(offset+40,total);
  prev.disabled=offset===0;next.disabled=offset+40>=total;practice.disabled=!result.length;
  for(const w of result){
   const open=()=>{d.close();wordDetail(w)};
   list.append(card(row(btn(wordName(w),open,'word-open'),btn('Practice',()=>{
    d.close();reviewDeck([wordCard(w)],'Vocabulary practice',{ordered:true});
   },'subtle-button')),note(w.en),note(typeName(w.type)+' · Source rank '+w.rank.toLocaleString()+(w.tags.length?' · '+w.tags.join(' · '):''))));
  }
 }
 const reset=()=>{offset=0;draw()};
 query.oninput=()=>{clearTimeout(timer);timer=setTimeout(reset,160)};
 topic.onchange=type.onchange=band.onchange=order.onchange=reset;
 add(d,row(el('h2','Extended vocabulary'),btn('Close',()=>d.close())),
  note('Explore additional dictionary entries by topic and source frequency. Tags are suggested from English glosses. Frequency is not a CEFR level.'),
  query,row(topic,type,band,order),status,row(practice,prev,next),list);
 loadVocabularyExtension().then(x=>{words=x;draw()}).catch(()=>{status.textContent='Vocabulary could not be loaded. Reopen to retry.'});
 d.addEventListener('close',()=>{clearTimeout(timer);d.remove()},{once:true});document.body.append(d);d.showModal();
}
function grammarContrasts(){
 const d=el('dialog','','grammar-dialog dictionary-dialog'),list=el('div','','st-list');
 const level=el('select');level.setAttribute('aria-label','Contrast lesson level');
 for(const l of [...DATA.levels,'All levels']){const o=el('option',l);o.value=l;level.append(o)}level.value=state.level;
 function draw(){
  list.replaceChildren();
  for(const r of StudioGrammarContrasts.rows){
   const topic=StudioSyllabus.find(r[0]);if(!topic||(level.value!=='All levels'&&topic.level!==level.value))continue;
   const examples=el('div','','daily-example');examples.hidden=true;
   for(const [de,en] of [r[3],r[4]])examples.append(add(el('div'),el('strong',de),note(en)));
   const q=StudioGrammarContrasts.question(r[0],StudioSyllabus);
   list.append(card(el('span',topic.level+' · '+topic.domain,'section-label'),el('h3',r[1]),note(r[2]),
    row(btn('Show examples',()=>{examples.hidden=!examples.hidden}),btn('Open grammar topic',()=>{d.close();openSyllabus(r[0])})),examples,
    btn('Check understanding',()=>{d.close();quiz([q],{title:r[1],onDone:grammarContrasts})},'primary')));
  }
 }
 level.onchange=draw;
 add(d,row(el('h2','Grammar contrast studio'),btn('Close',()=>d.close())),
  note('Compare related forms in context, then check your understanding. Each lesson links to its full grammar topic.'),level,list);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}

let dictionaryPromise=null;
function expressionLibrary(){
 const d=el('dialog','','grammar-dialog dictionary-dialog'),list=el('div','','st-list'),query=el('input'),level=el('select');query.type='search';query.placeholder='Search German or English expression';
 for(const l of [...DATA.levels,'All levels']){const o=el('option',l);o.value=l;level.append(o)}level.value=state.level;
 function draw(){
  list.replaceChildren();const pool=level.value==='All levels'?StudioExtension.modules:StudioExtension.forLevel(level.value);
  for(const m of pool)for(const [de,en] of m.glossary)if(norm(de+' '+en).includes(norm(query.value))){list.append(card(el('strong',de),note(en+' · '+m.level),row(btn('Save',()=>saveStudyText(de,en),'primary'),btn('Listen',()=>speakWord(de)),btn('Study in lesson',()=>{d.close();openExtension(m)}),aiButton('Expression in context',de+' — '+en+'\n'+m.text))))}
 }
 query.oninput=level.onchange=draw;add(d,row(el('h2','Contextual vocabulary'),btn('Close',()=>d.close())),row(level,query),list);draw();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function personalDeck(){
 const list=Object.values(state.customWords||{});
 if(!list.length){alert('Add words from the full dictionary first.');return}
 let d=el('dialog','','grammar-dialog topic-dialog');
 add(d,row(el('h2','Personal word deck'),btn('Schließen',()=>d.close())),
  btn('Practice deck',()=>{d.close();reviewDeck(list.map(wordCard),'Personal word deck')},'primary'));
 for(const w of list)d.append(btn(wordName(w)+' · '+w.en,()=>{d.close();wordDetail(w)},'grammar-tile'));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function ensureReference(w){
 if(w.level!=='Reference')return true;
 if(state.customWords?.[w.id])return true;
 if(!StudioDictionary.validWord(w)){alert('This reference entry cannot be stored in a study deck.');return false}
 if(Object.keys(state.customWords||{}).length>=1000){alert('Personal deck limit reached.');return false}
 state.customWords||={};state.customWords[w.id]=w;save();return true;
}
// Save exact selected text, using a known word when possible. Unknown phrases
// require a learner-confirmed meaning before becoming a synced flashcard.
function saveStudyText(text,meaning=''){
 text=text.trim().slice(0,160);
 if(!text)return;
 const existing=studyWords().find(w=>(norm(wordName(w))===norm(text)||norm(w.de)===norm(text))&&(!meaning||norm(w.en)===norm(meaning)));
 const d=el('dialog','','grammar-dialog selection-sheet'),status=note('');
 if(existing){
  state.saved[existing.id]=true;save();
  add(d,row(el('h2','Saved to vocabulary'),btn('Close',()=>d.close())),el('strong',wordName(existing)),note(existing.en),btn('Study word',()=>{d.close();wordDetail(existing)},'primary'));
 }else{
  const translation=el('textarea');translation.value=meaning;translation.placeholder='Enter or confirm the English meaning';translation.maxLength=4000;
  add(d,row(el('h2','Save phrase'),btn('Close',()=>d.close())),el('p',text,'context-excerpt'),translation,note('Your confirmed translation becomes a personal flashcard and syncs with your private profile.'),btn('Save flashcard',()=>{
   if(!translation.value.trim()){status.textContent='Enter a meaning first.';return}
   const w=StudioDictionary.studyWord({de:text,type:'phrase',article:'',senses:[translation.value.trim()]});
   if(ensureReference(w)){state.saved[w.id]=true;save();d.close()}
  },'primary'),status);
 }
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function savedGrammar(){
 const items=GrammarStudio.chapters.filter(g=>state.saved['grammar:'+g.id]);const d=el('dialog','','grammar-dialog');
 add(d,row(el('h2','Saved grammar'),btn('Close',()=>d.close())),note(items.length?items.length+' bookmarked lessons':'Select text or open a grammar lesson to bookmark a rule.'));
 if(items.length)add(d,row(btn('Review flashcards',()=>{d.close();reviewDeck(items.map(g=>cardFromQuestion(resolveQuestion('Grammatik',g.id))),'Saved grammar')},'primary'),btn('Practice',()=>{d.close();quiz(items.map(g=>resolveQuestion('Grammatik',g.id))) })));
 for(const g of items)add(d,card(el('strong',g.level+' · '+g.title),note(g.rule),sentenceText(g.example,'st-output'),row(aiButton('Saved grammar',g.title+' · '+g.rule+' · '+g.example),btn('Remove bookmark',()=>{state.saved['grammar:'+g.id]=false;save();d.close();savedGrammar()}))));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function translateSelection(text,context=[],sentence=''){
 const matches=localLookup(text,context),d=el('dialog','','grammar-dialog selection-sheet lookup-dialog'),results=el('div','','lookup-results'),status=note('');
 const shown=new Set();
 function offer(m){const k=m.meaning+'|'+(m.word?.type||'');if(shown.has(k))return;shown.add(k);results.append(add(el('article','','lookup-meaning'),el('span',m.source,'resource-kind'),el('strong',m.meaning),m.word?note(wordName(m.word)+' · '+typeName(m.word.type)):null,row(btn('Save flashcard',()=>{if(m.word){if(ensureReference(m.word)){state.saved[m.word.id]=true;save();status.textContent='Saved to your vocabulary.'}}else saveStudyText(text,m.meaning)},'primary'),m.word?btn('Word details',()=>{d.close();wordDetail(m.word)}):null)))}
 matches.forEach(offer);
 const fallback=el('div','','lookup-breakdown');
 if(!matches.length){status.textContent='Looking for an exact dictionary entry…';loadDictionary().then(index=>{
  if(!d.open)return;const cleaned=StudioDictionary.browse(index,{query:text,limit:40}).items.filter(w=>StudioExperience.key(w.de)===StudioExperience.key(text)||StudioExperience.key(w.article+' '+w.de)===StudioExperience.key(text));
  cleaned.forEach(w=>offer({meaning:w.senses.join('; '),word:StudioDictionary.studyWord(w),source:'Full dictionary entry'}));
  status.textContent=shown.size?'Dictionary meanings; choose the sense that fits your context.':'No exact phrase translation found. Individual words below are not a sentence translation.';
  if(!shown.size)for(const token of [...new Set(StudioExperience.tokens(text))].slice(0,16)){const m=localLookup(token)[0],dict=StudioDictionary.search(index,token,8).find(w=>StudioExperience.key(w.de)===StudioExperience.key(token));if(m||dict)fallback.append(add(el('div','','lookup-token-row'),btn(token,()=>translateSelection(token),'subtle-button'),note(m?.meaning||dict.senses.join('; '))))}
 }).catch(()=>{status.textContent='Full dictionary unavailable; try again or use the optional local tutor.'})}else status.textContent='Meanings are reference senses, not a contextual sentence translation.';
 const grammarForms=el('section','','word-inspector');
 const forms=linkedForms(text,sentence);
 if(forms.length){
  add(grammarForms,el('h3','Form & grammar'),note('Possible analyses. Choose the one that fits the sentence.'));
  for(const f of forms){
   const chart=StudioGrammarLab.byId.get(f.chart),entry=add(el('div','','form-result'),el('strong',f.word?wordName(f.word):f.form||text),note(f.role));
   if(f.word)entry.append(btn('Word details',()=>{d.close();wordDetail(f.word)},'subtle-button'));
   if(chart)entry.append(btn(chart.title,()=>{d.close();openLabChart(chart.id)},'lab-link'));
   grammarForms.append(entry);
  }
 }
 const ai=el('details','','lookup-ai');add(ai,el('summary','Optional local AI · contextual translation'),tutorPanel({mode:'Übersetzen',topic:'Selected text',text,auto:false}));
 add(d,row(el('h2','Translate selection'),btn('Close',()=>d.close())),el('p',text,'context-excerpt'),row(btn('Listen',()=>speakWord(text),'subtle-button'),btn('Link grammar',()=>linkGrammar(text),'subtle-button'),btn('Full dictionary',()=>dictionaryDialog(text),'subtle-button')),results,status,grammarForms,fallback,btn('Save your own meaning',()=>saveStudyText(text),'subtle-button'),ai);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function linkGrammar(text,ids=[],context=null){
 const selected=localLookup(text);const fromContext=context?atlasGraph.linkedCompetencies('lesson:'+(context.id||context.unitId)).flatMap(n=>n.grammar):[];ids=[...new Set([...ids,...fromContext,...selected.flatMap(m=>m.word?atlasGraph.wordInfo(m.word).competencies.flatMap(n=>n.grammar):[])])];
 const d=el('dialog','','grammar-dialog selection-sheet'),select=el('select'),status=note('');
 const levels=[...GrammarStudio.chapters].sort((a,b)=>Number(ids.includes(b.id))-Number(ids.includes(a.id))||Number(b.level===state.level)-Number(a.level===state.level));
 for(const g of levels){const o=el('option',g.level+' · '+g.title);o.value=g.id;select.append(o)}
 const preview=el('div');function draw(){const g=GrammarStudio.chapters.find(g=>g.id===select.value)||levels[0];preview.replaceChildren(note(g.rule),sentenceText(g.example,'st-output'))}select.onchange=draw;draw();
 add(d,row(el('h2','Connect to grammar'),btn('Close',()=>d.close())),el('p',text,'context-excerpt'),note('Suggested rules use known word forms and lesson connections. Choose the rule that fits your actual sentence.'),select,preview,row(btn('Bookmark grammar',()=>{state.saved['grammar:'+select.value]=true;save();status.textContent='Grammar bookmark saved.'},'primary'),btn('Save example as flashcard',()=>saveStudyText(text))),status);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
let selectionBar=null,selectionTimer=null;
function hideSelection(){selectionBar?.remove();selectionBar=null}
function selectionTools(){
 const sel=window.getSelection?.();if(!sel||sel.isCollapsed||!sel.rangeCount){hideSelection();return}
 const text=sel.toString().trim();if(!text||text.length>1000){hideSelection();return}
 const anchor=sel.getRangeAt(0).commonAncestorContainer;
 const parent=anchor.nodeType===1?anchor:anchor.parentElement;
 if(!parent||parent.closest('input,textarea,select,#profile-dialog,.sync-dialog,.selection-toolbar')||(!body.contains(parent)&&!parent.closest('dialog.grammar-dialog'))){hideSelection();return}
 // Limit to learning content and avoid account, backup and sync pages.
 if(!activeQuiz&&['More','Fortschritt','Quellen','Start'].includes(page)&&!parent.closest('dialog.grammar-dialog:not(.selection-sheet)')){hideSelection();return}
 if(parent.closest('#profile-dialog,.sync-dialog')||parent.closest('dialog')?.querySelector('input[type=password]')){hideSelection();return}
 if(selectionBar?.dataset.text===text)return;
 hideSelection();const bar=el('div','','selection-toolbar');bar.dataset.text=text;selectionBar=bar;
 function act(fn){return ()=>{hideSelection();sel.removeAllRanges();fn()}}
 bar.addEventListener('pointerdown',e=>e.preventDefault());
 add(bar,el('small',text.length>72?text.slice(0,72)+'…':text),row(btn('Translate',act(()=>translateSelection(text)),'primary'),btn('Grammar',act(()=>contextualTutor('Grammar of selection',text,'Erklären','Explain the grammar and usage of this text.'))),btn('Examples',act(()=>contextualTutor('More examples',text,'Erklären','Give three natural examples using this expression with English meanings.'))),btn('Save word',act(()=>{const exact=localLookup(text)[0];saveStudyText(text,exact?.meaning||'')})),btn('Link rule',act(()=>linkGrammar(text))),btn('Listen',act(()=>speakWord(text))),btn('×',hideSelection)));
 (parent.closest('dialog[open]')||document.body).append(bar);
}
document.addEventListener('selectionchange',()=>{clearTimeout(selectionTimer);selectionTimer=setTimeout(selectionTools,180)});
function loadDictionary(){return dictionaryPromise||=(fetch(StudioAssets.asset('./sources/apertium-eng-deu.eng-deu.dix')).then(r=>{if(!r.ok)throw Error('Dictionary unavailable');return r.text()}).then(StudioDictionary.parseSource).then(StudioDictionary.index).catch(e=>{dictionaryPromise=null;throw e}))}
function dictionaryDialog(initialQuery=''){
 let d=el('dialog','','grammar-dialog topic-dialog dictionary-dialog'),input=el('input'),status=note('Loading reference …'),list=el('div','','st-list');
 input.type='search';input.placeholder='Search German or English';input.disabled=true;input.value=initialQuery;
 let filter=el('select');filter.setAttribute('aria-label','Reference category');
 [['','All entries'],['n','Nouns'],['der','Masculine nouns · der'],['die','Feminine nouns · die'],['das','Neuter nouns · das'],['vblex','Verbs'],['adj','Adjectives'],['adv','Adverbs'],['pr','Prepositions'],['pron','Pronouns'],['conj','Conjunctions']].forEach(([v,t])=>{let o=el('option',t);o.value=v;filter.append(o)});
 let offset=0,index=null,result=[];const perPage=60;
 const prev=btn('Previous',()=>{offset=Math.max(0,offset-perPage);draw()}),next=btn('Next page',()=>{offset+=perPage;draw()});
 const practice=btn('Review these words',()=>{const deck=result.slice(0,20).map(StudioDictionary.studyWord).filter(ensureReference);if(deck.length){d.close();reviewDeck(deck.map(wordCard),'Reference flashcards')}},'primary');
 add(d,row(el('h2','Full dictionary'),btn('Schließen',()=>d.close())),note('Browse every available German–English reference entry. The full reference is not CEFR-graded.'),input,row(filter,practice),status,row(prev,next),list);
 function draw(){
  list.replaceChildren();if(!index)return;
  const found=StudioDictionary.browse(index,{query:input.value,category:filter.value,offset,limit:perPage});result=found.items;
  status.textContent=found.total.toLocaleString()+' entries · '+(found.total?offset+1:0)+'–'+Math.min(offset+perPage,found.total);prev.disabled=offset===0;next.disabled=offset+perPage>=found.total;practice.disabled=!result.length;
  result.forEach(entry=>{const w=StudioDictionary.studyWord(entry),added=!!state.customWords?.[w.id];
   list.append(card(row(btn(wordName(w),()=>{d.close();wordDetail(w)},'word-open'),btn(added?'In deck':'Add to deck',()=>{if(ensureReference(w))draw()},added?'':'primary')),note(typeName(w.type)+' · '+w.en)));
  });
 }
 let timer;input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{offset=0;draw()},160)};filter.onchange=()=>{offset=0;draw()};
 loadDictionary().then(x=>{index=x;input.disabled=false;draw()}).catch(()=>{status.textContent='Dictionary unavailable. Reopen to retry.'});
 d.addEventListener('close',()=>{clearTimeout(timer);d.remove()},{once:true});document.body.append(d);d.showModal();
}
function articleReference(){
 let t=GrammarStudio.tables.find(x=>x.id==='bestimmt'),d=el('dialog','','grammar-dialog');
 add(d,row(el('h2','Der · die · das'),btn('Schließen',()=>d.close())),note('Bestimmte Artikel in allen vier Fällen.'));
 let wrap=el('div','','table-scroll'),table=el('table'),head=el('tr');t.cols.forEach(c=>head.append(el('th',c)));table.append(add(el('thead'),head));
 let tb=el('tbody');t.rows.forEach(r=>{let tr=el('tr');r.forEach(v=>tr.append(el('td',v)));tb.append(tr)});table.append(tb);wrap.append(table);d.append(wrap);
 let qs=t.rows.flatMap((r,i)=>r.slice(1).map((_,j)=>GrammarStudio.tableQuestion('table:bestimmt:'+i+':'+j)));
 d.append(row(btn('Karteikarten',()=>formFlash(qs),'primary'),btn('Übung',()=>{d.close();quiz(shuffle(qs))})));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function typeName(type){return ({n:'Nomen',vblex:'Verb',adj:'Adjektiv',adv:'Adverb',pr:'Präposition',pron:'Pronomen',det:'Begleiter',conj:'Konjunktion',phrase:'Phrase'})[type]||'Wort'}
function formQuestions(w){
 let f=w.type==='n'?LexiconStudio.nounForms(w):null;if(!f)return [];
 if(!f.singular&&!f.plural)return LexiconStudio.caseNames.map((c,i)=>({skill:'Wortformen',id:'form|'+encodeURIComponent(w.id)+'|article|'+i,prompt:w.de+' · '+c+'\nErgänze den bestimmten Artikel.',answer:f.articles[i],hint:f.articles[i]}));
 return ['singular','plural'].flatMap(num=>f[num]?f[num].map((r,i)=>({skill:'Wortformen',id:'form|'+encodeURIComponent(w.id)+'|'+num+'|'+i,
 prompt:w.de+' · '+(num==='singular'?'Singular':'Plural')+' · '+r[0]+'\nErgänze den bestimmten Artikel: ___ '+r[2],
 answer:r[1],hint:r[1]+' '+r[2]})):[]);
}
function wordDetail(w){
 const d=el('dialog','','grammar-dialog word-dialog '+wordColor(w));
 const overview=el('div','','study-pane'),forms=el('div','','study-pane'),practice=el('div','','study-pane'),connections=el('div','','study-pane');
 let content=overview;
 add(d,row(el('h2',wordName(w)),btn('Schließen',()=>d.close())));
 add(content,note(w.level+' · '+typeName(w.type)),w.tags?.length?note('Suggested topics: '+w.tags.join(' · ')):null,row(reviewBadge(state.cards[w.id]),note(niceInterval(state.cards[w.id]))),w.example?sentenceText(w.example,'word-example'):null);
 add(content,btn('Learn step by step',()=>{d.close();guidedWord(w)},'subtle-button'));
 let meaning=el('p','English · '+w.en,'translation');
 add(content,meaning,row(btn('Practice word',()=>{if(ensureReference(w)){d.close();flash([w])}},'primary'),
  btn('Explore connections',()=>{d.close();networkExplorer('word',w.id)},'network-shortcut')));
 content=forms;add(content,el('h3','Word forms'));
 function table(title,rows,headers){
  if(!rows)return;
  let wrap=el('div','','table-scroll'),t=el('table'),h=el('tr');headers.forEach(x=>h.append(el('th',x)));t.append(add(el('thead'),h));
  let tb=el('tbody');rows.forEach(r=>{let tr=el('tr');r.forEach(x=>tr.append(el('td',x)));tb.append(tr)});t.append(tb);wrap.append(t);add(content,el('h3',title),wrap);
 }
 let f=w.type==='n'?LexiconStudio.nounForms(w):null;
 if(f){
  if(f.singular)table('Singular',f.singular.map(r=>[r[0],r[1]+' '+r[2]]),['Kasus','Form']);
  else table('Artikel im Singular',LexiconStudio.caseNames.map((c,i)=>[c,f.articles[i]]),['Kasus','Artikel']);
  if(f.plural)table('Plural',f.plural.map(r=>[r[0],r[1]+' '+r[2]]),['Kasus','Form']);
  else content.append(note('Die Pluralform ist für dieses Wort nicht hinterlegt.'));
 }
 let v=StudioWordLinks.regularVerb(w)||LexiconStudio.verbForms(w);
 if(v){
  table('Präsens',v.present,['Person','Form']);if(v.pastRows)table('Präteritum',v.pastRows,['Person','Form']);
  add(content,note('Präteritum (ich): '+v.past+' · Perfekt: '+v.aux+' + '+v.participle));
  const verbQs=StudioWordLinks.verbQuestions(w,LexiconStudio,StudioGrammarLab);
  if(verbQs.length)add(content,row(btn('Practice conjugation',()=>{if(ensureReference(w)){d.close();quiz(verbQs,{title:w.de})}},'primary'),
   btn('Conjugation cards',()=>{if(ensureReference(w)){d.close();reviewDeck(verbQs.map(cardFromQuestion),w.de)}})));
 }
 if(!f&&!v)add(content,note('No inflection table is available for this entry.'));
 content=practice;add(content,el('h3','Practice this word'),
  add(el('section','','reference-action-strip'),reviewBadge(state.cards[w.id]),note(niceInterval(state.cards[w.id]))));
 let qs=formQuestions(w);
 add(content,row(btn('Anhören',()=>speakWord(w.de)),btn('Wortkarte üben',()=>{if(ensureReference(w)){d.close();flash([w])}},'primary'),
 qs.length?btn('Kasus üben',()=>{if(ensureReference(w)){d.close();quiz(shuffle(qs))}}):null,
 qs.length?btn('Kasus-Karteikarten',()=>{if(ensureReference(w)){d.close();formFlash(qs)}}):null,
 btn('Reverse card',()=>{if(ensureReference(w)){d.close();reviewDeck([cardFromQuestion({...questionWord(w),skill:'Schreiben'})],'Writing flashcards')}}),
 w.level==='Reference'?btn('Save to personal deck',()=>ensureReference(w)):null,
 aiButton('Word and usage',wordName(w)+' — '+w.en+'; '+(w.example||''),d)));
 content=connections;add(content,el('h3','Grammar connections'),wordGrammarLinks(w,()=>d.close()),btn('Follow example links in curriculum',()=>{d.close();curriculumMap(null,w.id)},'subtle-button'));
 const neighbors=StudioLearning.themes.filter(t=>t.words.includes(w.de)).flatMap(t=>StudioLearning.themeWords(t,words))
  .filter(x=>x.id!==w.id&&x.level===w.level);
 const relatedWords=[...new Map(neighbors.map(x=>[x.id,x])).values()].slice(0,8);
 if(relatedWords.length)add(content,el('h3','Words in the same topics'),row(...relatedWords.map(x=>btn(wordName(x),()=>{d.close();wordDetail(x)},'word-chip '+wordColor(x)))));
 add(content,networkStrip('Explore this word','Follow examples and related words across the course.',[btn('Open learning network',()=>{d.close();networkExplorer('word',w.id)},'network-shortcut')]));
 const metadata=atlasGraph.wordInfo(w);add(content,el('h3','Learning connections'),add(el('div','','atlas-tags'),...metadata.labels.map(t=>el('span',t,'atlas-tag'))),atlasLinks(metadata.competencies));
 if(metadata.contexts.length)add(content,el('h3','Where this written form appears'),note('Check the meaning in context; the same spelling can have different senses.'),...metadata.contexts.map(({node,relation})=>add(el('div','','atlas-context-link'),note(relation+' · '+node.level),btn(node.title,()=>{d.close();openAtlasResource(node)},'atlas-link'))));
 const related=StudioLearning.themes.filter(t=>t.words.includes(w.de));if(related.length)add(content,el('h3','Related vocabulary'),row(...related.map(t=>btn(t.title,()=>{d.close();themeDetail(t,StudioLearning.themeWords(t,words))}))));
 const connected=StudioCourse.units.filter(u=>related.some(t=>t.id===u.theme)).sort((a,b)=>Math.abs(DATA.levels.indexOf(a.level)-DATA.levels.indexOf(state.level))-Math.abs(DATA.levels.indexOf(b.level)-DATA.levels.indexOf(state.level))).slice(0,4);
 if(connected.length)add(content,el('h3','Use it in context'),row(...connected.map(u=>btn(u.level+' · '+u.title,()=>{d.close();state.level=u.level;save();openUnit(u)}))));

 add(d,layerTabs([['overview','Overview',overview],['forms','Forms',forms],['practice','Practice',practice],['connections','Connections',connections]],'overview'));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function wordColor(w){return w.article==='der'?'gender-m':w.article==='die'?'gender-f':w.article==='das'?'gender-n':w.type==='vblex'?'verb-color':'other-color'}
function cardColor(q){
 if(q.color)return q.color;
 if(q.skill==='Wort'){const w=studyWords().find(w=>w.id===q.id)||vocabularyExtensionIndex.get(q.id);if(w)return wordColor(w)}
 return ({Grammatik:'grammar-color',Wortformen:'grammar-color',Lesen:'reading-color',Hören:'listening-color',Schreiben:'writing-color',Dialog:'dialog-color',Satzbau:'grammar-color'})[q.skill]||'other-color';
}
function reviewKey(q){return q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id}
function wordCard(w){return {skill:'Wort',id:w.id,front:wordName(w),back:w.en,extra:w.example||'',color:wordColor(w),audio:w.de,level:w.level}}
function readQuestion(r){return {skill:'Lesen',id:r.id,prompt:r.text+'\n'+r.question,answer:r.answer,choices:shuffle(r.choices),hint:r.answer}}
function cardFromQuestion(q){return {...q,front:q.kind==='dialog'?q.partner+': '+q.prompt+'\nGoal: '+q.goal:q.kind==='order'?'Build the German sentence:\n'+q.prompt:q.kind==='passage'&&q.mode==='read'?q.passage+'\n\n'+q.prompt:q.prompt,back:Array.isArray(q.answer)?q.answer[0]:q.answer,extra:q.hint,color:cardColor(q)}}
function resolveQuestion(skill,id){
 const journey=StudioJourney.resolve(skill,id);if(journey)return journey;
 const production=skill==='Schreiben'?StudioProduction.find(id):null;if(production)return production;
 const diagnostic=StudioAssessment.question(skill,id);if(diagnostic)return diagnostic;
 const mission=StudioMissions.resolve(skill,id);if(mission)return mission;
 const contrast=skill==='Grammatik'&&id.startsWith('contrast:')?StudioGrammarContrasts.question(id.slice(9),StudioSyllabus):null;if(contrast)return contrast;
 const mastery=skill==='Grammatik'?StudioGrammarMastery.resolve(id):null;if(mastery)return mastery;
 const syllabus=skill==='Grammatik'?StudioSyllabus.fromQuestion(id):null;if(syllabus)return syllabus;
 const teaching=skill==='Grammatik'?StudioTeaching.find(id):null;if(teaching)return teaching;
 const lab=skill==='Grammatik'?StudioGrammarLab.question(id):null;if(lab)return lab;
 if(skill==='Grammatik'&&id.startsWith('vform:'))return StudioWordLinks.resolveVerbQuestion(id,studyWords(),LexiconStudio,StudioGrammarLab);
 const atlasQuestion=StudioAtlas.find(id);if(atlasQuestion&&atlasQuestion.skill===skill)return atlasQuestion;
 const w=studyWords().find(w=>w.id===id)||vocabularyExtensionIndex.get(id);
 if(w)return skill==='Hören'?{skill,id,prompt:'Listen and type the word.',audio:w.de,answer:[w.de,wordName(w)],hint:wordName(w)+' · '+w.en}:{...questionWord(w),skill};
 const extensionQuestion=StudioExtension.find(id);if(extensionQuestion)return extensionQuestion;
 const readerQuestion=StudioReader.find(id);if(readerQuestion)return readerQuestion;
 const missionQuestion=StudioCoach.find(id);if(missionQuestion)return missionQuestion;
 const courseQuestion=StudioCourse.find(id);if(courseQuestion)return courseQuestion;
 const wb=StudioWorkbook.find(id);if(wb)return wb;
 const r=DATA.reading.find(r=>r.id===id);if(r)return readQuestion(r);
 const g=GrammarStudio.chapters.find(g=>g.id===id);if(g)return {skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule,level:g.level};
 if(skill==='Grammatik')return GrammarStudio.tableQuestion(id);
 if(skill==='Wortformen'){let parts=id.split('|'),w=studyWords().find(x=>x.id===decodeURIComponent(parts[1]||''))||vocabularyExtensionIndex.get(decodeURIComponent(parts[1]||''));if(w){let f=LexiconStudio.nounForms(w);return StudioLearning.caseExercise(w,f,parts[2],Number(parts[3]))||formQuestions(w).find(q=>q.id===id)}}
 return null;
}
function formFlash(qs){
 reviewDeck(qs.map(q=>({...q,front:q.prompt,back:q.hint,extra:'',english:'Case practice',color:'other-color'})),'Kasus');
}
let curriculumGraphCache=null;
function curriculumGraph(){
 if(!curriculumGraphCache)curriculumGraphCache=StudioCurriculumNetwork.build(StudioSyllabus,{
  missions:StudioMissions.items,contrasts:StudioGrammarContrasts.rows,words,units:StudioCourse.units});
 return curriculumGraphCache;
}
function curriculumMap(initialId=null,wordId=null){
 const graph=curriculumGraph(),d=el('dialog','','grammar-dialog curriculum-dialog'),content=el('div','','curriculum-content');
 const index=StudioGrammarMastery.evidence(state.events);
 let selected=initialId&&graph.nodes.has(initialId)?initialId:null,level=selected?graph.nodes.get(selected).topic.level:state.level;
 let wordLinks=wordId?(graph.wordTopics.get(wordId)||[]):null;
 if(!selected&&wordLinks?.length){selected=wordLinks[0];level=graph.nodes.get(selected).topic.level}
 function choose(id){if(!graph.nodes.has(id))return;selected=id;level=graph.nodes.get(id).topic.level;draw()}
 function draw(){
  content.replaceChildren();add(content,row(el('span','CURRICULUM NETWORK','section-label'),btn('Close',()=>d.close(),'subtle-button')),
   el('h2','Connected grammar pathways'),note('Follow suggested sequences across levels. Links to examples, missions and words come from the available learning material.'));
  const selector=el('select');selector.setAttribute('aria-label','Browse grammar level');
  for(const l of DATA.levels){const o=el('option',l);o.value=l;selector.append(o)}selector.value=level;
  selector.onchange=()=>{level=selector.value;selected=null;wordLinks=null;draw()};
  const topics=[...graph.nodes.values()].filter(n=>n.topic.level===level);
  const covered=topics.filter(n=>StudioGrammarMastery.status(n.topic.id,index).kind==='retained').length;
  add(content,row(selector,note(covered+' / '+topics.length+' topics with spaced mastery evidence')));
  const picker=el('select');picker.setAttribute('aria-label','Select grammar topic');
  const placeholder=el('option','Choose a topic');placeholder.value='';picker.append(placeholder);
  for(const n of topics){const o=el('option',n.topic.title);o.value=n.topic.id;picker.append(o)}picker.value=selected||'';
  picker.onchange=()=>{if(picker.value)choose(picker.value)};content.append(picker);
  if(wordLinks!==null){
   const links=wordLinks.map(id=>graph.nodes.get(id)?.topic).filter(Boolean);
   content.append(note(links.length?'Topics containing this exact word in a syllabus example.':'No unambiguous exact example match for this word.'));
   if(links.length)content.append(row(...links.map(t=>btn(t.title,()=>choose(t.id),'subtle-button'))));
  }
  if(!selected){content.append(note('Choose a topic to see its learning links.'));return}
  const n=StudioCurriculumNetwork.view(graph,selected),t=n.topic,stat=StudioGrammarMastery.status(t.id,index);
  const panel=add(el('section','','curriculum-card'),el('span',t.level+' · '+t.domain,'section-label'),el('h3',t.title),
   note(t.rule),el('p',t.example,'teach-sentence'),note('Mastery status · '+stat.kind+' · '+stat.retained+' / 3 spaced checks'),
   row(btn('Open lesson',()=>{d.close();openSyllabus(t.id)},'primary'),
    btn('Practice this topic',()=>{d.close();quiz(StudioGrammarMastery.variants.map(v=>StudioGrammarMastery.question(t.id,v)),{title:t.title,onDone:()=>curriculumMap(t.id)})},'subtle-button')));
  if(n.strands.length)panel.append(note('Learning strands · '+n.strands.join(' · ')));
  function group(label,items){
   if(!items.length)return;
   const grid=el('div','','curriculum-grid');
   for(const x of items.slice(0,8)){
    const b=btn('',()=>choose(x.id),'curriculum-link');
    add(b,el('small',x.level+' · '+x.domain),el('strong',x.title));grid.append(b);
   }
   add(panel,el('h3',label),grid);
  }
  group('Earlier foundations',n.before);group('Next connections',n.next);
  const related=n.related.filter(x=>!n.before.some(y=>y.id===x.id)&&!n.next.some(y=>y.id===x.id));
  group('Related topics',related);
  if(n.words.length)add(panel,el('h3','Words in the example'),row(...n.words.slice(0,8).map(w=>btn(wordName(w),()=>{d.close();wordDetail(w)},'subtle-button'))));
  if(n.missions.length)add(panel,el('h3','Practice in a situation'),row(...n.missions.map(m=>btn(m.title,()=>{d.close();openMission(m.id)},'subtle-button'))));
  if(n.units.length)add(panel,el('h3','Course examples with shared words'),row(...n.units.map(u=>btn(u.level+' · '+u.title,()=>{d.close();state.level=u.level;save();openUnit(u)},'subtle-button'))));
  if(n.contrasts.length)add(panel,el('h3','Compare examples'),...n.contrasts.map(r=>{
   const detail=el('details','','teach-model');add(detail,el('summary',r[1]),note(r[2]),el('p',r[3][0]),note(r[3][1]),el('p',r[4][0]),note(r[4][1]));return detail;
  }));
  content.append(panel);
 }
 d.append(content);document.body.append(d);draw();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();d.showModal();
}
function adaptiveRecall(groups=null,initialScope='all',initialLimit=20){
 groups=groups||reviewGroups();
 const d=el('dialog','','grammar-dialog curriculum-dialog'),content=el('div','','curriculum-content');
 let scope=initialScope,limit=initialLimit;
 const mistakes=Object.values(state.mistakes).map(m=>resolveQuestion(m.skill,m.id)).filter(Boolean);
 const retests=DATA.levels.flatMap(l=>StudioGrammarMastery.retests(l,state.events,25));
 const fresh=[...StudioGrammarMastery.plan(state.level,state.events,25),...groups.fresh.slice(0,200)];
 function draw(){
  content.replaceChildren();
  add(content,row(el('span','SMART RECALL','section-label'),btn('Close',()=>d.close(),'subtle-button')),
   el('h2','Personal review planner'),note('Due cards come first, followed by unresolved mistakes, spaced grammar retests and up to six new topics. One card per grammar topic keeps sessions varied.'));
  const scopeRow=row(...[['all','All levels'],['level','Current level']].map(([v,label])=>{
   const b=btn(label,()=>{scope=v;draw()},'recall-filter');b.setAttribute('aria-pressed',String(scope===v));return b;
  }));
  const sizeRow=row(...[10,20,30].map(v=>{const b=btn(v+' cards',()=>{limit=v;draw()},'recall-filter');b.setAttribute('aria-pressed',String(limit===v));return b}));
  const plan=StudioAdaptiveRecall.plan({scheduled:groups.scheduled,mistakes,retests,fresh,state,level:state.level,scope,limit});
  add(content,scopeRow,sizeRow,note(plan.length+' cards available for this plan'));
  const start=btn('Start planned review',()=>{
   const asCard=q=>{
    const w=q.skill==='Wort'&&(studyWords().find(w=>w.id===q.id)||vocabularyExtensionIndex.get(q.id));
    return w?wordCard(w):q.front!==undefined?q:cardFromQuestion(q);
   };
   d.close();reviewDeck(plan.map(x=>asCard(x.q)),'Smart recall',{ordered:true,repeatLimit:0,onDone:()=>{if(page==='Review')render()}});
  },'primary');start.disabled=!plan.length;content.append(start);
  const list=el('div','','curriculum-grid');
  for(const x of plan.slice(0,8))list.append(add(el('div','','curriculum-link'),el('span',x.reason,'recall-reason'),
   el('strong',x.q.skill==='Wort'?x.q.prompt||x.q.id:x.q.skill+' · '+(x.q.level||'Practice')),
   el('small',x.q.skill)));
  if(plan.length>8)content.append(note('Preview of the first eight cards.'));
  content.append(list);
 }
 d.append(content);document.body.append(d);draw();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
}

function reviewDeck(items,title,options={}){
 if(!items.length){alert('Keine Karten verfügbar.');return}
 let d=el('dialog','','grammar-dialog review-dialog'),queue=options.resume?options.resume.items.map((r,j)=>({q:items[j],repeats:r.repeats})):(options.ordered?items:StudioKnowledge.prioritize(items,state)).slice(0,30).map(q=>({q,repeats:0})),i=options.resume?.index||0,ratings=options.resume?.ratings||{again:0,hard:0,good:0,easy:0};
 let resumeFlip=!!options.resume?.flipped;
 function checkpoint(flipped=false){reviewCheckpoint={items:queue.map(({q,repeats})=>({id:q.id,skill:q.skill,repeats})),index:i,title,ratings,flipped,repeatLimit:options.repeatLimit??2};persistRoute()}

 function draw(){
  checkpoint(resumeFlip);d.replaceChildren();add(d,row(el('span',title+' · '+Math.min(i+1,queue.length)+' / '+queue.length,'eyebrow'),btn('Schließen',()=>d.close())));
  if(i>=queue.length){add(d,el('h2','Session complete'),note('Your ratings and next review dates have been saved.'),add(el('div','','review-summary'),...Object.entries(ratings).map(([k,n])=>add(el('div','','review-summary-item'),el('strong',String(n)),note(k)))),btn('Done',()=>{d.close();options.onDone?.()},'primary'));return}
  add(d,progressBar(100*i/queue.length,'Review progress'));
  let {q,repeats}=queue[i],key=reviewKey(q),flipped=false;
  let stage=el('div','','flip-stage '+cardColor(q)+(String(q.front).length>170?' long-flashcard':'')),flip=btn('',()=>toggle(),'flip-card');
  flip.setAttribute('aria-label','Karte umdrehen');flip.setAttribute('aria-pressed','false');
  let front=add(el('div','','flip-face flip-front'),row(el('span',q.level||q.skill,'eyebrow'),reviewBadge(state.cards[key])),el('strong',q.front,'flip-text'),el('small','Tippen zum Umdrehen'));
  let back=add(el('div','','flip-face flip-back'),el('span','RÜCKSEITE','eyebrow'),el('strong',q.back,'flip-text'),q.english?el('p','English · '+q.english):null,q.extra?el('p',q.extra):null);
  flip.append(add(el('div','','flip-inner'),front,back));stage.append(flip);
  let rates=el('div','','rating-row');rates.hidden=true;
  function toggle(){flipped=!flipped;stage.classList.toggle('flipped',flipped);flip.setAttribute('aria-pressed',String(flipped));rates.hidden=!flipped;checkpoint(flipped)}
  [['again','Nochmal'],['hard','Schwer'],['good','Gut'],['easy','Leicht']].forEach(([rating,label])=>{
   const next=StudioReview.schedule(state.cards[key],rating);
   let b=btn('',async()=>{
    for(const node of rates.children)node.disabled=true;
    state.cards[key]=StudioReview.schedule(state.cards[key],rating);ratings[rating]++;
    if(rating==='again'&&repeats<(options.repeatLimit??2))queue.splice(Math.min(queue.length,i+4),0,{q,repeats:repeats+1});
    await event(q.skill,q.id,rating!=='again',q.hint||q.back,'review');i++;draw();
   },'rate-'+rating);
   add(b,el('strong',label),el('small',next.days?next.days+' d':'10 min'));rates.append(b);
  });
  add(d,stage,row(q.audio?btn('Listen',()=>speakWord(q.audio),'subtle-button'):null,btn('Explore connections',()=>{const n=atlasGraph.forQuestion(q);if(n.length){d.close();atlasDetail(n[0])}else translateSelection(String(q.front))},'subtle-button')),note(niceInterval(state.cards[key])),rates,aiButton('Flashcard explanation',q.front+' — '+q.back,d));if(resumeFlip){resumeFlip=false;toggle()}
 }
 d.addEventListener('close',()=>{reviewCheckpoint=null;persistRoute();d.remove();if(page==='Review'&&!activeQuiz)render()},{once:true});document.body.append(d);draw();d.showModal();
}
function flash(selected){
 const list=Array.isArray(selected)?selected:levelWords().filter(w=>StudioReview.due(state.cards[w.id]));
 if(!list.length){alert('Aktuell sind keine Wortkarten fällig. Du kannst im Training zufällige Wörter wählen.');return}
 reviewDeck(list.map(wordCard),'Wortkarten');
}
function grammarCards(){
 return GrammarStudio.chapters.filter(g=>g.level===state.level).map(g=>({skill:'Grammatik',id:g.id,front:g.gap,back:g.answer,extra:StudioReview.explanations[Number(g.id.slice(5))]+' · '+g.rule,english:StudioReview.english[Number(g.id.slice(5))],color:'grammar-color'}));
}
function reviewGroups(){
 const allWords=studyWords(),wordIndex=new Map(allWords.map(w=>[w.id,w]));
 const current=[...levelWords(),...Object.values(state.customWords||{})].map(wordCard);
 const study=[...StudioGrammarLab.charts.filter(c=>c.level===state.level).flatMap(c=>StudioGrammarLab.questions(c).map(cardFromQuestion)),...grammarCards(),...StudioAtlas.forLevel(state.level).flatMap(n=>n.questions.filter(q=>q.skill!=='Hören').map(cardFromQuestion)),...StudioCourse.units.filter(u=>u.level===state.level).flatMap(u=>u.questions.filter(q=>q.skill!=='Hören').map(cardFromQuestion)),...StudioWorkbook.units.filter(u=>u.level===state.level).flatMap(u=>u.questions.map(cardFromQuestion)),...StudioReader.questions.filter(q=>q.level===state.level&&q.skill==='Lesen').map(cardFromQuestion),...StudioCoach.items.filter(q=>q.level===state.level).map(cardFromQuestion),...StudioExtension.forLevel(state.level).flatMap(m=>m.questions.filter(q=>q.skill!=='Hören').map(cardFromQuestion))];
 const known=[];
 for(const [key,c] of Object.entries(state.cards)){
  if(!Number.isFinite(c.due))continue;
  if(wordIndex.has(key)||vocabularyExtensionIndex.has(key)){known.push(wordCard(wordIndex.get(key)||vocabularyExtensionIndex.get(key)));continue}
  const extra=StudioAtlas.find(key)||StudioExtension.find(key);if(extra){known.push(cardFromQuestion(extra));continue}
  const match=/^review:([^:]+):(.+)$/.exec(key);if(!match)continue;
  const q=resolveQuestion(match[1],match[2]);if(q)known.push(cardFromQuestion(q));
 }
 const groups=StudioReview.partition([...known,...current,...study],state.cards,reviewKey);
 // Interleave vocabulary and contextual exercises for fresh material. Preserve
 // oldest scheduled order; no new material can displace an overdue card.
 const vocab=StudioKnowledge.prioritize(groups.fresh.filter(q=>q.skill==='Wort'),state),practice=StudioKnowledge.prioritize(groups.fresh.filter(q=>q.skill!=='Wort'),state);
 const mixed=[];for(let i=0;i<Math.max(vocab.length,practice.length);i++){if(vocab[i])mixed.push(vocab[i]);if(practice[i])mixed.push(practice[i])}
 return {...groups,fresh:mixed};
}
function dueReview(){go('Review')}
function reviewCenter(){
 const groups=reviewGroups(),start=(mode,n)=>reviewDeck(StudioReview.sessionPlan(groups,mode,n),mode==='new'?'New flashcards':mode==='due'?'Scheduled review':'Daily review',{ordered:true,onDone:()=>{if(page==='Review')render()}});
 const mistakesList=Object.values(state.mistakes).map(m=>resolveQuestion(m.skill,m.id)).filter(Boolean);
 const difficult=[...groups.scheduled,...groups.later].filter(q=>['again','hard'].includes(state.cards[reviewKey(q)]?.rating));
 add(body,sectionHeading('Daily review','Keep previously learned words and rules fresh, then add a manageable amount of new material.'),
 add(el('section','','review-overview'),add(el('div'),el('span','Due now','section-label'),el('strong',String(groups.scheduled.length),'review-big'),note('Scheduled cards across all levels')),add(el('div'),el('span','Upcoming','section-label'),el('strong',String(groups.later.length),'review-big'),note('Scheduled for later'))),
 reviewCalendar(),add(el('section','','recall-panel'),el('span','ADAPTIVE REVIEW','section-label'),el('h2','Review what matters now'),note('Mix due cards, mistakes and spaced retests without repeating the same grammar topic.'),btn('Build smart review',()=>adaptiveRecall(groups),'primary')),card(el('h2','Recommended review'),note('Up to 20 cards, starting with the oldest scheduled reviews. A mixed review introduces no more than eight new cards.'),btn('Start balanced review',()=>start('mixed',20),'primary')),
 add(el('div','','action-grid'),
 actionTile('Scheduled only',groups.scheduled.length+' due cards','↻',()=>groups.scheduled.length?start('due',30):alert('No cards are scheduled right now.'),'tone-purple'),
 actionTile('Hard & retry cards',difficult.length+' saved difficult cards','!',()=>difficult.length?reviewDeck(difficult,'Hard & retry cards',{ordered:true,onDone:()=>render()}):alert('No difficult cards yet.'),'tone-orange'),
 actionTile('New cards',state.level+' · 8 at a time','+',()=>groups.fresh.length?start('new',8):alert('No new cards at this level.'),'tone-mint'),
 actionTile('Mistake flashcards',mistakesList.length+' items to revisit','!',()=>mistakesList.length?reviewDeck(mistakesList.map(cardFromQuestion),'Mistake review'):alert('No unresolved mistakes.'),'tone-orange'),
 actionTile('Learn vocabulary','Choose your own words','Aa',()=>go('Wörter'),'tone-blue')),
 note('Ratings update the same private learning profile and sync automatically.'));
}
function labEvidence(){
 const latest=new Map();
 for(const e of state.events||[])if(e.skill==='Grammatik'&&e.id?.startsWith('lab:')&&e.mode!=='review'&&e.mode!=='self-practice')latest.set(e.id,!!e.ok);
 return latest;
}
function chartProgress(c,evidence){
 const qs=StudioGrammarLab.questions(c);return {total:qs.length,seen:qs.filter(q=>evidence.has(q.id)).length,correct:qs.filter(q=>evidence.get(q.id)===true).length};
}
function openLabChart(id){
 const c=StudioGrammarLab.byId.get(id);if(!c)return;
 const d=el('dialog','','grammar-dialog lab-dialog'),inspector=el('section','','lab-inspector'),table=el('table','','lab-table'),thead=el('thead'),head=el('tr');
 c.cols.forEach(v=>{const th=el('th',v);th.scope='col';head.append(th)});thead.append(head);table.append(thead);
 const tbody=el('tbody'),qs=StudioGrammarLab.questions(c);
 function inspect(q,label,value){
  inspector.replaceChildren();
  add(inspector,el('span','FORM INSPECTOR','section-label'),el('strong',label),el('p',value,'table-answer'),
   q?row(btn('Test this form',()=>{d.close();quiz([q],{title:c.title})},'primary'),
    btn('Flashcard',()=>{d.close();reviewDeck([cardFromQuestion(q)],c.title)})):note('Compare the examples and their function.'));
 }
 c.rows.forEach((r,i)=>{
  const tr=el('tr');r.forEach((v,j)=>{
   const cell=el(j?'td':'th');if(!j)cell.scope='row';
   const q=c.cols[0]==='Pattern'?(j===0?StudioGrammarLab.question('lab:'+id+':'+i+':0'):null):StudioGrammarLab.question('lab:'+id+':'+i+':'+j);
   if(q){const b=btn(v,()=>inspect(q,r[0]+' · '+c.cols[j],c.cols[0]==='Pattern'?r[1]:v),'lab-cell');cell.append(b)}else cell.textContent=v;
   tr.append(cell);
  });tbody.append(tr);
 });table.append(tbody);
 add(inspector,note('Select a highlighted cell to inspect and practise it.'));
 const scroll=add(el('div','','table-scroll lab-table-scroll'),table);scroll.tabIndex=0;scroll.setAttribute('aria-label','Scrollable grammar table');
 const tablePane=add(el('div','','study-pane'),note('Select a form to inspect it or practise recall.'),scroll,inspector);
 const explain=add(el('div','','study-pane'),el('h3','How it works'),el('p',c.rule),sentenceText(c.example,'st-output'),note(c.english));
 const targeted=StudyDirector.plan({Grammatik:qs},state,{limit:8});
 const practice=add(el('div','','study-pane'),el('h3','Practice this reference'),
  targeted.length?add(el('section','','reference-action-strip'),note('Prioritized using your mistakes and scheduled reviews.'),
   directedPreview(targeted.slice(0,3)),btn('Start targeted practice',()=>{d.close();quiz(targeted.map(x=>x.q),{title:c.title})},'primary')):null,
  row(btn('Practice chart',()=>{d.close();quiz(shuffle(qs).slice(0,20),{title:c.title})},'primary'),
   btn('Review cards',()=>{d.close();reviewDeck(qs.map(cardFromQuestion),c.title)})));
 const related=add(el('div','','study-pane'),el('h3','Related tables'),
  row(...StudioGrammarLab.charts.filter(x=>x.topic===c.topic&&x.id!==id&&x.level===c.level).slice(0,8)
   .map(x=>btn(x.title,()=>{d.close();openLabChart(x.id)},'lab-link'))),
  row(btn('Course pathway',()=>{d.close();go('Course')},'network-shortcut'),btn('Word explorer',()=>{d.close();go('Wörter')},'network-shortcut')));
 const journeyTopics=StudioJourney.items.filter(x=>x.chartRef===c.id);
 if(journeyTopics.length)add(related,el('h3','Connected topic lessons'),...journeyTopics.map(x=>btn(x.title,()=>{d.close();openJourneyLesson(x.id)},'lab-link')));
 const syllabusTopics=StudioSyllabus.items.filter(x=>x.chartRef===c.id);
 if(syllabusTopics.length)add(related,el('h3','Syllabus lessons'),
  ...syllabusTopics.map(x=>btn(x.title,()=>{d.close();openSyllabus(x.id)},'lab-link')));
 add(d,row(el('h2',c.title),btn('Close',()=>d.close())),el('span',c.level+' · '+c.topic,'level-chip'),
  btn('Learn step by step',()=>{d.close();openTeaching(c.id)},'primary'),
  layerTabs([['table','Table',tablePane],['explain','Explanation',explain],['practice','Practice',practice],['related','Connections',related]],'table'));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
// Diagnostic screening uses a device-local encrypted checkpoint. Completed
// results enter the normal encrypted progress history with idempotent event IDs.
const assessmentLabels={Wort:'Vocabulary',Grammatik:'Grammar',Lesen:'Reading',Hören:'Listening',Dialog:'Conversation',Schreiben:'Writing · editing'};
function assessmentRun(){
 const r=workspace.assessment;
 return StudioAssessment.validRun(r)&&typeof r.runId==='string'&&Number.isFinite(r.startedAt)&&(!r.finished||Number.isFinite(r.finishedAt))?r:null;
}
function startAssessment(level=state.level){
 const old=assessmentRun();
 if(old&&!old.finished&&!confirm('Replace the unfinished assessment on this device?'))return;
 const r=StudioAssessment.create(level);if(!r)return;
 workspace.assessment={...r,runId:crypto.randomUUID(),startedAt:Date.now()};
 queueWorkspace().then(()=>{if(workspaceError)alert('The assessment checkpoint could not be saved on this device.')});
 go('Assessment studio');
}
function assessmentEventId(run,q){return 'assessment-run:'+run.runId+':'+q.id}
function commitAssessment(run){
 if(!run?.finished||!StudioAssessment.validRun(run))return Promise.resolve(false);
 const existing=new Set(state.events.map(e=>e.eventId)),end=run.finishedAt||run.startedAt;
 let changed=false;
 run.ids.forEach((id,i)=>{
  const q=StudioAssessment.find(id),eventId=assessmentEventId(run,q);
  if(existing.has(eventId))return;
  const ok=run.answers[i]===q.answer,at=Math.max(0,end-run.ids.length+i);
  state.events.push({eventId,skill:q.skill,id:q.id,ok,mode:'diagnostic',at});
  const k=q.skill+'|'+q.id;
  if(ok)delete state.mistakes[k];else state.mistakes[k]={skill:q.skill,id:q.id,expected:q.hint,at};
  changed=true;
 });
 if(state.events.length>20000)state.events=state.events.slice(-20000);
 return changed?save():Promise.resolve(true);
}
function assessmentHome(){
 const r=assessmentRun(),e=StudioAssessment.evidence(state.events,state.level);
 const covered=e.filter(s=>s.attempted>0).length;
 return add(el('section','','assessment-hero'),
  add(el('div'),el('span','SKILL ASSESSMENT','mission-kicker'),el('h2','Check your learning profile'),
   note(state.level+' · '+covered+' / '+e.length+' skills sampled in diagnostic practice')),
  row(btn(r&&!r.finished?'Resume assessment':'Open assessment',()=>go('Assessment studio'),'primary')));
}
function assessmentPractice(report,level){
 const missed=Object.values(report).flatMap(x=>x.missed);
 if(!missed.length)return [];
 const qs=missed.map(id=>{const q=StudioAssessment.find(id);return StudioAssessment.question(q.skill,id)});
 // Pair missed tasks with a different example of the linked grammar rule.
 const refs=[...new Set(missed.map(id=>StudioAssessment.find(id).ref))];
 for(const ref of refs){
  const q=StudioSyllabus.question(ref);
  if(q&&!qs.some(x=>x.id===q.id))qs.push(q);
 }
 return qs.slice(0,20);
}
function assessmentStudio(){
 const run=assessmentRun();
 if(!run||run.finished){
  if(run?.finished&&run.level===state.level){
   const report=StudioAssessment.report(run),panel=add(el('section','','assessment-panel'),
    el('span','ASSESSMENT RESULTS','mission-kicker'),el('h2',run.level+' · Practice results'),
    note('Results reflect these short tasks. They do not certify a CEFR level.'));
   const grid=el('div','','assessment-grid');
   for(const skill of StudioAssessment.skills){
    const s=report[skill];
    grid.append(add(el('article','','assessment-skill'),el('h3',assessmentLabels[skill]),
     el('strong',s.correct+' / '+s.total+' correct'),progressBar(100*s.correct/Math.max(1,s.total),assessmentLabels[skill]),
     s.missed.length?note('Review '+s.missed.length+' task(s)'):note('No misses in this sample.')));
   }
   const practice=assessmentPractice(report,run.level);
   add(panel,grid,row(practice.length?btn('Practice my weak points',()=>quiz(practice,{title:'Targeted assessment review',onDone:()=>go('Assessment studio')}),'primary'):null,
    btn('Start another assessment',()=>startAssessment(run.level),'subtle-button')));
   const review=el('details','','assessment-review');
   review.append(el('summary','Review answers and linked grammar'));
   run.ids.forEach((id,i)=>{
    const q=StudioAssessment.find(id),ok=run.answers[i]===q.answer;
    const topic=StudioSyllabus.find(q.ref);
    review.append(add(el('article','','assessment-skill'),el('strong',assessmentLabels[q.skill]+' · '+(ok?'Correct':'Review')),
     el('p',q.prompt,'st-output'),!ok?note('Your answer: '+run.answers[i]):null,
     el('p',q.answer,'reference-answer'),note(q.hint),
     topic?btn('Study '+topic.title,()=>openSyllabus(topic.id),'subtle-button'):null));
   });
   add(body,sectionHeading('Assessment studio','Practice-based evidence and targeted follow-up.'),levelRail(),panel,review,assessmentPlan());
   // A reload between saving the checkpoint and saving progress is recoverable.
   if(run.ids.some(id=>!state.events.some(e=>e.eventId===assessmentEventId(run,StudioAssessment.find(id)))))commitAssessment(run);
  }else{
   add(body,sectionHeading('Assessment studio','Check six skills with a balanced set of short tasks.'),
    levelRail(),card(el('h2',state.level+' diagnostic practice'),note('12 tasks · about 10–15 minutes. Answers and explanations appear after completion.'),
     row(run&&!run.finished?btn('Resume assessment',()=>{state.level=run.level;save();render()},'primary'):null,
      btn('Start assessment',()=>startAssessment(),'primary'))));
  }
  add(body,assessmentProfile(),assessmentPlan());return;
 }
 const i=run.answers.length,q=StudioAssessment.find(run.ids[i]);
 if(!q){body.append(note('This checkpoint needs to be restarted.'));return}
 let selected='',saving=false;
 const panel=el('section','','assessment-panel'),options=el('div','','assessment-options'),buttons=[];
 const dots=el('div','','assessment-steps');dots.setAttribute('aria-label','Assessment progress');
 run.ids.forEach((_,n)=>dots.append(el('span','','assessment-dot'+(n<i?' done':'')+(n===i?' current':''))));
 const submit=btn(i===run.ids.length-1?'Finish assessment':'Next question',async()=>{
  if(!selected||saving)return;saving=true;submit.disabled=true;
  const next={...run,answers:[...run.answers,selected],finished:i===run.ids.length-1};
  if(next.finished)next.finishedAt=Date.now();
  workspace.assessment=next;await queueWorkspace();
  if(workspaceError){workspace.assessment=run;saving=false;submit.disabled=false;status.textContent='Checkpoint could not be saved. Try again.';return}
  if(next.finished)await commitAssessment(next);
  if(page==='Assessment studio'){render();window.scrollTo(0,0)}
 },'primary');submit.disabled=true;
 const status=note('');
 for(const c of run.choices[i]){
  const b=btn(c,()=>{if(saving)return;selected=c;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));submit.disabled=false},'assessment-option');
  b.setAttribute('aria-pressed','false');buttons.push(b);options.append(b);
 }
 add(panel,el('span',assessmentLabels[q.skill]+' · '+run.level,'mission-kicker'),
  el('h2','Question '+(i+1)+' of '+run.ids.length),dots,
  q.skill==='Lesen'?sentenceText(q.stimulus,'mission-passage'):null,
  q.skill==='Hören'?row(btn('▶ Listen',()=>speakWord(q.stimulus),'subtle-button'),btn('Slower',()=>speakWord(q.stimulus,.7),'subtle-button')):null,
  q.skill==='Dialog'?sentenceText(q.stimulus,'mission-passage'):null,
  el('p',q.prompt,'teach-prompt'),options,status,
  row(submit,btn('Save and exit',()=>go('Training'),'subtle-button')));
 add(body,sectionHeading('Assessment studio','Your checkpoint stays encrypted on this device until you finish.'),panel);
}
function assessmentPlan(){
 const items=StudioAssessment.plan(state.events,state.level,8),qs=items.map(x=>StudioAssessment.question(x.q.skill,x.q.id));
 const reasons=new Map();
 for(const x of items)reasons.set(x.reason,(reasons.get(x.reason)||0)+1);
 return add(el('section','','assessment-panel'),el('h2','Personal follow-up practice'),
  note('A balanced set for '+state.level+', prioritizing previous errors and unsampled tasks.'),
  row(...[...reasons].map(([reason,n])=>el('span',reason+' · '+n,'quiet-pill'))),
  btn('Start targeted practice',()=>quiz(qs,{title:'Personal follow-up practice',onDone:()=>go('Assessment studio')}),'primary'));
}
function assessmentProfile(){
 const evidence=StudioAssessment.evidence(state.events,state.level);
 const grid=el('div','','assessment-grid');
 for(const s of evidence){
  grid.append(add(el('article','','assessment-skill'),el('h3',assessmentLabels[s.skill]),
   el('strong',s.attempted?s.correct+' / '+s.attempted+' correct':'No evidence yet'),
   note(s.attempted+' / '+s.total+' distinct screening tasks attempted'),
   s.attempted?progressBar(100*s.correct/s.attempted,assessmentLabels[s.skill]):null));
 }
 return add(el('section','','assessment-panel'),el('h2',state.level+' skill evidence'),grid,
  note('Repeated tasks count once, using the latest diagnostic answer. Small samples are not a level estimate.'));
}

// Missions connect curated tasks to the normal assessment and review history.
// Free writing stays in the encrypted device workspace. Only its self-check
// completion is synced, so a rubric tick never becomes an assessed score.
const missionLabels={read:'Reading',listen:'Listening',dialog:'Conversation',followup:'Follow-up',write:'Writing'};
function openMission(id,stage=null){
 const m=StudioMissions.byId.get(id);if(!m)return;
 missionId=id;missionStage=StudioMissions.stages.includes(stage)?stage:StudioMissions.progress(id,state.events).next||'read';
 go('Mission studio');
}
function missionLibrary(){
 missionId=null;missionStage=null;
 const list=el('div','','mission-grid'),filter=levelRail();
 const draw=()=>{
  list.replaceChildren();
  for(const m of StudioMissions.items.filter(m=>m.level===state.level)){
   const p=StudioMissions.progress(m.id,state.events);
   list.append(add(el('article','','mission-card'),
    el('span',m.level+' · Real-life mission','mission-kicker'),el('h2',m.title),
    note('Read, listen, respond and write in one connected session.'),
    progressBar(p.count*20,'Mission stages completed'),el('small',p.count+' / 5 stages completed'),
    btn(p.count===5?'Revisit mission':p.count?'Continue mission':'Start mission',()=>openMission(m.id),'primary')));
  }
 };
 add(body,sectionHeading('Mission studio','Practice German through connected situations, from everyday tasks to advanced discussion.'),filter,list);draw();
 // The level rail rerenders the page when the selected level changes.
}
function missionHome(){
 const m=StudioMissions.recommend(state.level,state.events);if(!m)return null;
 const p=StudioMissions.progress(m.id,state.events);
 return add(el('section','','mission-feature'),
  add(el('div'),el('span','CONNECTED PRACTICE','mission-kicker'),el('h2',m.title),
   note(m.level+' · '+(p.count&&p.next?'Continue your mission at '+missionLabels[p.next]:'Reading, listening, conversation and writing'))),
  row(btn(p.count&&p.next?'Continue mission':'Explore mission',()=>openMission(m.id),'primary'),
   btn('All missions',()=>{missionId=null;missionStage=null;go('Mission studio')},'subtle-button')));
}
function missionStudio(){
 const m=StudioMissions.byId.get(missionId);if(!m){missionLibrary();return}
 const p=StudioMissions.progress(m.id,state.events),stage=StudioMissions.stages.includes(missionStage)?missionStage:p.next||'read';
 missionStage=stage;
 const rail=el('nav','','mission-rail');rail.setAttribute('aria-label','Mission stages');
 for(const s of StudioMissions.stages){
  const b=btn(missionLabels[s]+(p.done[s]?' · Done':''),()=>{missionStage=s;render();window.scrollTo(0,0)},'mission-step');
  if(s===stage)b.setAttribute('aria-current','step');rail.append(b);
 }
 const panel=el('section','','mission-panel'),next=()=>{
  const i=StudioMissions.stages.indexOf(stage);
  if(i<StudioMissions.stages.length-1){missionStage=StudioMissions.stages[i+1];render();window.scrollTo(0,0)}
  else{missionId=null;missionStage=null;render();window.scrollTo(0,0)}
 };
 const links=add(el('div','','mission-links'),el('strong','Connected grammar'),
  ...m.refs.map(id=>{const x=StudioSyllabus.find(id);return x?btn(x.title,()=>openSyllabus(id),'subtle-button'):null}));
 add(body,row(btn('← All missions',()=>{missionId=null;missionStage=null;render();window.scrollTo(0,0)},'subtle-button')),
  add(el('header','','mission-heading'),el('span',m.level+' · Mission studio','mission-kicker'),el('h1',m.title),
   note(p.count+' / 5 stages completed'),progressBar(p.count*20,'Mission progress')),
  rail,panel,links);
 if(stage==='write'){
  const draft=workspace.missions?.[m.id]||{text:'',checks:[]},area=el('textarea'),status=note('Draft stays encrypted on this device. Completion syncs with your profile.');
  area.lang='de';area.rows=5;area.maxLength=5000;area.value=draft.text;area.setAttribute('aria-label','Mission writing');
  const model=add(el('details'),el('summary','Compare with a model'),sentenceText(m.write.model,'teach-sentence'));
  const checks=[],mark=btn('Record writing self-check',async()=>{
   if(!area.value.trim()||!checks.every(x=>x.on))return;
   mark.disabled=true;await workspaceWrites;
   if(workspaceError){status.textContent='Draft could not be saved on this device.';mark.disabled=false;return}
   const saved=await event('Schreiben','mission:'+m.id+':write',true,'Self-checked writing','self-practice');
   if(!saved){status.textContent='Progress could not be saved locally.';mark.disabled=false;return}
   next();
  },'primary');
  function enabled(){mark.disabled=!area.value.trim()||!checks.every(x=>x.on)}
  function update(){
   workspace.missions??={};workspace.missions[m.id]={text:area.value,checks:checks.map(x=>x.on)};
   queueWorkspace().then(()=>{status.textContent=workspaceError?'Draft could not be saved.':'Draft saved on this device. Completion syncs with your profile.'});enabled();
  }
  for(const [i,c] of m.write.criteria.entries()){
   const item={on:!!draft.checks?.[i]},b=btn(c,()=>{item.on=!item.on;b.setAttribute('aria-pressed',String(item.on));update()},'mission-choice');
   b.setAttribute('aria-pressed',String(item.on));item.button=b;checks.push(item);panel.append(b);
  }
  area.oninput=()=>{
   for(const c of checks){c.on=false;c.button.setAttribute('aria-pressed','false')}
   update();
  };enabled();
  // Put the task and editor before the self-check controls.
  const criteria=[...panel.children];panel.replaceChildren();
  add(panel,el('h2','Write and reflect'),sentenceText(m.write.task,'teach-sentence'),area,status,model,
   el('h3','Your self-check'),...criteria,note('This records practice, not an automatically graded writing score.'),
   row(btn('✦ Ask tutor about my draft',()=>contextualTutor(m.title,'Task: '+m.write.task+'\nModel: '+m.write.model,'Korrigieren',area.value||'Explain the task before I write.')),mark));
  return;
 }
 let hint;const q=StudioMissions.question(m.id,stage),s=m[stage],feedback=el('div','','mission-feedback'),choices=el('div','','mission-options');
 feedback.hidden=true;feedback.setAttribute('role','status');
 let value='',locked=false;const buttons=[];
 const check=btn('Check answer',async()=>{
  if(locked||!value)return;locked=true;check.disabled=true;buttons.forEach(b=>b.disabled=true);
  const ok=value===q.answer,saved=await event(q.skill,q.id,ok,q.hint);
  feedback.hidden=false;feedback.className='mission-feedback '+(ok?'good':'bad');
  add(feedback,el('strong',ok?'Correct':'Review the answer'),note(q.hint),!ok?el('p',q.answer,'reference-answer'):null,
   stage==='listen'?sentenceText(m.listen.text,'teach-sentence'):null,!saved?note('Progress could not be saved locally.'):null,
   row(btn('Try again',()=>{render();window.scrollTo(0,0)},'subtle-button'),ok&&saved?btn('Continue',next,'primary'):null));
 },'primary');check.disabled=true;
 for(const c of shuffle(q.choices)){
  const b=btn(c,()=>{if(locked)return;value=c;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));check.disabled=false},'mission-choice');
  b.setAttribute('aria-pressed','false');buttons.push(b);choices.append(b);
 }
 const title={read:'Read for meaning',listen:'Listen for meaning',dialog:'Respond to your partner',followup:'Continue the conversation'}[stage];
 add(panel,el('span',missionLabels[stage],'mission-kicker'),el('h2',title),
  stage==='read'?sentenceText(s.text,'mission-passage'):null,
  stage==='listen'?row(btn('▶ Listen',()=>speakWord(m.listen.text),'subtle-button'),btn('Slower',()=>speakWord(m.listen.text,.70),'subtle-button')):null,
  ['dialog','followup'].includes(stage)?sentenceText(q.prompt,'mission-passage'):null,
  ['dialog','followup'].includes(stage)?null:el('p',q.prompt,'teach-prompt'),choices,row(check,btn('Show a hint',()=>{hint.hidden=false},'subtle-button')),hint=note('Compare the options with the information or goal in the task.'),feedback);
 hint.hidden=true;
}
// A separate element keeps hints and typing stable without rerendering inputs.

// Teaching studio keeps the learner in a single sequence. Checks reuse the
// normal assessment history; free writing remains private, device-local draft.
function openTeaching(id){
 if(!StudioTeaching.lesson(id))return;
 teachId=id;teachStep=0;teachCheck=0;go('Teaching studio');
}
// Reference charts use their own cell IDs, including pattern-based charts.
// Vocabulary and passage teaching reuse the same words, questions and drafts as
// the main course, keeping all assessment and review history connected.
function guidedWord(w,initial=0){
 const d=el('dialog','','grammar-dialog teach-dialog'),content=el('div','','teach-stage');let step=initial;
 const names=['Meaning','Forms','Recall','Context'];
 function draw(){
  content.replaceChildren();const rail=el('nav','','teach-steps');rail.setAttribute('aria-label','Word lesson stages');
  names.forEach((name,i)=>{const b=btn(name,()=>{step=i;draw()},'teach-level');b.setAttribute('aria-pressed',String(i===step));rail.append(b)});
  add(content,el('span',w.level+' · Vocabulary lesson','section-label'),el('h2',wordName(w)),rail);
  if(step===0){
   const meaning=el('details','','teach-model');add(meaning,el('summary','Reveal English'),note(w.en));
   add(content,el('h3','Notice the word'),add(el('div','','teach-example'),el('strong',typeName(w.type)),meaning,
    btn('Listen',()=>speakWord(w.de),'subtle-button')),w.example?sentenceText(w.example,'teach-sentence'):note('No example sentence is stored for this entry.'));
  }else if(step===1){
   const f=w.type==='n'?LexiconStudio.nounForms(w):null,v=StudioWordLinks.regularVerb(w)||LexiconStudio.verbForms(w);
   const rows=f?[...(f.singular||f.articles?.map((a,i)=>[LexiconStudio.caseNames[i],a,w.de])||[]),...(f.plural||[])]:v?.present||[];
   if(rows.length){
    const table=el('table'),head=el('tr');(f?['Case','Form','Noun']:['Person','Form']).forEach(x=>head.append(el('th',x)));table.append(head);
    rows.forEach(r=>{const tr=el('tr');r.forEach(x=>tr.append(el('td',x)));table.append(tr)});
    add(content,el('h3','Study the forms'),add(el('div','','table-scroll'),table));
   }else add(content,note('No inflection table is available for this entry.'));
   add(content,wordGrammarLinks(w,()=>d.close()));
  }else if(step===2){
   add(content,el('h3','Recall without looking'),note('Say or write the German word from its English meaning.'),
    el('p',w.en,'teach-prompt'),btn('Check word',()=>{if(ensureReference(w)){d.close();quiz([questionWord(w)],{title:wordName(w),onDone:()=>guidedWord(w,3)})}},'primary'),
    formQuestions(w).length?btn('Practice forms',()=>{if(ensureReference(w)){d.close();quiz(formQuestions(w).slice(0,8),{title:wordName(w),onDone:()=>guidedWord(w,3)})}},'subtle-button'):null);
  }else{
   add(content,el('h3','Use it in context'),w.example?sentenceText(w.example,'teach-sentence'):note('Explore linked lessons for examples of this word.'),
    row(btn('Review flashcard',()=>{if(ensureReference(w)){d.close();flash([w])}},'primary'),
     btn('Explore connections',()=>{d.close();networkExplorer('word',w.id)},'subtle-button')));
  }
  add(content,row(step?btn('Previous stage',()=>{step--;draw()},'subtle-button'):null,
   step<3?btn('Next stage',()=>{step++;draw()},'primary'):btn('Done',()=>d.close(),'primary')));
 }
 add(d,row(el('strong','Vocabulary teaching'),btn('Close',()=>d.close())),content);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function guidedPassage(t,initial=0){
 const d=el('dialog','','grammar-dialog teach-dialog'),content=el('div','','teach-stage');let step=initial;
 const names=['Prepare','Read','Check','Write'],read=t.questions.filter(q=>q.mode==='read');
 function draw(){
  content.replaceChildren();const rail=el('nav','','teach-steps');rail.setAttribute('aria-label','Passage lesson stages');
  names.forEach((name,i)=>{const b=btn(name,()=>{step=i;draw()},'teach-level');b.setAttribute('aria-pressed',String(i===step));rail.append(b)});
  add(content,el('span',t.level+' · Reading workshop','section-label'),el('h2',t.title),rail);
  if(step===0){
   add(content,el('h3','Prepare the vocabulary'),note('Predict the topic from the title. Review these expressions before reading.'));
   for(const [de,en] of t.glossary||[]){
    const meaning=el('details','','teach-model');add(meaning,el('summary','Reveal meaning'),note(en));
    add(content,add(el('div','','teach-example'),el('strong',de),meaning,btn('Listen',()=>speakWord(de),'subtle-button')));
   }
  }else if(step===1){
   add(content,el('h3','Read for the main idea'),note('Read once for meaning, then select words you want to explore.'),readingText(t),
    btn('Listen to passage',()=>speakWord(t.text),'subtle-button'));
  }else if(step===2){
   add(content,el('h3','Check comprehension'),note('Use the passage to support your answers. Each answer includes feedback.'),
    btn('Start comprehension check',()=>{d.close();quiz(read,{title:t.title,onDone:()=>guidedPassage(t,3)})},'primary'));
  }else{
   add(content,el('h3','Transfer to writing'),note(t.writing.prompt),el('h3','Success criteria'),...t.writing.rubric.map(note),
    btn('Open writing workspace',()=>{
     d.close();readerUnit=t.id||t.unitId;readerTabUnit=readerUnit;readerTab='write';go('Reader');
    },'primary'));
  }
  add(content,row(step?btn('Previous stage',()=>{step--;draw()},'subtle-button'):null,
   step<3?btn('Next stage',()=>{step++;draw()},'primary'):btn('Done',()=>d.close(),'subtle-button')));
 }
 add(d,row(el('strong','Reading workshop'),btn('Close',()=>d.close())),content);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}

function teachingTable(c){
 const panel=el('section','','visual-table'),table=el('table'),head=el('tr'),info=el('div','','table-inspector');
 c.cols.forEach(v=>head.append(el('th',v)));table.append(head);
 info.append(note('Select a highlighted form to inspect and practise it.'));
 c.rows.forEach((r,i)=>{
  const tr=el('tr');
  r.forEach((v,j)=>{
   const cell=el(j?'td':'th'),q=c.cols[0]==='Pattern'?(j===0?StudioGrammarLab.question('lab:'+c.id+':'+i+':0'):null):StudioGrammarLab.question('lab:'+c.id+':'+i+':'+j);
   if(q)cell.append(btn(v,()=>{info.replaceChildren(el('strong',r[0]+' · '+c.cols[j]),el('p',q.answer,'table-answer'),
    row(btn('Practice this form',()=>quiz([q],{title:c.title}),'primary'),
     btn('Flashcard',()=>reviewDeck([cardFromQuestion(q)],c.title),'subtle-button')))},'form-cell'));
   else cell.textContent=v;
   tr.append(cell);
  });table.append(tr);
 });
 return add(panel,add(el('div','','table-scroll'),table),info);
}
function teachingStudio(){
 const lesson=StudioTeaching.lesson(teachId)||(teachId?.startsWith('map-')?StudioSyllabus.lesson(teachId.slice(4)):null);
 if(!lesson){teachId=null;teachLibraryMode==='map'?syllabusLibrary():teachingLibrary();return}
 const openReference=()=>{const ref=lesson.syllabus?.chartRef||(!lesson.syllabus?lesson.chart.id:null);if(ref)openLabChart(ref);else go('Grammatik')};
 const {chart:c}=lesson,steps=['Notice','Understand','Check','Transfer','Reflect'];
 const checks=lesson.checks.length?lesson.checks:lesson.forms.filter((_,i,a)=>i===0||i===Math.floor(a.length/2)||i===a.length-1).slice(0,3);
 teachCheck=Math.min(teachCheck,Math.max(0,checks.length-1));
 function move(step){teachStep=Math.max(0,Math.min(4,step));persistRoute();render();window.scrollTo(0,0)}
 const rail=el('nav','','teach-steps');rail.setAttribute('aria-label','Lesson stages');
 steps.forEach((name,i)=>{
  const b=btn('',()=>move(i),'teach-step'+(i===teachStep?' active':''));if(i===teachStep)b.setAttribute('aria-current','step');
  add(b,el('span',String(i+1),'teach-step-number'),el('strong',name));rail.append(b);
 });
 const pane=el('section','','teach-pane'),header=add(el('section','','teach-hero'),
  add(el('div'),el('span',c.level+' · '+c.topic,'teach-kicker'),el('h1',c.title),note(lesson.goal)),
  el('span',lesson.authored?'Guided lesson':'Reference lesson','teach-badge'));
 const stage=el('div','','teach-stage');
 if(teachStep===0){
  add(pane,el('span','01 · NOTICE','section-label'),el('h2','Start with an example'),
   note('Read the German sentence. Tap any word to explore its meaning and forms.'),
   add(el('div','','teach-example'),sentenceText(c.example,'teach-sentence'),c.english?note(c.english):null,
    row(btn('Listen to example',()=>speakWord(c.example),'subtle-button'),btn('Open grammar reference',openReference,'subtle-button'))));
  if(lesson.contrast){const [a,b,why]=lesson.contrast;
   add(pane,el('h3','Compare the examples'),add(el('div','','teach-contrast'),
    add(el('div'),el('span','Example A','section-label'),sentenceText(a,'teach-sentence')),
    add(el('div'),el('span','Example B','section-label'),sentenceText(b,'teach-sentence'))),note(why));
  }
 }else if(teachStep===1){
  const list=el('ol','','teach-reasoning');
  lesson.steps.forEach((s,i)=>list.append(add(el('li'),el('span',String(i+1),'teach-step-number'),el('strong',s))));
  add(pane,el('span','02 · UNDERSTAND','section-label'),el('h2','How the pattern works'),list,
   add(el('div','','teach-example'),el('strong','Reference rule'),note(c.rule),sentenceText(c.example,'teach-sentence')),
   lesson.syllabus?null:teachingTable(c),btn('Explore grammar reference',openReference,'subtle-button'));
 }else if(teachStep===2){
  if(!checks.length){add(pane,note('No automatic form checks are available for this reference. Continue to the transfer task.'))}
  else{
   const q=checks[teachCheck],choices=el('div','','teach-choices'),feedback=el('div','','teach-feedback');feedback.hidden=true;feedback.setAttribute('role','status');
   let value='',locked=false,input=null;const options=[];
   const check=btn('Check answer',()=>submit(false),'primary');check.disabled=true;
   const reveal=btn('Reveal answer',()=>submit(true),'subtle-button');
   const hint=btn('Show hint',()=>{hintBox.hidden=false},'subtle-button'),hintBox=note(q.hint);hintBox.hidden=true;
   const next=btn(teachCheck===checks.length-1?'Continue to transfer':'Next check',()=>{
    if(teachCheck===checks.length-1)move(3);else{teachCheck++;persistRoute();render()}
   },'primary');next.hidden=true;
   async function submit(revealed){
    if(locked||(!revealed&&!value.trim()))return;locked=true;
    const ok=!revealed&&norm(value)===norm(q.answer);
    check.disabled=true;reveal.disabled=true;options.forEach(b=>b.disabled=true);if(input)input.disabled=true;
    const saved=await event('Grammatik',q.id,ok,q.answer);
    feedback.className='teach-feedback '+(ok?'good':'bad');feedback.hidden=false;
    add(feedback,el('strong',ok?'Correct':'Review the answer'),!ok?el('p',q.answer,'reference-answer'):null,
     note(q.explanation||q.hint||c.rule),!saved?note('Progress could not be saved locally.'):null);
    next.hidden=false;hint.disabled=true;
   }
   if(q.choices){
    for(const choice of shuffle(q.choices)){const b=btn(choice,()=>{
     if(locked)return;value=choice;check.disabled=false;
     options.forEach(x=>{x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('chosen',x===b)});
    },'teach-choice');b.setAttribute('aria-pressed','false');options.push(b);choices.append(b)}
   }else{
    input=el('input');input.type='text';input.lang='de';input.setAttribute('aria-label','Your answer in German');
    input.oninput=()=>{value=input.value;check.disabled=!value.trim()};choices.append(input);
   }
   add(pane,el('span','03 · CHECK','section-label'),el('h2','Check your understanding'),note((teachCheck+1)+' / '+checks.length+' checks'),
    el('p',q.prompt,'teach-prompt'),choices,row(hint,check,reveal),hintBox,feedback,next);
  }
 }else if(teachStep===3){
  const id='teach:'+c.id,draft=loadDraft(id),area=el('textarea'),status=note('Your draft is saved privately on this device.');
  area.lang='de';area.rows=4;area.value=draft.text;area.setAttribute('aria-label','Your transfer sentence');
  const model=el('details','','teach-model');add(model,el('summary','Compare with a model'),el('p',lesson.model,'teach-sentence'));
  const checks=lesson.criteria.map((text,i)=>{
   const box=el('input');box.type='checkbox';box.checked=!!draft.checks?.[i];
   return {box,label:add(el('label','','teach-criterion'),box,el('span',text))};
  });
  const update=()=>{saveDraft(id,area.value,checks.map(x=>x.box.checked));updateDraftStatus(status)};
  area.oninput=update;checks.forEach(x=>x.box.onchange=update);
  const mark=btn('Record self-check',async()=>{
   if(!area.value.trim()||!checks.every(x=>x.box.checked))return;
   await event('Schreibjournal','teach-transfer:'+c.id,true,'Self-checked transfer','self-practice');
   move(4);
  },'primary');
  function enabled(){mark.disabled=!area.value.trim()||!checks.every(x=>x.box.checked)}
  area.addEventListener('input',enabled);checks.forEach(x=>x.box.addEventListener('change',enabled));enabled();
  add(pane,el('span','04 · TRANSFER','section-label'),el('h2','Use it in your own words'),el('p',lesson.transfer,'teach-prompt'),
   area,status,model,el('h3','Self-check'),...checks.map(x=>x.label),note('This self-check records practice, not an assessed correct answer.'),mark);
 }else{
  const idx=StudyDirector.index(state),assessed=checks.map(q=>StudyDirector.assess(q,state,idx)),correct=assessed.filter(a=>a.last&&!a.mistake).length;
  const missed=assessed.filter(a=>a.mistake).map(a=>a.q);
  add(pane,el('span','05 · REFLECT','section-label'),el('h2','Review and continue'),
   note(correct+' / '+checks.length+' checks currently correct. Repeat any uncertain forms later.'),
   progressBar(Math.round(100*correct/Math.max(1,checks.length)),'Lesson check results'),
   row(btn('Repeat checks',()=>{teachCheck=0;move(2)},'primary'),
    missed.length?btn('Retry missed checks',()=>quiz(missed,{title:c.title,onDone:()=>move(4)})):null,
    btn('Review as flashcards',()=>reviewDeck(checks.map(cardFromQuestion),c.title)),
    btn('Browse lessons',()=>{teachId=null;teachStep=0;teachCheck=0;render();persistRoute()})));
 }
 const footer=row(teachStep>0?btn('Previous stage',()=>move(teachStep-1),'subtle-button'):null,
  teachStep<4?btn('Next stage',()=>move(teachStep+1),'primary'):null);
 add(stage,pane,footer);
 add(body,row(btn('← Teaching library',()=>{teachId=null;teachStep=0;teachCheck=0;render();persistRoute()},'subtle-button')),
  header,rail,stage,
  lesson.syllabus&&StudioProduction.items.some(q=>q.topic===lesson.syllabus.id)?row(btn('Practice sentence production',()=>productionStudio(lesson.syllabus.id),'subtle-button')):null,
  lesson.syllabus?row(btn('Connected learning map',()=>curriculumMap(lesson.syllabus.id),'subtle-button')):null,
  lesson.syllabus?row(btn('Three-format grammar check',()=>quiz(StudioGrammarMastery.variants.map(v=>StudioGrammarMastery.question(lesson.syllabus.id,v)),{title:lesson.syllabus.title,onDone:()=>openSyllabus(lesson.syllabus.id)}),'subtle-button'),
   btn('Grammar mastery workspace',()=>openGrammarMastery(lesson.syllabus.level),'subtle-button')):null,
  teachId?.startsWith('map-')?missionLinks(teachId.slice(4)):null);
}
function missionLinks(ref){
 const related=StudioMissions.items.filter(m=>m.refs.includes(ref));
 if(!related.length)return null;
 return card(el('h2','Use this grammar in a mission'),row(...related.map(m=>btn(m.title,()=>openMission(m.id),'subtle-button'))));
}
function openSyllabus(id){
 if(!StudioSyllabus.find(id))return;
 teachLibraryMode='map';teachId='map-'+id;teachStep=0;teachCheck=0;go('Teaching studio');
}
function librarySwitcher(){
 return row(btn('Grammar coverage map',()=>{teachLibraryMode='map';render()},teachLibraryMode==='map'?'primary':'subtle-button'),
  btn('Interactive references',()=>{teachLibraryMode='references';render()},teachLibraryMode==='references'?'primary':'subtle-button'));
}
function syllabusLibrary(){
 let level=teachFilter||state.level,domain='',statusFilter='';
 const levels=el('div','','teach-levels'),domains=el('select'),status=el('select'),search=el('input'),grid=el('div','','teach-library-grid'),summary=el('div','','syllabus-summary'),count=note('');
 domains.setAttribute('aria-label','Grammar domain');status.setAttribute('aria-label','Assessment status');
 search.type='search';search.placeholder='Search grammar topics';search.setAttribute('aria-label','Search grammar coverage');
 const option=(select,value,label)=>{const o=el('option',label);o.value=value;select.append(o)};
 option(domains,'','All domains');for(const d of Object.keys(StudioSyllabus.summary().domains).sort())option(domains,d,d);
 option(status,'','All progress');option(status,'new','Not attempted');option(status,'learning','In progress');option(status,'weak','Needs review');option(status,'done','Checks correct');
 const index=StudyDirector.index(state);
 function progressFor(x){
  const checks=[StudioSyllabus.question(x.id),StudioSyllabus.question(x.id,'order')].map(q=>StudyDirector.assess(q,state,index));
  const tried=checks.filter(q=>q.last).length,correct=checks.filter(q=>q.last&&!q.mistake).length;
  return {tried,correct,kind:checks.some(q=>q.mistake)?'weak':correct===2?'done':tried?'learning':'new'};
 }
 function draw(){
  grid.replaceChildren();summary.replaceChildren();
  const base=StudioSyllabus.items.filter(x=>level==='All levels'||x.level===level);
  const stats=base.map(x=>({x,p:progressFor(x)})),done=stats.filter(r=>r.p.kind==='done').length;
  add(summary,add(el('div'),el('strong',String(base.length)),el('small','Topics in map')),
   add(el('div'),el('strong',String(done)),el('small','Both checks correct')),
   add(el('div'),el('strong',String(stats.filter(r=>r.p.kind==='weak').length)),el('small','Topics to review')));
  const query=search.value.trim().toLocaleLowerCase();
  const items=stats.filter(({x,p})=>(!domain||x.domain===domain)&&(!statusFilter||p.kind===statusFilter)&&
   [x.title,x.rule,x.example,x.domain].join(' ').toLocaleLowerCase().includes(query));
  count.textContent=items.length+' topics shown';
  for(const {x,p} of items){
   const b=btn('',()=>openSyllabus(x.id),'teach-library-card syllabus-card');
   add(b,el('span',x.level+' · '+x.domain,'section-label'),el('strong',x.title),el('small',x.rule),
    progressBar(50*p.tried,x.title+' checks attempted'),el('small',p.correct+' / 2 latest checks correct'));
   grid.append(b);
  }
  if(!items.length)grid.append(note('No matching topics. Change a filter to explore the map.'));
 }
 for(const l of [...DATA.levels,'All levels']){
  const b=btn(l,()=>{level=l;teachFilter=l;for(const x of levels.children)x.setAttribute('aria-pressed',String(x.textContent===l));draw()},'teach-level');
  b.setAttribute('aria-pressed',String(l===level));levels.append(b);
 }
 domains.onchange=()=>{domain=domains.value;draw()};status.onchange=()=>{statusFilter=status.value;draw()};search.oninput=draw;
 const sources=el('details','','teach-model');add(sources,el('summary','Scope and reference sources'),
  note('This is an original teaching inventory with suggested level placement. The CEFR describes communicative proficiency and does not prescribe a complete German grammar list. Regional, historical and specialist variation extends beyond this map.'));
 for(const [label,url] of [['Council of Europe · CEFR descriptors','https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search'],['IDS Mannheim · Systematische Grammatik','https://grammis.ids-mannheim.de/systematische-grammatik'],['Goethe-Institut · A1–C2 levels','https://www.goethe.de/de/spr/kur/stu.html']]){
  const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';sources.append(a);
 }
 add(body,librarySwitcher(),add(el('section','','teach-hero'),add(el('div'),el('span','GRAMMAR COVERAGE MAP','teach-kicker'),
  el('h1','Learn grammar step by step'),note('Explore the suggested A1–C2 syllabus by topic, practice each pattern and track your checks.'))),
  summary,add(el('section','','teach-library-filters'),levels,search,row(domains,status)),count,grid,sources);
 draw();
}

function teachingLibrary(){
 const filter=teachFilter||state.level,search=el('input');search.type='search';search.placeholder='Search grammar lessons';search.setAttribute('aria-label','Search teaching library');
 const levels=el('div','','teach-levels'),grid=el('div','','teach-library-grid'),count=note('');
 let selected=filter,authored=false;
 const only=btn('Guided lessons only',()=>{authored=!authored;only.setAttribute('aria-pressed',String(authored));draw()},'subtle-button');only.setAttribute('aria-pressed','false');
 const history=StudyDirector.index(state);
 function draw(){
  grid.replaceChildren();
  const items=StudioTeaching.all().filter(x=>(selected==='All levels'||x.level===selected)&&(!authored||x.authored)&&
   (x.title+' '+StudioGrammarLab.byId.get(x.id).topic).toLowerCase().includes(search.value.trim().toLowerCase()))
   .sort((a,b)=>Number(b.authored)-Number(a.authored)||a.title.localeCompare(b.title));
  count.textContent=items.length+' teaching references';
  for(const item of items){
   const lesson=StudioTeaching.lesson(item.id),qs=lesson.checks.length?lesson.checks:lesson.forms;
   const tried=qs.filter(q=>history.latest.has(StudyDirector.key(q))).length;
   const b=btn('',()=>openTeaching(item.id),'teach-library-card');
   add(b,el('span',item.level+' · '+lesson.chart.topic,'section-label'),el('strong',item.title),
    el('small',item.authored?'Worked contrasts · guided checks':'Rule · table · form practice'),
    progressBar(Math.round(100*tried/Math.max(1,qs.length)),item.title+' checks'),
    el('small',tried+' / '+qs.length+' checks attempted'));
   grid.append(b);
  }
 }
 for(const level of [...DATA.levels,'All levels']){
  const b=btn(level,()=>{selected=level;teachFilter=level;for(const x of levels.children)x.setAttribute('aria-pressed',String(x.textContent===level));draw()},'teach-level');
  b.setAttribute('aria-pressed',String(level===selected));levels.append(b);
 }
 search.oninput=draw;
 add(body,librarySwitcher(),add(el('section','','teach-hero'),add(el('div'),el('span','TEACHING STUDIO','teach-kicker'),
  el('h1','Learn grammar step by step'),note('Study examples, understand the rule, check your knowledge and use it in your own words.'))),
  add(el('section','','teach-library-filters'),levels,search,only),count,grid);
 draw();
}

// The mastery workspace uses only assessed grammar responses. Flashcard
// ratings and self-reported writing remain separate from this evidence.
function openGrammarMastery(initial=state.level){
 const M=StudioGrammarMastery,d=el('dialog','','grammar-dialog mastery-dialog'),content=el('div','','mastery-content');
 const level=el('select'),filter=el('select'),status=note(''),list=el('div','','mastery-list');
 level.setAttribute('aria-label','Mastery level');filter.setAttribute('aria-label','Mastery status');
 for(const l of M.levels){const o=el('option',l);o.value=l;level.append(o)}level.value=M.levels.includes(initial)?initial:state.level;
 for(const [id,title] of [['all','All topics'],['new','Not started'],['learning','In progress'],['review','Needs review'],['ready','Checks correct'],['retained','Repeated on separate days']]){
  const o=el('option',title);o.value=id;filter.append(o)
 }filter.value='all';
 function start(qs,title){if(!qs.length)return;d.close();quiz(qs,{title,onDone:()=>{render();openGrammarMastery(level.value)}})}
 const startPlan=btn('Start 12-topic session',()=>start(M.plan(level.value,state.events,12),level.value+' · Grammar mastery'),'primary');
 const retest=btn('Retest due checks',()=>start(M.retests(level.value,state.events),level.value+' · Spaced grammar retest'),'subtle-button');
 function draw(){
  const rows=M.overview(level.value,state.events),ready=rows.filter(x=>['ready','retained'].includes(x.kind)).length,retained=rows.filter(x=>x.kind==='retained').length;
  const due=M.retests(level.value,state.events,25);
  status.textContent=ready+' / '+rows.length+' topics with all checks correct · '+retained+' repeated on separate days · '+due.length+' retests due';
  retest.disabled=!due.length;
  list.replaceChildren();
  for(const r of rows.filter(x=>filter.value==='all'||x.kind===filter.value)){
   const labels={new:'Not started',learning:'In progress',review:'Needs review',ready:'Checks correct',retained:'Repeated on separate days'};
   const tile=add(el('article','','mastery-topic'),el('span',r.topic.domain+' · '+labels[r.kind],'section-label'),el('strong',r.topic.title),
    progressBar(100*r.correct/3,r.topic.title+' checks correct'),el('small',r.correct+'/3 correct · '+r.retained+'/3 repeated after 24 hours'),
    row(btn('Practice topic',()=>start(M.variants.map(v=>M.question(r.topic.id,v)),r.topic.title),'subtle-button'),
     r.topic.chartRef?btn('View reference',()=>openLabChart(r.topic.chartRef),'subtle-button'):null));
   list.append(tile);
  }
  if(!list.children.length)list.append(note('No topics match this status.'));
 }
 level.onchange=filter.onchange=draw;
 add(content,row(el('h2','Grammar mastery'),btn('Close',()=>d.close())),note('Practise form, sentence reconstruction and a fresh context. Repeat each check at least 24 hours later to record retention. This is a practice indicator.'),
  row(level,filter),status,row(startPlan,retest),list);
 d.append(content);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function grammarMasteryCard(){
 const rows=StudioGrammarMastery.overview(state.level,state.events),ready=rows.filter(x=>['ready','retained'].includes(x.kind)).length;
 return add(el('section','','mastery-banner'),el('span','GRAMMAR MASTERY','section-label'),
  el('h2','Check and retain each pattern'),note(state.level+' · '+ready+' / '+rows.length+' topics with all three checks correct'),
  row(btn('Open mastery workspace',()=>openGrammarMastery(),'primary'),btn('Study grammar syllabus',()=>{teachId=null;teachLibraryMode='map';teachFilter=state.level;go('Teaching studio')},'subtle-button')));
}
function grammar(){
 const evidence=labEvidence(),hero=el('section','','lab-hero'),heading=el('div','','lab-hero-copy');
 add(heading,el('span','GRAMMAR LAB','section-label'),el('h1','See how German fits together'),
  note('Explore cases, verb forms and sentence structure through interactive tables and focused practice.'));
 const level=el('select');level.setAttribute('aria-label','Grammar level');
 for(const l of [...DATA.levels,'All levels']){const o=el('option',l);o.value=l;level.append(o)}level.value=state.level;
 const search=el('input');search.type='search';search.placeholder='Search grammar, e.g. Dativ, passive, adjective';search.setAttribute('aria-label','Search grammar lab');
 const topics=[...new Set(StudioGrammarLab.charts.map(c=>c.topic))],topic=el('select');topic.setAttribute('aria-label','Grammar topic');
 for(const t of ['All topics',...topics]){const o=el('option',t);o.value=t;topic.append(o)}topic.value='All topics';
 const grid=el('div','','lab-grid'),count=note(''),summary=el('div','','lab-summary');let reviewOnly=false;
 function draw(){
  const idx=reviewOnly?StudyDirector.index(state):null;
  const q=search.value.toLowerCase(),list=StudioGrammarLab.charts.filter(c=>(!reviewOnly||StudioGrammarLab.questions(c).some(q=>{const a=StudyDirector.assess(q,state,idx);return a.mistake||a.due||a.hard}))&&(level.value==='All levels'||c.level===level.value)&&
   (topic.value==='All topics'||c.topic===topic.value)&&[c.title,c.rule,c.topic,c.example,...c.cols,...c.rows.flat()].join(' ').toLowerCase().includes(q));
  grid.replaceChildren();summary.replaceChildren();
  const stats=list.map(c=>chartProgress(c,evidence)),seen=stats.reduce((n,x)=>n+x.seen,0),total=stats.reduce((n,x)=>n+x.total,0);
  add(summary,el('strong',seen+' / '+total,'lab-number'),note('Forms and patterns attempted in this selection'),progressBar(Math.round(100*seen/Math.max(1,total)),'Grammar coverage'));
  count.textContent=list.length+' interactive references';
  for(let [i,c] of list.entries()){
   const s=stats[i],tile=btn('',()=>openLabChart(c.id),'lab-tile');
   add(tile,el('span',c.level+' · '+c.topic,'section-label'),el('strong',c.title),note(c.rule),
    progressBar(Math.round(100*s.seen/Math.max(1,s.total)),c.title+' practice'),el('small',s.seen+' / '+s.total+' tried · '+s.correct+' latest correct','st-note'));
   grid.append(tile);
  }
  if(!list.length)grid.append(note('No matching references. Try another level or topic.'));
 }
 add(hero,heading,summary);
 const reviewFilter=btn('Needs review',()=>{reviewOnly=!reviewOnly;reviewFilter.setAttribute('aria-pressed',String(reviewOnly));draw()},'subtle-button');
 reviewFilter.setAttribute('aria-pressed','false');
 const filters=add(el('section','','lab-filters'),level,topic,search,reviewFilter);
 level.onchange=topic.onchange=draw;search.oninput=draw;
 const reference=el('details','','lab-reference'),refBody=el('div','','lab-reference-body');let loaded=false;
 reference.append(el('summary','All original lessons and reference tables'),refBody);
 reference.ontoggle=()=>{
  if(!reference.open||loaded)return;loaded=true;
  GrammarStudio.render({body:refBody,el,add,btn,card,note,row,state,save,event,quiz,levelSelect,go,reviewDeck,aiButton,topicDetail,openUnit,interactiveTable,grammarVisual,sentenceText,atlasLinks:ref=>atlasLinks(atlasGraph.linkedCompetencies(ref),'Connected learning competencies')});
 };
 add(body,hero,grammarMasteryCard(),row(btn('Open teaching studio',()=>go('Teaching studio'),'primary'),btn('Grammar contrast studio',grammarContrasts),btn('Cross-level map',()=>curriculumMap())),filters,count,grid,networkStrip('Connect grammar to practice','Follow a rule into course examples and vocabulary.',[btn('Course pathway',()=>go('Course'),'network-shortcut'),btn('Word explorer',()=>go('Wörter'),'network-shortcut'),btn('Skill studio',()=>go('Skill studio'),'network-shortcut')]),row(btn('Visual grammar',visualGrammarLibrary),btn('Saved grammar',savedGrammar)),reference);draw();
}
// The learning atlas is derived from existing encrypted answer history.
function openAtlasResource(node){
 if(!node)return;
 if(['unit','lesson'].includes(node.type)&&DATA.levels.includes(node.level)){state.level=node.level;save()}
 if(node.type==='unit'){const u=StudioCourse.units.find(x=>x.id===node.ref);if(u)openUnit(u)}
 else if(node.type==='lesson'){const m=StudioExtension.find(node.ref)||StudioExtension.modules.find(x=>x.id===node.ref);if(m?.writing)openExtension(m);else{readerUnit=node.ref;go('Reader')}}
 else if(node.type==='grammar'){
  const q=resolveQuestion('Grammatik',node.id),d=el('dialog','','grammar-dialog');if(!q)return;
  add(d,row(el('h2',node.title),btn('Close',()=>d.close())),note(StudioReview.explanations[Number(node.id.slice(5))]||''),el('p',node.rule),sentenceText(node.example,'st-output'),grammarVisual(GrammarStudio.chapters.find(g=>g.id===node.id)),row(btn('Practice rule',()=>{d.close();quiz([q],{title:node.title})},'primary'),btn('Flashcard',()=>{d.close();reviewDeck([cardFromQuestion(q)],node.title)})),atlasLinks(curriculumConnections().forGrammar(node.id).skills,'Connected competencies'),grammarConnections(node.id));d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
 }
 else if(node.type==='competency')atlasDetail(node);
}
function atlasLinks(nodes,title='Related competencies'){
 const links=[...new Map((nodes||[]).filter(Boolean).map(n=>[n.id,n])).values()];if(!links.length)return null;
 return add(el('div','','atlas-links'),el('strong',title),add(el('div','','atlas-link-row'),...links.map(n=>btn(n.level+' · '+n.title,()=>atlasDetail(n),'atlas-link'))));
}
function atlasLevelCard(level){
 const summary=StudioAtlas.overview(level,state),complete=summary.filter(r=>r.correct===r.total).length,observed=summary.reduce((a,r)=>a+r.seen,0),total=summary.reduce((a,r)=>a+r.total,0);
 return add(el('section','','card atlas-summary'),row(el('span',level,'level-chip'),el('strong','Competency pathway')),el('h3',complete+' / '+summary.length+' competencies demonstrated in current tasks'),progressBar(Math.round(100*observed/Math.max(1,total)),'Competency assessment coverage'),note(observed+' / '+total+' assessment items attempted. Open the map to study or review individual skills.'),
 row(btn('Start competency diagnostic',()=>atlasSession(level,true),'primary'),btn('Explore learning map',()=>go('Wissen'))));
}
function atlasSession(level,diagnostic=false){
 const qs=StudioAtlas.plan(level,state,{limit:10,diagnostic});
 quiz(qs,{title:level+(diagnostic?' · Competency diagnostic':' · Connected practice'),onDone:()=>{activeQuiz=false;render()}});
}
function atlasProgressCard(){
 return card(el('h2','Competency evidence by level'),note('Evidence comes from checked assessment answers; flashcard ratings and self-practice are separate. Repeated success means correct answers at least 24 hours apart, not a certified CEFR result. Self-practice is counted separately.'),
 ...DATA.levels.map(level=>{
  const rs=StudioAtlas.overview(level,state),assessed=rs.reduce((a,r)=>a+r.seen,0),correct=rs.reduce((a,r)=>a+r.correct,0),total=rs.reduce((a,r)=>a+r.total,0),retained=rs.filter(r=>r.status==='Repeated success').length;
  return add(el('div','','atlas-progress-level'),row(el('strong',level),note(correct+' / '+total+' latest correct · '+retained+' skills with repeated success')),progressBar(Math.round(100*assessed/Math.max(1,total)),level+' assessment coverage'),btn('Open '+level+' map',()=>{state.level=level;save();go('Wissen')},'subtle-button'));
 }));
}
function atlasCatalogue(){
 const filter=el('select'),search=el('input'),status=el('select'),grid=el('div','','atlas-grid'),summary=note('');
 filter.setAttribute('aria-label','Competency strand');status.setAttribute('aria-label','Competency status');search.type='search';search.placeholder='Search competencies, examples or rules';
 [['','All skill strands'],...Object.entries(StudioAtlas.strands).map(([id,x])=>[id,x.label])].forEach(([id,title])=>{let o=el('option',title);o.value=id;filter.append(o)});
 ['All statuses','Not assessed','Needs review','In progress','Demonstrated in these tasks','Repeated success'].forEach((label,i)=>{let o=el('option',label);o.value=i?label:'';status.append(o)});
 function draw(){
  grid.replaceChildren();
  const results=StudioAtlas.overview(state.level,state).filter(r=>(!filter.value||r.node.strand===filter.value)&&(!status.value||r.status===status.value)&&(!search.value.trim()||norm(r.node.title+' '+r.node.guide+' '+r.node.example).includes(norm(search.value))));
  summary.textContent=results.length+' competencies · '+state.level;
  for(const r of results){
   const n=r.node,b=btn('',()=>atlasDetail(n),'atlas-tile'+levelClass(n.level));
   add(b,el('span',StudioAtlas.strands[n.strand].label,'atlas-strand'),el('strong',n.title),el('span',r.status,'atlas-status '+atlasTone(r)),progressBar(Math.round(100*r.correct/Math.max(1,r.total)),n.title+' latest correct'),note(r.correct+'/'+r.total+' latest correct'+(r.selfPracticed?' · Self-practice done':'')));grid.append(b);
  }
  if(!results.length)grid.append(note('No matching competencies. Clear the filters.'));
 }
 filter.onchange=status.onchange=search.oninput=draw;draw();
 const counts=atlasGraph.counts;
 return add(el('section','','atlas-catalogue'),card(el('h2','Connected learning pathway'),note('10 skill strands at each level · '+counts.competency+' competencies · '+StudioAtlas.questions.length+' targeted assessment items. Each competency connects to foundations, applied lessons and reference rules.'),row(btn('Start competency diagnostic',()=>atlasSession(state.level,true),'primary'),btn('Adaptive connected practice',()=>atlasSession(state.level,false)))),search,row(filter,status),summary,grid);
}
function atlasTone(r){return r.weak?'atlas-weak':r.status==='Repeated success'?'atlas-retained':r.correct===r.total?'atlas-good':r.seen?'atlas-learning':'atlas-new'}
function atlasDetail(initial){
 if(!initial)return;
 const d=el('dialog','','grammar-dialog atlas-dialog');
 function show(n){
  d.replaceChildren();const r=StudioAtlas.stats(n,state);
  const close=()=>d.close(),related=(xs)=>add(el('div','','atlas-link-row'),...xs.map(x=>btn(x.level+' · '+x.title,()=>show(x),'atlas-link')));
  const deps=n.requires.map(id=>StudioAtlas.byId.get(id)).filter(Boolean),next=StudioAtlas.competencies.filter(x=>x.requires.includes(n.id));
  const graph=add(el('section','','atlas-path'),el('h3','Learning connections'),
   deps.length?add(el('div','','atlas-path-section'),el('span','Builds on','atlas-edge-label'),related(deps)):null,
   add(el('div','','atlas-current-node'),el('span',n.level+' · '+StudioAtlas.strands[n.strand].label,'eyebrow'),el('strong',n.title)),
   next.length?add(el('div','','atlas-path-section'),el('span','Prepares you for','atlas-edge-label'),related(next)):null);
  const solution=el('details');add(solution,el('summary','English meaning'),el('p',n.translation));
  const review=()=>{close();reviewDeck(n.questions.filter(q=>q.mode!=='listen').map(cardFromQuestion),n.title,{onDone:()=>{render();atlasDetail(n)}})};
  const practice=()=>{close();quiz(StudioCourse.practiceOrder(n.questions,state),{title:n.level+' · '+n.title,onDone:()=>{render();atlasDetail(n)}})};
  const rules=atlasGraph.neighbors(n.id).filter(e=>e.node.type==='grammar').map(e=>e.node);
  const ruleList=add(el('div','','atlas-rule-list'),...rules.map(g=>{const x=el('details');add(x,el('summary',g.title),note(StudioReview.explanations[Number(g.id.slice(5))]||''),el('p',g.rule),sentenceText(g.example,'st-output'),grammarVisual(GrammarStudio.chapters.find(x=>x.id===g.id)),btn('Practice this rule',()=>{close();quiz([resolveQuestion('Grammatik',g.id)],{title:g.title,onDone:()=>{render();atlasDetail(n)}})},'subtle-button'));return x}));
  const tables=atlasGraph.neighbors(n.id).filter(e=>e.node.type==='table').map(e=>GrammarStudio.tables.find(t=>t.id===e.node.ref)).filter(Boolean);
  const tableSection=tables.length?card(el('h3','Interactive form tables'),...tables.map(t=>{
   const details=el('details'),table=el('table','','atlas-paradigm'),head=el('tr');t.cols.forEach(v=>head.append(el('th',v)));table.append(head);
   const qs=[];
   t.rows.forEach((r,i)=>{const tr=el('tr');r.forEach((cell,j)=>{tr.append(el(j?'td':'th',cell));if(j&&cell!=='—'&&t.id!=='prep'){const q=GrammarStudio.tableQuestion('table:'+t.id+':'+i+':'+(j-1));if(q)qs.push(q)}});table.append(tr)});
   add(details,el('summary',t.title),note(t.desc),interactiveTable(t),qs.length?btn('Practice table forms',()=>{close();quiz(StudioKnowledge.prioritize(qs,state).slice(0,16),{title:t.title,onDone:()=>{render();atlasDetail(n)}})},'subtle-button'):null);return details
  })):null;
  const u=StudioCourse.units.find(u=>u.id===n.unitId);
  const openRelated=fn=>{document.querySelectorAll('dialog.grammar-dialog[open]').forEach(x=>x.close());if(d.open)d.close();fn()};
  const resources=u?card(el('h3','Apply this skill in context'),btn(u.title,()=>openRelated(()=>{state.level=u.level;save();openUnit(u)}),'primary'),...StudioExtension.forUnit(u.id).map(m=>btn(m.title,()=>openRelated(()=>{state.level=m.level;save();openExtension(m)}),'subtle-button'))):null;
  const practiceBox=el('input');practiceBox.type='checkbox';practiceBox.checked=r.selfPracticed;
  const mark=btn(r.selfPracticed?'Self-practice recorded':'Record self-practice',async()=>{
   if(!practiceBox.checked)return;const ok=await event('AtlasPractice',n.practiceId,true,'Self-reported practice','self-practice');if(ok)show(n)
  },'primary');mark.disabled=!practiceBox.checked||r.selfPracticed;practiceBox.onchange=()=>{mark.disabled=!practiceBox.checked||r.selfPracticed};
  const overview=el('div','','study-pane'),exercise=el('div','','study-pane'),links=el('div','','study-pane'),reference=el('div','','study-pane');
  add(overview,add(el('div','','atlas-evidence'),el('span',r.status,'atlas-status '+atlasTone(r)),note(r.correct+'/'+r.total+' latest correct · '+r.retained+' with repeat success'),progressBar(Math.round(100*r.correct/Math.max(1,r.total)),'Competency evidence')),
   card(el('h3','Learn the skill'),el('p',n.guide),sentenceText(n.example,'st-output atlas-example'),solution,btn('Listen to example',()=>speakWord(n.example),'subtle-button')),
   btn('Practice competency',practice,'primary'));
  add(exercise,row(btn('Practice competency',practice,'primary'),n.questions.some(q=>q.mode!=='listen')?btn('Flashcards',review):null),
   card(el('h3','Independent practice'),note(n.practice),add(el('label','','atlas-self-check'),practiceBox,el('span','I completed and checked this practice.')),mark,note('Self-reported practice is not an assessed answer.')));
  add(links,graph,resources);
  add(reference,rules.length?card(el('h3','Reference rules'),ruleList):note('No additional reference rules for this skill.'),tableSection);
  add(d,row(el('span',n.level+' · '+StudioAtlas.strands[n.strand].label,'level-chip'),btn('Close',close)),el('h2',n.title),
   layerTabs([['overview','Overview',overview],['practice','Practice',exercise],['links','Connections',links],['reference','Reference',reference]],'overview'));
 }
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);show(initial);d.showModal();
}
// The map connects existing lessons. Study history remains in the normal profile state.
function knowledge(){
 const topics=StudioKnowledge.topics;
 const search=el('input');search.type='search';search.placeholder='Search study topics';
 const list=el('div','','grammar-grid');
 function draw(){
  list.replaceChildren();let query=norm(search.value);
  topics.filter(t=>norm(t.title).includes(query)).forEach(t=>{
   const qs=StudioKnowledge.questions(t,GrammarStudio.chapters);
   const stats=StudioKnowledge.mastery(qs,state),mastered=stats.covered;
   const b=btn('',()=>topicDetail(t),'grammar-tile topic-tile');
   add(b,el('span',t.level,'eyebrow'),el('strong',t.title),note(mastered+' / '+qs.length+' studied · '+(stats.accuracy===null?'Not assessed':stats.accuracy+'% recent accuracy')),
    add(el('div','','topic-track'),Object.assign(el('span'),{})));
   b.lastChild.firstChild.style.width=(100*mastered/Math.max(1,qs.length))+'%';list.append(b);
  });
 }
 search.oninput=draw;
 add(body,sectionHeading('Knowledge map','Explore the linked competencies from A1 to C2. Your progress comes from observed answers, not estimated proficiency.'),levelRail(),atlasCatalogue(),el('h2','Grammar reference map'),search,
  card(el('h2','Adaptive practice'),note('Combines vocabulary, case forms and grammar, prioritizing unresolved mistakes and due cards.'),
   row(levelSelect(),btn('Start adaptive practice',mixedAdaptivePractice,'primary'))),list,
  el('h2','Vocabulary connections'),add(el('div','','grammar-grid'),...StudioLearning.themes.map(t=>{
   const linked=StudioLearning.themeWords(t,words);
   return btn(t.title+' · '+linked.length+' words',()=>themeDetail(t,linked),'grammar-tile topic-tile');
  })));draw();
}
function themeDetail(theme,linked){
 let d=el('dialog','','grammar-dialog topic-dialog');
 add(d,row(el('h2',theme.title),btn('Schließen',()=>d.close())),note('Curated words from the local dictionary. Select a word for its forms and examples.'),
  row(btn('Practice these words',()=>{d.close();quiz(StudioKnowledge.prioritize(linked.map(questionWord),state).slice(0,12))},'primary'),
   btn('Flip cards',()=>{d.close();reviewDeck(linked.map(wordCard),theme.title)})));
 const connections=StudioKnowledge.linkedTopics(theme.id);const competencies=atlasGraph.linkedCompetencies('theme:'+theme.id).filter(n=>n.level===state.level);if(competencies.length)add(d,atlasLinks(competencies,'Competencies using this vocabulary'));if(connections.length)add(d,el('h3','Connected grammar'),row(...connections.map(t=>btn(t.title,()=>{d.close();topicDetail(t)}))),aiButton('Practice topic vocabulary',theme.title+': '+linked.slice(0,7).map(wordName).join(', '),d));
 const list=el('div','','st-list');
 linked.forEach(w=>list.append(btn(wordName(w)+' · '+w.en+' · '+w.level,()=>{d.close();wordDetail(w)},'grammar-tile')));
 d.append(list);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function mixedAdaptivePractice(){
 const grammar=GrammarStudio.chapters.filter(g=>g.level===state.level).map(g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule}));
 const vocab=levelWords().map(questionWord);
 const forms=shuffle(levelWords().filter(w=>w.type==='n')).slice(0,30).flatMap(formQuestions);
 const choose=(items,n)=>StudioKnowledge.prioritize(items,state).slice(0,n);
 // Keep each skill represented while prioritizing mistakes within each pool.
 adaptivePractice(shuffle([...choose(grammar,4),...choose(vocab,4),...choose(forms,4)]));
}
function adaptivePractice(qs){
 const unique=[...new Map(qs.map(q=>[q.skill+'|'+q.id,q])).values()];
 if(!unique.length){alert('No exercises available.');return}
 quiz(StudioKnowledge.prioritize(unique,state).slice(0,12));
}
function topicDetail(t){
 const qs=StudioKnowledge.questions(t,GrammarStudio.chapters);
 const d=el('dialog','','grammar-dialog topic-dialog');
 function show(topic){
  d.replaceChildren();let items=StudioKnowledge.questions(topic,GrammarStudio.chapters);
  add(d,row(el('h2',topic.title),btn('Schließen',()=>d.close())),note('Study path · '+topic.level),
   row(btn('Adaptive practice',()=>{d.close();adaptivePractice(items)},'primary'),
    btn('Flip cards',()=>{d.close();reviewDeck(items.map(cardFromQuestion),topic.title)}),aiButton('Grammar topic',topic.title+': '+items.slice(0,3).map(q=>q.hint).join(' '),d)));
  const linkedUnits=StudioCourse.units.filter(u=>u.level===state.level&&u.grammar.some(n=>topic.chapters.includes(n)));
  if(linkedUnits.length)add(d,el('h3','Practice in a real situation'),row(...linkedUnits.map(u=>btn(u.title,()=>{d.close();openUnit(u)}))));
  const deps=topic.requires.map(id=>topics.find(x=>x.id===id)).filter(Boolean);
  if(deps.length)add(d,el('h3','Suggested foundations'),row(...deps.map(x=>btn(x.title,()=>show(x)))));
  const next=topics.filter(x=>x.requires.includes(topic.id));
  if(next.length)add(d,el('h3','Continue to'),row(...next.map(x=>btn(x.title,()=>show(x)))));
  add(d,el('h3','Lessons'));
  items.forEach(q=>{
   const g=GrammarStudio.chapters.find(x=>x.id===q.id);
   const panel=el('details');add(panel,el('summary',g.level+' · '+g.title),btn('Explore connections',()=>{d.close();networkExplorer('resource',g.id)},'network-shortcut'),note(StudioReview.explanations[Number(g.id.slice(5))]||''),el('p',g.rule),sentenceText(g.example,'st-output'),
    btn('Practice lesson',()=>{d.close();quiz([q])}),aiButton('Explain grammar lesson',g.title+' · '+g.rule+' · '+g.example,d));d.append(panel);
  });
 }
 const topics=StudioKnowledge.topics;show(t);
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
function speakWord(t,rate=.88){
 if(!('speechSynthesis' in window)){alert('Sprachausgabe nicht verfügbar.');return}
 let voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('de'));
 if(!voice){alert('Bitte eine deutsche Offline-Stimme auf dem Gerät installieren.');return}
 speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang='de-DE';u.rate=rate;speechSynthesis.speak(u);
}
function questionWord(w){return {skill:'Wort',id:w.id,prompt:'Englisch: '+w.en,answer:[w.de,wordName(w)],hint:wordName(w)}}
function questions(){
 let q=shuffle(levelWords()).slice(0,5).map(questionWord);
 shuffle(GrammarStudio.chapters.filter(g=>g.level===state.level)).slice(0,3).forEach(g=>q.push({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule}));
 shuffle(DATA.reading.filter(r=>r.level===state.level)).slice(0,2).forEach(r=>q.push({skill:'Lesen',id:r.id,prompt:r.text+'\n'+r.question,answer:r.answer,choices:shuffle(r.choices),hint:r.answer}));
 return shuffle(q);
}
// The roadmap is derived from existing profile evidence. Resource indexing is
// lazy so the main dashboard does not build the full curriculum graph.
let intelligenceResources=null;
function roadmapResources(){
 if(intelligenceResources)return intelligenceResources;
 const list=[...words.map(w=>({id:w.id,skill:'Wort',level:w.level,title:w.de})),
  ...StudioAssessment.items,...StudioProduction.items,...StudioAtlas.questions,
  ...StudioCourse.units.flatMap(u=>u.questions.map(q=>({...q,level:q.level||u.level}))),
  ...StudioSyllabus.items.flatMap(t=>[StudioSyllabus.question(t.id),StudioSyllabus.question(t.id,'order'),
   ...StudioGrammarMastery.variants.map(v=>StudioGrammarMastery.question(t.id,v))].filter(Boolean).map(q=>({...q,title:t.title}))),
  ...StudioMissions.items.flatMap(m=>['read','listen','dialog','followup'].map(s=>StudioMissions.question(m.id,s)).filter(Boolean))];
 intelligenceResources=list.filter(q=>q&&q.id);return intelligenceResources;
}
function intelligenceRoadmap(){
 const d=el('dialog','','grammar-dialog intelligence-dialog'),content=el('div','','grammar-content');
 function openAction(a){
  d.close();
  if(a.kind==='review'){dueReview();return}
  if(a.kind==='repair'){
   const r=a.resource,q=resolveQuestion(r.skill,r.id);if(q)quiz([q],{title:'Repair a recent mistake',onDone:()=>{go('Training');intelligenceRoadmap()}});else go('Fehler');return;
  }
  if(a.kind==='skill'){skillFocus=a.skill;go('Skill studio')}
 }
 function draw(){
  content.replaceChildren();const plan=StudioIntelligence.build(roadmapResources(),state.events,state.cards,state.level);
  const first=plan.errors[0]?.resource;
  const topic=first?.topic||first?.ref||(first?.skill==='Grammatik'?StudioGrammarMastery.resolve(first.id)?.topic||StudioSyllabus.fromQuestion(first.id)?.id.split(':')[1]:null);
  const foundation=topic?curriculumGraph().nodes.get(topic)?.before: null;
  const prior=foundation?[...foundation].map(id=>StudioSyllabus.find(id)).find(t=>t&&!state.events.some(e=>e.ok&&e.skill==='Grammatik'&&e.mode!=='review'&&e.mode!=='self-practice'&&(e.id==='syllabus:'+t.id||e.id.startsWith('mastery:'+t.id+':')))):null;
  const skills=el('div','','intelligence-grid');
  for(const s of plan.rows)skills.append(add(el('article','','intelligence-tile'),el('strong',skillLabel(s.skill)),
   note(s.attempted?s.correct+' / '+s.attempted+' latest correct':'No assessed evidence'),
   note(s.retained+' tasks recalled after 2+ days')));
  const actions=el('div','','intelligence-list');
  for(const a of plan.next)actions.append(add(el('article'),el('strong',a.kind==='skill'?'Practice '+skillLabel(a.skill):a.title),
   note(a.reason),btn('Open activity',()=>openAction(a),'subtle-button')));
  const forecast=el('div','','intelligence-grid');
  for(const f of plan.forecast)forecast.append(add(el('div','','intelligence-tile'),
   el('strong',new Date(f.date).toLocaleDateString(undefined,{weekday:'short',day:'numeric'})),note(f.count+' cards scheduled')));
  add(content,row(el('h2','Personal learning roadmap'),btn('Close',()=>d.close())),note(state.level+' · Based on distinct recorded tasks, excluding self-ratings.'),
   el('h3','Recommended next'),actions,prior?row(btn('Suggested foundation: '+prior.title,()=>{d.close();openSyllabus(prior.id)},'subtle-button')):null,row(btn('Skill assessment',()=>{d.close();go('Assessment studio')},'subtle-button'),
    btn('Speaking studio',()=>{d.close();speakingStudio()},'subtle-button'),btn('Timed mock',()=>{d.close();mockStudio()},'subtle-button'),btn('Timed writing',()=>{d.close();writingSprint()},'subtle-button')),
   el('h3','Skill evidence'),skills,note('A delayed recall is a correct repeat at least two days after an earlier correct answer. This is a practice indicator, not a CEFR certificate.'),
   el('h3','Scheduled reviews · 7 days'),forecast);
 }
 add(d,content);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function speakingStudio(){
 const d=el('dialog','','grammar-dialog intelligence-dialog'),content=el('div','','grammar-content');
 let recorder=null,stream=null,audioURL=null,request=0,recording=false,taskIndex=0,speechClock=null;
 const tasks=StudioSpeaking.items.filter(t=>t.level===state.level);
 function dispose(){
  if(speechClock!==null){clearInterval(speechClock);speechClock=null}
  request++;if(recorder?.state==='recording')recorder.stop();
  stream?.getTracks().forEach(t=>t.stop());stream=null;recording=false;
  if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null}
 }
 function draw(){
  dispose();content.replaceChildren();const task=tasks[taskIndex];if(!task)return;
  const model=el('div','','daily-example');model.hidden=true;
  const playback=el('audio');playback.controls=true;playback.hidden=true;
  const info=note('Recording is optional. Audio stays in memory and is discarded when you leave this task.');
  const rec=btn('Record myself',async()=>{
   if(recording){if(recorder?.state==='recording')recorder.stop();return}
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){info.textContent='Recording is unavailable in this browser.';return}
   const ticket=++request;rec.disabled=true;
   try{
    const s=await navigator.mediaDevices.getUserMedia({audio:true});
    if(ticket!==request||!d.open){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const chunks=[];recorder=new MediaRecorder(s);
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(ticket!==request)return;
     if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||'audio/webm'}));
     playback.src=audioURL;playback.hidden=false;recording=false;rec.textContent='Record again';info.textContent='Local playback is ready.'};
    recorder.start();recording=true;rec.textContent='Stop recording';info.textContent='Recording locally …';
   }catch(_){info.textContent='Microphone access was denied or unavailable.';stream?.getTracks().forEach(t=>t.stop());recording=false}
   finally{rec.disabled=false}
  },'subtle-button');
  const topic=StudioSyllabus.find(task.topic),timer=note('Optional speaking timer · 90 seconds');
  const timed=btn('Start 90-second speaking timer',()=>{
   if(speechClock!==null){clearInterval(speechClock);speechClock=null;timed.textContent='Start 90-second speaking timer';return}
   const end=Date.now()+90000;timed.textContent='Stop timer';
   speechClock=setInterval(()=>{
    const n=Math.max(0,Math.ceil((end-Date.now())/1000));timer.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+' remaining';
    if(!n){clearInterval(speechClock);speechClock=null;timed.textContent='Start 90-second speaking timer';if(recorder?.state==='recording')recorder.stop()}
   },250);
  },'subtle-button');
  add(model,el('strong',task.model),note('Compare meaning, word order and endings with your response. Other wording may be valid.'),
   btn('Listen to example',()=>speakWord(task.model),'subtle-button'));
  add(content,row(el('h2','Speaking studio'),btn('Close',()=>d.close())),note(state.level+' · Task '+(taskIndex+1)+' / '+tasks.length),
   row(...tasks.map((t,i)=>{const b=btn(String(i+1),()=>{taskIndex=i;draw()},'subtle-button');b.setAttribute('aria-pressed',String(i===taskIndex));return b})),
   el('h3',task.title),el('p',task.prompt,'teach-prompt'),
   row(btn('Show / hide example',()=>{model.hidden=!model.hidden}),topic?btn('Study grammar',()=>{d.close();openSyllabus(topic.id)},'subtle-button'):null),
   model,row(timed),timer,rec,playback,info,note('Self-check whether your response met the goal and used clear pronunciation. This is self-reported practice.'),
   btn('Mark speaking practiced',async()=>{await event('Dialog',task.id,true,'Speaking self-practice','self-practice');taskIndex=(taskIndex+1)%tasks.length;draw()},'primary'));
 }
 add(d,content);d.addEventListener('close',()=>{dispose();d.remove()},{once:true});document.body.append(d);draw();d.showModal();
}
function mockStudio(){
 const d=el('dialog','','grammar-dialog intelligence-dialog'),content=el('div','','grammar-content');
 let clock=null,saving=false;
 function stopClock(){if(clock!==null){clearInterval(clock);clock=null}}
 function commit(x){
  const records=StudioMock.records(x),known=new Set(state.events.map(e=>e.eventId));let changed=false;
  for(const e of records){if(known.has(e.eventId))continue;state.events.push(e);known.add(e.eventId);changed=true;
   const q=StudioAssessment.find(e.id),k=e.skill+'|'+e.id;
   if(e.ok)delete state.mistakes[k];else state.mistakes[k]={skill:e.skill,id:e.id,expected:q.hint,at:e.at};
  }
  if(state.events.length>20000)state.events=state.events.slice(-20000);
  return changed?save():Promise.resolve(true);
 }
 async function persist(x){
  const previous=workspace.mockExam;workspace.mockExam=x;await queueWorkspace();
  if(workspaceError){workspace.mockExam=previous;return false}return true;
 }
 async function expire(){
  if(saving||!d.open)return;const x=workspace.mockExam,next=StudioMock.finish(x);
  if(!next)return;saving=true;stopClock();const ok=await persist(next);
  if(ok)await commit(next);saving=false;if(d.open)draw();
 }
 async function start(minutes){
  if(saving)return;const old=workspace.mockExam;
  if(StudioMock.valid(old)&&old.finishedAt===null&&!confirm('Replace the unfinished mock on this device?'))return;
  const x=StudioMock.create(state.level,minutes);if(!x)return;
  saving=true;const ok=await persist(x);saving=false;if(d.open){if(ok)draw();else alert('Could not save the mock checkpoint.')}
 }
 function draw(){
  stopClock();content.replaceChildren();const x=workspace.mockExam;
  add(content,row(el('h2','Timed mock studio'),btn('Close',()=>d.close())));
  if(!StudioMock.valid(x)){
   add(content,note('Original timed practice across six skills. This is not an official exam. The clock continues when you close the app.'),
    row(...StudioMock.durations.map(m=>btn(m+' minutes',()=>start(m),m===20?'primary':'subtle-button'))));return;
  }
  if(x.finishedAt!==null){
   commit(x);const report=StudioMock.report(x),grid=el('div','','intelligence-grid');
   for(const [skill,s] of Object.entries(report.skills))grid.append(add(el('div','','intelligence-tile'),el('strong',assessmentLabels[skill]),
    note(s.correct+' / '+s.total+' answered correctly')));
   const review=el('details');review.append(el('summary','Review answers and grammar links'));
   x.run.answers.forEach((v,i)=>{const q=StudioAssessment.find(x.run.ids[i]),t=StudioSyllabus.find(q.ref);
    review.append(add(el('article','','assessment-skill'),el('strong',v===q.answer?'Correct':'Review'),note(q.prompt),
     note('Your answer: '+v),el('p',q.answer),note(q.hint),t?btn('Study '+t.title,()=>{d.close();openSyllabus(t.id)},'subtle-button'):null))});
   add(content,note(report.answered+' / '+report.total+' answered'+(report.expired?' · Time expired':'')),grid,review,
    note('Results cover this sample of multiple-choice tasks. Use speaking and sentence production for active output.'),
    row(btn('New mock',async()=>{if(await persist(null))draw()},'primary'),btn('Speaking studio',()=>{d.close();speakingStudio()},'subtle-button'),btn('Timed writing',()=>{d.close();writingSprint()},'subtle-button')));return;
  }
  if(StudioMock.remaining(x)<=0){expire();return}
  const i=x.run.answers.length,q=StudioAssessment.find(x.run.ids[i]);
  if(!q)return;let selected='';
  const timer=el('strong'),options=el('div'),choices=[];
  const next=btn(i===x.run.ids.length-1?'Finish mock':'Next question',async()=>{
   if(saving)return;const n=StudioMock.answer(x,selected);if(!n){if(!StudioMock.remaining(x))expire();return}
   saving=true;next.disabled=true;const ok=await persist(n);if(ok&&n.finishedAt!==null)await commit(n);
   saving=false;if(d.open){if(ok)draw();else{next.disabled=false;alert('Could not save this answer. Try again.')}}
  },'primary');next.disabled=true;
  for(const c of x.run.choices[i]){
   const b=btn(c,()=>{selected=c;choices.forEach(v=>v.setAttribute('aria-pressed',String(v===b)));next.disabled=false},'mock-option');
   b.setAttribute('aria-pressed','false');choices.push(b);options.append(b);
  }
  function tick(){const seconds=StudioMock.remaining(x);timer.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');if(!seconds)expire()}
  add(content,add(el('div','','mock-clock'),el('span','Time remaining'),timer),note(x.run.level+' · Question '+(i+1)+' / '+x.run.ids.length+' · '+assessmentLabels[q.skill]),
   progressBar(100*i/x.run.ids.length,'Mock progress'),
   q.skill==='Hören'?btn('▶ Listen',()=>speakWord(q.stimulus),'subtle-button'):q.stimulus?el('p',q.stimulus,'mission-passage'):null,
   el('p',q.prompt,'teach-prompt'),options,row(next,btn('Close and keep timer',()=>d.close(),'subtle-button')));
  tick();clock=setInterval(tick,1000);
 }
 add(d,content);d.addEventListener('close',()=>{stopClock();d.remove()},{once:true});document.body.append(d);d.showModal();draw();
}
// Timed writing drafts are encrypted in the device workspace. Only the
// self-reported completion event is included in the synced learning profile.
function writingSprint(){
 const d=el('dialog','','grammar-dialog intelligence-dialog'),content=el('div','','grammar-content');
 let clock=null,finishing=false;
 function stopClock(){if(clock!==null){clearInterval(clock);clock=null}}
 async function storeRun(run){const previous=workspace.writingSprint;workspace.writingSprint=run;await queueWorkspace();
  if(workspaceError){workspace.writingSprint=previous;return false}return true}
 async function finish(){
  const r=workspace.writingSprint;if(finishing||!StudioWritingSprints.valid(r)||r.finishedAt!==null)return;
  finishing=true;stopClock();const next={...r,finishedAt:Math.max(r.startedAt,Date.now())};
  const ok=await storeRun(next);finishing=false;if(d.open){if(ok)draw();else alert('Could not save your writing checkpoint.')}
 }
 async function start(task,minutes){
  const old=workspace.writingSprint;
  if(StudioWritingSprints.valid(old)&&old.finishedAt===null&&!confirm('Replace the unfinished writing timer? The old draft remains on this device.'))return;
  const r=StudioWritingSprints.create(task.id,minutes);if(r&&await storeRun(r)&&d.open)draw();
 }
 function draw(){
  stopClock();content.replaceChildren();const r=workspace.writingSprint;
  add(content,row(el('h2','Timed writing practice'),btn('Close',()=>d.close())));
  if(!StudioWritingSprints.valid(r)){
   const tasks=StudioWritingSprints.items.filter(t=>t.level===state.level);
   add(content,note('Choose an original writing task and a time limit. Your draft stays encrypted on this device.'));
   for(const task of tasks)add(content,add(el('article','','assessment-skill'),el('h3',task.title),note(task.prompt),
    row(...StudioWritingSprints.durations.map(m=>btn(m+' min',()=>start(task,m),m===10?'primary':'subtle-button')))));return;
  }
  const task=StudioWritingSprints.items.find(t=>t.id===r.taskId),draftId='sprint:'+r.id,draft=loadDraft(draftId);
  add(content,el('h3',task.title),note(task.prompt));
  if(r.finishedAt===null&&StudioWritingSprints.remaining(r)<=0){finish();return}
  if(r.finishedAt!==null){
   const checks=[...(draft.checks||[])],status=note('Review your draft against the criteria. This is self-assessment.');
   if(draft.text){
    const feedback=el('div','','daily-feedback');
    add(content,btn('Check spelling and basic rules',async()=>{
     feedback.textContent='Checking …';
     try{const review=await writingReview(draft.text).complete;feedback.textContent=writingContext(review);if(review.corrected!==draft.text)add(feedback,el('p',review.corrected,'reference-answer'))}
     catch(_){feedback.textContent='The local spelling check is unavailable.'}
    },'subtle-button'),feedback);
    const tutor=el('details');add(tutor,el('summary','Optional local AI feedback'),tutorPanel({mode:'Korrigieren',topic:task.title,text:draft.text}));content.append(tutor);
   }
   add(content,el('p',draft.text||'No draft was saved.','st-output'),status);
   task.checks.forEach((c,i)=>add(content,btn((checks[i]?'Reviewed · ':'Review · ')+c,()=>{
    checks[i]=!checks[i];saveDraft(draftId,draft.text,checks);draw();
   },'subtle-button')));
   add(content,row(btn('Study grammar',()=>{d.close();openSyllabus(task.topic)},'subtle-button'),
    btn('Record writing practiced',async()=>{
     const eventId='writing-sprint:'+r.id;
     if(!state.events.some(e=>e.eventId===eventId)){
      state.events.push({eventId,skill:'Schreiben',id:task.id,ok:true,mode:'self-practice',at:Date.now()});
      if(state.events.length>20000)state.events=state.events.slice(-20000);
      await save();
     }
     status.textContent='Self-practice recorded. The draft stays on this device.';
    },'primary'),btn('Choose another task',async()=>{if(await storeRun(null))draw()},'subtle-button')));return;
  }
  const timer=el('strong'),area=el('textarea');area.value=draft.text||'';area.lang='de';area.maxLength=5000;area.rows=7;
  area.setAttribute('aria-label','Timed German writing draft');
  area.oninput=()=>{if(StudioWritingSprints.remaining(r)>0)saveDraft(draftId,area.value);else{area.value=loadDraft(draftId).text;finish()}};
  add(content,add(el('div','','mock-clock'),el('span','Time remaining'),timer),area,
   row(btn('Finish writing',()=>{saveDraft(draftId,area.value);finish()},'primary'),btn('Close and keep timer',()=>d.close(),'subtle-button')));
  function tick(){const n=StudioWritingSprints.remaining(r);timer.textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(!n)finish()}
  tick();clock=setInterval(tick,1000);
 }
 add(d,content);d.addEventListener('close',()=>{stopClock();d.remove()},{once:true});document.body.append(d);d.showModal();draw();
}
// Guided production uses the same encrypted quiz history, review cards and
// resumable sessions as the rest of the studio.
function productionStudio(topic=null){
 const d=el('dialog','','grammar-dialog production-dialog'),content=el('div','','grammar-content');
 function draw(){
  content.replaceChildren();
  const level=topic?StudioSyllabus.find(topic)?.level||state.level:state.level;
  const pool=StudioProduction.items.filter(q=>q.level===level&&(!topic||q.topic===topic));
  const attempts=state.events.filter(e=>e.skill==='Schreiben'&&e.mode!=='review'&&pool.some(q=>q.id===e.id));
  const latest=new Map();for(const e of attempts){if(!latest.has(e.id)||latest.get(e.id).at<=e.at)latest.set(e.id,e)}
  const correct=[...latest.values()].filter(e=>e.ok).length,weak=[...latest.values()].filter(e=>!e.ok).length;
  const format=el('select');format.setAttribute('aria-label','Exercise format');
  for(const [v,label] of [['','All formats'],['translate','Translation'],['repair','Sentence repair'],['reorder','Sentence building'],['collocation','Advanced expressions']]){
   const o=el('option',label);o.value=v;format.append(o);
  }
  const planArea=el('div','','production-grid');
  function plan(){return StudioProduction.plan(level,state.events,state.cards,{topic,type:format.value,limit:8})}
  function preview(){
   planArea.replaceChildren();
   const tasks=plan();
   for(const x of tasks){
    const t=StudioSyllabus.find(x.q.topic);
    add(planArea,add(el('article','','production-stat'),el('strong',x.q.type==='repair'?'Repair':x.q.type==='translate'?'Translate':x.q.type==='collocation'?'Expression':'Build'),
     el('span',t?.title||level),note(x.reason)));
   }
   start.disabled=!tasks.length;cards.disabled=!tasks.length;
  }
  const start=btn('Start guided session',()=>{
   const qs=plan().map(x=>x.q);d.close();quiz(qs,{title:'Sentence production',onDone:()=>{go('Training');productionStudio(topic)}});
  },'primary');
  const cards=btn('Review as flashcards',()=>{const qs=plan().map(x=>cardFromQuestion(x.q));d.close();reviewDeck(qs,'Sentence production')},'subtle-button');
  format.onchange=preview;
  add(content,row(el('h2','Sentence production studio'),btn('Close',()=>d.close())),note(level+' · Translate, repair and build complete German sentences.'),
   add(el('div','','production-grid'),...[[latest.size+' / '+pool.length,'Tasks attempted'],[correct,'Latest answers matching'],[weak,'Tasks to revisit']].map(([n,label])=>add(el('div','','production-stat'),el('strong',n),el('span',label)))),
   progressBar(100*latest.size/Math.max(1,pool.length),'Tasks attempted'),el('h3','Your next session'),
   note('Previous errors and due cards come first. Answers are compared with curated references. Other valid phrasings may differ.'),
   format,row(start,cards),planArea);
  preview();
 }
 add(d,content);d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
}
function productionComparison(q,value){
 const comparison=StudioProduction.closest(q,value),tokens=el('div','','production-diff');
 for(const part of comparison.ops){
  const text=part.kind==='same'?part.reference:part.kind==='extra'?'Remove: '+part.given:
   part.kind==='missing'?'Add: '+part.reference:part.given+' → '+part.reference;
  tokens.append(el('span',text,'production-token '+part.kind));
 }
 return add(el('div'),el('strong','Word comparison'),tokens,note('Differences are relative to the reference. Alternative wording may also be correct.'));
}
function practice(){
 const focused=add(el('div','','study-pane'),add(el('div','','action-grid'),
  actionTile('Continue course','Situations, grammar and phrases','▤',()=>openUnit(StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state)),'tone-mint'),
  actionTile('Personal coach','Choose 5, 10 or 15 activities','▷',()=>go('Coach'),'tone-blue'),
  actionTile('Reading and listening','Practice a full passage','R',()=>openReader(StudioCourse.nextUnit(state.level,GrammarStudio.chapters,state)),'tone-mint')),
  atlasLevelCard(state.level),card(el('h2','Learning intelligence'),row(btn('Personal roadmap',intelligenceRoadmap,'primary'),btn('Speaking studio',speakingStudio,'subtle-button'),btn('Timed mock studio',mockStudio,'subtle-button'),btn('Timed writing',writingSprint,'subtle-button'))),card(el('h2','Sentence production studio'),note('Write, repair and build complete sentences with targeted feedback and adaptive review.'),btn('Open sentence studio',()=>productionStudio(),'primary')),card(el('h2','Mixed practice'),note('Mix vocabulary, grammar and reading at your study level.'),
   row(btn('Test starten',()=>quiz(questions()),'primary'),btn('Skill studio',()=>go('Skill studio')))));
 const skills=add(el('div','','study-pane'),card(el('h2','Focused skills'),note('Choose a skill or open a structured workbook.'),
  row(btn('Skill studio',()=>go('Skill studio'),'primary'),btn('Open workbook',()=>go('Workbook')))),
  card(el('h2','Contextual case practice'),note('Choose der, die, das, den, dem or des in complete sentences.'),btn('Practice articles in context',caseSession,'primary')),
  card(el('h2','Reading practice'),btn('Start reading',()=>quiz(shuffle(DATA.reading.filter(r=>r.level===state.level)).map(r=>({skill:'Lesen',id:r.id,prompt:r.text+'\n'+r.question,answer:r.answer,choices:shuffle(r.choices),hint:r.answer}))),'primary')),
  card(el('h2','Writing'),btn('Writing practice',()=>quiz(shuffle(levelWords()).slice(0,10).map(w=>({...questionWord(w),skill:'Schreiben'}))),'primary')),
  card(el('h2','Listening'),note('Requires a local German voice.'),btn('Hörtraining',()=>quiz(shuffle(levelWords()).slice(0,10).map(w=>({skill:'Hören',id:w.id,prompt:'Höre das Wort und schreibe es auf.',audio:w.de,answer:[w.de,wordName(w)],hint:wordName(w)+' · '+w.en}))),'primary')),
  card(el('h2','Writing with local AI'),btn('Open writing workspace',()=>{const d=el('dialog','','grammar-dialog');add(d,row(el('h2','Writing practice'),btn('Close',()=>d.close())),writingLab());d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal()})));
 const review=add(el('div','','study-pane'),card(el('h2','Flashcard review'),
  row(btn('Alle fälligen Karten',dueReview,'primary'),btn('Grammatik-Karten',()=>reviewDeck(grammarCards(),'Grammatik')),
   btn('Wortkarten',flash),btn('Zufällige Wörter',()=>flash(shuffle(levelWords()).slice(0,30))),btn('Gemerkte Wörter',()=>flash(studyWords().filter(w=>state.saved[w.id])))),
  row(btn('Mistake notebook',()=>go('Fehler')),btn('Review center',()=>go('Review')))));
 add(body,sectionHeading('Practice center','Build confidence with a focused skill or mixed session.'),levelRail(),
  layerTabs([['overview','Overview',focused],['skills','Skills',skills],['review','Cards & review',review]],'overview'));
}
function workbook(){
 add(body,el('h1','Exercise workbook'),note('Original A1–C2 units and structured exercises for every grammar lesson. Practice, flip cards, review your mistakes, or ask the optional local tutor. Written answers use reference examples rather than exhaustive grading.'),...StudioWorkbook.units.map(u=>{
  const done=u.questions.filter(q=>state.events.some(e=>e.id===q.id&&e.ok&&e.mode!=='review')).length,p=el('progress');p.max=u.questions.length;p.value=done;
  const allGrammar=GrammarStudio.chapters.filter(g=>g.level===u.level).map(g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule}));
  const gs=StudioKnowledge.mastery(allGrammar,state);
  return add(el('div','','card workbook-card'),el('strong',u.level+' · '+u.title),note(done+' / '+u.questions.length+' workbook activities completed'),p,
   row(btn('Start unit',()=>quiz(u.questions),'primary'),btn('Flip cards',()=>reviewDeck(u.questions.map(cardFromQuestion),u.title)),aiButton('Workbook coaching',u.title),btn('Review mistakes',()=>{let qs=u.questions.filter(q=>state.mistakes[q.skill+'|'+q.id]);if(qs.length)quiz(qs);else alert('No unresolved mistakes in this unit.')})),
   el('strong','Complete grammar practice'),note(gs.covered+' / '+allGrammar.length+' lessons studied'),row(btn('Adaptive grammar drill',()=>quiz(StudioKnowledge.prioritize(allGrammar,state).slice(0,20))),btn('All grammar lesson cards',()=>reviewDeck(allGrammar.map(cardFromQuestion),u.level+' grammar'))));
 }));
}
function quiz(qs,options={}){
 document.querySelectorAll('dialog.grammar-dialog[open]').forEach(x=>x.close());
 if(!qs.length){alert('No exercises are available for this selection.');return}
 activeQuiz=true;reviewCheckpoint=null;
 let i=options.resume?.index||0,score=options.resume?.score||0,missed=(options.resume?.missed||[]).map(q=>resolveQuestion(q.skill,q.id)).filter(Boolean);
 const title=options.title||options.resume?.title||'Practice session',finish=()=>{activeQuiz=false;quizCheckpoint=null;persistRoute();options.onDone?options.onDone():go('Training')};
 function checkpoint(index=i,startedAt=Date.now()){quizCheckpoint={questions:qs.map(q=>({skill:q.skill,id:q.id})),index,score,title,missed:missed.map(q=>({skill:q.skill,id:q.id})),startedAt};persistRoute(0)}

 function draw(){
  if(!activeQuiz)return;
  body.replaceChildren();window.scrollTo(0,0);checkpoint();
  if(i>=qs.length){
   const breakdown=new Map();
   for(const q of qs){const k=q.skill,v=breakdown.get(k)||{total:0,correct:0};v.total++;breakdown.set(k,v)}
   for(const q of missed){const v=breakdown.get(q.skill);if(v)v.correct--}
   for(const v of breakdown.values())v.correct+=v.total;
   const results=add(el('div','','result-skills'),...[...breakdown].map(([skill,v])=>
    add(el('div','','result-skill'),el('strong',skillLabel(skill)),el('small',v.correct+' / '+v.total+' correct'),
     progressBar(Math.round(100*v.correct/v.total),skillLabel(skill)+' session accuracy'))));
   add(body,add(el('section','','session-result'),el('span','Session complete','section-label'),el('h1',score+' / '+qs.length),note('Correct answers · progress saved'),progressBar(Math.round(score/qs.length*100),'Session accuracy'),results,row(btn('Done',finish,'primary'),missed.length?btn('Retry missed answers',()=>quiz(missed,options)):null)),missed.length?card(el('h2','Review what you missed'),...missed.map(q=>add(el('div','','result-mistake'),el('strong',q.prompt+(q.goal?'\nGoal: '+q.goal:''),'st-output'),note('Reference: '+(Array.isArray(q.answer)?q.answer[0]:q.answer))))):null);
   return;
  }
  const q=qs[i],answers=Array.isArray(q.answer)?q.answer:[q.answer],isJourney=!!StudioJourney.resolve(q.skill,q.id);let value='',checked=false;
  const passagePanel=q.kind==='passage'&&q.mode==='read'?add(el('details','','quiz-passage'),el('summary',q.title),el('p',q.passage,'reader-passage')):null;
  if(passagePanel)passagePanel.open=true;
  const choices=q.choices?shuffle(q.choices):null,isOrder=q.kind==='order';
  let input=choices||isOrder?null:el('textarea');if(input){if(q.production)input.maxLength=500;input.placeholder='Type your answer in German';input.setAttribute('aria-label','Your answer');input.lang='de';input.spellcheck=false;input.autocapitalize='off';input.rows=2}
  const choiceArea=el('div','','quiz-choices'),choiceButtons=[],orderArea=el('div','','order-area');let lockOrder=()=>{};
  const feedback=el('div','','quiz-feedback');feedback.hidden=true;
  const keyboard=input?add(el('div','','german-keyboard'),...['ä','ö','ü','ß','Ä','Ö','Ü'].map(ch=>btn(ch,()=>{
   if(checked)return;input.setRangeText(ch,input.selectionStart??input.value.length,input.selectionEnd??input.value.length,'end');value=input.value;check.disabled=!value.trim();input.focus();
  },'subtle-button'))):null;
  const next=btn(i===qs.length-1?'Finish session':'Continue',()=>{i++;draw()},'primary quiz-next');next.hidden=true;
  const support=el('div','','st-row quiz-support');support.hidden=true;
  const check=btn('Check answer',()=>submit(false),'primary quiz-next');check.disabled=true;
  const reveal=btn('Show answer',()=>submit(true),'subtle-button');
  async function submit(revealed){
   if(checked||(!revealed&&!value.trim()))return;
   checked=true;const isAtlas=!!StudioAtlas.find(q.id),isMastery=!!StudioGrammarMastery.resolve(q.id),ok=!revealed&&(isJourney?StudioJourney.correct(q,value):q.production?StudioProduction.correct(q,value):isMastery?StudioGrammarMastery.correct(q,value):isAtlas?StudioAtlas.correct(q,value):answers.some(a=>norm(a)===norm(value)));
   if(ok)score++;else missed.push(q);
   check.disabled=true;reveal.disabled=true;
   const saved=await event(q.skill,q.id,ok,q.hint||answers[0]);
   if(!activeQuiz)return;
   if(saved)checkpoint(i+1);
   feedback.className='quiz-feedback '+(ok?'good':'bad');feedback.hidden=false;feedback.setAttribute('role','status');
   add(feedback,!saved?note('Could not save this answer locally. Export a backup from Progress before closing.'):null,el('strong',ok?'Correct!':revealed?'Reference answer':q.reference?'Compare with the reference':'Not quite'),!ok?el('p',answers[0],'reference-answer'):null,note(isAtlas?StudioAtlas.explain(q,value,ok,revealed):(q.hint||'')));
   if(q.kind==='passage'&&q.mode==='listen')add(feedback,add(el('details','','quiz-passage'),el('summary','Show transcript'),el('p',q.passage,'reader-passage')));
   if(q.production&&!ok&&!revealed)add(feedback,productionComparison(q,value));
   if(q.production){const topic=StudioSyllabus.find(q.topic);if(topic)add(feedback,row(btn('Study: '+topic.title,()=>openSyllabus(topic.id),'subtle-button'),btn('Explore reference words',()=>translateSelection(answers[0]),'subtle-button')));}
   if(q.reference&&!q.production&&!ok&&!revealed){
    add(feedback,note('A different German phrasing may also be correct. The offline exercise checks this reference answer; ask the local tutor if you want feedback on alternatives.'));
   }
   for(const [b,c] of choiceButtons){b.disabled=true;if(isJourney?StudioJourney.correct(q,c):isAtlas?StudioAtlas.correct(q,c):answers.some(a=>norm(a)===norm(c)))b.classList.add('correct-choice');else if(c===value)b.classList.add('wrong-choice')}
   if(input)input.disabled=true;lockOrder();
   check.hidden=true;reveal.hidden=true;next.hidden=false;support.hidden=false;
   support.append(...atlasGraph.forQuestion(q).slice(0,2).map(n=>btn('Study: '+n.title,()=>atlasDetail(n),'subtle-button')),btn('Review as flashcard',()=>reviewDeck([cardFromQuestion(q)],'Question review')),btn('✦ Explain my answer',()=>answerTutor(q,value,ok,revealed),'ai-action'));
   next.focus({preventScroll:true});
  }
  if(isOrder){
   const pool=shuffle(q.chunks.map((text,id)=>({text,id}))),picked=[];
   if(pool.map(t=>t.text).join(' ')===q.answer&&pool.length>1)pool.push(pool.shift());
   const target=el('div','','order-target'),bank=el('div','','order-bank'),counter=note(''),reset=btn('Reset',()=>{picked.length=0;update()},'subtle-button'),undo=btn('Undo',()=>{picked.pop();update()},'subtle-button');
   target.setAttribute('aria-label','Your sentence');bank.setAttribute('aria-label','Available words');
   function update(){
    target.replaceChildren();bank.replaceChildren();
    if(!picked.length)target.append(note('Tap the words below to build your sentence.'));
    for(const t of picked){const b=btn(t.text,()=>{picked.splice(picked.indexOf(t),1);update()},'order-token chosen-token');b.disabled=checked;b.setAttribute('aria-label','Remove '+t.text);target.append(b)}
    for(const t of pool){const used=picked.includes(t),b=btn(t.text,()=>{picked.push(t);update()},'order-token');b.disabled=checked||used;bank.append(b)}
    value=picked.map(t=>t.text).join(' ');counter.textContent=picked.length+' / '+pool.length+' parts';undo.disabled=checked||!picked.length;reset.disabled=checked||!picked.length;check.disabled=checked||picked.length!==pool.length;
   }
   lockOrder=update;add(orderArea,el('span','Your sentence','section-label'),target,row(counter,undo,reset),el('span','Word bank','section-label'),bank);update();
  }else if(choices)for(const c of choices){const b=btn(c,()=>{if(checked)return;value=c;choiceButtons.forEach(([x])=>{x.classList.toggle('chosen',x===b);x.setAttribute('aria-pressed',String(x===b))});check.disabled=false},'quiz-choice');b.setAttribute('aria-pressed','false');choiceButtons.push([b,c]);choiceArea.append(b)}
  else if(input){input.oninput=()=>{value=input.value;check.disabled=!value.trim()};input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();check.click()}}}
  add(body,add(el('header','','session-header'),row(btn('← Exit',()=>{if(confirm('End this session? Completed answers stay saved.'))finish()},'subtle-button'),el('span',(i+1)+' / '+qs.length,'session-count')),progressBar(100*i/qs.length,'Session progress')),
   add(el('section','','quiz-card'),el('span',StudioEnglish.translate(q.skill),'level-chip'),...atlasGraph.forQuestion(q).slice(0,1).map(n=>el('span',n.level+' · '+StudioAtlas.strands[n.strand].label,'atlas-tag')),el('h2',title,'quiz-title'),passagePanel,q.kind==='dialog'?add(el('div','','dialogue-surface'),el('span',q.partner,'dialogue-partner'),el('p',q.prompt,'dialogue-message'),note('Your goal: '+q.goal)):el('p',isOrder?'Build the German sentence:\n'+q.prompt:q.prompt,'quiz-prompt st-output'),q.audio?row(btn('▶ Listen',()=>speakWord(q.audio),'listen-control'),q.kind==='passage'?btn('Slower',()=>speakWord(q.audio,.70),'subtle-button'):null):null,isOrder?orderArea:choices?choiceArea:input,keyboard,q.production?add(el('details','','production-hint'),el('summary','Show a grammar hint'),note(q.hint),btn('Open grammar lesson',()=>openSyllabus(q.topic),'subtle-button')):null,feedback,row(check,reveal,next),support,q.production?null:btn('✦ Ask for a hint',()=>hintTutor(q),'subtle-button')));
 }
 draw();
}
function mistakes(){
 const list=Object.values(state.mistakes).sort((a,b)=>b.at-a.at),qs=list.map(m=>resolveQuestion(m.skill,m.id)).filter(Boolean);
 add(body,el('h1','Mistake notebook'),note(list.length+' items to revisit'),qs.length?row(btn('Retry mistakes',()=>quiz(StudioKnowledge.prioritize(qs,state).slice(0,30)),'primary'),btn('Mistake flashcards',()=>reviewDeck(qs.map(cardFromQuestion),'Mistake review')),aiButton('My weak areas','Review my current mistakes and suggest a short practice plan.')):null);
 if(!list.length)body.append(note('No unresolved mistakes.'));
 for(const m of list){const q=resolveQuestion(m.skill,m.id);body.append(card(el('strong',m.skill),q?el('p',q.prompt,'st-output'):null,q?.goal?note('Goal: '+q.goal):null,note(m.expected),q?row(btn('Retry',()=>quiz([q]),'primary'),btn('Flashcard',()=>reviewDeck([cardFromQuestion(q)],'Mistake review')),...atlasGraph.forQuestion(q).slice(0,2).map(n=>btn('Study '+n.title,()=>atlasDetail(n))),aiButton('Explain mistake',q.prompt+' · Correct answer: '+q.answer+' · '+q.hint)):null));}
}
function progress(){
 let skills=StudioCoach.skills;
 const overview=el('div','','study-pane'),curriculum=el('div','','study-pane'),review=el('div','','study-pane'),backup=el('div','','study-pane');
 const coached=state.events.filter(e=>e.skill==='CoachPractice'&&e.mode==='self-practice');
 const coachHistory=card(el('h2','Daily coach sessions'),note(coached.length+' completed sessions · speaking and writing are self-assessed.'),
  ...[...coached].sort((a,b)=>b.at-a.at).slice(0,5).map(e=>note(new Date(e.at).toLocaleDateString()+' · Session completed')),
  btn('Open daily coach',openDailyCoach,'subtle-button'));
 overview.append(coachHistory);
 add(overview,row(btn('GitHub-Sync verwalten',syncPanel),btn('Recover earlier progress',()=>cloud?.configured?progressHistory():syncPanel())),card(el('h2','All-time learning history'),el('strong',state.events.length+' recorded activities'),note(Object.keys(state.cards).length+' reviewed cards · '+Object.values(state.saved).filter(Boolean).length+' saved items across all levels')),note('Encrypted progress is saved locally and synchronized with your private repository.'));
 const days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);return {label:d.toLocaleDateString('de-DE',{weekday:'short'}),count:state.events.filter(e=>new Date(e.at).toDateString()===d.toDateString()).length}});
 let max=Math.max(1,...days.map(d=>d.count));
 let chart=el('div','','st-chart');days.forEach(d=>{let bar=el('div','','chart-bar');bar.style.height=(8+92*d.count/max)+'px';chart.append(add(el('div','','chart-day'),el('strong',String(d.count)),bar,el('small',d.label)))});
 overview.append(card(el('h2','Letzte 7 Tage'),chart),assessmentProfile(),btn('Open assessment studio',()=>go('Assessment studio'),'subtle-button'),smartPlan());
 curriculum.append(card(el('h2','Course progress'),...DATA.levels.map(l=>{const units=StudioCourse.units.filter(u=>u.level===l).map(unitStats),c=units.reduce((a,b)=>a+b.correct,0),t=units.reduce((a,b)=>a+b.total,0);return add(el('div','','level-progress-row'),el('strong',l),progressBar(Math.round(c/t*100),l+' course progress'),note(c+'/'+t))})));
 review.append(reviewCalendar());
 curriculum.append(card(el('h2','Connected mission progress'),...DATA.levels.map(l=>{
  const ms=StudioMissions.items.filter(m=>m.level===l),done=ms.filter(m=>!StudioMissions.progress(m.id,state.events).next).length;
  return add(el('div','','level-progress-row'),el('strong',l),progressBar(100*done/Math.max(1,ms.length),l+' connected missions'),note(done+'/'+ms.length+' completed'));
 }),btn('Open missions',()=>{missionId=null;missionStage=null;go('Mission studio')},'subtle-button')));
 curriculum.append(learningJourney(),atlasProgressCard(),card(el('h2','Real-life mission progress'),...DATA.levels.map(l=>{const ms=StudioCoach.stats(StudioCoach.items.filter(q=>q.level===l),state);return add(el('div','','level-progress-row'),el('strong',l),progressBar(Math.round(ms.correct/ms.total*100),l+' mission progress'),note(ms.correct+'/'+ms.total))})));
 curriculum.append(card(el('h2','Reading, listening and writing'),...DATA.levels.map(l=>{const ts=StudioReader.texts.filter(t=>t.level===l).map(readerStats),c=ts.reduce((a,s)=>a+s.correct,0),total=ts.reduce((a,s)=>a+s.total,0),w=ts.filter(s=>s.written).length;return add(el('div','','reader-progress-row'),el('strong',l),progressBar(Math.round(c/total*100),l+' reading and listening progress'),note(c+'/'+total+' comprehension · '+w+'/'+ts.length+' writing practiced'))})));
 curriculum.append(card(el('h2','Extended curriculum'),...DATA.levels.map(l=>{const ts=StudioExtension.forLevel(l).map(readerStats),c=ts.reduce((a,t)=>a+t.correct,0),total=ts.reduce((a,t)=>a+t.total,0),w=ts.filter(t=>t.written).length;return add(el('div','','reader-progress-row'),el('strong',l),progressBar(Math.round(100*c/Math.max(1,total)),l+' extended practice'),note(c+'/'+total+' exercises · '+w+'/'+ts.length+' writing practiced'))})));
 const graph=StudioKnowledge.recommendedTopics(GrammarStudio.chapters,state);curriculum.append(card(el('h2','Knowledge mastery'),...graph.map(r=>row(btn(r.topic.title,()=>topicDetail(r.topic),'word-open'),note(r.stats.covered+'/'+r.stats.total+' studied · '+(r.stats.accuracy===null?'not assessed':r.stats.accuracy+'%'))))));
 let reviews=Object.values(state.cards).filter(c=>c.rating);
 review.append(card(el('h2','Kartenbewertungen'),row(...[['again','Nochmal'],['hard','Schwer'],['good','Gut'],['easy','Leicht']].map(([r,l])=>el('span',l+' · '+reviews.filter(c=>c.rating===r).length,'review-stat'))),note('Anzahl der Karten nach letzter Bewertung.')));
 skills.forEach(s=>{let e=state.events.filter(x=>x.skill===s&&x.mode!=='review'),n=e.filter(x=>x.ok).length;overview.append(card(el('h2',s),el('div',e.length?Math.round(100*n/e.length)+' %':'—','st-word'),note(n+' von '+e.length+' Versuchen richtig'),
  btn('Practice '+skillLabel(s),()=>{skillFocus=s;go('Skill studio')},'subtle-button')))});
 let file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 file.onchange=async()=>{try{let x=JSON.parse(await file.files[0].text());
 if(x.format==='deutsch-studio-backup-v1'){
  let password=prompt('Passwort der Sicherung');if(password===null)return;
  x=await AtlasBackup.decrypt(x,password);
 }else throw Error('Only encrypted profile backups can be imported.');
 if(!valid(x))throw Error();if(confirm('Combine this backup with the current profile? Existing learning history will be retained.')){state=StudioSync.mergeProgress(state,x);await save();render()}}catch(_){alert('Ungültige Studio-Sicherung.')}file.value=''};
 add(backup,card(el('h2','Studio sichern'),note('Verschlüsselte Sicherungen können auf einem anderen Gerät importiert werden. Bewahre das Passwort sicher auf.'),row(btn('Verschlüsselt exportieren',async()=>{
  try{
   const password=sessionProfile?.password;
   if(!password)return;
   download(await AtlasBackup.encrypt(state,password),'deutsch-studio-backup.enc.json');
  }catch(e){alert(e.message)}
 }),btn('Importieren',()=>file.click()),file)));
 overview.append(card(el('h2','Local AI activity'),el('strong',String(state.aiUses||0)+' completed tutor responses'),note('Only the count is saved; conversations and prompts are not included in your progress backup.')));
 backup.append(card(el('h2','Private GitHub backup'),note('Automatic encrypted sync combines learning history across devices. Use Manage GitHub sync to recover earlier encrypted revisions or manage your permanent connection.'),btn('GitHub-Sync verwalten',syncPanel,'primary')));

 add(body,sectionHeading('Learning progress','Track practice, explore mastery and manage your private backup.'),
  layerTabs([['overview','Overview',overview],['curriculum','Curriculum',curriculum],['review','Review',review],['backup','Backup & sync',backup]],'overview'));
}
function download(x,name){let url=URL.createObjectURL(new Blob([JSON.stringify(x)],{type:'application/json'}));let a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
// Model selection and cache inventory are device-local. Reloading only destroys
// the worker's RAM, not the cached model. Never label cached startup a download.
let aiJob=null,aiSequence=0,aiModel='small',aiCached=null,cacheCheck=null,aiRepairModel=null;
try{const remembered=localStorage.getItem('deutsch-studio-ai-model-choice');if(StudioTutor.MODELS[remembered])aiModel=remembered}catch(_){}
const aiCacheName=()=> 'deutsch-studio-ai-model-v1:'+new URL('./',location.href).pathname;
async function inspectModelCache(model=aiModel){
 try{
  if(!('caches' in window))return {ready:false,missing:['Browser cache unavailable']};
  const names=await caches.keys(),modelName=aiCacheName(),runtimeName='deutsch-studio:'+new URL('./',location.href).pathname+':ai-wasm-v1';
  const mk=[];for(const name of [modelName,StudioTutor.LEGACY_MODEL_CACHE])if(names.includes(name))mk.push(...await (await caches.open(name)).keys());
  const rk=names.includes(runtimeName)?await (await caches.open(runtimeName)).keys():[];
  const info=StudioTutor.cacheInventory(mk,model,rk);
  if(aiRepairModel===model&&info.ready)return {ready:false,missing:['A saved file could not be read; repair is required']};
  return info;
 }catch(_){return {ready:false,missing:['Could not inspect browser cache']}}
}
function refreshModelCache(){
 if(cacheCheck)return cacheCheck;
 const model=aiModel;
 const promise=inspectModelCache(model).then(x=>{if(model===aiModel){aiCached=x.ready;updateAIIndicator()}return x}).finally(()=>{if(cacheCheck===promise)cacheCheck=null});cacheCheck=promise;
 return cacheCheck;
}
function notifyAI(){
 updateAIIndicator();const status=$('st-ai-status');if(status)status.textContent=aiError||aiStatus;
 if(aiJob)aiJob.status(aiError||aiStatus);
}
function stop(message='Local model stopped. Cached files are retained.'){
 const job=aiJob;aiJob=null;if(worker)worker.terminate();worker=null;clearTimeout(timer);
 aiState='idle';busy=false;aiStatus=message;aiError='';notifyAI();if(job)job.error(message);
}
function fail(msg){stop(msg);aiError=msg;aiState='error';notifyAI();refreshModelCache()}
function dispatchAI(){
 if(!aiJob||aiState!=='ready'||!worker)return;
 clearTimeout(timer);busy=true;aiStatus='Preparing a '+StudioTutor.TASKS[aiJob.mode].label.toLowerCase()+' response …';notifyAI();
 timer=setTimeout(()=>fail('The response took too long. Try a shorter text or the lightweight model.'),240000);
 worker.postMessage({kind:'ask',jobId:aiJob.id,mode:aiJob.mode,messages:aiJob.messages});
}
function loadAI(allowDownload=false){
 if(aiState==='ready'||aiState==='loading')return;
 if(!navigator.serviceWorker?.controller){fail('Offline runtime is not ready. Open the app online, reload once, then retry.');return}
 if(allowDownload){aiRepairModel=null;navigator.storage?.persist?.().catch(()=>{});}
 aiState='loading';aiStatus=allowDownload?'Preparing model files; only missing assets are downloaded …':'Starting saved model · no model downloads …';aiError='';notifyAI();
 try{
  const w=new Worker(StudioAssets.asset('./ai-worker.js'),{type:'module'});worker=w;
  w.onmessage=({data:d})=>{
   if(worker!==w)return;
   if(d.kind==='progress'){
    aiStatus=(d.cached?'Reading saved file: ':d.status==='download'?'Downloading missing file: ':d.status==='progress'?'Loading file: ':'Preparing: ')+(d.file||'model')+(Number.isFinite(d.progress)?' · '+Math.round(d.progress)+'%':'');notifyAI();
   }
   if(d.kind==='cache-warning'){aiStatus=d.text;notifyAI();}
   if(d.kind==='ready'){clearTimeout(timer);aiState='ready';aiRepairModel=null;aiStatus=d.missing?.length?'Model ready, but browser did not retain every file. Free storage before restarting.':'Model ready on this device.';notifyAI();refreshModelCache();dispatchAI();}
   if(d.kind==='answer'&&aiJob&&d.jobId===aiJob.id){
    clearTimeout(timer);const job=aiJob;aiJob=null;busy=false;
    const answer=String(d.text||'').trim();
    if(!answer){aiStatus='No answer generated.';job.error('No answer generated. Try a shorter prompt.');notifyAI();return}
    aiStatus='Answer ready.';state.aiUses=(Number(state.aiUses)||0)+1;save();notifyAI();job.answer(answer);
   }
   if(d.kind==='error'){if(d.cacheMiss){aiRepairModel=aiModel;aiCached=false;fail('A saved model file is missing or unreadable. No model download was started. Choose Download model & ask or Start selected model to repair missing files.')}else fail('Local model: '+String(d.text||'Unknown error').slice(0,350)+' · Use the offline study tools or try the lightweight model.');}
  };
  w.onerror=()=>{if(worker===w)fail('The local worker could not start. Check available memory, storage and browser support.')};
  timer=setTimeout(()=>fail('Model initialization timed out. Check internet and available storage.'),900000);
  const asset=p=>new URL(p,location.href).href;
  w.postMessage({kind:'init',model:aiModel,allowDownload:allowDownload===true,policy:StudioAssets.asset('./tutor-engine.js'),device:'wasm',runtime:asset('./ai-runtime/transformers-3.8.1.min.js'),
   mjs:asset('./ai-runtime/ort-wasm-simd-threaded.jsep.mjs'),wasm:asset('./ai-runtime/ort-wasm-simd-threaded.jsep.wasm'),cacheName:aiCacheName()});
 }catch(e){fail('Could not start local AI: '+e.message)}
}
const tasks=Object.keys(StudioTutor.TASKS),taskLabels=Object.fromEntries(tasks.map(k=>[k,StudioTutor.TASKS[k].label]));
function updateAIIndicator(){const b=$('ai-indicator');if(!b)return;b.textContent=aiState==='ready'?(busy?'AI working':'AI ready'):aiState==='loading'?'AI loading':aiCached?'AI saved':'AI tutor';b.dataset.state=aiState;}
function askLocal({mode,text,topic='',material='',history=[],allowDownload=false,status,answer,error}){
 const clean=String(text||'').trim();if(!clean){error('Enter some text first.');return false}
 if(aiJob||busy){error('The tutor is already processing another request. Finish or cancel it first.');return false}
 aiJob={id:++aiSequence,mode,status,answer,error,messages:StudioTutor.buildMessages({mode,text:clean,level:state.level,topic,material,history})};
 busy=true;aiError='';if(aiState==='ready')dispatchAI();else if(aiState==='loading')notifyAI();else loadAI(allowDownload);return true;
}
// Keep basic rule edits and dictionary uncertainty separate from AI output.
function writingReview(value){
 const base=StudioTutor.localCorrection(value,StudioLearning.writingChecks);
 return {base,complete:StudioSpelling.check(base.corrected).then(spelling=>({...base,spelling}))};
}
function spellingSummary(result){
 if(!result.available)return 'German spelling dictionary unavailable. Only the basic rules were checked; grammar and meaning are not verified.';
 if(result.total)return 'Words needing review: '+result.unknown.map(x=>'“'+x.word+'”').join(', ')+(result.total>result.unknown.length?' and '+(result.total-result.unknown.length)+' more':'')+'. These may be misspellings, names or unfamiliar forms. Check the intended meaning before correcting the sentence.'+(result.total===1?' What did you mean by “'+result.unknown[0].word+'”?':'');
 return 'No unknown words found in the local spelling dictionary. This does not verify sentence grammar or meaning.';
}
function writingContext(review){
 if(!review)return '';
 const edits=review.edits.map(e=>e.original+' → '+e.replacement+' ('+e.reason+')');
 return 'Offline writing evidence (not a complete grammar verdict): '+(edits.length?edits.join('; '):'No basic-rule edits.')+' '+spellingSummary(review.spelling);
}
function tutorPanel({mode='Erklären',topic='',material='',text='',getText=null,setText=null,auto=false,conversation=false,evidence=''}={}){
 const panel=el('section','','inline-tutor'),status=note(''),output=el('div','','st-output inline-answer'),actions=el('div','','st-row'),history=[],local=el('div','','tutor-evidence'),chatLog=el('div','','tutor-chat');
 const input=getText?null:el('textarea');if(input){input.value=text;input.rows=3;input.maxLength=5000;input.setAttribute('aria-label','Question for local AI')}
 const label=()=>aiState==='ready'?'Ask local AI':aiState==='loading'?'Use loading model':aiCached===true?'Start saved model & ask':aiCached===false?'Download model & ask':'Checking saved model …';
 const send=btn(label(),()=>run(null,false,true),'primary'),cancel=btn('Cancel local AI',()=>stop(),'subtle-button');cancel.hidden=true;
 const setupNote=note('Checking cached model …');
 let lastAnswer='';
 const copy=btn('Copy answer',async()=>{try{await navigator.clipboard.writeText(lastAnswer);status.textContent='Copied.'}catch(_){status.textContent='Select the answer to copy it.'}},'subtle-button');copy.hidden=true;
 const speak=btn('Listen to answer',()=>speakWord(lastAnswer),'subtle-button');speak.hidden=true;
 const follow=el('textarea');follow.placeholder='Ask a follow-up question about this explanation …';follow.rows=2;follow.maxLength=1800;follow.hidden=true;
 const applyAI=btn('Apply suggested correction',()=>{},'subtle-button');applyAI.hidden=true;
 const followBtn=btn('Ask follow-up',()=>run(follow.value,true,true),'subtle-button');followBtn.hidden=true;
 function modelText(){
  const m=StudioTutor.MODELS[aiModel];send.textContent=label();setupNote.textContent=aiCached?'Model files saved on this device. Startup after refresh is not a new download. No paid API.':aiState==='ready'?'Model is running. Browser has not confirmed that all files were retained; restarting may require missing files.':aiCached===false?m.label+' · '+m.size+' plus runtime. Only missing files are downloaded after you choose to start. No paid API.':'Checking saved model …';
 }
 let evidenceSeq=0,reviewCache=null,pendingRun=false;
 function showEvidence(value){
  const seq=++evidenceSeq;
  local.replaceChildren();if(evidence)local.append(el('strong','Reference-based guidance'),el('p',evidence,'st-output'));
  if(mode==='Korrigieren'&&value){
   if(reviewCache?.value!==value)reviewCache={value,...writingReview(value)};
   const review=reviewCache.base;
   local.append(el('strong','Offline rules & spelling (not AI)'));
   if(review.edits.length)local.append(note('Rule-based edits only — not a complete correction:'),el('p',review.corrected,'reference-answer'));
   else local.append(note('No obvious errors matched the basic rules. Checking spelling and word forms …'));
   review.edits.forEach(e=>local.append(note(e.original+' → '+e.replacement+' · '+e.reason)));
   if(review.edits.length&&(setText||input))local.append(btn('Apply offline corrections',()=>{
    const current=String(getText?getText():input.value).trim();
    if(current!==value){status.textContent='Your draft changed. Recheck it before applying corrections.';return}
    if(setText)setText(review.corrected);else input.value=review.corrected;showEvidence(review.corrected);
   },'subtle-button'));
   const spellingStatus=note('Checking the local German spelling dictionary …');local.append(spellingStatus);local.hidden=false;
   return reviewCache.complete.then(result=>{if(seq===evidenceSeq)spellingStatus.textContent=spellingSummary(result.spelling);return result});
  }
  local.hidden=!local.children.length;return Promise.resolve(null);
 }
 let initialValue=String(getText?getText():input?.value||'').trim();showEvidence(initialValue);
 status.textContent='Local AI has not answered yet.';
 async function run(custom=null,followup=false,explicit=false){
  const value=String(custom??(getText?getText():input.value)).trim();
  if(!value){status.textContent='Write or select some text first.';return}
  if(pendingRun||aiJob||busy){status.textContent='Another local AI request is running. Please wait or cancel it in the requesting panel.';return}
  if(aiCached===null&&aiState!=='ready'){status.textContent='Checking cached model. Please wait a moment.';return}
  const allowDownload=explicit&&aiCached===false&&aiState!=='ready'&&aiState!=='loading';
  if(aiCached===false&&aiState!=='ready'&&aiState!=='loading'&&!allowDownload){status.textContent='Saved model is unavailable. Choose Download model & ask to repair it.';modelText();return}
  output.replaceChildren();output.hidden=true;copy.hidden=speak.hidden=applyAI.hidden=true;send.disabled=followBtn.disabled=true;
  const requestMode=followup?'Erklären':mode;
  pendingRun=true;status.textContent='Preparing your request …';
  let review=null;
  try{if(!followup&&mode==='Korrigieren'){status.textContent='Checking German spelling before asking the local AI …';review=await showEvidence(value)}else if(!followup)showEvidence(value)}
  catch(_){/* The model can still answer if spelling is unavailable. */}
  pendingRun=false;
  if(panel.isConnected===false){send.disabled=followBtn.disabled=false;return}
  if(!followup&&mode==='Korrigieren'&&String(getText?getText():input.value).trim()!==value){status.textContent='Draft changed. Ask the tutor again for the current text.';send.disabled=followBtn.disabled=false;return}
  cancel.hidden=false;
  const requestMaterial=[material,writingContext(review)].filter(Boolean).join('\n');
  askLocal({mode:requestMode,text:value,topic,material:requestMaterial,history,allowDownload,status:t=>{status.textContent=t},answer:t=>{
   lastAnswer=t;output.hidden=false;output.replaceChildren(el('strong','Local AI response'),el('p',t,'st-output'));
   status.textContent=!followup&&mode==='Korrigieren'&&String(getText?getText():input?.value||'').trim()!==value?'This response is for the earlier draft. Ask again for the current text.':review?.spelling.total?'Unrecognized words remain under review. Do not treat this suggestion as a verified correction.':requestMode==='Korrigieren'&&!StudioTutor.correctionShape(t)?'The AI needs clarification or returned an unstructured suggestion. No verified correction.':'Local AI suggestion · verify important details';
   copy.hidden=speak.hidden=false;send.disabled=followBtn.disabled=false;modelText();cancel.hidden=true;
   const proposed=requestMode==='Korrigieren'?StudioTutor.correctionShape(t):'';
   if(proposed&&!review?.spelling.total&&(setText||input)){
    applyAI.hidden=false;applyAI.onclick=()=>{
     const current=String(getText?getText():input.value).trim();
     if(current!==value){status.textContent='Draft changed after this request. Ask for a new check.';return}
     if(!confirm('Replace the draft with this unverified AI suggestion?'))return;
     if(setText)setText(proposed);else input.value=proposed;showEvidence(proposed);applyAI.hidden=true;status.textContent='Suggestion applied. Review it before submitting.';
    };
   }
   history.push({role:'user',content:value},{role:'assistant',content:t});if(history.length>8)history.splice(0,history.length-8);
   if(conversation){chatLog.replaceChildren(...history.map(m=>add(el('div','','tutor-turn '+m.role),el('strong',m.role==='user'?'You':'Tutor'),el('p',m.content,'st-output'))));output.hidden=true;input.value='';input.placeholder='Continue the conversation …'}
   else {follow.hidden=followBtn.hidden=false;follow.value=''}
  },error:t=>{status.textContent=t;send.disabled=followBtn.disabled=false;modelText();cancel.hidden=true}});
 }
 status.setAttribute('role','status');output.setAttribute('aria-live','polite');output.hidden=true;
 add(panel,row(el('strong','✦ '+taskLabels[mode]),el('span',state.level,'level-chip')),input,local,setupNote,row(send,cancel),status,chatLog,output,actions,follow,followBtn);add(actions,copy,speak,applyAI);
 modelText();
 // Auto-start only an already saved model or one already running. A first
 // download (or a browser-evicted cache) still requires a learner tap.
 if(auto&&aiState==='ready'&&!busy)run();
 else refreshModelCache().then(()=>{modelText();if(auto&&aiCached&&!busy&&panel.isConnected!==false)run()});
 return panel;
}
function contextualTutor(topic,material,mode='Erklären',text='Explain this learning item and give a short example.',conversation=false,evidence=''){
 const d=el('dialog','','grammar-dialog contextual-tutor');
 add(d,row(el('h2',topic),btn('Close',()=>d.close())),el('p',material,'context-excerpt'),tutorPanel({mode,topic,material,text,auto:true,conversation,evidence}));
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();return d;
}
function aiButton(topic,material,modal=null){return btn('✦ Ask tutor',()=>contextualTutor(topic,material),'ai-action')}
function answerTutor(q,value,ok,revealed){
 const reference=Array.isArray(q.answer)?q.answer[0]:q.answer;
 const evidence=(revealed?'Reference answer: ':ok?'Your answer matches the accepted reference: ':'Your answer: '+(value||'(empty)')+'\nReference: ')+reference+(q.hint?'\nRule / evidence: '+q.hint:'');
 contextualTutor('Explain this answer',q.prompt+(q.goal?'\nGoal: '+q.goal:'')+(q.passage?'\nPassage: '+q.passage.slice(0,1000):'')+'\nReference: '+reference+'\nRule: '+(q.hint||''),'Feedback',value||'I am reviewing the reference answer.',false,evidence);
}
function hintTutor(q){
 contextualTutor('Exercise hint',q.prompt+(q.goal?'\nGoal: '+q.goal:'')+(q.passage?'\nPassage: '+q.passage.slice(0,1000):''),'Hint','Help me find the answer without giving it away.',false,StudioTutor.exerciseHint(q));
}
function writingLab(){
 const input=el('textarea');input.placeholder='Write a German sentence here …';input.maxLength=5000;input.value=loadDraft('free-writing').text||'';
 const feedback=el('div','','writing-ai-feedback');const results=el('div','','grammar-content');results.setAttribute('aria-live','polite');
 let checkSeq=0;
 async function check(){
  const value=input.value,seq=++checkSeq;results.replaceChildren();if(!value.trim()){results.append(note('Write a German sentence first.'));return}
  const review=writingReview(value),issues=review.base.edits;
  for(const issue of issues){
   results.append(card(el('strong',issue.reason),note(issue.original+' → '+issue.replacement),btn('Apply suggestion',()=>{
    if(input.value.slice(issue.start,issue.start+issue.original.length)!==issue.original){check();return}
    input.setRangeText(issue.replacement,issue.start,issue.start+issue.original.length,'end');saveDraft('free-writing',input.value);check();
   })));
  }
  const spellStatus=note('Checking spelling with the German dictionary …');results.append(spellStatus);
  const completed=await review.complete;
  if(seq!==checkSeq||input.value!==value)return;
  spellStatus.textContent=spellingSummary(completed.spelling);
 }
 input.oninput=()=>{checkSeq++;results.replaceChildren();saveDraft('free-writing',input.value)};
 return card(el('h2','Offline writing check'),note('Checks basic rules and a bundled German spelling dictionary. Unrecognized words may need clarification. A separate local AI review can help with grammar and meaning. Drafts stay on this device.'),input,
  row(btn('Check writing',check,'primary'),btn('Correct with local AI',()=>{if(!input.value.trim()){results.textContent='Write a response first.';return}if(busy){results.textContent='A local response is already running.';return}feedback.replaceChildren(tutorPanel({mode:'Korrigieren',topic:'Writing',getText:()=>input.value,setText:value=>{input.value=value;saveDraft('free-writing',value)},auto:true}));feedback.scrollIntoView?.({behavior:'smooth',block:'start'})}),btn('Clear text',()=>{input.value='';saveDraft('free-writing','');results.replaceChildren();feedback.replaceChildren()})),results,feedback);
}
async function aiOfflineCheck(output){
 const selected=aiModel,info=await inspectModelCache(selected);if(aiModel!==selected)return;aiCached=info.ready;updateAIIndicator();
 const persistent=await navigator.storage?.persisted?.().catch(()=>false);if(aiModel!==selected)return;
 output.textContent=(info.ready?'Installed on this device · saved model startup is cache-only.':'Missing cached files: '+info.missing.join(', ')+'. Choose Start selected model to approve repair.')+(persistent===true?' Persistent storage granted.':persistent===false?' Browser may reclaim storage under pressure.':'');
}
function tutor(){
 const status=note(aiError||aiStatus||'Model idle. Cached weights can be restarted.'),check=note('');status.id='st-ai-status';status.setAttribute('role','status');
 const model=el('select');model.setAttribute('aria-label','Local model');for(const [id,m] of Object.entries(StudioTutor.MODELS)){const o=el('option',m.label+' · '+m.size);o.value=id;model.append(o)}model.value=aiModel;
 model.onchange=()=>{
  const next=model.value;if(next===aiModel)return;
  if(next==='balanced'&&!confirm('The more capable model needs about 1.58 GB of download space plus substantial working memory. It may be slow or fail on some phones. Select it anyway?')){model.value=aiModel;return}
  stop();aiModel=next;aiCached=null;cacheCheck=null;localStorage.setItem('deutsch-studio-ai-model-choice',aiModel);render();
 };
 const setup=card(el('h2','Local model'),model,note('The lightweight model is fast but can be inaccurate. The optional 1.5B model has more capacity and needs more memory. Both run locally; no paid AI API.'),row(btn('Start selected model',async()=>{const info=await refreshModelCache();if(info.ready)loadAI(false);else if(confirm('Download only missing model files? '+StudioTutor.MODELS[aiModel].size+' maximum model size plus runtime.'))loadAI(true)},'primary'),btn('Stop model',()=>stop()),btn('Check saved files',()=>aiOfflineCheck(check))),status,check);
 refreshModelCache().then(()=>aiOfflineCheck(check));
 const select=el('select');for(const mode of tasks){const o=el('option',taskLabels[mode]);o.value=mode;select.append(o)}select.value=task;
 const workspace=el('div');function draw(){task=select.value;workspace.replaceChildren(tutorPanel({mode:task,topic:'Independent study',conversation:task==='Gespräch'}))}select.onchange=draw;draw();
 add(body,sectionHeading('AI Tutor','Correct, translate, explain, practice or converse. Local AI is optional; reference-based feedback is always available.'),card(el('h2','Tutor workspace'),row(select,levelSelect()),workspace),writingLab(),setup);
}
function link(label,url){let a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function sources(){
 add(body,el('h1','Quellen & Datenschutz'),note('Wörterbuch: Apertium English–German (GPL-3.0-or-later). Häufigkeit: FrequencyWords von Hermit Dave / OpenSubtitles (CC BY-SA 4.0). Die Wortlisten wurden gefiltert und nach Häufigkeit gruppiert.'),
 note('Quellen: github.com/apertium/apertium-eng-deu · github.com/hermitdave/FrequencyWords · creativecommons.org/licenses/by-sa/4.0/'),
 add(el('p'),link('Apertium','https://github.com/apertium/apertium-eng-deu'),document.createTextNode(' · '),link('FrequencyWords','https://github.com/hermitdave/FrequencyWords'),document.createTextNode(' · '),link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')),
 note('Original A1–C2 competency pathway informed by the Council of Europe CEFR Companion Volume (2020). The curriculum and frequency bands are not an official exam syllabus or certification.'),
 link('IDS Mannheim · Systematische Grammatik','https://grammis.ids-mannheim.de/systematische-grammatik'),
 link('Goethe-Institut · A1–C2 levels','https://www.goethe.de/de/spr/kur/stu.html'),link('CEFR Companion Volume','https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4'),note('Offline German spelling: dictionary-de (igerman98), GPL-2.0 or GPL-3.0; nspell and is-buffer, MIT. See repository license notices.'),
 note('KI: Qwen2.5, Apache 2.0; ONNX-Konvertierungen von ONNX Community. Laufzeit: Transformers.js (Apache 2.0). Modelldownload benötigt Internet. Browser können Cache löschen; Offline-Nutzung nach Neuladen ist nicht garantiert.'),
 note('Dein Fortschritt bleibt standardmäßig in diesem Browser. Es werden keine Texte an einen KI-Dienst gesendet. Beim Laden sehen CDN und Modellhost die üblichen Verbindungsdaten.'),
 add(el('details'),el('summary','Quellcode der Wörterbuch-Aufbereitung'),el('pre',document.getElementById('st-build-source').textContent)),
 add(el('details'),el('summary','GNU GPL Version 3'),el('pre',document.getElementById('st-license').textContent)));
}
// Sync is opt-in. The scoped GitHub token is encrypted with the local profile password.
const syncButton=$('sync-btn');
let syncStatus='Lokales Profil · Sync aus',syncConflict=false;
function syncLabel(message,conflict,configured){
 syncStatus=message;syncConflict=conflict;
 syncButton.textContent=conflict?'Sync prüfen':configured?'Sync aktiv':'Sync einrichten';
 const issue=/fehlgeschlagen|Offline|nicht entsperrt/.test(message);
 syncButton.textContent=conflict?'Review sync':issue?'Sync waiting':configured?'Sync active':'Set up sync';
 syncButton.dataset.state=conflict?'conflict':issue?'waiting':configured?'active':'off';
 syncButton.title=message;
 const status=$('sync-detail-status');if(status)status.textContent=message;const homeStatus=$('home-sync-status');if(homeStatus)homeStatus.textContent=message;
}
let syncReady=Promise.resolve();
function startSync(){
 if(cloud)cloud.close();
 if(!sessionProfile)return;
 const session=sessionProfile;
 cloud=StudioSync.create({id:session.id,password:session.password,getState:()=>state,valid,
  apply:async x=>{if(sessionProfile!==session)throw Error('Profil gesperrt.');state=x;await queueProfile();if(profileError)throw Error('Lokales Speichern fehlgeschlagen.');if(!activeQuiz&&(page==='Start'||page==='Fortschritt'))render()},
  onStatus:syncLabel});
 syncReady=Promise.resolve(cloud.start());
}
function stopSync(){
 if(cloud)cloud.close();cloud=null;syncLabel('Lokales Profil · Sync aus',false,false);
}
function progressHistory(){
 const d=el('dialog','','grammar-dialog history-dialog'),status=note('Loading encrypted backup history …'),list=el('div','','st-list');
 let historyPage=1,historyEntries=[];const connection=cloud,profile=sessionProfile,previous=el('input');previous.type='password';previous.placeholder='Previous password or recovery key (optional)';previous.autocomplete='off';
 const useKey=el('input');useKey.type='checkbox';const keyLabel=add(el('label'),useKey,el('span',' Use recovery key instead of password'));
 function stats(x){return (x.events?.length||0)+' recorded activities · '+Object.keys(x.cards||{}).length+' reviewed cards · '+Object.values(x.saved||{}).filter(Boolean).length+' saved items'}
 add(d,row(el('h2','Recover earlier progress'),btn('Close',()=>d.close())),note('GitHub keeps encrypted revisions of your private progress. Preview and combine any older backup without removing current work. Passwords and text stay in this browser.'),note('Current device: '+stats(state)),previous,keyLabel,status,list);
 async function draw(){
  list.replaceChildren();try{
   const entries=await connection.history(historyPage);historyEntries=entries;if(!entries.length){status.textContent='No older encrypted revisions found.';return}
   status.textContent='Choose a revision to preview. Page '+historyPage+' · '+entries.length+' revisions.';
   for(const rev of entries){
    const detail=el('div','','history-preview');let preview=null;
    const restore=btn('Combine this revision',async()=>{
     if(!preview||sessionProfile!==profile||cloud!==connection)return;
     if(!confirm('Combine this historical backup with your current progress? No current activities will be deleted.'))return;
     const combined=StudioSync.mergeProgress(state,preview);if(!valid(combined)){detail.textContent='Combined backup is invalid.';return}
     state=combined;await save();detail.textContent='Recovered: '+stats(state)+'. Local copy saved. Synchronizing …';await connection.run('merge');detail.textContent='Combined locally. '+stats(state)+'. GitHub: '+connection.status;restore.disabled=true;
    },'primary');restore.hidden=true;
    const open=btn('Preview',async()=>{
     open.disabled=true;detail.textContent='Decrypting in this browser …';
     try{preview=await connection.historical(rev.sha,(useKey.checked?previous.value.trim():previous.value)||null,useKey.checked);detail.textContent=stats(preview);restore.hidden=false}
     catch(e){detail.textContent=e.message+' Try the password used for this backup or its recovery key.'}
     finally{open.disabled=false}
    });
    list.append(card(row(el('strong',rev.date?new Date(rev.date).toLocaleString():rev.sha.slice(0,8)),open),detail,restore));
   }
  }catch(e){status.textContent=e.message}
 }
 const scanResult=el('div','','history-preview');
 const scan=btn('Scan 10 revisions for missing history',async()=>{
  if(!historyEntries.length)return;scan.disabled=true;scanResult.replaceChildren();let combined=state,found=0,failed=0;
  try{
   for(const rev of historyEntries.slice(0,10)){
    if(!d.open||sessionProfile!==profile||cloud!==connection)return;
    status.textContent='Decrypting revision '+(found+failed+1)+' of '+Math.min(10,historyEntries.length)+' …';
    try{const x=await connection.historical(rev.sha,(useKey.checked?previous.value.trim():previous.value)||null,useKey.checked);combined=StudioSync.mergeProgress(combined,x);found++}catch(_){failed++}
   }
   status.textContent='Scanned '+found+' readable revisions; '+failed+' could not be decrypted.';
   if(!found)return;
   add(scanResult,el('strong','Combined preview'),note(stats(combined)),btn('Combine scanned history',async()=>{
    if(!confirm('Combine all readable historical activities with your current progress?'))return;
    if(sessionProfile!==profile||cloud!==connection)return;
    const merged=StudioSync.mergeProgress(state,combined);if(!valid(merged))return;
    state=merged;await save();await connection.run('merge');scanResult.textContent='Combined locally. '+stats(state)+'. GitHub: '+connection.status;
   },'primary'));
  }finally{scan.disabled=false}
 },'primary');
 add(d,scan,scanResult,row(btn('Newer revisions',()=>{historyPage=Math.max(1,historyPage-1);draw()}),btn('Older revisions',()=>{historyPage++;draw()}),btn('Reload history',draw)));d.addEventListener('close',()=>{previous.value='';d.remove();if(page==='Fortschritt'&&!activeQuiz)render()},{once:true});document.body.append(d);d.showModal();draw();
}
function syncPanel(){
 if(!sessionProfile){profileMenu();pd.showModal();return}
 let d=el('dialog','','grammar-dialog sync-dialog'),content=el('div','','grammar-content');
 add(d,row(el('h2','GitHub-Synchronisierung'),btn('Schließen',()=>d.close())),content);
 function draw(){
  content.replaceChildren();let status=note(syncStatus);status.id='sync-detail-status';status.setAttribute('role','status');
  add(content,status,note('Fortschritt wird verschlüsselt unter users/GitHub-ID/profiles/Profil-ID/progress.enc.json gespeichert. Sync läuft beim geöffneten, entsperrten Profil und mit Internet.'));
  if(cloud?.configured){
   add(content,btn('Pair another device',exportDevicePairing,'primary'),note('Permanent private repository: '+cloud.repo),note('Saved on this device. Existing account and progress are reused after refresh and updates.'),btn('Recover earlier progress',progressHistory,'primary'));
   let recoveryStatus=note('');
   add(content,btn(cloud.recoveryKey?'Show recovery key':'Enable password recovery',async()=>{
    try{
     if(!cloud.recoveryKey&&!confirm('Create a recovery key? Save it somewhere safe; it can decrypt your progress.'))return;
     let key=cloud.recoveryKey||await cloud.enableRecovery();
     let box=el('input');box.value=key;box.readOnly=true;box.setAttribute('aria-label','Recovery key');
     recoveryStatus.replaceChildren(el('strong','Save this recovery key securely. It grants access to your progress.'),box);
    }catch(e){recoveryStatus.textContent=e.message}
   }),recoveryStatus);

   let id=el('input');id.value=cloud.profileId;id.readOnly=true;id.setAttribute('aria-label','GitHub profile ID');
   add(content,el('label','Profile ID for other devices'),id,note('Use this ID when signing into the same profile on another device.'));
   add(content,row(btn('Jetzt synchronisieren',async()=>{await cloud?.run();draw()},'primary'),btn('Change repository or token',()=>{if(confirm('Change the private connection? Your local progress and previous encrypted backup will be preserved.')){drawConnection(true)}}),btn('Sync trennen',()=>{if(confirm('Remove local sync settings? Your GitHub data remains untouched.')){cloud.disconnect();draw()}})));
   if(syncConflict)add(content,note('Synchronization needs attention. Your locally saved history is retained.'),row(btn('Combine learning history',async()=>{await cloud.run('merge');draw()},'primary'),btn('Recover earlier progress',progressHistory)));
   return;
  }
  drawConnection(false);
 }
 function drawConnection(changing){
  const previousKey=cloud?.recoveryKey;content.replaceChildren();
  let repo=el('input');repo.value=cloud?.repo||'';repo.placeholder='owner/private-repo or GitHub URL';repo.autocomplete='off';
  let token=el('input');token.type='password';token.autocomplete='off';token.placeholder='Fine-grained GitHub Token';
  let profileId=el('input');profileId.value=cloud?.profileId||sessionProfile.id;profileId.autocomplete='off';profileId.placeholder='Profil-ID';
  let msg=note('');msg.setAttribute('role','status');
  let connect=btn('Sync aktivieren',async()=>{
   if(!repo.value.trim()||!token.value){msg.textContent='Repository und Token fehlen.';return}
   if(!AtlasBackup.validProfileId(profileId.value.trim())){msg.textContent='Bitte eine gültige Profil-ID eingeben.';return}
   const c=cloud;connect.disabled=true;check.disabled=true;msg.textContent='Prüfe GitHub …';
   try{
    const target=AtlasBackup.normalizeRepo(repo.value);let r=await c.inspect(target,token.value,profileId.value.trim()),choice=null;
    if(r.state){if(!confirm('Combine the existing private backup with the local profile? Existing activities will be retained.'))return;choice='merge';}
    await c.connect(target,token.value,choice,profileId.value.trim(),previousKey||null);token.value='';draw();
   }catch(e){msg.textContent=e.message||'Sync konnte nicht aktiviert werden.'}
   finally{connect.disabled=false;check.disabled=false}
  },'primary');
  let check=btn('Test connection',async()=>{
   check.disabled=true;connect.disabled=true;msg.textContent='Checking repository and token …';
   try{const c=await AtlasBackup.checkConnection(repo.value,token.value);msg.textContent='Connected as '+c.login+' to '+c.repo+' ('+c.branch+'). Read access confirmed. Write access will be verified during sync.'}
   catch(e){msg.textContent=e.message}
   finally{check.disabled=false;connect.disabled=false}
  });
  add(content,note('Verwende ein separates privates Repository mit initialem Commit und einen auf dieses Repository beschränkten Token mit Contents-Lese-/Schreibrecht. Der Token wird lokal verschlüsselt gespeichert. Auf jedem Gerät einmal verbinden.'),
   el('label','Privates Repository'),repo,el('label','GitHub Token'),token,
   el('label','Profil-ID'),profileId,note('Use the same profile ID to reconnect or move your existing profile. Existing backups are combined, never silently replaced.'),row(connect,check,changing?btn('Cancel',draw):null),msg);
 }
 draw();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();syncReady.then(()=>{if(d.open&&cloud?.configured)draw()}).catch(()=>{});
}
syncButton.onclick=syncPanel;
addEventListener('online',()=>cloud?.run());
addEventListener('focus',()=>cloud?.run());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cloud?.run()});

// Profiles persist locally. Device trust is optional and can be removed at any time.
const pd=$('profile-dialog'),pc=$('profile-content'),pb=$('profile-btn');
let rememberedId=null;
function profileLabel(){pb.textContent=sessionProfile?sessionProfile.name:'Profile';}
async function openProfile(p,password,x){
 if(sessionProfile&&sessionProfile.id!==p.id)stop();
 await profileWrites;await workspaceWrites;
 const cipher=await AtlasBackup.createLocalCipher(password,p.envelope);
 const route=StudioSession.read(localStorage,p.id);
 workspace={drafts:{}};workspaceError=false;
 try{const raw=localStorage.getItem(StudioSession.workspaceKey(p.id));if(raw){const w=await AtlasBackup.decrypt(JSON.parse(raw),password);if(w&&w.drafts&&typeof w.drafts==='object')workspace=w}}catch(_){workspaceError=true}
 sessionProfile={id:p.id,name:p.name,password,cipher};state=x;if(route?.level&&route.level!==state.level){state.level=route.level;queueProfile()}
 activeQuiz=false;clearSessionPosition();selectedUnit=route?.selectedUnit||null;readerUnit=route?.readerUnit||null;unitTab=StudioLayers.validUnitTab(route?.unitTab);readerTab=StudioLayers.validReaderTab(route?.readerTab);readerTabUnit=readerUnit;page=route?.page||'Start';teachId=route?.teachId||null;teachStep=route?.teachStep||0;teachCheck=route?.teachCheck||0;teachFilter=null;missionId=route?.missionId||null;missionStage=route?.missionStage||null;
 profileLabel();if(pd.open)pd.close();render();
 // Resume exactly the stored quiz/review, not an unrelated shuffled replacement.
 if(route?.quiz){
  const q=StudioSession.recoverQuiz(route.quiz,state),items=q.questions.map(v=>resolveQuestion(v.skill,v.id));
  if(items.every(Boolean)){quiz(items,{title:q.title,resume:q,onDone:()=>{activeQuiz=false;clearSessionPosition();render();persistRoute()}})}
 }
 if(route?.review){
  const r=route.review,items=r.items.map(q=>{const w=studyWords().find(w=>w.id===q.id)||vocabularyExtensionIndex.get(q.id);return q.skill==='Wort'&&w?wordCard(w):(()=>{const v=resolveQuestion(q.skill,q.id);return v?cardFromQuestion(v):null})()});
  if(items.every(Boolean))reviewDeck(items,r.title,{resume:r,repeatLimit:r.repeatLimit??2});
 }
 window.scrollTo(0,route?.scroll||0);persistRoute(route?.scroll||0);startSync();
}
async function rememberCurrent(){
 if(!sessionProfile)return;
 await StudioDevice.remember(sessionProfile.id,sessionProfile.password);rememberedId=sessionProfile.id;navigator.storage?.persist?.().catch(()=>{});
}
async function unlockRemembered(p,password){
 await profileWrites;const x=await AtlasBackup.decrypt(p.envelope,password);
 if(!valid(x))throw Error('Ungültige Lerndaten.');
 await openProfile(p,password,x);
}
function accountBrand(){return add(el('div','','profile-brand'),el('span','D','brand-mark'),add(el('div'),el('strong','Deutsch Studio'),el('small','Your private learning workspace')))}
function profileMenu(){
 pc.replaceChildren();add(pc,accountBrand(),el('h2','Lernprofile'),note('Your encrypted profiles are saved on this device. Connect the same private repository on your other devices to restore progress.'));
 if(sessionProfile){
  let status=note('');
  let trust=btn(rememberedId===sessionProfile.id?'Gerät nicht mehr merken':'Dieses Gerät merken',async()=>{
   try{
    if(rememberedId===sessionProfile.id){await StudioDevice.forget();rememberedId=null}
    else {if(!confirm('Dieses Gerät merken? Wer diesen Browser öffnen kann, kann dein Profil ohne Passwort öffnen.'))return;await rememberCurrent()}
    profileMenu();
   }catch(e){status.textContent='Gerätespeicher nicht verfügbar.'}
  });
  add(pc,trust,note('Nur auf deinem privaten, gesperrten Gerät verwenden.'),status,cloud?.configured?btn('Pair another device',exportDevicePairing):null,row(btn('Profil sperren',async()=>{
   await profileWrites;await workspaceWrites;if(profileError)return;persistRoute();
   if(rememberedId){try{await StudioDevice.forget();rememberedId=null}catch(_){alert('Geräteanmeldung konnte nicht entfernt werden. Bitte Browser-Daten prüfen.');return}}
   stopSync();activeQuiz=false;clearSessionPosition();sessionProfile=null;workspace={drafts:{}};state=blank();stop();page='Start';profileLabel();render();profileMenu()
  },'primary'),btn('Schließen',()=>pd.close())));return;
 }
 profiles().forEach(p=>pc.append(row(btn(p.name,()=>unlockForm(p),'profile-option'),btn('Remove from this device',()=>removeLocalProfile(p)))));
 add(pc,row(btn('Neues Profil',()=>profileForm(),'primary'),btn('Sign in / recover',()=>accountForm('recover'))),refreshAppearanceButton());
}
function removeLocalProfile(p){
 pc.replaceChildren();
 let [label,pass]=field('Profile password','password'),status=note('');
 add(pc,el('h2','Remove local profile'),note('This removes this browser’s copy and sync credentials. Your private GitHub backup and other devices remain unchanged.'),label,pass,
 row(btn('Remove local profile',async()=>{
  try{
   const current=JSON.parse(localStorage.getItem(PROFILE_PREFIX+p.id));
   if(!current)throw Error('Profile not found.');
   await AtlasBackup.decrypt(current.envelope,pass.value);
   if(!confirm('Remove '+p.name+' from this device?'))return;
   const remembered=await StudioDevice.recall();if(remembered?.id===p.id)await StudioDevice.forget();
   localStorage.removeItem(PROFILE_PREFIX+p.id);
   localStorage.removeItem('deutsch-studio-sync-v1:'+p.id);
   localStorage.removeItem('deutsch-studio-sync-meta-v1:'+p.id);StudioSession.clear(localStorage,p.id);
   pass.value='';profileMenu();
  }catch(e){status.textContent=e.message}
 }),btn('Zurück',profileMenu)),status);
}
let fieldCounter=0;
function field(label,type){let input=el('input'),l=el('label',label);input.type=type;input.id='profile-field-'+(++fieldCounter);l.htmlFor=input.id;input.autocomplete=type==='password'?'current-password':'off';return [l,input]}
function trustChoice(){
 let check=el('input');check.type='checkbox';check.checked=true;let label=el('label',' Remember this private device (no repeated login)');label.prepend(check);return {check,label};
}
function unlockForm(p){
 pc.replaceChildren();let [l,pass]=field('Profilpasswort','password'),status=note(''),trust=trustChoice();
 add(pc,accountBrand(),el('h2',p.name),l,pass,trust.label,note('Auf einem gemerkten Gerät kann jeder mit Browserzugriff das Profil öffnen.'),row(btn('Entsperren',async()=>{try{
 const password=pass.value;
 await unlockRemembered(p,password);pass.value='';
 if(trust.check.checked){try{await rememberCurrent()}catch(_){alert('Dieses Gerät konnte nicht gemerkt werden.')}}
 }catch(e){status.textContent=e.message}},'primary'),btn('Zurück',profileMenu)),status,refreshAppearanceButton());
}
// Transfer the private connection only after an explicit action on the unlocked device.
function pairingDialog(){
 const d=el('dialog','','grammar-dialog'),body=el('div','','grammar-content');
 add(d,body);document.body.append(d);
 d.addEventListener('close',()=>{body.replaceChildren();d.remove()},{once:true});
 return {d,body};
}
function exportDevicePairing(){
 if(!cloud?.configured)return;
 const connection=cloud,{d,body}=pairingDialog(),status=note('');
 const output=el('div');
 const generate=btn('Generate pairing package',async()=>{
  generate.disabled=true;output.replaceChildren();status.textContent='Preparing secure package …';
  try{
   const result=await connection.exportPairing();
   if(!d.open)return;
   function copyField(label,value,secret){
    let box=el(secret?'input':'textarea');if(secret)box.type='password';
    else {box.rows=4;box.spellcheck=false}
    box.value=value;box.readOnly=true;box.setAttribute('aria-label',label);
    const copy=btn('Copy '+label,async()=>{
     try{await navigator.clipboard.writeText(box.value);status.textContent=label+' copied. Keep it private.'}
     catch(_){box.focus();box.select();status.textContent='Select and copy the highlighted text manually.'}
    });
    return add(el('div','','account-field'),el('label',label),box,copy);
   }
   add(output,copyField('Encrypted package',result.package,false),copyField('Pairing key',result.key,true));
   status.textContent='Valid for import for 30 minutes. Send the package and key separately to your own device.';
  }catch(e){status.textContent=e.message}
  finally{generate.disabled=false}
 },'primary');
 add(body,el('h2','Pair another device'),note('This package contains your private GitHub connection. Share it only with your own device. Anyone with both the package and key can access the repository using your token. Revoke the token on GitHub if it is exposed.'),generate,output,status,btn('Close',()=>d.close()));
 d.showModal();
}
function pairDevice(){
 const {d,body}=pairingDialog(),bundle=el('textarea'),key=el('input'),status=note('');
 bundle.rows=4;bundle.placeholder='Paste encrypted package';bundle.spellcheck=false;bundle.setAttribute('aria-label','Encrypted package');
 key.type='password';key.autocomplete='off';key.placeholder='Pairing key';key.setAttribute('aria-label','Pairing key');
 d.addEventListener('close',()=>{bundle.value=key.value=''}, {once:true});
 const proceed=btn('Import connection',async()=>{
  proceed.disabled=true;
  try{
   const paired=await StudioPairing.open(bundle.value,key.value);
   if(!d.open)return;
   bundle.value=key.value='';d.close();accountForm('recover',paired);
  }catch(e){status.textContent=e.message}
  finally{proceed.disabled=false}
 },'primary');
 add(body,el('h2','Pair from another device'),note('On your signed-in device, open GitHub synchronization and choose Pair another device. Paste the package and key here, then enter your existing profile password.'),bundle,key,row(proceed,btn('Cancel',()=>d.close())),status);
 d.showModal();
}
// A GitHub token is required once per device to access a private repository.
function accountForm(initialMode='register',paired=null){
 pc.replaceChildren();
 let [nl,name]=field('Display name','text'),[pl,pass]=field('Password (at least 6 characters)','password');
 let [rl,repo]=field('Private GitHub repository','text');repo.placeholder='owner/repository or GitHub URL';repo.autocapitalize='none';repo.spellcheck=false;
 let [repeatLabel,repeat]=field('Repeat password','password');pass.minLength=repeat.minLength=6;
 pass.autocomplete=repeat.autocomplete='new-password';
 let [tl,token]=field('GitHub fine-grained token','password');token.autocomplete='off';token.spellcheck=false;
 let [il,pid]=field('Existing profile ID (optional)','text');
 let [kl,recovery]=field('Recovery key (optional, if password forgotten)','password');
 if(paired){repo.value=paired.repo;token.value=paired.token;pid.value=paired.profileId;}
 let mode=el('select');mode.setAttribute('aria-label','Account action');for(const [v,t] of [['register','Create account'],['recover','Sign in / recover']]){let o=el('option',t);o.value=v;mode.append(o)}mode.value=initialMode;
 let trust=trustChoice(),recoverFields=add(el('div'),il,pid,kl,recovery),repeatWrap=add(el('div','','account-field'),repeatLabel,repeat);
 let help=el('details','','account-help');let makeLink=(text,url)=>{let a=el('a',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
 let steps=el('ol');for(const [text,link] of [['Create a private repository and initialize it with a README.',makeLink('Create repository','https://github.com/new')],['Generate a fine-grained token: choose your GitHub account as Resource owner, Only select repositories, select your private repository, then set Repository permissions → Contents → Read and write (Metadata is read-only).',makeLink('Create token','https://github.com/settings/personal-access-tokens/new')],['Enter the repository and token below. Keep your recovery key in a safe place.',null]])steps.append(add(el('li'),el('span',text+' '),link));
 add(help,el('summary','First time? Connect your private GitHub'),steps);
 const change=()=>{const register=mode.value==='register';repeatWrap.hidden=!register;recoverFields.hidden=register;pass.autocomplete=register?'new-password':'current-password';name.required=register;nl.textContent=register?'Display name':'Display name (optional)';submit.textContent=register?'Create account & connect':'Sign in / restore';};mode.onchange=change;
 let status=note('');status.setAttribute('role','status');
 let check=btn('Test connection',async()=>{
  check.disabled=true;submit.disabled=true;status.textContent='Checking repository and token …';
  try{const c=await AtlasBackup.checkConnection(repo.value,token.value);status.textContent='Connected as '+c.login+' to '+c.repo+' ('+c.branch+'). Read access confirmed. Write access will be verified when sharing encrypted progress.'}
  catch(e){status.textContent=e.message}
  finally{check.disabled=false;submit.disabled=false}
 });
 let submit=btn('Continue',async()=>{
  let n=name.value.trim(),pw=pass.value,r=repo.value.trim(),t=token.value.trim(),id=pid.value.trim()||null;
  if((mode.value==='register'&&!n)||Array.from(pw).length<6||!r||!t){status.textContent='Enter a password of at least 6 characters, private repository and token (and a name for a new account).';return}
  if(mode.value==='register'&&pw!==repeat.value){status.textContent='Passwords do not match.';return}
  try{r=AtlasBackup.normalizeRepo(r)}catch(e){status.textContent=e.message;return}
  submit.disabled=true;check.disabled=true;status.textContent='Checking private repository …';
  try{
   let remoteId;
   if(mode.value==='recover'){
    let ids=await AtlasBackup.listProfiles(r,t);
    if(id&&!AtlasBackup.validProfileId(id))throw Error('Invalid profile ID.');
    if(id)remoteId=id;
    else if(ids.length===1)remoteId=ids[0];
    else if(ids.length>1)throw Error('Multiple profiles found. Enter the profile ID from your other device: '+ids.join(', '));
    else throw Error('No profile was found in that private repository. Choose Create account first.');
   }else{const ids=await AtlasBackup.listProfiles(r,t);if(ids.length&&!confirm('This private repository already has a learning profile. Sign in / restore to reuse it. Create a separate new profile anyway?')){mode.value='recover';change();return}remoteId=crypto.randomUUID();}
   let remote;
   if(mode.value==='recover'&&recovery.value.trim()){
    let key=recovery.value.trim();
    remote=await AtlasBackup.syncRead(r,t,key,remoteId,true);
    if(!remote.state||!valid(remote.state))throw Error('Recovery failed.');
    if(!confirm('Set this new password for the GitHub backup?'))return;
    await AtlasBackup.syncWrite(r,t,pw,remote.state,remote.sha,remoteId,key);
    remote=await AtlasBackup.syncRead(r,t,pw,remoteId);
   }else remote=await AtlasBackup.syncRead(r,t,pw,remoteId);
   if(mode.value==='recover'&&!remote.state)throw Error('No backup found for this account.');
   if(mode.value==='register'&&remote.state)throw Error('Profile already exists.');
   let x=remote.state||blank();if(!valid(x))throw Error('Invalid learning data.');
   n=String(x.profileName||n||remote.user?.login||'Learner').slice(0,100);
   if(mode.value==='register')x.profileName=n;
   if(remote.state&&!confirm('Sign in to this existing profile and combine any matching local history?'))return;
   let localId=crypto.randomUUID();
   if(mode.value==='recover'){
    for(const p of profiles()){
     try{
      const raw=localStorage.getItem('deutsch-studio-sync-v1:'+p.id);if(!raw)continue;
      const cfg=await AtlasBackup.decrypt(JSON.parse(raw),pw);
      if(AtlasBackup.normalizeRepo(cfg.repo).toLowerCase()!==r.toLowerCase()||cfg.profileId!==remoteId)continue;
      const old=await AtlasBackup.decrypt(p.envelope,pw);
      if(valid(old)){x=StudioSync.mergeProgress(old,x);localId=p.id;break}
     }catch(_){/* Different local profile/password: do not touch it. */}
    }
   }
   // Verify and establish private sync before accepting the local account.
   // The temporary sync object stores credentials encrypted under the new local ID.
   const recoveryKey=mode.value==='register'?Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join(''):null;
   const setup=StudioSync.create({id:localId,password:pw,getState:()=>x,valid,
    apply:async value=>{if(!valid(value))throw Error('Invalid backup.');x=value},onStatus:()=>{}});
   try{
    await setup.connect(r,t,remote.state?'merge':null,remoteId,recoveryKey);
    const envelope=await AtlasBackup.encrypt(x,pw),p={id:localId,name:n,envelope};
    localStorage.setItem(PROFILE_PREFIX+localId,JSON.stringify(p));
    setup.close();await openProfile(p,pw,x);
    if(trust.check.checked){try{await rememberCurrent()}catch(_){alert('Remembering this device failed. Your profile is saved; unlock it with your password next time.')}}
    token.value=pass.value=recovery.value=repeat.value='';
    if(recoveryKey){
     const d=el('dialog','','grammar-dialog'),key=el('input');key.value=recoveryKey;key.readOnly=true;
     add(d,el('h2','Save your recovery key'),note('Keep this key somewhere safe. It can restore your progress if you forget your password.'),key,
      btn('I have saved the key',()=>d.close(),'primary'));
     d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
    }
   }catch(e){
    setup.close();if(!profiles().some(p=>p.id===localId)){localStorage.removeItem('deutsch-studio-sync-v1:'+localId);localStorage.removeItem('deutsch-studio-sync-meta-v1:'+localId);}
    throw Error(e.message+' Registration was not completed locally. If a backup was created, use Sign in / recover.');
   }
  }catch(e){status.textContent=e.message}
  finally{submit.disabled=false;check.disabled=false}
 },'primary');
 add(pc,accountBrand(),el('h2','Your learning account'),note(paired?'Connection imported. Enter the password for your existing profile.':'Your progress belongs to you. Connect your own private GitHub repository once on each device; the public application does not store user data.'),mode,btn('Pair from another device',pairDevice),help,
 add(el('div','','account-field'),nl,name),add(el('div','','account-field'),pl,pass),repeatWrap,
 add(el('div','','account-field'),rl,repo),add(el('div','','account-field'),tl,token),recoverFields,trust.label,note('Only remember your own locked device. A longer unique password is safer.'),row(submit,check,btn('Back',profileMenu)),status,refreshAppearanceButton());change();
}
function profileForm(){accountForm()}
pb.onclick=()=>{profileMenu();pd.showModal()};
pd.addEventListener('cancel',e=>{if(!sessionProfile)e.preventDefault()});
window.studioCanAutoRefresh=()=>page==='Start'&&!document.querySelector?.('dialog[open]')&&!busy&&!activeQuiz&&!reviewCheckpoint;
window.flushStudioProfile=async()=>{persistRoute();await profileWrites;await workspaceWrites;return !profileError&&!workspaceError};
async function initializeProfiles(){

 syncLabel(syncStatus,false,false);profileLabel();
 const list=profiles();
 try{
  const saved=await StudioDevice.recall(),p=list.find(x=>x.id===saved?.id);
  if(p){await unlockRemembered(p,saved.password);rememberedId=p.id;return}
 }catch(_){/* Fall back to the profile picker when device storage is unavailable. */}
 if(list.length){state=blank();if(list.length===1)unlockForm(list[0]);else profileMenu();pd.showModal();}
 else {accountForm('recover');pd.showModal();}
 render();
}
$('ai-indicator').onclick=()=>go('KI Tutor');
refreshModelCache();loadVocabularyExtension().catch(()=>null).then(initializeProfiles);
})();
