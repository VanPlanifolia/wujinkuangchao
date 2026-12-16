function strokePath(points,color,width){
 c.beginPath()
 for(let p of points)c.lineTo(...p)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}

const circle=Math.PI*2
function leaf(x,y,size,angle,color){
 c.save();c.translate(x,y);c.rotate(angle)
 poly([[-size,0],[0,-size*.42],[size,0],[0,size*.42]],color)
 c.restore()
}
function featherVolley(e,t){
 for(const [x,y] of e.points.slice(0,e.ult?10:5)){
  const a=Math.atan2(y-e.g.y,x-e.g.x),dist=Math.hypot(x-e.g.x,y-e.g.y)
  c.save();c.translate(x,y);c.rotate(a)
  c.translate(-Math.min(140,dist)*(1-Math.min(1,t*4))**2,0)
  strokePath([[-27,0],[0,0]],'#5f4825',4)
  strokePath([[-27,-1],[0,-1]],'#ffe598',2)
  poly([[8,0],[-5,-6],[-2,0],[-5,6]],'#faffda')
  poly([[-17,0],[-30,-6],[-26,0],[-30,6]],'#74e588')
  for(const m of [-1,1])leaf(-16-43*t,m*21*t,7,m*t*4,'#acff82')
  c.restore()
 }
}
function fireBloom(e,t,r){
 const wave=1-(1-t)**5
 for(let k=0;k<12*graphics.particles;k++){
  const a=k*2.4,d=r*t
  disk(d*Math.cos(a),d*Math.sin(a)-160*t*(1-t),7*(1-t),'#ffb51c')
 }
 disk(0,0,wave*r,'#d13b263d')
 disk(0,0,wave*r*.74,'#ff681c42')
 disk(0,0,wave*r*.46,'#ffb63373')
 for(let k=0;k<14*graphics.particles;k++){
  const a=k*2.4,d=wave*r*(.25+.13*(k%6)),x=Math.cos(a)*d,y=Math.sin(a)*d
  const h=(34+k%5*7)*(1-t),w=h*.43
  disk(x,y-h*.23,w,'#e9461f')
  poly([[x-w,y],[x-w*.85,y-h*.73],[x-w*.3,y-h*.46],[x+w*.4,y-h],[x+w,y]],'#ff8b23')
  poly([[x-w*.6,y],[x+w*.24,y-h*.57],[x+w*.7,y]],'#fff28a')
  disk(x+8*Math.sin(t*9+k),y-64*t,3,'#ffda4d')
 }
 disk(0,0,32*(1-t),'#fff7cb')
}
function iceBloom(e,t,r){
 const d=r*t
 disk(0,0,d,'#74e7ff22')
 for(const [lag,color,width] of [[0,'#97ffff',5],[.04,'#ffffff',2],[.16,'#77dfff',3]]){
  if(t>lag)meteorRing(r*(t-lag),color,width)
 }
}
function arcChain(e,t){
 let prev=[e.g.x,e.g.y-25]
 const nodes=e.points.slice()
 while(nodes.length){
  let k=0
  const dist=p=>(p[0]-prev[0])**2+(p[1]-prev[1])**2
  for(let j=1;j<nodes.length;j++)if(dist(nodes[j])<dist(nodes[k]))k=j
  const next=nodes.splice(k,1)[0],path=[prev]
  for(let j=1;j<7;j++)path.push(prev.map((v,m)=>v+(next[m]-v)*j/7+10*Math.sin(j*17+m*21+Math.floor(t*7))))
  path.push(next)
  strokePath(path,'#57249c',10);strokePath(path,'#ad77ff',6);strokePath(path,'#fffaff',2)
  disk(...next,5,'#fbfaff')
  const [x,y]=path[3]
  strokePath([[x,y],[x+9,y-13],[x+3,y-19],[x+16,y-30]],'#d9bcff',2)
  prev=next
 }
}
function starStrike(e,t,r){
 const wave=1-(1-t)**4
 c.save();c.rotate(t*.6)
 const star=[]
 for(let k=0;k<12*graphics.particles;k++){
  const a=k*Math.PI/6,d=wave*r*(k%2?.28:1)
  star.push([Math.cos(a)*d,Math.sin(a)*d])
 }
 poly(star,'#ffae39aa')
 strokePath([...star,star[0]],'#b05830',7)
 strokePath([...star,star[0]],'#ffda66',3)
 for(let k=0;k<15*graphics.particles;k++){
  const a=k*2.4,d=wave*r*(.25+.12*(k%7))
  leaf(Math.cos(a)*d,Math.sin(a)*d-90*t*(1-t),13-7*t,a+t*5,k%2?'#fff0a4':'#f48939')
 }
 c.restore()
 disk(0,0,26*(1-t),'#fff7c4')
}
function toxicVines(e,t,r){
 for(let k=0;k<19*graphics.particles;k++){
  const d=r*(.5+.5*(k%4)/3)*t,x=d*Math.cos(k*2.4),y=d*Math.sin(k*2.4)-135*t*(1-t)
  disk(x,y,8*(1-t),'#86df36');disk(x-2,y-2,3*(1-t),'#eeff97')
 }
}
function prismRay(e,t){
 const [x,y]=e.points[0],source=[e.g.x,e.g.y-28]
 for(const dest of e.points.slice(0,6)){
  const from=dest===e.points[0]?source:[x,y]
  strokePath([from,dest],'#ea772a99',22*(1-t))
  strokePath([from,dest],'#ffde71',9*(1-t))
  strokePath([from,dest],'#fff',4*(1-t))
  for(let k=0;k<4;k++)leaf(...dest,19*(1-t),k*Math.PI/4+t,'#fffcbd')
 }
}
function cyclone(e,t,r){
 for(let k=0;k<6;k++){
  const d=r*(.24+.13*k)*(1-t*.3),y=12-k*13
  const a=t*11+k
  c.beginPath();c.ellipse(Math.cos(a)*6,y,d,d*.32,0,a,a+4.7)
  c.strokeStyle=k%2?'#d9fff5':'#4cf6c7';c.lineWidth=3+k*.75;c.stroke()
  leaf(Math.cos(a)*d,y+Math.sin(a)*d*.32,9,a,'#a4f245')
 }
}
function drawCasts(){
 for(const e of b.casts){
  const t=(b.time-e.start)/(e.end-e.start)
  c.save()
  if(e.g.i===9)venomSurge(e,t)
  else if(e.seen){c.translate(e.g.x,e.g.y);iceBloom(e,t,e.radius)}
  else{
   const acid=e.i===5
   for(let k=6;k>=0;k--){
    const f=Math.max(0,t-k*.022)
    const x=e.g.x+(e.hit.x-e.g.x)*f,y=e.g.y+(e.hit.y-e.g.y)*f-25*(1-f)-(acid?130:420)*f*(1-f)
    disk(x,y,14-k*1.6,acid?'#69bf36':'#f4541c')
    disk(x-2,y-2,8-k,acid?'#cdff55':'#ffbf25')
    if(!k)disk(x-5,y-5,4,'#fff9af')
   }
  }
  c.restore()
 }
}
function drawBogs(){
 for(const e of b.bogs){
  c.save();c.translate(e.x,e.y);c.globalAlpha=Math.min(.68,e.end-b.time)
  if(e.source===9){miasmaPool(e);c.restore();continue}
  disk(0,0,e.radius,'#447a21');meteorRing(e.radius,'#a1dd45',3)
  for(let j=0;j<20;j++){
   const d=e.radius*(.18+.075*(j%10)),x=d*Math.cos(j*2.4),y=d*Math.sin(j*2.4)
   oval(x,y,e.radius*.14,e.radius*.09,'#77ac29')
   const r=2+4*((b.time+j*.37)%1)
   disk(x,y,r,'#b5f144');disk(x-1,y-1,r*.55,'#537725')
  }
  c.restore()
 }
}
const impactArt=[featherVolley,fireBloom,iceBloom,arcChain,starStrike,toxicVines,prismRay,cyclone]
function attackFx(e){
 const i=e.g.i===9?5:e.g.i,t=Math.max(0,Math.min(1,(b.time-e.start)/(e.end-e.start)))
 const r=e.radius
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=1-t**3
 if(i!==0&&i!==3&&i!==6)c.translate(e.x,e.y)
 if(e.g.i===9)miasmaBloom(e,t,r)
 else impactArt[i](e,t,r)
 if(i===0||i===3||i===6)c.translate(e.x,e.y)
 if(e.ult||e.proc||i===4){
  const title=(e.proc||'✦')+' '+Math.round(e.amount)
  c.font='bold 19px sans-serif';c.textAlign='center';c.strokeStyle='#301a30';c.lineWidth=4
  c.strokeText(title,0,(e.g.i===9?-64:-24)-38*t);word(0,(e.g.i===9?-64:-24)-38*t,title,19,'#ffed9c')
 }
 c.restore()
}

