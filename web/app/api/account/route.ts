import {getClosetAccess} from '../../closet-access'
export const dynamic='force-dynamic'
export async function GET(){
 const a=await getClosetAccess()
 return Response.json(a.status===200?{userId:a.user.userId,email:a.user.email,closetId:a.closetId,role:a.role}:{},{status:a.status,headers:{'Cache-Control':'private, no-store'}})
}
