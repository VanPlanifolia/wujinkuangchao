const fs=require('node:fs'),assert=require('node:assert')
eval(['data/config','systems/economy','systems/formation','systems/battle','dev/planner'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
let p=fresh(),peak=0
for(let n=0;n<=lastLevel;n++){
 for(let tries=1;;tries++){
 let b=battle(p,n,planFormation(p,n))
 while(!b.done){step(b,.05,false);peak=Math.max(peak,b.units.length)}
 let {g}=settle(p,b)
 assert(g>0)
 for(const i of [1,2,3])if(!p.owned[i]){
  if(!unlockTower(p,i,'cores'))unlockTower(p,i,'gold')
  if(!p.owned[i])break
 }
 if(n===2&&!b.win&&p.owned[1]&&!p.skills[1]&&p.cores>=2){
  p.cores-=2;p.skills[1]++
 }
 // Learn embers and expand the blast before buying more base damage.
 let savingForTalent=false
 if(p.lv[1]>=3&&p.talent[1][1]<5){
  const j=p.talent[1][0]<3?0:1
  if(canTrain(p,1,j)){p.gold-=talentCost(p,1,j);p.talent[1][j]++}
  savingForTalent=p.talent[1][j]<3&&p.gold<talentCost(p,1,j)&&!b.win
 }
 const next=[[2,2,5],[3,2,8],[1,3,10],[3,3,12],[2,3,16],[0,3,20],[1,4,24],[3,4,31]].find(([i,q,start])=>n>=start&&p.owned[i]&&p.capacity[i]<q)?.[0]
 if(!savingForTalent&&(next===undefined||expandCapacity(p,next))){
  while(upgrade(p,p.lv.indexOf(Math.min(...p.lv.slice(0,4).filter((_,i)=>p.owned[i]))))){}
 }
 // Spend earned cores after repeated defeats, starting with frost and fire.
 if(!b.win&&tries>=2&&p.owned[2]){
  for(const i of [2,1,3,0])if(p.owned[i]&&p.skills[i]<4){
   const price=p.skills[i]+2
   if(p.cores>=price){p.cores-=price;p.skills[i]++}
   break
  }
 }
 if(!b.win)console.log("retry",label(n),tries,b.kills,g,p.lv.slice(0,4))
 if(b.win){console.log(label(n),tries,p.lv[0],totalCapacity(p),b.hp);break}
 assert(tries<6,label(n))
 }
}
console.log('peak',peak)
`)
