let generator=null;
const REVISION='22942cb7d7ba4cc81bb4673549ca4d4614469b5e';
const MODELS={small:'onnx-community/Qwen2.5-0.5B-Instruct'};
self.onmessage=async({data})=>{
 try{
  if(data.kind==='init'){
   const {pipeline,env}=await import(data.runtime);
   env.useBrowserCache=false;env.useCustomCache=true;
   env.customCache=await caches.open(data.cacheName);
   env.allowLocalModels=false;
   if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
    env.backends.onnx.wasm.wasmPaths={mjs:data.mjs,wasm:data.wasm};}
   generator=await pipeline('text-generation',MODELS[data.model],{
    dtype:'q8',device:'wasm',revision:REVISION,
    progress_callback:p=>self.postMessage({kind:'progress',file:p.file||p.name||'',progress:p.progress,status:p.status})
   });
   self.postMessage({kind:'ready'});
  }else if(data.kind==='ask'){
   if(!generator)throw Error('Modell ist nicht geladen.');
   const result=await generator(data.messages,{max_new_tokens:320,do_sample:false,return_full_text:false});
   let out=result?.[0]?.generated_text;
   if(Array.isArray(out))out=out[out.length-1]?.content;
   out=String(out||'').replace(/<think>[\s\S]*?<\/think>/gi,'').trim();
   if(!out)throw Error('The model returned an empty answer. Try a shorter request.');
   self.postMessage({kind:'answer',jobId:data.jobId,text:out});
  }
 }catch(e){self.postMessage({kind:'error',text:String(e?.message||e)});}
};
