const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/config','systems/economy','systems/battle','dev/planner'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const profile=fresh()
profile.gold=1e7
assert.equal(totalCapacity(profile),8)
assert(!expandCapacity(profile,5))
assert(planFormation(profile,0).every(o=>profile.owned[o.i]))
profile.owned.fill(true)
for(let i=0;i<8;i++){
 let costBefore=0
 while(capacity(profile,i)<5){
 const costNow=expansionCost(profile,i)
 assert(costNow>costBefore)
 profile.gold=costNow-1
 assert(!expandCapacity(profile,i))
 assert.equal(profile.gold,costNow-1)
 profile.gold++
 assert(expandCapacity(profile,i))
 assert.equal(profile.gold,0)
 costBefore=costNow
 }
 assert(!expandCapacity(profile,i))
}
assert.equal(totalCapacity(profile),40)
for(const n of [0,9,19,29,30,39]){
 const a=planFormation(profile,n)
 assert(legalLayout(profile,n,a))
 assert.deepEqual(a,planFormation(profile,n))
 assert.equal(a.length,40)
 for(let to=30;to<=39;to++){
 const carried=transferLayout(a,n,to)
 assert.equal(carried.length,a.length)
 assert(legalLayout(profile,to,carried))
 }
 console.log(label(n),a.length)
}
const old=fresh()
old.maps[20]=[0,1,2].map(j=>({i:1,x:220+j*60,y:320}))
migrateMaps(old)
assert.equal(capacity(old,1),3)
assert.equal(capacity(old,2),2)
console.log('Capacity prices, limits, migration and planner OK')
`)
