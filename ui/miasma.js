// Cache a low-resolution, scalloped cloud for the trail and the lingering fog.
const venomCloud=(()=>{
 const tile=document.createElement('canvas')
 tile.width=48;tile.height=36
 const g=tile.getContext('2d')
 for(const [x,y,r] of [[23,22,13],[12,20,10],[36,21,10],[31,14,10],[20,13,12]]){
  const fill=g.createRadialGradient(x,y+3,1,x,y,r)
  fill.addColorStop(0,'#2b104ceb');fill.addColorStop(.64,'#6a209ac9')
  fill.addColorStop(.86,'#bc5de6ad');fill.addColorStop(1,'#ca70ff00')
  g.fillStyle=fill;g.fillRect(x-r,y-r,2*r,2*r)
 }
 return tile
})()
function vapor(x,y,size,opacity){
 const alpha=c.globalAlpha
 c.globalAlpha*=opacity
 c.drawImage(venomCloud,x-size/2,y-size*.375,size,size*.75)
 c.globalAlpha=alpha
}
function venomSurge(e,t){
 const dx=e.hit.x-e.g.x,dy=e.hit.y-e.g.y
 const len=Math.hypot(dx,dy)||1
 c.imageSmoothingEnabled=false
 for(let j=16;j>=0;j--){
  const f=Math.max(0,t-j*.038),w=1-j/18
  const sway=Math.sin(f*circle*1.45)*Math.sin(f*Math.PI)*Math.min(26,len*.15)
  const x=e.g.x+dx*f-dy/len*sway,y=e.g.y+dy*f+dx/len*sway-24*(1-f)**3
  vapor(x,y,22+44*w,w)
  for(const sign of [-1,1]){
   const offset=Math.sin(f*11-t*6)*sign*16*w
   disk(x-offset*dy/len,y+offset*dx/len,2+5*w,sign>0?'#d879ff':'#96ffb8')
  }
  if(!j){disk(x,y,11,'#481354');disk(x,y,8,'#baff69');disk(x-2,y-3,4,'#faffde')}
  if(!f)break
 }
}
function miasmaPool(e){
 const r=e.radius,age=3.5-(e.end-b.time)
 c.imageSmoothingEnabled=false
 c.globalAlpha*=Math.min(1,age*6+.15)
 disk(0,0,r,'#280c44')
 meteorRing(r,'#eaa0ff',3)
 for(let j=0;j<12;j++){
  const a=j*circle/12+age*.55
  const f=(age*.75+j*.618)%1,d=r*(.43+.39*(j%3)/2)
  const x=d*Math.cos(a),y=d*Math.sin(a)
  vapor(x,y-r*.16*f,r*(.42+.29*f),.94)
  c.beginPath();c.arc(0,0,r*(.89+.04*Math.sin(3*a)),a,a+.29)
  c.lineWidth=4;c.strokeStyle=j%3?'#ae55ff':'#c3ff80';c.stroke()
  disk(x,y-f*28,2+5*(1-f),'#cdff7c')
  disk(x,y-f*28,1+3*(1-f),'#76449a')
 }
}
function venomMask(x,y,size){
 c.save();c.translate(x,y);c.scale(size/20,size/20)
 poly([[-19,-6],[-14,-16],[0,-20],[14,-16],[19,-6],[16,6],[9,9],[6,19],[2,11],[-2,11],[-6,19],[-9,9],[-16,6]],'#f1d5ff')
 for(const s of [-1,1]){
  poly([[s*15,-7],[s*3,-2],[s*5,5],[s*12,4]],'#310d4a')
  disk(s*8,0,2.5,'#aeff3b')
 }
 poly([[0,3],[-3,8],[3,8]],'#4e1162')
 c.restore()
}
function miasmaBloom(e,t,r,ground=false){
 c.imageSmoothingEnabled=false
 if(ground){
 const wave=1-(1-t)**4
 for(let j=0;j<14;j++){
  const a=j*circle/14+t*.9,d=r*wave*(j%2?.79:.48)
  const x=d*Math.cos(a),y=d*Math.sin(a)
  vapor(x,y-Math.min(60,r*.36)*t,Math.min(170,r*.67)*(.6+wave),.85)
  const lift=4*t*(1-t)*(36+j%4*13)
  disk(x,y-lift,6*(1-t)+1,'#c5ff5a')
  disk(x-1,y-lift-2,2*(1-t),'#fffed1')
 }
 const size=Math.min(42,r*.28)*Math.sin(Math.PI*Math.sqrt(t))
 if(size>1){
  vapor(0,-48*t,size*4,1)
  venomMask(0,-48*t,size)
 }
 return
 }
 for(const [x,y] of e.executions||[]){
  const gap=32*(1-Math.min(1,t*2))**2
  for(const s of [-1,1]){
   const px=x-e.x+s*gap,py=y-e.y-15*t
   leaf(px,py,22*(1-t),s*.95,'#eaff99')
  }
  if(t>.4)venomMask(x-e.x,y-e.y-48*t,13)
 }
}

function drawMiasma(){
 for(const e of b.fx)if(e.g.i===9){
  const t=Math.min(1,(b.time-e.start)/(e.end-e.start))
  c.save();c.translate(e.x,e.y);c.globalAlpha=1-t**3
  miasmaBloom(e,t,e.radius,true)
  c.restore()
 }
}