import {env} from 'cloudflare:workers'
import {getChatGPTUser} from './chatgpt-auth'
export async function getClosetAccess(){
 const user=await getChatGPTUser()
 if(!user)return {status:401 as const}
 const member=await env.DB!.prepare('SELECT closet_id,role FROM closet_members WHERE email=? COLLATE NOCASE').bind(user.email.trim().toLowerCase()).first<{closet_id:string,role:'Anh'|'Be'}>()
 if(!member)return {status:403 as const}
 return {status:200 as const,user,closetId:member.closet_id,role:member.role}
}
