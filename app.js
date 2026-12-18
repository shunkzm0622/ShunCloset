"use strict";
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), uid=()=>crypto.randomUUID?.()||Date.now()+"-"+Math.random(), today=()=>localDate(new Date()), localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-"), names={Anh:"Anh",Be:"Bé <3",Chung:"Dùng chung",all:"Cả hai",Couple:"Cả hai"};
const defaults={items:[],outfits:[],logs:[],plans:[],counters:{},audit:[],categories:[["Ao","Áo"],["Quan","Quần"],["Khoac","Áo khoác"],["Vay","Váy"],["Dam","Đầm"],["Giay","Giày"],["Dep","Dép"],["Tui","Túi"],["PK","Phụ kiện"]].map(([code,name])=>({code,name,active:true})),tags:["Mặc ở nhà","Đi làm","Đi chơi","Sự kiện","Thể thao","Du lịch","Hẹn hò","Dự tiệc","Đi ngủ","Casual","Smart Casual","Formal","Minimalist","Streetwear","Sporty"].map(name=>({name,active:true}))};
let db;try{db=JSON.parse(localStorage.getItem("shun-closet-v1"))||structuredClone(defaults)}catch{db=structuredClone(defaults)}
try{normalizeCloset(db)}catch{db.plans=[];alert("Không đọc được lịch dự kiến. Dữ liệu cũ vẫn còn trong bản lưu cho đến khi bạn lưu thay đổi.")}
let closetLimit=48,studioLimit=30;
let page="closet",owner="all",kind="all",query="",fav=false,historyOwner="all",month=new Date(),day=today(),mode="Anh",recommendation=null,purpose="Đi chơi";
const navs=[["closet","Tủ đồ","M3 3h18v18H3zM12 3v18M9 10v4M15 10v4"],["studio","Phối đồ","M9 6a3 3 0 1 1 5 2l-2 2v2L2 19q-1 2 2 2h16q3 0 2-2L12 12"],["history","Lịch","M3 5h18v17H3z M7 2v6 M17 2v6 M3 10h18"],["settings","Cài đặt","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2M4 9l2-4 4-2h4l4 2 2 4v6l-2 4-4 2h-4l-4-2-2-4z"]];
const glassIcons={sync:"M20 7a9 9 0 0 0-15-1L2 9m0-5v5h5M4 17a9 9 0 0 0 15 1l3-3m0 5v-5h-5",camera:"M3 7h4l2-3h6l2 3h4v13H3zM12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8",search:"M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M16 16l5 5",filter:"M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M9 16v4",heart:"M20.8 8.5c0 4.1-8.8 9.5-8.8 9.5s-8.8-5.4-8.8-9.5C3.2 3.3 9.6 2 12 7c2.4-5 8.8-3.7 8.8 1.5z",back:"M20 12H4m7-7-7 7 7 7",tag:"M3 3h9l9 9-9 9-9-9zM7.5 7.5h.01",coin:"M12 3c5 0 9 2 9 4s-4 4-9 4-9-2-9-4 4-4 9-4zM3 7v5c0 2 4 4 9 4s9-2 9-4V7M3 12v5c0 2 4 4 9 4s9-2 9-4v-5",calendar:"M3 5h18v16H3zM7 2v6M17 2v6M3 10h18",shirt:"m8 3-5 3-2 5 5 2v9h12v-9l5-2-2-5-5-3c-1 4-7 4-8 0z",pencil:"M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4",bookmark:"M6 3h12v18l-6-4-6 4z",swap:"M3 7h13l-3-3m3 3-3 3M21 17H8l3-3m-3 3 3 3",person:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2c0-5 16-5 16 0v2",close:"M6 6l12 12M18 6 6 18"};
let filtersOpen=false;
const gi=k=>ico(glassIcons[k]);
const ico=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const hanger=ico("M9 6a3 3 0 1 1 5 2l-2 2v2L2 19q-1 2 2 2h16q3 0 2-2L12 12");
function save(action){if(typeof hostedWriteAllowed==="function"&&!hostedWriteAllowed()){alert("Dữ liệu đã thay đổi ở tab khác hoặc phiên đăng nhập không còn hiệu lực. Hãy tải lại trang.");return false}if(action)db.audit.unshift({time:new Date().toISOString(),action});try{localStorage.setItem(typeof closetStorageKey==="string"?closetStorageKey:"shun-closet-v1",JSON.stringify(db));if(typeof noteClosetWrite==="function")noteClosetWrite();return true}catch(e){alert("Bộ nhớ trình duyệt không đủ. Hãy sao lưu dữ liệu hoặc giảm số ảnh.");return false}}
function nextCode(prefix){db.counters[prefix]=(db.counters[prefix]||0)+1;return prefix+"-"+String(db.counters[prefix]).padStart(3,"0")}
function go(p){page=p;if(p==="studio"&&!recommendation&&db.items.some(usable)){if(mode!=="Couple")studioPerson=mode;generate()}else render();window.scrollTo(0,0)}
function seg(values,current,handler){return '<div class="seg">'+values.map(v=>'<button class="'+(v===current?"active":"")+'" onclick="'+handler+'(\''+v+'\')">'+esc(v==="Be"?"Bé ♡":v==="Chung"?"Chung":names[v]||v)+'</button>').join("")+'</div>'}
function own(v){return '<span class="owner '+esc(v)+'">'+esc(v==="Be"?"Bé ♡":names[v]||v)+'</span>'}
function photo(i,cls="pic"){return i?.photo&&/^data:image\/(jpeg|png|webp);base64,/.test(i.photo)?'<img loading="lazy" decoding="async" class="'+cls+'" src="'+esc(i.photo)+'" alt="'+esc(i.name||"Ảnh outfit")+'">':'<div class="'+cls+' placeholder" role="img" aria-label="Chưa có ảnh">'+hanger+'</div>'}
function empty(t,sub,button=""){return '<div class="card empty"><div style="width:38px;margin:auto">'+hanger+'</div><strong>'+esc(t)+'</strong><p>'+esc(sub)+'</p>'+button+'</div>'}
function wear(i){return db.logs.filter(l=>l.items.includes(i.id)).length}
function last(i){return db.logs.filter(l=>l.items.includes(i.id)).map(l=>l.date).sort().at(-1)||"Chưa ghi nhận"}
function money(n){return Number(n||0).toLocaleString("vi-VN")+" đ"}
function render(){
 railPointerCancel();
 const active=page==="storage"?"closet":page==="home"?"studio":page==="planner"?"history":page==="stats"?"settings":page;
 $("#nav").innerHTML=navs.map(([p,t,d])=>'<button class="'+(active===p?"active":"")+'" '+(active===p?'aria-current="page"':'')+' onclick="go(\''+p+'\')">'+ico(d)+esc(t)+'</button>').join("");
 document.body?.classList?.toggle("rail-view",page==="closet"&&closetLayout==="rail");
 const header=page==="closet"?'<header class="top wardrobe-top"><h1 class="brand-title">Shun Closet</h1><button class="icon-button" title="Đồng bộ" aria-label="Đồng bộ dữ liệu" onclick="manualClosetSync()">'+gi("sync")+'</button></header>':'';
 $("#app").innerHTML=header+'<div class="stack">'+({home,closet,storage:storagePage,studio,history,stats,settings,planner}[page]||closet)()+'</div>'+(page==="closet"?'<button class="capture-fab" title="Thêm trang phục" aria-label="Thêm trang phục" onclick="editItem()">'+gi("camera")+'</button>':'');
 hydrateLookbooks($("#app"));
}
function setOwner(v){owner=v;closetLimit=48;render()}function setHistory(v){historyOwner=v;render()}function setMode(v){mode=v;recommendation=null;render()}function setKind(v){kind=v;closetLimit=48;render();const active=$(".category-strip .active");if(active)active.scrollIntoView({block:"nearest",inline:"center"})}function setQuery(v){query=v;closetLimit=48;const g=$("#items");if(g)g.innerHTML=page==="closet"&&closetLayout==="rail"?railHTML():itemsHTML()}function toggleFav(){fav=!fav;closetLimit=48;render()}
function moreCloset(){closetLimit+=48;let g=$("#items");if(g)g.innerHTML=itemsHTML()}
function moreStudio(){studioLimit+=30;render()}
let storageTab="pending",storageSort="last"
const isStored=i=>i.status==="Đã cất",pending=i=>i.status==="Dự định cất",usable=i=>!isStored(i)&&i.status!=="Không sử dụng"
function stateName(i){return isStored(i)?"Đã cất":pending(i)?"Dự định cất":usable(i)?"Đang dùng":"Không sử dụng"}
function storageEntry(){
 const n=db.items.filter(pending).length,k=db.items.filter(isStored).length
 return '<button class="row between full" onclick="openStorage()"><span>Đồ cũ</span><span style="font-weight:500">'+n+' dự định cất · '+k+' đã cất ›</span></button>'
}
function openStorage(){
 storageTab=db.items.some(pending)?"pending":db.items.some(isStored)?"stored":"active"
 owner="all";query="";fav=false;kind="all";closetLimit=48;go("storage")
}
function storagePage(){
 const list=db.items.filter(i=>owner==="all"||owner===i.owner)
 return '<div class="row between"><h2>Đồ cũ</h2><button class="ghost" onclick="go(\'closet\')">‹ Tủ đồ</button></div>'+seg(["all","Anh","Be","Chung"],owner,"setOwner")+
 '<div class="seg">'+[["active","Đang dùng"],["pending","Dự định cất"],["stored","Đã cất"]].map(([v,t])=>'<button class="'+(storageTab===v?'active':'')+'" onclick="storageTab=\''+v+'\';closetLimit=48;render()">'+t+'<br><b>'+list.filter(i=>inGroup(i,v)).length+'</b></button>').join("")+'</div>'+
 '<small>'+({active:"Chọn món muốn cất. Các món dự định cất nằm ở thẻ riêng.",pending:"Các món này vẫn có thể mặc và được gợi ý phối đồ.",stored:"Các món trong kho được giữ lịch sử và không xuất hiện trong gợi ý phối đồ."})[storageTab]+'</small>'+
 '<select aria-label="Sắp xếp đồ cũ" onchange="storageSort=this.value;render()">'+options([["last","Lâu chưa mặc nhất"],["wear","Ít mặc nhất"],["date","Mới chuyển trạng thái"]],storageSort)+'</select>'+closetFilters()
}
function inGroup(i,v){return v==="stored"?isStored(i):v==="pending"?pending(i):usable(i)&&!pending(i)}
function compareStorage(a,b){
 if(storageSort==="wear")return wear(a)-wear(b)
 if(storageSort==="date")return (b.storageDate||"").localeCompare(a.storageDate||"")
 return (wear(a)?last(a):"").localeCompare(wear(b)?last(b):"")
}
function moveButtons(i,compact=false){
 const keys=isStored(i)?[0]:pending(i)?[2,0]:[1,2]
 return '<div class="stack" style="margin:8px 0">'+keys.slice(0,compact?1:2).map(n=>'<button class="'+(n===2?'primary':'')+'" onclick="event.stopPropagation();moveItem(\''+i.id+'\','+n+')">'+[pending(i)?"Bỏ dự định":"Đưa lại tủ đồ","Dự định cất","Cất vào kho"][n]+'</button>').join("")+'</div>'
}
function changeState(i,status){
 if(i.status===status)return true
 if(status==="Đã cất"){
  const plans=db.plans.filter(p=>!p.recorded&&Object.values(p.selections).some(ids=>ids.includes(i.id)))
  if(!confirm('Cất '+i.name+' vào kho đồ cũ? Lịch sử mặc vẫn được giữ.'+(plans.length?' Có '+plans.length+' lịch chưa xác nhận dùng món này. Cần thay món hoặc đưa lại tủ trước khi xác nhận.':'')))return false
 }
 i.status=status;i.storageDate=today();return true
}
function moveItem(id,n){
 const i=db.items.find(x=>x.id===id)
 if(!i)return
 const old=structuredClone(db),before=stateName(i)
 if(!changeState(i,["Sẵn sàng","Dự định cất","Đã cất"][n]))return
 if(!save(i.code+" · "+before+" → "+stateName(i))){db=old;return}
 recommendation=null
 if($("#modal").open)closeModal()
 render()
}

// Wardrobe rail is a per-device presentation preference, never a wardrobe mutation.
const railViewKey="shun-closet-view";
let closetLayout="grid";try{if(localStorage.getItem(railViewKey)==="rail")closetLayout="rail"}catch{}
let railSelectedId="",railPointer=null,railSuppressUntil=0,railWheelSum=0,railWheelAt=0;
const gridGlyph=()=>ico("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z");
const railArrow=dir=>ico(dir<0?"M15 5l-7 7 7 7":"M9 5l7 7-7 7");
function setClosetLayout(view){
 if(!["grid","rail"].includes(view)||view===closetLayout)return;
 closetLayout=view;try{localStorage.setItem(railViewKey,view)}catch{}
 render();
}
function closetViewToggle(){return '<div class="rail-view-toggle" role="group" aria-label="Chế độ hiển thị tủ đồ"><button type="button" aria-pressed="'+(closetLayout==="grid")+'" class="'+(closetLayout==="grid"?"active":"")+'" onclick="setClosetLayout(\'grid\')">'+gridGlyph()+'<span>Lưới</span></button><button type="button" aria-pressed="'+(closetLayout==="rail")+'" class="'+(closetLayout==="rail"?"active":"")+'" onclick="setClosetLayout(\'rail\')">'+hanger+'<span>Tủ treo</span></button></div>'}
function filteredClosetItems(){
 const q=query.toLowerCase();
 const list=db.items.filter(i=>(page==="storage"?inGroup(i,storageTab):!isStored(i))&&(owner==="all"||i.owner===owner)&&(kind==="all"||i.category===kind)&&(!fav||i.favorite)&&[i.name,i.code,i.brand,i.color,...i.tags].join(" ").toLowerCase().includes(q));
 return page==="storage"?list.sort(compareStorage):list;
}
function railCurrent(list){
 let index=list.findIndex(i=>i.id===railSelectedId);
 if(index<0){index=0;railSelectedId=list[0]?.id||""}
 return index;
}
function railShelf(i){
 const category=db.categories.find(c=>c.code===i.category)?.name||"";
 return ["Giay","Dep","Tui","PK"].includes(i.category)||/giày|dép|túi|phụ kiện/i.test(category);
}
function railPosition(diff){
 const n=Math.abs(diff),sign=Math.sign(diff);
 return {shift:sign*([0,24,36,46,60][Math.min(n,4)]),mobile:sign*([0,37,63,85,115][Math.min(n,4)]),turn:sign*([0,-67,-76,-79,-81][Math.min(n,4)]),scale:n===0?1:n===1?.91:.84,z:10-n,dist:n};
}
// Interpolate the same rail geometry during a gesture instead of moving every
// hanger by a tiny fixed offset. The selected garment turns as it tracks the finger.
function railMotionPosition(diff){
 const lo=Math.floor(diff),hi=Math.ceil(diff),a=railPosition(lo),b=railPosition(hi),t=diff-lo;
 return {shift:a.shift+(b.shift-a.shift)*t,mobile:a.mobile+(b.mobile-a.mobile)*t,turn:a.turn+(b.turn-a.turn)*t,scale:a.scale+(b.scale-a.scale)*t,z:10-Math.min(9,Math.round(Math.abs(diff))),dist:Math.min(4,Math.round(Math.abs(diff)))};
}
function railItemMarkup(i,diff){
 const p=railPosition(diff),shelf=railShelf(i),raw=/^data:image\/jpeg;/.test(i.photo||"");
 return '<button type="button" class="rail-item'+(!diff?' is-front':'')+(shelf?' on-shelf':'')+(raw?' raw-photo':'')+'" data-id="'+esc(i.id)+'" data-distance="'+p.dist+'" style="--shift:'+p.shift+'%;--mobile-shift:'+p.mobile+'%;--turn:'+p.turn+'deg;--scale:'+p.scale+';--depth:'+p.z+'" aria-label="'+esc(i.name)+'" aria-pressed="'+(!diff)+'" tabindex="'+(!diff?0:-1)+'" onclick="railChoose(this.dataset.id,event)"><span class="rail-item-art">'+(shelf?'':'<span class="rail-hook" aria-hidden="true"></span><span class="rail-hanger" aria-hidden="true"><i></i></span>')+photo(i,"rail-photo")+'</span></button>';
}
function railDetails(list,index){
 const i=list[index];if(!i)return "";
 const raw=/^data:image\/jpeg;/.test(i.photo||"");
 return '<div class="rail-info-main"><div class="rail-info-title"><h3>'+esc(i.name)+'</h3><small>'+esc(names[i.owner]||i.owner)+' · '+esc(i.code)+' · '+wear(i)+' lần mặc</small></div><button type="button" class="rail-favorite'+(i.favorite?' selected':'')+'" data-id="'+esc(i.id)+'" aria-label="'+(i.favorite?'Bỏ yêu thích':'Yêu thích')+'" aria-pressed="'+!!i.favorite+'" onclick="favorite(this.dataset.id)">'+gi("heart")+'</button></div><div class="rail-info-actions"><button type="button" data-id="'+esc(i.id)+'" onclick="detail(this.dataset.id)">'+gi("tag")+' Chi tiết</button><button type="button" class="primary" data-id="'+esc(i.id)+'" onclick="startWithItem(this.dataset.id)" '+(!usable(i)?'disabled':'')+'>'+hanger+' Phối đồ</button></div>'+(raw?'<button type="button" class="rail-cutout-link" data-id="'+esc(i.id)+'" onclick="editItem(this.dataset.id)">✧ Tách nền ảnh để treo tự nhiên hơn</button>':'');
}
function railHTML(){
 const list=filteredClosetItems();
 if(!list.length)return '<div class="rail-empty">'+itemsHTML()+'</div>';
 const index=railCurrent(list),selected=list[index];
 return '<section class="rail-cabinet" aria-label="Tủ treo tương tác"><div class="rail-stage" data-has-shelf="'+list.slice(Math.max(0,index-3),index+4).some(railShelf)+'" role="group" aria-label="Vuốt ngang hoặc dùng phím mũi tên để duyệt trang phục" onpointerdown="railPointerStart(event)" onpointermove="railPointerMove(event)" onpointerup="railPointerEnd(event)" onpointercancel="if(railPointer?.source===\'pointer\')railCancelGesture()" onlostpointercapture="if(railPointer?.source===\'pointer\')railCancelGesture()" ontouchstart="railTouchStart(event)" ontouchmove="railTouchMove(event)" ontouchend="railTouchEnd(event)" ontouchcancel="railCancelGesture()" onwheel="railWheel(event)" onkeydown="railKey(event)"><div class="rail-light" aria-hidden="true"></div><div class="rail-rod" aria-hidden="true"></div><div class="rail-shelf" aria-hidden="true"></div><div class="rail-items">'+list.slice(Math.max(0,index-4),index+5).map(i=>railItemMarkup(i,list.indexOf(i)-index)).join("")+'</div><button type="button" class="rail-prev" aria-label="Trang phục trước" onclick="railStep(-1)" '+(index===0?"disabled":"")+'>'+railArrow(-1)+'</button><button type="button" class="rail-next" aria-label="Trang phục tiếp theo" onclick="railStep(1)" '+(index===list.length-1?"disabled":"")+'>'+railArrow(1)+'</button><div class="rail-gesture-hint" aria-hidden="true">Vuốt ngang</div><div class="rail-count" aria-live="polite">'+(index+1)+' / '+list.length+'</div></div><div class="rail-info" aria-live="polite">'+railDetails(list,index)+'</div></section>';
}
function refreshRail(){
 const root=$("#items");if(!root)return;
 root.innerHTML=railHTML();
}
function railPaintPositions(stage,list,position,settled=false){
 const host=stage?.querySelector?.(".rail-items");if(!host)return null;
 const center=Math.max(0,Math.min(list.length-1,Math.round(position)));
 const first=Math.max(0,center-4),last=Math.min(list.length,center+5),desired=list.slice(first,last);
 const ids=new Set(desired.map(i=>i.id)),old=new Map(Array.from(host.children).map(b=>[b.dataset.id,b]));
 for(const [id,b] of old)if(!ids.has(id)){if(railPointer?.source==="touch"&&railPointer.anchor===b){b.dataset.distance=4;b.style.setProperty("--shift","-120%");b.style.setProperty("--mobile-shift","-120%")}else b.remove()}
 for(let n=first;n<last;n++){
  const i=list[n],diff=n-position,p=railMotionPosition(diff);let b=old.get(i.id);
  if(!b){const t=document.createElement("template");t.innerHTML=railItemMarkup(i,n-center);b=t.content.firstElementChild;host.append(b)}
  b.dataset.distance=p.dist;b.style.setProperty("--shift",p.shift+"%");b.style.setProperty("--mobile-shift",p.mobile+"%");b.style.setProperty("--turn",p.turn+"deg");b.style.setProperty("--scale",p.scale);b.style.setProperty("--depth",p.z);
  if(settled){b.classList.toggle("is-front",!diff);b.setAttribute("aria-pressed",String(!diff));b.tabIndex=diff?-1:0}
 }
 stage.dataset.hasShelf=String(list.slice(Math.max(0,center-3),center+4).some(railShelf));
 return host;
}
function paintRail(list,index,focus=false){
 const stage=$(".rail-stage"),host=railPaintPositions(stage,list,index,true);
 if(!host){refreshRail();return}
 stage.querySelector(".rail-prev").disabled=index===0;stage.querySelector(".rail-next").disabled=index===list.length-1;
 stage.querySelector(".rail-count").textContent=(index+1)+" / "+list.length;
 $(".rail-info").innerHTML=railDetails(list,index);
 if(focus)host.querySelector(".is-front")?.focus({preventScroll:true});
}
function railChoose(id,e){
 if(e&&e.detail!==0&&Date.now()<railSuppressUntil)return;
 const list=filteredClosetItems(),index=list.findIndex(i=>i.id===id);if(index<0)return;
 if(id===railSelectedId)return;railSelectedId=id;paintRail(list,index,e?.detail===0);
}
function railStep(n,focus=false){
 const list=filteredClosetItems();if(!list.length)return;
 const old=railCurrent(list),next=Math.max(0,Math.min(list.length-1,old+n));if(old===next)return;
 railSelectedId=list[next].id;paintRail(list,next,focus);
}
function railKey(e){
 let n=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:e.key==="Home"?-100000:e.key==="End"?100000:0;
 if(!n)return;e.preventDefault();railStep(n,true);
}
// Native touch events cover iOS Safari and touch webviews. Pointer events
// handle mouse/pen independently so one physical gesture is never counted twice.
function railGestureStart(stage,id,x,y,source,anchor=null){
 if(railPointer)return;
 const list=filteredClosetItems();if(!list.length)return;
 const index=railCurrent(list),width=stage.getBoundingClientRect?.().width||350;
 const mobile=typeof matchMedia==="function"?matchMedia("(max-width:500px)").matches:width<500;
 railPointer={id,stage,list,index,source,anchor,x,y,lastX:x,lastT:Date.now(),velocity:0,position:index,step:Math.max(65,width*(mobile?.37:.24)),drag:false,vertical:false};
}
function railGestureMove(id,x,y,e){
 const p=railPointer;if(!p||p.id!==id||p.vertical)return;
 const dx=x-p.x,dy=y-p.y;
 if(!p.drag){
  if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.15){p.vertical=true;return}
  if(Math.abs(dx)<6||Math.abs(dx)<=Math.abs(dy)*1.05)return;
  p.drag=true;p.stage.classList.add("is-dragging");
  if(p.source==="pointer")try{p.stage.setPointerCapture(id)}catch{}
 }
 if(e?.cancelable)e.preventDefault();
 const now=Date.now(),dt=now-p.lastT;
 if(dt>0&&dt<110){const speed=(x-p.lastX)/dt;p.velocity=p.velocity*.45+speed*.55}else if(dt>=110)p.velocity=0;
 p.lastX=x;p.lastT=now;
 const raw=p.index-dx/p.step,max=p.list.length-1;
 p.position=raw<0?Math.max(-.3,raw*.18):raw>max?Math.min(max+.3,max+(raw-max)*.18):raw;
 railPaintPositions(p.stage,p.list,p.position,false);
}
function railGestureEnd(id,x,e){
 const p=railPointer;if(!p||p.id!==id)return;
 if(!p.drag){railPointerCancel();return}
 if(e?.cancelable)e.preventDefault();
 railSuppressUntil=Date.now()+450;
 const dx=x-p.x,raw=p.index-dx/p.step;
 const v=Date.now()-p.lastT<110?Math.max(-2,Math.min(2,p.velocity)):0;
 const projection=raw-v*105/p.step;
 let next=Math.round(projection);
 // A short purposeful flick still turns exactly one hanger, even on wide screens.
 if(Math.abs(dx)>=20&&next===p.index)next=p.index+(dx<0?1:-1);
 next=Math.max(0,Math.min(p.list.length-1,next));
 const stage=p.stage,list=p.list;
 railPointerCancel();
 // Force the pressed state to settle so the final transition starts from the last dragged frame.
 void stage.offsetWidth;
 if(list[next]){railSelectedId=list[next].id;paintRail(list,next)}
}
function railPointerStart(e){
 if(e.pointerType==="touch"||!e.isPrimary||e.button!==0||e.target.closest(".rail-prev,.rail-next"))return;
 railGestureStart(e.currentTarget,e.pointerId,e.clientX,e.clientY,"pointer");
}
function railPointerMove(e){if(railPointer?.source==="pointer")railGestureMove(e.pointerId,e.clientX,e.clientY,e)}
function railPointerEnd(e){if(railPointer?.source==="pointer")railGestureEnd(e.pointerId,e.clientX,e)}
function railTouchStart(e){
 if(e.touches.length!==1){railCancelGesture();return}
 if(e.target.closest?.(".rail-prev,.rail-next"))return;
 const t=e.changedTouches[0];if(t)railGestureStart(e.currentTarget,t.identifier,t.clientX,t.clientY,"touch",e.target.closest?.(".rail-item")||null);
}
function railTouchMove(e){
 if(railPointer?.source!=="touch")return;
 if(e.touches.length!==1){railCancelGesture();return}
 const t=Array.from(e.changedTouches).find(t=>t.identifier===railPointer.id);
 if(t)railGestureMove(t.identifier,t.clientX,t.clientY,e);
}
function railTouchEnd(e){
 if(railPointer?.source!=="touch")return;
 const t=Array.from(e.changedTouches).find(t=>t.identifier===railPointer.id);
 if(t)railGestureEnd(t.identifier,t.clientX,e);
}
function railWheel(e){
 if(railPointer)return;
 const dx=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX,dy=e.shiftKey?0:e.deltaY;
 if(Math.abs(dx)<Math.abs(dy)||!dx)return;
 if(e.cancelable)e.preventDefault();
 const now=Date.now(),unit=e.deltaMode===1?16:e.deltaMode===2?e.currentTarget.clientWidth||350:1;
 if(now-railWheelAt>160)railWheelSum=0;
 railWheelAt=now;railWheelSum+=dx*unit;
 if(Math.abs(railWheelSum)>=54){const n=Math.sign(railWheelSum)*Math.min(3,Math.floor(Math.abs(railWheelSum)/54));railWheelSum-=n*54;railStep(n)}
}
function railCancelGesture(){
 const p=railPointer;if(!p)return;
 if(p.drag)railSuppressUntil=Date.now()+450;
 railPointerCancel();
 if(p.drag)paintRail(p.list,p.index);
}
function railPointerCancel(){
 if(!railPointer)return;
 const p=railPointer;railPointer=null;p.stage.classList.remove("is-dragging");
}
function itemsHTML(){let arr=filteredClosetItems();return arr.length?arr.slice(0,closetLimit).map(i=>'<article class="card item" tabindex="0" aria-label="'+esc(i.name)+'" onclick="detail(\''+i.id+'\')" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();detail(\''+i.id+'\')}"><button aria-label="Yêu thích" aria-pressed="'+!!i.favorite+'" class="heart '+(i.favorite?"selected":"")+'" onclick="event.stopPropagation();favorite(\''+i.id+'\')">'+gi("heart")+'</button>'+photo(i)+'<div class="meta"><div class="item-title"><h3>'+esc(i.name)+'</h3>'+own(i.owner)+'</div><small>'+esc(i.code)+' · '+wear(i)+' lần</small>'+(stateName(i)!=="Đang dùng"?'<small>'+esc(stateName(i))+'</small>':'')+(page==='storage'?'<small>Mặc gần nhất · '+esc(last(i))+'</small>'+(i.storageDate?'<small>Chuyển trạng thái · '+esc(i.storageDate)+'</small>':'')+moveButtons(i,true):'')+'</div></article>').join("")+(arr.length>closetLimit?'<button class="wide" onclick="moreCloset()">Hiện thêm · '+Math.min(closetLimit,arr.length)+'/'+arr.length+'</button>':""):'<div class="wide">'+(page==="storage"?empty("Chưa có món phù hợp","Thử đổi thẻ hoặc bộ lọc."):query||fav||kind!=="all"?empty("Không tìm thấy trang phục","Thử từ khóa hoặc bộ lọc khác.",'<button onclick="query=\'\';fav=false;kind=\'all\';render()">Xóa bộ lọc</button>'):empty("Tủ đồ chưa có trang phục","Thêm ảnh trang phục để bắt đầu.",'<button class="primary" onclick="editItem()">'+gi("camera")+' Thêm trang phục</button>'))+'</div>'}
function closet(){let live=db.items.filter(i=>!isStored(i));return '<div class="section-title"><div><h2>Tủ đồ</h2><small>'+live.length+' món</small></div><div class="closet-head-actions">'+closetViewToggle()+'<button class="storage-link" onclick="openStorage()">Đồ cũ ›</button></div></div>'+seg(["all","Anh","Be","Chung"],owner,"setOwner")+closetFilters()}
function closetFilters(){const cats=[{code:"all",name:"Tất cả"},...db.categories.filter(c=>c.active||c.code===kind)];return '<div class="search-row"><div class="search-wrap">'+gi("search")+'<input type="search" aria-label="Tìm kiếm trong tủ đồ" placeholder="Tìm kiếm trong tủ đồ…" value="'+esc(query)+'" oninput="setQuery(this.value)"></div><button aria-expanded="'+filtersOpen+'" onclick="filtersOpen=!filtersOpen;render()">'+gi("filter")+' Bộ lọc'+(fav?' · 1':'')+'</button></div>'+(filtersOpen?'<div class="filter-panel"><select aria-label="Loại trang phục" onchange="setKind(this.value)">'+options(cats.map(c=>[c.code,c.name]),kind)+'</select><button class="'+(fav?'primary':'')+'" aria-pressed="'+fav+'" onclick="toggleFav()">'+gi("heart")+' Yêu thích</button></div>':'')+'<div class="category-strip" aria-label="Danh mục">'+cats.map(c=>'<button aria-pressed="'+(c.code===kind)+'" class="'+(c.code===kind?'active':'')+'" onclick="setKind(\''+esc(c.code)+'\')">'+esc(c.name)+'</button>').join("")+'</div><div class="'+(page==="closet"&&closetLayout==="rail"?"rail-content":"grid")+'" id="items">'+(page==="closet"&&closetLayout==="rail"?railHTML():itemsHTML())+'</div>'}
function favorite(id){const i=db.items.find(i=>i.id===id);if(i){let old=structuredClone(db);i.favorite=!i.favorite;if(!save("Cập nhật yêu thích "+i.code)){db=old;return}render()}}
function show(html){cancelRemoval();const m=$("#modal");m.classList.remove("detail-modal");m.innerHTML=html;if(!m.open)m.showModal();hydrateLookbooks(m)}function closeModal(){cancelRemoval();if(captureBusy){captureToken++;stopVision();captureBusy=false}$("#modal").close();$("#modal").classList.remove("detail-modal")}
function head(t){return '<div class="row between"><h2>'+esc(t)+'</h2><button class="ghost" onclick="closeModal()">✕</button></div>'}
function detail(id){
 const i=db.items.find(x=>x.id===id);if(!i)return;
 const cells=(rows)=>rows.map(([label,value,icon])=>'<div class="row between"><span>'+(icon?gi(icon):'')+esc(label)+'</span><b>'+esc(value)+'</b></div>').join("");
 show('<div class="detail-image">'+photo(i)+'<button class="icon-button" aria-label="Quay lại" onclick="closeModal()">'+gi("back")+'</button><button class="heart '+(i.favorite?'selected':'')+'" aria-label="Yêu thích" aria-pressed="'+!!i.favorite+'" onclick="favorite(\''+id+'\');detail(\''+id+'\')">'+gi("heart")+'</button></div><div class="detail-info"><h2>'+esc(i.name)+'</h2><div class="detail-id">'+own(i.owner)+'<small>Mã món: '+esc(i.code)+'</small></div><div class="detail-spec">'+cells([["Thương hiệu",i.brand||"—","tag"],["Giá mua",money(i.price),"coin"],["Số lần mặc",wear(i)+" lần","shirt"],["Lần mặc cuối",last(i),"calendar"]])+'</div><div class="stack"><button class="primary full" '+(!usable(i)?"disabled":"")+' onclick="startWithItem(\''+id+'\')">'+hanger+' Phối đồ</button><button class="full" onclick="editItem(\''+id+'\')">'+gi("pencil")+' Chỉnh sửa</button></div><details class="detail-more"><summary>Thông tin và quản lý trang phục</summary><div class="detail-spec">'+cells([["Ngày mua",i.bought||"—"],["Màu sắc",i.color||"—"],["Chi phí/lần mặc",Number(i.price)>0&&wear(i)?money(Math.round(Number(i.price)/wear(i))):"—"],["Tình trạng",stateName(i)],["Ngày chuyển",i.storageDate||"—"]])+'</div>'+moveButtons(i)+(i.tags.length?'<label>Phân loại</label><div>'+i.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div>':'')+(i.note?'<p>'+esc(i.note)+'</p>':'')+'<button class="danger full" onclick="removeItem(\''+id+'\')">Xóa trang phục</button></details></div>');
 $("#modal").classList.add("detail-modal");
}
function removeItem(id){let i=db.items.find(x=>x.id===id);if(db.logs.some(l=>l.items.includes(id))||db.outfits.some(l=>l.items.includes(id))||db.plans.some(p=>!p.recorded&&Object.values(p.selections).some(ids=>ids.includes(id)))){alert("Item đang được dùng trong outfit, lịch sử hoặc lịch dự kiến. Hãy chuyển sang Không sử dụng hoặc chỉnh lịch dự kiến.");return}if(confirm("Xóa "+i.code+"? Mã sẽ không được cấp lại.")){let old=structuredClone(db);db.items=db.items.filter(x=>x.id!==id);if(!save("Xóa "+i.code)){db=old;return}closeModal();render()}}
let draftPhoto="",draftOriginalPhoto="",captureOriginalPhoto="";
async function imageData(file){if(!file)return "";if(!file.type.startsWith("image/"))throw Error("Chọn file ảnh");let u=URL.createObjectURL(file);try{let im=new Image();im.src=u;await im.decode();let s=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));let ctx=c.getContext("2d");ctx.drawImage(im,0,0,c.width,c.height);return file.type==="image/png"||file.type==="image/webp"?c.toDataURL("image/webp",.87):c.toDataURL("image/jpeg",.78)}finally{URL.revokeObjectURL(u)}}
async function previewFile(el){if(!el.files[0])return;const f=el.form,file=el.files[0];cancelRemoval();try{const src=await imageData(file);if(!el.isConnected||!f.isConnected||el.files[0]!==file)return;draftPhoto=src;draftOriginalPhoto="";if($(".itemAI"))$(".itemAI").textContent="";if($("#itemForm")){showItemCrop(draftPhoto);refreshBackground(f)}else $("#preview").innerHTML=photo({photo:draftPhoto})}catch(e){alert("Không đọc được ảnh. Hãy thử JPEG hoặc PNG.")}}
function options(values,selected){return values.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===selected?"selected":"")+'>'+esc(t)+'</option>').join("")}
function editItem(id){let i=db.items.find(x=>x.id===id)||{owner:owner==="all"?"Anh":owner,category:db.categories.find(c=>c.active)?.code||"Ao",name:"",brand:"",price:"",bought:"",color:"",status:"Sẵn sàng",tags:[],note:"",photo:""};cancelRemoval();draftPhoto=i.photo;draftOriginalPhoto=i.originalPhoto||"";show(head(id?"Chỉnh sửa item":"Thêm item mới")+'<form id="itemForm" onsubmit="storeItem(event,\''+(id||"")+'\')"><div id="preview">'+(i.photo?photo(i):'<div class="photoUpload">📷<br>Chụp ảnh / Tải ảnh lên</div>')+'</div><input aria-label="Tải ảnh item" type="file" accept="image/*" onchange="previewFile(this)">'+backgroundControls()+'<div class="card stack"><button type="button" onclick="identifyItem(this)">✧ Nhận diện món đồ bằng AI</button><small>Khi bấm, ảnh và danh mục sẽ được gửi tới Cloudflare Workers AI. Bạn chọn có áp dụng hay không.</small><div class="itemAI stack" role="status"></div></div><label>Chủ sở hữu *</label><select name="owner" onchange="previewCode()">'+options(["Anh","Be","Chung"].map(x=>[x,names[x]]),i.owner)+'</select><label>Loại trang phục *</label><select name="category" onchange="previewCode()">'+options(db.categories.filter(c=>c.active||c.code===i.category).map(c=>[c.code,c.name]),i.category)+'</select><div class="hero" style="margin-top:12px"><small>Mã định danh tự động</small><h2 id="codePreview">'+esc(i.code||"")+'</h2></div>'+[["name","Tên item *",i.name,"text"],["brand","Thương hiệu",i.brand,"text"],["price","Giá mua (đ)",i.price,"number"],["bought","Ngày mua",i.bought,"date"],["color","Màu sắc",i.color,"text"]].map(([n,t,v,ty])=>'<label>'+t+'</label><input name="'+n+'" type="'+ty+'" value="'+esc(v)+'" '+(n==="name"?"required maxlength=100":n==="price"?"min=0 step=1":"")+'>').join("")+'<label>Tình trạng</label><select name="status">'+options([["Sẵn sàng","Đang dùng"],["Dự định cất","Dự định cất"],["Đã cất","Đã cất"],["Không sử dụng","Không sử dụng"]],i.status||"Sẵn sàng")+'</select><label>Phân loại</label><div class="row wrap">'+db.tags.filter(t=>t.active||i.tags.includes(t.name)).map(t=>'<label class="tag"><input type="checkbox" name="tags" value="'+esc(t.name)+'" '+(i.tags.includes(t.name)?"checked":"")+'> '+esc(t.name)+'</label>').join("")+'</div><label>Ghi chú</label><textarea name="note">'+esc(i.note)+'</textarea><div class="row" style="margin-top:15px"><button type="button" onclick="closeModal()">Hủy</button><button class="primary full">Lưu item</button></div></form>');if(!id)previewCode();if(i.photo){if(draftOriginalPhoto)showCutout($("#itemForm"));else showItemCrop(i.photo)}refreshBackground($("#itemForm"))}
function previewCode(){let f=$("#itemForm");if(!f||f.getAttribute("onsubmit").includes("event,'")&&f.getAttribute("onsubmit")!=="storeItem(event,'')")return;let p=f.owner.value+"-"+f.category.value;$("#codePreview").textContent=p+"-"+String((db.counters[p]||0)+1).padStart(3,"0")}
function storeItem(e,id){e.preventDefault();if(e.target.dataset.bgBusy==="1")return;let f=new FormData(e.target),i=db.items.find(x=>x.id===id),old=structuredClone(db),v=Object.fromEntries(f);v.tags=f.getAll("tags");v.price=Number(v.price||0);v.photo=draftPhoto;v.originalPhoto=draftOriginalPhoto;v.name=v.name.trim();if(!v.name)return;let before=i?stateName(i):"";if(i){if(!changeState(i,v.status))return;if(i.photo!==v.photo)delete i.visionRefs;Object.assign(i,v)}else{if(["Đã cất","Dự định cất"].includes(v.status))v.storageDate=today();i={...v,id:uid(),code:nextCode(v.owner+"-"+v.category),favorite:false,created:today()};db.items.push(i)}if(!save((id?"Chỉnh sửa ":"Thêm ")+i.code+(before!==stateName(i)?" · "+stateName(i):""))){db=old;return}recommendation=null;closeModal();if(isStored(i)||page==="storage"&&usable(i)){storageTab=isStored(i)?"stored":pending(i)?"pending":"active";owner="all";kind="all";fav=false;query="";go("storage")}else go("closet")}
function available(o){return db.items.filter(i=>(i.owner===o||i.owner==="Chung")&&usable(i))}
let stylistReasons={},stylistPrevious={};

