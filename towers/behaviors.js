// Falloff uses the actual blast radius, including talents and empowered casts.
function radialDamage(distanceSquared,radius,spec){
 const x=Math.min(1,Math.sqrt(distanceSquared)/radius)
 return 1-x*(spec.linear-spec.curve*x)
}
function emberDamage(distanceSquared,radius,spec=ember){
 return radialDamage(distanceSquared,radius,spec)
}
function scatterLava(b,g,hit,radius){
 const phase=Math.random()*Math.PI*2
 for(let j=0;j<ember.lava.count;j++){
  const angle=phase+(j+Math.random()*.6)*Math.PI*2/ember.lava.count
  const distance=radius*(.32+.63*Math.random())
  const at=b.time+.2+.05*Math.floor(Math.random()*4)
  b.lava.push({fromX:hit.x,fromY:hit.y,start:b.time,at,end:at+ember.lava.seconds,
   x:Math.max(0,Math.min(worldW(b.n),hit.x+distance*Math.cos(angle))),
   y:Math.max(0,Math.min(worldH(b.n),hit.y+distance*Math.sin(angle))),
   radius:ember.lava.radius*difficulty.area[chapter(b.n)],dps:g.damage*ember.lava.dps})
 }
}
// Index landed patches only. Overlapping lava uses the strongest patch.
function lavaGrid(b){
 if(!b.lava.length)return null
 b.lava=b.lava.filter(e=>e.end>b.time+1e-8)
 const grid=new Map()
 for(const e of b.lava){
  if(e.at>b.time+1e-8)continue
  for(let x=(e.x-e.radius)>>7;x<=(e.x+e.radius)>>7;x++)
   for(let y=(e.y-e.radius)>>7;y<=(e.y+e.radius)>>7;y++){
    const key=x+y*64
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(e)
   }
 }
 return grid
}
function lavaTick(b,u,tiles,dt){
 const res=resistance(u,b.time)
 if(!tiles||!res.heat||u.washUntil>b.time)return
 let dps=0
 for(const e of tiles)if((e.x-u.x)**2+(e.y-u.y)**2<=e.radius**2)dps=Math.max(dps,e.dps)
 if(!dps)return
 applyStatus(u,'scorch',b.time+auraDuration(u,b.time,dt*1.5))
 const row=b.rows[1],before=row.total
 hurt(b,u,1,dps*dt*res.heat,true)
 row.lavaDamage=(row.lavaDamage||0)+row.total-before
}
function volleyRadius(i,skills,h,n,ult=false){
 const def=towerDefs[i],base=def.attack.radius
 const bonus=[1,3,4,7].includes(attackKind[i])?def.talents[1].step*h:0
 return (base*(skills>=2?combatConfig.skillArea:1)*(ult?combatConfig.ultimateRadius:1)+bonus)*difficulty.area[chapter(n)]
}
// Predict the position at impact, then compare neighbouring clusters in world space.
const flightSeconds=towerDefs[8].attack.delay
function launchMeteor(b,g){
 const shot=g.shots+1,heavy=shot%combatConfig.surgeEvery===0,awakened=g.s>=4&&shot%combatConfig.ultimateEvery===0
 const radius=g.blast*(heavy?skySpec.heavyRadius:1)*(awakened?skySpec.awakenedRadius:1)
 const cells=new Map(),gap=radius*.48
 let boss
 for(const u of b.units){
  if(u.leak||u.hp<=0)continue
  const speed=(u.freeze>b.time?0:u.slow>b.time?u.chill:1)*(u.mire>b.time?combatConfig.mireSpeed:1)
  const point=u.path[Math.min(u.path.length-1,Math.floor(u.d+flightSeconds*u.v*speed))]
  const [x,y]=point
  if((x-g.x)**2+(y-g.y)**2>g.range**2)continue
  if(u.boss){boss={x,y};break}
  const key=Math.floor(y/gap)*100+Math.floor(x/gap)
  if(!cells.has(key))cells.set(key,{x,y,weight:0,advance:b.path.length-u.path.length+u.d})
  cells.get(key).weight+=u.elite?5:1
 }
 let target=boss,best=0
 if(!boss)for(const spot of cells.values()){
  let score=0
  for(const other of cells.values()){
   if((spot.x-other.x)**2+(spot.y-other.y)**2<=radius**2)score+=other.weight
  }
  score*=1+.45*spot.advance/b.path.length
  if(score>best){target=spot;best=score}
 }
 if(!target)return
 g.ready=g.cool;g.shots=shot;g.pulse=b.time+.2;b.rows[8].shots++
 const at=b.time+flightSeconds
 g.pending={g,x:target.x,y:target.y,at,radius,heavy,awakened,end:at+(g.fire?skySpec.fireSeconds:1.1),
  dps:g.damage*scorchRate(g.fire),power:g.damage*(heavy?skySpec.heavyDamage:1)*(awakened?combatConfig.ultimateDamage:1)}
 b.meteors.push(g.pending)
}
function impactMeteor(b,e,visual,audible=visual){
 e.impacted=true
 if(audible)b.sound?.('crash',e.x,e.y)
 if(visual)b.quake={start:performance.now(),strength:e.heavy?4:2.8}
 const before=b.rows[8].total
 for(const u of b.units){
  if(u.leak||u.hp<=0)continue
  const d2=(u.x-e.x)**2+(u.y-e.y)**2
  if(d2>e.radius**2)continue
  const f=u.boss?-1:family[u.type]
  let d=e.power*(counterFactor(8,f)*(f===2?1+towerDefs[8].talents[0].step*e.g.a:1))
  if(!u.boss)d*=traitMultiplier(u,4,b.time,d2>48**2,d)
  if(u.mark>b.time)d*=combatConfig.mark
  const reaction=react(u,attackKind[8],b.time)
  if(reaction){d*=reaction.multiplier;b.rows[8].reactions++;e.shattered=true;breakFormation(b,u)}
  hurt(b,u,8,d)
  if(visual){u.flash=b.time+.14;u.flashColor='#ff9e48'}
 }
 e.amount=b.rows[8].total-before
}
function resolveVolley(b,bins,event,visual,audible=visual){
 let {g,i,hit,ult,surge,wide,radius,cap,seen}=event
 const def=towerDefs[g.i],q=def.special,a=def.talents[0].step,h=def.talents[1].step
 const area=i===1||i===2||i===5
 if(seen)radius*=Math.min(1,(b.time-event.start)/(event.end-event.start))
 let proc=''
 let executions
 const points=[],before=b.rows[g.i].total
 function damage(u){
 const f=u.boss?-1:family[u.type],res=resistance(u,b.time)
 let d=g.damage*(ult?combatConfig.ultimateDamage:1)*counterFactor(g.i,f)
 if(q.linear!==undefined)d*=radialDamage((u.x-hit.x)**2+(u.y-hit.y)**2,radius,q)
 if(i===4&&f===2)d*=1+a*g.a
 if(i===6&&(u.boss||u.elite))d*=q.elite+a*g.a
 if(!u.boss)d*=traitMultiplier(u,i,b.time,u!==hit,d)
 const rule=react(u,i,b.time)
 let reaction=rule?.name
 if(rule){
 d*=rule.multiplier
 breakFormation(b,u)
 b.rows[g.i].reactions++
 if(visual&&!points.length)proc=reaction
 }
 if(u.mark>b.time)d*=combatConfig.mark
 if(attackEffects[g.i].length)d=applyAttackEffects(b,g,u,d)
 let stacks=0,execute=false
 if(g.i===9&&b.venom){
  stacks=b.venom===2&&u.boneEnd>b.time?(u.venomStacks||0)+1:1
  if(b.venom===2&&stacks>=b.hitsNeeded){execute=true;reaction='处决';proc='处决'
   if(visual||audible){
    executions??=[]
    if(u.boss||u.elite)executions.unshift([u.x,u.y])
    else if(executions.length<6)executions.push([u.x,u.y])
    if(executions.length>6)executions.pop()
   }
  }
 }
 hurt(b,u,g.i,d,false,execute)
 if(stacks){u.venomStacks=stacks;u.fragile=(stacks-1)*b.perStack;applyStatus(u,'fragile',b.perStack)}
 if(visual){u.flash=b.time+.11;u.flashColor=towers[g.i][2];if(points.length<12)points.push([u.x,u.y])}
 const push=i===7&&!u.boss&&res.push
 if(i===2||push)b.rows[g.i].control++
 if(i===1&&g.a&&res.heat){applyStatus(u,'burn',b.time+auraDuration(u,b.time,g.evo?q.evolvedSeconds:q.burnSeconds));u.fireSource=g.i;u.fire=d*res.heat*Math.max(g.evo?q.evolvedMin:0,a*g.a)}
 if(i===2&&!(res.firstSlow&&!(u.blocked++)&&!(u.burn>b.time))){applyStatus(u,'slow',b.time+auraDuration(u,b.time,q.duration+h*g.h));u.chill=q.chill-a*g.a}
 if(i===5){
  const end=b.time+(q.duration+h*g.h)*res.poisonDuration,dot=d*(q.dps+a*g.a)
  if(g.i===9){
   u.boneEnd=end;u.boneDot=dot
   if(u.vineEnd>b.time)u.boneEnd+=combatConfig.extendPoison
  }else{
   u.vineSource=g.i;u.vineEnd=end;u.dot=dot
   if(u.boneEnd>b.time)u.boneEnd=Math.max(u.boneEnd,b.time+combatConfig.extendPoison)
  }
  u.poison=u.vineEnd||0;applyStatus(u,'poison',u.boneEnd||0)
 }
 if(push)u.d=Math.max(0,u.d-(surge?q.surge:q.push+a*g.a)*res.push)
 cap--
 }
 if(!area)damage(hit)
 // Multi-entry maps use 128 px spatial cells. Roads use 32 px strips.
 for(let k=0;k<bins.length&&cap;k++){
 const group=bins[k]
 if(!group)continue
 if(b.n>=30){
 if(Math.abs(group.x-hit.x)>radius+64||Math.abs(group.y-hit.y)>radius+64)continue
 }else{
 const [x,y]=b.path[k*32]
 if(Math.abs(x-hit.x)>radius+54||Math.abs(y-hit.y)>radius+54)continue
 }
 for(let u of group){
 if((area||u!==hit)&&u.hp>0&&(u.x-hit.x)**2+(u.y-hit.y)**2<=radius*radius&&(!seen||!seen.has(u))){damage(u);if(seen)seen.add(u)}
 if(!cap)break
 }}
 if(i===1&&g.lava)scatterLava(b,g,hit,radius)
 if(audible&&!seen){
 if(executions)b.sound?.('execute',...executions[0])
 else if(i===1||i===5)b.sound?.(i===1?'lava':g.i===9?'mist':'slime',hit.x,hit.y)
 }
 if(visual&&!seen){
 b.fx.push({g,x:hit.x,y:hit.y,points,proc,executions,radius,ult:ult||wide||surge,amount:b.rows[g.i].total-before,start:b.time,end:b.time+def.media.fxSeconds})
 }
}
