let generator=null;
const MODELS={
 small:{id:'onnx-community/Qwen2.5-0.5B-Instruct',revision:'22942cb7d7ba4cc81bb4673549ca4d4614469b5e',dtype:'q8'},
 balanced:{id:'onnx-community/Qwen2.5-1.5B-Instruct',revision:'9f9c976052bfb08a20793f0c3013563dc095c966',dtype:'q8'}
};
self.onmessage=async({data})=>{
 try{
  if(data.kind==='init'){
   const model=MODELS[data.model];if(!model)throw Error('Unknown local model.');
   const {pipeline,env}=await import(data.runtime);
   env.useBrowserCache=false;env.useCustomCache=true;
   const cache=await caches.open(data.cacheName),hits=new Set();
   // Transformers.js reports "download" for cached bytes too. Record actual
   // CacheStorage hits, so a warm restart never looks like a fresh download.
   env.customCache={
    async match(key){const response=await cache.match(key);if(response)hits.add(typeof key==='string'?key:key.url);return response},
    async put(key,value){try{await cache.put(key,value)}catch(e){self.postMessage({kind:'cache-warning',text:'Browser could not retain a model file. Free storage or allow persistent storage.'});throw e}}
   };
   env.allowLocalModels=false;
   if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
    env.backends.onnx.wasm.wasmPaths={mjs:data.mjs,wasm:data.wasm};}
   generator=await pipeline('text-generation',model.id,{
    dtype:model.dtype,device:'wasm',revision:model.revision,
    progress_callback:p=>self.postMessage({kind:'progress',file:p.file||p.name||'',progress:p.progress,status:p.status,cached:[...hits].some(url=>url.endsWith('/'+p.file))})
   });
   self.postMessage({kind:'ready',model:data.model});
  }else if(data.kind==='ask'){
   if(!generator)throw Error('Model is not loaded.');
   const result=await generator(data.messages,{max_new_tokens:data.mode==='Korrigieren'?360:260,do_sample:false,return_full_text:false,repetition_penalty:1.08});
   let out=result?.[0]?.generated_text;
   if(Array.isArray(out))out=[...out].reverse().find(m=>m.role==='assistant')?.content;
   out=typeof out==='string'?out.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/<\|im_end\|>[\s\S]*$/,'').replace(/^<\|im_start\|>assistant\s*/i,'').trim():'';
   if(!out)throw Error('The model returned an empty answer. Try a shorter request.');
   self.postMessage({kind:'answer',jobId:data.jobId,text:out});
  }
 }catch(e){self.postMessage({kind:'error',text:String(e?.message||e)});}
};