let stylistStyle="all",coupleStyle="harmonize",statsPeriod="all",statsOwner="all",coupleReason="";
const colorGroups=[
 ["black","đen","black"],["white","trắng","white","ivory","kem","cream"],["gray","xám","ghi","grey","gray"],["navy","navy","xanh đen"],["beige","beige","be","nâu nhạt","khaki","tan"],["brown","nâu","brown"],["blue","xanh dương","xanh lam","blue","denim"],["green","xanh lá","xanh rêu","green","olive","sage"],["red","đỏ","red","burgundy"],["pink","hồng","pink"],["purple","tím","purple"],["yellow","vàng","yellow"],["orange","cam","orange"]
],colorHex={black:"#282828",white:"#f6f3eb",gray:"#999999",navy:"#263b59",beige:"#c9b99c",brown:"#805e49",blue:"#7297ba",green:"#64836b",red:"#a83f42",pink:"#cf8ca4",purple:"#9475a8",yellow:"#dbbd55",orange:"#d9874a"};
function colorKey(value){let t=String(value||"").toLowerCase().trim();if(!t)return "";for(let [key,...names] of colorGroups)if(names.includes(t))return key;for(let [key,...names] of colorGroups)if(names.some(n=>n.length>2&&t.includes(n)))return key;return ""}
const neutrals=new Set(["black","white","gray","navy","beige","brown"]);
function colorMatch(a,b){if(!a||!b)return 0;if(a===b)return 2;if(neutrals.has(a)&&neutrals.has(b))return 2;if(neutrals.has(a)||neutrals.has(b))return 1.6;if([["blue","orange"],["green","pink"],["purple","yellow"],["blue","green"],["red","pink"]].some(x=>x.includes(a)&&x.includes(b)))return 1;return -.65}
function palette(ids){return [...new Set(ids.map(id=>colorKey(db.items.find(i=>i.id===id)?.color)).filter(Boolean))]}
function paletteScore(ids){let p=palette(ids),pairs=[];for(let j=0;j<p.length;j++)for(let k=j+1;k<p.length;k++)pairs.push(colorMatch(p[j],p[k]));return pairs.length?pairs.reduce((a,b)=>a+b,0)/pairs.length:p.length?1:0}
function coupleScore(a,b){let pa=palette(a),pb=palette(b);if(!pa.length||!pb.length||coupleStyle==="independent")return 0;let shared=pa.filter(c=>pb.includes(c)).length;if(coupleStyle==="match")return shared*2;return shared+pa.reduce((n,c)=>n+Math.max(...pb.map(x=>colorMatch(c,x))),0)/pa.length}
function setStylistStyle(v){stylistStyle=v;recommendation=null;render()}
function setCoupleStyle(v){coupleStyle=v;recommendation=null;render()}
function stylistControls(){let styles=["Casual","Smart Casual","Formal","Minimalist","Streetwear","Sporty"].filter(t=>db.tags.some(x=>x.active&&x.name===t));return '<div class="card stack"><label style="margin:0">Phong cách</label><select onchange="setStylistStyle(this.value)">'+options([["all","Tự chọn"],...styles.map(t=>[t,t])],stylistStyle)+'</select>'+(mode==="Couple"?'<label>Kiểu phối đồ đôi</label><select onchange="setCoupleStyle(this.value)">'+options([["harmonize","Hài hòa màu sắc"],["match","Đồng điệu màu"],["independent","Phong cách riêng"]],coupleStyle)+'</select>':"")+'</div>'}
function paletteUI(ids){let p=palette(ids);return p.length?'<div class="row wrap"><small>Bảng màu</small>'+p.map(c=>'<span title="'+c+'" class="swatch" style="background:'+colorHex[c]+'"></span>').join("")+'</div>':""}
function setStatsOwner(v){statsOwner=v;render()}
function setStatsPeriod(v){statsPeriod=v;render()}
function statsSince(period){if(period==="all")return "";let d=new Date();d.setDate(d.getDate()-(Number(period)-1));return localDate(d)}
function analyticsData(own,period){let arr=db.items.filter(i=>own==="all"||i.owner===own),ids=new Set(arr.map(i=>i.id)),since=statsSince(period),logs=db.logs.filter(l=>l.date<=today()&&(!since||l.date>=since)),counts=new Map(),lifetime=new Map(),tags=Object.create(null),months=Object.create(null),usage=[];for(let l of db.logs.filter(l=>l.date<=today()))for(let id of new Set(l.items))if(ids.has(id))lifetime.set(id,(lifetime.get(id)||0)+1);for(let l of logs){let selected=[...new Set(l.items)].filter(id=>ids.has(id));if(!selected.length)continue;usage.push(l);for(let id of selected)counts.set(id,(counts.get(id)||0)+1);if(l.purpose)tags[l.purpose]=(tags[l.purpose]||0)+1;let m=l.date.slice(0,7);months[m]=(months[m]||0)+1}let total=arr.reduce((n,i)=>n+Math.max(0,Number(i.price)||0),0),priced=arr.filter(i=>Number(i.price)>0&&lifetime.get(i.id)),cost=priced.reduce((n,i)=>n+Number(i.price),0),wears=priced.reduce((n,i)=>n+lifetime.get(i.id),0);return {arr,counts,lifetime,tags,months,usage,total,used:arr.filter(i=>counts.get(i.id)).length,never:arr.filter(i=>!lifetime.get(i.id)).length,cpw:wears?cost/wears:null}}
function metricBars(entries){let max=Math.max(1,...entries.map(x=>x[1]));return entries.map(([k,v])=>'<div class="stack" style="gap:4px"><div class="row between"><small>'+esc(k)+'</small><b>'+v+'</b></div><div class="metric-track"><div style="width:'+Math.round(v/max*100)+'%"></div></div></div>').join("")||'<small>Chưa có dữ liệu trong kỳ.</small>'}
function statsItemRow(i,count,lifetime){let cpw=Number(i.price)>0&&lifetime?money(Math.round(Number(i.price)/lifetime))+"/lần":"—";return '<button class="card row" style="text-align:left;color:var(--ink);width:100%" onclick="detail(\''+i.id+'\')">'+photo(i,"thumb")+'<div style="flex:1"><b>'+esc(i.name)+'</b><br><small>'+esc(i.code)+' · '+esc(cpw)+'</small></div><b>'+count+' lần</b></button>'}
function advancedStats(){let a=analyticsData(statsOwner,statsPeriod),rank=a.arr.filter(i=>a.counts.get(i.id)).sort((x,y)=>a.counts.get(y.id)-a.counts.get(x.id)).slice(0,8),never=a.arr.filter(i=>!a.lifetime.get(i.id)).slice(0,8);return '<h2>Thống kê phong cách</h2>'+seg(["all","Anh","Be","Chung"],statsOwner,"setStatsOwner")+'<select onchange="setStatsPeriod(this.value)">'+options([["all","Toàn bộ thời gian"],["30","30 ngày gần đây"],["90","90 ngày gần đây"],["365","365 ngày gần đây"]],statsPeriod)+'</select><div class="stats">'+[["Tổng item",a.arr.length],["Item đã mặc trong kỳ",a.used],["Tổng giá trị",money(a.total)],["Chưa từng mặc",a.never],["Lượt outfit trong kỳ",a.usage.length],["Chi phí/lần mặc*",a.cpw===null?"—":money(Math.round(a.cpw))]].map(([k,v])=>'<div class="card stat"><small>'+esc(k)+'</small><b style="overflow-wrap:anywhere">'+esc(v)+'</b></div>').join("")+'</div><small>* Tổng giá mua / tổng lượt mặc trọn đời của các item có giá mua và đã từng mặc. Lịch dự kiến không được tính.</small><div class="card stack"><h3>Mục đích sử dụng trong kỳ</h3>'+metricBars(Object.entries(a.tags).sort((x,y)=>y[1]-x[1]).slice(0,8))+'</div><div class="card stack"><h3>Outfit theo tháng</h3>'+metricBars(Object.entries(a.months).sort((x,y)=>x[0].localeCompare(y[0])).slice(-12))+'</div><h3>Item mặc nhiều nhất trong kỳ</h3>'+(rank.length?rank.map(i=>statsItemRow(i,a.counts.get(i.id),a.lifetime.get(i.id))).join(""):empty("Chưa có dữ liệu","Ghi nhận outfit để xem thống kê."))+'<h3>Item chưa từng mặc</h3>'+(never.length?never.map(i=>statsItemRow(i,0,0)).join(""):'<small>Không có item chưa từng mặc.</small>')}
function rateOutfit(id,saved,rating){let o=(saved?db.outfits:db.logs).find(x=>x.id===id);if(!o)return;let old=structuredClone(db);o.rating=Math.max(0,Math.min(5,Number(rating)||0));if(!save("Đánh giá outfit "+o.code)){db=old;return}outfitDetail(id,saved);render()}

