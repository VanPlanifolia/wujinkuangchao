function meteorRing(r,color,width){
 c.beginPath();c.arc(0,0,r,0,Math.PI*2)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function crater(e,t){
 const r=e.radius
 c.save()
 c.globalAlpha=Math.max(0,Math.min(1,(e.end-b.time)*2))
 disk(0,0,r,'#39182455')
 disk(0,0,r*.6,'#38172666')
 if(e.dps){
 const glow=c.createRadialGradient(0,0,0,0,0,r)
 glow.addColorStop(0,'#ff400d88');glow.addColorStop(.8,'#ff5b275e');glow.addColorStop(1,'#ff992c18')
 disk(0,0,r,glow)
 meteorRing(r,'#ffbd50ad',4)
 }
 for(let k=0;k<14;k++){
  c.rotate(2.4)
  const d=r*(.38+.05*(k%12))
  const fissure=[[0,0],[d*.26,9],[d*.55,-7],[d*.68,6],[d,-4]]
  strokePath(fissure,'#291d2bd9',8)
  if(e.dps||t<.5)strokePath(fissure,k%2?'#ff7629':'#ffca49',3)
  if(e.dps)for(let j=0;j<3;j++){
   const phase=(t*1.7+j*.31+k*.17)%1
   const x=d*(1-j*.27),y=-phase*34
   disk(x,y,9*(1-phase),'#ff5315');disk(x,y,5*(1-phase),'#ffea75')
  }
 }
 c.restore()
}
function fallingRock(e,t){
 const r=e.radius,f=1+t/flightSeconds,size=(e.heavy?53:38)*Math.min(1.65,scaleAt(b.n))
 c.save()
 c.setLineDash([15,9]);meteorRing(r,'#ffb848',4);c.setLineDash([])
 meteorRing(r*(1-.92*f),'#fff198',3)
 disk(0,0,r,'#ff4f231c')
 // Fall from the map interior so the body stays visible near the edges.
 const sign=e.x>worldW(b.n)*.55?-1:1
 const travel=(1-f*f)*size*8
 const slope=Math.min(.94,Math.max(.15,(e.y-size)/size/9))
 const altitude=travel*slope
 const dx=sign*Math.sqrt(1-slope*slope)*travel
 oval(dx*.4,0,size*(.55+f*.6),size*.43,'#21112888')
 c.translate(dx,-altitude)
 c.scale(size/40,size/40)
 c.rotate(sign*Math.acos(slope))
 for(let j=0;j<8;j++){
  const v=(j/8+f*2)%1
  disk(12*Math.sin(j*5),-45-v*124,12+v*19,'#44263060')
 }
 for(let j=0;j<3;j++){
  const w=47-j*9,h=155-j*26+Math.sin(f*42)*12
  poly([[-w,0],[-w,-74],[-w*.65,-60],[-w*.52,-h*.85],[-9,-100],[3,-h],[14,-h*.64],[30,-h*.8],[w,-56],[w,0]],['#fa4114','#ff981c','#ffe672'][j])
 }
 c.rotate(f*4)
 const outline=[[-38,-9],[-22,-34],[4,-42],[34,-24],[41,7],[25,33],[-8,40],[-34,22]]
 disk(0,0,45,'#fff395');poly(outline,'#351c24')
 poly([[-28,-8],[-20,-28],[1,-35],[19,-18],[7,5],[-13,12]],'#864033')
 poly([[15,6],[28,-18],[34,7],[21,26],[-5,32]],'#5a2d31')
 poly([[-22,-11],[-9,-25],[3,-24],[-5,-9]],'#ad5940')
 for(const line of [[[-38,-9],[-17,-3],[-13,12],[3,16],[9,37]],[[34,-24],[13,-14],[9,0],[-13,12]],[[4,-42],[1,-25],[13,-14]]]){
  strokePath(line,'#ff4910',7);strokePath(line,'#ffca41',3)
 }
 c.restore()
}
function impactWave(e,t){
 if(t>1.1)return
 const r=e.radius,fade=1-t/1.1,wave=r*(1-Math.pow(1-Math.min(1,t/.45),3))
 c.globalAlpha=fade
 meteorRing(r,'#ffb74999',3)
 if(t<.21)disk(0,0,r*(1-t/.21),'#fff4c4bf')
 meteorRing(wave,'#ff5423',18*fade)
 meteorRing(wave,'#ffed94',7*fade)
 for(let k=0;k<32;k++){
  const a=k*2.4,d=wave*(.26+.095*(k%9))
  const x=Math.cos(a)*d,y=Math.sin(a)*d-145*t*(1-t)
  const size=(6+k%12)*fade
  disk(x,y,size*1.35,'#fa661b')
  poly([[x-size,y],[x,y-size],[x+size,y+size*.4],[x,y+size]],k%3?'#4e2c2b':'#ffe16a')
 }
 const text=(e.shattered?'碎冰 ':e.heavy?'天崩 ':'陨击 ')+Math.round(e.amount).toLocaleString()
 c.font='bold 25px sans-serif';c.textAlign='center'
 c.strokeStyle='#361929';c.lineWidth=6;c.strokeText(text,0,-38-56*t)
 word(0,-38-56*t,text,25,'#ffe695')
}
function drawMeteors(ground){
 for(const e of b.meteors){
  const t=b.time-e.at
  c.save();c.translate(e.x,e.y)
  if(ground){if(e.impacted)crater(e,Math.max(0,t))}
  else if(!e.impacted)fallingRock(e,t)
  else impactWave(e,Math.max(0,t))
  c.restore()
 }
}
