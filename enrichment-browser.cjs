/* Browser checks for the extended vocabulary and linked grammar studio.
   Uses an isolated encrypted local profile and never connects a private repo. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 for(const width of [393,1280]){
  const context=await browser.newContext({viewport:{width,height:873},isMobile:width<500,hasTouch:width<500});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.STUDIO_TEST_URL||'http://127.0.0.1:8765/');
  await p.waitForFunction(()=>window.StudioVocabularyExtension&&window.AtlasBackup&&window.StudioDevice);
  await p.evaluate(async()=>{
   const state={version:1,level:'A1',cards:{},events:[],saved:{},mistakes:{}};
   const profile={id:'extension-test',name:'Alex',envelope:await AtlasBackup.encrypt(state,'test123')};
   localStorage.setItem('deutsch-studio-profile-v1:'+profile.id,JSON.stringify(profile));
   await StudioDevice.remember(profile.id,'test123');await navigator.serviceWorker.ready;
  });
  await p.reload();
  await p.getByRole('button',{name:'Words',exact:true}).click();
  await p.getByRole('button',{name:'Extended vocabulary',exact:true}).click();
  const modal=p.locator('dialog[open]').last();
  await modal.getByLabel('Topic',{exact:true}).selectOption('Science');
  await modal.getByText('matches ·',{exact:false}).waitFor();
  await modal.getByRole('button',{name:'Practice matching words'}).click();
  await p.getByRole('button',{name:'Flip card'}).click();
  await p.getByRole('button',{name:/Hard/}).click();
  await p.locator('dialog[open]').last().getByRole('button',{name:'Close',exact:true}).click();
  await p.getByRole('button',{name:'More',exact:true}).click();
  await p.getByRole('button',{name:/^Grammar/}).click();
  await p.getByRole('button',{name:'Grammar contrast studio'}).click();
  await p.locator('dialog[open]').last().getByLabel('Contrast lesson level').selectOption('C2');
  await p.locator('dialog[open]').last().getByRole('button',{name:'Show examples'}).first().click();
  await p.locator('dialog[open]').last().getByRole('button',{name:'Check understanding'}).first().click();
  await p.getByRole('button',{name:'Show answer'}).click();
  assert.ok(await p.getByText('Reference answer',{exact:true}).count()||await p.getByText('Not quite',{exact:true}).count());
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  assert.deepEqual(errors,[]);await context.close();console.log('PASS enrichment at '+width+'px');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
