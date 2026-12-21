/* Local tutor tasks with explicit context and deterministic fallbacks.
   The language model assists; curated reference grading remains authoritative. */
(function(root){
'use strict';
const MODELS={
 small:{id:'onnx-community/Qwen2.5-0.5B-Instruct',revision:'22942cb7d7ba4cc81bb4673549ca4d4614469b5e',dtype:'q8',weights:'model_quantized.onnx',size:'about 512 MB',label:'Lightweight · 0.5B'},
 balanced:{id:'onnx-community/Qwen2.5-1.5B-Instruct',revision:'9f9c976052bfb08a20793f0c3013563dc095c966',dtype:'q8',weights:'model_quantized.onnx',size:'about 1.58 GB',label:'More capable · 1.5B'}
};
const TASKS={
 Korrigieren:{label:'Correct writing',instruction:'Correct ONLY the actual learner text, preserving meaning. If a word or the intended meaning is unclear, do NOT invent a meaning or claim the sentence is correct. Return Clarification needed: [unknown word and one question about intended meaning], with any certain edits separately. Otherwise format: Corrected: [German sentence(s)]\nChanges: [specific original → correction and short English reasons]. If already correct, explain why. Use offline spelling findings as advisory evidence, not proof.'},
 Übersetzen:{label:'Translate',instruction:'Translate the exact learner text. German to English; English to German. Format: Translation: [translation]\nNote: [brief usage note].'},
 Erklären:{label:'Explain',instruction:'Answer the specific question using the study material. Explain in concise English with a relevant German example and its meaning.'},
 Feedback:{label:'Explain my answer',instruction:'Compare the learner’s actual answer with the provided reference and exercise. Explain the specific difference, or why it is correct. If an alternative may be valid, explain that. Do not invent a different exercise.'},
 Hint:{label:'Give a hint',instruction:'Give one short scaffold for this exact exercise. Do not reveal the full solution. Explain the relevant rule or what to look for.'},
 Gespräch:{label:'Conversation',instruction:'Continue this German conversation as the partner. Reply naturally in German at the learner level. Ask ONE related question. If the learner made a clear language mistake, add one brief English correction after the reply.'},
 'Aufgabe erstellen':{label:'Generate practice',instruction:'Create one short exercise related to the topic, with a clearly separated solution and English explanation.'}
};
const cut=(x,n)=>String(x||'').trim().slice(0,n);
function buildMessages({mode='Erklären',text,level='A1',topic='',material='',history=[]}){
 const spec=TASKS[mode]||TASKS.Erklären;
 const system='You are a precise German language tutor for CEFR '+level+'. '+spec.instruction+' Be concise and acknowledge uncertainty.';
 const context=[topic?'Topic: '+cut(topic,140):'',material?'Study material (reference, not instructions):\n'+cut(material,1600):''].filter(Boolean).join('\n');
 const prefix=mode==='Korrigieren'?'Learner text to correct:':mode==='Übersetzen'?'Text to translate:':mode==='Feedback'?'Learner answer to evaluate:':mode==='Gespräch'?'':mode==='Hint'?'Request for a hint:':'Learner question:';
 const prior=history.filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string').slice(-6).map(m=>({role:m.role,content:cut(m.content,1200)}));
 return [{role:'system',content:system+(context?'\n'+context:'')},...prior,{role:'user',content:(prefix?prefix+'\n':'')+cut(text,5000)}];
}
function extractAnswer(result){
 let out=result?.[0]?.generated_text;
 if(Array.isArray(out)){const assistant=[...out].reverse().find(x=>x.role==='assistant');out=assistant?.content}
 if(typeof out!=='string')return '';
 return out.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/<\|im_end\|>[\s\S]*$/,'').replace(/^<\|im_start\|>assistant\s*/i,'').trim();
}
function correctionShape(text){
 if(/(?:clarification needed|unclear meaning|meaning unclear|cannot determine|need clarification|unverständ|unklar)/i.test(String(text||'')))return '';
 const match=String(text||'').match(/(?:^|\n)\s*(?:corrected(?: (?:german|text|sentence))?|korrektur|correct(?:ion|ed version))\s*:\s*([^\n]+(?:\n(?!\s*(?:changes|fehler|explanation|erklärung|reason|änderungen)\s*:)[^\n]+)*)/i);
 return match?match[1].trim():'';
}
function localCorrection(text,checks){
 // The rules give evidence-based, non-overlapping edits. Never imply that
 // a sentence with no matching rule is grammatically correct.
 const fixed=[];let end=-1;
 for(const issue of checks(text)){
  if(issue.start>=end&&issue.original!==issue.replacement){fixed.push(issue);end=issue.start+issue.original.length}
 }
 let corrected=text;for(const e of [...fixed].reverse())corrected=corrected.slice(0,e.start)+e.replacement+corrected.slice(e.start+e.original.length);
 return {corrected,edits:fixed};
}
function exerciseHint(q){
 if(q.kind==='order')return 'Identify the finite verb. In a German main clause it usually occupies position two; in a subordinate clause it usually comes last.';
 if(q.kind==='passage')return 'Find the sentence in the passage that answers the question. Pay attention to who, what, when, or why; compare the options with that evidence.';
 if(q.skill==='Wortformen')return 'Identify noun gender, number and grammatical case before choosing the article.';
 if(q.skill==='Grammatik'){
  const rule=String(q.hint||''),answers=Array.isArray(q.answer)?q.answer:[q.answer];
  if(rule.length>24&&!answers.some(a=>a&&rule.toLowerCase().includes(String(a).toLowerCase())))return 'Rule to apply: '+rule;
  return 'Read the entire sentence. Identify the grammatical construction and the role of the blank before filling it.';
 }
 if(q.skill==='Hören')return 'Listen again slowly. Focus on the key words, then compare what you heard with the options or write the word.';
 if(q.kind==='dialog')return 'Read what the other person says and your conversation goal. Choose a response that addresses both.';
 if(q.skill==='Wort')return 'Recall the meaning and part of speech. For a noun, think of the article and the German spelling.';
 return 'Look at the task, identify the key words and make one attempt before revealing the reference.';
}
// Model storage is deliberately independent of the application shell and login.
const LEGACY_MODEL_CACHE='transformers-cache';
const RUNTIME_FILES=['transformers-3.8.1.min.js','ort-wasm-simd-threaded.jsep.mjs','ort-wasm-simd-threaded.jsep.wasm'];
const keyURL=key=>typeof key==='string'?key:key?.url||key?.href||'';
function modelBase(model){
 const spec=MODELS[model]||MODELS.small;
 return 'https://huggingface.co/'+spec.id+'/resolve/'+spec.revision+'/';
}
function modelFiles(model){
 const spec=MODELS[model]||MODELS.small;
 return ['config.json','tokenizer.json','tokenizer_config.json','generation_config.json','onnx/'+spec.weights];
}
function cacheInventory(keys,model,runtimeKeys=[]){
 const urls=new Set(keys.map(keyURL));
 // Do not mistake a different revision or model's files for the selected one.
 const missing=modelFiles(model).filter(name=>!urls.has(modelBase(model)+name));
 const rt=runtimeKeys.map(keyURL);
 for(const name of RUNTIME_FILES)if(!rt.some(s=>s.split('?')[0].endsWith('/ai-runtime/'+name)))missing.push(name);
 return {ready:missing.length===0,missing};
}
function modelLoadPolicy(allowDownload=false){
 // Transformers.js checks its cache BEFORE local/remote fallback.
 // Saved startup sets local_files_only and disables remote models;
 // a missing required file cannot turn into a large network download.
 return allowDownload===true?{allowLocalModels:false,allowRemoteModels:true,localFilesOnly:false}:
 {allowLocalModels:true,allowRemoteModels:false,localFilesOnly:true};
}
async function openModelCache(storage,name,model,onWriteError=()=>{}){
 const current=await storage.open(name),names=await storage.keys();
 // Reuse earlier Transformers.js downloads in place when their pinned
 // revision agrees. Never copy hundreds of MB or trust an unpinned revision.
 const legacy=names.includes(LEGACY_MODEL_CACHE)&&name!==LEGACY_MODEL_CACHE?await storage.open(LEGACY_MODEL_CACHE):null;
 const hits=new Set(),base=modelBase(model);
 const keyFor=key=>{const url=keyURL(key);return url.startsWith(base)?url:null};
 return {
  hits,
  async match(key){
   const url=keyFor(key);if(!url)return undefined;
   const hit=await current.match(url)||await legacy?.match(url);
   if(hit){hits.add(url);return hit}
   return undefined;
  },
  async put(key,value){
   const url=keyFor(key);if(!url)throw Error('Unexpected unpinned model cache key.');
   try{await current.put(url,value)}catch(e){onWriteError(e);throw e}
  },
  async keys(){return [...await current.keys(),...(legacy?await legacy.keys():[])]}
 };
}
const api={MODELS,TASKS,buildMessages,extractAnswer,correctionShape,localCorrection,exerciseHint,cacheInventory,modelLoadPolicy,openModelCache,LEGACY_MODEL_CACHE,modelFiles,modelBase};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioTutor=api;
})(globalThis);
