const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(process.argv[2]||'app.js','utf8')
const ui={},$=k=>ui[k]??={style:{}}
let release='1.0.0-rc.10',target
const location={href:'https://example.org/ShunCloset/',replace:u=>target=u}
const fetch=async url=>({ok:true,json:async()=>({interfaceVersion:release}),text:async()=>url.pathname.endsWith('app.js')?'const closetVersion="'+release+'"':'Shun Closet'})
const check=new Function('$','fetch','location',src.slice(src.indexOf('const closetVersion='),src.indexOf('function settings()'))+';return checkAppUpdate')($,fetch,location)
;(async()=>{
await check();assert.match($('#updateNote').textContent,/mới nhất/)
release='1.0.0-rc.1';await check();assert.equal($('#updateApply').style.display,'none')
release='bad';await check();assert.match($('#updateNote').textContent,/Không kiểm tra/)
release='1.0.0';await check();assert.equal($('#updateApply').textContent,'Tải giao diện mới')
await $('#updateApply').onclick();assert.match(target,/ShunCloset\/\?shun-update=/)
console.log('PASS version checks + reload')
})()

