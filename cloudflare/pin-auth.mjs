// Optional PIN access: email Access is still required to enroll/reset/disable.
// No public API other than login; all closet data routes require a server session.
const roles = ['Anh','Be'];
const TTL = 12*60*60, MAX_ATTEMPTS=8, encoder = new TextEncoder();
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const fail=(status=401)=>json({error:'PIN_AUTH',message:'Không đăng nhập được. Kiểm tra mã hoặc dùng email để đặt lại.'},status);
const hex=arr=>Array.from(arr,b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))));
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
const configured=e=>typeof e.PIN_PEPPER==='string'&&/^[a-f0-9]{64}$/.test(e.PIN_PEPPER)&&e.APP==='closet'&&!!e.DB;
const safePIN=pin=>typeof pin==='string'&&/^\d{6}$/.test(pin)&&!/^([0-9])\1{5}$/.test(pin)&&!/^([0-9]{2})\1{2}$/.test(pin)&&!/^([0-9]{3})\1$/.test(pin)&&!['012345','123456','234567','345678','456789','567890','654321','543210','987654','876543','765432','123123','112233','000000','111111','121212','159753','147258','258369','696969','131313','520131','123321','111222','000111','222333','135790','246802','102030'].includes(pin);
// Use a secret pepper stored independently of D1 and a fresh per-role salt.
// An offline D1 dump alone cannot test the six-digit PIN.
async function verifier(e,role,salt,pin){
 const key=await crypto.subtle.importKey('raw',encoder.encode(e.PIN_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode('shun-closet/pin/v1:'+role+':'+salt+':'+pin))));
}
function authorizedPost(req){return req.method==='POST'&&req.headers.get('Origin')===new URL(req.url).origin&&req.headers.get('X-Shun')==='sync'&&(req.headers.get('Content-Type')||'').split(';')[0]==='application/json'}
async function body(req){
 const n=Number(req.headers.get('Content-Length')||0);if(n>256)throw Error('length');
 const s=await req.text();if(s.length>256)throw Error('length');return JSON.parse(s)
}
function cookie(token,maxAge){return '__Secure-shun_closet_pin='+token+'; Path=/pin/; HttpOnly; Secure; SameSite=Strict; Max-Age='+maxAge}
function cookieToken(req){return (req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Secure-shun_closet_pin=([a-f0-9]{64})(?:;|$)/)?.[1]}
export async function pinIdentity(req,e){
 if(!configured(e))return null;const token=cookieToken(req);if(!token)return null
 const now=Math.floor(Date.now()/1000);const row=await e.DB.prepare('SELECT s.role FROM pin_sessions s JOIN pin_accounts a ON a.role=s.role AND a.generation=s.generation WHERE s.token_hash=? AND s.expires>?').bind(await hash(token),now).first();
 if(!row||!roles.includes(row.role))return null;
 const email=row.role==='Anh'?e.ANH:e.BE;if(!email)return null;
 return {role:row.role,userId:row.role,closetId:'family',email,authMethod:'pin'}
}
// This function is called ONLY after a verified Cloudflare Access identity, not PIN.
export async function pinManage(req,e,u){
 if(!configured(e)||!roles.includes(u.role))return fail(503);
 const path=new URL(req.url).pathname;
 if(path==='/api/pin/status'&&req.method==='GET'){
  const r=await e.DB.prepare('SELECT attempts FROM pin_accounts WHERE role=?').bind(u.role).first();
  return json({enabled:!!r,locked:!!r&&r.attempts>=MAX_ATTEMPTS})
 }
 if(!authorizedPost(req))return fail(403);
 if(path==='/api/pin/disable'){
  await e.DB.batch([e.DB.prepare('DELETE FROM pin_sessions WHERE role=?').bind(u.role),e.DB.prepare('DELETE FROM pin_accounts WHERE role=?').bind(u.role)]);
  return json({enabled:false});
 }
 if(path!=='/api/pin/setup')return fail(404);
 let data;try{data=await body(req)}catch{return fail(400)}
 if(!safePIN(data?.pin))return json({error:'WEAK_PIN',message:'Chọn mã 6 số khác, không dùng dãy liên tiếp hoặc lặp dễ đoán.'},400);
 const salt=random(),generation=random(),h=await verifier(e,u.role,salt,data.pin);
 await e.DB.batch([e.DB.prepare('INSERT INTO pin_accounts(role,salt,verifier,generation,attempts,last_attempt) VALUES(?,?,?,?,0,0) ON CONFLICT(role) DO UPDATE SET salt=excluded.salt,verifier=excluded.verifier,generation=excluded.generation,attempts=0,last_attempt=0').bind(u.role,salt,h,generation),e.DB.prepare('DELETE FROM pin_sessions WHERE role=?').bind(u.role)]);
 return json({enabled:true});
}
export async function login(req,e){
 if(!configured(e)||!authorizedPost(req))return fail(403);
 let d;try{d=await body(req)}catch{return fail(400)}
 if(!roles.includes(d?.role)||typeof d?.pin!=='string'||!/^\d{6}$/.test(d.pin))return fail();
 const now=Math.floor(Date.now()/1000);
 // Reserve an attempt atomically before checking the PIN. Globally limited per
 // role, including distributed attempts; enforce a minimum retry interval.
 const row=await e.DB.prepare('UPDATE pin_accounts SET attempts=attempts+1,last_attempt=? WHERE role=? AND attempts<? AND last_attempt<=? RETURNING salt,verifier,generation').bind(now,d.role,MAX_ATTEMPTS,now-3).first();
 if(!row)return fail();
 const h=await verifier(e,d.role,row.salt,d.pin);
 if(!same(h,row.verifier))return fail();
 // Only issue a session against the exact PIN generation checked. A reset
 // during authentication cannot create a valid session against the new code.
 const token=random(),digest=await hash(token);
 const results=await e.DB.batch([
  e.DB.prepare('DELETE FROM pin_sessions WHERE expires<=?').bind(now),
  e.DB.prepare('INSERT INTO pin_sessions(token_hash,role,generation,expires) SELECT ?,role,generation,? FROM pin_accounts WHERE role=? AND generation=?').bind(digest,now+TTL,d.role,row.generation),
  e.DB.prepare('UPDATE pin_accounts SET attempts=0,last_attempt=0 WHERE role=? AND generation=?').bind(d.role,row.generation)
 ]);
 if(!results[1]?.meta?.changes)return fail();
 return json({ok:true},200,{'Set-Cookie':cookie(token,TTL)});
}
export async function logout(req,e){
 if(!configured(e)||!authorizedPost(req))return fail(403);
 const token=cookieToken(req);
 if(token)await e.DB.prepare('DELETE FROM pin_sessions WHERE token_hash=?').bind(await hash(token)).run();
 return json({ok:true},200,{'Set-Cookie':cookie('',0)});
}
export function loginPage(){
 const html=`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f7f4ee"><title>Shun Closet · Đăng nhập PIN</title><style>
 :root{color-scheme:light;--ink:#2c2a26;--oak:#997046;--muted:#6b6257}*{box-sizing:border-box}body{margin:0;background:#f7f4ee;color:var(--ink);font:16px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-height:100dvh;display:grid;place-items:center;padding:24px}main{width:min(100%,420px);padding:25px 20px 30px}header{display:flex;align-items:center;gap:13px;margin-bottom:35px}svg{width:45px;height:45px;color:#73543a}h1{font-size:30px;letter-spacing:-.04em;margin:0}h2{font-size:24px;margin:0 0 18px;letter-spacing:-.025em}label{display:block;font-weight:650;color:#51483d;margin:18px 0 8px}.glass{border:1px solid #fff;border-radius:28px;box-shadow:inset 0 1px 2px #fff,0 4px 20px #73543a22;background:linear-gradient(155deg,#fff9,#ede3d7);padding:5px;display:flex;gap:5px}button{min-height:48px;border-radius:99px;font:inherit;font-weight:700;border:1px solid transparent;background:transparent;color:#51483d;cursor:pointer}.glass button{flex:1}.glass button[aria-pressed="true"],button.primary{background:linear-gradient(155deg,#986d45,#79522f);color:#fff;border-color:#f8e8d4;box-shadow:inset 0 1px 2px #fff7,0 3px 9px #73543a27}input{width:100%;border:1px solid #d9c9b7;border-radius:18px;background:#fffdf9;color:var(--ink);font:700 30px -apple-system,BlinkMacSystemFont,sans-serif;letter-spacing:.42em;padding:14px 14px;text-align:center;min-height:60px}button.primary{margin-top:20px;width:100%}button:disabled{opacity:.55}a{color:#73543a;font-weight:650}p{line-height:1.55;margin:14px 0;color:var(--muted)}small{display:block;text-align:center;color:var(--muted)}#msg{min-height:1.5em;color:#8b3630;font-size:14px}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #997046;outline-offset:3px}</style></head><body><main><header><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="8" y="5" width="32" height="38" rx="4"/><path d="M24 5v38M19 20v7m10-7v7"/></svg><h1>Shun Closet</h1></header><h2>Đăng nhập bằng mã PIN</h2><form id="login"><label>Chọn tài khoản</label><div class="glass" role="group" aria-label="Tài khoản"><button type="button" id="anh" aria-pressed="true">Anh</button><button type="button" id="be" aria-pressed="false">Bé ♡</button></div><label for="pin">Mã PIN 6 số</label><input id="pin" type="password" inputmode="numeric" autocomplete="current-password" pattern="[0-9]{6}" maxlength="6" required aria-describedby="msg"><button class="primary" id="submit" type="submit">Đăng nhập</button><p id="msg" role="status"></p></form><small><a href="/">Thiết lập lần đầu hoặc quên PIN · Email</a></small></main><script>
 let role='Anh';const a=document.getElementById('anh'),b=document.getElementById('be'),p=document.getElementById('pin'),submit=document.getElementById('submit'),msg=document.getElementById('msg');
 function choose(v){role=v;a.setAttribute('aria-pressed',String(v==='Anh'));b.setAttribute('aria-pressed',String(v==='Be'));p.value='';p.focus()}a.onclick=()=>choose('Anh');b.onclick=()=>choose('Be');
 document.getElementById('login').onsubmit=async e=>{e.preventDefault();submit.disabled=true;msg.textContent='Đang kiểm tra…';try{const r=await fetch('/pin/login',{method:'POST',headers:{'Content-Type':'application/json','X-Shun':'sync'},body:JSON.stringify({role,pin:p.value}),credentials:'same-origin',cache:'no-store'});p.value='';if(!r.ok){msg.textContent='Không đăng nhập được. Kiểm tra mã hoặc dùng email để đặt lại.';return}location.replace('/pin/')}catch{msg.textContent='Không kết nối được. Thử lại.'}finally{submit.disabled=false}};
 </script></body></html>`;
 return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
export async function pinGateway(req,e,route){
 const url=new URL(req.url),p=url.pathname;
 if(p==='/pin')return Response.redirect(url.origin+'/pin/',302);
 if(p==='/pin/login')return login(req,e);
 if(p==='/pin/logout')return logout(req,e);
 const u=await pinIdentity(req,e);
 if(!u)return p==='/pin/'&&req.method==='GET'?loginPage():fail();
 // PIN users cannot create, reset, or disable authentication settings, or use
 // the empty-store administrative restore operation. Those require email Access.
 const mapped=p.slice(4)||'/';
 if(mapped.startsWith('/api/pin/')||mapped==='/api/restore')return fail(403);
 if(!mapped.startsWith('/api/')&&req.method!=='GET')return fail(405);
 const target=new URL(req.url);target.pathname=mapped;
 const res=await route(new Request(target,req),e,u);
 if(mapped==='/'||mapped==='/index.html'){
  const h=await res.text();
  // Keep manifests and icons beneath the scoped PIN route, never the email route.
  return new Response(h.replace(/href="\/(apple-touch-icon\.png|closet-32\.png|icon\.svg|manifest\.webmanifest)/g,'href="/pin/$1'),{status:res.status,headers:res.headers});
 }
 return res;
}
