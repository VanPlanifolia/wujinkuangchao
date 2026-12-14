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
 if(a===3)return lagoon(p.level)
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
 beginFrame();overview()
 let a=chapter(b?.demo?0:p.level)
 if(a===3)currentMarkers(p.level)
 if(b){drawRemains();drawMeteors(true)}
 layout().forEach(({x,y,i},j)=>{
 const rank=towerOrdinal(layout(),i,j)
 turret(x,y,i,j===focus,i===4?rank<meteorLimit(p):p.evolved[i])
 if(!b&&j===focus){disk(x,y,stats(p,i,p.level,rank).range,'#fffacd24');c.strokeStyle='#fff5ac';c.stroke()}
 })
 if(!b&&preview){
 let {x,y,i}=preview
 const rank=towerOrdinal(layout(),i,drag<0?layout().length:drag)
 disk(x,y,stats(p,i,p.level,rank).range,'#fffacd32');c.strokeStyle='#fff5ac';c.stroke()
 if(valid(x,y,drag)&&sheets.towers)pixelTower(x,y,i,true,i===4?rank<meteorLimit(p):p.evolved[i])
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
 pixelEffects()
 drawMeteors(false)
 if(boss)drawMob(boss,a)
}
function lagoon(n){
 const W=worldW(n),H=worldH(n)
 let seed=421+n,rand=()=> (seed=seed*16807%2147483647)/2147483647
 const deep=c.createLinearGradient(0,0,0,H)
 deep.addColorStop(0,'#154266');deep.addColorStop(.55,'#126183');deep.addColorStop(1,'#0e3856')
 c.fillStyle=deep;c.fillRect(0,0,W,H)
 for(let k=0;k<17500;k++){
 const x=rand()*W|0,y=rand()*H|0
 c.fillStyle=k%4?'#7bfff620':'#06173325'
 c.fillRect(x,y,3+rand()*13,2)
 if(k%4===0)c.fillRect(x+10,y+3,4,2)
 }
 c.save()
 c.lineJoin='round'
 for(const width of [110,82,56,34]){
 strokePath(routes[n],'#4be7ed15',width)
 }
 c.setLineDash([11,24])
 strokePath(routes[n],'#aaffe98c',3)
 c.restore()
 for(const {x,y,r} of islands(n)){
 for(const [dr,col,dy] of [[18,'#138da1',3],[12,'#32bfb5',2],[8,'#98eee0',2],[5,'#765438',4],[4,'#ffd187',0],[0,'#619539',0],[-4,'#95c052',0]]){
 c.fillStyle=col
 for(let h=-r-dr;h<=r+dr;h+=2){
 const w=Math.round(Math.sqrt((r+dr)**2-h*h))
 c.fillRect(x-w,y+h+dy,2*w,2)
 }}
 for(let j=0;j<300;j++){
 const a=rand()*6.28,d=rand()*(r-6)
 c.fillStyle=j%3?'#52813488':'#deef7888'
 c.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,4,3)
 }
 sprite('world',rand()<.65?2:3,x-r*.82,y+8,25+Math.floor(rand()*10))
 sprite('world',rand()<.72?0:1,x+r*.8,y-19,28+Math.floor(rand()*17))
 }
 sprite('world',15,27,seaY(n,0),64)
 sprite('towers',8,W-31,seaY(n,W),72)
}
function currentMarkers(n){
 const r=routes[n]
 for(let k=8;k<r.length-1;k+=5){
 const [x,y]=r[k],[u,v]=r[k+1]
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
 c.globalAlpha=b?.38:.96
 strokePath([[-10,-10],[4,0],[-10,10]],'#abfffb',3);c.restore()
 }
 if(!b)for(const {x,y,r} of islands(n)){
 c.save();c.setLineDash([4,5]);c.strokeStyle='#fff6bb';c.lineWidth=4
 c.beginPath();c.arc(x,y,r-28,0,Math.PI*2);c.stroke();c.restore()
 }
}
