// Resolve names once, without interpreting expressions from content files.
function compileTraits(event,handlers){
 return monsterDefs.map(m=>m.traits.filter(q=>q.event===event).map(q=>({
  run:handlers[q.rule],params:{...q,kind:realmData.elements.indexOf(q.element)}
 })))
}
const hitTraits=compileTraits('hit',hitRules),moveTraits=compileTraits('move',moveRules)
function traitMultiplier(u,i,t,splash,d){
 let factor=1
 const list=hitTraits[u.type]
 if(list)for(const h of list)factor*=h.run(u,i,t,splash,d,h.params)
 return factor
}
function specialMove(u,t,dt){
 let speed=1
 const list=moveTraits[u.type]
 if(list)for(const h of list)speed*=h.run(u,t,dt,h.params)
 return speed
}
const reactionTable=realmData.elements.map(element=>realmData.reactions
 .filter(r=>r.element===element).sort((a,b)=>a.priority-b.priority))
function react(u,kind,time){
 for(const rule of reactionTable[kind]){
  for(const key of rule.any){
   if(!(u[key]>time))continue
   if(rule.operation==='consume')u[key]=0
   if(rule.operation==='extend')u[key]+=rule.seconds
   return rule
  }
 }
}
function applyStatus(u,key,value){
 switch(realmData.statuses[key]){
 case 'strongest':
 case 'longest':u[key]=Math.max(u[key]||0,value);break
 case 'stack':u[key]=(u[key]||0)+value;break
 default:u[key]=value
 }
}
const neutralResist={heat:1,poisonDuration:1,push:1}
const auraResists=monsterDefs.map(({resist:r})=>({
 ...r,heat:r.heat*eliteAura.resist,poisonDuration:r.poisonDuration*eliteAura.resist,push:r.push*eliteAura.resist
}))
function resistance(u,time=0){
 return (u.eliteAura>time?auraResists[u.type]:monsterDefs[u.type]?.resist)??neutralResist
}
function counterFactor(i,f){
 const [strong,weak]=counters[i]
 return f===strong?combatConfig.strong:f===weak?combatConfig.weak:1
}

// Effects are ordered. Conditions are checked against the live state after reactions.
const attackEffects=towerDefs.map(t=>t.effects.map(q=>(b,g,u,d)=>{
 if(q.trigger==='evolvedHit'&&!g.evo||q.trigger==='ultimateHit'&&g.s<4)return d
 if(q.trigger==='ultimateHit'&&g.shots%combatConfig.ultimateEvery)return d
 if(q.every&&g.shots%q.every||q.requires&&!(u[q.requires]>b.time))return d
 if(q.excludeBoss&&u.boss||q.eliteOnly&&!u.boss&&!u.elite)return d
  if(q.status&&!(q.status==='freeze'&&resistance(u,b.time).freeze))applyStatus(u,q.status,b.time+auraDuration(u,b.time,q.seconds))
 if(q.multiplier)d*=q.multiplier
 if(q.maxHp)d+=u.max*(u.boss?q.bossHp:q.maxHp)
 return d
}))
function applyAttackEffects(b,g,u,d){
 for(const effect of attackEffects[g.i])d=effect(b,g,u,d)
 return d
}
