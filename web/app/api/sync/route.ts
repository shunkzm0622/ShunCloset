import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
export const dynamic='force-dynamic'
function reply(body:unknown,status=200){return Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})}
export async function GET(){
 const user=await getChatGPTUser()
 if(!user)return reply({},401)
 const row=await env.DB!.prepare('SELECT rev,data FROM closets WHERE owner=?').bind(user.userId).first<{rev:number,data:string}>()
 return reply(row?{userId:user.userId,rev:row.rev,data:JSON.parse(row.data)}:{userId:user.userId,rev:0})
}
export async function POST(req:Request){
 const user=await getChatGPTUser()
 if(!user)return reply({},401)
 if(req.headers.get('X-Shun')!=='sync'||req.headers.get('sec-fetch-site')==='cross-site')return reply({},403)
 const payload=await req.json().catch(()=>null) as {rev:number,data:Record<string,unknown>}|null
 if(!payload||!Number.isSafeInteger(payload.rev)||payload.rev<0)return reply({},400)
 const {rev,data}=payload
 if(!data||!['items','outfits','logs','categories','tags','audit'].every(k=>Array.isArray(data[k]))||!data.counters||typeof data.counters!=='object'||Array.isArray(data.counters))return reply({},400)
 const value=JSON.stringify(data)
 if(new TextEncoder().encode(value).length>1800000)return reply({},413)
 const result=rev===0
  ?await env.DB!.prepare('INSERT OR IGNORE INTO closets (owner,rev,data) VALUES (?,1,?)').bind(user.userId,value).run()
  :await env.DB!.prepare('UPDATE closets SET data=?,rev=rev+1 WHERE owner=? AND rev=?').bind(value,user.userId,rev).run()
 return result.meta.changes===1?reply({userId:user.userId,rev:rev+1}):reply({},409)
}
