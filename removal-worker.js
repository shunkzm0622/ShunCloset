// Personal-use background segmentation with RMBG-1.4, running entirely on-device.
// Model card/license: https://huggingface.co/briaai/RMBG-1.4
self.onmessage=async ({data:{src}})=>{
 try{
  const {AutoModel,AutoProcessor,RawImage,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=1;
  const modelId="briaai/RMBG-1.4";
  const progress_callback=p=>{if(p.status==="progress")self.postMessage({type:"progress",percent:p.progress,file:p.file})};
  const model=await AutoModel.from_pretrained(modelId,{device:"wasm",dtype:"q8",config:{model_type:"custom"},progress_callback});
  const processor=await AutoProcessor.from_pretrained(modelId,{config:{
   do_normalize:true,do_resize:true,do_rescale:true,rescale_factor:1/255,image_mean:[.5,.5,.5],image_std:[1,1,1],size:{width:1024,height:1024},feature_extractor_type:"ImageFeatureExtractor",resample:2,do_pad:false
  }});
  self.postMessage({type:"processing"});
  const image=await RawImage.read(src),{pixel_values}=await processor(image);
  const {output}=await model({input:pixel_values});
  const mask=await RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(image.width,image.height);
  if(mask.channels!==1||mask.data.length!==image.width*image.height)throw Error("Unexpected mask");
  const alpha=new Uint8Array(mask.data);
  self.postMessage({type:"result",width:image.width,height:image.height,alpha},[alpha.buffer]);
 }catch(e){self.postMessage({type:"error",message:String(e?.message||e)})}
};
