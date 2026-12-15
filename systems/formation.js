// Monster support is sampled in world space, independent of lanes and tower IDs.
const GUARD=1,VEIL=2,MEND=4
const packTraits=[
 '虫群 · 抱团：有重甲掩护时，直击减伤从 22% 提至 30%。',
 '疾行 · 追风：接受再生支援时加速 12%，冰缓或毒沼可压制。',
 '重甲 · 掩护：附近同伴直击减伤 22%。中毒或冻结时停止掩护。',
 '灵体 · 迷雾：同伴在 1.5 秒内连续受同系直击，后续减伤 25%。被标记或冻结时停止供给。',
 '再生 · 共生：附近同伴每秒恢复 2% 最大生命。中毒或灼烧会阻断治疗。',
 '寒裔 · 冰镜：迷雾对同系连击的减伤从 25% 提至 35%。'
]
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
 b.nextPulse=b.time+.25
 const radius=b.packRadius,r2=radius*radius,grid=new Map()
 const key=u=>Math.floor(u.x/radius)+64*Math.floor(u.y/radius)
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
 }
 for(const u of b.breaks)add(u,8)
 b.breaks.length=0
 for(const u of b.units){
  if(u.boss||u.leak||u.hp<=0)continue
  const id=key(u)
  let mask=0
  for(const offset of [0,1,-1,64,-64,63,65,-63,-65]){
   const cell=grid.get(id+offset)
   if(!cell||!(cell.mask&~mask))continue
   for(const src of cell.units){
    if(mask&src.kind||src.u===u)continue
    if((u.x-src.u.x)**2+(u.y-src.u.y)**2<=r2)mask|=src.kind
    if(!(cell.mask&~mask))break
   }
  }
  if(mask&8)u.exposed=Math.max(u.exposed||0,b.time+1)
  u.support=u.exposed>b.time?0:mask&7
  if(u.support&MEND&&u.hp<u.max&&!healingBlocked(u,b.time)){
   const amount=Math.min(u.max-u.hp,u.max*.005)
   u.hp+=amount;b.pack.healed+=amount
  }
 }
}
function breakFormation(b,u){
 if(u.boss||u.exposed>b.time||(!u.support&&!supportKind(u,b.time)))return
 u.exposed=b.time+1;u.support=0
 b.breaks.push({x:u.x,y:u.y})
 b.pack.breaks++
}
function formationDamage(b,u,i,d){
 const t=b.time,kind=i===8?4:i===9?5:i
 // A counter hit suppresses the source even when it survives the hit.
 if(counters[i][0]===family[u.type]){
  u.silenced=t+1.5
  if(u.support)breakFormation(b,u)
 }
 let factor=1
 if(u.exposed>t)factor=1.25
 else{
  if((u.support&GUARD)&&kind!==4&&kind!==6&&!(u.poison>t))factor*=family[u.type]===0?.7:.78
  if((u.support&VEIL)&&u.lastKind===kind&&t<u.repeatUntil&&!(u.mark>t))factor*=family[u.type]===5?.65:.75
 }
 u.lastKind=kind;u.repeatUntil=t+1.5
 return d*Math.max(.55,factor)
}