function drawShards(){
 for(const e of b.lava){
  if(b.time>=e.at)continue
  const t=(b.time-e.start)/(e.at-e.start)
  for(let j=4;j>=0;j--){
   const f=Math.max(0,t-.06*j),x=e.fromX+(e.x-e.fromX)*f
   const y=e.fromY+(e.y-e.fromY)*f-10*(1-f)-180*f*(1-f)
   disk(x,y,7-j,j?'#f76a26':'#98281a')
   if(!j)disk(x-1,y-1,4,'#fff59b')
  }
 }
}
function drawLava(){
 for(const e of b.lava){
  const age=b.time-e.at
  if(age<0)continue
  const r=e.radius
  c.save();c.translate(e.x,e.y)
  c.globalAlpha=Math.min(.88,(e.end-b.time)*2)
  disk(0,0,r,'#85241c')
  disk(0,0,r*.87,'#ed5918')
  for(let j=0;j<7;j++){
   const a=j*2.4,d=r*(.36+.31*Math.sin(age*4+j))
   disk(Math.cos(a)*d,Math.sin(a)*d,r*.18,j%2?'#ab3722':'#ffba36')
  }
  if(age<.2)meteorRing(r*(.45+age*3),'#fff3a5',3)
  for(let j=0;j<3;j++){
   const t=(age*1.6+j*.31)%1,x=(j-1)*r*.53,h=r*(1-t)
   poly([[x-5,1],[x-3,-h*.45],[x+3,-h],[x+6,0]],'#ffcf47')
   disk(x,-r*(.3+t),2*(1-t),'#ffeca2')
  }
  c.restore()
 }
}