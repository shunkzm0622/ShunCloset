const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'app.js'),'utf8');
const doc={querySelector:()=>null};
let storage=new Map();
const ls={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const test=new Function('document','localStorage','structuredClone','crypto','confirm','alert','assert',
 src.slice(0,src.lastIndexOf('$("#modal").addEventListener("cancel"'))+String.raw`
 db=structuredClone(defaults);
 const image='data:image/webp;base64,abc';
 db.items=[
 {id:"a",owner:"Anh",category:"Ao",name:"Áo xanh",code:"Anh-Ao-001",photo:image,tags:["Đi chơi"],favorite:true,status:"Sẵn sàng"},
 {id:"b",owner:"Be",category:"Ao",name:"Áo kem",code:"Be-Ao-001",photo:image,tags:[],status:"Sẵn sàng"},
 {id:"c",owner:"Anh",category:"Giay",name:"Giày đen",code:"Anh-Giay-001",photo:"data:image/jpeg;base64,def",tags:[],status:"Sẵn sàng"},
 {id:"d",owner:"Anh",category:"Ao",name:"Áo cất",code:"Anh-Ao-002",tags:[],status:"Đã cất"},
 {id:"e",owner:"Chung",category:"Quan",name:"Quần",code:"Chung-Quan-001",tags:[],status:"Không sử dụng"}];
 const before=JSON.stringify(db);let calls=[];
 render=()=>calls.push('render');
 assert.equal(closetLayout,"grid");
 setClosetLayout("rail");assert.equal(localStorage.getItem(railViewKey),"rail");assert.match(closet(),/rail-content/);
 assert.match(railHTML(),/rail-cabinet/);assert.match(railHTML(),/Áo xanh/);assert.doesNotMatch(railHTML(),/Áo cất/);
 assert.match(railHTML(),/on-shelf raw-photo/);assert.match(railHTML(),/1 \/ 4/);
 assert.equal(railCurrent(filteredClosetItems()),0);assert.equal(railSelectedId,"a");
 paintRail=(list,index,focus)=>{calls.push({index,focus})};
 railStep(1);assert.equal(railSelectedId,"b");assert.match(railHTML(),/2 \/ 4/);
 railStep(99);assert.equal(railSelectedId,"e");assert.match(railDetails(filteredClosetItems(),3),/disabled/);
 railStep(-99);assert.equal(railSelectedId,"a");
 railChoose("c",{detail:1});assert.equal(railSelectedId,"c");
 assert.match(railDetails(filteredClosetItems(),2),/Tách nền ảnh/);
 railKey({key:"ArrowLeft",preventDefault(){}});assert.equal(railSelectedId,"b");
 railKey({key:"Home",preventDefault(){}});assert.equal(railSelectedId,"a");assert.equal(calls.at(-1).focus,true);
 const stage={style:{setProperty(){}},classList:{add(){},remove(){}},setPointerCapture(){}};
 railPointerStart({pointerId:1,button:0,isPrimary:true,clientX:200,clientY:100,currentTarget:stage,target:{closest:()=>null}});
 railPointerMove({pointerId:1,clientX:120,clientY:102,cancelable:true,preventDefault(){}});
 railPointerEnd({pointerId:1,clientX:113});assert.equal(railSelectedId,"b");assert.equal(railPointer,null);
 railChoose("a",{detail:1});assert.equal(railSelectedId,"b","suppress accidental click after drag");
 // Touch processing must remain independent of pointer events on Safari.
 const makeTouch=(id,x,y)=>({identifier:id,clientX:x,clientY:y});
 const touchEvent=(touch,ending=false)=>({touches:ending?[]:[touch],changedTouches:[touch],currentTarget:stage,target:{closest:()=>null},cancelable:true,preventDefault(){this.prevented=true}});
 railTouchStart(touchEvent(makeTouch(7,270,100)));
 railPointerStart({pointerType:"touch",pointerId:7,isPrimary:true,button:0,clientX:270,clientY:100,target:{closest:()=>null},currentTarget:stage});
 const move=touchEvent(makeTouch(7,220,101));railTouchMove(move);assert.equal(move.prevented,true);assert.ok(railPointer.position>1&&railPointer.position<2,"finger-tracked fractional position");
 railTouchEnd(touchEvent(makeTouch(7,210,101),true));assert.equal(railSelectedId,"c","native short swipe goes next");
 railTouchStart(touchEvent(makeTouch(8,100,100)));const vertical=touchEvent(makeTouch(8,101,162));railTouchMove(vertical);assert.equal(vertical.prevented,undefined);
 railTouchEnd(touchEvent(makeTouch(8,101,162),true));assert.equal(railSelectedId,"c","vertical scrolling must not change selection");
 railStep(-99);railTouchStart(touchEvent(makeTouch(9,330,100)));railTouchMove(touchEvent(makeTouch(9,45,100)));railTouchEnd(touchEvent(makeTouch(9,45,100),true));assert.ok(["c","e"].includes(railSelectedId),"long swipe crosses multiple items");
 railStep(-99);railTouchStart(touchEvent(makeTouch(10,100,100)));railTouchMove(touchEvent(makeTouch(10,240,100)));railTouchEnd(touchEvent(makeTouch(10,240,100),true));assert.equal(railSelectedId,"a","end resistance clamps gesture");
 railTouchStart(touchEvent(makeTouch(11,270,100)));railTouchMove(touchEvent(makeTouch(11,230,100)));railCancelGesture();assert.equal(railSelectedId,"a","canceled gesture restores selection");
 railWheel({deltaX:60,deltaY:0,deltaMode:0,cancelable:true,preventDefault(){}});assert.equal(railSelectedId,"b","trackpad horizontal gesture");
 const fractional=railMotionPosition(.5);assert.equal(fractional.shift,12);assert.equal(fractional.turn,-33.5);assert.ok(fractional.scale<1&&fractional.scale>.91);
 assert.match(railHTML(),/ontouchmove="railTouchMove/);assert.match(railHTML(),/Vuốt ngang/);

 owner="Anh";assert.deepEqual(filteredClosetItems().map(i=>i.id),["a","c"]);assert.equal(railCurrent(filteredClosetItems()),0);
 kind="Giay";assert.match(railHTML(),/Giày đen/);assert.equal(railSelectedId,"c");
 query="không có";assert.match(railHTML(),/Không tìm thấy trang phục/);
 query="";kind="all";owner="all";fav=true;assert.deepEqual(filteredClosetItems().map(i=>i.id),["a"]);
 fav=false;page="storage";storageTab="stored";assert.match(closetFilters(),/class="grid"/);assert.match(closetFilters(),/Áo cất/);
 page="closet";setClosetLayout("grid");assert.match(closetFilters(),/class="grid"/);
 assert.deepEqual(JSON.stringify(db),before,"presentation never mutates wardrobe");
 assert.deepEqual(railPosition(0),{shift:0,mobile:0,turn:0,scale:1,z:10,dist:0});
 assert.ok(railPosition(-1).turn>0&&railPosition(1).turn<0);
 assert.match(railItemMarkup(db.items[0],0),/aria-pressed="true"/);
 assert.match(railItemMarkup(db.items[1],1),/tabindex="-1"/);
 console.log("PASS rail preference, filtered inventory, shelf, direct selection, keyboard, continuous swipe, native iOS touch, vertical scroll, multi-item swipe, wheel, bounded navigation, background removal entry, empty state, unchanged grid/storage, no data mutation");
 `);
test(doc,ls,structuredClone,{randomUUID:()=>crypto.randomUUID()},()=>true,()=>{},assert);
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(index,/rail-oak:url\("data:image\/webp;base64,/);
assert.match(index,/prefers-reduced-motion:reduce[^}]+\.rail-stage/);