function stylistLast(id){return db.logs.filter(l=>l.items.includes(id)).map(l=>l.date).filter(Boolean).sort().at(-1)||""}
function stylistDays(id){let last=stylistLast(id);return last?Math.max(0,Math.floor((new Date(today()+"T00:00:00")-new Date(last+"T00:00:00"))/86400000)):365}
function stylistRank(i,o,previous){let days=stylistDays(i.id),past=db.logs.filter(l=>l.owner===o&&l.items.includes(i.id)&&l.purpose===purpose),rating=past.length?past.reduce((n,l)=>n+(Number(l.rating)||0),0)/past.length:0;return (i.tags.includes(purpose)?7:0)+(i.favorite?2:0)+(stylistStyle!=="all"&&i.tags.includes(stylistStyle)?4:0)+Math.min(days,21)/7+rating*.55-Math.min(wear(i)/8,2)-(previous.includes(i.id)?4:0)+Math.random()*.8}
function suggest(o,exclude=[],partner=[],dry=false){let arr=available(o).filter(i=>!exclude.includes(i.id)),previous=stylistPrevious[o]||[],scores=new Map(arr.map(i=>[i.id,stylistRank(i,o,previous)])),ranked=cs=>arr.filter(i=>cs.includes(i.category)).sort((a,b)=>scores.get(b.id)-scores.get(a.id)),tops=ranked(["Ao"]),bottoms=ranked(["Quan","Vay"]),dresses=ranked(["Dam"]),choices=[];for(let a of tops.slice(0,5))for(let b of bottoms.slice(0,5))choices.push([a.id,b.id]);for(let d of dresses.slice(0,5))choices.push([d.id]);for(let x of db.outfits.filter(x=>x.owner===o&&x.purpose===purpose&&x.items.length&&x.items.every(id=>arr.some(i=>i.id===id)))){let ids=[...new Set(x.items)],cats=ids.map(id=>arr.find(i=>i.id===id).category);if(cats.includes("Dam")||(cats.includes("Ao")&&cats.some(c=>["Quan","Vay"].includes(c))))choices.push(ids)}let score=ids=>ids.reduce((n,id)=>n+(scores.get(id)||0),0)/ids.length+paletteScore(ids)*1.3+coupleScore(ids,partner);choices.sort((a,b)=>score(b)-score(a));let ids=choices[0]||[tops[0]?.id,bottoms[0]?.id].filter(Boolean),cats=ids.map(id=>arr.find(i=>i.id===id)?.category);if(ids.length&&!cats.some(c=>["Giay","Dep"].includes(c))){let i=ranked(["Giay","Dep"])[0];if(i)ids.push(i.id)}if(ids.length&&!cats.some(c=>["PK","Tui"].includes(c))){let i=ranked(["PK","Tui"])[0];if(i&&i.tags.includes(purpose))ids.push(i.id)}ids=[...new Set(ids)];let selected=arr.filter(i=>ids.includes(i.id)),reasons=[];if(selected.some(i=>i.tags.includes(purpose)))reasons.push("Có item phù hợp mục đích "+purpose);if(selected.some(i=>stylistDays(i.id)>=7))reasons.push("Ưu tiên món chưa mặc hoặc ít mặc gần đây");if(selected.some(i=>i.favorite))reasons.push("Có món yêu thích");if(!cats.includes("Dam")&&!(cats.includes("Ao")&&cats.some(c=>["Quan","Vay"].includes(c))))reasons.push("Chưa đủ áo/quần hoặc đầm để phối hoàn chỉnh");if(palette(ids).length>=2&&paletteScore(ids)>0)reasons.push("Bảng màu tương thích theo quy tắc phối màu");if(stylistStyle!=="all"&&selected.some(i=>i.tags.includes(stylistStyle)))reasons.push("Có item thuộc phong cách "+stylistStyle);if(!dry){stylistReasons[o]=reasons;stylistPrevious[o]=ids.slice()}return ids}
function generate(){if(mode==="Couple"){let a=suggest("Anh"),b=suggest("Be",a,a);if(!b.length){b=suggest("Be");a=suggest("Anh",b,b)}recommendation={Anh:a,Be:b};coupleReason=palette(a).length&&palette(b).length&&coupleStyle!=="independent"&&coupleScore(a,b)>0?"Gợi ý hai bộ đồ có bảng màu tương thích.":""}else recommendation={[mode]:suggest(mode)};render()}
// Lookbook uses the real local wardrobe images. It never generates or stores
// a substitute garment, and the mannequin is a neutral sizing-independent guide.
const lookbookColorCache=new Map();
function lookbookSlot(i){
 const c=i.category,label=String(db.categories.find(x=>x.code===c)?.name||"").toLowerCase();
 if(c==="Khoac"||/khoác|blazer|jacket|cardigan/.test(label))return "outer";
 if(c==="Dam"||/đầm|dress/.test(label))return "dress";
 if(c==="Quan"||c==="Vay"||/quần|chân váy|skirt|pants/.test(label))return "bottom";
 if(c==="Ao"||/áo|shirt|top/.test(label))return "top";
 if(["Giay","Dep"].includes(c)||/giày|dép|shoe|sandal/.test(label))return "shoes";
 if(c==="Tui"||/túi|bag/.test(label))return "bag";
 return "accessory";
}
function lookbookItems(ids){return [...new Set(ids||[])].map(id=>db.items.find(i=>i.id===id)).filter(Boolean)}
function lookbookHasPhoto(i){return /^data:image\/(jpeg|png|webp);base64,/.test(i?.photo||"")}
function lookbookCutout(i){return /^data:image\/(png|webp);base64,/.test(i?.photo||"")}
function lookbookLayers(items){
 const group={};for(const i of items)if(lookbookHasPhoto(i)){const slot=lookbookSlot(i);(group[slot]??=[]).push(i)}
 const layers=[];const add=(slot,i)=>{if(i)layers.push({slot,item:i})};
 if(group.dress?.length){add("dress",group.dress[0])}else{add("bottom",group.bottom?.[0]);add("top",group.top?.[0]);if(!group.outer?.length)add("outer",group.top?.[1])}
 add("outer",group.outer?.[0]);add("shoes",group.shoes?.[0]);add("bag",group.bag?.[0]);add("accessory",group.accessory?.[0]);
 return layers;
}
function lookbookMetaColor(i){const v=String(i.color||"").trim();return /^#[\da-f]{6}$/i.test(v)?v.toLowerCase():colorHex[colorKey(v)]||""}
function lookbookPaletteColor(colors){return [...new Set(colors.filter(c=>/^#[\da-f]{6}$/i.test(c)))].slice(0,8)}
function lookbookTone(items){
 const keys=items.map(i=>colorKey(i.color));
 return keys.includes("green")?"sage":keys.includes("navy")||keys.includes("blue")?"slate":"oak";
}
function lookbookPaletteMarkup(colors){
 const unique=lookbookPaletteColor(colors);
 return unique.length?unique.map(c=>'<span class="lookbook-swatch" style="--swatch:'+c+'" title="'+c.toUpperCase()+'" aria-label="Màu '+c.toUpperCase()+'"></span>').join(""):'<small>Chưa có thông tin màu</small>';
}
function lookbookComponent(person,ids,editable=false,showOwner=true){
 const items=lookbookItems(ids),layers=lookbookLayers(items);
 if(!items.length)return '<section class="lookbook-empty">'+(showOwner?'<h3>'+esc(names[person]||person)+'</h3>':'')+'<div class="empty">'+hanger+'<strong>Chưa chọn trang phục</strong><p>Chọn món đồ để xem toàn bộ outfit.</p></div></section>';
 const main=layers.filter(x=>["top","bottom","dress","outer"].includes(x.slot)),mannequin=(main.some(x=>x.slot==="dress")||main.some(x=>x.slot==="bottom")&&main.some(x=>x.slot==="top"||x.slot==="outer"))&&main.every(x=>lookbookCutout(x.item));
 const missing=items.filter(i=>!lookbookHasPhoto(i)).length,extra=items.filter(i=>lookbookHasPhoto(i)&&!layers.some(l=>l.item.id===i.id)).length;
 const raw=layers.some(l=>!lookbookCutout(l.item));
 const layerMarkup=layers.map(({slot,item})=>'<div class="lookbook-layer lookbook-'+slot+(lookbookCutout(item)?'':' lookbook-opaque')+'">'+photo(item,"lookbook-layer-photo")+'</div>').join("");
 const parts=items.map(i=>{
  const color=lookbookMetaColor(i),category=db.categories.find(c=>c.code===i.category)?.name||i.category;
  return '<div class="lookbook-piece" data-id="'+esc(i.id)+'"><div class="lookbook-piece-image">'+photo(i,"lookbook-thumb")+(editable?'<button type="button" class="lookbook-remove" aria-label="Bỏ '+esc(i.name)+' khỏi bộ đồ" data-owner="'+esc(person)+'" data-id="'+esc(i.id)+'" onclick="removeStudioPick(this.dataset.owner,this.dataset.id)">'+gi("close")+'</button>':'')+'</div><div class="lookbook-piece-name"><i class="lookbook-piece-color" '+(color?'style="--swatch:'+color+'"':'hidden')+' title="'+esc(i.color||"Màu từ ảnh")+'"></i><div><b>'+esc(i.name)+'</b><small>'+esc(category)+(isStored(i)?" · Đã cất":"")+'</small></div></div>'+'</div>';
 }).join("");
 return '<section class="lookbook-group" data-lookbook="1">'+(showOwner?'<div class="lookbook-title"><h3>'+esc(names[person]||person)+'</h3><small>'+items.length+' món</small></div>':'')+'<div class="lookbook-board lookbook-'+lookbookTone(items)+'"><div class="lookbook-visual"><div class="lookbook-figure'+(mannequin?' has-mannequin':'')+'">'+(mannequin?'<div class="lookbook-mannequin" aria-hidden="true"></div>':'')+(layers.length?layerMarkup:'<div class="lookbook-no-photo">'+hanger+'<small>Thêm ảnh từng món để xem outfit</small></div>')+'</div><div class="lookbook-caption">Mô phỏng 2D</div></div><div class="lookbook-side"><div class="lookbook-palette-label">Bảng màu</div><div class="lookbook-palette" aria-label="Bảng màu outfit">'+lookbookPaletteMarkup(items.map(lookbookMetaColor))+'</div><div class="lookbook-pieces">'+parts+'</div></div></div>'+(raw||missing||extra?'<small class="lookbook-note">'+(raw?'Tách nền ảnh trong Tủ đồ để ghép trang phục tự nhiên hơn. ':'')+(missing?missing+' món chưa có ảnh. ':'')+(extra?extra+' món cùng nhóm xem ở danh sách bên phải.':'')+'</small>':'<small class="lookbook-note">'+(mannequin?'Ảnh trang phục thật trên ma-nơ-canh tham chiếu, không mô phỏng độ vừa vặn.':'Mô phỏng từ ảnh trang phục, không phải ảnh thử đồ.')+'</small>')+'</section>';
}
function lookbookGroups(groups,editable=false){return '<div class="lookbook-groups'+(groups.length>1?' lookbook-couple':'')+'">'+groups.map(([p,ids])=>lookbookComponent(p,ids,editable,true)).join("")+'</div>'}
// Dominant colour from opaque pixels in a transparent cutout; never guess a
// colour from an opaque background photo. The existing metadata is the fallback.
function lookbookDominant(rgba){
 const hist=new Map();let solid=0,transparent=0;
 for(let i=0;i<rgba.length;i+=4){const a=rgba[i+3];if(a<30){transparent++;continue}if(a<190)continue;solid++;const r=rgba[i],g=rgba[i+1],b=rgba[i+2];const key=(r>>4)*256+(g>>4)*16+(b>>4);let v=hist.get(key);if(!v)hist.set(key,v=[0,0,0,0]);v[0]++;v[1]+=r;v[2]+=g;v[3]+=b}
 if(solid<12||transparent<rgba.length/4*.035)return "";
 const best=[...hist.values()].sort((a,b)=>b[0]-a[0])[0];if(!best)return "";
 return "#"+best.slice(1).map(n=>Math.round(n/best[0]).toString(16).padStart(2,"0")).join("");
}
async function lookbookImageColor(i){
 const fallback=lookbookMetaColor(i);if(!lookbookCutout(i)||typeof Image==="undefined")return fallback;
 const src=i.photo;if(lookbookColorCache.has(src))return (await lookbookColorCache.get(src))||fallback;
 const task=(async()=>{try{const im=new Image();im.src=src;await im.decode();const c=document.createElement("canvas");c.width=40;c.height=40;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,40,40);return lookbookDominant(g.getImageData(0,0,40,40).data)}catch{return ""}})();
 lookbookColorCache.set(src,task);if(lookbookColorCache.size>80)lookbookColorCache.delete(lookbookColorCache.keys().next().value);return (await task)||fallback;
}
function hydrateLookbooks(root){
 if(!root?.querySelectorAll)return;
 for(const group of root.querySelectorAll("[data-lookbook]")){
  const rows=Array.from(group.querySelectorAll(".lookbook-piece"));
  Promise.all(rows.map(async row=>{const i=db.items.find(x=>x.id===row.dataset.id);if(!i)return "";const c=await lookbookImageColor(i);if(c&&row.isConnected){const sw=row.querySelector(".lookbook-piece-color");if(sw){sw.hidden=false;sw.style.setProperty("--swatch",c);sw.title=c.toUpperCase()}}return c})).then(colors=>{if(!group.isConnected)return;const palette=group.querySelector(".lookbook-palette");if(palette)palette.innerHTML=lookbookPaletteMarkup(colors)}).catch(()=>{});
 }
}
function updateManualLookbook(form){
 const box=form.querySelector("#manualLookbook");if(!box)return;
 const people=form.dataset.mode==="Couple"?["Anh","Be"]:[form.dataset.mode],data=new FormData(form);
 box.innerHTML=lookbookGroups(people.map(p=>[p,data.getAll(p)]));hydrateLookbooks(box);
}
function recCards(){if(!recommendation)return "";return (mode==="Couple"&&coupleReason?'<div class="hero"><small>'+esc(coupleReason)+'</small></div>':"")+lookbookGroups(Object.entries(recommendation))+Object.entries(recommendation).map(([p,ids])=>(stylistReasons[p]||[]).length?'<div class="card stack">'+own(p)+(stylistReasons[p]||[]).map(t=>'<small>✧ '+esc(t)+'</small>').join("")+'</div>':"").join("")}
function home(){return '<button class="primary full" onclick="quickCapture(mode)">📷 Chụp outfit hôm nay</button><div class="hero"><h2>Chào Anh &amp; Bé &lt;3! ♡</h2><p class="muted">Hôm nay chúng mình mặc gì?</p></div>'+seg(["Couple","Anh","Be"],mode,"setMode")+'<div class="row between"><h2>✧ Outfit Today</h2><select style="width:auto" onchange="purpose=this.value;recommendation=null;render()">'+options(db.tags.filter(t=>t.active).map(t=>[t.name,t.name]),purpose)+'</select></div>'+stylistControls()+'<section class="card stack"><button class="primary full" onclick="aiStylist(this)">✧ Phối đồ bằng AI</button><small>Gửi thông tin tối đa 60 món và số lần mặc tới Cloudflare Workers AI. Không gửi ảnh hoặc giá mua.</small><div id="styleAI" role="status">'+(recommendation&&recommendation===aiChoice?esc(aiReason):"")+'</div></section>'+(recommendation?recCards():empty("Gợi ý từ tủ đồ của bạn","Tạo outfit từ item sẵn sàng và lịch sử đã lưu."))+'<div class="row"><button class="primary full" onclick="generate()">✧ '+(recommendation?"Đổi gợi ý":"Gợi ý outfit")+'</button>'+(recommendation?'<button onclick="acceptRec()">Lưu / Mặc</button><button onclick="planFromRecommendation()">Lên lịch</button>':'')+'</div><small>Gợi ý từ tủ đồ và lịch sử · nhận diện ảnh AI trong mục Chụp outfit.</small>'+storageEntry()+plannerSummary()+'<div class="stats">'+[["Tủ đồ",db.items.filter(i=>!isStored(i)).length,"closet"],["Outfits",db.outfits.length,"studio"],["Lịch sử",db.logs.length,"history"],["Thống kê","↗","stats"]].map(([t,n,p])=>'<button class="card stat" onclick="go(\''+p+'\')"><b>'+n+'</b>'+t+'</button>').join("")+'</div>'}
function acceptRec(){if(!recommendation||Object.values(recommendation).some(x=>!x.length)){alert("Cần thêm item cho mỗi người.");return}let old=structuredClone(db),group=mode==="Couple"?nextCode("Couple-Outfit"):"";for(let [p,ids] of Object.entries(recommendation))createOutfit(p,ids,"Outfit Today",purpose,"",0,true,today(),group);if(!save("Lưu Outfit Today")){db=old;return}recommendation=null;day=today();month=new Date();historyOwner=mode==="Couple"?"all":mode;go("history")}
function studio(){
 const rec=recommendation&&Object.keys(recommendation).length&&Object.values(recommendation).some(ids=>ids.length)?recommendation:null;
 const groups=rec?Object.entries(rec):[];

 return '<h2>Phối đồ</h2><div class="seg"><button class="'+(mode!=="Couple"?"active":"")+'" onclick="setStudioMode(studioPerson)">'+gi("person")+' Cá nhân</button><button class="'+(mode==="Couple"?"active":"")+'" onclick="setStudioMode(\'Couple\')">Cặp đôi</button></div>'+(mode!=="Couple"?seg(["Anh","Be"],mode,"setStudioMode"):'')+(rec?'<div class="studio-canvas lookbook-canvas">'+lookbookGroups(groups,true)+'</div>':'<div class="studio-canvas"><div class="wide empty">'+hanger+'<strong>Chọn bộ đồ của bạn</strong><p>'+ (db.items.some(usable)?"Gợi ý từ các món đang có trong tủ đồ.":"Thêm trang phục để bắt đầu phối đồ.")+'</p></div></div>')+'<div class="studio-actions"><button class="primary" '+(!rec||groups.some(([,ids])=>!ids.length)?"disabled":"")+' onclick="openStudioSave()">'+gi("bookmark")+' Lưu bộ đồ</button><button onclick="generate()">'+gi("swap")+' '+(rec?"Đổi món":"Gợi ý")+'</button></div><div class="mini-actions"><button onclick="outfitForm(mode)">'+gi("pencil")+' Thủ công</button><button onclick="quickCapture(mode)">'+gi("camera")+' Từ ảnh</button><button onclick="go(\'home\')">Gợi ý AI</button><button onclick="go(\'planner\')">'+gi("calendar")+' Lên lịch</button></div><h2>Bộ đồ đã lưu</h2>'+(db.outfits.length?db.outfits.slice(-studioLimit).reverse().map(o=>outfitRow(o,true)).join("")+(db.outfits.length>studioLimit?'<button onclick="moreStudio()">Hiện thêm outfit</button>':""):empty("Chưa có bộ đồ","Tạo bộ đồ đầu tiên của chúng mình."));
}
let studioPerson="Anh";
function setStudioMode(v){if(v!=="Couple")studioPerson=v;mode=v;recommendation=null;generate()}
function removeStudioPick(p,id){if(recommendation?.[p])recommendation={...recommendation,[p]:recommendation[p].filter(x=>x!==id)};render()}
function openStudioSave(){if(!recommendation||Object.values(recommendation).some(ids=>!ids.length))return;outfitForm(mode,false,recommendation)}
function startWithItem(id){const i=db.items.find(x=>x.id===id);if(!i||!usable(i))return;closeModal();mode=i.owner==="Chung"?studioPerson:i.owner;studioPerson=mode;page="studio";const ids=suggest(mode);recommendation={[mode]:[id,...ids.filter(x=>x!==id&&db.items.find(z=>z.id===x)?.category!==i.category)]};render();window.scrollTo(0,0)}
function createOutfit(p,ids,name,purpose,photo,rating,worn,date,group){let o={id:uid(),code:nextCode(p+"-Outfit"),owner:p,items:ids,name,purpose,photo,rating,group};db.outfits.push(o);if(worn)db.logs.push({...o,id:uid(),outfitId:o.id,date});return o}
function outfitForm(p,fromPhoto=false,initial=null){draftPhoto="";let people=p==="Couple"?["Anh","Be"]:[p];show(head(p==="Couple"?"Phối đồ đôi":"Phối đồ cho "+names[p])+'<form data-mode="'+esc(p)+'" onsubmit="storeOutfit(event,\''+p+'\')"><label>Ảnh outfit (không bắt buộc)</label><div id="preview"></div><input type="file" accept="image/*" onchange="previewFile(this)">'+(fromPhoto?'<small>Chọn item từ ảnh hoặc dùng Chụp outfit hôm nay để nhận diện.</small>':'')+'<label>Tên outfit *</label><input name="name" required value="Outfit '+esc(today())+'"><label>Mục đích</label><select name="purpose">'+options(db.tags.filter(t=>t.active).map(t=>[t.name,t.name]),purpose)+'</select>'+'<div id="manualLookbook">'+lookbookGroups(people.map(o=>[o,initial?.[o]||[]]))+'</div>'+people.map(o=>'<label>'+esc(names[o])+' · Chọn item</label><div>'+available(o).map(i=>'<div class="pick">'+photo(i,"thumb")+'<label>'+esc(i.name)+'<br><small>'+esc(i.code)+'</small></label><input aria-label="'+esc(i.name)+'" type="checkbox" name="'+o+'" value="'+i.id+'"'+(initial?.[o]?.includes(i.id)?' checked':'')+' onchange="updateManualLookbook(this.form)"></div>').join("")+'</div>').join("")+'<label>Đánh giá</label><select name="rating">'+options([0,1,2,3,4,5].map(x=>[x,x?x+" / 5":"Chưa đánh giá"]),0)+'</select><label>Ngày mặc</label><input type="date" name="date" value="'+today()+'" required><label><input type="checkbox" name="worn" '+(initial?'':'checked')+'> Ghi nhận đã mặc</label><button class="primary full" style="margin-top:12px">Xác nhận và lưu</button></form>')}
function storeOutfit(e,p){e.preventDefault();let f=new FormData(e.target),people=p==="Couple"?["Anh","Be"]:[p],selections=people.map(o=>f.getAll(o));if(f.has("worn")&&(!planDate(f.get("date"))||f.get("date")>today())){alert("Ngày mặc thực tế không được nằm trong tương lai. Hãy dùng Outfit Planner.");return}if(selections.some(x=>!x.length)){alert("Chọn ít nhất một item cho mỗi người.");return}if(new Set(selections.flat()).size!==selections.flat().length){alert("Một item dùng chung không thể mặc cho cả hai cùng lúc.");return}let old=structuredClone(db),group=p==="Couple"?nextCode("Couple-Outfit"):"";people.forEach((o,j)=>createOutfit(o,selections[j],f.get("name"),f.get("purpose"),draftPhoto,Number(f.get("rating")),f.has("worn"),f.get("date"),group));if(!save("Tạo outfit "+f.get("name"))){db=old;return}closeModal();go(f.has("worn")?"history":"studio")}
function outfitRow(o,action=false){return '<div class="card row">'+photo(o.photo?o:db.items.find(i=>i.id===o.items[0]),"thumb")+'<div style="flex:1">'+own(o.owner)+'<h3>'+esc(o.name)+'</h3><small>'+esc(o.purpose)+' · '+esc(o.code)+'</small><br><small>'+o.items.length+' items '+(o.rating?"· "+"★".repeat(o.rating):"")+'</small></div><button class="ghost" onclick="outfitDetail(\''+o.id+'\', '+action+')">›</button></div>'}
function outfitDetail(id,fromSaved){let o=(fromSaved?db.outfits:db.logs).find(x=>x.id===id);if(!o)return;show(head(o.name)+own(o.owner)+(o.photo?photo(o):"")+'<p>'+esc(o.code)+' · '+esc(o.purpose)+'</p>'+lookbookComponent(o.owner,o.items,false,false)+'<label>Đánh giá outfit</label><select onchange="rateOutfit(\''+o.id+'\','+fromSaved+',this.value)">'+options([0,1,2,3,4,5].map(n=>[n,n?n+" / 5":"Chưa đánh giá"]),o.rating||0)+'</select>'+o.items.map(id=>{let i=db.items.find(x=>x.id===id);return '<div class="pick">'+photo(i,"thumb")+'<span>'+esc(i?.name||"Item đã xóa")+'<br><small>'+esc(i?.code||"")+(i&&isStored(i)?" · Đã cất":"")+'</small></span></div>'}).join("")+(fromSaved?'<button class="full" onclick="reclassify(\''+o.id+'\',true)">Chỉnh phân loại / item</button><button class="primary full" onclick="wearAgain(\''+id+'\')">Mặc hôm nay</button><button class="full" onclick="planFromSaved(\''+id+'\')">Lên lịch mặc</button>':'<button class="full" onclick="reclassify(\''+o.id+'\',false)">Chỉnh phân loại / item</button><button class="danger full" onclick="deleteLog(\''+id+'\')">Xóa nhật ký</button>'))}
function wearAgain(id){let o=db.outfits.find(x=>x.id===id);if(!o.items.length){alert("Hãy liên kết item trước khi mặc lại.");return}if(!o.items.every(id=>available(o.owner).some(i=>i.id===id))){alert("Một số item không sẵn sàng.");return}let old=structuredClone(db);db.logs.push({...o,id:uid(),outfitId:o.id,date:today()});if(!save("Mặc lại "+o.code)){db=old;return}day=today();month=new Date();historyOwner=o.owner;closeModal();go("history")}
function deleteLog(id){if(confirm("Xóa ghi nhận đã mặc?")){let old=structuredClone(db);db.logs=db.logs.filter(l=>l.id!==id);if(!save("Xóa nhật ký")){db=old;return}closeModal();render()}}
function changeMonth(n){month=new Date(month.getFullYear(),month.getMonth()+n,1);day=localDate(month);render()}function chooseDay(s){day=s;render()}
function history(){let y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),logs=db.logs.filter(l=>historyOwner==="all"||l.owner===historyOwner);return '<div class="row between"><h2>Lịch sử mặc đồ</h2><button onclick="go(\'planner\')">Lịch dự kiến</button></div>'+seg(["all","Anh","Be"],historyOwner,"setHistory")+'<div class="card stack"><div class="row between"><button onclick="changeMonth(-1)">‹</button><b>Tháng '+(m+1)+', '+y+'</b><button onclick="changeMonth(1)">›</button></div><div class="calendar">'+["T2","T3","T4","T5","T6","T7","CN"].map(x=>'<small>'+x+'</small>').join("")+'<span></span>'.repeat(offset)+Array.from({length:days},(_,k)=>{let d=localDate(new Date(y,m,k+1)),owners=[...new Set(logs.filter(l=>l.date===d).map(l=>l.owner))];return '<button class="'+(d===day?"active":"")+'" onclick="chooseDay(\''+d+'\')">'+(k+1)+'<div class="dots">'+owners.map(o=>'<i class="dot '+o+'"></i>').join("")+'</div></button>'}).join("")+'</div><div class="row">'+own("Anh")+own("Be")+'</div></div><h3>Nhật ký ngày '+esc(day.split("-").reverse().join("/"))+'</h3>'+(logs.some(l=>l.date===day)?logs.filter(l=>l.date===day).map(o=>outfitRow(o)).join(""):empty("Chưa có nhật ký","Chọn ngày khác hoặc ghi nhận outfit mới."))}
function stats(){return advancedStats()}
function storageSummary(){let bytes=new Blob([JSON.stringify(db)]).size;return '<div class="card stack"><h3>Dung lượng dữ liệu</h3><small>'+(bytes/1024/1024).toFixed(2)+' MiB · bao gồm ảnh, lịch sử và dữ liệu AI</small>'+(bytes>1500000?'<small>Cần sao lưu. Bản cloud dự kiến giới hạn 1.8 MB mỗi snapshot.</small>':"")+'</div>'}
const closetVersion="1.0.0-rc.13"
function updatePanel(){
 show(head("Cập nhật ứng dụng")+'<div class="stack"><p>Phiên bản hiện tại <b>'+closetVersion+'</b></p><small id="updateNote" aria-live="polite"></small><button class="primary full" style="display:none" id="updateApply">Tải giao diện mới</button><button id="updateCheck" onclick="checkAppUpdate()">Kiểm tra cập nhật</button><small>Ảnh và dữ liệu đã lưu trên thiết bị được giữ nguyên.</small></div>')
 checkAppUpdate()
}
function versionParts(v){
 const m=typeof v==="string"&&/^(\d{1,8})\.(\d{1,8})\.(\d{1,8})(?:-rc\.(\d{1,8}))?$/.exec(v)
 if(!m)throw Error("version")
 return [+m[1],+m[2],+m[3],m[4]===undefined?Infinity:+m[4]]
}
async function checkAppUpdate(){
 const note=$("#updateNote"),apply=$("#updateApply"),check=$("#updateCheck")
 if(!note||check.disabled)return
 check.disabled=true;apply.style.display="none";note.textContent="Đang kiểm tra…"
 try{
  const url=new URL("app-update.json",location.href)
  url.searchParams.set("check",Date.now())
  const res=await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error("network")
  const v=(await res.json()).interfaceVersion,a=versionParts(v),b=versionParts(closetVersion)
  const delta=a.map((x,i)=>x-b[i]).find(x=>x)||0
  note.textContent=delta>0?"Có phiên bản mới "+v+".":delta<0?"Máy đang dùng bản mới hơn bản công bố.":"Bạn đang dùng phiên bản mới nhất."
  if(delta<0)return
  apply.textContent=delta?"Tải giao diện mới":"Tải lại giao diện"
  apply.style.display="block"
  apply.onclick=async()=>{
   if(typeof syncBusy!=="undefined"&&syncBusy){note.textContent="Đang đồng bộ. Hãy thử lại sau khi hoàn tất.";return}
   apply.disabled=check.disabled=true
   try{
    note.textContent="Đang tải giao diện…"
    const next=new URL(location.href)
    next.searchParams.set("shun-update",Date.now().toString(36))
    const page=await fetch(next,{cache:"reload"})
    if(!page.ok||page.redirected||!(await page.text()).includes("Shun Closet"))throw Error("page")
    const script=await fetch(new URL("app.js",next),{cache:"reload"})
    if(!script.ok||!(await script.text()).includes('const closetVersion="'+v+'"'))throw Error("pending")
    location.replace(next.href)
   }catch{note.textContent="Chưa tải được bản cập nhật. Hãy kiểm tra kết nối và thử lại.";apply.disabled=check.disabled=false}
  }
 }catch{note.textContent="Không kiểm tra được phiên bản. Hãy kiểm tra kết nối và thử lại."}
 finally{check.disabled=false}
}
function settings(){return '<h2>Cài đặt</h2>'+(typeof HOSTED!=="undefined"&&HOSTED?'<button class="card row between" onclick="pinSettings()">Đăng nhập bằng mã PIN <small>›</small></button>':"")+'<button class="card row between" onclick="go(\'stats\')">Thống kê phong cách <small>›</small></button><button class="card row between" onclick="go(\'home\')">Gợi ý trang phục hôm nay <small>›</small></button><div class="card row between"><div><h3>Anh &amp; Bé &lt;3</h3><small>Our wardrobe. Our style. Our story.</small></div>♡</div>'+[["Quản lý loại trang phục","categories"],["Quản lý phân loại & thẻ","tags"]].map(([t,k])=>'<button class="card row between" onclick="manage(\''+k+'\')">'+t+' <small>'+db[k].length+' mục ›</small></button>').join("")+(typeof cloudCard==='function'?cloudCard():'')+storageSummary()+'<div class="card stack"><h3>Sao lưu & khôi phục</h3><small>Dữ liệu lưu trong trình duyệt; đồng bộ cloud là tùy chọn.</small><button onclick="backup()">Xuất bản sao JSON</button><label>Khôi phục từ JSON (thay toàn bộ dữ liệu)</label><input type="file" accept=".json,application/json" onchange="restore(this)"></div><button class="card row between" onclick="audit()">Audit Trail <small>'+db.audit.length+' sự kiện ›</small></button><button class="card row between" onclick="updatePanel()">Cập nhật ứng dụng <small>v'+closetVersion+' ›</small></button><div class="card"><h3>Shun Closet v'+closetVersion+'</h3><small>Tủ đồ riêng tư · Không gửi ảnh cá nhân lên GitHub.</small></div>'}
function manage(k){show(head(k==="categories"?"Loại trang phục":"Phân loại & thẻ")+'<div class="stack">'+db[k].map((t,j)=>'<div class="row between"><span>'+esc(t.name)+(t.code?' <small>'+esc(t.code)+'</small>':'')+'</span><div class="row"><button onclick="renameTag(\''+k+'\','+j+')">Sửa</button><button onclick="toggleTag(\''+k+'\','+j+')">'+(t.active?"Bật":"Tắt")+'</button></div></div>').join("")+'<button class="primary" onclick="addTag(\''+k+'\')">+ Thêm danh mục</button></div>')}
function toggleTag(k,j){db[k][j].active=!db[k][j].active;save("Bật/tắt "+db[k][j].name);render();manage(k)}
function renameTag(k,j){let t=db[k][j],n=prompt("Tên mới",t.name)?.trim();if(!n||db[k].some((x,i)=>i!==j&&x.name===n))return;if(k==="tags"){db.items.forEach(i=>i.tags=i.tags.map(x=>x===t.name?n:x));db.outfits.forEach(o=>{if(o.purpose===t.name)o.purpose=n});db.logs.forEach(o=>{if(o.purpose===t.name)o.purpose=n})}t.name=n;save("Đổi tên danh mục "+n);render();manage(k)}
function addTag(k){let n=prompt("Tên danh mục mới")?.trim();if(!n||db[k].some(t=>t.name===n))return;let t={name:n,active:true};if(k==="categories"){let c=prompt("Mã loại, không dấu, ví dụ Mu")?.trim();if(!c||!/^[A-Za-z0-9]{1,16}$/.test(c)||db[k].some(x=>x.code.toLowerCase()===c.toLowerCase())){alert("Mã không hợp lệ hoặc đã tồn tại.");return}t.code=c}db[k].push(t);save("Thêm danh mục "+n);render();manage(k)}
function audit(){show(head("Audit Trail")+(db.audit.length?db.audit.map(a=>'<div class="pick"><div><b>'+esc(a.action)+'</b><br><small>'+esc(new Date(a.time).toLocaleString("vi-VN"))+'</small></div></div>').join(""):"<p>Chưa có thay đổi.</p>"))}
function backup(){let url=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="ShunCloset-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function restore(el){try{let x=JSON.parse(await el.files[0].text());if(!["items","outfits","logs","categories","tags","audit"].every(k=>Array.isArray(x[k]))||!x.counters||typeof x.counters!=="object"||!x.items.every(i=>typeof i.id==="string"&&/^[\w-]+$/.test(i.id)&&Array.isArray(i.tags))||!x.outfits.concat(x.logs).every(o=>typeof o.id==="string"&&/^[\w-]+$/.test(o.id)&&Array.isArray(o.items))||!x.categories.every(c=>typeof c.code==="string"&&/^[A-Za-z0-9]+$/.test(c.code)))throw Error();if(!confirm("Thay toàn bộ dữ liệu hiện tại bằng bản sao?"))return;normalizeCloset(x);let old=db;db=x;for(let [k,v] of Object.entries(old.counters))db.counters[k]=Math.max(Number(db.counters[k]||0),Number(v)||0);if(!save("Khôi phục dữ liệu"))db=old;render()}catch{alert("Bản sao không hợp lệ.")}}

let captureOwner="Anh",capturePurpose="",capturePhoto="",captureBusy=false,captureChoices={},captureSide="Anh",captureTags=[],captureToken=0,capturePending=[],captureScores={},captureEngine="color",captureRating=0,captureName="",captureMessage="";
const purposes=["Mặc ở nhà","Đi làm","Đi chơi","Sự kiện","Thể thao","Du lịch","Hẹn hò","Dự tiệc","Đi ngủ"];
function quickCapture(p){captureToken++;stopVision();captureRefs={};captureOwner=["Anh","Be","Couple"].includes(p)?p:"Anh";captureSide="Anh";capturePurpose="";capturePhoto="";captureChoices={Anh:[],Be:[]};captureTags=[];capturePending=[];captureScores={};captureEngine="color";captureRating=0;captureName="";captureMessage="";captureBusy=false;captureView()}
function captureView(){show(head("Chụp outfit hôm nay")+'<div class="stack"><p class="muted">Chụp toàn thân, chọn người mặc, kiểm tra item và phân loại trước khi lưu.</p>'+seg(["Anh","Be","Couple"],captureOwner,"captureSetOwner")+(captureOwner==="Couple"?'<label>Vị trí người bên trái ảnh</label>'+seg(["Anh","Be"],captureSide,"captureSetSide"):"")+'<div id="capturePreview">'+(capturePhoto?photo({photo:capturePhoto}):'<div class="photoUpload">📷<br>Chụp ảnh outfit</div>')+'</div><label class="tag" style="display:block;text-align:center;cursor:pointer">📷 Mở camera<input type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;opacity:0" onchange="captureRead(this)"></label><label class="tag" style="display:block;text-align:center;cursor:pointer">Chọn ảnh từ thư viện<input type="file" accept="image/*" style="position:absolute;width:1px;opacity:0" onchange="captureRead(this)"></label><div id="captureResult"></div></div>');captureResult()}
function captureSetOwner(p){if(capturePending.length&&!confirm("Bỏ item mới chưa lưu khi đổi người mặc?"))return;captureToken++;stopVision();captureRefs={};captureScores={};captureEngine="color";captureBusy=false;capturePending=[];captureOwner=p;captureChoices={Anh:[],Be:[]};capturePurpose="";captureTags=[];captureView();if(capturePhoto)captureAnalyze()}
function captureSetSide(p){if(capturePending.length&&!confirm("Bỏ item mới chưa lưu khi đổi vị trí?"))return;captureToken++;stopVision();captureRefs={};captureScores={};captureEngine="color";captureBusy=false;capturePending=[];captureSide=p;captureView();if(capturePhoto)captureAnalyze()}
async function captureRead(el){let f=el.files[0];if(!f)return;const t=++captureToken;try{let img=await imageData(f);if(t!==captureToken)return;stopVision();capturePhoto=img;captureRefs={};capturePending=[];captureScores={};captureEngine="color";captureMessage="";captureView();await captureAnalyze()}catch(e){alert("Không đọc được ảnh. Hãy chọn JPEG hoặc PNG.")}}
function captureHistogram(src,box){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{try{let c=document.createElement("canvas");c.width=c.height=48;let x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,im.width*box[0],im.height*box[1],im.width*box[2],im.height*box[3],0,0,48,48);let d=x.getImageData(0,0,48,48).data,h=new Array(14).fill(0),n=0;for(let j=0;j<d.length;j+=4){let r=d[j]/255,g=d[j+1]/255,b=d[j+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),delta=hi-lo,k;if(hi<.22)k=0;else if(delta<.10)k=hi>.82?2:1;else{let hue=(hi===r?(g-b)/delta:hi===g?2+(b-r)/delta:4+(r-g)/delta)*60;hue=(hue+360)%360;k=3+Math.min(10,Math.floor(hue/33));}h[k]++;n++}resolve(h.map(v=>v/n))}catch(e){reject(e)}};im.onerror=reject;im.src=src})}
function captureSimilarity(a,b){return a.reduce((n,v,j)=>n+Math.min(v,b[j]),0)}
async function captureAnalyze(){let token=++captureToken;captureBusy=true;captureResult();let picks={Anh:[],Be:[]};try{let people=captureOwner==="Couple"?["Anh","Be"]:[captureOwner],used=new Set();for(let p of people){let left=captureOwner==="Couple"?(p===captureSide?.04:.54):.30,w=captureOwner==="Couple"?.42:.40;for(let [cats,y,h] of [[["Ao","Khoac"],.23,.29],[["Quan","Vay"],.51,.31]]){let region=await captureHistogram(capturePhoto,[left,y,w,h]),candidates=available(p).filter(i=>cats.includes(i.category)&&i.photo&&!used.has(i.id));let ranked=(await Promise.all(candidates.map(async i=>{try{return {id:i.id,score:captureSimilarity(region,await captureHistogram(i.photo,[.22,.18,.56,.64]))}}catch{return {id:i.id,score:0}}}))).sort((a,b)=>b.score-a.score);if(ranked[0]?.score>=.44){picks[p].push(ranked[0].id);used.add(ranked[0].id)}}}if(token!==captureToken)return;captureChoices=picks;captureInfer()}catch(e){if(token!==captureToken)return;captureChoices=picks;captureInfer()}finally{if(token===captureToken){captureBusy=false;captureResult()}}}
function captureInfer(){let ids=Object.values(captureChoices).flat(),scores={};db.items.concat(capturePending).filter(i=>ids.includes(i.id)).forEach(i=>i.tags.forEach(t=>{if(db.tags.some(x=>x.active&&x.name===t))scores[t]=(scores[t]||0)+1}));captureTags=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]);capturePurpose=captureTags.find(t=>purposes.includes(t))||""}
function captureToggle(p,id,checked){captureChoices[p]=checked?[...new Set([...captureChoices[p],id])]:captureChoices[p].filter(x=>x!==id);if(checked&&captureOwner==="Couple"){let other=p==="Anh"?"Be":"Anh";captureChoices[other]=captureChoices[other].filter(x=>x!==id)}captureInfer();captureResult()}
function captureResult(){let el=$("#captureResult");if(!el)return;if(captureBusy){el.innerHTML='<p id="visionProgress" class="muted">'+esc(captureEngine==="ai"?"Đang tải mô hình hoặc phân tích ảnh…":"Đang đối chiếu màu sắc ảnh với tủ đồ…")+'</p><button onclick="cancelCaptureAnalysis()">Dừng phân tích</button>';return}if(!capturePhoto){el.innerHTML="";return}let people=captureOwner==="Couple"?["Anh","Be"]:[captureOwner];el.innerHTML='<div class="stack"><div class="hero"><h3>Gợi ý nhận diện & phân loại</h3><small>'+esc(captureEngine==="ai"?"CLIP · đối chiếu đặc trưng ảnh, không phải xác suất chính xác.":"Đối chiếu màu sắc và vùng áo/quần; cần xác nhận.")+'</small><p class="muted">'+esc(captureMessage)+'</p><button onclick="captureAI()">✧ Nhận diện AI nâng cao</button><small style="display:block">Lần đầu cần Internet để tải mô hình. Ảnh được xử lý trên thiết bị.</small></div>'+people.map(p=>{let items=available(p).concat(capturePending.filter(i=>i.owner===p));items.sort((a,b)=>Number(captureChoices[p].includes(b.id))-Number(captureChoices[p].includes(a.id))+(captureScores[b.id]||0)-(captureScores[a.id]||0));return '<div><h3>'+own(p)+'</h3>'+items.map(i=>'<label class="pick">'+photo(i,"thumb")+'<span style="flex:1">'+esc(i.name)+'<br><small>'+esc(i.code||"Item mới · cấp mã khi lưu")+'</small>'+(captureScores[i.id]!=null?'<br><small>Độ tương đồng '+Math.round(captureScores[i.id]*100)+'/100</small>':'')+'</span><input type="checkbox" '+(captureChoices[p].includes(i.id)?"checked":"")+' onchange="captureToggle(\''+p+'\',\''+i.id+'\',this.checked)"></label>').join("")+'<button class="full" onclick="captureNewForm(\''+p+'\')">+ Thêm item chưa có từ ảnh</button></div>'}).join("")+'<label>Tên outfit</label><input value="'+esc(captureName)+'" placeholder="Outfit '+today()+'" oninput="captureName=this.value"><label>Mục đích sử dụng</label><select onchange="capturePurpose=this.value"><option value="">Chưa phân loại</option>'+options(db.tags.filter(t=>t.active).map(t=>[t.name,t.name]),capturePurpose)+'</select><div>'+captureTags.map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div><label>Đánh giá outfit</label><select onchange="captureRating=Number(this.value)">'+options([0,1,2,3,4,5].map(x=>[x,x?x+" / 5":"Chưa đánh giá"]),captureRating)+'</select><button class="primary full" onclick="captureSave()">✓ Xác nhận và lưu hôm nay</button><small>Nếu chưa có item khớp, vẫn có thể lưu ảnh nhật ký để phân loại sau.</small></div>'}
function captureSave(){if(!capturePhoto||captureBusy)return;let people=captureOwner==="Couple"?["Anh","Be"]:[captureOwner];if(people.some(p=>!captureChoices[p].length)&&!confirm("Một số outfit chưa có item liên kết. Lưu ảnh nhật ký trước?"))return;let old=structuredClone(db),group=captureOwner==="Couple"?nextCode("Couple-Outfit"):"";for(let i of capturePending.filter(i=>people.some(p=>captureChoices[p].includes(i.id)))){i.code=nextCode(i.owner+"-"+i.category);db.items.push({...i});db.audit.unshift({time:new Date().toISOString(),action:"Thêm item từ outfit "+i.code})}for(let p of people){let o=createOutfit(p,[...captureChoices[p]],captureName.trim()||"Outfit "+today(),capturePurpose||"Chưa phân loại",capturePhoto,captureRating,true,today(),group);o.tags=[...new Set(db.items.filter(i=>captureChoices[p].includes(i.id)).flatMap(i=>i.tags))].filter(t=>db.tags.some(x=>x.active&&x.name===t));let log=db.logs.at(-1);log.tags=[...o.tags];for(let i of db.items.filter(i=>o.items.includes(i.id))){let v=captureRefs[p]?.[i.category];if(v&&captureEngine==="ai"){i.visionRefs=[...(i.visionRefs||[]),v].slice(-3)}}}if(!save("Chụp outfit hôm nay")){db=old;return}captureToken++;closeModal();month=new Date();day=today();historyOwner=captureOwner==="Couple"?"all":captureOwner;go("history")}


function reclassify(id,saved){let o=(saved?db.outfits:db.logs).find(x=>x.id===id);if(!o)return;show(head("Chỉnh phân loại outfit")+'<form onsubmit="applyReclassify(event,\''+id+'\','+saved+')"><label>Mục đích sử dụng</label><select name="purpose">'+options([["Chưa phân loại","Chưa phân loại"],...db.tags.filter(t=>t.active||t.name===o.purpose).map(t=>[t.name,t.name])],o.purpose)+'</select><label>Item trong tủ đồ</label>'+db.items.filter(i=>i.owner===o.owner||i.owner==="Chung"||o.items.includes(i.id)).map(i=>'<label class="pick">'+photo(i,"thumb")+'<span style="flex:1">'+esc(i.name)+'<br><small>'+esc(i.code)+'</small></span><input type="checkbox" name="items" value="'+i.id+'" '+(o.items.includes(i.id)?"checked":"")+'></label>').join("")+'<button class="primary full" style="margin-top:12px">Lưu thay đổi</button></form>')}
function applyReclassify(e,id,saved){e.preventDefault();let o=(saved?db.outfits:db.logs).find(x=>x.id===id),f=new FormData(e.target),items=f.getAll("items"),p=f.get("purpose"),old=structuredClone(db),tags=[...new Set(db.items.filter(i=>items.includes(i.id)).flatMap(i=>i.tags))];Object.assign(o,{items,purpose:p,tags});if(!saved){let linked=db.outfits.find(x=>x.id===o.outfitId);if(linked&&!linked.items.length)Object.assign(linked,{items:[...items],purpose:p,tags:[...tags]})}if(!save("Chỉnh phân loại "+o.code)){db=old;return}closeModal();render()}


let visionWorker=null,visionSeq=0,visionRequests=new Map(),visionCache=new Map(),captureRefs={},captureNewOwner="Anh",captureCropPhoto="",cropVersion=0;
function stopVision(){if(visionWorker)visionWorker.terminate();visionWorker=null;for(let p of visionRequests.values()){clearTimeout(p.timer);p.reject(Error("Đã dừng"))}visionRequests.clear()}
function visionVector(src){if(visionCache.has(src))return Promise.resolve(visionCache.get(src));if(!visionWorker){visionWorker=new Worker("./vision-worker.js",{type:"module"});visionWorker.onmessage=e=>{let m=e.data;if(m.type==="progress"){let el=$("#visionProgress");if(el)el.textContent="Đang tải mô hình "+(Number.isFinite(m.percent)?Math.round(m.percent)+"%":"…");return}let p=visionRequests.get(m.id);if(!p)return;clearTimeout(p.timer);visionRequests.delete(m.id);if(m.error)p.reject(Error(m.error));else p.resolve(m.vector)};visionWorker.onerror=()=>stopVision()}return new Promise((resolve,reject)=>{let id=++visionSeq,timer=setTimeout(()=>{stopVision()},180000);visionRequests.set(id,{resolve,reject,timer});visionWorker.postMessage({id,src})}).then(v=>{if(visionCache.size>=150)visionCache.delete(visionCache.keys().next().value);visionCache.set(src,v);return v})}
function cropBox(p,cat){let x=captureOwner==="Couple"?(p===captureSide?.05:.55):.25,w=captureOwner==="Couple"?.4:.5;let region=cat==="Dam"?[.22,.63]:["Quan","Vay"].includes(cat)?[.49,.34]:["Giay","Dep"].includes(cat)?[.82,.17]:[.20,.32];return [x,region[0],w,region[1]]}
function cropImage(src,box){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>{try{let c=document.createElement("canvas"),w=Math.max(1,i.width*box[2]),h=Math.max(1,i.height*box[3]),scale=Math.min(1,500/Math.max(w,h));c.width=Math.round(w*scale)||1;c.height=Math.round(h*scale)||1;c.getContext("2d").drawImage(i,i.width*box[0],i.height*box[1],w,h,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.85))}catch(e){reject(e)}};i.onerror=reject;i.src=src})}
function cosine(a,b){return a.length===b.length?a.reduce((n,v,j)=>n+v*b[j],0):0}
function cancelCaptureAnalysis(){captureToken++;stopVision();captureBusy=false;captureEngine="color";captureMessage="Đã dừng. Có thể chọn item thủ công.";captureResult()}
async function captureAI(){if(captureBusy||!capturePhoto)return;if(capturePending.length){alert("Hãy lưu outfit hoặc bỏ các item mới trước khi phân tích lại.");return}let token=++captureToken,prev=structuredClone(captureChoices);captureBusy=true;captureEngine="ai";captureScores={};captureRefs={};captureMessage="";captureResult();let picks={Anh:[],Be:[]},used=new Set();try{for(let p of captureOwner==="Couple"?["Anh","Be"]:[captureOwner]){captureRefs[p]={};for(let cats of [["Ao","Khoac"],["Quan","Vay"]]){let candidates=available(p).filter(i=>cats.includes(i.category)&&i.photo&&!used.has(i.id));if(!candidates.length)continue;let crop=await cropImage(capturePhoto,cropBox(p,cats[0])),v=await visionVector(crop);if(token!==captureToken)return;cats.forEach(c=>captureRefs[p][c]=v);let ranked=[];for(let i of candidates){if(token!==captureToken)return;let ref=await visionVector(i.photo),score=Math.max(cosine(v,ref),...(i.visionRefs||[]).filter(a=>Array.isArray(a)&&a.length===512).map(a=>cosine(v,a)));score=Math.max(0,Math.min(1,score));captureScores[i.id]=score;ranked.push({id:i.id,score});let el=$("#visionProgress");if(el)el.textContent="Đang đối chiếu "+i.code+"…"}ranked.sort((a,b)=>b.score-a.score);if(ranked[0]?.score>=.72&&(!ranked[1]||ranked[0].score-ranked[1].score>=.025)){picks[p].push(ranked[0].id);used.add(ranked[0].id)}}}if(token!==captureToken)return;captureChoices=picks;captureInfer();captureMessage="Đã phân tích. Các kết quả gần giống nhau không được chọn tự động; hãy xác nhận."; }catch(e){if(token!==captureToken)return;captureChoices=prev;captureEngine="color";captureRefs={};captureScores={};captureMessage="Không tải hoặc chạy được mô hình AI trên thiết bị này. Giữ gợi ý trước đó."; }finally{if(token===captureToken){captureBusy=false;captureResult()}}}
function captureNewForm(p){cancelRemoval();captureNewOwner=p;captureCropPhoto="";captureOriginalPhoto="";show(head("Thêm item từ ảnh outfit")+'<form id="captureNew" onsubmit="captureNewSave(event)"><p class="muted">Chọn loại trước, sau đó căn trang phục vào khung. Item chỉ được cấp mã khi lưu outfit.</p><label>Loại trang phục</label><select name="category" onchange="presetCrop()">'+options(db.categories.filter(c=>c.active).map(c=>[c.code,c.name]),"Ao")+'</select><div id="cropPreview"></div>'+backgroundControls()+'<div class="card stack"><button type="button" onclick="identifyItem(this)">✧ Nhận diện món đồ bằng AI</button><small>Khi bấm, vùng ảnh đã chọn và danh mục sẽ được gửi tới Cloudflare Workers AI. Bạn chọn có áp dụng hay không.</small><div class="itemAI stack" role="status"></div></div><label>Tên item *</label><input name="name" required maxlength="100"><label>Màu sắc</label><input name="color"><label>Phân loại</label><div class="row wrap">'+db.tags.filter(t=>t.active).map(t=>'<label class="tag"><input type="checkbox" name="tags" value="'+esc(t.name)+'" '+(captureTags.includes(t.name)?"checked":"")+'> '+esc(t.name)+'</label>').join("")+'</div><div class="row"><button type="button" onclick="captureView()">Hủy</button><button class="primary full">Thêm vào outfit</button></div></form>');presetCrop()}
function gestureCrop(host,src,initial,onChange){
 const img=new Image(),clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 let w,h,x,y,z,min,base,dirty=false
 const pts=new Map()
 host.innerHTML='<div class="cropFrame"><canvas aria-label="Kéo và thu phóng ảnh" tabindex="0"></canvas></div><div class="cropBar"><button type="button" data-minus aria-label="Thu nhỏ">−</button><output></output><button type="button" data-plus aria-label="Phóng to">＋</button><button type="button" data-reset>Đặt lại</button></div><small>Kéo ảnh để chọn vùng. Chụm hoặc mở hai ngón để thu phóng.</small>'
 const q=k=>host.querySelector(k),c=q('canvas'),g=c.getContext('2d')
 function commit(){
  if(!dirty)return
  dirty=false
  if(!initial&&z===min){onChange(src);return}
  const out=document.createElement('canvas'),scale=Math.min(1,640/Math.max(w,h))
  out.width=Math.max(1,Math.round(w*scale));out.height=Math.max(1,Math.round(h*scale))
  out.getContext('2d').drawImage(c,0,0,out.width,out.height)
  onChange(out.toDataURL(/^data:image\/(png|webp);/.test(src)?'image/webp':'image/jpeg',.87))
 }
 function paint(){
  x=clamp(x,w/2/z,img.width-w/2/z);y=clamp(y,h/2/z,img.height-h/2/z)
  g.clearRect(0,0,w,h);g.drawImage(img,x-w/2/z,y-h/2/z,w/z,h/z,0,0,w,h)
  q('output').value=(z/min).toFixed(1)+'×';dirty=true
 }
 function reset(){
  const b=initial||[0,0,1,1],ratio=initial?clamp(img.width*b[2]/(img.height*b[3]),.6,1.65):img.width/img.height
  w=c.width=ratio>1?720:Math.max(1,Math.round(720*ratio));h=c.height=ratio>1?Math.max(1,Math.round(720/ratio)):720
  min=Math.max(w/img.width,h/img.height)
  z=initial?Math.max(min,Math.min(w/(img.width*b[2]),h/(img.height*b[3]))):min
  x=img.width*(b[0]+b[2]/2);y=img.height*(b[1]+b[3]/2)
  paint();commit()
 }
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w-w/2,(e.clientY-r.top)/r.height*h-h/2]}
 function frame(){
  let [a,b]=[...pts.values()];if(!a)return
  return {center:b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a,span:b?Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])):1}
 }
 function transform(factor,a=[0,0],b=a){
  if(!min)return
  const next=clamp(z*factor,min,min*10)
  x+=a[0]/z-b[0]/next;y+=a[1]/z-b[1]/next;z=next;paint()
 }
 c.onpointerdown=e=>{if(!min||pts.size>=2)return;e.preventDefault();c.setPointerCapture(e.pointerId);pts.set(e.pointerId,point(e));base=frame()}
 c.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,point(e));let now=frame();transform(now.span/base.span,base.center,now.center);base=now}
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(!pts.delete(e.pointerId))return;base=frame();if(!pts.size)commit()}
 c.addEventListener('wheel',e=>{if(!min)return;e.preventDefault();transform(Math.exp(-e.deltaY*.002),point(e));commit()},{passive:false})
 q('[data-plus]').onclick=()=>{transform(1.25);commit()}
 q('[data-minus]').onclick=()=>{transform(.8);commit()}
 q('[data-reset]').onclick=()=>{if(min)reset()}
 img.onload=()=>{if(host.isConnected&&host.querySelector('canvas')===c)reset()}
 img.onerror=()=>{if(host.contains(c))host.textContent='Ảnh không đọc được. Hãy chọn lại ảnh.'}
 img.src=src
}
function presetCrop(){
 const f=$("#captureNew");if(!f)return
 cancelRemoval();captureCropPhoto="";captureOriginalPhoto=""
 refreshBackground(f);f.querySelector('.itemAI').textContent=''
 gestureCrop($("#cropPreview"),capturePhoto,cropBox(captureNewOwner,f.elements.category.value),src=>{cancelRemoval();captureCropPhoto=src;captureOriginalPhoto="";f.querySelector('.itemAI').textContent='';refreshBackground(f)})
}
function showItemCrop(src){
 const box=$("#preview");if(!box||!src)return
 gestureCrop(box,src,null,v=>{cancelRemoval();draftPhoto=v;draftOriginalPhoto="";const info=$(".itemAI");if(info)info.textContent="";refreshBackground($("#itemForm"))})
}
// Clothing cutouts are real alpha images, not a solid replacement background.
let removalJob=null;
function backgroundControls(){return '<section class="bg-tools"><div class="row wrap"><button type="button" class="primary" data-bg-remove onclick="removeItemBackground(this)">✧ Xóa nền AI</button><button type="button" data-bg-simple onclick="removeItemBackground(this,true)">Nền trơn</button><button type="button" data-bg-original onclick="restoreItemBackground(this)" hidden>Ảnh gốc</button><button type="button" data-bg-cancel onclick="cancelRemoval()" hidden>Dừng</button></div><small class="bg-note" aria-live="polite">Chọn ảnh để tạo vật thể nền trong suốt.</small></section>'}
function bgSource(f){return f.id==="captureNew"?captureCropPhoto:draftPhoto}
function bgOriginal(f){return f.id==="captureNew"?captureOriginalPhoto:draftOriginalPhoto}
function refreshBackground(f,msg){
 if(!f)return;
 const panel=f.querySelector(".bg-tools");if(!panel)return;
 const busy=f.dataset.bgBusy==="1",has=!!bgSource(f),cut=!!bgOriginal(f);
 panel.querySelector("[data-bg-remove]").disabled=busy||!has||cut;
 panel.querySelector("[data-bg-simple]").disabled=busy||!has||cut;
 panel.querySelector("[data-bg-original]").hidden=!cut||busy;
 panel.querySelector("[data-bg-cancel]").hidden=!busy;
 for(const b of f.querySelectorAll("button:not([type]),button[type=submit]"))b.disabled=busy;
 if(msg!==undefined)panel.querySelector(".bg-note").textContent=msg;
 else if(!busy)panel.querySelector(".bg-note").textContent=cut?"Đã tách nền · Có thể khôi phục ảnh gốc.":has?"AI xử lý trên máy. Lần đầu cần tải mô hình (~45 MB).":"Chọn ảnh để tạo vật thể nền trong suốt.";
}
function showCutout(f){
 const box=f.querySelector(f.id==="captureNew"?"#cropPreview":"#preview");
 if(!box)return;
 box.innerHTML='<div class="cutout-preview">'+photo({photo:bgSource(f)})+'</div>';
}
function restoreItemBackground(btn){
 const f=btn.form,src=bgOriginal(f);if(!src)return;
 cancelRemoval();
 if(f.id==="captureNew"){captureCropPhoto=src;captureOriginalPhoto="";f.querySelector("#cropPreview").innerHTML='<div class="cutout-preview">'+photo({photo:src})+'</div><small>Đã khôi phục ảnh trước khi tách nền. Chọn lại loại hoặc căn vùng nếu cần.</small>'}
 else{draftPhoto=src;draftOriginalPhoto="";showItemCrop(src)}
 f.querySelector(".itemAI").textContent="";
 refreshBackground(f);
}
function cancelRemoval(msg){
 const j=removalJob;if(!j)return;removalJob=null;
 j.worker?.terminate();clearTimeout(j.timer);j.form.dataset.bgBusy="0";
 if(j.form.isConnected)refreshBackground(j.form,msg||"Đã dừng. Ảnh vẫn giữ nguyên.");
}
function completeRemovalJob(j,msg){
 if(removalJob!==j)return;
 removalJob=null;j.worker?.terminate();clearTimeout(j.timer);
 j.form.dataset.bgBusy="0";if(j.form.isConnected)refreshBackground(j.form,msg);
}
// Optional lightweight fallback: remove a uniform edge-connected backdrop only.
function uniformBackdrop(rgba,w,h){
 const n=w*h,points=[0,w-1,n-w,n-1,Math.floor(w/2),n-w+Math.floor(w/2),Math.floor(h/2)*w,Math.floor(h/2)*w+w-1];
 const dist=(p,q)=>Math.hypot(rgba[p*4]-rgba[q*4],rgba[p*4+1]-rgba[q*4+1],rgba[p*4+2]-rgba[q*4+2]);
 let ref=points.reduce((a,b)=>points.filter(q=>dist(q,b)<40).length>points.filter(q=>dist(q,a)<40).length?b:a,points[0]);
 if(points.filter(q=>dist(q,ref)<40).length<5)throw Error("Nền không đủ đồng nhất; hãy dùng xóa nền AI.");
 const alpha=new Uint8Array(n).fill(255),seen=new Uint8Array(n),queue=new Int32Array(n);let tail=0;
 const add=p=>{if(p<0||p>=n||seen[p])return;seen[p]=1;if(rgba[p*4+3]<15||dist(p,ref)<42){alpha[p]=0;queue[tail++]=p}};
 for(let x=0;x<w;x++){add(x);add(n-w+x)}
 for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
 for(let i=0;i<tail;i++){let p=queue[i];if(p%w)add(p-1);if(p%w<w-1)add(p+1);add(p-w);add(p+w)}
 return alpha;
}
function maskBounds(alpha,w,h){
 let minX=w,minY=h,maxX=-1,maxY=-1,foreground=0,removed=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=alpha[y*w+x];if(a>35){foreground++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}if(a<20)removed++}
 if(foreground<w*h*.015||removed<w*h*.015)throw Error("Chưa tách được vật thể rõ ràng. Hãy thử ảnh khác có nền tương phản.");
 let pad=Math.max(3,Math.round(Math.max(maxX-minX,maxY-minY)*.045));
 return [Math.max(0,minX-pad),Math.max(0,minY-pad),Math.min(w-1,maxX+pad),Math.min(h-1,maxY+pad)];
}
async function sourceCanvas(src){
 const im=new Image();im.src=src;await im.decode();
 const c=document.createElement("canvas");c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;
 const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);
 return {c,g,image:g.getImageData(0,0,c.width,c.height)};
}
async function applyBackgroundMask(src,mask,width,height){
 const {c,g,image}=await sourceCanvas(src);
 if(c.width!==width||c.height!==height||mask.length!==width*height)throw Error("Kích thước mặt nạ không hợp lệ.");
 const alpha=new Uint8Array(mask.length);
 for(let i=0;i<mask.length;i++){let j=i*4+3;alpha[i]=image.data[j]=Math.round(image.data[j]*(mask[i]<=10?0:mask[i]>=248?255:mask[i])/255)}
 const [x,y,x2,y2]=maskBounds(alpha,width,height),w=x2-x+1,h=y2-y+1;
 g.putImageData(image,0,0);
 const out=document.createElement("canvas");out.width=w;out.height=h;out.getContext("2d").drawImage(c,x,y,w,h,0,0,w,h);
 // WebP retains real transparency and uses less local storage. Safari can return PNG.
 let result=out.toDataURL("image/webp",.89);
 if(!/^data:image\/(png|webp);base64,/.test(result))result=out.toDataURL("image/png");
 return result;
}
async function removeItemBackground(btn,simple=false){
 const f=btn.form,src=bgSource(f);
 if(!src||bgOriginal(f)||removalJob)return;
 const job={form:f,src,worker:null,timer:null};removalJob=job;
 f.dataset.bgBusy="1";refreshBackground(f,simple?"Đang xử lý nền trơn…":"Đang tải AI tách nền…");
 const current=()=>removalJob===job&&f.isConnected&&bgSource(f)===src&&$("#modal").open;
 const fail=msg=>completeRemovalJob(job,msg||"AI chưa chạy được trên thiết bị. Thử Nền trơn hoặc chọn ảnh khác.");
 const finish=async(mask,w,h)=>{
  try{
   const result=await applyBackgroundMask(src,mask,w,h);
   if(!current()){completeRemovalJob(job);return}
   if(f.id==="captureNew"){captureOriginalPhoto=src;captureCropPhoto=result}else{draftOriginalPhoto=src;draftPhoto=result}
   f.querySelector(".itemAI").textContent="";
   showCutout(f);completeRemovalJob(job,"Đã tách nền · Kiểm tra vật thể trước khi lưu.");
  }catch(e){fail(e.message)}
 };
 if(simple){
  try{const {c,image}=await sourceCanvas(src);if(current())await finish(uniformBackdrop(image.data,c.width,c.height),c.width,c.height);else completeRemovalJob(job)}catch(e){fail(e.message)}return
 }
 try{
  job.worker=new Worker("./removal-worker.js?v=10",{type:"module"});
  job.worker.onerror=()=>fail("Không tải được AI. Kiểm tra mạng hoặc thử Nền trơn.");
  job.worker.onmessage=({data:m})=>{
   if(!current()){completeRemovalJob(job);return}
   if(m.type==="progress"){const pct=Number.isFinite(m.percent)?Math.round(m.percent)+"%":"";refreshBackground(f,"Đang tải mô hình "+pct+"…")}
   else if(m.type==="processing")refreshBackground(f,"AI đang tách trang phục…");
   else if(m.type==="result")finish(m.alpha,m.width,m.height);
   else if(m.type==="error")fail("AI chưa chạy được trên thiết bị. Thử Nền trơn hoặc chọn ảnh khác.")
  };
  job.timer=setTimeout(()=>fail("AI xử lý quá lâu. Thử lại hoặc dùng Nền trơn."),180000);
  job.worker.postMessage({src});
 }catch{fail("Trình duyệt chưa hỗ trợ AI tách nền. Thử Nền trơn.")}
}

