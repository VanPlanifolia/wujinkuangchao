function stats(p,i,n=p.level,index=0){
 let [, , ,d,c,r]=towers[i],s=p.skills[i],has=k=>p.runes.includes(i*3+k)
 let [a,h]=p.talent[i]
 const meteor=i===4&&index<meteorLimit(p)
 if(meteor){d*=8;c=9;r=.92*Math.hypot(worldW(n),worldH(n))/reachAt(n)}
 const blast=meteor?(128+10*h+8*(p.meteorRadius||0))*[1,1.28,1.58,1.95][chapter(n)]*(s>=2?1.6:1):0
 return {a,h,meteor,blast,fire:meteor?p.meteorFire||0:0,damage:d*(1+p.lv[i]*.15)*(has(0)?1.45:1)*(s>=1?1.35:1),cool:c/(i===0?1+.06*a:1)/(has(1)?1.4:1),range:r*reachAt(n)*(has(2)?1.3:1)*(s>=3?1.35:1),s}
}
const cost=l=>360+120*l
function upgrade(p,i){
 if(i<0||!p.owned[i]||p.gold<cost(p.lv[i]))return false
 p.gold-=cost(p.lv[i]++)
 return true
}
function reward(p,b){
 let n=b.n,w=b.win,f=b.time/duration,u=p.buff
 let value=b.kills*(1+.08*u[1])+b.elite*5*(1+.12*u[2])+b.boss*300*(1+.2*u[3])+400*Math.min(1,f)
 return Math.floor(value*1700/b.total*(1+n*.13+n*n*.009)*(1+.04*u[0])*(1+.08*u[9])*(w?1.3+.1*u[5]+(b.hp===100?.2+.1*u[6]:0):.78+.1*u[4]))
}
function settle(p,b){
 let n=b.n,g=reward(p,b),k=0
 if(b.win){
 if(!p.wins.includes(n)){p.wins.push(n);k+=n%10===9?5:2}
 p.best=Math.max(n,p.best);p.open=Math.min(lastLevel,p.best+1)
 p.rate=Math.max(p.rate,g/Math.max(duration,b.time))
 }
 p.progress+=b.win?1:Math.min(.9,b.time/duration)
 if(p.progress>=6-p.buff[10]){p.progress-=6-p.buff[10];k++}
 p.runs++;p.gold+=g;p.cores+=k
 let before=p.lv[p.auto]
 while(upgrade(p,p.auto)){}
 return {g,k,levels:p.auto<0?0:p.lv[p.auto]-before}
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
 return capacity(p,i)?capacityPrices[capacity(p,i)]??Infinity:Infinity
}
function expandCapacity(p,i){
 const price=expansionCost(p,i)
 if(!Number.isFinite(price)||p.gold<price)return false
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
 if(!p.evolved[4]||!price||p.gold<price)return false
 p.gold-=price;p.meteorFire++
 return true
}
const meteorLimit=p=>!p.evolved[4]?0:p.meteorTwin?2:1
const twin={stage:29,level:35,gold:350000,cores:12}
const radiusPrices=[6000,12000,22000,36000,55000,80000,115000]
function canBuyTwin(p){
 return meteorLimit(p)===1&&p.wins.includes(twin.stage)&&p.lv[4]>=twin.level&&p.gold>=twin.gold&&p.cores>=twin.cores
}
function buyTwin(p){
 if(!canBuyTwin(p))return false
 p.gold-=twin.gold;p.cores-=twin.cores;p.meteorTwin=true
 p.capacity[4]=Math.max(2,p.capacity[4])
 return true
}
function upgradeRadius(p){
 const cost=radiusPrices[p.meteorRadius]
 if(!p.evolved[4]||!cost||p.gold<cost)return false
 p.gold-=cost;p.meteorRadius++
 return true
}
function towerOrdinal(items,i,j=items.length){
 let count=0
 for(let k=0;k<j;k++)if(items[k].i===i)count++
 return count
}
