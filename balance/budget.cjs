// Core budget for a new account. Prefer gold for dual-currency unlocks.
const {collect,validate}=require('../data/register.cjs')
const {towers,bosses,rewards:r,economy}=validate(collect())
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const bone=towers.find(t=>t.id==='bone').special
const costs={
 unlocks:sum(towers.map(t=>t.unlock.gold?0:t.unlock.cores||0)),
 skills:sum(towers.flatMap(t=>t.skills.map(q=>q.cores))),
 evolution:sum(towers.filter(t=>t.evolution&&!towers.some(h=>h.hero?.base===t.legacyId&&h.name===t.evolution.name)).map(t=>t.evolution.cores)),
 second:sum(towers.map(t=>t.capacity.second?.cores||0)),
 lava:towers.find(t=>t.id==='ember').special.lava.cost,
 venom:sum(bone.fees)+2*sum(bone.prices),
 buffs:sum(economy.buffLimits.slice(9).map(n=>n*economy.buffCores+n*(n-1)/2))
}
const full=bosses.length*(9*r.cores+r.bossCores)
const total=sum(Object.values(costs)),gap=Math.max(0,total-full)
console.log({full,costs,total,gap,exchangeGold:economy.coreExchangeGold.map(price=>Math.ceil(gap)*price)})
