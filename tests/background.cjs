const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'app.js'),'utf8');
const {uniformBackdrop,maskBounds}=new Function(src.slice(src.indexOf('function uniformBackdrop('),src.indexOf('async function sourceCanvas('))+';return {uniformBackdrop,maskBounds}')();
const w=32,h=32,data=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let k=(y*w+x)*4,c=x>=9&&x<=22&&y>=6&&y<=25?25:245;data.set([c,c,c,255],k)}
const mask=uniformBackdrop(data,w,h);
assert.equal(mask[0],0);assert.equal(mask[16*w+16],255);
assert.deepEqual(maskBounds(mask,w,h),[6,3,25,28]);
assert.throws(()=>maskBounds(new Uint8Array(w*h).fill(255),w,h),/Chưa tách/);
assert.throws(()=>maskBounds(new Uint8Array(w*h),w,h),/Chưa tách/);
assert.match(src,/v\.originalPhoto=draftOriginalPhoto/);
assert.match(src,/photo:captureCropPhoto,originalPhoto:captureOriginalPhoto/);
assert.match(src,/data:image\\\/\(png\|webp\)/);
const worker=fs.readFileSync(path.join(root,'worker.mjs'),'utf8');
const photos=new Function('hash','encoder',worker.slice(worker.indexOf('async function photos('),worker.indexOf('async function read('))+';return photos')(async value=>require('node:crypto').createHash('sha256').update(value).digest('hex'),new TextEncoder());
(async()=>{
 const map=new Map(),media={put:async(k,v)=>map.set(k,v),get:async k=>({text:async()=>map.get(k)})};
 const e={APP:'closet',MEDIA:media};
 const original='data:image/jpeg;base64,YWJj',cutout='data:image/webp;base64,ZGVm',snapshot={items:[{photo:cutout,originalPhoto:original},{photo:original}],outfits:[],logs:[],plans:[]};
 const before=structuredClone(snapshot);
 await photos(e,snapshot,true);assert.equal(map.size,2);assert.match(snapshot.items[0].originalPhoto,/^photos\//);
 await photos(e,snapshot,false);assert.deepEqual(snapshot,before);
 console.log('PASS transparent mask bounds, uniform backdrop, rejection of invalid masks, original/cutout storage and R2 round-trip');
})().catch(e=>{console.error(e);process.exitCode=1});
