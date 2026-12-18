const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
function pack(types){
 const game=battle(fresh(),0,[])
 for(const [j,type] of types.entries()){
  spawn(game,j)
  Object.assign(game.units[j],{type,x:100+j,y:80,hp:1000,max:1000})
 }
 updateFormation(game)
 return game
}
const game=pack([0,2,7,4,10,1])
const [swarm,armor,spirit,healer,ice,runner]=game.units
assert.equal(armor.support&GUARD,0)
assert.equal(swarm.support,7)
assert.equal(formationDamage(game,swarm,0,100),70)
assert(Math.abs(formationDamage(game,swarm,0,100)-55)<1e-6)
assert.equal(formationDamage(game,swarm,1,100),70)
assert.equal(formationDamage(game,swarm,4,100),100)
hurt(game,swarm,5,100,true)
assert.equal(swarm.hp,900)
game.time=.25;updateFormation(game)
assert.equal(swarm.hp,905)
healer.burn=3;armor.poison=3;spirit.freeze=3
game.time=.5;updateFormation(game)
assert.equal(swarm.hp,905);assert.equal(swarm.support,0)
game.time=4;updateFormation(game)
runner.x=500
breakFormation(game,swarm)
game.time=4.25;updateFormation(game)
assert.equal(ice.support,0)
assert.equal(formationDamage(game,ice,1,100),125)
assert(!runner.exposed)
breakFormation(game,ice)
assert.equal(game.pack.breaks,1)
game.time=6;updateFormation(game)
assert.equal(ice.support,7)
hurt(game,armor,4,1)
game.time=6.25;updateFormation(game)
assert.equal(ice.support&GUARD,0)
assert.equal(game.pack.breaks,2)
assert.equal(formationDamage(game,ice,0,100),125)
game.time=8;updateFormation(game)
assert.equal(formationDamage(game,ice,0,100),78)
ice.support=VEIL
assert.equal(formationDamage(game,ice,0,100),65)
assert.equal(runner.support,0)
// Equal base damage isolates the effect of changing attack types.
function series(ids,base){
 const b=pack([0,2,7]),u=b.units[0]
 for(const i of ids)hurt(b,u,i,base)
 return 1000-u.hp
}
assert.equal(series([0,0,0,0],100),235)
assert.equal(series([0,1,0,1],100),280)
assert.equal(series([0,0,0,0],500),1000)
function elitePack(){
 const game=battle(fresh(),20,[])
 game.sent=game.total
 const xs=[100,260,275]
 for(let j=0;j<3;j++){
  spawn(game,j)
  Object.assign(game.units[j],{type:j===2?5:j,elite:j>0,x:xs[j],y:80,hp:1000,max:1000,d:100,v:0})
 }
 updateFormation(game)
 return game
}
{
 const game=elitePack(),small=game.units[0],elite=game.units[1],second=game.units[2]
 assert(!elite.eliteAura&&!second.eliteAura)
 assert.equal(small.eliteAura,eliteAura.refresh)
 assert.strictEqual(resistance(small,game.time),resistance(small,game.time))
 assert.equal(resistance(small,game.time).heat,eliteAura.resist)
 assert.equal(resistance(small,game.time).poisonDuration,eliteAura.resist)
 assert.equal(resistance(small,game.time).push,eliteAura.resist)
 assert.equal(auraDuration(small,game.time,4),4*eliteAura.resist)
 hurt(game,small,0,100)
 assert(Math.abs(1000-small.hp-100*eliteAura.guard)<1e-6)
 assert(Math.abs(game.pack.auraBlocked-100*(1-eliteAura.guard))<1e-6)
 const blocked=game.pack.auraBlocked
 hurt(game,small,0,100,false,true)
 assert.equal(small.hp,0)
 assert.equal(game.pack.auraBlocked,blocked)
}
{
 const game=elitePack(),small=game.units[0],elite=game.units[1]
 small.d=10;small.v=1;elite.v=0
 step(game,.05,false)
 assert(Math.abs(small.d-10-.05*eliteAura.speed)<1e-6)
 small.x=400;game.time=.7;updateFormation(game)
 assert(!auraActive(small,game.time))
 small.x=120;game.time=1;updateFormation(game)
 assert(auraActive(small,game.time))
 for(const source of game.units.slice(1))source.freeze=game.time+1
 small.eliteAura=0;game.time=1.3;updateFormation(game)
 assert(!auraActive(small,game.time))
 for(const source of game.units.slice(1))source.freeze=0
 small.eliteAura=0;small.boss=true;game.time=1.6;updateFormation(game)
 assert(!small.eliteAura)
}
function trial(ids,level,third=7){
 const p=fresh();p.runes=[];p.lv.fill(level)
 const b=battle(p,0,ids.map((i,j)=>({i,x:38+162*j,y:routes[0][0][1]+80})))
 b.sent=b.total
 for(let j=0;j<12;j++){
  spawn(b,j)
  Object.assign(b.units[j],{d:100,v:0,type:[0,2,third,4][j%4],hp:2000,max:2000})
 }
 for(let k=0;k<120;k++)step(b,.05,false)
 return {damage:Math.round(b.rows.reduce((sum,r)=>sum+r.total,0)),...b.pack}
}
const mono=trial([3,3],10),combo=trial([2,3],10),strong=trial([3,3],40)
const frostPack=[trial([3,3],10,10),trial([2,3],10,10),trial([3,3],40,10)]
assert(frostPack[1].breaks>frostPack[0].breaks&&frostPack[1].bonus>frostPack[0].bonus)
assert(frostPack[2].damage>frostPack[1].damage)
console.log({mono,combo,strong,frostPack})
assert(combo.breaks>mono.breaks&&combo.bonus>0)
assert(strong.damage>mono.damage)
console.log('Formation checks OK')
`)
