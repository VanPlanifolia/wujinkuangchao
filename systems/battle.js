function battle(p,n,layout){
 let path=[],points=routes[n]
 for(let j=1;j<points.length;j++){
 let [x,y]=points[j-1],[a,b]=points[j],len=Math.hypot(a-x,b-y)
 for(let h=0;h<len;h++)path.push([x+(a-x)*h/len,y+(b-y)*h/len,(a-x)/len,(b-y)/len])
 }
 let guns=[],skyCount=0
 layout.forEach(({i,x,y},j)=>{
 let st=stats(p,i,n,towerOrdinal(layout,i,j)),reach=[]
 path.forEach(([a,b],k)=>{if((x-a)**2+(y-b)**2<=(st.range+22)**2)reach.push(k)})
 guns.push({evo:i===4?st.meteor:p.evolved[i],...st,i,x,y,ready:st.meteor?1.5+skyCount++*1.05:0,shots:0,lo:reach[0],hi:reach.at(-1)})
 })
 let rows=towers.map(()=>({total:0,dot:0,kills:0,shots:0,hits:0,elite:0,reactions:0,control:0,peak:0}))
 return {pool:roster(n),rows,leaks:0,n,path,guns,time:0,hp:100,sent:0,kills:0,elite:0,boss:0,units:[],marks:new Map(),meteors:[],debris:[],fx:[],done:false,win:false,total:count(n)}
}
function spawn(b,j){
 let a=chapter(b.n),boss=b.n%10===9&&j===Math.floor(b.total*.68),elite=j%83===82&&!boss
 let type=b.pool[j%b.pool.length]
 if(b.demo){
 boss=j===210;elite=!boss&&j%35===0;type=boss?0:[0,1,2,5,7,11][j%6]
 }
 let hp=1.065*(58+4.6*b.n)*[1,1.1,1.53,1.55][a]*(b.n===17?.89:b.n===27?.86:b.n===19?1.09:b.n===29?.89:1)*(boss?1:additions[type-24]?.[3]??[1,.65,1.8,.7,1.25,.8,2,.75,1,1.6,1.1,1.4,1,.65,2.4,.62,1.7,.9,1.2,1,.78,1.15,1.25,.95][type])*(elite?5:boss?32:1)
 if(b.demo)hp=boss?2600:elite?650:175
 b.units.push({type:boss?-1:type,hp,max:hp,boss,elite,d:0,off:boss?0:j*37%43-21,v:[1,1.36,1.77,2.42][a]*(boss?52:1.22*(additions[type-24]?.[4]??[67,112,44,100,56,107,40,95,83,52,75,90,60,119,39,96,49,80,61,74,94,64,65,76][type])),blocked:0,slow:0,poison:0,dot:0})
}
function hurt(b,u,i,d,dot=false){
 if(u.hp<=0)return
 const v=Math.min(u.hp,d),r=b.rows[i]
 r.total+=v
 if(dot)r.dot+=v
 else {r.hits++;r.peak=Math.max(r.peak,v)}
 if(u.boss||u.elite)r.elite+=v
 u.hp-=v
 if(u.hp<=0){
  r.kills++
  u.finish=i===4&&dot?1:i
 }
}
function step(b,dt,visual=true){
 if(b.done)return
 b.time+=dt
 b.debris=b.debris.filter(e=>b.time-e.start<.32)
 let f=Math.min(1,b.time/(b.demo?32:duration)),target=Math.floor(b.total*(.35*f+.65*f*f)+.00001)
 while(b.sent<target)spawn(b,b.sent++)
 b.meteors=b.meteors.filter(e=>b.time<=e.end+1e-8)
 const fields=b.meteors.filter(e=>e.impacted&&e.dps)
 let bins=[]
 for(let u of b.units){
 if(u.burn>b.time)hurt(b,u,1,u.fire*dt,true)
 if(u.poison>b.time)hurt(b,u,5,u.dot*dt,true)
 if(u.hp<=0)continue
 if((u.type===4||u.type===18)&&!(u.burn>b.time||u.scorch>b.time||u.poison>b.time))u.hp=Math.min(u.max,u.hp+u.max*(u.type===18?.05:.015)*dt)
 let speed=1
 if(u.type===15&&b.time%3<.6&&u.slow<=b.time)speed=1.55
 if(u.type===1&&b.time%4<.6&&u.slow<=b.time)speed=1.35
 if(u.type===5&&u.hp<u.max*.5&&u.poison<=b.time)speed=1.25
 if(u.type===20&&u.hp<u.max*.5&&!(u.pinned>b.time))speed=1.45
 if(u.type>=24)speed*=specialMove(u,b.time,dt)
 u.d+=dt*u.v*speed*(u.freeze>b.time?0:u.slow>b.time?(([10,19].includes(u.type)||u.resist>b.time)?.8:u.chill):1)
 if(u.d>=b.path.length){b.hp-=u.boss?100:u.elite?6:1;u.leak=true;b.leaks++;continue}
 let [x,y,h,v]=b.path[u.d|0]
 u.x=x-v*u.off;u.y=y+h*u.off
 if(fields.length&&u.type!==21&&!(u.washUntil>b.time)){
 let heat=0
 for(const e of fields)if((u.x-e.x)**2+(u.y-e.y)**2<=e.radius**2)heat=Math.max(heat,e.dps)
 if(heat){
 u.scorch=b.time+dt*1.5
 hurt(b,u,4,heat*dt*(u.type===12?2:1),true)
 if(u.hp<=0)continue
 }
 }
 ;(bins[u.d>>5]??=[]).push(u)
 }
 b.fx=b.fx.filter(e=>e.end>b.time)
 for(let g of b.guns){
 if(g.meteor){
 g.ready-=dt
 if(g.pending&&b.time+1e-8>=g.pending.at){
  impactMeteor(b,g.pending,visual)
  g.pending=null
 }
 if(!g.pending&&g.ready<=1e-8)launchMeteor(b,g)
 continue
 }
 if((g.ready-=dt)>0)continue
 let i=g.i,hit=null,score=-1
 for(let k=g.hi>>5;k>=g.lo>>5;k--){
 if(!bins[k])continue
 for(let u of bins[k]){
 let rank=u.d+(i===6?u.max*50:0)
 if(u.hp>0&&rank>score&&(u.x-g.x)**2+(u.y-g.y)**2<=g.range**2){hit=u;score=rank}
 }
 if(hit&&i!==6)break
 }
 if(!hit){g.ready=0;continue}
 g.ready+=g.cool
 let ult=++g.shots%6===0&&g.s>=4
 b.rows[i].shots++
 const surge=g.evo&&g.shots%3===0,wide=surge&&i===0||g.evo&&i===6&&(hit.boss||hit.elite)
 let radius=[34,62,63,125,100,76,30,54][i]*(g.s>=2?1.6:1)*(ult?3:1)
 let cap=[3,60,45,14,120,60,2,40][i]*(g.s>=2?2:1)*(ult?5:1)
 radius+=[0,6,0,10,10,0,0,6][i]*g.h
 radius*=[1,1.28,1.58,1.95][chapter(b.n)]
 cap=Math.ceil(cap*(1+b.n*.06))
 cap+=[2*g.h,0,0,4*g.a,0,0,g.h,0][i]
 if(wide){radius*=2;cap*=2}
 let proc=''
 const points=[],before=b.rows[i].total
 function damage(u){
 const f=u.boss?-1:family[u.type], [strong,weak]=counters[i]
 let d=g.damage*(ult?3:1)*(f===strong?1.7:f===weak?.48:1)
 if(i===4&&f===2)d*=1+.15*g.a
 if(i===6&&(u.boss||u.elite))d*=2+.2*g.a
 if(!u.boss)d*=traitMultiplier(u,i,b.time,u!==hit,d)
 let reaction=''
 if(i===4&&u.freeze>b.time){d*=2.5;reaction='碎冰';u.freeze=0}
 else if(i===1&&u.poison>b.time){d*=1.5;reaction='毒爆'}
 else if(i===3&&u.slow>b.time){d*=1.25;reaction='超导'}
 else if(i===7&&u.burn>b.time){u.burn+=.5;reaction='助燃'}
 if(reaction){
 b.rows[i].reactions++
 if(visual&&!points.length)proc=reaction
 }
 if(u.mark>b.time)d*=1.3
 if(g.evo){
 if(i===2&&g.shots%4===0&&!u.boss&&u.type!==19)u.freeze=b.time+1.2
 if(i===3)u.mark=b.time+4
 if(i===5&&u.poison>b.time)d+=u.max*(u.boss?.01:.12)
 if(i===6&&(u.boss||u.elite))d*=3
 }
 hurt(b,u,i,d)
 if(visual){u.flash=b.time+.11;u.flashColor=towers[i][2];if(points.length<12)points.push([u.x,u.y])}
 const push=i===7&&!u.boss&&![3,6,14].includes(u.type)
 if(i===2||push)b.rows[i].control++
 if(i===1&&g.a&&u.type!==21){u.burn=b.time+(g.evo?4:2);u.fire=d*(u.type===12?2:1)*Math.max(g.evo?.8:0,.12*g.a)}
 if(i===2&&!(u.type===33&&!(u.blocked++)&&!(u.burn>b.time))){u.slow=b.time+1.6+.2*g.h;u.chill=.48-.03*g.a}
 if(i===5){u.poison=b.time+(3+.4*g.h)*(u.type===12?.5:1);u.dot=d*(.6+.15*g.a)}
 if(push)u.d=Math.max(0,u.d-(surge?70:12+2*g.a)*(u.type===47?.5:1))
 cap--
 }
 damage(hit)
 // Each path bin covers 32 pixels plus at most 21 pixels lateral offset.
 for(let k=0;k<bins.length&&cap;k++){
 const group=bins[k]
 if(!group)continue
 const [x,y]=b.path[k*32]
 if(Math.abs(x-hit.x)>radius+54||Math.abs(y-hit.y)>radius+54)continue
 for(let u of group){
 if(u!==hit&&u.hp>0&&(u.x-hit.x)**2+(u.y-hit.y)**2<=radius*radius)damage(u)
 if(!cap)break
 }}
 if(visual){
 g.pulse=b.time+.2
 b.fx.push({g,x:hit.x,y:hit.y,points,proc,radius,ult:ult||wide||surge,amount:b.rows[i].total-before,start:b.time,end:b.time+[.27,.52,.55,.32,.57,.65,.36,.6][i]})
 }
 }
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
 if(t>=u.cleanse){u.cleanse=t+4;u.poison=u.burn=0}break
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
  const speed=u.freeze>b.time?0:u.slow>b.time?u.chill:1
  const point=b.path[Math.min(b.path.length-1,Math.floor(u.d+flightSeconds*u.v*speed))]
  const [x,y]=point
  if((x-g.x)**2+(y-g.y)**2>g.range**2)continue
  if(u.boss){boss={x,y};break}
  const key=Math.floor(y/gap)*100+Math.floor(x/gap)
  if(!cells.has(key))cells.set(key,{x,y,weight:0,advance:u.d})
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
 g.ready=g.cool;g.shots=shot;g.pulse=b.time+.2;b.rows[4].shots++
 const at=b.time+flightSeconds
 g.pending={g,x:target.x,y:target.y,at,radius,heavy,awakened,end:at+(g.fire?4:1.1),
  dps:g.damage*scorchRate(g.fire),power:g.damage*(heavy?2:1)*(awakened?3:1)}
 b.meteors.push(g.pending)
}
function impactMeteor(b,e,visual){
 e.impacted=true
 if(visual)b.quake={start:performance.now(),strength:e.heavy?4:2.8}
 const before=b.rows[4].total
 for(const u of b.units){
  if(u.leak||u.hp<=0)continue
  const d2=(u.x-e.x)**2+(u.y-e.y)**2
  if(d2>e.radius**2)continue
  const f=u.boss?-1:family[u.type]
  let d=e.power*(f===2?1.7*(1+.15*e.g.a):f===1?.48:1)
  if(!u.boss)d*=traitMultiplier(u,4,b.time,d2>48**2,d)
  if(u.mark>b.time)d*=1.3
  if(u.freeze>b.time){d*=2.5;u.freeze=0;b.rows[4].reactions++;e.shattered=true}
  hurt(b,u,4,d)
  if(visual){u.flash=b.time+.14;u.flashColor='#ff9e48'}
 }
 e.amount=b.rows[4].total-before
}