function captureNewSave(e){e.preventDefault();if(e.target.dataset.bgBusy==="1")return;if(!captureCropPhoto){alert("Chưa có ảnh cắt.");return}let f=new FormData(e.target),name=f.get("name").trim();if(!name)return;let i={id:uid(),owner:captureNewOwner,category:f.get("category"),name,color:f.get("color"),brand:"",price:0,bought:"",status:"Sẵn sàng",tags:f.getAll("tags"),note:"Tạo từ ảnh outfit",photo:captureCropPhoto,originalPhoto:captureOriginalPhoto,favorite:false,created:today()};capturePending.push(i);captureChoices[i.owner].push(i.id);captureInfer();captureView()}


function normalizeCloset(x){if(x.plans===undefined)x.plans=[];if(!validPlans(x.plans))throw Error("Lịch dự kiến không hợp lệ");for(let i of x.items)if(i.status==="Đang giặt")i.status="Sẵn sàng";return x}
let planMonth=new Date(),planDay=today(),planFilter="all",planDraft=null;
function validPlans(plans){return Array.isArray(plans)&&plans.every(p=>p&&typeof p.id==="string"&&/^[\w-]+$/.test(p.id)&&["Anh","Be","Couple"].includes(p.owner)&&planDate(p.date)&&typeof p.name==="string"&&typeof p.purpose==="string"&&p.selections&&Object.keys(p.selections).every(k=>["Anh","Be"].includes(k))&&planPeople(p.owner).every(o=>Array.isArray(p.selections[o])&&p.selections[o].every(id=>typeof id==="string"&&/^[\w-]+$/.test(id)))&&(p.recorded===undefined||typeof p.recorded==="boolean"))}
function planDate(s){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s+"T00:00:00").getFullYear()>=1900&&localDate(new Date(s+"T00:00:00"))===s}
function planPeople(p){return p==="Couple"?["Anh","Be"]:[p]}
function planValid(p){return !!p.selections&&["Anh","Be","Couple"].includes(p.owner)&&planDate(p.date)&&planPeople(p.owner).every(o=>Array.isArray(p.selections[o])&&p.selections[o].length&&p.selections[o].every(id=>available(o).some(i=>i.id===id)))&&new Set(planPeople(p.owner).flatMap(o=>p.selections[o])).size===planPeople(p.owner).flatMap(o=>p.selections[o]).length}
function plannerSummary(){let p=db.plans.filter(p=>!p.recorded&&p.date>=today()&&(mode==="Couple"||planPeople(p.owner).includes(mode))).sort((a,b)=>a.date.localeCompare(b.date))[0];return '<button class="card row between" onclick="go(\'planner\')"><div style="text-align:left"><h3>▦ Outfit Planner</h3><small>'+esc(p?p.date.split("-").reverse().join("/")+" · "+p.name:"Lên lịch trang phục cho những ngày tới")+'</small></div>›</button>'}
function planRow(p){return '<div class="card stack"><div class="row between"><div>'+own(p.owner)+'<h3>'+esc(p.name)+'</h3><small>'+esc(p.purpose)+' · '+(p.recorded?"Đã ghi nhận":p.date<today()?"Chưa xác nhận · Quá ngày":"Dự kiến")+'</small></div><button onclick="planDetail(\''+p.id+'\')">›</button></div><div class="row wrap">'+Object.values(p.selections).flat().slice(0,6).map(id=>photo(db.items.find(i=>i.id===id),"thumb")).join("")+'</div></div>'}
function planSetFilter(v){planFilter=v;render()}
function planMove(n){planMonth=new Date(planMonth.getFullYear(),planMonth.getMonth()+n,1);planDay=localDate(planMonth);render()}
function planSelectDay(d){planDay=d;render()}
function planner(){let y=planMonth.getFullYear(),m=planMonth.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),arr=db.plans.filter(p=>planFilter==="all"||planPeople(p.owner).includes(planFilter)),selected=arr.filter(p=>p.date===planDay),upcoming=arr.filter(p=>!p.recorded&&p.date>planDay).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);return '<div class="row between"><h2>Outfit Planner</h2><button onclick="go(\'history\')">Lịch sử</button></div>'+seg(["all","Anh","Be"],planFilter,"planSetFilter")+'<div class="card stack"><div class="row between"><button onclick="planMove(-1)">‹</button><b>Tháng '+(m+1)+', '+y+'</b><button onclick="planMove(1)">›</button></div><div class="calendar">'+["T2","T3","T4","T5","T6","T7","CN"].map(x=>'<small>'+x+'</small>').join("")+'<span></span>'.repeat(offset)+Array.from({length:days},(_,k)=>{let d=localDate(new Date(y,m,k+1)),ps=arr.filter(p=>p.date===d),owners=[...new Set(ps.flatMap(p=>planPeople(p.owner)))];return '<button class="'+(d===planDay?"active":"")+'" onclick="planSelectDay(\''+d+'\')">'+(k+1)+'<div class="dots">'+owners.map(o=>'<i class="dot '+o+'"></i>').join("")+'</div></button>'}).join("")+'</div><small>Chấm xanh/hồng: có outfit dự kiến của Anh/Bé.</small></div><div class="row between"><h3>'+esc(planDay.split("-").reverse().join("/"))+'</h3><button class="primary" onclick="planStart(planFilter===\'all\'?mode:planFilter)">+ Lên lịch</button></div>'+(selected.length?selected.map(planRow).join(""):empty("Chưa có outfit dự kiến","Lên lịch từ tủ đồ, outfit đã lưu hoặc gợi ý Outfit Today."))+(upcoming.length?'<h3>Sắp tới</h3>'+upcoming.map(p=>'<small>'+esc(p.date.split("-").reverse().join("/"))+'</small>'+planRow(p)).join(""):"")+'<small>Lịch dự kiến không được tính vào số lần mặc cho đến khi xác nhận thực tế.</small>'}
function planStart(p){planDraft={id:"",owner:p,date:planDay<today()?today():planDay,name:"",purpose,selections:{Anh:[],Be:[]}};planForm()}
function planFromRecommendation(){if(!recommendation||Object.values(recommendation).some(a=>!a.length))return alert("Cần có outfit đề xuất trước.");planDraft={id:"",owner:mode,date:today(),name:"Outfit Today",purpose,selections:{Anh:[],Be:[],...structuredClone(recommendation)}};planForm()}
function planFromSaved(id){let o=db.outfits.find(o=>o.id===id);if(!o)return;planDraft={id:"",owner:o.owner,date:today(),name:o.name,purpose:o.purpose,selections:{Anh:[],Be:[],[o.owner]:o.items.slice()}};planForm()}
function planOwner(p){if(planDraft.owner!==p){planDraft.owner=p;planForm()}}
function planForm(){let p=planDraft;show(head(p.id?"Chỉnh lịch outfit":"Lên lịch outfit")+'<form onsubmit="planSave(event)">'+seg(["Anh","Be","Couple"],p.owner,"planOwner").replaceAll("<button ","<button type=\"button\" ")+'<label>Ngày dự kiến</label><input name="date" type="date" required value="'+esc(p.date)+'" onchange="planDraft.date=this.value"><label>Tên outfit</label><input name="name" required maxlength="100" value="'+esc(p.name)+'" placeholder="Ví dụ: Đi chơi cuối tuần" oninput="planDraft.name=this.value"><label>Mục đích</label><select name="purpose" onchange="planDraft.purpose=this.value">'+options([...new Set([p.purpose,...db.tags.filter(t=>t.active).map(t=>t.name)])].filter(Boolean).map(t=>[t,t]),p.purpose)+'</select>'+planPeople(p.owner).map(o=>'<h3>'+esc(names[o])+'</h3>'+available(o).map(i=>'<label class="pick">'+photo(i,"thumb")+'<span style="flex:1">'+esc(i.name)+'<br><small>'+esc(i.code)+'</small></span><input type="checkbox" name="'+o+'" value="'+i.id+'" '+(p.selections[o].includes(i.id)?"checked":"")+' onchange="planToggle(\''+o+'\',\''+i.id+'\',this.checked)"></label>').join("")).join("")+'<button class="primary full" style="margin-top:12px">Lưu lịch dự kiến</button><small>Chưa ghi nhận vào lịch sử mặc.</small></form>')}
function planToggle(o,id,on){let a=planDraft.selections[o];planDraft.selections[o]=on?[...new Set([...a,id])]:a.filter(x=>x!==id)}
function planSave(e){e.preventDefault();let f=new FormData(e.target),p={...planDraft,name:String(f.get("name")).trim(),date:String(f.get("date")),purpose:String(f.get("purpose")),selections:Object.fromEntries(planPeople(planDraft.owner).map(o=>[o,f.getAll(o)]))};if(!p.name||!planValid(p)){alert("Kiểm tra ngày và chọn ít nhất một item hợp lệ cho mỗi người; không dùng trùng item.");return}let old=structuredClone(db);if(p.id){let j=db.plans.findIndex(x=>x.id===p.id&&!x.recorded);if(j<0)return;db.plans[j]=p}else{p.id=uid();db.plans.push(p)}if(!save("Lưu lịch outfit "+p.name)){db=old;return}planDay=p.date;planMonth=new Date(p.date+"T00:00:00");closeModal();go("planner")}
function planDetail(id){let p=db.plans.find(x=>x.id===id);if(!p)return;show(head(p.name)+own(p.owner)+'<p>'+esc(p.date.split("-").reverse().join("/"))+' · '+esc(p.purpose)+'</p>'+planPeople(p.owner).map(o=>'<h3>'+esc(names[o])+'</h3>'+p.selections[o].map(id=>{let i=db.items.find(x=>x.id===id);return '<div class="pick">'+photo(i,"thumb")+'<span>'+esc(i?.name||"Item đã xóa")+'</span></div>'}).join("")).join("")+(p.recorded?'<p>Đã ghi nhận vào lịch sử.</p>':'<div class="stack"><button class="primary full" onclick="planConfirm(\''+p.id+'\')" '+(p.date>today()?"disabled":"")+'>✓ Xác nhận đã mặc</button><button onclick="planEdit(\''+p.id+'\')">Chỉnh lịch</button><button class="danger" onclick="planDelete(\''+p.id+'\')">Xóa lịch dự kiến</button></div>'))}
function planEdit(id){let p=db.plans.find(p=>p.id===id&&!p.recorded);if(!p)return;planDraft={...structuredClone(p),selections:{Anh:[],Be:[],...structuredClone(p.selections)}};planForm()}
function planDelete(id){let p=db.plans.find(x=>x.id===id&&!x.recorded);if(!p||!confirm("Xóa lịch dự kiến này?"))return;let old=structuredClone(db);db.plans=db.plans.filter(x=>x.id!==id);if(!save("Xóa lịch outfit "+p.name)){db=old;return}closeModal();render()}
function planConfirm(id){let p=db.plans.find(x=>x.id===id);if(!p||p.recorded||p.date>today())return;if(!planValid(p)){alert("Một số item không còn sử dụng được. Chỉnh lịch trước khi xác nhận.");return}if(!confirm("Xác nhận đã mặc ngày "+p.date.split("-").reverse().join("/")+"?"))return;let old=structuredClone(db),group=p.owner==="Couple"?nextCode("Couple-Outfit"):"";for(let o of planPeople(p.owner))createOutfit(o,p.selections[o].slice(),p.name,p.purpose,"",0,true,p.date,group);p.recorded=true;if(!save("Xác nhận lịch outfit "+p.name)){db=old;return}day=p.date;month=new Date(day+"T00:00:00");historyOwner=p.owner==="Couple"?"all":p.owner;closeModal();go("history")}

