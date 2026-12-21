let generator=null;
self.onmessage=async({data})=>{
 try{
  if(data.kind==='init'){
   await import(data.policy);
   const policy=globalThis.StudioTutor,model=policy.MODELS[data.model];
   if(!model)throw Error('Unknown local model.');
   const {pipeline,env}=await import(data.runtime),settings=policy.modelLoadPolicy(data.allowDownload===true);
   const cache=await policy.openModelCache(caches,data.cacheName,data.model,()=>self.postMessage({kind:'cache-warning',text:'Browser could not retain a model file. Free storage or allow persistent storage.'}));
   env.useBrowserCache=false;env.useCustomCache=true;env.customCache=cache;
   env.allowLocalModels=settings.allowLocalModels;env.allowRemoteModels=settings.allowRemoteModels;
   if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
    env.backends.onnx.wasm.wasmPaths={mjs:data.mjs,wasm:data.wasm};}
   generator=await pipeline('text-generation',model.id,{
    dtype:model.dtype||'q8',device:'wasm',revision:model.revision,local_files_only:settings.localFilesOnly,
    progress_callback:p=>self.postMessage({kind:'progress',file:p.file||p.name||'',progress:p.progress,status:p.status,cached:[...cache.hits].some(url=>url.endsWith('/'+p.file))})
   });
   const files=await cache.keys();
   const missing=policy.modelFiles(data.model).filter(name=>!files.some(key=>key.url===policy.modelBase(data.model)+name));
   self.postMessage({kind:'ready',model:data.model,missing});
  }else if(data.kind==='ask'){
   if(!generator)throw Error('Model is not loaded.');
   const result=await generator(data.messages,{max_new_tokens:data.mode==='Korrigieren'?360:260,do_sample:false,return_full_text:false,repetition_penalty:1.08});
   let out=result?.[0]?.generated_text;
   if(Array.isArray(out))out=[...out].reverse().find(m=>m.role==='assistant')?.content;
   out=typeof out==='string'?out.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/<\|im_end\|>[\s\S]*$/,'').replace(/^<\|im_start\|>assistant\s*/i,'').trim():'';
   if(!out)throw Error('The model returned an empty answer. Try a shorter request.');
   self.postMessage({kind:'answer',jobId:data.jobId,text:out});
  }
 }catch(e){const text=String(e?.message||e);self.postMessage({kind:'error',cacheMiss:data.kind==='init'&&!data.allowDownload&&/local_files_only|allowRemoteModels|file was not found locally/i.test(text),text});}
};
