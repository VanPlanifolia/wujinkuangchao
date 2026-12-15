const fs=require('node:fs'),assert=require('node:assert')
eval(['data/config','systems/economy','systems/formation','systems/battle','dev/planner'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
let p=fresh(),peak=0
for(let n=0;n<=lastLevel;n++){
 for(let tries=1;;tries++){
 let b=battle(p,n,planFormation(p,n))
 while(!b.done){step(b,.05,false);peak=Math.max(peak,b.units.length)}
 let {g}=settle(p,b)
 assert(g>0)
 const next=[1,3,2,0,1,3].find((i,k)=>n>=[7,12,16,20,24,31][k]&&p.capacity[i]<(k<4?3:4))
 if(next===undefined||expandCapacity(p,next)){
  while(upgrade(p,p.lv.indexOf(Math.min(...p.lv.slice(0,4))))){}
 }
 if(b.win){console.log(label(n),tries,p.lv[0],totalCapacity(p),b.hp);break}
 assert(tries<6,label(n))
 }
}
console.log('peak',peak)
`)
