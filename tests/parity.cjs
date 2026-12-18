const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const files=['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner']
function sample(){
 const p=fresh()
 p.owned.fill(true);p.lv.fill(12);p.skills.fill(4);p.talent.forEach(t=>t.fill(5))
 p.evolved.fill(true,0,8);p.evolved[4]=false
 Object.assign(p,{meteorFire:3,meteorRadius:2,venom:2,lavaShards:true})
 const result=[]
 for(let n=0;n<50;n++){
  const b=battle(p,n,[])
  const statsList=towers.map((_,i)=>stats(p,i,n))
  result.push([count(n),baseHealth(n),spawnPool(n),statsList,reward(p,{...b,kills:count(n),win:true,time:150})])
  if(n%10!==9)continue
  const fight=battle(p,n,planFormation(p,n))
  fight.pool=mobs.map((_,i)=>i)
  for(let j=0;j<312;j++)spawn(fight,j)
  spawn(fight,Math.floor(fight.total*.68))
  fight.units.forEach((u,i)=>u.d=Math.floor(u.path.length*(i%11)/13))
  for(let j=0;j<130;j++)step(fight,.05,false)
  result.push([fight.hp,fight.rows,fight.pack,fight.kills,fight.units.map(u=>[u.type,u.hp,u.d])])
 }
 return result
}
let seed=54321
const math=Object.assign(Object.create(Math),{random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
const result=new Function('Math',files.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+'\nreturn ('+sample+')()')(math)
const hashes=result.map(v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'))
if(process.argv.includes('--write-baseline')){
 fs.writeFileSync(require('node:path').join(__dirname,'v052-frost-climate.json'),JSON.stringify(hashes,null,2)+'\n')
 console.log('v0.52 frost chapter climate baseline written')
 return
}
if(process.argv.includes('--legacy')){
 const old=require('./v041.json'),changed=hashes.filter((v,i)=>v!==old[i]).length
 console.log('v0.41 historical comparison: '+changed+' intentional differences / '+hashes.length)
 return
}
if(process.argv.includes('--pressure')){
 const old=require('./v046-pressure.json'),changed=hashes.filter((v,i)=>v!==old[i]).length
 console.log('v0.46 late-pressure comparison: '+changed+' intentional differences / '+hashes.length)
 return
}
if(process.argv.includes('--previous')){
 const old=require('./v052-frost-slow65.json'),changed=hashes.filter((v,i)=>v!==old[i]).length
 console.log('v0.52 frost 65% slow comparison: '+changed+' intentional differences / '+hashes.length)
 return
}
if(process.argv.includes('--frost-base')){
 const old=require('./v052-frost-5x100.json'),changed=hashes.filter((v,i)=>v!==old[i]).length
 console.log('v0.52 frost base comparison: '+changed+' intentional differences / '+hashes.length)
 return
}
if(process.argv.includes('--starfall')){
 const old=require('./v046-starfall-cyclone.json'),changed=hashes.filter((v,i)=>v!==old[i]).length
 console.log('v0.46 starfall/cyclone comparison: '+changed+' intentional differences / '+hashes.length)
 return
}
assert.deepEqual(hashes,require('./v052-frost-climate.json'))
console.log('v0.52 frost chapter climate parity OK')
