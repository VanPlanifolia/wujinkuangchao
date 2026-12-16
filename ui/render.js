const canvas=document.querySelector('#map'),ctx=canvas.getContext('2d'),bg=document.createElement('canvas')
bg.width=1120;bg.height=640
let c
function disk(x,y,r,color){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
function poly(points,color){c.beginPath();for(let pt of points)c.lineTo(...pt);c.closePath();c.fillStyle=color;c.fill()}
function word(x,y,s,size=16,color='#fff'){c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y)}
let terrainKey=null
function terrain(a){
 frameWorld(b?.demo?0:p.level)
 const key=[view.n,!!sheets.world,!!sheets.towers].join('/')
 if(terrainKey===key)return
 terrainKey=key
 c=bg.getContext('2d')
 if(a>=3)return lagoon(p.level)
 let [grass,dark,leaf,tip]=[['#518c60','#1f5044','#2b6e49','#79b75d'],['#b8794e','#733f34','#984f36','#efaa54'],['#729ca9','#2d4c69','#416b84','#bbdddd']][a]
 c.fillStyle=grass;c.fillRect(0,0,bg.width,bg.height)
 let seed=91+p.level,rand=()=> (seed=seed*16807%2147483647)/2147483647
 groundTiles(a,rand)
 scenery(a,rand)
 c.lineJoin='round'
 for(let [w,col] of [[82,dark],[77,'#956237'],[69,'#edc384'],[62,'#dba868'],[55,'#edbe81']]){
 c.beginPath();for(let pt of routes[b?.demo?0:p.level])c.lineTo(...pt)
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=1;i<routes[b?.demo?0:p.level].length;i++){
 let [x,y]=routes[b?.demo?0:p.level][i-1],[u,v]=routes[b?.demo?0:p.level][i]
 for(let k=0;k<65;k++){let f=rand();c.fillStyle=k%3?'#94643537':'#fff2ba73';c.fillRect(Math.round(x+(u-x)*f+(rand()-.5)*49),Math.round(y+(v-y)*f+(rand()-.5)*49),2+Math.floor(rand()*6),3)}
 c.save();c.translate((x+u)/2,(y+v)/2);c.rotate(Math.atan2(v-y,u-x));word(0,7,'❯',20,'#aa7e4c');c.restore()
 }
 for(let [x,y,t] of [[21,routes[b?.demo?0:p.level][0][1],'☠'],[bg.width-24,routes[b?.demo?0:p.level].at(-1)[1],'♜']]){if(x<50&&sprite('world',15,29,y-6,66))continue
 if(x>1000&&sprite('towers',8,bg.width-31,y-5,72))continue
 disk(x,y,23,dark);word(x,y+10,t,29,'#ffe7ac')}
}
function draw(){
 beginFrame();overview();positionTowerMenu()
 let a=chapter(b?.demo?0:p.level)
 if(a>=3)currentMarkers(p.level)
 if(b){drawRemains();drawBogs();drawLava();drawMiasma();drawMeteors(true)}
 layout().forEach(({x,y,i},j)=>{
 const rank=towerOrdinal(layout(),i,j)
 turret(x,y,i,j===focus,p.evolved[i])
 if(j===focus&&drag<0){disk(x,y,b?.guns[j]?.range??stats(p,i,p.level,rank).range,'#fffacd24');c.strokeStyle='#fff5ac';c.stroke()}
 })
 if(!b&&preview){
 let {x,y,i}=preview
 const rank=towerOrdinal(layout(),i,drag<0?layout().length:drag)
 disk(x,y,stats(p,i,p.level,rank).range,'#fffacd32');c.strokeStyle='#fff5ac';c.stroke()
 if(valid(x,y,drag)&&sheets.towers)pixelTower(x,y,i,true,p.evolved[i])
 else disk(x,y,26,valid(x,y,drag)?towers[i][2]:'#e76756')
 }
 if(!b)return
 let boss=null
 const xmax=view.x+bg.width/view.z+56,ymax=view.y+bg.height/view.z+56
 for(let u of b.units){
 if(u.x<view.x-56||u.x>xmax||u.y<view.y-56||u.y>ymax)continue
 if(u.boss)boss=u
 else drawMob(u,a)
 }
 drawDebris()
 pixelEffects();drawCasts();drawShards()
 drawMeteors(false)
 if(boss)drawMob(boss,a)
}
function lagoon(n){
 const w=worldW(n),h=worldH(n),lava=n>=40
 let seed=1921+n,rand=()=> (seed=seed*16807%2147483647)/2147483647
 const {land,ports,goal}=navigation(n)
 // Low-resolution current bands and broken crust, baked once per level.
 const palette=lava?['#251e2b','#30232f','#3b2731','#4a2931','#632f32','#803633','#a14531','#c46038']:['#093151','#0c4266','#0e5076','#105b84','#13678d','#14759a','#1985a2','#2195a6']
 for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=8){
  const u=x+53*Math.sin(y/84+n),v=y+37*Math.sin(x/89)
  const field=Math.sin(u/124+v/63)+Math.sin(v/95-u/86)+.54*Math.sin(u/38+v/24)+.28*Math.sin(v/10+u/18)
  const k=lava?7.1-Math.sqrt(Math.abs(field))*4.9+.65*rand():3.5+field*1.3+rand()
  c.fillStyle=palette[Math.max(0,Math.min(7,Math.floor(k)))]
  c.fillRect(x,y,8,6)
 }
 for(let k=0;k<6000;k++){
  c.fillStyle=lava?(k%2?'#e7976b35':'#42152d65'):'#91efff41'
  c.fillRect(rand()*w,rand()*h,4+rand()*(lava?9:22),2+rand()*3)
 }
 if(lava){c.fillStyle="#180e2222";c.fillRect(0,0,w,h)}
 for(const {x,y,r} of land){
  const edge=Array.from({length:48},(_,j)=>[j*Math.PI/24,rand()*9])
  const ring=(dr,dy,col)=>poly(edge.map(([a,q])=>[x+(r+q+dr)*Math.cos(a),y+dy+(r+q+dr)*Math.sin(a)]),col)
  ring(28,4,lava?'#a7402b55':'#39f2da3d')
  ring(14,3,lava?'#be693e':'#8ef9ee')
  ring(6,9,lava?'#612032':'#036978')
  ring(4,0,lava?'#281625':'#b48043')
  ring(0,-4,lava?'#93504b':'#ffdb88')
  ring(-12,-4,lava?'#4a3646':'#5e983e')
  ring(-18,-6,lava?'#624250':'#90bd50')
  for(let k=0;k<260;k++){
   const a=rand()*circle,d=Math.sqrt(rand())*(r-23)
   c.fillStyle=lava?(k%2?'#271c364d':'#be756342'):(k%2?'#38653944':'#fff08455')
   c.fillRect(x+d*Math.cos(a),y+d*Math.sin(a),4+rand()*13,4)
  }
  for(let j=0;j<11;j++){
   const a=j*circle/11+rand()*.24,u=x+(r-13)*Math.cos(a),v=y+(r-13)*Math.sin(a)
   if(!lava){if(j%3===0)sprite('world',rand()<.5?2:3,u,v,34+rand()*23);continue}
   const z=9+rand()*18
   poly([[u-z,v+7],[u-5,v-z],[u+10,v-z*.7],[u+z,v+7]],'#2e2030')
   poly([[u-z,v+7],[u-5,v-z],[u+2,v-6]],'#b96552')
   if(j%3===0)strokePath([[u-6,v+4],[u+1,v-7],[u+8,v-1]],'#dd854b',3)
  }
 }
 for(const [x,y] of ports){
  disk(x,y,44,'#260f2eee');disk(x,y,35,'#981f35')
  c.strokeStyle='#ffab65';c.lineWidth=5;c.stroke()
  word(x,y+14,'☠',42,'#fff4ce')
 }
 disk(...goal,64,'#092537db');c.strokeStyle='#ffe88b';c.lineWidth=6;c.stroke()
 sprite('towers',8,...goal,102)
 word(goal[0],goal[1]+(goal[1]>h-105?-78:94),lava?'熔心堡':'守望港',30,'#fff5bc')
}
function currentMarkers(n){
 const {land,paths,ports}=navigation(n)
 const time=b?.time||0
 const {main,second,phase}=assault(n,time)
 if(n>=40)for(let j=0;j<100;j++){
  const f=(time*.44+j*.37)%1
  disk((j*793)%bg.width+18*Math.sin(f*4),(j*139)%bg.height-90*f,4*(1-f),'#f3ae7399')
 }
 for(let j=0;j<ports.length;j++){
  const [x,y]=ports[j],hot=j===main||j===second
  const track=paths[j+(phase%3)*ports.length]
  const [u,v]=track.find(([a,b])=>Math.hypot(a-x,b-y)>100)||track[1]
  if(hot){
   c.save();c.translate(x,y)
   meteorRing(51+5*Math.sin(time*5),'#ff563b',6)
   c.restore()
  }
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
  for(let k=0;k<3;k++){
   const d=61+23*k+(time*30)%23
   strokePath([[d,-13],[d+12,0],[d,13]],hot?'#ff6841':'#ffce88',hot?9:5)
  }
  c.restore()
 }
 if(!b)for(const {x,y,r} of land){
  c.save();c.setLineDash([11,11]);c.strokeStyle='#fff6bb';c.lineWidth=3
  c.beginPath();c.arc(x,y,r-28,0,circle);c.stroke();c.restore()
 }
}
