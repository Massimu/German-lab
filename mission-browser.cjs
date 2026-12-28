/* Browser integration test. Uses an isolated profile and no remote sync or AI. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 for(const width of [393,1280]){
  const context=await browser.newContext({viewport:{width,height:873},isMobile:width<500,hasTouch:width<500});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.STUDIO_TEST_URL||'http://127.0.0.1:8765/');
  await p.waitForFunction(()=>window.StudioMissions&&window.AtlasBackup&&window.StudioDevice);
  await p.evaluate(async()=>{
   const state={version:1,level:'A1',cards:{},events:[],saved:{},mistakes:{}};
   const profile={id:'mission-test',name:'Alex',envelope:await AtlasBackup.encrypt(state,'test123')};
   localStorage.setItem('deutsch-studio-profile-v1:'+profile.id,JSON.stringify(profile));
   await StudioDevice.remember(profile.id,'test123');
   await navigator.serviceWorker.ready;
  });
  await p.reload();await p.getByRole('button',{name:'Explore mission'}).click();
  await p.getByRole('button',{name:'Die Brötchen',exact:true}).click();
  await p.getByRole('button',{name:'Check answer',exact:true}).click();
  await p.getByText('Correct',{exact:true}).waitFor();
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.getByText('Listen for meaning',{exact:true}).waitFor();
  await p.reload();await p.getByText('Listen for meaning',{exact:true}).waitFor();
  await p.getByRole('button',{name:'Writing',exact:true}).click();
  await p.getByRole('textbox',{name:'Mission writing'}).fill('Ich hätte gern ein Brot und zwei Brötchen.');
  await p.getByRole('button',{name:'Name two items',exact:true}).click();
  await p.getByRole('button',{name:'Use a polite request',exact:true}).click();
  await p.getByRole('button',{name:'Record writing self-check'}).click();
  await p.getByRole('heading',{name:'Mission studio',exact:true}).waitFor();
  await p.getByRole('button',{name:'Continue mission',exact:true}).click();
  await p.getByText('Listen for meaning',{exact:true}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  assert.deepEqual(errors,[]);
  await context.close();console.log('PASS mission flow and reload at '+width+'px');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
