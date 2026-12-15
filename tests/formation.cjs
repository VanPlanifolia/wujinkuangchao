const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/config','systems/economy','systems/formation','systems/battle'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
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
assert(frostPack[1].damage>1.2*frostPack[0].damage)
assert(frostPack[2].damage>frostPack[1].damage)
console.log({mono,combo,strong,frostPack})
assert(combo.damage>mono.damage)
assert(combo.breaks>0&&combo.bonus>0)
assert(strong.damage>mono.damage)
console.log('Formation checks OK')
`)
