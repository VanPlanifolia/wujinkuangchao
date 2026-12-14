const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/config','systems/economy','systems/battle','dev/planner'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
assert.equal(new Set(pools.flat()).size,48)
assert.equal(pools.flat().length,48)
const p=fresh()
for(let n=0;n<=lastLevel;n++){
 const a=planFormation(p,n)
 assert.equal(a.length,totalCapacity(p))
 assert(a.every((v,j)=>fits(n,v.x,v.y,a,j)))
 for(const [x,y] of routes[n])assert(!buildable(n,x,y))
 const b=battle(p,n,a),seen=new Set()
 for(let k=0;k<200;k++){
 spawn(b,k)
 const u=b.units.pop()
 assert(pools[chapter(n)].includes(u.type))
 seen.add(u.type)
 }
 assert.deepEqual(seen,new Set(roster(n)))
 if(n>=30){
 for(const o of islands(n)){
 assert(buildable(n,o.x,o.y))
 const cluster=[]
 for(let dx of [-31,31])for(let dy of [-31,31]){
 const x=o.x+dx,y=o.y+dy
 assert(fits(n,x,y,cluster))
 cluster.push({x,y})
 }
 const minRange=Math.min(...towers.map((_,i)=>stats(p,i,n).range))
 for(let dx=-o.r;dx<=o.r;dx+=8)for(let dy=-o.r;dy<=o.r;dy+=8){
 if(Math.hypot(dx,dy)>o.r-28)continue
 assert(routes[n].some(([x,y])=>Math.hypot(x-o.x-dx,y-o.y-dy)<minRange))
 }
 assert(!buildable(n,o.x+o.r-27,o.y))
 }
 }
}
p.maps[0]=[{i:2,x:129,y:250},{i:1,x:300,y:300}]
p.maps[39]=Array.from({length:8},(_,j)=>({i:j%4,x:100*j,y:320}))
 p.maps[21]=[{i:1,x:300,y:300}]
 p.mapVersion=1
 p.best=29
migrateMaps(p)
assert.equal(p.open,30)
assert.equal(p.maps[39].length,8)
assert(p.maps[39].every((o,i,a)=>fits(39,o.x,o.y,a,i)&&o.i===i%4))
const fixed=JSON.stringify(p.maps)
migrateMaps(p)
assert.equal(JSON.stringify(p.maps),fixed)
assert.equal(p.maps[0][0].i,2)
assert(buildable(0,p.maps[0][0].x,p.maps[0][0].y))
assert.equal(p.maps[0][1].x,300)
console.log('40 maps, 4 distinct pools, land placement, migration OK')
`)
