const fs=require('node:fs'),assert=require('node:assert')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner','balance/policy'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
let p=fresh(),peak=0
const comfortLimit=6,maxTries=8,pressure=[]
for(let n=0;n<=lastLevel;n++){
 for(let tries=1;;tries++){
 let state=(41+n*1009+tries)>>>0
 Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 let b=battle(p,n,planFormation(p,n))
 while(!b.done){step(b,.05,false);peak=Math.max(peak,b.units.length)}
 let {g}=settle(p,b)
 assert(g>0)
 spendAfterBattle(p,b,tries)
 if(!b.win)console.log("retry",label(n),tries,b.kills,g,p.lv.slice(0,4))
 if(b.win){if(tries>comfortLimit)pressure.push({stage:label(n),tries});console.log(label(n),tries,p.lv[0],totalCapacity(p),b.hp);break}
 assert(tries<maxTries,label(n))
 }
}
console.log('peak',peak)
console.log('超过体验阈值的关卡',pressure)
if(process.argv.includes('--strict'))assert.equal(pressure.length,0,'存在超过 6 次尝试的关卡')
`)
