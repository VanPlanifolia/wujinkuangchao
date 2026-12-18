const fs=require('fs')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
for(let n of [0,1,5,9,10,19,20,29]){
 let p=fresh();p.lv.fill(+(process.argv[2]||0))
 let b=battle(p,n,planFormation(p,n))
 while(!b.done)step(b,.05,false)
 console.log(n,b.hp,b.kills,b.time|0,settle(p,b))
}
`)
