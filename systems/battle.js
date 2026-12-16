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
 return {priority:priorityAt(n),pack:{repelled:0,openings:0,blocked:0,healed:0,bonus:0,breaks:0},packRadius:Math.round(86*reachAt(n)),breaks:[],nextPulse:0,casts:[],lava:[],bogs:[],venom:p.venom||0,...venomStats(p),pool:spawnPool(n),rows,leakTypes:{},leakGates:{},leaks:0,n,path,paths,guns,time:0,hp:100,sent:0,kills:0,elite:0,boss:0,units:[],marks:new Map(),meteors:[],debris:[],fx:[],done:false,win:false,total:count(n)}
}
function spawn(b,j){
 let a=chapter(b.n),boss=b.n%10===9&&j===Math.floor(b.total*.68),elite=j%83===82&&!boss
 let type=b.pool[j%b.pool.length]
 if(b.demo){
 boss=j===210;elite=!boss&&j%35===0;type=boss?0:[0,1,2,5,7,11][j%6]
 }
 let hp=baseHealth(b.n)*(boss?1:additions[type-24]?.[3]??[1,.65,1.8,.7,1.25,.8,2,.75,1,1.6,1.1,1.4,1,.65,2.4,.62,1.7,.9,1.2,1,.78,1.15,1.25,.95][type])*(elite?5:boss?32:1)
 if(b.demo)hp=boss?2600:elite?650:175
 let lane=0
 if(b.n>=30){
  const {main,second,phase,count}=assault(b.n,b.time)
  const batch=Math.floor(j/5),slot=j%5
  const gate=slot===0?main:slot===1?second:(batch*3+slot+phase)%count
  const variant=(phase+(slot<2?batch:Math.floor((batch*3+slot)/count)))%3
  lane=gate+variant*count
 }
 b.units.push({path:boss?b.path:b.paths[lane],type:boss?-1:type,hp,max:hp,boss,elite,d:0,off:boss?0:j*37%43-21,v:[1,1.36,1.77,1.32,1.06][a]*(boss?52:1.22*(additions[type-24]?.[4]??[67,112,44,100,56,107,40,95,83,52,75,90,60,119,39,96,49,80,61,74,94,64,65,76][type])),blocked:0,slow:0,poison:0,dot:0})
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
 const v=execute?u.hp:Math.min(u.hp,d*amp)
 if(i!==9&&v>d)b.rows[9].assist+=v-d
 if(execute){r.executes++;r.executeDamage+=v}
 r.total+=v
 if(dot)r.dot+=v
 else {r.hits++;if(!execute)r.peak=Math.max(r.peak,v)}
 if(u.boss||u.elite)r.elite+=v
 u.hp-=v
 if(u.type===51&&v>0)u.regenAt=b.time+2
 if(u.hp<=0){
  r.kills++
  u.finish=i===8?(dot?1:4):i===9?5:i
 }
}
// Falloff uses the actual blast radius, including talents and empowered casts.
function emberDamage(distanceSquared,radius){
 const x=Math.min(1,Math.sqrt(distanceSquared)/radius)
 return 1-x*(.95-.3*x)
}
function scatterLava(b,g,hit,radius){
 const phase=Math.random()*Math.PI*2
 for(let j=0;j<3;j++){
  const angle=phase+(j+Math.random()*.6)*Math.PI*2/3
  const distance=radius*(.32+.63*Math.random())
  const at=b.time+.2+.05*Math.floor(Math.random()*4)
  b.lava.push({fromX:hit.x,fromY:hit.y,start:b.time,at,end:at+2.5,
   x:Math.max(0,Math.min(worldW(b.n),hit.x+distance*Math.cos(angle))),
   y:Math.max(0,Math.min(worldH(b.n),hit.y+distance*Math.sin(angle))),
   radius:22*[1,1.28,1.58,1.95,2.25][chapter(b.n)],dps:g.damage*.22})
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
 if(!tiles||u.type===21||u.washUntil>b.time)return
 let dps=0
 for(const e of tiles)if((e.x-u.x)**2+(e.y-u.y)**2<=e.radius**2)dps=Math.max(dps,e.dps)
 if(!dps)return
 u.scorch=b.time+dt*1.5
 const row=b.rows[1],before=row.total
 hurt(b,u,1,dps*dt*(u.type===12?2:1),true)
 row.lavaDamage=(row.lavaDamage||0)+row.total-before
}
function volleyRadius(i,skills,h,n,ult=false){
 const base=[34,31,63,125,100,76,30,54][i]
 const bonus=[0,6,0,10,10,0,0,6][i]*h
 return (base*(skills>=2?1.6:1)*(ult?3:1)+bonus)*[1,1.28,1.58,1.95,2.25][chapter(n)]
}
function step(b,dt,visual=true){
 if(b.done)return
 b.time+=dt
 b.debris=b.debris.filter(e=>b.time-e.start<.32)
 let f=Math.min(1,b.time/(b.demo?32:spawnSeconds(b.n))),target=Math.floor(b.total*(.35*f+.65*f*f)+.00001)
 while(b.sent<target)spawn(b,b.sent++)
 b.meteors=b.meteors.filter(e=>b.time<=e.end+1e-8)
 const lava=lavaGrid(b)
 const fields=b.meteors.filter(e=>e.impacted&&e.dps)
 b.bogs=b.bogs.filter(e=>e.end>b.time)
 let bins=[],active=[]
 for(let u of b.units){
 if(u.burn>b.time)hurt(b,u,1,u.fire*dt,true)
 if(u.vineEnd>b.time)hurt(b,u,5,u.dot*dt*(u.boneEnd>b.time?1.25:1),true)
 if(u.boneEnd>b.time)hurt(b,u,9,u.boneDot*dt,true)
 if(u.boneEnd<=b.time)u.fragile=u.venomStacks=0
 if(u.hp<=0)continue
 if((u.type===4||u.type===18)&&!(u.burn>b.time||u.scorch>b.time||u.poison>b.time))u.hp=Math.min(u.max,u.hp+u.max*(u.type===18?.05:.015)*dt)
 let speed=1
 if(!u.boss&&b.priority===family[u.type]&&!priorityBroken(u,b.time)){
  if(b.priority===1)speed=1.12
  if(b.priority===4&&!healingBlocked(u,b.time)&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+u.max*.025*dt)
 }
 const bog=b.bogs.find(e=>(u.x-e.x)**2+(u.y-e.y)**2<=e.radius**2)
 if(bog){
  if(u.mire<=b.time||!u.mire)b.rows[bog.source].control++
  u.mire=b.time+.15
 }
 if(u.type===15&&b.time%3<.6&&u.slow<=b.time)speed*=1.55
 if(u.type===1&&b.time%4<.6&&u.slow<=b.time)speed*=1.35
 if(u.type===5&&u.hp<u.max*.5&&u.poison<=b.time)speed*=1.25
 if(u.type===20&&u.hp<u.max*.5&&!(u.pinned>b.time))speed=1.45
 if((u.support&MEND)&&family[u.type]===1&&u.slow<=b.time&&!(u.mire>b.time)&&!healingBlocked(u,b.time))speed*=1.12
 if(u.type>=24)speed*=specialMove(u,b.time,dt)
 u.d+=dt*u.v*speed*(u.mire>b.time?.65:1)*(u.freeze>b.time?0:u.slow>b.time?(([10,19].includes(u.type)||u.resist>b.time)?.8:u.chill):1)
 if(u.d>=u.path.length){
  const loss=u.boss?100:u.elite?6:1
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
 if(fields.length&&u.type!==21&&!(u.washUntil>b.time)){
 let heat=0
 for(const e of fields)if((u.x-e.x)**2+(u.y-e.y)**2<=e.radius**2)heat=Math.max(heat,e.dps)
 if(heat){
 u.scorch=b.time+dt*1.5
 hurt(b,u,8,heat*dt*(u.type===12?2:1),true)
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
  impactMeteor(b,g.pending,visual)
  g.pending=null
 }
 if(!g.pending&&g.ready<=1e-8){
  launchMeteor(b,g)
  if(visual&&g.pending)b.sound?.(8,g.pending.x,g.pending.y)
 }
 continue
 }
 if((g.ready-=dt)>0)continue
 let i=g.i===9?5:g.i,hit=null,score=-1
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
 if(visual)b.sound?.(g.i,g.x,g.y)
 g.ready+=g.cool
 let ult=++g.shots%6===0&&g.s>=4
 b.rows[g.i].shots++
 const surge=g.evo&&g.shots%3===0,wide=surge&&i===0||g.evo&&i===6&&(hit.boss||hit.elite)
 let radius=volleyRadius(i,g.s,g.h,b.n,ult)
 let cap=[3,60,45,14,120,60,2,40][i]*(g.s>=2?2:1)*(ult?5:1)
 cap=Math.ceil(cap*(1+b.n*.06))
 cap+=[2*g.h,0,0,4*g.a,0,0,g.h,0][i]
 if(wide){radius*=2;cap*=2}
 if(i===2){radius=g.range*(ult?1.35:1);cap=Infinity}
 const event={g,i,hit,ult,surge,wide,radius,cap}
 g.pulse=b.time+.2
 if(i===1||i===5||i===2){
  const duration=i===1?.4:i===5?.3:.35
  const future=hit.path[Math.min(hit.path.length-1,Math.floor(hit.d+duration*hit.v*(hit.slow>b.time?hit.chill:1)))]
  event.hit=i===2?{x:g.x,y:g.y}:{x:future[0],y:future[1]}
  event.start=b.time;event.end=b.time+duration
  if(i===2)event.seen=new Set()
  b.casts.push(event)
 }else resolveVolley(b,bins,event,visual)
 }
 for(const event of b.casts){
  const done=b.time+1e-8>=event.end
  if(event.seen||done)resolveVolley(b,bins,event,visual)
  if(done&&event.i===5)b.bogs.push({source:event.g.i,...event.hit,radius:event.radius,end:b.time+3.5})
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
function traitMultiplier(u,i,t,splash,d){
 switch(u.type){
 case 0:return i===0?.85:i===7?1.25:1
 case 2:return i===4||u.poison>t?1:.85
 case 3:return i===3?1.3:1
 case 6:return i===4&&u.slow>t?1.6:1
 case 7:
 if(i===6||i===3)u.mark=t+3
 return i===0&&!(u.mark>t)?.7:1
 case 8:return splash&&u.slow<=t?.8:1
 case 9:
 if(i===6||u.burn>t||u.scorch>t)u.melt=t+4
 return u.melt>t?1:.8
 case 10:return i===1?1.3:1
 case 11:return u.hp<u.max*.4&&u.poison<=t?.75:1
 case 13:return i===0&&t%3<1&&u.slow<=t?.5:1
 case 14:return i===6?1.5:1
 case 16:return d<80&&i!==4&&i!==5?.65:1
 case 17:return splash&&i!==6?.6:1
 case 19:return i===1?1.4:1
 case 20:if(i===7)u.pinned=t+2;return 1
 case 21:return i===2?1.5:1
 case 22:return i===3?(u.poison>t?1.3:.6):1
 case 23:return i!==6&&t%5<1?.6:1
 case 24:if(!u.cracked){u.cracked=true;return i===4?1:.5}return 1
 case 26:u.haste=u.slow>t?0:Math.min(4,(u.haste||0)+1);return 1
 case 27:return splash&&i!==3&&u.slow<=t?.7:1
 case 28:if(!u.dive){u.dive=t+1;return 1}return u.dive>t&&u.poison<=t?.6:1
 case 29:u.armor=Math.max(0,(u.armor??.48)-(i===0?.24:.12));return 1-u.armor
 case 30:if(i===7)u.pinned=t+3;return 1
 case 31:return i===1?(u.slow>t?1.5:.5):1
 case 32:{const repeat=u.previous===i;u.previous=i;return repeat?.7:1}
 case 34:if(i===7)u.rush=t+2;return 1
 case 35:if(i===6)u.cleanse=t+5;return 1
 case 36:return i===4&&u.freeze>t?2:1
 case 37:return u.cocoon>t&&i!==1?.4:1
 case 38:if(i===3)u.broken=t+2;return t%6<2&&!(u.broken>t)?.6:1
 case 40:return u.poison>t||i===5?1:.75
 case 41:return i===3?1.4:1
 case 43:u.strikes=(u.strikes||0)+1;return 1
 case 44:if(i===3)u.rush=t+1;return 1
 case 45:if(i===2&&!u.resist)u.resist=t+3;return 1
 case 46:return splash&&u.hp===u.max&&i!==0?.5:1
 case 47:return u.slow>t?1.4:1
 case 49:if(i===1)u.melt=t+3;return u.melt>t?1:.7
 case 50:return u.burn>t||u.scorch>t?1.4:1
 case 52:
 if(i===7){u.strikes=0;u.rush=0}
 else if(((u.strikes=(u.strikes||0)+1)%3)===0)u.rush=t+1
 return 1
 case 53:if(i===3||i===6)u.cracked=true;return u.cracked?1:.6
 case 54:return u.hp>u.max*.6&&u.poison<=t?.75:1
 case 56:if(i===7)u.stagger=t+2;return u.stagger>t?1.3:1
 case 57:return t%3<1?(i===3?1.6:.65):1
 case 58:if(i===3)u.openUntil=t+2
 return i===6?(u.openUntil>t||u.burn>t||u.scorch>t?1.8:.6):1
 case 59:if(i===7)u.stagger=t+2;return i===0&&u.stagger>t?2:1
 case 60:
 u.strikes=(u.strikes||0)+1
 if(u.strikes%3===0)u.openUntil=t+1.5
 return u.openUntil>t?1.5:1
 case 61:{
 if(i!==1&&i!==2)return 1
 const combo=u.element&&u.element!==i
 u.element=i
 return combo?2:1
 }
 case 62:return u.mire>t?1.6:splash?.75:1
 case 63:if(i===4)u.pinned=t+4;return 1
 case 66:return i===2?1.4:1
 case 68:return i===4?1:.75
 case 69:return i===3?1.4:1
 case 71:if(i===7)u.openUntil=t+2;return u.openUntil>t?1.5:1
 case 75:return splash&&i!==3?.7:1
 case 76:return u.poison>t?1.5:1
 case 77:if(i===6)u.openUntil=t+3;return u.openUntil>t?1.4:1
 case 65:if(i===3)u.openUntil=t+3;return u.openUntil>t?1.35:1
 default:return 1
 }
}
function specialMove(u,t,dt){
 switch(u.type){
 case 25:if(!u.used&&u.hp<u.max*.5){u.used=true;if(!(u.burn>t||u.scorch>t))u.hp+=u.max*.2}break
 case 26:if(u.slow>t)u.haste=0;return 1+.05*(u.haste||0)
 case 30:return t%5<.8&&!(u.pinned>t)?1.55:1
 case 34:return u.rush>t&&u.poison<=t?1.35:1
 case 35:if(!u.cleanse)u.cleanse=t+4
 if(t>=u.cleanse){u.cleanse=t+4;u.boneEnd=u.vineEnd=u.poison=u.burn=0}break
 case 37:if(!u.cocoon&&u.hp<u.max*.3)u.cocoon=t+1
 return u.cocoon>t?0:1
 case 39:if(!u.rush&&u.hp<u.max*.5)u.rush=t+1.5
 if(u.slow>t)u.rush=-1
 return u.rush>t?1.7:1
 case 41:if(!u.wash)u.wash=t+3
 if(t>=u.wash){u.burn=0;u.washUntil=t+.5;u.wash=t+3}break
 case 42:if(u.hp<u.max*.5&&u.poison<=t)u.hp+=u.max*.04*dt;break
 case 43:if(u.strikes>=3&&!u.used){u.used=true;if(!(u.burn>t||u.poison>t))u.hp=Math.min(u.max,u.hp+.15*u.max)}break
 case 44:return u.rush>t&&u.slow<=t?1.4:1
 case 67:return u.hp<u.max*.5&&!(u.mire>t)?1.45:1
 case 69:return u.burn>t?1.35:1
 case 70:if(u.slow<=t&&u.poison<=t)u.hp=Math.min(u.max,u.hp+.03*u.max*dt);break
 case 72:return t%4<.8&&u.slow<=t?1.5:1
 case 73:if(!u.used&&u.hp<u.max*.5){u.used=true;if(u.poison<=t)u.hp+=u.max*.2}break
 case 74:return u.hp===u.max?1.25:1
 case 48:return u.hp===u.max?1.3:1
 case 50:return u.slow>t?1.5:1
 case 51:if(t>=u.regenAt)u.hp=Math.min(u.max,u.hp+u.max*.05*dt);break
 case 52:return u.rush>t?1.6:1
 case 55:return u.d%300>230&&u.slow<=t&&!(u.mire>t)?1.8:1
 case 56:case 59:return u.stagger>t?.5:1
 case 63:return t%4<1&&!(u.pinned>t)?2:1
 case 64:
 if(!u.used&&u.hp<=u.max*.5){
 u.used=true
 if(!(u.burn>t||u.scorch>t))u.boneEnd=u.vineEnd=u.poison=u.slow=0
 }
 break
 }
 return 1
}
// Predict the position at impact, then compare neighbouring clusters in world space.
const flightSeconds=.9
function launchMeteor(b,g){
 const shot=g.shots+1,heavy=shot%3===0,awakened=g.s>=4&&shot%6===0
 const radius=g.blast*(heavy?1.25:1)*(awakened?2:1)
 const cells=new Map(),gap=radius*.48
 let boss
 for(const u of b.units){
  if(u.leak||u.hp<=0)continue
  const speed=(u.freeze>b.time?0:u.slow>b.time?u.chill:1)*(u.mire>b.time?.65:1)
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
 g.pending={g,x:target.x,y:target.y,at,radius,heavy,awakened,end:at+(g.fire?4:1.1),
  dps:g.damage*scorchRate(g.fire),power:g.damage*(heavy?2:1)*(awakened?3:1)}
 b.meteors.push(g.pending)
}
function impactMeteor(b,e,visual){
 e.impacted=true
 if(visual)b.sound?.('crash',e.x,e.y)
 if(visual)b.quake={start:performance.now(),strength:e.heavy?4:2.8}
 const before=b.rows[8].total
 for(const u of b.units){
  if(u.leak||u.hp<=0)continue
  const d2=(u.x-e.x)**2+(u.y-e.y)**2
  if(d2>e.radius**2)continue
  const f=u.boss?-1:family[u.type]
  let d=e.power*(f===2?1.7*(1+.15*e.g.a):f===1?.48:1)
  if(!u.boss)d*=traitMultiplier(u,4,b.time,d2>48**2,d)
  if(u.mark>b.time)d*=1.3
  if(u.freeze>b.time){d*=2.5;u.freeze=0;b.rows[8].reactions++;e.shattered=true;breakFormation(b,u)}
  hurt(b,u,8,d)
  if(visual){u.flash=b.time+.14;u.flashColor='#ff9e48'}
 }
 e.amount=b.rows[8].total-before
}
function resolveVolley(b,bins,event,visual){
 let {g,i,hit,ult,surge,wide,radius,cap,seen}=event
 const area=i===1||i===2||i===5
 if(seen)radius*=Math.min(1,(b.time-event.start)/(event.end-event.start))
 let proc=''
 let executions
 const points=[],before=b.rows[g.i].total
 function damage(u){
 const f=u.boss?-1:family[u.type], [strong,weak]=counters[i]
 let d=g.damage*(ult?3:1)*(f===strong?1.7:f===weak?.48:1)
 if(i===1)d*=emberDamage((u.x-hit.x)**2+(u.y-hit.y)**2,radius)
 if(i===4&&f===2)d*=1+.15*g.a
 if(i===6&&(u.boss||u.elite))d*=2+.2*g.a
 if(!u.boss)d*=traitMultiplier(u,i,b.time,u!==hit,d)
 let reaction=''
 if(i===4&&u.freeze>b.time){d*=2.5;reaction='碎冰';u.freeze=0}
 else if(i===1&&u.poison>b.time){d*=1.5;reaction='毒爆'}
 else if(i===3&&u.slow>b.time){d*=1.25;reaction='超导'}
 else if(i===7&&u.burn>b.time){u.burn+=.5;reaction='助燃'}
 else if(i===2&&(u.burn>b.time||u.scorch>b.time)){reaction='热裂';d*=1.2}
 else if(i===3&&u.mire>b.time){reaction='导电';d*=1.2}
 if(reaction){
 breakFormation(b,u)
 b.rows[g.i].reactions++
 if(visual&&!points.length)proc=reaction
 }
 if(u.mark>b.time)d*=1.3
 if(g.evo){
 if(i===2&&g.shots%4===0&&!u.boss&&u.type!==19)u.freeze=b.time+1.2
 if(i===3)u.mark=b.time+4
 if(i===5&&u.poison>b.time)d+=u.max*(u.boss?.01:.12)
 if(i===6&&(u.boss||u.elite))d*=3
 }
 let stacks=0,execute=false
 if(g.i===9&&b.venom){
  stacks=b.venom===2&&u.boneEnd>b.time?(u.venomStacks||0)+1:1
  if(b.venom===2&&stacks>=b.hitsNeeded){execute=true;reaction='处决';proc='处决'
   if(visual){
    executions??=[]
    if(u.boss||u.elite)executions.unshift([u.x,u.y])
    else if(executions.length<6)executions.push([u.x,u.y])
    if(executions.length>6)executions.pop()
   }
  }
 }
 hurt(b,u,g.i,d,false,execute)
 if(stacks){u.venomStacks=stacks;u.fragile=stacks*b.perStack}
 if(visual){u.flash=b.time+.11;u.flashColor=towers[g.i][2];if(points.length<12)points.push([u.x,u.y])}
 const push=i===7&&!u.boss&&![3,6,14].includes(u.type)
 if(i===2||push)b.rows[g.i].control++
 if(i===1&&g.a&&u.type!==21){u.burn=b.time+(g.evo?4:2);u.fire=d*(u.type===12?2:1)*Math.max(g.evo?.8:0,.12*g.a)}
 if(i===2&&!(u.type===33&&!(u.blocked++)&&!(u.burn>b.time))){u.slow=b.time+1.6+.2*g.h;u.chill=.48-.03*g.a}
 if(i===5){
  const end=b.time+(3+.4*g.h)*(u.type===12?.5:1),dot=d*(.6+.15*g.a)
  if(g.i===9){
   u.boneEnd=end;u.boneDot=dot
   if(u.vineEnd>b.time)u.boneEnd+=.6
  }else{
   u.vineEnd=end;u.dot=dot
   if(u.boneEnd>b.time)u.boneEnd=Math.max(u.boneEnd,b.time+.6)
  }
  u.poison=Math.max(u.vineEnd||0,u.boneEnd||0)
 }
 if(push)u.d=Math.max(0,u.d-(surge?70:12+2*g.a)*(u.type===47?.5:1))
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
 if(visual&&!seen){
 if(executions)b.sound?.('execute',...executions[0])
 else if(i===1||i===5)b.sound?.(i===1?'lava':g.i===9?'mist':'slime',hit.x,hit.y)
 b.fx.push({g,x:hit.x,y:hit.y,points,proc,executions,radius,ult:ult||wide||surge,amount:b.rows[g.i].total-before,start:b.time,end:b.time+[.27,.52,.55,.32,.57,.65,.36,.6][i]})
 }
}
