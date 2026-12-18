const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
assert.equal(new Set(pools.flat()).size,78)
assert.equal(pools.flat().length,78)
for(let k=0;k<6;k++)assert.equal(breed.slice(48,66).filter(a=>a===k).length,3)
for(let a=0;a<5;a++)assert.deepEqual(roster(a*10+9),pools[a])
assert.equal(new Set(battlefields.map(x=>x[0])).size,20)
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
 const {ports,goal,paths,land}=navigation(n)
 assert.equal(paths.length,ports.length*3)
 assert.equal(new Set(b.paths.map(path=>path[0].slice(0,2).join(','))).size,ports.length)
 for(const path of b.paths){
  for(let d=0;d<path.length;d+=8){
   const [x,y,h,v]=path[d]
   for(const offset of [-21,21])for(const o of land)assert(Math.hypot(x-v*offset-o.x,y+h*offset-o.y)>=o.r+23)
  }
 }
 assert.equal(new Set(paths.map(path=>path[0])).size,ports.length)
 for(const [j,route] of paths.entries()){
  assert.equal(route[0],ports[j%ports.length])
  assert.equal(route.at(-1),goal)
  for(let k=1;k<route.length;k++)assert(clearSegment(route[k-1],route[k],land))
 }
 assert.equal(new Set(paths.map(JSON.stringify)).size,paths.length)
 const gates=new Set()
 for(let t=0;t<150;t++){
  const pressure=assault(n,t)
  gates.add(pressure.main)
 }
 assert.equal(gates.size,ports.length)
 const crowd=battle(p,n,[])
 for(let j=0;j<100;j++)spawn(crowd,j)
 assert.equal(new Set(crowd.units.map(u=>u.path)).size,paths.length)
 for(const o of land)for(const q of land)if(o!==q)assert(Math.hypot(o.x-q.x,o.y-q.y)>o.r+q.r+28)
 for(const o of islands(n)){
 assert(buildable(n,o.x,o.y))
 const cluster=[]
 for(let dx of [-31,31])for(let dy of [-31,31]){
 const x=o.x+dx,y=o.y+dy
 assert(fits(n,x,y,cluster))
 cluster.push({x,y})
 }
 assert(!buildable(n,o.x+o.r-27,o.y))
 }
 }
}
const cleared=fresh();cleared.best=39;cleared.open=39;migrateMaps(cleared)
assert.equal(cleared.open,40)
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
console.log('50 maps, 5 distinct pools, land placement, migration OK')
`)
