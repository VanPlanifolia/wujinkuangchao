const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const profile=fresh()
profile.gold=1e7
assert.equal(totalCapacity(profile),2)
assert(!expandCapacity(profile,5))
assert(planFormation(profile,0).every(o=>profile.owned[o.i]))
profile.owned.fill(true);profile.cores=12;profile.wins=[29];profile.lv[9]=35
for(let i=0;i<10;i++){
 if(i===8)continue
 let costBefore=0
 while(capacity(profile,i)<(i===9?2:5)){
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
profile.gold=350000;profile.cores=12;profile.lv[8]=35;assert(buyTwin(profile))
assert.equal(totalCapacity(profile),44)
for(const n of [0,9,19,29,...Array.from({length:20},(_,j)=>30+j)]){
 const a=planFormation(profile,n)
 assert(legalLayout(profile,n,a))
 assert.deepEqual(a,planFormation(profile,n))
 assert.equal(a.length,44)
 for(let to=30;to<=49;to++){
 const carried=transferLayout(a,n,to)
 assert.equal(carried.length,a.length)
 assert(legalLayout(profile,to,carried))
 }
 console.log(label(n),a.length)
}
const legacy=fresh()
for(const k of ['owned','evolved','capacity','lv','talent','skills'])legacy[k].length=8
legacy.owned[4]=legacy.owned[5]=legacy.evolved[4]=true
legacy.venom=2;legacy.lv[4]=30;legacy.capacity[4]=legacy.capacity[5]=2
legacy.maps[0]=[4,4,5,5].map((i,k)=>({i,x:70+80*k,y:200}))
migrateMaps(legacy);migrateMaps(legacy)
assert.deepEqual(legacy.maps[0].map(o=>o.i),[8,4,9,9])
assert.equal(legacy.lv[8],30)
assert.notEqual(legacy.talent[8],legacy.talent[4])
assert.equal(capacity(legacy,5),2)
assert.equal(capacity(legacy,9),2)
const old=fresh();old.capacity[2]=2;old.owned[1]=old.owned[2]=true
old.maps[20]=[0,1,2].map(j=>({i:1,x:220+j*60,y:320}))
migrateMaps(old)
assert.equal(capacity(old,1),3)
assert.equal(capacity(old,2),2)
console.log('Capacity prices, limits, migration and planner OK')
`)
