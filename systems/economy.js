const coreAmount=value=>Math.round(value*1000)/1000
function coreExchange(p){
 const [early,final,perfect]=prices.coreExchangeGold
 if(!p.wins.includes(lastLevel)){
  if(!p.wins.includes(39))return {price:Infinity,next:early,goal:'通关 4-10 开放兑换'}
  return {price:early,next:final,goal:'通关 '+label(lastLevel)}
 }
 let stars=0
 for(let n=0;n<=lastLevel;n++)if(bestStars(p,n)===3)stars++
 return stars===lastLevel+1?{price:perfect,goal:'全关三星 · 最低兑换价'}:
  {price:final,next:perfect,goal:'全关三星（'+stars+'/'+(lastLevel+1)+'）'}
}
function exchangeCore(p){
 const {price}=coreExchange(p)
 if(!Number.isFinite(price)||p.gold<price)return false
 p.gold-=price
 p.cores=coreAmount(p.cores+1)
 return true
}
const lavaCost=ember.lava.cost
function unlockLava(p){
 if(!p.owned[1]||p.lavaShards||p.cores<lavaCost)return false
 p.cores=coreAmount(p.cores-lavaCost)
 p.lavaShards=true
 return true
}
function stats(p,i,n=p.level,index=0){
 let [, , ,d,c,r]=towers[i],s=p.skills[i],has=k=>p.runes.includes(i*3+k)
 let [a,h]=p.talent[i]
 const meteor=i===8,def=towerDefs[i],kind=attackKind[i],cfg=combatConfig
 if(meteor){d*=skySpec.power;r=skySpec.diagonal*Math.hypot(worldW(n),worldH(n))/reachAt(n)}
 const blast=meteor?(def.attack.radius+def.talents[1].step*h+skySpec.radiusStep*(p.meteorRadius||0))*difficulty.area[chapter(n)]*(s>=2?cfg.skillArea:1):0
 return {a,h,meteor,blast,lava:i===1&&!!p.lavaShards,fire:meteor?p.meteorFire||0:0,damage:d*(1+p.lv[i]*def.growth)*(has(0)?cfg.runes[0]:1)*(s>=1?cfg.skillDamage:1),cool:c/(kind===0?1+def.talents[0].step*a:1)/(has(1)?cfg.runes[1]:1),range:r*reachAt(n)*(kind===2&&s>=2?def.special.skillRange:1)*(has(2)?cfg.runes[2]:1)*(s>=3?cfg.skillRange:1),s}
}
const cost=l=>prices.attack+prices.attackStep*l
function upgrade(p,i){
 if(i<0||!p.owned[i]||p.gold<cost(p.lv[i]))return false
 p.gold-=cost(p.lv[i]++)
 return true
}
function reward(p,b){
 let n=b.n,w=b.win,f=b.time/spawnSeconds(b.n),u=p.buff
 const r=income,v=r.buff
 let value=b.kills*(1+v[1]*u[1])+b.elite*r.elite*(1+v[2]*u[2])+b.boss*r.boss*(1+v[3]*u[3])+r.time*Math.min(1,f)
 const payout=Math.floor(value*(r.opening[n]??(n<10?r.first:r.later))/b.total*(1+n*r.linear+n*n*r.quadratic)*(1+v[0]*u[0])*(1+v[9]*u[9])*(w?r.win+v[5]*u[5]+(b.hp===100?r.perfect+v[6]*u[6]:0):r.loss+v[4]*u[4]))
 // A completed first defeat funds either the first unlock or an attack upgrade.
 if(n===0&&b.done&&!w&&p.best<0&&!p.owned[1]&&!p.startAid)return Math.max(unlocks[1].gold,payout)
 return payout
}
const stageCores=n=>n%10===9?income.bossCores:income.cores
// Older saves received the full first-clear reward, regardless of remaining HP.
function claimedCores(p,n){
 return p.coreClaims?.[n]??(p.wins.includes(n)?stageCores(n):0)
}
function clearStars(b){
 if(!b.win||b.manual)return 0
 if(b.total>0&&b.kills===b.total&&!b.leaks)return 3
 return b.hp>50?2:1
}
function bestStars(p,n){
 if(!p.wins.includes(n))return 0
 return p.stars?.[n]??1
}
function settle(p,b){
 const stars=clearStars(b),previousStars=bestStars(p,b.n)
 let n=b.n,g=reward(p,b),k=0,stageAward=0
 if(n===0&&b.done&&!b.win)p.startAid=true
 if(b.win){
 p.stars??={}
 p.stars[n]=Math.max(previousStars,stars)
 const paid=claimedCores(p,n)
 const rate=Math.min(1,income.partial+income.buff[10]*p.buff[10])
 const earned=b.hp===100?stageCores(n):p.wins.includes(n)?paid:coreAmount(stageCores(n)*rate)
 stageAward=coreAmount(Math.max(0,earned-paid))
 k+=stageAward
 p.coreClaims??={}
 p.coreClaims[n]=coreAmount(paid+stageAward)
 if(!p.wins.includes(n))p.wins.push(n)
 p.best=Math.max(n,p.best);p.open=Math.min(lastLevel,p.best+1)
 p.rate=Math.max(p.rate,g/Math.max(spawnSeconds(n),b.time))
 }
 p.runs++;p.gold+=g;p.cores=coreAmount(p.cores+k)
 let before=p.lv[p.auto]
 while(upgrade(p,p.auto)){}
 return {g,k,stageAward,stars,previousStars,levels:p.auto<0?0:p.lv[p.auto]-before}
}
function talentCost(p,i,j){return prices.talent+prices.talentStep*p.talent[i][j]}
function canTrain(p,i,j){
 const [a,h]=p.talent[i]
 return p.owned[i]&&p.lv[i]>=prices.level&&(j===0||a>=prices.prerequisite)&&p.talent[i][j]<prices.maxTalent&&p.gold>=talentCost(p,i,j)
}
function train(i,j){
 if(canTrain(p,i,j)){p.gold-=talentCost(p,i,j);p.talent[i][j]++}
 update()
}
// Each purchase grants one permanent placement of that tower on every map.
function expansionCost(p,i){
 if(i===8)return Infinity
 if(i===9)return capacity(p,i)===1?towerDefs[9].capacity.second.gold:Infinity
 return capacity(p,i)?towerDefs[i].capacity.prices[capacity(p,i)]??Infinity:Infinity
}
function expandCapacity(p,i){
 const price=expansionCost(p,i)
 if(!Number.isFinite(price)||p.gold<price)return false
 if(i===9){const q=towerDefs[i].capacity.second;if(!p.wins.includes(q.stage)||p.lv[i]<q.level||p.cores<q.cores)return false;p.cores=coreAmount(p.cores-q.cores)}
 p.gold-=price
 p.capacity[i]++
 return true
}
function legalLayout(p,n,items){
 const counts=towers.map(()=>0)
 return items.every(({i,x,y},j)=>p.owned[i]&&++counts[i]<=capacity(p,i)&&fits(n,x,y,items,j))
}
const {firePrices,radiusPrices}=skySpec
const scorchRate=level=>level?skySpec.scorchBase+skySpec.scorchStep*level:0
function upgradeFire(p){
 const price=firePrices[p.meteorFire]
 if(!p.owned[8]||!price||p.gold<price)return false
 p.gold-=price;p.meteorFire++
 return true
}
const meteorLimit=p=>!p.owned[8]?0:p.meteorTwin?2:1
const twin=towerDefs[8].capacity.second
function canBuyTwin(p){
 return meteorLimit(p)===1&&p.wins.includes(twin.stage)&&p.lv[8]>=twin.level&&p.gold>=twin.gold&&p.cores>=twin.cores
}
function buyTwin(p){
 if(!canBuyTwin(p))return false
 p.gold-=twin.gold;p.cores=coreAmount(p.cores-twin.cores);p.meteorTwin=true
 p.capacity[8]=2
 return true
}
function upgradeRadius(p){
 const cost=radiusPrices[p.meteorRadius]
 if(!p.owned[8]||!cost||p.gold<cost)return false
 p.gold-=cost;p.meteorRadius++
 return true
}
function towerOrdinal(items,i,j=items.length){
 let count=0
 for(let k=0;k<j;k++)if(items[k].i===i)count++
 return count
}
function learnVenom(p){
 const fee=boneSpec.fees[p.venom]
 if(!p.wins.includes(boneSpec.stage)||!p.owned[9]||!fee||p.cores<fee)return false
 p.cores=coreAmount(p.cores-fee);p.venom++;return true
}
const unlocks=towerDefs.map(t=>t.unlock)
const skillPrice=(p,i)=>towerDefs[i].skills[p.skills[i]]?.cores
function unlockLabel(i){
 const {gold,cores}=unlocks[i]
 return [gold&&'● '+gold.toLocaleString(),cores&&'◆ '+cores].filter(Boolean).join(' 或 ')
}
function unlockTower(p,i,currency){
 const fee=unlocks[i]?.[currency]
 if(!['gold','cores'].includes(currency)||!fee||p.owned[i]||p[currency]<fee||heroes[i]&&!heroReady(p,i))return false
 if(currency==='cores')p.cores=coreAmount(p.cores-fee);else p.gold-=fee;p.owned[i]=true
 if(i<=3&&p.runes.length<3&&!p.runes.includes(i*3))p.runes.push(i*3)
 return true
}
const venomPaths=['venomPower','venomSpeed']
function venomStats(p){
 return {perStack:boneSpec.fragile+boneSpec.fragileStep*(p.venomPower||0),hitsNeeded:boneSpec.hits-(p.venomSpeed||0)}
}
function venomFee(p,path){
 return boneSpec.prices[p[venomPaths[path]]||0]
}
function upgradeVenom(p,path){
 const fee=venomFee(p,path)
 if(!p.owned[9]||!p.wins.includes(boneSpec.stage)||![0,1].includes(path)||p.venom<=path||!fee||p.cores<fee)return false
 p.cores=coreAmount(p.cores-fee)
 p[venomPaths[path]]=(p[venomPaths[path]]||0)+1
 return true
}

function heroReady(p,i){
 const h=heroes[i]
 return h&&!p.owned[i]&&p.owned[h.base]&&p.lv[h.base]>=h.level&&p.wins.includes(h.stage)&&p.cores>=h.fee
}
