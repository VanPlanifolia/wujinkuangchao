function strokePath(points,color,width){
 c.beginPath()
 for(let p of points)c.lineTo(...p)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function attackFx(e){
 const {g,x,y,radius:r,points,ult}=e,i=g.i,col=towers[i][2]
 const t=Math.max(0,1-(e.end-b.time)/.38),fade=1-t*t
 c.save()
 c.lineCap='round';c.lineJoin='round'
 c.globalAlpha=fade
 const beam=[[g.x,g.y],[x,y]]
 if(i===0){
 for(let [a,h] of points.slice(0,6)){
 const angle=Math.atan2(h-g.y,a-g.x)
 c.save();c.translate(a,h);c.rotate(angle)
 strokePath([[-Math.min(105,Math.hypot(h-g.y,a-g.x))*(1-t),0],[0,0]],col,2)
 poly([[6,0],[-9,-4],[-6,0],[-9,4]],'#fffad1');c.restore()
 }
 }else if(i===3){
 let prev=beam[0]
 for(const next of points){
 let path=[prev]
 for(let k=1;k<6;k++)path.push(prev.map((a,j)=>a+(next[j]-a)*k/6+8*Math.sin(k*17+j*21+Math.floor(t*8))))
 path.push(next);strokePath(path,'#8945f5',6);strokePath(path,'#fffaff',2);prev=next
 }
 }else if(i===6){
 for(const dest of points.slice(0,6)){
 strokePath([beam[0],dest],col,12*fade)
 strokePath([beam[0],dest],'#fff',4*fade)
 }
 }else if(i===4){
 strokePath([[x+95*fade,y-155*fade],[x,y]],'#ff7841',14*fade)
 strokePath([[x+90*fade,y-150*fade],[x,y]],'#fff8b3',6*fade)
 }else{
 c.beginPath();c.moveTo(g.x,g.y);c.quadraticCurveTo((g.x+x)/2,(g.y+y)/2-38,x,y)
 c.strokeStyle=col;c.lineWidth=3*fade;c.stroke()
 }
 c.translate(x,y)
 // Outer ring is the actual gameplay radius, including talents and special attacks.
 c.globalAlpha=fade*.6
 disk(0,0,r,col+'35');c.strokeStyle=col;c.lineWidth=ult?3:1.4;c.stroke()
 c.globalAlpha=fade
 const reach=r*(1-(1-t)**3)
 if(i===1||i===4){
 disk(0,0,reach,'#ff592e70');c.strokeStyle='#ffcc63';c.lineWidth=5*fade;c.stroke()
 for(let k=0;k<15;k++){
 let a=k*2.4,v=reach*(.45+.55*(k%5)/4)
 disk(v*Math.cos(a),v*Math.sin(a)-t*10,3+8*fade,k%2?'#ff853e':'#ffe9a3')
 }
 }else if(i===2){
 for(let k=0;k<10;k++){
 c.rotate(Math.PI/5)
 poly([[0,0],[6,-reach*.58],[0,-reach],[-6,-reach*.58]],k%2?'#edffff':'#74ddff')
 }
 }else if(i===5){
 for(let k=0;k<13;k++){
 let v=r*(k%5+1)/6
 disk(v*Math.sin(k*5),v*Math.cos(k*5)-18*t,3+7*fade,'#89cf43aa')
 c.strokeStyle='#dfff7e';c.lineWidth=1.5;c.stroke()
 }
 }else if(i===7){
 for(let k=0;k<4;k++){
 let a=t*8+k*1.57
 c.beginPath();c.arc(0,0,r*(.4+.14*k),a,a+3)
 c.strokeStyle=k%2?col:'#fff';c.lineWidth=4*fade;c.stroke()
 }
 }
 disk(0,0,(ult?21:11)*fade,'#fffce7')
 if(ult||i===4||e.proc){
 c.font='bold 19px sans-serif';c.strokeStyle='#301a30';c.lineWidth=4;c.textAlign='center'
 let s=(e.proc||'✦')+' '+Math.round(e.amount)
 c.strokeText(s,0,-22-40*t);word(0,-22-40*t,s,19,'#ffed9c')
 }
 c.restore()
}
