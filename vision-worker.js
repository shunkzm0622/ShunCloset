// Local image embedding worker. Only model assets are downloaded; image data is processed locally.
let extractorPromise;
async function extractor(){
  if(!extractorPromise) extractorPromise=(async()=>{
    const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
    env.allowLocalModels=false;
    env.useBrowserCache=true;
    if(env.backends?.onnx?.wasm) env.backends.onnx.wasm.numThreads=1;
    return pipeline("image-feature-extraction","Xenova/clip-vit-base-patch32",{device:"wasm",dtype:"q8",progress_callback:p=>{
      if(p.status==="progress")self.postMessage({type:"progress",file:p.file,percent:p.progress});
    }});
  })().catch(e=>{extractorPromise=null;throw e});
  return extractorPromise;
}
self.onmessage=async e=>{
  const {id,src}=e.data;
  try{
    const model=await extractor(), result=await model(src);
    if(result.data.length!==512)throw Error("Unexpected embedding shape");
    const a=Array.from(result.data), norm=Math.hypot(...a);
    if(!norm)throw Error("Invalid embedding");
    self.postMessage({id,vector:a.map(v=>v/norm)});
  }catch(err){self.postMessage({id,error:String(err.message||err)})}
};
