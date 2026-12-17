const sheets={}
function prepareSheet(name,edges){
 const image=new Image()
 image.onload=()=>{
 const cells=[]
 for(let i=0;i<16;i++){
 const sprite=document.createElement('canvas'),row=i>>2,x=Math.round(i%4*313.5)
 sprite.width=sprite.height=48
 const g=sprite.getContext('2d')
 g.imageSmoothingQuality='high'
 g.drawImage(image,x+1,edges[row],311,edges[row+1]-edges[row],0,0,48,48)
 cells.push(sprite)
 }
 sheets[name]=cells
 terrain(chapter(b?.demo?0:p.level));draw();paintIcons()
 if(typeof realmLoad!=='undefined'&&sheets.towers&&sheets.world)realmLoad.ready()
 }
 if(typeof realmLoad!=='undefined')image.onerror=realmLoad.fail
 image.src='assets/'+name+'.png'
}
function sprite(name,i,x,y,size){
 const cell=sheets[name]?.[i]
 if(!cell)return false
 c.imageSmoothingEnabled=false
 c.drawImage(cell,Math.round(x-size/2),Math.round(y-size/2),size,size)
 return true
}
function boneSprite(){
 if(!sheets.towers[16]){
  const cell=document.createElement('canvas')
  cell.width=cell.height=48
  const g=cell.getContext('2d')
  g.filter='hue-rotate(170deg)'
  g.drawImage(sheets.towers[13],0,0)
  sheets.towers[16]=cell
 }
 return 16
}
function paintIcons(){
 if(!sheets.towers)return
 document.querySelectorAll('canvas[data-tower]').forEach(el=>{
 const g=el.getContext('2d')
 g.clearRect(0,0,48,48)
 if(el.dataset.hero==='9')boneSprite()
 g.drawImage(sheets.towers[+el.dataset.tower],0,0)
 })
}
function towerIcon(i){
 return '<canvas width="48" height="48" data-hero="'+i+'" data-tower="'+(towerDefs[i].media[p.evolved[i]?'evolvedSprite':'sprite'])+'"></canvas>'
}
function groundTiles(a,rand){
 const W=bg.width,H=bg.height
 const palette=[['#79a843','#82b449','#74a444','#8eb84f'],['#c6844b','#d69450','#cb8946','#dc9a52'],['#91bdcf','#a7ccde','#b6d6df','#98c1d5']][a]
 const tiles=Array.from({length:12},()=>{
 const tile=document.createElement('canvas');tile.width=tile.height=32
 const g=tile.getContext('2d')
 g.fillStyle=palette[0];g.fillRect(0,0,32,32)
 for(let j=0;j<48;j++){
 const x=rand()*32|0,y=rand()*32|0
 g.fillStyle=palette[rand()*4|0];g.fillRect(x,y,1+(rand()*5|0),1+(rand()*3|0))
 }
 for(let j=0;j<9;j++){
 const x=rand()*30|0,y=rand()*30|0
 g.fillStyle='#1a3c482b';g.fillRect(x,y,2,1)
 g.fillStyle='#fff7a866';g.fillRect(x+1,y-1,1,1)
 }
 return tile
 })
 c.imageSmoothingEnabled=false
 for(let y=0;y<H;y+=64)for(let x=0;x<W;x+=64)c.drawImage(tiles[rand()*12|0],x,y,64,64)
}
function pixelTower(x,y,i,selected,evolved){
 const evo=b?.demo?b.guns.find(o=>o.x===x&&o.y===y)?.evo:evolved,color=towers[i][2],size=heroes[i]||evo?76:64
 const g=b?.guns.find(o=>o.x===x&&o.y===y)
 const pulse=g&&g.pulse>b.time?(g.pulse-b.time)*5:0
 oval(x,y+11,25,10,'#1c18299a',selected?'#fff5a4':evo?'#ffcd64':null)
 if(heroes[i]){oval(x,y+9,29,12,towers[i][2]+'77','#ffd26b');if(i===9)boneSprite()}
 sprite('towers',towerDefs[i].media[evo?'evolvedSprite':'sprite'],x,y-11,size)
 if(heroes[i]){word(x,y-40,'✦',19,'#ffe888')}
 if(evo||pulse){
 for(let j=0;j<7;j++){
 const phase=(j*.43+(b?.time||0)*.9)%1
 c.fillStyle=j%2?color:'#fff9be'
 c.fillRect(x+Math.round(27*Math.sin(j*7+phase)),y+10-Math.floor(phase*64),3,3)
 }
 }
 if(pulse){
 disk(x,y-27,14*pulse,color+'a0')
 c.fillStyle='#fffce1';c.fillRect(x-2,y-29,5,5)
 }
}
function burst(b,u){
 leaveMark(b,u)
 if(b.debris.length>=80)return
 b.debris.push({x:u.x,y:u.y,start:b.time,col:towers[u.finish]?.[2]||'#ffd165',big:u.boss||u.elite})
}
function drawDebris(){
 for(let e of b.debris){
 let t=(b.time-e.start)/.32
 for(let j=0;j<(e.big?13:5)*graphics.particles;j++){
 const s=(e.big?6:4)*(1-t)
 c.fillStyle=j%2?e.col:'#fff1b4'
 c.fillRect(Math.round(e.x+Math.cos(j*4)*23*t),Math.round(e.y+Math.sin(j*4)*18*t-42*t*(1-t)),Math.ceil(s),Math.ceil(s))
 }
 }
}
// A slow HTML stream can finish decoding the images before app.js arrives.
function loadSheets(){
 prepareSheet('towers',[0,300,605,915,1254])
 prepareSheet('world',[0,309,607,917,1254])
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadSheets,{once:true})
else loadSheets()
const magic=document.createElement('canvas')
magic.width=W/2;magic.height=H/2
const fxContext=magic.getContext('2d')
fxContext.scale(.5,.5)
function pixelEffects(){
 if(!b.fx.length)return
 c=fxContext
 c.clearRect(0,0,bg.width,bg.height)
 for(let e of b.fx)attackFx(e)
 c=ctx;c.imageSmoothingEnabled=false
 c.drawImage(magic,0,0,bg.width,bg.height)
}
