const lavaCost=5
function unlockLava(p){
 if(!p.owned[1]||p.lavaShards||p.cores<lavaCost)return false
 p.cores-=lavaCost
 p.lavaShards=true
 return true
}
function stats(p,i,n=p.level,index=0){
 let [, , ,d,c,r]=towers[i],s=p.skills[i],has=k=>p.runes.includes(i*3+k)
 let [a,h]=p.talent[i]
 const meteor=i===8
 if(meteor){d*=8;c=9;r=.92*Math.hypot(worldW(n),worldH(n))/reachAt(n)}
 const blast=meteor?(128+10*h+8*(p.meteorRadius||0))*[1,1.28,1.58,1.95,2.25][chapter(n)]*(s>=2?1.6:1):0
 return {a,h,meteor,blast,lava:i===1&&!!p.lavaShards,fire:meteor?p.meteorFire||0:0,damage:d*(1+p.lv[i]*.15)*(has(0)?1.45:1)*(s>=1?1.35:1),cool:c/(i===0?1+.06*a:1)/(has(1)?1.4:1),range:r*reachAt(n)*(i===2&&s>=2?1.15:1)*(has(2)?1.3:1)*(s>=3?1.35:1),s}
}
const cost=l=>360+120*l
function upgrade(p,i){
 if(i<0||!p.owned[i]||p.gold<cost(p.lv[i]))return false
 p.gold-=cost(p.lv[i]++)
 return true
}
function reward(p,b){
 let n=b.n,w=b.win,f=b.time/spawnSeconds(b.n),u=p.buff
 let value=b.kills*(1+.08*u[1])+b.elite*5*(1+.12*u[2])+b.boss*300*(1+.2*u[3])+400*Math.min(1,f)
 const payout=Math.floor(value*([1050,1200][n]??(n<10?1380:1700))/b.total*(1+n*.13+n*n*.009)*(1+.04*u[0])*(1+.08*u[9])*(w?1.3+.1*u[5]+(b.hp===100?.2+.1*u[6]:0):.78+.1*u[4]))
 // A completed first defeat funds either the first unlock or an attack upgrade.
 if(n===0&&b.done&&!w&&p.best<0&&!p.owned[1]&&!p.startAid)return Math.max(unlocks[1].gold,payout)
 return payout
}
const stageCores=n=>n%10===9?5:2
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
 const paid=claimedCores(p,n),earned=stageCores(n)*(b.hp===100?1:.5)
 stageAward=Math.max(0,earned-paid)
 k+=stageAward
 p.coreClaims??={}
 p.coreClaims[n]=paid+stageAward
 if(!p.wins.includes(n))p.wins.push(n)
 p.best=Math.max(n,p.best);p.open=Math.min(lastLevel,p.best+1)
 p.rate=Math.max(p.rate,g/Math.max(spawnSeconds(n),b.time))
 }
 p.progress+=b.win?1:Math.min(.9,b.time/spawnSeconds(b.n))
 if(p.progress>=6-p.buff[10]){p.progress-=6-p.buff[10];k++}
 p.runs++;p.gold+=g;p.cores+=k
 let before=p.lv[p.auto]
 while(upgrade(p,p.auto)){}
 return {g,k,stageAward,stars,previousStars,levels:p.auto<0?0:p.lv[p.auto]-before}
}
function talentCost(p,i,j){return 500+350*p.talent[i][j]}
function canTrain(p,i,j){
 const [a,h]=p.talent[i]
 return p.owned[i]&&p.lv[i]>=3&&(j===0||a>=3)&&p.talent[i][j]<8&&p.gold>=talentCost(p,i,j)
}
function train(i,j){
 if(canTrain(p,i,j)){p.gold-=talentCost(p,i,j);p.talent[i][j]++}
 update()
}
// Each purchase grants one permanent placement of that tower on every map.
const capacityPrices=[0,6500,15000,85000,270000]
function expansionCost(p,i){
 if(i===8)return Infinity
 if(i===9)return capacity(p,i)===1?350000:Infinity
 return capacity(p,i)?capacityPrices[capacity(p,i)]??Infinity:Infinity
}
function expandCapacity(p,i){
 const price=expansionCost(p,i)
 if(!Number.isFinite(price)||p.gold<price)return false
 if(i===9){if(!p.wins.includes(29)||p.lv[9]<35||p.cores<12)return false;p.cores-=12}
 p.gold-=price
 p.capacity[i]++
 return true
}
function legalLayout(p,n,items){
 const counts=towers.map(()=>0)
 return items.every(({i,x,y},j)=>p.owned[i]&&++counts[i]<=capacity(p,i)&&fits(n,x,y,items,j))
}
const firePrices=[8000,16000,30000,50000,80000]
const scorchRate=level=>level?.05+.03*level:0
function upgradeFire(p){
 const price=firePrices[p.meteorFire]
 if(!p.owned[8]||!price||p.gold<price)return false
 p.gold-=price;p.meteorFire++
 return true
}
const meteorLimit=p=>!p.owned[8]?0:p.meteorTwin?2:1
const twin={stage:29,level:35,gold:350000,cores:12}
const radiusPrices=[6000,12000,22000,36000,55000,80000,115000]
function canBuyTwin(p){
 return meteorLimit(p)===1&&p.wins.includes(twin.stage)&&p.lv[8]>=twin.level&&p.gold>=twin.gold&&p.cores>=twin.cores
}
function buyTwin(p){
 if(!canBuyTwin(p))return false
 p.gold-=twin.gold;p.cores-=twin.cores;p.meteorTwin=true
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
 const fee=[6,12][p.venom]
 if(!p.wins.includes(9)||!p.owned[9]||!fee||p.cores<fee)return false
 p.cores-=fee;p.venom++;return true
}
const unlocks=[
 {},{gold:650},{cores:5,gold:5900},{cores:9,gold:14500},
 {cores:4},{cores:6},{cores:5},{cores:4},{cores:heroes[8].fee},{cores:heroes[9].fee}
]
function unlockLabel(i){
 const {gold,cores}=unlocks[i]
 return [gold&&'● '+gold.toLocaleString(),cores&&'◆ '+cores].filter(Boolean).join(' 或 ')
}
function unlockTower(p,i,currency){
 const fee=unlocks[i]?.[currency]
 if(!['gold','cores'].includes(currency)||!fee||p.owned[i]||p[currency]<fee||heroes[i]&&!heroReady(p,i))return false
 p[currency]-=fee;p.owned[i]=true
 if(i<=3&&p.runes.length<3&&!p.runes.includes(i*3))p.runes.push(i*3)
 return true
}
const venomPaths=['venomPower','venomSpeed']
function venomStats(p){
 return {perStack:10+2*(p.venomPower||0),hitsNeeded:10-(p.venomSpeed||0)}
}
function venomFee(p,path){
 return [3,5,7,9,12][p[venomPaths[path]]||0]
}
function upgradeVenom(p,path){
 const fee=venomFee(p,path)
 if(!p.owned[9]||!p.wins.includes(9)||![0,1].includes(path)||p.venom<=path||!fee||p.cores<fee)return false
 p.cores-=fee
 p[venomPaths[path]]=(p[venomPaths[path]]||0)+1
 return true
}

function heroReady(p,i){
 const h=heroes[i]
 return h&&!p.owned[i]&&p.owned[h.base]&&p.lv[h.base]>=h.level&&p.wins.includes(h.stage)&&p.cores>=h.fee
}
