// Starter strategy shared by campaign simulations and regression tests.
function spendAfterBattle(p,b,tries){
 const n=b.n
 for(const i of [1,2,3])if(!p.owned[i]){
  if(!unlockTower(p,i,'cores'))unlockTower(p,i,'gold')
  if(!p.owned[i])break
 }
 if(n===2&&!b.win&&p.owned[1]&&!p.skills[1]&&p.cores>=skillPrice(p,1)){
  p.cores=coreAmount(p.cores-skillPrice(p,1));p.skills[1]++
 }
 // After the opening combat checkpoints, save for the next basic unlock.
 const savingForUnlock=n>=2&&!p.owned[2]&&p.cores<unlocks[2].cores&&p.gold<unlocks[2].gold
 // Learn embers and expand the blast before buying more base damage.
 let savingForTalent=false
 if(p.lv[1]>=prices.level&&p.talent[1][1]<5){
  const j=p.talent[1][0]<prices.prerequisite?0:1
  if(canTrain(p,1,j)){p.gold-=talentCost(p,1,j);p.talent[1][j]++}
  savingForTalent=p.talent[1][j]<prices.prerequisite&&p.gold<talentCost(p,1,j)&&!b.win
 }
 const next=[[2,2,5],[3,2,8],[1,3,10],[3,3,12],[2,3,16],[0,3,20],[1,4,24],[3,4,31]].find(([i,q,start])=>n>=start&&p.owned[i]&&p.capacity[i]<q)?.[0]
 if(!savingForTalent&&!savingForUnlock&&(next===undefined||expandCapacity(p,next))){
  while(upgrade(p,p.lv.indexOf(Math.min(...p.lv.slice(0,4).filter((_,i)=>p.owned[i]))))){}
 }
 // Spend earned cores after repeated defeats, starting with frost and fire.
 if(!b.win&&tries>=2&&p.owned[2]){
  for(const i of [2,1,3,0])if(p.owned[i]&&p.skills[i]<4){
   const price=skillPrice(p,i)
   if(p.cores>=price){p.cores=coreAmount(p.cores-price);p.skills[i]++}
   break
  }
 }
}
