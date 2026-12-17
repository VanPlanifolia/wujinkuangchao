// Monster support is sampled in world space, independent of lanes and tower IDs.
const GUARD=1,VEIL=2,MEND=4
const {packTraits,priorityRules,eliteAura}=packConfig
function auraActive(u,t){return u.eliteAura>t}
function auraDuration(u,t,seconds){return seconds*(auraActive(u,t)?eliteAura.resist:1)}
function healingBlocked(u,t){
 return u.poison>t||u.burn>t||u.scorch>t
}
function supportKind(u,t){
 if(u.freeze>t||u.exposed>t||u.silenced>t)return 0
 switch(family[u.type]){
 case 2:return u.poison>t?0:GUARD
 case 3:return u.mark>t?0:VEIL
 case 4:return healingBlocked(u,t)?0:MEND
 default:return 0
 }
}
// Snapshot sources before applying effects, so unit order never changes a pulse.
function updateFormation(b){
 if(b.time+1e-8<b.nextPulse)return
 b.nextPulse=b.time+packConfig.interval
 const radius=b.packRadius,r2=radius*radius,useAura=chapter(b.n)+1>=eliteAura.fromChapter
 const auraRadius=eliteAura.radius*reachAt(b.n),auraR2=auraRadius*auraRadius
 const cellSize=Math.max(radius,auraRadius),grid=new Map(),eliteCells=new Map()
 const key=u=>Math.floor(u.x/cellSize)+64*Math.floor(u.y/cellSize)
 function add(u,kind){
  const id=key(u)
  let cell=grid.get(id)
  if(!cell){cell={mask:0,units:[]};grid.set(id,cell)}
  cell.mask|=kind
  cell.units.push({u,kind})
 }
 for(const u of b.units){
  if(u.boss||u.leak||u.hp<=0)continue
  const kind=supportKind(u,b.time)
  if(kind)add(u,kind)
  if(useAura&&u.elite&&!(u.freeze>b.time||u.silenced>b.time||u.exposed>b.time)){
   const id=key(u)
   let list=eliteCells.get(id)
   if(!list)eliteCells.set(id,list=[])
   list.push(u)
  }
 }
 for(const u of b.breaks)add(u,8)
 b.breaks.length=0
 for(const u of b.units){
  if(u.boss||u.leak||u.hp<=0)continue
  const id=key(u)
  let mask=0,shielded=false
  for(const offset of [0,1,-1,64,-64,63,65,-63,-65]){
   const cell=grid.get(id+offset)
   if(cell&&cell.mask&~mask)for(const src of cell.units){
    if(mask&src.kind||src.u===u)continue
    if((u.x-src.u.x)**2+(u.y-src.u.y)**2<=r2)mask|=src.kind
    if(!(cell.mask&~mask))break
   }
   if(useAura&&!u.elite&&eliteCells.size){
    const sources=eliteCells.get(id+offset)
    if(sources)for(const src of sources){
     if((u.x-src.x)**2+(u.y-src.y)**2<=auraR2){shielded=true;break}
    }
   }
  }
  if(mask&8)u.exposed=Math.max(u.exposed||0,b.time+packConfig.exposure)
  if(shielded)u.eliteAura=Math.max(u.eliteAura||0,b.time+eliteAura.refresh)
  u.support=u.exposed>b.time?0:mask&7
  if(u.support&MEND&&u.hp<u.max&&!healingBlocked(u,b.time)){
   const amount=Math.min(u.max-u.hp,u.max*packConfig.heal)
   u.hp+=amount;b.pack.healed+=amount
  }
 }
}
function breakFormation(b,u){
 if(u.boss||u.exposed>b.time||(!u.support&&!supportKind(u,b.time)))return
 u.exposed=b.time+packConfig.exposure;u.support=0
 b.breaks.push({x:u.x,y:u.y})
 b.pack.breaks++
}

function priorityBroken(u,t){
 return u.exposed>t||u.silenced>t||u.freeze>t
}
function priorityDamage(b,u,kind,d){
 const t=b.time,f=b.priority
 if(f!==family[u.type]||priorityBroken(u,t))return d
 let loss=0
 if(f===0&&(kind===0||kind===6))loss=packConfig.priorityLoss[f]
 if(f===2&&!(u.poison>t))loss=packConfig.priorityLoss[f]
 if(f===3&&u.lastKind===kind&&u.repeatUntil>t&&!(u.mark>t))loss=packConfig.priorityLoss[f]
 if(f===5&&!(u.burn>t||u.scorch>t))loss=packConfig.priorityLoss[f]
 b.pack.repelled+=Math.min(u.hp,d)-Math.min(u.hp,d*(1-loss))
 return d*(1-loss)
}
function formationDamage(b,u,i,d){
 const t=b.time,kind=attackKind[i]
 // A counter hit suppresses the source even when it survives the hit.
 if(counters[i][0]===family[u.type]){
  if(b.priority===family[u.type]&&!priorityBroken(u,t))b.pack.openings++
  u.silenced=t+packConfig.silence
  if(u.support)breakFormation(b,u)
 }
 let factor=1
 if(u.exposed>t)factor=packConfig.exposedDamage
 else{
  if((u.support&GUARD)&&kind!==4&&kind!==6&&!(u.poison>t))factor*=family[u.type]===0?packConfig.swarmGuard:packConfig.guard
  if((u.support&VEIL)&&u.lastKind===kind&&t<u.repeatUntil&&!(u.mark>t))factor*=family[u.type]===5?packConfig.iceVeil:packConfig.veil
 }
 const result=priorityDamage(b,u,kind,d*Math.max(packConfig.floor,factor))
 u.lastKind=kind;u.repeatUntil=t+packConfig.repeat
 return result
}
