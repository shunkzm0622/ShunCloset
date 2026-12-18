import {pinGateway,pinManage} from './pin-auth.mjs'
import {ask} from './ai.mjs'
import ui from './ui.mjs'
import {auditDiff} from './audit-log.mjs'
import {GET as products} from './products.mjs'
const encoder=new TextEncoder()
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const parse=s=>JSON.parse(new TextDecoder().decode(bytes(s)))
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store'}})
const fail=status=>json({},status)
export async function identity(req,e){
 try{
  const issuer='https://'+e.TEAM+'.cloudflareaccess.com'
  if(!/^[a-z0-9-]+$/.test(e.TEAM||'')||!e.AUD||!e.ANH||!e.BE||e.ANH===e.BE)return
  const token=req.headers.get('Cf-Access-Jwt-Assertion')||req.headers.get('Cookie')?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1]
  if(!token)return
  const parts=token.split('.')
  if(parts.length!==3)return
  const [h,p,s]=parts,header=parse(h),claims=parse(p),now=Date.now()/1000
  if(header.alg!=='RS256'||!header.kid||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(e.AUD)||!Number.isFinite(claims.exp)||claims.exp<=now||claims.nbf>now||claims.type!=='app')return
  const email=claims.email.toLowerCase(),role=email===e.ANH?'Anh':email===e.BE?'Be':null
  if(!role)return
  const res=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error',cf:{cacheEverything:true,cacheTtl:300}})
  const jwk=(await res.json()).keys.find(k=>k.kid===header.kid)
  const key=await crypto.subtle.importKey('jwk',{kty:jwk.kty,n:jwk.n,e:jwk.e},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
  if(await crypto.subtle.verify(key.algorithm.name,key,bytes(s),encoder.encode(h+'.'+p)))return {email,role,userId:role,closetId:'family'}
 }catch{}
}
export async function hash(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',value)),b=>b.toString(16).padStart(2,'0')).join('')
}
function valid(app,d){
 return d&&(app==='home'?['stock','members','cats','logs']:['items','outfits','logs','categories','tags','audit']).every(k=>Array.isArray(d[k]))&&(app==='home'||(d.counters&&typeof d.counters==='object'&&!Array.isArray(d.counters)))
}
async function photos(e,d,save){
 if(e.APP!=='closet')return
 const seen=new Map()
 for(const i of [...d.items,...d.outfits,...d.logs,...(d.plans||[])]){
  for(const field of ['photo','originalPhoto']){
  if(!i[field])continue
  if(seen.has(i[field])){i[field]=seen.get(i[field]);continue}
  const old=i[field]
  if(save){
   if(!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(old))throw Error('image')
   const key='photos/'+await hash(encoder.encode(old))
   await e.MEDIA.put(key,old,{onlyIf:{etagDoesNotMatch:'*'}})
   i[field]=key
  }else{
   if(!/^photos\/[a-f0-9]{64}$/.test(old))throw Error('key')
   const obj=await e.MEDIA.get(old),src=await obj.text()
   if('photos/'+await hash(encoder.encode(src))!==old)throw Error('checksum')
   i[field]=src
  }
  seen.set(old,i[field])
  }
 }
}
async function read(e){
 const row=await e.DB.prepare('SELECT rev,data FROM snapshots WHERE id=1').first()
 if(!row)return {rev:0}
 const data=JSON.parse(row.data)
 await photos(e,data,false)
 return {rev:row.rev,data}
}
export async function backup(e){
 const state=await read(e)
 if(!state.rev)throw Error('empty')
 const audit=[]
 let cursor=state.rev+1
 for(;;){
  const rows=(await e.DB.prepare('SELECT * FROM audit WHERE rev<? ORDER BY rev DESC LIMIT 50').bind(cursor).all()).results
  for(const r of rows)audit.push({...r,events:JSON.parse(r.events)})
  if(rows.length<50)break
  cursor=rows.at(-1).rev
 }
 return {app:e.APP,...state,audit}
}
export async function restore(e,b){
 if(b.app!==e.APP||!Number.isSafeInteger(b.rev)||b.rev<1||!valid(e.APP,b.data)||!Array.isArray(b.audit)||b.audit.some(r=>!Number.isSafeInteger(r.rev)||r.rev<1||r.rev>b.rev||typeof r.actor!=='string'||typeof r.at!=='string'||!Array.isArray(r.events)))return fail(400)
 if((await read(e)).rev)return fail(409)
 const data=structuredClone(b.data)
 await photos(e,data,true)
 const sql=e.DB.prepare('INSERT INTO snapshots VALUES(1,?,?)').bind(b.rev,JSON.stringify(data))
 const rows=b.audit.map(r=>e.DB.prepare('INSERT INTO audit VALUES(?,?,?,?)').bind(r.rev,r.at,r.actor,JSON.stringify(r.events)))
 await e.DB.batch([sql,...rows])
 const check=await backup(e)
 if(JSON.stringify(check)!==JSON.stringify({app:b.app,rev:b.rev,data:b.data,audit:b.audit}))throw Error('verify')
 return json({rev:b.rev,entries:rows.length,verified:true})
}
export async function route(req,e,u){
 const url=new URL(req.url),path=url.pathname,home=e.APP==='home',post=req.method==='POST'
 if(post&&(req.headers.get('Origin')!==url.origin||req.headers.get('X-Shun')!=='sync'))return fail(403)
 if(!post&&req.method!=='GET')return fail(405)
 if(path==='/api/ai')return post&&!home?ask(req,e):fail(405)
 if(path==='/api/account')return json(u)
 if(path==='/api/products'&&home)return products(req)
 if(path==='/api/backup'&&!post)return json(await backup(e))
 if(path==='/api/restore'&&post&&u.role==='Anh')return restore(e,await req.json())
 if(path!=='/api/sync'){
  if(post||path.startsWith('/api/'))return fail(404)
  if(home&&path==='/')return Response.redirect(url.origin+'/home.html',302)
  const asset=ui[path==='/'?'/index.html':path]
  if(!asset)return fail(404)
  const png=asset[1]==='image/png'
  const out=new Response(png?Uint8Array.from(atob(asset[0]),c=>c.charCodeAt(0)):asset[0],{headers:{'Content-Type':png?asset[1]:asset[1]+'; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}})
  out.headers.set('Cache-Control','private, no-store')
  return out
 }
 const info=home?{}:{userId:u.userId,closetId:u.closetId}
 if(!post){
  if(url.searchParams.has('setup'))return new Response(null,{status:204})
  if(url.searchParams.has('audit')){
   const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER)
   if(!Number.isSafeInteger(before)||before<1)return fail(400)
   const rows=(await e.DB.prepare('SELECT * FROM audit WHERE rev<? ORDER BY rev DESC LIMIT 9').bind(before).all()).results
   return json({entries:rows.slice(0,8).map(r=>({...r,events:JSON.parse(r.events)})),next:rows[8]?rows[7].rev:null})
  }
  const state=await read(e)
  if(home&&!state.rev)return fail(428)
  return json({...info,...state})
 }
 const {rev,data}=await req.json()
 if(!Number.isSafeInteger(rev)||rev<0||!valid(e.APP,data))return fail(400)
 if(home&&!rev)return fail(428)
 const db=e.DB,prev=await db.prepare('SELECT * FROM snapshots WHERE id=1').first()
 if((prev?.rev??0)!==rev)return fail(409)
 const events=home?auditDiff(JSON.parse(prev.data),data):[]
 await photos(e,data,true)
 const raw=JSON.stringify(data)
 if(encoder.encode(raw).length>1800000)return fail(413)
 const q=[]
 if(events.length)q.push(db.prepare('INSERT INTO audit SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM snapshots WHERE rev=?)').bind(rev+1,new Date().toISOString(),u.role,JSON.stringify(events),rev))
 q.push(rev?db.prepare('UPDATE snapshots SET rev=rev+1,data=? WHERE rev=?').bind(raw,rev):db.prepare('INSERT OR IGNORE INTO snapshots VALUES(1,1,?)').bind(raw))
 return (await db.batch(q)).at(-1).meta.changes?json({...info,rev:rev+1}):fail(409)
}
export default {
 async fetch(req,e,ctx){
  const url=new URL(req.url)
  if(e.APP==='closet'&&(url.pathname==='/pin'||url.pathname.startsWith('/pin/'))){try{return await pinGateway(req,e,route)}catch{return fail(503)}}
  const error=(status,code,message)=>url.pathname.startsWith('/api/')?json({error:code},status):new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shun Closet</title><body style="margin:12vh auto;padding:24px;max-width:430px;background:#f7f5f0;color:#334833;font:17px system-ui"><h1>Shun Closet</h1><p>${message}</p><p><a href="/">Thử lại</a> · <a href="/cdn-cgi/access/logout">Đăng nhập lại</a></p><small>${code}</small></body></html>`,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
  let user
  if(ctx?.access && url.hostname==='shun-closet.ngoquytai.workers.dev'){
   let verified
   try{verified=await ctx.access.getIdentity()}catch{}
   if(verified?.email){
    const email=verified.email.trim().toLowerCase()
    const role=email===e.ANH?'Anh':email===e.BE?'Be':null
    if(!role)return error(403,'SC-EMAIL','Email này chưa được cấp quyền vào tủ đồ.')
    user={email,role,userId:role,closetId:'family'}
   }
  }
  if(!user)user=await identity(req,e)
  if(!user)return error(403,'SC-ACCESS','Không xác minh được phiên đăng nhập. Hãy đăng nhập lại bằng email đã được cấp quyền.')
  try{if(e.APP==='closet'&&url.pathname.startsWith('/api/pin/'))return await pinManage(req,e,user);return await route(req,e,user)}catch{return error(500,'SC-PAGE','Không tải được trang. Vui lòng thử lại.')}
 },
 async scheduled(event,e){
  if(!await e.DB.prepare('SELECT rev FROM snapshots WHERE id=1').first())return
  const b=await backup(e),v=JSON.stringify(b),digest=await hash(encoder.encode(v))
  const key=e.APP+'/'+new Date(event.scheduledTime).toISOString().slice(0,10)+'-'+b.rev+'-'+digest+'.json'
  await e.BACKUPS.put(key,v,{onlyIf:{etagDoesNotMatch:'*'}})
  if(await hash(await (await e.BACKUPS.get(key)).arrayBuffer())!==digest)throw Error('backup verification')
 }
}

