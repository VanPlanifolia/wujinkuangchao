// Cache small pixel stamps by species, finishing element and orientation.
const markSprites=new Map()
function markSprite(kind,element,flip){
 const id=kind*32+element*2+flip
 if(markSprites.has(id))return markSprites.get(id)
 const layer=document.createElement('canvas')
 layer.width=36;layer.height=26
 const prev=c
 c=layer.getContext('2d');c.translate(18,13)
 c.scale(flip?-1:1,1)
 const dark='#382b38',bone='#ffefbf'
 oval(0,3,13,5,element===5?'#546d38bd':element===1?'#33252bc9':'#2017276e')
 switch(kind){
 case 0: // cracked wing cases
 for(const m of [-1,1]){
  poly([[m,3],[m*4,-6],[m*10,-4],[m*9,4],[m*4,6]],dark)
  poly([[m*3,2],[m*5,-5],[m*9,-3],[m*8,2]],'#668e4a')
  strokePath([[m*7,4],[m*10,7],[m*13,5]],dark,1.5)
 }
 break
 case 1: // discarded cap and boot
 poly([[-10,3],[-6,-6],[2,-8],[9,-4],[2,-3],[3,3]],'#783934')
 strokePath([[-10,3],[3,3]],'#d7a259',3)
 oval(9,5,4,2,dark)
 break
 case 2: // paw marks and a tuft of fur
 oval(-4,3,5,3,dark)
 for(const x of [-9,-5,-1])disk(x,-2-Math.cos(x),1.8,dark)
 poly([[3,6],[7,-2],[8,1],[14,-3],[10,5]],'#965a33')
 break
 case 3: // spirit shards
 for(let j=0;j<4;j++){
  const x=j*6-10,y=j%2*5
  poly([[x-3,y],[x,y-6],[x+2,y],[x,y+3]],j%2?'#a3fff7':'#5870a0')
 }
 break
 case 4: // fallen horns
 for(const m of [-1,1])poly([[m*2,6],[m*10,1],[m*12,-7],[m*7,-1],[m,1]],bone)
 disk(0,3,4,'#8a334a')
 break
 case 5: // slime and separated segments
 for(let j=0;j<5;j++)oval(j*5-10,2+2*Math.sin(j*2),5-j*.5,3,'#75a940')
 oval(-10,1,3,1,'#c7ec76')
 break
 }
 switch(element){
 case 0:strokePath([[-11,6],[9,-9]],'#63432a',2);poly([[5,-8],[13,-11],[9,-4]],'#bfef8a');break
 case 1:for(let j=0;j<9;j++)disk(j*3-12,4*Math.sin(j*5),j%3?2:1.5,j%3?'#372126':'#ff9131');break
 case 2:for(const x of [-9,2,10])poly([[x-3,6],[x+3,-5],[x+2,6]],'#adf5ff');break
 case 3:strokePath([[-13,-4],[-3,0],[-6,4],[7,3],[13,8]],'#8842b1',2);break
 case 4:for(let k=0;k<5;k++){
  strokePath([[0,1],[6,-1],[13,2]],'#562c1d',1.6)
  c.rotate(1.257)
 }
 disk(0,0,4,'#cb512a');break
 case 5:for(const x of [-10,4,11])disk(x,4*Math.cos(x),2.6,'#c5ef44');break
 case 6:for(const x of [-8,2,10]){c.fillStyle='#fff6a0';c.fillRect(x-2,x%6,5,1);c.fillRect(x,x%6-2,1,5)}break
 case 7:for(const x of [-10,9]){c.beginPath();c.arc(x,0,6,.4,3);c.strokeStyle='#86dac6';c.lineWidth=2;c.stroke()}break
 }
 c=prev
 markSprites.set(id,layer)
 return layer
}
function leaveMark(state,u){
 if(!Number.isFinite(u.x)||!Number.isFinite(u.y)||u.finish===undefined)return
 const cell=(u.x>>4)+256*(u.y>>4),marks=state.marks
 const old=marks.get(cell)
 if(old&&old.until>state.time&&(old.large||!u.elite&&!u.boss&&state.time-old.start<.35))return
 marks.delete(cell)
 const large=u.elite||u.boss
 marks.set(cell,{x:u.x,y:u.y,kind:u.boss?raceIndex(bossDefs[chapter(state.n)]):breed[u.type],element:u.finish,flip:(u.d|0)&1,large,
  start:state.time,until:state.time+(large?7:4.5),size:u.boss?64:large?38:26})
 while(marks.size>(typeof graphics==="undefined"?360:graphics.marks))marks.delete(marks.keys().next().value)
}
function drawRemains(){
 const right=view.x+bg.width/view.z+36,bottom=view.y+bg.height/view.z+36
 c.save()
 for(const [key,m] of b.marks){
  if(m.until<=b.time){b.marks.delete(key);continue}
  if(m.x<view.x-36||m.x>right||m.y<view.y-36||m.y>bottom)continue
  c.globalAlpha=Math.min(1,(m.until-b.time)/1.5)*(m.large?.88:.72)
  const s=m.size
  c.drawImage(markSprite(m.kind,m.element,m.flip),Math.round(m.x-s/2),Math.round(m.y-s*.36),s,Math.round(s*.72))
 }
 c.restore()
}
