// Parse the bundled Hunspell dictionary away from the mobile UI thread.
let ready=null;
self.onmessage=async({data})=>{
 try{
  ready||=(async()=>{
   importScripts(data.assets.logic,data.assets.library);
   const get=async url=>{const res=await fetch(url);if(!res.ok)throw Error('Local spelling asset missing');return res.text()};
   const [aff,dic]=await Promise.all([get(data.assets.aff),get(data.assets.dic)]);
   return StudioSpell(aff,dic);
  })();
  const spell=await ready;
  self.postMessage({id:data.id,result:StudioSpelling.reviewWords(data.text,spell)});
 }catch(_){ready=null;self.postMessage({id:data.id,result:{unknown:[],total:0,available:false}})}
};