async function workersAI(payload){
 const res=await fetch(typeof closetAPI==='function'?closetAPI('/api/ai'):'/api/ai',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Shun':'sync'},body:JSON.stringify(payload),signal:AbortSignal.timeout(60000)})
 if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw Error(res.status===422?'AI chưa đưa ra được kết quả phù hợp. Thử lại hoặc chọn thủ công.':res.status===403||res.redirected?'Vui lòng đăng nhập lại.':'Workers AI đang bận hoặc đã hết hạn mức. Hãy thử lại sau.')
 return res.json()
}
async function identifyItem(btn){
 const form=btn.form,box=form.querySelector('.itemAI'),readPhoto=()=>form.id==="captureNew"?captureCropPhoto:draftPhoto,src=readPhoto()
 if(!src){box.textContent='Hãy chọn ảnh trước.';return}
 btn.disabled=true;box.textContent='Đang xem ảnh…'
 const cats=db.categories.filter(c=>c.active)
 try{
  const r=await workersAI({task:'photo',photo:src,categories:cats.map(c=>c.name),tags:db.tags.filter(t=>t.active).map(t=>t.name)})
  if(!form.isConnected||src!==readPhoto())return
  box.textContent=[r.name,r.category,r.color,...r.tags].filter(Boolean).join(' · ')
  const apply=document.createElement('button');apply.type='button';apply.textContent='Áp dụng gợi ý'
  apply.onclick=()=>{
   if(src!==readPhoto()||!form.isConnected)return
   form.elements.namedItem('name').value=r.name
   if(r.color)form.elements.namedItem('color').value=r.color
   const c=cats.find(t=>t.name===r.category)
   if(c)form.elements.namedItem('category').value=c.code
   for(const t of form.querySelectorAll('input[name=tags]'))if(r.tags.includes(t.value))t.checked=true
   previewCode();box.textContent='Đã điền gợi ý. Kiểm tra lại trước khi lưu.'
  }
  box.append(apply)
 }catch(err){box.textContent=err.name==='Error'?err.message:'Chưa thể phân tích. Bạn vẫn có thể tự nhập.'}
 finally{btn.disabled=false}
}
let aiChoice=null,aiReason=''
async function aiStylist(btn){
 const people=mode==='Couple'?['Anh','Be']:[mode],box=$('#styleAI')
 const groups=new Map()
 for(const i of db.items){
  if(!usable(i)||(!people.includes(i.owner)&&i.owner!=='Chung'))continue
  const k=i.owner+'-'+i.category
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(i)
 }
 const all=[]
 for(const list of groups.values())list.sort((a,b)=>Number(b.tags.includes(purpose))-Number(a.tags.includes(purpose))||wear(a)-wear(b))
 while(all.length<60&&[...groups.values()].some(a=>a.length))for(const list of groups.values())if(list.length&&all.length<60)all.push(list.shift())
 for(const p of people){
  const cats=all.filter(i=>[p,'Chung'].includes(i.owner)).map(i=>i.category)
  if(!cats.includes('Dam')&&!(cats.includes('Ao')&&(cats.includes('Quan')||cats.includes('Vay')))){box.textContent='Cần thêm áo và quần hoặc váy, hoặc một chiếc đầm cho '+names[p]+'.';return}
 }
 btn.disabled=true;box.textContent='Đang chọn đồ trong tủ…'
 try{
  const r=await workersAI({task:'style',mode,purpose,style:stylistStyle,pair:({harmonize:'Hài hòa màu sắc',match:'Đồng điệu màu',independent:'Phong cách riêng'})[coupleStyle],items:all.map(i=>({owner:i.owner,name:i.name,category:i.category,color:i.color,tags:i.tags,wears:wear(i)}))})
  if(!btn.isConnected||$('#modal').open||all.some(i=>!db.items.includes(i)))return
  recommendation=Object.fromEntries(people.map(p=>[p,r.picks[p].map(n=>all[n].id)]))
  aiChoice=recommendation;aiReason=r.reason;coupleReason='';stylistReasons={};render()
 }catch(err){box.textContent=err.name==='Error'?err.message:'Chưa kết nối được AI. Bạn có thể dùng Gợi ý outfit bên dưới.'}
 finally{btn.disabled=false}
}
$("#modal").addEventListener("cancel",()=>{cancelRemoval();if(captureBusy){captureToken++;stopVision();captureBusy=false}});if(typeof startCloset==="function")startCloset();else render();if("serviceWorker" in navigator&&location.protocol==="https:"&&!(typeof HOSTED!=="undefined"&&HOSTED))navigator.serviceWorker.register("./sw.js").catch(()=>{});


async function pinSettings(){
 if(typeof HOSTED==="undefined"||!HOSTED)return;
 if(PIN_MODE){show(head("Mã PIN")+'<div class="stack"><p>Đang đăng nhập bằng PIN. Để đổi, tắt hoặc khôi phục mã, hãy xác minh tài khoản qua email.</p><a href="/">Quản lý mã qua email</a></div>');return}
 show(head("Đăng nhập bằng mã PIN")+'<div class="stack"><p id="pinStatus" role="status">Đang kiểm tra…</p><form id="pinSetup" onsubmit="saveClosetPIN(event)" autocomplete="off"><label for="newPin">Mã PIN mới (6 số)</label><input type="password" id="newPin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" minlength="6" autocomplete="new-password" required><label for="confirmPin">Nhập lại mã</label><input type="password" id="confirmPin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" minlength="6" autocomplete="new-password" required><button class="primary full" style="margin-top:14px">Lưu mã PIN</button></form><small>Mã riêng của tài khoản đang đăng nhập. Đăng nhập bằng PIN trên thiết bị bất kỳ; nhập sai nhiều lần sẽ cần đặt lại bằng email.</small><a href="/pin/">Mở trang đăng nhập PIN</a><button class="danger full" id="disablePin" style="display:none" onclick="disableClosetPIN()">Tắt mã PIN</button></div>');
 try{const r=await fetch("/api/pin/status",{cache:"no-store",credentials:"same-origin"});if(!r.ok)throw Error("status");const d=await r.json();if(!$("#pinStatus"))return;$("#pinStatus").textContent=d.enabled?(d.locked?"Mã PIN đang khóa · đặt lại mã để mở khóa.":"Mã PIN đã được thiết lập."):"Bạn chưa thiết lập mã PIN.";$("#disablePin").style.display=d.enabled?"block":"none"}catch{if($("#pinStatus"))$("#pinStatus").textContent="Không kiểm tra được trạng thái. Vui lòng thử lại."}
}
async function saveClosetPIN(event){
 event.preventDefault();const form=event.target,p=$("#newPin"),c=$("#confirmPin"),msg=$("#pinStatus"),btn=form.querySelector("button");
 if(p.value!==c.value){msg.textContent="Hai mã PIN không trùng khớp.";return}
 btn.disabled=true;msg.textContent="Đang lưu mã…";const pin=p.value;p.value=c.value="";
 try{const r=await fetch("/api/pin/setup",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Shun":"sync"},body:JSON.stringify({pin}),cache:"no-store"});const d=await r.json();if(!r.ok){msg.textContent=d.message||"Không lưu được mã. Thử lại.";return}msg.textContent="Đã thiết lập mã PIN. Bây giờ bạn có thể đăng nhập bằng mã này.";if($("#disablePin"))$("#disablePin").style.display="block"}catch{msg.textContent="Không lưu được mã. Thử lại."}finally{btn.disabled=false}
}
async function disableClosetPIN(){
 if(!confirm("Tắt PIN và đăng xuất các thiết bị đang dùng mã PIN của tài khoản này?"))return;
 try{const r=await fetch("/api/pin/disable",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Shun":"sync"},body:"{}"});if(!r.ok)throw Error("disable");pinSettings()}catch{alert("Không tắt được mã. Hãy thử lại.")}
}

