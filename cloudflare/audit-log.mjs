const labels={
 name:'Tên',q:'Số lượng',unit:'Đơn vị',min:'Ngưỡng sắp hết',cat:'Danh mục',category:'Danh mục',
 exp:'Hạn sử dụng',barcode:'Mã vạch',photo:'Ảnh',credit:'Nguồn ảnh',illustration:'Hình minh họa',
 outSince:'Ngày hết hàng',kind:'Loại giao dịch',value:'Số tiền',cost:'Thành tiền',date:'Ngày',
 walletPair:'Dùng ví chung Tài _ Hoài',walletPartner:'Người gộp vào ví chung',billSplitWith:'Người cùng chia',personal:'Phần chi cá nhân',due:'Tổng phải thu',wallet:'Ví',opening:'Số dư đầu kỳ',color:'Màu',payer:'Người thanh toán',txnSplitWith:'Người cùng chia',
 splitWith:'Người cùng chia',debts:'Công nợ',left:'Còn phải trả',amount:'Phần phải trả',
 allocations:'Khoản hoàn tiền',items:'Mặt hàng trong hóa đơn',discount:'Giảm giá',meal:'Hóa đơn ăn uống',
 share:'Chia bill',stock:'Tính vào kho',total:'Tổng hạn mức',cats:'Hạn mức theo danh mục',
 done:'Đã mua',completedAt:'Ngày mua',createdAt:'Ngày tạo',updatedAt:'Ngày cập nhật',
 note:'Ghi chú',paidAt:'Ngày hoàn tiền',type:'Loại',
}
const technical=new Set(['id','recordId','billId','key','hint','splitOpen'])
const defaults={wallets:[{name:'Ví chính',opening:0,color:0},{name:'Tiền mặt',opening:0,color:1}]}
const sections={
 stock:'Kho đồ',logs:'Giao dịch',wishlist:'Wishlist',wallets:'Ví',
 cats:'Danh mục',members:'Thành viên',disabledCats:'Danh mục',disabledMembers:'Thành viên',
 budgets:'Ngân sách',productImages:'Gợi ý ảnh',
}
const own=(value,key)=>value!=null&&Object.hasOwn(value,key)
function canon(value){
 if(value===undefined)return ''
 if(!value||typeof value!=='object')return JSON.stringify(value)
 if(Array.isArray(value))return '['+value.map(canon).join(',')+']'
 return '{'+Object.keys(value).filter(k=>!technical.has(k)).sort().map(k=>JSON.stringify(k)+':'+canon(value[k])).join(',')+'}'
}
function show(value,field='',depth=0){
 if(value==null||value==='')return '—'
 if(field==='photo')return 'Có ảnh'
 if(typeof value==='boolean')return value?'Có':'Không'
 if(typeof value==='number')return value.toLocaleString('vi-VN')+(['value','cost','opening','left','amount','discount','total','personal','due'].includes(field)?' ₫':'')
 if(typeof value==='string')return value.startsWith('data:')?'Có tệp':value.slice(0,280)
 if(depth>3)return 'Có dữ liệu'
 if(Array.isArray(value))return value.map(v=>show(v,'',depth+1)).join('\n')||'—'
 return Object.entries(value).filter(([k])=>!technical.has(k)).map(([k,v])=>(labels[k]||k)+': '+show(v,k,depth+1)).join('; ')||'—'
}
function identity(key,value){
 if(value==null||typeof value!=='object')return String(value)
 const name=String(value.name??'')
 if(key==='logs')return [value.kind,name,value.date].join('|')
 if(key==='stock')return String(value.barcode||name)
 return String(value.key||name)
}
function detail(old,next){
 const object=value=>value!=null&&typeof value==='object'&&!Array.isArray(value)
 if(!object(old)&&!object(next))return []
 return [...new Set([...Object.keys(old||{}),...Object.keys(next||{})])].filter(k=>!technical.has(k)&&canon(old?.[k])!==canon(next?.[k])).map(k=>{
  const before=show(old?.[k],k),after=show(next?.[k],k)
  return {field:labels[k]||k,before,after:before===after&&k==='photo'?'Đã thay ảnh':after}
 })
}
function event(key,old,next){
 let kind=old===undefined?'add':next===undefined?'delete':'edit'
 if(key.startsWith('disabled'))kind=old===undefined?'disable':'enable'
 const value=next??old
 if(key==='logs'&&value?.items?.length)key='bills'
 return {group:key==='bills'?'Hóa đơn':sections[key]||key,kind,name:String(value?.name??value?.key??(typeof value==='string'?value:'')??'').slice(0,180)||'Không có tên',fields:detail(old,next)}
}
function changes(key,from,to){
 const events=[],used=new Set(),pending=[]
 const index=fn=>{
  const values=new Map()
  to.forEach((v,i)=>{const k=fn(v),q=values.get(k)||[];q.push(i);values.set(k,q)})
  return values
 }
 const id=v=>v?.recordId||v?.id
 const exact=index(v=>String(id(v)||'')+'|'+canon(v)),ids=index(id),legacy=index(v=>identity(key,v))
 function take(map,k,accept=()=>true){const i=map.get(k)?.find(i=>!used.has(i)&&accept(to[i]));if(i!==undefined)used.add(i);return i}
 from.forEach(v=>{if(take(exact,String(id(v)||'')+'|'+canon(v))===undefined)pending.push(v)})
 pending.forEach(v=>{
  const i=(id(v)?take(ids,id(v)):undefined)??take(legacy,identity(key,v),n=>!id(v)||!id(n))
  if(i===undefined)events.push(event(key,v,undefined))
  else if(canon(v)!==canon(to[i]))events.push(event(key,v,to[i]))
 })
 to.forEach((v,i)=>{if(!used.has(i))events.push(event(key,undefined,v))})
 return events
}
export function auditDiff(before,after){
 if(!before||!after)return []
 const result=[]
 for(const key of new Set([...Object.keys(sections),...Object.keys(before),...Object.keys(after)])){
  const old=own(before,key)?before[key]:defaults[key],next=own(after,key)?after[key]:defaults[key]
  if(canon(old)===canon(next))continue
  if(Array.isArray(old)||Array.isArray(next)){
   result.push(...changes(key,Array.isArray(old)?old:[],Array.isArray(next)?next:[]))
  }else if(key==='budgets'){
   for(const month of new Set([...Object.keys(old||{}),...Object.keys(next||{})])){
    if(canon(old?.[month])!==canon(next?.[month]))result.push({...event(key,old?.[month],next?.[month]),name:month})
   }
  }else{
   result.push({group:sections[key]||'Dữ liệu',kind:'edit',name:sections[key]||key,fields:[{field:sections[key]||key,before:show(old),after:show(next)}]})
  }
 }
 return result
}
