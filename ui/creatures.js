const breeds=['虫族','哥布林','野兽','精怪','恶魔','软体蠕虫']
const breed=[5,1,0,0,3,2,1,3,5,0,3,4,5,2,4,0,2,3,5,3,1,4,0,4]
const inks=['#a9e575','#99d661','#5195bb','#ffbb38','#7be4bf','#ce653a','#b7d84a','#c493ff','#ec9e47','#ecad36','#96edff','#f66a54','#d887d4','#888dc8','#9273dc','#ffa92a','#72b596','#c6a2ff','#dc6674','#65ceff','#51c998','#ff8040','#bea2ff','#e778c0']
for(const [,k,,,,col] of additions){breed.push(k);inks.push(col)}
function oval(x,y,w,h,col,edge){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI)
 if(edge){c.lineWidth=3;c.strokeStyle=edge;c.stroke()}
 c.fillStyle=col;c.fill()
}
function creature(t,frame){
 const kind=breed[t],ink=inks[t],rim='#231d32',ivory='#fff4c5'
 let a=frame*Math.PI/6,s=Math.sin(a),h=Math.cos(a)
 c.lineJoin='round';c.lineCap='round'
 oval(0,13,17,5,'#29192c55')
 if(kind===5){
 for(let j=4;j>=0;j--){
 let x=11-j*(6.4+.9*h),y=4-4*Math.sin(a-j*.95)
 oval(x,y,9-j,10-j,ink,rim)
 oval(x-1,y-5,4-j*.55,2,'#ffffff8a')
 }
 c.translate(11,4-s*4)
 }else if(kind===0){
 for(let j=-1;j<=1;j++)for(let m of [-1,1]){
 let x=j*10
 strokePath([[x,0],[x-4,10*m],[x+s*5*(j?1:-1),m*16]],rim,3)
 }
 oval(-4,0,14,12+s,ink,rim)
 strokePath([[-17,0],[5,0]],rim,2)
 oval(-7,-6,6,2,'#ffffff9a')
 for(let y of [-6,6])strokePath([[10,y],[20,y*1.6],[22,y*.6]],ivory,3)
 c.translate(10,0);oval(0,0,9,9,ink,rim)
 }else if(kind===1){
 for(let m of [-1,1])oval(6*m+s*3,12+m*s*3,4,4,'#985338',rim)
 c.translate(0,-Math.abs(s)*3)
 oval(0,6,10,7,'#9d4734',rim)
 for(let m of [-1,1]){
 poly([[7*m,-9],[22*m,-15+s*2],[12*m,0],[7*m,1]],rim)
 poly([[8*m,-7],[19*m,-12+s*2],[10*m,-2]],ink)
 }
 oval(0,-4,13,11,ink,rim)
 poly([[-12,-10],[0,-19],[12,-10]],'#a84a35')
 c.translate(1,-3)
 }else if(kind===2){
 for(let m of [-1,1])strokePath([[m*9,4],[m*9+s*5,13+m*h*3]],rim,6)
 strokePath([[-9,2],[-18,-1],[-23,-11+s*5]],rim,6)
 c.translate(0,-Math.abs(s)*3)
 oval(-4,1,13,9,ink,rim)
 c.translate(9,-3)
 for(let m of [-1,1])poly([[m*10,-4],[m*10,-17],[0,-7]],rim)
 oval(0,0,11,10,ink,rim);oval(4,6,7,4,ivory)
 }else if(kind===3){
 c.translate(0,4*s)
 for(let m of [-1,1]){
 oval(13*m,-6+5*h,8,5,ink+'aa','#dcffff')
 disk(17*m,8+4*h,2,ivory)
 }
 poly([[-11,1],[0,18],[11,1]],ink)
 oval(0,-2,12,12,ink,rim)
 poly([[-6,-12],[0,-21],[6,-12]],ivory)
 oval(-4,-8,4,2,'#ffffffaa')
 }else{
 c.translate(0,s*3)
 for(let m of [-1,1]){
 poly([[6*m,5],[15*m,-6],[25*m,-9+7*h],[20*m,8+6*h],[14*m,5],[10*m,12]],rim)
 poly([[10*m,4],[21*m,-5+6*h],[17*m,4+5*h]],ink)
 poly([[3*m,-7],[14*m,-19],[12*m,0]],ivory)
 }
 oval(0,0,12,12,ink,rim)
 poly([[-6,5],[0,11],[6,5]],rim)
 }
 if(t>=48){
 const accent=['#ffef85','#7cffee','#ffe3f9'][t%3]
 const bob=Math.round(2*s)
 if(t%3===0){
 for(const m of [-1,1])poly([[m*3,-7],[m*11,-15+bob],[m*9,-6]],accent)
 }else if(t%3===1){
 strokePath([[-8,-7],[0,-10],[8,-7]],rim,5)
 poly([[0,-15+bob],[5,-10+bob],[0,-5+bob],[-5,-10+bob]],accent)
 }else{
 for(const m of [-1,1]){
 strokePath([[m*5,-6],[m*10,-13+bob]],rim,2)
 disk(m*10,-13+bob,3,accent)
 }
 }
 }else if(t>=24){
 const accent=['#ffdc78','#79ffc5','#d1e8ff','#ff8c71'][t%4]
 if(t%3===0)poly([[-8,-7],[-5,-15],[0,-11],[6,-16],[8,-7]],accent)
 else if(t%3===1)strokePath([[-8,-7],[0,-10],[8,-7]],accent,3)
 else for(let m of [-1,1])poly([[m*7,-5],[m*14,-14],[m*11,-4]],accent)
 }
 for(let m of [-1,1]){
 let x=4*m+1
 oval(x,0,2.8,3.7,rim)
 disk(x+1,-1,1.4,kind===4?'#ffdc42':'white')
 if(kind===1||kind===4)strokePath([[x+4*m,-5],[x-2*m,-2]],rim,2)
 }
}
const atlas=document.createElement('canvas')
atlas.width=12*56;atlas.height=mobs.length*56
c=atlas.getContext('2d')
for(let t=0;t<mobs.length;t++)for(let j=0;j<12;j++){
 c.save();c.translate(j*56+28,t*56+28);creature(t,j);c.restore()
}
// Cache the twelve poses at native pixel scale before drawing crowds.
const pixelMobs=document.createElement('canvas')
pixelMobs.width=12*28;pixelMobs.height=28*mobs.length
pixelMobs.getContext('2d').drawImage(atlas,0,0,pixelMobs.width,pixelMobs.height)
function drawMob(u,a){
 const {x,y}=u,t=u.boss?[1,16,14,38,71][a]:u.type
 const size=u.boss?68:u.elite?40:23+t%4*2
 const phase=(u.d*.22+u.off+36)%12
 const frame=Math.floor(Math.floor(phase*graphics.frames/12)*12/graphics.frames)
 if(u.elite||u.boss){disk(x,y,size*.45,'#ffbc3dcc');word(x,y-size*.39,'♛',18,'#ffe985')}
 if(u.boss&&a>=3){
 oval(x,y+30,46,12,'#0a3456aa');c.drawImage(pixelMobs,frame*28,t*28,28,28,x-52,y-52,104,104);word(x,y-25,'♛',29,'#ffe667')
 }else if(u.boss&&sheets.world){oval(x,y+25,39,11,'#1a1b3477');sprite('world',12+a,x,y-6+Math.round(Math.sin(frame*Math.PI/6)*3),82)}
 else c.drawImage(pixelMobs,frame*28,t*28,28,28,Math.round(x-size/2),Math.round(y-size/2),size,size)
 if(u.exposed>b.time||u.support){
  const line=y+size*.4
  if(u.exposed>b.time){c.fillStyle='#ff9656';c.fillRect(x-6,line,12,3)}
  else{
   if(u.support&GUARD){c.fillStyle='#9ae4ff';c.fillRect(x-7,line,4,3)}
   if(u.support&VEIL){c.fillStyle='#dbabff';c.fillRect(x-2,line,4,3)}
   if(u.support&MEND){c.fillStyle='#94f095';c.fillRect(x+3,line,4,3)}
  }
 }
 if(u.flash>b.time||u.freeze>b.time)disk(x,y,size*.34,u.freeze>b.time?'#b4faffaa':(u.flashColor||'#fffce9')+'98')
 if(u.openUntil>b.time||u.stagger>b.time||u.melt>b.time){
 c.strokeStyle=u.stagger>b.time?'#b3efff':'#ffdd65';c.lineWidth=2
 c.beginPath();c.arc(x,y,size*.53,b.time*5,b.time*5+4.8);c.stroke()
 }
 if(u.cocoon>b.time||u.resist>b.time||u.dive>b.time){
 c.strokeStyle='#89ffff';c.lineWidth=2;c.beginPath();c.arc(x,y,size*.5,0,7);c.stroke()
 }
 if(u.scorch>b.time||u.burn>b.time||u.poison>b.time||u.mark>b.time||u.slow>b.time){
 c.fillStyle=u.scorch>b.time||u.burn>b.time?'#ff6427':u.poison>b.time?'#cbff55':u.mark>b.time?'#cb82ff':'#84efff'
 c.fillRect(x-3,y-size*.44,6,4)
 }
 if(u.fragile&&u.poison>b.time){
 if(b.venom===2){
 c.fillStyle='#221b32';c.fillRect(x-10,y-17,20,4)
 c.fillStyle='#caff49';c.fillRect(x-10,y-16,20*u.venomStacks/b.hitsNeeded,2)
 }
 if(u.elite||u.boss)word(x,y-20,'+'+u.fragile+'%',13,'#ecff92')
 }
 if(u.boss){
 word(x,y-48,bosses[a]);c.fillStyle='#372636';c.fillRect(x-36,y-43,72,6)
 c.fillStyle='#ffcc64';c.fillRect(x-35,y-42,70*u.hp/u.max,4)
 }
}
function animateBook(){
 if(modal.hidden||page!==5||document.hidden)return

 const f=Math.floor(performance.now()/70)%12
 modal.querySelectorAll('[data-mob],#portrait').forEach(el=>{
 const g=el.getContext('2d');g.clearRect(0,0,56,56)
 g.imageSmoothingEnabled=false;g.drawImage(pixelMobs,f*28,+(el.dataset.mob??bookMob)*28,28,28,0,0,56,56)
 })
}
setInterval(animateBook,70)
