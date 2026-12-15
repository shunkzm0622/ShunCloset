import {env} from 'cloudflare:workers'
import {getClosetAccess} from '../../closet-access'
export const dynamic='force-dynamic'
function reply(body:unknown,status=200){return Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})}
export async function GET(){
 const a=await getClosetAccess()
 if(a.status!==200)return reply({},a.status)
 const row=await env.DB!.prepare('SELECT rev,data FROM closets WHERE owner=?').bind(a.closetId).first<{rev:number,data:string}>()
 return reply(row?{userId:a.user.userId,closetId:a.closetId,rev:row.rev,data:JSON.parse(row.data)}:{userId:a.user.userId,closetId:a.closetId,rev:0})
}
export async function POST(req:Request){
 const a=await getClosetAccess()
 if(a.status!==200)return reply({},a.status)
 if(req.headers.get('X-Shun')!=='sync'||req.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
 const payload=await req.json().catch(()=>null) as {rev:number,data:Record<string,unknown>}|null
 if(!payload||!Number.isSafeInteger(payload.rev)||payload.rev<0)return reply({},400)
 const {rev,data}=payload
 if(!data||!['items','outfits','logs','categories','tags','audit'].every(k=>Array.isArray(data[k]))||!data.counters||typeof data.counters!=='object'||Array.isArray(data.counters))return reply({},400)
 const value=JSON.stringify(data)
 if(new TextEncoder().encode(value).length>1800000)return reply({},413)
 const result=rev===0
  ?await env.DB!.prepare('INSERT OR IGNORE INTO closets (owner,rev,data) VALUES (?,1,?)').bind(a.closetId,value).run()
  :await env.DB!.prepare('UPDATE closets SET data=?,rev=rev+1 WHERE owner=? AND rev=?').bind(value,a.closetId,rev).run()
 return result.meta.changes===1?reply({userId:a.user.userId,closetId:a.closetId,rev:rev+1}):reply({},409)
}
