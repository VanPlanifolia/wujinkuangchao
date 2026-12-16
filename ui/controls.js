// The chosen card also drives the upgrade panel. Only placing permits construction.
let placing=false,holdTimer=null,pinch=null,menuKey=''
const touches=new Map()
function endGesture(){
 clearTimeout(holdTimer)
 origin=pan=preview=pinch=null
 touches.clear()
}
function resetMapInput(){
 endGesture()
 placing=false;drag=focus=-1
}
function browseMap(){
 resetMapInput();refresh()
}
function chooseTower(i){
 if(b||timer||!p.owned[i])return
 const toggle=placing&&chosen===i
 resetMapInput();chosen=i;placing=!toggle
 refresh()
}
function moveSelected(){
 if(b||timer||!layout()[focus])return
 drag=focus;focus=-1;placing=false
 syncMapMode();draw()
}
function removeSelected(){
 if(b||timer||!layout()[focus])return
 layout().splice(focus,1)
 gameAudio.cue("remove")
 browseMap();note('已撤下防御塔，建造额度已返还。')
}
function syncMapMode(){
 const editing=placing||drag>=0
 canvas.style.cursor=editing?'crosshair':'grab'
 $('handMode').classList.toggle('on',!editing)
 $('handMode').textContent=editing?'✋ 取消':'✋ 浏览'
 $('mapHint').textContent=drag>=0?'移动中 · 点空地确认':placing?'放置'+towerName(p,chosen)+' · 点空地建造':
 b||timer?'拖动平移 · 点塔查看射程':'滚轮 / 双指缩放 · 点塔查看 · 长按移动'
 $('cancelEdit').textContent=editing?'取消':'✋ 浏览'
 menuKey=''
 positionTowerMenu()
}
function positionTowerMenu(){
 const menu=$('towerMenu'),o=focus>=0?layout()[focus]:null
 if(!o||timer||drag>=0){menu.hidden=true;menuKey='';return}
 const key=[focus,view.x,view.y,view.z,view.n,!!b].join('/')
 if(key===menuKey)return
 menuKey=key
 const w=canvas.clientWidth,h=canvas.clientHeight
 const x=(o.x-view.x)*view.z*w/bg.width,y=(o.y-view.y)*view.z*h/bg.height
 menu.hidden=x<0||x>w||y<0||y>h
 if(menu.hidden)return
 const rank=towerOrdinal(layout(),o.i,focus)
 const st=b?.guns[focus]??stats(p,o.i,p.level,rank)
 const name=towerName(p,o.i)
 $('towerTitle').textContent=name+' · 射程 '+Math.round(st.range)
 $('moveTower').hidden=$('removeTower').hidden=!!b
 const gap=40*w*view.z/bg.width+8
 const top=y-gap-menu.offsetHeight
 menu.style.left=Math.max(4,Math.min(w-menu.offsetWidth-4,x-menu.offsetWidth/2))+'px'
 menu.style.top=Math.max(4,Math.min(h-menu.offsetHeight-4,top>=4?top:y+gap))+'px'
}
new ResizeObserver(()=>{menuKey='';positionTowerMenu()}).observe(canvas)
function towerAt(pt,touch){
 let best=-1,distance=touch&&!placing?Math.max(31,16*bg.width/(canvas.clientWidth*view.z)):31
 layout().forEach((o,j)=>{
  const d=Math.hypot(o.x-pt.x,o.y-10-pt.y)
  if(d<distance){best=j;distance=d}
 })
 return best
}
function targetPoint(e){
 const pt=point(e)
 if(origin?.held){
  pt.x+=origin.dx;pt.y+=origin.dy
 }
 return pt
}
function commitPoint(e){
 const {x,y}=targetPoint(e),a=layout(),f=localPoint(e)
 const held=origin.held
 endGesture()
 if(f.x<0||f.x>1||f.y<0||f.y>1)return browseMap()
 if(!valid(x,y,drag)){
  note(!buildable(p.level,x,y)?(p.level>=30?'仅可在海岛或岩台的虚线圈内建塔。':'塔基不能压住道路或地图边界。'):'此处已有防御塔。')
  if(held)return browseMap()
  return draw()
 }
 if(drag>=0)Object.assign(a[drag],{x,y})
 else if(a.filter(o=>o.i===chosen).length>=capacity(p,chosen)){
  note('本塔已达上限，可扩建或移动已有塔。')
  return browseMap()
 }else a.push({x,y,i:chosen})
 gameAudio.cue("place")
 note(drag>=0?'已移动防御塔。':'已部署'+towerName(p,chosen)+'。')
 browseMap()
}
function pinchInfo(){
 const [a,b]=touches.values()
 return {d:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),
  ...localPoint({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2})}
}
canvas.onpointerdown=e=>{
 if(e.button!==0&&e.button!==1)return
 canvas.setPointerCapture(e.pointerId)
 touches.set(e.pointerId,e)
 if(touches.size>1){
  clearTimeout(holdTimer)
  if(origin?.held)drag=-1
  origin=pan=preview=null
  pinch=pinchInfo();syncMapMode();draw();return
 }
 const pt=point(e),j=towerAt(pt,e.pointerType==="touch")
 origin={id:e.pointerId,x:e.clientX,y:e.clientY,j,middle:e.button===1}
 beginPan(e)
 if(j>=0&&!b&&!timer&&drag<0&&!origin.middle){
  holdTimer=setTimeout(()=>{
   const o=layout()[j]
   if(!origin||!o||b||timer||pan?.moved)return
   Object.assign(origin,{held:true,dx:o.x-pt.x,dy:o.y-pt.y})
   drag=j;focus=-1;placing=false;chosen=o.i;pan=null
   preview={...o};refresh();canvas.style.cursor='grabbing'
  },400)
 }
}
function traveled(e){
 return Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>6
}
canvas.onpointermove=e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,e)
 if(pinch){
  if(touches.size<2)return
  const next=pinchInfo(),old=view.z
  view.z=Math.max(1,Math.min(4,old*next.d/pinch.d))
  view.x+=bg.width*(pinch.x/old-next.x/view.z)
  view.y+=bg.height*(pinch.y/old-next.y/view.z)
  pinch=next;clampView();draw();return
 }
 if(origin){
  if(origin.id!==e.pointerId)return
  if(!origin.held){
   if(!pan.moved&&!traveled(e))return
   clearTimeout(holdTimer);canvas.style.cursor='grabbing'
   return movePan(e)
  }
 }
 if(b||timer||(!placing&&drag<0))return
 preview={...targetPoint(e),i:layout()[drag]?.i??chosen}
 draw()
}
canvas.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(pinch){if(!touches.size)endGesture();return}
 if(!origin||origin.id!==e.pointerId)return
 clearTimeout(holdTimer)
 if(origin.held){
  if(traveled(e))return commitPoint(e)
  endGesture();syncMapMode();draw();return
 }
 if(origin.middle||pan.moved||traveled(e)||timer){
  endGesture();syncMapMode();draw();return
 }
 const j=origin.j
 if(!b&&(drag>=0||placing&&j<0))return commitPoint(e)
 resetMapInput()
 if(j>=0){focus=j;if(!b)chosen=layout()[j].i}
 if(b){syncMapMode();draw()}else refresh()
}
canvas.onpointerleave=()=>{if(!origin&&preview){preview=null;draw()}}
canvas.onpointercancel=()=>{resetMapInput();refresh()}
canvas.onlostpointercapture=e=>{if(touches.has(e.pointerId))canvas.onpointercancel()}
canvas.oncontextmenu=e=>{e.preventDefault();if(e.pointerType!=='touch')browseMap()}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(modal.hidden)browseMap();else closePage()}})
window.addEventListener('blur',()=>{if(origin||pinch)browseMap()})
