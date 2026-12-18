const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const exchange=fresh()
exchange.gold=200000
exchange.wins=[38]
assert(!exchangeCore(exchange))
exchange.wins.push(39)
assert(exchangeCore(exchange))
assert.equal(exchange.gold,0)
exchange.wins=Array.from({length:lastLevel+1},(_,n)=>n)
exchange.gold=100000
assert(exchangeCore(exchange))
assert.equal(exchange.gold,0)
for(const n of exchange.wins)exchange.stars[n]=3
exchange.stars[12]=2
exchange.gold=99999
assert(!exchangeCore(exchange))
exchange.stars[12]=3
assert(exchangeCore(exchange))
assert.equal(exchange.gold,49999)
assert.equal(exchange.cores,3)
assert(!exchangeCore(exchange))
assert.deepEqual(exchange.coreClaims,{})
exchange.cores=0.19999999999999996
migrateMaps(exchange)
assert.equal(exchange.cores,.2)
const ratings=fresh()
for(const [hp,expected,best] of [[0,0,0],[1,1,1],[50,1,1],[51,2,2],[99,2,2],[100,3,3],[12,1,3],[0,0,3]]){
 const b={n:0,hp,win:hp>0,kills:1020+hp,total:1120,leaks:100-hp,time:90,elite:0,boss:0}
 assert.equal(settle(ratings,b).stars,expected)
 assert.equal(bestStars(JSON.parse(JSON.stringify(ratings)),0),best)
}
assert.equal(clearStars({win:false,hp:100,kills:10,total:10}),0)
assert.equal(clearStars({win:true,hp:100,kills:9,total:10}),2)
const old=fresh()
delete old.stars
old.wins=[0,1,2];old.coreClaims={1:2,2:1};old.pendingResult={win:true,hp:51};old.lastReport={n:2,kills:100}
migrateMaps(old)
assert.deepEqual(old.stars,{0:1,1:3,2:2})
console.log('Star thresholds, replay and legacy OK')
{
 const speeds=fresh()
 speeds.runes=[]
 assert.equal(stats(speeds,7).cool,1)
 speeds.runes=[7*3+1]
 assert(Math.abs(stats(speeds,7).cool-1/1.4)<1e-12)
}
for(let n=0;n<=lastLevel;n++){
 if(n){
  const growth=baseHealth(n)/baseHealth(n-1)
  assert(growth>1&&(n%10===0?growth>=1.24:growth<1.16))
 }
 if(n){
  const pool=spawnPool(n),ids=roster(n),f=priorityAt(n)
  assert.equal(new Set(pool).size,ids.length)
  assert(pool.filter(t=>family[t]===f).length/pool.length>ids.filter(t=>family[t]===f).length/ids.length)
  const b=battle(fresh(),n,[])
  const type=ids.find(t=>family[t]===f),u={type,hp:500,max:500,lastKind:0,repeatUntil:1}
  const direct=priorityDamage(b,u,0,100)
  if([0,2,3,5].includes(f))assert(direct<100)
  const i=counters.findIndex(([strong])=>strong===f)
  formationDamage(b,u,i,100)
  assert.equal(priorityDamage(b,u,0,100),100)
  assert.equal(b.pack.openings,1)
  assert(!priorityBroken(u,1.51))
 }
 const p=fresh(),full=n%10===9?5:2
 function clear(p,hp){
  return settle(p,{n,hp,win:hp>0,time:150,done:true,total:count(n),kills:100,elite:0,boss:0})
 }
 assert.equal(clear(p,0).stageAward,0)
 assert.equal(clear(p,99).stageAward,full/2)
 assert.equal(clear(p,99).k,0)
 assert.equal(clear(p,90).stageAward,0)
 const restored=JSON.parse(JSON.stringify(p))
 assert.equal(clear(restored,100).stageAward,full/2)
 assert.equal(clear(restored,100).k,0)
 assert.equal(clear(restored,100).stageAward,0)
 assert.equal(restored.cores,full)
 const direct=fresh()
 assert.equal(clear(direct,100).stageAward,full)
 assert.equal(clear(direct,100).k,0)
 assert.equal(clear(direct,50).stageAward,0)
 const replay=fresh()
 clear(replay,70)
 replay.buff[10]=1
 assert.equal(clear(replay,80).k,0)
 assert.equal(clear(replay,100).k,full/2)
 const partial=fresh()
 partial.buff[10]=1
 assert.equal(clear(partial,80).k,full*.6)
 assert.equal(clear(partial,100).k,full*.4)
 assert.equal(partial.cores,full)
 const boosted=fresh()
 boosted.buff[10]=prices.buffLimits[10]
 assert.equal(clear(boosted,99).stageAward,full*Math.min(1,income.partial+income.buff[10]*boosted.buff[10]))
 assert(Math.abs(clear(boosted,100).k-full*(1-Math.min(1,income.partial+income.buff[10]*boosted.buff[10])))<1e-9)
 assert.equal(clear(boosted,100).k,0)
 delete direct.coreClaims
 assert.equal(clear(direct,100).stageAward,0)
 assert.equal(direct.cores,full)
}
console.log('50 stages: health, partial, full, replay, reload, legacy OK')
for(const arg of process.argv.slice(2)){
 const [n,lv]=arg.split(':').map(Number),p=fresh()
 p.owned.fill(true,0,4);p.lv.fill(lv);p.runes=[0,3,6]
 p.capacity.splice(0,4,2,4,3,4)
 p.skills.splice(0,4,1,2,3,2)
 for(let i=0;i<4;i++)p.talent[i]=[4,3]
 const layout=planFormation(p,n)
 assert(legalLayout(p,n,layout))
 const b=battle(p,n,layout)
 while(!b.done)step(b,.05,false)
 console.log(label(n),lv,b.hp,b.kills,b.total)
 assert(b.win)
}
`)
