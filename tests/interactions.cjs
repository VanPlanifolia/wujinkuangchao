const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/config','systems/economy','systems/battle'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
assert.equal(mobs.length,abilities.length)
function probe(type,ids,steps=1){
 const p=fresh()
 p.runes=[]
 p.talent.forEach(a=>a[0]=3)
 p.evolved[2]=true
 const b=battle(p,0,ids.map(i=>({i,x:35,y:routes[0][0][1]})))
 spawn(b,1)
 const u=b.units[0]
 Object.assign(u,{hp:5000,max:5000,type,off:0})
 for(let g of b.guns)g.shots=3
 for(let k=0;k<steps;k++)step(b,.05,false)
 return {u,b}
}
for(const [ids,name] of [[[2,4],'shatter'],[[5,1],'ignite'],[[2,3],'conduct'],[[1,7],'fan']]){
 const {b}=probe(4,ids)
 assert.equal(b.rows[ids[1]].reactions,1,name)
}
assert.equal(probe(19,[2]).u.freeze,undefined)
assert.equal(probe(21,[1]).u.burn,undefined)
assert.ok(probe(22,[5,3]).b.rows[3].total>probe(22,[3]).b.rows[3].total)
assert.ok(probe(18,[1],5).b.rows[1].dot>0)
assert.equal(probe(14,[7]).b.rows[7].control,0)
for(let i=0;i<mobs.length;i++){
 let {u,b}=probe(i,[0,1,2,3,4,5,6,7],5)
 assert.ok(Number.isFinite(u.hp))
 assert.ok(b.rows.every(r=>Number.isFinite(r.total)))
}
console.log('48 traits, reactions and status checks passed')
`)
