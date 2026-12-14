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
 disk(0,0,wave*r,'#d13b263d')
 for(let k=0;k<14;k++){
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
 const reach=r*(1-(1-t)**4)
 disk(0,0,reach,'#51bceb69')
 for(let k=0;k<6;k++){
  c.rotate(Math.PI/3)
  const d=reach*.85
  strokePath([[0,0],[0,-d]],'#398bd1',7)
  strokePath([[0,0],[0,-d]],'#c9fcff',3)
  for(const m of [-1,1])strokePath([[0,-d*.52],[m*d*.2,-d*.72]],'#dfffff',3)
  const w=7+6*(1-t)
  poly([[-w,-d*.7],[0,-reach],[w,-d*.7],[0,-d*.53]],'#578bd9')
  poly([[-w,-d*.7],[0,-reach],[0,-d*.53]],'#f3ffff')
  leaf(w*2,-reach*.72,9,t*4,'#9febff')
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
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6,d=wave*r*(k%2?.28:1)
  star.push([Math.cos(a)*d,Math.sin(a)*d])
 }
 poly(star,'#ffae39aa')
 strokePath([...star,star[0]],'#b05830',7)
 strokePath([...star,star[0]],'#ffda66',3)
 for(let k=0;k<15;k++){
  const a=k*2.4,d=wave*r*(.25+.12*(k%7))
  leaf(Math.cos(a)*d,Math.sin(a)*d-90*t*(1-t),13-7*t,a+t*5,k%2?'#fff0a4':'#f48939')
 }
 c.restore()
 disk(0,0,26*(1-t),'#fff7c4')
}
function toxicVines(e,t,r){
 const grow=1-(1-t)**4
 disk(0,0,r*grow,'#60a33052')
 for(let k=0;k<7;k++){
  c.rotate(circle/7)
  const d=r*grow
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(28,-d*.42,0,-d)
  c.strokeStyle='#357034';c.lineWidth=7;c.stroke()
  c.strokeStyle='#b8e861';c.lineWidth=2;c.stroke()
  leaf(19,-d*.56,12,-.7,'#70b735')
  leaf(-3,-d*.78,10,.6,'#bded58')
  disk(0,-d,5,'#e0f75d')
 }
 for(let k=0;k<9;k++){
  const x=Math.cos(k*2.4)*r*.65,y=Math.sin(k*2.4)*r*.65-26*t
  disk(x,y,4+6*t,'#7ac539ab');disk(x-2,y-3,2,'#efffac')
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
const impactArt=[featherVolley,fireBloom,iceBloom,arcChain,starStrike,toxicVines,prismRay,cyclone]
function attackFx(e){
 const i=e.g.i,t=Math.max(0,Math.min(1,(b.time-e.start)/(e.end-e.start)))
 const r=e.radius
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=1-t**3
 if(i!==0&&i!==3&&i!==6)c.translate(e.x,e.y)
 impactArt[i](e,t,r)
 if(i===0||i===3||i===6)c.translate(e.x,e.y)
 if(e.ult||e.proc||i===4){
  const title=(e.proc||'✦')+' '+Math.round(e.amount)
  c.font='bold 19px sans-serif';c.textAlign='center';c.strokeStyle='#301a30';c.lineWidth=4
  c.strokeText(title,0,-24-38*t);word(0,-24-38*t,title,19,'#ffed9c')
 }
 c.restore()
}
