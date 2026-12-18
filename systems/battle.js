function battle(p,n,layout){
 const paths=approaches(n).map(points=>{
 const path=[]
 for(let j=1;j<points.length;j++){
 let [x,y]=points[j-1],[a,b]=points[j],len=Math.hypot(a-x,b-y)
 for(let h=0;h<len;h++)path.push([x+(a-x)*h/len,y+(b-y)*h/len,(a-x)/len,(b-y)/len])
 }
 return path
 })
 const path=paths.reduce((a,b)=>a.length>b.length?a:b)
 let guns=[],skyCount=0
 layout.forEach(({i,x,y},j)=>{
 let st=stats(p,i,n,towerOrdinal(layout,i,j)),reach=[]
 if(n<30)path.forEach(([a,b],k)=>{if((x-a)**2+(y-b)**2<=(st.range+22)**2)reach.push(k)})
 guns.push({evo:i===8||p.evolved[i],...st,i,x,y,ready:st.meteor?1.5+skyCount++*1.05:0,shots:0,lo:reach[0],hi:reach.at(-1)})
 })
 let rows=towers.map(()=>({total:0,dot:0,kills:0,shots:0,hits:0,elite:0,reactions:0,control:0,assist:0,executeDamage:0,executes:0,peak:0}))
 return {priority:priorityAt(n),pack:{repelled:0,openings:0,blocked:0,healed:0,auraBlocked:0,bonus:0,breaks:0},packRadius:Math.round(packConfig.radius*reachAt(n)),breaks:[],nextPulse:0,casts:[],lava:[],bogs:[],venom:p.venom||0,...venomStats(p),pool:spawnPool(n),rows,leakTypes:{},leakGates:{},leaks:0,n,path,paths,guns,time:0,hp:100,sent:0,kills:0,elite:0,boss:0,units:[],marks:new Map(),meteors:[],debris:[],fx:[],done:false,win:false,total:count(n)}
}
function spawn(b,j){
 let a=chapter(b.n),boss=b.n%10===9&&j===Math.floor(b.total*bossDefs[a].spawnAt),elite=(j+1)%difficulty.eliteEvery===0&&!boss
 let type=b.pool[j%b.pool.length]
 if(b.demo){
 boss=j===210;elite=!boss&&j%35===0;type=boss?0:[0,1,2,5,7,11][j%6]
 }
 const def=boss?bossDefs[a]:monsterDefs[type]
 let hp=baseHealth(b.n)*def.health*(elite?difficulty.eliteHp:1)
 if(b.demo)hp=boss?2600:elite?650:175
 let lane=0
 if(b.n>=30){
  const {main,second,phase,count}=assault(b.n,b.time)
  const batch=Math.floor(j/5),slot=j%5
  const gate=slot===0?main:slot===1?second:(batch*3+slot+phase)%count
  const variant=(phase+(slot<2?batch:Math.floor((batch*3+slot)/count)))%3
  lane=gate+variant*count
 }
 b.units.push({path:boss?b.path:b.paths[lane],climate:climateAt(b.n),type:boss?-1:type,hp,max:hp,boss,elite,d:0,off:boss?0:j*37%43-21,v:difficulty.speed[a]*(boss?def.speed:difficulty.pace*def.speed),blocked:0,slow:0,poison:0,dot:0})
}
function hurt(b,u,i,d,dot=false,execute=false){
 if(u.hp<=0)return
 const r=b.rows[i],amp=u.boneEnd>b.time?1+(u.fragile||0)/100:1
 if(!dot&&!execute&&!u.boss){
  const base=d
  d=formationDamage(b,u,i,d)
  const delta=Math.min(u.hp,d*amp)-Math.min(u.hp,base*amp)
  if(delta>0)b.pack.bonus+=delta
  if(delta<0)b.pack.blocked-=delta
 }
 if(!execute&&u.eliteAura>b.time){
  const before=Math.min(u.hp,d*amp)
  d*=eliteAura.guard
  b.pack.auraBlocked+=before-Math.min(u.hp,d*amp)
 }
 const v=execute?u.hp:Math.min(u.hp,d*amp)
 if(i!==9&&v>d)b.rows[9].assist+=v-d
 if(execute){r.executes++;r.executeDamage+=v}
 r.total+=v
 if(dot)r.dot+=v
 else {r.hits++;if(!execute)r.peak=Math.max(r.peak,v)}
 if(u.boss||u.elite)r.elite+=v
 u.hp-=v
 if(monsterDefs[u.type]?.regenDelay&&v>0)u.regenAt=b.time+monsterDefs[u.type].regenDelay
 if(u.hp<=0){
  r.kills++
  u.finish=i===8&&dot?1:attackKind[i]
 }
}
function step(b,dt,visual=true,audible=visual){
 if(b.done)return
 b.time+=dt
 b.debris=b.debris.filter(e=>b.time-e.start<.32)
 let f=Math.min(1,b.time/(b.demo?32:spawnSeconds(b.n))),target=Math.floor(b.total*(difficulty.linear*f+(1-difficulty.linear)*f*f)+.00001)
 while(b.sent<target)spawn(b,b.sent++)
 b.meteors=b.meteors.filter(e=>b.time<=e.end+1e-8)
 const lava=lavaGrid(b)
 const fields=b.meteors.filter(e=>e.impacted&&e.dps)
 b.bogs=b.bogs.filter(e=>e.end>b.time)
 let bins=[],active=[]
 for(let u of b.units){
 if(u.burn>b.time)hurt(b,u,u.fireSource??1,u.fire*dt,true)
 if(u.vineEnd>b.time)hurt(b,u,u.vineSource??5,u.dot*dt*(u.boneEnd>b.time?combatConfig.dualPoison:1),true)
 if(u.boneEnd>b.time)hurt(b,u,9,u.boneDot*dt,true)
 if(u.boneEnd<=b.time)u.fragile=u.venomStacks=0
 if(u.hp<=0)continue
 const def=monsterDefs[u.type]
 if(def?.regeneration&&!healingBlocked(u,b.time))u.hp=Math.min(u.max,u.hp+u.max*def.regeneration*dt)
 let speed=1
 if(!u.boss&&b.priority===family[u.type]&&!priorityBroken(u,b.time)){
  if(b.priority===1)speed=packConfig.haste
  if(b.priority===4&&!healingBlocked(u,b.time)&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+u.max*packConfig.regen*dt)
 }
 if(u.eliteAura>b.time)speed*=eliteAura.speed
 const bog=b.bogs.find(e=>(u.x-e.x)**2+(u.y-e.y)**2<=e.radius**2)
 if(bog){
  if(u.mire<=b.time||!u.mire)b.rows[bog.source].control++
  applyStatus(u,'mire',b.time+auraDuration(u,b.time,.15))
 }
 const dash=def?.dash,rage=def?.enrage
 if(dash&&b.time%dash.period<dash.seconds&&u.slow<=b.time)speed*=dash.speed
 if(rage&&u.hp<u.max*rage.threshold&&!(u[rage.block]>b.time))speed=rage.replace?rage.speed:speed*rage.speed
 if((u.support&MEND)&&family[u.type]===1&&u.slow<=b.time&&!(u.mire>b.time)&&!healingBlocked(u,b.time))speed*=packConfig.haste
 if(moveTraits[u.type]?.length)speed*=specialMove(u,b.time,dt)
 u.d+=dt*u.v*speed*(u.mire>b.time?mireSpeed(u):1)*(u.freeze>b.time?0:slowSpeed(u,b.time))
 if(u.d>=u.path.length){
  const loss=u.boss?bossDefs[chapter(b.n)].leak:u.elite?difficulty.eliteLeak:1
  b.hp-=loss;u.leak=true;b.leaks++
  b.leakTypes[u.type]=(b.leakTypes[u.type]||0)+1
  if(b.n>=30){
   const gate=b.paths.indexOf(u.path)%arena(b.n).ports.length
   b.leakGates[gate]=(b.leakGates[gate]||0)+loss
  }
  continue
 }
 let [x,y,h,v]=u.path[u.d|0]
 u.x=x-v*u.off;u.y=y+h*u.off
 if(lava){
  lavaTick(b,u,lava.get((u.x>>7)+64*(u.y>>7)),dt)
  if(u.hp<=0)continue
 }
 if(fields.length&&resistance(u,b.time).heat&&!(u.washUntil>b.time)){
 let heat=0
 for(const e of fields)if((u.x-e.x)**2+(u.y-e.y)**2<=e.radius**2)heat=Math.max(heat,e.dps)
 if(heat){
  applyStatus(u,'scorch',b.time+auraDuration(u,b.time,dt*1.5))
  hurt(b,u,8,heat*dt*resistance(u,b.time).heat,true)
 if(u.hp<=0)continue
 }
 }
 if(b.n<30){(bins[u.d>>5]??=[]).push(u)}
 else{
  const key=(u.x>>7)+32*(u.y>>7)
  let group=bins[key]
  if(!group){
   group=bins[key]=[]
   group.x=(u.x>>7)*128+64;group.y=(u.y>>7)*128+64
   active.push(group)
  }
  group.push(u)
 }
 }
 updateFormation(b)
 if(b.n>=30)bins=active
 b.fx=b.fx.filter(e=>e.end>b.time)
 for(let g of b.guns){
 if(g.meteor){
 g.ready-=dt
 if(g.pending&&b.time+1e-8>=g.pending.at){
  impactMeteor(b,g.pending,visual,audible)
  g.pending=null
 }
 if(!g.pending&&g.ready<=1e-8){
  launchMeteor(b,g)
  if(audible&&g.pending)b.sound?.(towerDefs[g.i].media.sound,g.pending.x,g.pending.y)
 }
 continue
 }
 if((g.ready-=dt)>0)continue
 let i=attackKind[g.i],hit=null,score=-1
 const multi=b.n>=30
 for(let k=multi?bins.length-1:g.hi>>5;k>=(multi?0:g.lo>>5);k--){
 if(!bins[k])continue
 if(multi&&(Math.abs(bins[k].x-g.x)>g.range+64||Math.abs(bins[k].y-g.y)>g.range+64))continue
 for(let u of bins[k]){
 let rank=(multi?b.path.length-u.path.length+u.d:u.d)+(i===6?u.max*50:0)
 if(u.hp>0&&rank>score&&(u.x-g.x)**2+(u.y-g.y)**2<=g.range**2){hit=u;score=rank}
 }
 if(!multi&&hit&&i!==6)break
 }
 if(!hit){g.ready=0;continue}
 if(audible)b.sound?.(towerDefs[g.i].media.sound,g.x,g.y)
 g.ready+=g.cool
 let ult=++g.shots%combatConfig.ultimateEvery===0&&g.s>=4
 b.rows[g.i].shots++
 const surge=g.evo&&g.shots%combatConfig.surgeEvery===0,wide=surge&&i===0||g.evo&&i===6&&(hit.boss||hit.elite)
 let radius=volleyRadius(g.i,g.s,g.h,b.n,ult)
 const def=towerDefs[g.i]
 let cap=def.attack.targets*(g.s>=2?combatConfig.skillTargets:1)*(ult?combatConfig.ultimateTargets:1)
 cap=Math.ceil(cap*(1+b.n*combatConfig.targetGrowth))
 if(i===0||i===6)cap+=g.h*def.talents[1].step
 if(i===3)cap+=g.a*def.talents[0].step
 if(wide){radius*=2;cap*=2}
 if(i===2){radius=g.range*(ult?1.35:1);cap=Infinity}
 const event={g,i,hit,ult,surge,wide,radius,cap}
 g.pulse=b.time+.2
 if(i===1||i===5||i===2){
  const duration=def.attack.delay
  const future=hit.path[Math.min(hit.path.length-1,Math.floor(hit.d+duration*hit.v*(hit.freeze>b.time?0:slowSpeed(hit,b.time))*(hit.mire>b.time?mireSpeed(hit):1)))]
  event.hit=i===2?{x:g.x,y:g.y}:{x:future[0],y:future[1]}
  event.start=b.time;event.end=b.time+duration
  if(i===2)event.seen=new Set()
  b.casts.push(event)
 }else resolveVolley(b,bins,event,visual,audible)
 }
 for(const event of b.casts){
  const done=b.time+1e-8>=event.end
  if(event.seen||done)resolveVolley(b,bins,event,visual,audible)
  if(done&&event.i===5)b.bogs.push({source:event.g.i,...event.hit,radius:event.radius,end:b.time+combatConfig.mireDuration})
 }
 b.casts=b.casts.filter(e=>e.end>b.time+1e-8)
 b.units=b.units.filter(u=>{
 if(u.leak)return false
 if(u.hp>0)return true
 if(visual&&typeof burst==='function')burst(b,u)
 b.kills++;if(u.elite)b.elite++;if(u.boss)b.boss++
 return false
 })
 b.hp=Math.max(0,b.hp)
 b.done=!b.hp||(b.sent===b.total&&!b.units.length)
 b.win=b.done&&b.hp>0
}
