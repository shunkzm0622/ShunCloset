export async function GET(req){
 const params=new URL(req.url).searchParams
 const image=params.get('image')
 if(image!==null)return productImage(image)
 const term=params.get('q')?.trim().slice(0,100)
 if(!term||term.length<2)return Response.json({}, {status:400})
 const barcode=/^\d{8,14}$/.test(term)
 const fields='product_name,product_name_vi,image_front_small_url,image_small_url,code,quantity'
 const base='https://world.openfoodfacts.org'
 const path=barcode?'/api/v2/product/'+term+'?product_type=all&fields='+fields:'/cgi/search.pl?search_simple=1&action=process&json=1&page_size=10&fields='+fields+'&search_terms='+encodeURIComponent(term)
 try{
 const res=await fetch(base+path,{headers:{'User-Agent':'ShunHome/0.4 (personal inventory)'},signal:AbortSignal.timeout(9500)})
 if(res.status===404)return Response.json([])
 if(!res.ok)throw Error()
 const body=await res.json()
 const list=body.product?[body.product]:body.products||[]
 return Response.json(list.map(p=>({
  title:[p.product_name_vi||p.product_name,p.quantity].filter(Boolean).join(' ').slice(0,130),
  code:String(p.code||''),url:p.image_front_small_url||p.image_small_url||''
 })).filter(p=>/^https:\/\/images\.openfoodfacts\.org\/images\/products\/[\w./-]+$/.test(p.url)&&/^\d{8,14}$/.test(p.code)).slice(0,6))
 }catch{return Response.json({}, {status:502})}
}

async function productImage(url){
 // Only the fixed catalog image host and path are accepted. Never follow redirects.
 if(url.length>300||!/^https:\/\/images\.openfoodfacts\.org\/images\/products\/[\w./-]+$/.test(url))return new Response(null,{status:400})
 const parsed=new URL(url)
 if(parsed.origin!=='https://images.openfoodfacts.org'||!parsed.pathname.startsWith('/images/products/'))return new Response(null,{status:400})
 try {
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(7500)})
  const mime=response.headers.get('content-type')?.split(';')[0]||''
  const max=350000
  if(!response.ok||!/^image\/(jpeg|png|webp)$/.test(mime)||!response.body
   ||Number(response.headers.get('content-length'))>max)return new Response(null,{status:502})
  const reader=response.body.getReader(),chunks=[]
  let size=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.length
   if(size>max){await reader.cancel();return new Response(null,{status:413})}
   chunks.push(value)
  }
  const data=new Uint8Array(size);let i=0
  for(const chunk of chunks){data.set(chunk,i);i+=chunk.length}
  return new Response(data,{headers:{'Content-Type':mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
 }catch{return new Response(null,{status:502})}
}
