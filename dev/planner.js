function planFormation(p,n){
 const samples=[],spots=[],order=[],result=[],pool=spawnPool(n)
 for(const route of approaches(n))route.slice(1).forEach(([u,v],j)=>{
  const [x,y]=route[j],length=Math.hypot(u-x,v-y),pieces=Math.ceil(length/(n>=30?60:24))
  for(let h=0;h<pieces;h++){
   const f=(h+.5)/pieces
   samples.push({x:x+(u-x)*f,y:y+(v-y)*f,along:0,weight:length/pieces,load:0,slow:false,poison:false})
  }
 })
 const distance=samples.reduce((s,o)=>s+o.weight,0)
 let cursor=0
 for(const o of samples){cursor+=o.weight;o.along=cursor/distance}
 function add(x,y){if(buildable(n,x,y))spots.push({x,y})}
 if(n>=30){
  for(const o of islands(n)){
   add(o.x,o.y)
   if(totalCapacity(p)<=20)for(let k=0;k<12;k++)add(o.x+Math.round((o.r-30)*Math.cos(k*Math.PI/6)),o.y+Math.round((o.r-30)*Math.sin(k*Math.PI/6)))
   for(let j=0;j<8;j++)add(o.x+Math.round(75*Math.cos(j*Math.PI/4)),o.y+Math.round(75*Math.sin(j*Math.PI/4)))
  }
 }else for(let x=32;x<worldW(n);x+=32)for(let y=32;y<worldH(n);y+=32)add(x,y)
 towers.forEach((_,i)=>{
  if(!capacity(p,i))return
  const st=stats(p,i,n),[strong,weak]=counters[i]
  const affinity=pool.reduce((v,t)=>v+(family[t]===strong?combatConfig.strong:family[t]===weak?combatConfig.weak:1),0)/pool.length
  const power=st.damage/st.cool*affinity*(st.s>=2?1.4:1)*(p.evolved[i]?1.4:1)
  const density=Math.min(1,count(n)/12000)
  const crowd=1+density*towerDefs[i].crowd
  const priority=power*crowd*(n%10===9&&i===6?3:1)*([2,5,9].includes(i)?2.5:1)
  for(let k=0;k<capacity(p,i);k++)order.push({i,zone:(k+.5)/capacity(p,i),priority:priority/(1+k),range:stats(p,i,n,k).range})
 })
 order.sort((a,b)=>b.priority-a.priority)
 const dist=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
 // Reward long coverage, complementary status effects and covering new stretches.
 for(const {i,range,zone} of order){
  let best,score=0
  for(const o of spots){
   if(result.some(t=>dist(o,t)<56**2))continue
   let value=0
   for(const s of samples){
    const d=dist(o,s)
    if(d>range*range)continue
    const synergy=(i===3&&s.slow||i===1&&s.poison)?1.55:1
    const spread=n>=30?1:1/(1+28*(s.along-zone)**2)
    value+=spread*s.weight*synergy*(1-.25*d/(range*range))/(1+.65*s.load)
   }
   if(n>=30&&Math.hypot(o.x-arena(n).goal[0],o.y-arena(n).goal[1])<range)value*=1.6
   if(value>score){score=value;best=o}
  }
  if(!best)continue
  result.push({i,...best})
  for(const s of samples)if(dist(best,s)<=range**2){
   s.load++
   if(i===2)s.slow=true
   if(i===5||i===9)s.poison=true
  }
 }
 return result
}
if(typeof document!=='undefined')document.addEventListener('boardready',()=>{
 const button=document.createElement('button')
 button.textContent='调试 · 推荐布阵'
 button.onclick=()=>{
  if(b||timer)return
  p.maps[p.level]=planFormation(p,p.level)
  focus=-1;refresh()
 }
 $('panel').append(button)
})
