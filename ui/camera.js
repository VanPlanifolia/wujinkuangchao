const view={n:-1,x:0,y:0,z:1}
const mini=document.getElementById('mini')
let pan=null
function frameWorld(n){
 if(view.n!==n){
 Object.assign(view,{n,x:0,y:0,z:1})
 resetMapInput()
 }
 const w=worldW(n),h=worldH(n)
 if(bg.width!==w){
 bg.width=w;bg.height=h
 magic.width=w/2;magic.height=h/2
 fxContext.setTransform(.5,0,0,.5,0,0)
 }
 clampView()
}
function clampView(){
 const w=worldW(view.n),h=worldH(view.n)
 view.x=Math.max(0,Math.min(w-w/view.z,view.x))
 view.y=Math.max(0,Math.min(h-h/view.z,view.y))
 document.getElementById('scaleReadout').textContent=w+' × '+h+'　'+Math.round(view.z*100)+'%'
 mini.hidden=view.z<=1
}
function zoom(factor,fx=.5,fy=.5){
 const old=view.z
 view.z=Math.max(1,Math.min(4,old*factor))
 view.x+=worldW(view.n)*fx*(1/old-1/view.z)
 view.y+=worldH(view.n)*fy*(1/old-1/view.z)
 preview=null;clampView();draw()
}
function localPoint(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
}
canvas.addEventListener('wheel',e=>{
 e.preventDefault()
 const f=localPoint(e)
 if(!origin&&!pan&&!touches.size)zoom(e.deltaY<0?1.2:1/1.2,f.x,f.y)
},{passive:false})
function beginPan(e){
 const f=localPoint(e)
 pan={...f,left:view.x,top:view.y,moved:false}
}
function movePan(e){
 const f=localPoint(e),dx=f.x-pan.x,dy=f.y-pan.y
 pan.moved=true
 preview=null
 view.x=pan.left-dx*worldW(view.n)/view.z
 view.y=pan.top-dy*worldH(view.n)/view.z
 clampView();draw()
}
function beginFrame(){
 c=ctx
 const s=view.z/scaleAt(view.n)
 // Real-time recoil keeps the same duration at every game speed.
 const q=b?.quake,t=q?(performance.now()-q.start)/240:1
 const amp=t>=1||!document.getElementById('shake').checked?0:graphics.shake*q.strength*(1-t)**2
 const dx=amp*Math.sin(t*31),dy=amp*Math.cos(t*38)
 const pad=1+2*amp/H
 c.setTransform(s*pad,0,0,s*pad,dx+(1-pad)*W/2-view.x*s*pad,dy+(1-pad)*H/2-view.y*s*pad)
 c.imageSmoothingEnabled=view.z<scaleAt(view.n)
 c.drawImage(bg,0,0)
 c.imageSmoothingEnabled=false
}
function overview(){
 if(mini.hidden)return
 const g=mini.getContext('2d'),w=mini.width,h=mini.height,s=w/worldW(view.n)
 g.drawImage(bg,0,0,w,h)
 g.fillStyle='#00132955';g.fillRect(0,0,w,h)
 g.strokeStyle='#83f5ff';g.lineWidth=1.5;g.beginPath()
 if(view.n<30){
  for(const [x,y] of routes[view.n])g.lineTo(x*s,y*s)
  g.stroke()
 }else{
  const {ports,goal}=arena(view.n)
  for(const [x,y] of [...ports,goal]){
   g.fillStyle=x===goal[0]&&y===goal[1]?'#ffec70':'#ff5349'
   g.fillRect(x*s-3,y*s-3,6,6)
  }
 }
 for(const o of layout()){
 g.fillStyle=towers[o.i][2];g.fillRect(o.x*s-2,o.y*s-2,4,4)
 }
 if(b){g.fillStyle='#ff6442';for(let j=0;j<b.units.length;j+=12){
 const u=b.units[j];g.fillRect(u.x*s,u.y*s,2,2)
 }}
 g.strokeStyle='#ffeda0';g.lineWidth=2;g.strokeRect(view.x*s,view.y*s,w/view.z,h/view.z)
}
function locate(e){
 const r=mini.getBoundingClientRect()
 view.x=worldW(view.n)*((e.clientX-r.left)/r.width-.5/view.z)
 view.y=worldH(view.n)*((e.clientY-r.top)/r.height-.5/view.z)
 clampView();draw()
}
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);locate(e)}
mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))locate(e)}
const shakeToggle=document.getElementById('shake')
shakeToggle.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{if(localStorage.getItem('realm.shake')!==null)shakeToggle.checked=localStorage.getItem('realm.shake')==='1'}catch{}
shakeToggle.onchange=()=>{try{localStorage.setItem('realm.shake',shakeToggle.checked?'1':'0')}catch{}}
