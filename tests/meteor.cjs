const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const p=fresh()
p.owned[4]=true
const base=stats(p,4)
assert.equal(base.cool,3)
{
 const hit=battle({...p,runes:[]},0,[{i:4,x:0,y:100}])
 hit.sent=hit.total
 const ys=[100,150,200,201]
 for(let j=0;j<ys.length;j++){
  spawn(hit,j)
  Object.assign(hit.units[j],{type:7,hp:1e6,max:1e6,d:150,v:0,off:0,path:Array.from({length:300},()=>[150,ys[j],0,1])})
 }
 hit.guns[0].lo=0;hit.guns[0].hi=299;hit.guns[0].ready=0
 step(hit,.05,false)
 const radius=towerDefs[4].attack.radius,spec=towerDefs[4].special
 assert.equal(hit.units[0].hp,1e6-65)
 assert(Math.abs(1e6-hit.units[1].hp-65*radialDamage(50**2,radius,spec))<1e-8)
 assert(Math.abs(1e6-hit.units[2].hp-65*radialDamage(radius**2,radius,spec))<1e-8)
 assert.equal(hit.units[3].hp,1e6)
 assert(Math.abs(radialDamage(0,radius,spec)-1)<1e-12)
 assert(Math.abs(radialDamage((radius/2)**2,radius,spec)-.6125)<1e-12)
 assert(Math.abs(radialDamage(radius**2,radius,spec)-.35)<1e-12)
}
assert(!upgradeFire(p))
p.owned[8]=true
for(const n of [0,10,20,39]){
 const g=stats(p,8,n)
 assert.equal(g.damage,base.damage*8)
 assert.equal(g.cool,9)
 assert(Math.abs(g.range/Math.hypot(worldW(n),worldH(n))-.92)<1e-6)
}
p.gold=7999;assert(!upgradeFire(p))
p.gold++
assert(upgradeFire(p));assert.equal(p.gold,0)
function trial(visual,fire){
 const state=battle({...p,meteorFire:fire},0,[{i:8,x:970,y:460}])
 state.sent=state.total
 spawn(state,1)
 const u=state.units[0]
 Object.assign(u,{hp:1e7,max:1e7,type:0,v:0,off:0,d:80})
 const run=n=>{for(let k=0;k<n;k++)step(state,.05,visual)}
 run(47)
 assert.equal(state.rows[8].total,0)
 run(1)
 assert.equal(state.rows[8].total,520)
 assert.equal(state.meteors.length,1)
 spawn(state,2)
 const late=state.units[1]
 Object.assign(late,{hp:1e5,max:1e5,type:0,v:0,off:0,d:80})
 spawn(state,3)
 const immune=state.units[2]
 Object.assign(immune,{hp:1e5,max:1e5,type:21,v:0,off:0,d:80})
 run(20)
 assert.equal(immune.hp,1e5)
 assert.equal(late.hp<1e5,!!fire)
 assert.equal(state.rows[1].total,0)
 assert.equal(state.rows[8].dot>0,!!fire)
 run(65)
 const burn=state.rows[8].dot
 run(50)
 assert.equal(state.rows[8].dot,burn)
 run(225)
 assert.equal(state.rows[8].shots,3)
 assert.equal(state.rows[8].peak,1040)
 return state.rows[8]
}
trial(false,0)
assert.deepEqual(trial(true,1),trial(false,1))
p.gold=1e6
while(upgradeFire(p)){}
assert.equal(p.meteorFire,5)
assert.equal(scorchRate(5),.2)
const towers5=Array.from({length:5},(_,j)=>({i:4,x:300,y:170+60*j}))
p.capacity[4]=5
const mixed=()=>battle(p,0,towers5.concat(Array.from({length:p.capacity[8]},(_,k)=>({i:8,x:100,y:200+k*60})))).guns
assert.equal(mixed().filter(g=>g.meteor).length,1)
assert.equal(mixed()[1].damage,base.damage)
p.lv[8]=35;p.gold=350000;p.cores=12
assert(!buyTwin(p))
p.wins=[29];p.lv[8]=34
assert(!buyTwin(p))
p.lv[8]=35;p.cores=11
assert(!buyTwin(p))
p.cores=12
assert(buyTwin(p));assert(!buyTwin(p))
assert.equal(p.cores+p.gold,0)
assert.equal(mixed().filter(g=>g.meteor).length,2)
assert.equal(mixed().filter(g=>g.evo).length,2)
assert(!upgradeRadius(p))
const before=stats(p,8)
assert.equal(before.blast,128)
p.gold=1e6
while(upgradeRadius(p)){}
assert.equal(p.meteorRadius,7)
assert.equal(stats(p,8).blast,184)
assert.equal(stats(p,8).range,before.range)
assert.equal(stats(p,8).damage,before.damage)
assert.equal(stats(p,4,0,2).blast,0)
console.log('Meteor range, impact delay, damage, burn field, immunity, upgrades and attribution OK')
`)
