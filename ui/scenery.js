function scenery(a,rand){
 const W=bg.width,H=bg.height,area=W*H/(1120*640)
 const path=routes[b?.demo?0:p.level]
 const [shade,mid,top,light]=[['#163f39','#246248','#559745','#a3cf51'],['#743834','#a04935','#d67b38','#ffc564'],['#293f61','#39678b','#72a5bd','#e0f8ff']][a]
 function far(x,y,d){
 return path.slice(1).every(([u,v],i)=>{
 let [l,m]=path[i]
 return x<Math.min(u,l)-d||x>Math.max(u,l)+d||y<Math.min(v,m)-d||y>Math.max(v,m)+d
 })
 }
 for(let j=0;j<2600*area;j++){
 let x=rand()*W,y=rand()*H
 if(!far(x,y,45))continue
 if(j%9===0){
 for(let dx of [-3,0,3])disk(x+dx,y-rand()*5,1.8,j%2?'#ffe887':'#fff4ce')
 }else{
 poly([[x-5,y-5],[x,y],[x+4,y-9],[x+2,y+1],[x-2,y+1]],j%2?shade+'50':light+'65')
 }
 }
 let trees=[]
 for(let j=0;j<720*area;j++){
 let x=rand()*W,y=rand()*H,r=12+rand()*22
 if(!far(x,y,41+r)||x>48&&x<W-48&&y>38&&y<H-40&&rand()>.41)continue
 trees.push({x,y,r})
 }
 for(let {x,y,r} of trees.sort((a,b)=>a.y-b.y)){
 if(sheets.world){
 const k=Math.floor(x*97+y*7)%10
 const id=k<4?0:k<7?1:k<9?2:3
 const size=Math.round(r*(id===3?2.9:2.55))
 oval(x,y+size*.32,size*.42,size*.13,'#12272d55')
 sprite('world',a*4+id,x,y-5,size)
 continue
 }
 c.save();c.translate(x,y);c.scale(r/24,r/24)
 oval(5,14,25,11,'#12272d52')
 if(a===1||rand()<.13){
 poly([[-22,11],[-17,-12],[-3,-24],[16,-18],[23,8],[9,15]],shade)
 poly([[-19,8],[-14,-11],[0,-21],[4,7]],mid)
 poly([[0,-21],[14,-16],[20,5],[4,7]],top)
 poly([[-14,-11],[0,-21],[14,-16],[0,-9]],light)
 }else if(a===2||rand()<.32){
 for(let k=0;k<3;k++){
 let z=1-.18*k
 c.save();c.translate(0,13-13*k);c.scale(z,z)
 poly([[-24,0],[0,-37],[24,0],[0,8]],shade)
 poly([[-21,-2],[0,-36],[20,-3],[0,4]],mid)
 poly([[-18,-7],[0,-36],[14,-12],[3,-15],[-2,-8],[-8,-12]],a===2?light:top)
 c.restore()
 }
 }else{
 for(let [x,y,r] of [[-12,0,14],[10,1,16],[0,-13,17]]){
 disk(x,y,r+2,shade);disk(x,y-2,r,mid);disk(x-2,y-6,r*.84,top)
 oval(x-5,y-r,6,3,light)
 }
 }
 c.restore()
 }
 let edge=c.createRadialGradient(W/2,H/2,W*.2,W/2,H/2,W*.58)
 edge.addColorStop(0,'#091d3100');edge.addColorStop(1,'#091d3159')
 c.fillStyle=edge;c.fillRect(0,0,W,H)
}
function turret(x,y,i,selected,evolved){
 if(sheets.towers)return pixelTower(x,y,i,selected,evolved)
 const col=towers[i][2],evo=evolved
 const pulse=b?.guns.find(g=>g.x===x&&g.y===y)?.pulse||0
 c.save();c.translate(x,y)
 oval(3,14,31,13,'#16272d77')
 oval(0,9,27,14,'#505764',selected?'#fffadd':'#293343')
 for(let k=-2;k<=2;k++)strokePath([[k*10,10],[k*10,19-Math.abs(k)*2]],'#303546',2)
 oval(0,3,27,13,'#9fa8a2',evo?'#ffcd56':'#394453')
 oval(0,0,21,10,'#293747','#d9d0a9')
 if(b&&pulse>b.time){let f=(pulse-b.time)*5;disk(0,-8,33,col+'60');c.scale(1+.12*f,1+.12*f)}
 for(let m of [-1,1]){
 poly([[m*9,2],[m*19,-2],[m*20,-21],[m*12,-17]],'#414458')
 poly([[m*13,-3],[m*17,-5],[m*18,-16],[m*14,-13]],evo?'#ffd15f':col)
 }
 const grad=c.createLinearGradient(-12,-31,8,3)
 grad.addColorStop(0,'#fff');grad.addColorStop(.35,col);grad.addColorStop(1,'#344356')
 poly([[-14,-17],[0,-37],[14,-17],[8,-1],[0,5],[-8,-1]],'#253042')
 poly([[-11,-17],[0,-33],[11,-17],[6,-3],[0,2],[-6,-3]],grad)
 poly([[-11,-17],[0,-33],[-3,-16],[0,2]],'#ffffff66')
 disk(0,10,11,'#263345');word(0,15,evo?variants[i][0][0]:towers[i][1],14,col)
 if(evo)word(0,-31,'✦',21,'#ffdf70')
 c.restore()
}
