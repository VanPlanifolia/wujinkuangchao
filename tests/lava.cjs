const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
for(const radius of [31,79,volleyRadius(1,4,8,49,true)]){
 assert.equal(emberDamage(0,radius),1)
 assert(Math.abs(emberDamage((radius/2)**2,radius)-.6)<1e-10)
 assert(Math.abs(emberDamage(radius**2,radius)-.35)<1e-10)
}
const p=fresh()
assert.equal(volleyRadius(1,0,0,0),31)
assert.equal(volleyRadius(1,0,8,0),79)
assert.equal(volleyRadius(1,2,3,10),(31*1.6+18)*1.28)
assert.equal(stats(p,1,0).range,135*reachAt(0))
p.cores=5
assert(!unlockLava(p))
p.owned[1]=true
p.cores=4
assert(!unlockLava(p))
p.cores=10
assert(unlockLava(p)&&!unlockLava(p))
assert.equal(p.cores,5)
const b=battle(JSON.parse(JSON.stringify(p)),0,[{i:1,x:120,y:130}])
const g=b.guns[0]
g.damage=100
const hit={x:300,y:300}
const group=[0,50,100,101].map(dx=>({x:300+dx,y:300,hp:1000,max:1000,type:0,boss:true}))
b.n=30;group.x=350;group.y=300
resolveVolley(b,[group],{i:1,g,hit,radius:100,cap:10},false)
assert.deepEqual(group.map(u=>1000-u.hp),[100,60,35,0])
assert.equal(b.lava.length,3)
for(const e of b.lava)assert(Math.hypot(e.x-hit.x,e.y-hit.y)<=100)
assert.equal(lavaGrid(b).size,0)
const e=b.lava[0]
b.time=e.at
const u={x:e.x,y:e.y,hp:100,max:100,type:0}
const patches=lavaGrid(b).get((u.x>>7)+64*(u.y>>7))
assert(patches.includes(e))
lavaTick(b,u,[e,e],.5)
assert.equal(u.hp,89)
assert.equal(b.rows[1].lavaDamage,11)
assert.equal(b.rows[1].dot,11)
assert(healingBlocked(u,b.time))
u.type=21;lavaTick(b,u,[e],.5)
assert.equal(u.hp,89)
u.type=12;lavaTick(b,u,[e],.5)
assert.equal(u.hp,67)
b.time=4;lavaGrid(b)
assert.equal(b.lava.length,0)
console.log('Lava unlock, radial falloff, scattering, burn, overlap, immunity and attribution OK')
`)
