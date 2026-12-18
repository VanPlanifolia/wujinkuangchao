const {towers:towerDefs,monsters:monsterDefs,bosses:bossDefs,formation:packConfig,combat:combatConfig,difficulty,economy:prices,rewards:income}=realmData
const {families}=packConfig,breeds=Object.values(packConfig.races)
const raceIndex=m=>Object.keys(packConfig.races).indexOf(m.race)
const breed=monsterDefs.map(raceIndex),inks=monsterDefs.map(m=>m.color)
const mobs=monsterDefs.map(m=>m.name),bosses=bossDefs.map(m=>m.name)
const family=monsterDefs.map(m=>m.family),abilities=monsterDefs.map(m=>m.description)
const pools=bossDefs.map(b=>monsterDefs.filter(m=>m.chapter===b.chapter).sort((a,b)=>a.order-b.order).map(m=>m.legacyId))
const priorities=difficulty.priorities
const towers=towerDefs.map(t=>[t.name,t.glyph,t.color,t.base.damage,t.base.cooldown,t.base.range,t.summary,...t.skills.map(s=>s.name)])
const heroes=Object.fromEntries(towerDefs.filter(t=>t.hero).map(t=>[t.legacyId,{...t.hero,fee:t.unlock.cores}]))
const variants=towerDefs.map(t=>t.evolution&&[t.evolution.name,t.evolution.description])
const counters=towerDefs.map(t=>[t.counter.strong,t.counter.weak])
const traits=towerDefs.map(t=>t.talents.flatMap(v=>[v.name,v.description.replace("{step}",v.step).replace("{percent}",+(v.step*100).toFixed(2)+"%")]))
const attackKind=towerDefs.map(t=>realmData.elements.indexOf(t.attack.element))
const ember=towerDefs[1].special,skySpec=towerDefs[8].special,boneSpec=towerDefs[9].special
const buffs='财富积累 普怪赏金 精英猎手 首领悬赏 百折不挠 胜利荣光 完美守护 离线效率 离线时长 财富觉醒 核心凝聚 自动研究'.split(' ')
const regions=['翡翠林地','落日峡谷','暮雪山谷','潮汐群岛','熔火环山']

const W=1120,H=640
const lastLevel=regions.length*10-1
const scaleAt=n=>[1,1.5,2,2.5,3][Math.floor(n/10)]
const worldW=n=>W*scaleAt(n),worldH=n=>H*scaleAt(n)
const reachAt=n=>difficulty.reach[Math.floor(n/10)]
// A level contains only terrain, entrances and a goal. Paths are derived from clearance.
// Coordinates in a 28 x 16 design grid: name, destination, gates, buildable obstacles.
const battlefields=[
 ['双礁海峡',[27,8],[[.6,2],[.6,8],[.6,14]],[[5,5,1.6],[5,11,1.6],[10,8,2],[14,3,1.6],[14,13,1.6],[18,6,1.4],[18,10,1.4],[23,8,2]]],
 ['月牙湾',[14,14.6],[[1,3],[14,.6],[27,3]],[[4,7,1.4],[8,10,1.7],[11,7,1.3],[14,4,1.8],[17,7,1.3],[20,10,1.7],[24,7,1.4],[14,11,2]]],
 ['逆潮折返',[1,3],[[27,2],[27,12],[15,15.4],[5,15.4]],[[5,4,1.8],[5,8,1.4],[9,12,1.7],[12,9,1.5],[12,5,1.7],[16,2,1.3],[19,5,1.5],[19,10,2],[23,12,1.4],[23,7,1.3]]],
 ['锚形列岛',[14,1.2],[[1,10],[9,15.4],[19,15.4],[27,10]],[[14,5,1.9],[14,9,1.4],[14,13,1.8],[10,12,1.4],[6,10,1.6],[18,12,1.4],[22,10,1.6],[8,4,1.4],[20,4,1.4]]],
 ['斜风水道',[26,14],[[1,2],[1,10],[9,.6],[21,.6]],[[5,6,2],[8,11,1.4],[11,8,1.6],[14,5,1.7],[17,2,1.3],[14,13,1.5],[18,10,1.8],[22,7,1.4],[22,13,1.5],[26,9,1.3]]],
 ['环礁内港',[14,8],[[.6,4],[.6,13],[27,3],[27,12],[14,.6]],[[5,8,1.8],[9,5,1.5],[9,11,1.5],[14,12,1.6],[14,4,1.6],[19,5,1.5],[19,11,1.5],[23,8,1.8]]],
 ['三叉潮口',[25,5],[[1,1],[1,8],[1,15],[12,15.4],[23,15.4]],[[6,3,1.5],[6,13,1.5],[8,8,2.2],[12,5,1.4],[12,11,1.4],[16,8,1.6],[18,3,1.6],[19,13,1.5],[22,5,1.6],[25,8,1.35]]],
 ['碎星浅滩',[6,13],[[1,1],[11,.6],[21,.6],[27,7],[27,14]],[[3,7,1.4],[6,10,1.45],[7,4,1.2],[9,13,1.4],[11,7,1.5],[14,3,1.3],[15,10,1.4],[18,6,1.3],[19,13,1.3],[22,9,1.2],[24,4,1.6],[24,13,1.3]]],
 ['双涡之眼',[14,2],[[.6,4],[.6,13],[14,15.4],[27,4],[27,13]],[[5,5,1.4],[5,10,1.7],[9,12,1.5],[10,7,2],[14,6,1.4],[18,7,2],[19,12,1.5],[23,10,1.7],[23,5,1.4],[14,11,1.5]]],
 ['海皇封锁线',[26,8],[[.6,2],[.6,8],[.6,14],[14,.6],[14,15.4]],[[5,8,2.2],[9,4,1.6],[9,12,1.6],[13,8,1.9],[17,4,1.5],[17,12,1.5],[20,8,1.5],[23,5,1.5],[23,11,1.5]]],
 ['断裂火脊',[14,8],[[1,2],[1,14],[27,2],[27,14]],[[5,5,1.6],[9,5,1.6],[10,9,1.5],[10,13,1.5],[18,3,1.5],[18,7,1.5],[19,11,1.6],[23,11,1.6]]],
 ['熔岩瀑布',[14,14],[[2,.6],[10,.6],[18,.6],[26,.6]],[[5,4,1.6],[14,4,2],[23,4,1.6],[9,8,1.8],[19,8,1.8],[14,10,1.5],[10,13,1.5],[18,13,1.5]]],
 ['赤岩螺旋',[12,8],[[1,1],[21,.6],[27,9],[7,15.4]],[[4,5,1.6],[5,10,1.6],[9,13,1.6],[14,13,1.8],[18,11,1.6],[20,7,1.6],[17,3,1.6],[12,4,1.5],[8,7,1.3],[16,8,1.4]]],
 ['黑曜关隘',[3,8],[[27,1],[27,8],[27,15],[14,.6],[14,15.4]],[[6,5,1.7],[6,11,1.7],[11,3,1.4],[11,8,2.1],[11,13,1.4],[16,6,1.6],[16,10,1.6],[21,3,1.7],[21,13,1.7],[22,8,1.4]]],
 ['火山双核',[18,8],[[1,4],[1,12],[12,.6],[12,15.4],[27,8]],[[6,8,2],[10,5,1.4],[10,11,1.4],[14,8,1.5],[18,4,1.5],[18,12,1.5],[22,8,1.5],[24,3,1.4],[24,13,1.4]]],
 ['裂谷回廊',[22,2],[[1,2],[1,12],[9,15.4],[19,15.4],[27,13]],[[5,6,2],[9,3,1.4],[9,10,1.6],[13,6,1.6],[14,13,1.6],[17,9,1.4],[18,3,1.5],[22,6,1.6],[23,11,1.7],[26,4,1.2]]],
 ['焚风十字',[14,8],[[.6,8],[14,.6],[27,8],[14,15.4],[1,1],[27,15]],[[5,8,1.5],[10,8,1.4],[14,4,1.4],[18,8,1.4],[14,12,1.4],[23,8,1.5],[8,3,1.5],[20,13,1.5],[8,13,1.5],[20,3,1.5]]],
 ['灰烬阶梯',[6,3],[[1,15],[10,15.4],[19,15.4],[27,12],[27,5],[22,.6]],[[4,7,1.5],[8,10,1.4],[10,4,1.6],[13,8,1.4],[14,13,1.6],[17,4,1.6],[19,10,1.6],[23,7,1.4],[24,13,1.3]]],
 ['六芒熔阵',[14,9],[[1,3],[1,13],[10,.6],[18,.6],[27,3],[27,13]],[[5,8,1.8],[9,4,1.6],[10,10,1.5],[14,5,1.6],[14,13,1.5],[18,10,1.5],[19,4,1.6],[23,8,1.8],[7,13,1.2],[21,13,1.2]]],
 ['君王王座',[14,6],[[.6,3],[.6,13],[9,15.4],[19,15.4],[27,13],[27,3]],[[5,6,1.8],[6,11,1.6],[10,5,1.5],[10,9,1.4],[14,10,1.6],[14,14,1.3],[18,9,1.4],[18,5,1.5],[22,11,1.6],[23,6,1.8],[14,2,1.35]]]
]
const arenaCache=new Map()
function arena(n){
 if(arenaCache.has(n))return arenaCache.get(n)
 const [name,end,gates,rocks]=battlefields[n-30],unit=worldW(n)/28
 const scale=pt=>pt.map(v=>Math.round(v*unit))
 const map={name,goal:scale(end),ports:gates.map(scale),land:rocks.map(([x,y,r])=>({x:Math.round(x*unit),y:Math.round(y*unit),r:Math.round(r*unit)})),paths:[]}
 arenaCache.set(n,map)
 return map
}
// Keep every gate active. The main assault shifts without pausing the stream.
function assault(n,time){
 const count=arena(n).ports.length,phase=Math.floor(time/(10+n%5*2))
 const main=(n+(n%2?phase:-phase)%count)%count
 const second=n%3===0?(main+Math.floor(count/2))%count:n%3===1?main:(main+1)%count
 return {main,second,phase,count}
}
const islands=n=>arena(n).land
function clearSegment(a,b,land){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy||1
 return land.every(o=>{
  const x=o.x-a[0],y=o.y-a[1],f=Math.max(0,Math.min(1,(x*dx+y*dy)/len))
  return (x-f*dx)**2+(y-f*dy)**2>=(o.r+45)**2
 })
}
// Dijkstra on a visibility graph. Alternate approach costs spread crowds around obstacles.
function navigation(n){
 const map=arena(n)
 if(map.paths.length)return map
 const {ports,goal,land}=map,nodes=[goal,...ports]
 for(const o of land)for(let j=0;j<16;j++){
  const a=j*Math.PI/8,x=o.x+(o.r+52)*Math.cos(a),y=o.y+(o.r+52)*Math.sin(a)
  if(x>=36&&y>=36&&x<=worldW(n)-36&&y<=worldH(n)-36)nodes.push([x,y])
 }
 const links=nodes.map(()=>[])
 for(let i=1;i<nodes.length;i++)for(let j=0;j<i;j++){
  const a=nodes[i],b=nodes[j]
  if(!clearSegment(a,b,land))continue
  const d=Math.hypot(a[0]-b[0],a[1]-b[1])
  links[i].push([j,d]);links[j].push([i,d])
 }
 const traffic=new Map()
 for(let variant=0;variant<3;variant++){
  const dist=nodes.map(()=>Infinity),next=[],used=[]
  dist[0]=0
  for(;;){
   let id=-1,best=Infinity
   for(let j=0;j<nodes.length;j++)if(!used[j]&&dist[j]<best){best=dist[j];id=j}
   if(id<0)break
   used[id]=true
   for(const [j,d] of links[id]){
    const [x,y]=nodes[j]
    const cost=best+d*(1+(traffic.get(j*nodes.length+id)||0)*.62+(variant===0?0:(variant===1?.32:-.32)*Math.sin(x/350+y/300+n)))
    if(cost<dist[j]){dist[j]=cost;next[j]=id}
   }
  }
  for(let i=1;i<=ports.length;i++){
   if(!Number.isFinite(dist[i]))throw Error('Unreachable entrance '+n+'/'+i)
   const points=[]
   for(let j=i;j!==undefined;j=next[j])points.push(nodes[j])
   map.paths.push(points)
  }
  const edges=new Set()
  for(let i=1;i<=ports.length;i++)for(let j=i;j!==0;j=next[j])edges.add(j*nodes.length+next[j])
  for(const edge of edges)traffic.set(edge,(traffic.get(edge)||0)+1)
 }
 return map
}
const approaches=n=>n<30?[routes[n]]:navigation(n).paths
function route(n){
 if(n>=30)return []
 const k=[4,3,5,4,5,3,4,5,4,4][n%10],pts=[]
 let y=85+n*37%100
 pts.push([0,y])
 for(let j=0;j<k;j++){
  let x=Math.round((j+.6)*W/(k+.2))+((n*47+j*17)%63)-31
  pts.push([x,y])
  let bend=(n*51+j*73)%153
  y=j%2?70+bend:570-bend
  pts.push([x,y])
 }
 pts.push([W,y])
 return pts.map(([x,y])=>[Math.round(x*scaleAt(n)),Math.round((n%2?H-y:y)*scaleAt(n))])
}
const routes=Array.from({length:lastLevel+1},(_,n)=>route(n))
const count=n=>difficulty.opening[n]??difficulty.count[chapter(n)]+difficulty.increment[chapter(n)]*(n%10)
const spawnSeconds=n=>difficulty.seconds[n]??difficulty.duration
const baseHealth=n=>Math.round(difficulty.health[chapter(n)]*difficulty.growth[chapter(n)]**(n%10))
const baseCapacity=i=>towerDefs[i].capacity.initial
const capacity=(p,i)=>p.owned[i]?p.capacity[i]:0
const totalCapacity=p=>towers.reduce((sum,_,i)=>sum+capacity(p,i),0)
const talents=()=>Array.from({length:towers.length},()=>[0,0])
const chapter=n=>Math.floor(n/10),label=n=>(chapter(n)+1)+'-'+(n%10+1)
const runeNames=['威力','攻速','射程'].map((v,i)=>v+' +'+Math.round((combatConfig.runes[i]-1)*100)+'%')
const runes=towers.flatMap(t=>runeNames.map(x=>t[0]+x))
const towerOrder=towerDefs.map(t=>t.legacyId).sort((a,b)=>Number(!!heroes[a])-Number(!!heroes[b]))
const firstHero=towerOrder.find(i=>heroes[i])

function fresh(){
 return {achievements:[],achievementTimes:{},allMusic:false,lavaShards:false,venom:0,venomPower:0,venomSpeed:0,meteorTwin:false,meteorRadius:0,meteorFire:0,capacity:towers.map((_,i)=>baseCapacity(i)),mapVersion:2,evolved:Array(towers.length).fill(false),talent:talents(),gold:0,cores:0,open:0,best:-1,level:0,lv:Array(towers.length).fill(0),skills:Array(towers.length).fill(0),owned:towers.map((_,i)=>i===0),buff:buffs.map(()=>0),runes:[0],maps:{},wins:[],stars:{},coreClaims:{},stageAttempts:null,runs:0,rate:0,time:Date.now(),mode:1,speed:1,auto:-1}
}

function buildable(n,x,y){
 if(x<28||y<28||x>worldW(n)-28||y>worldH(n)-28)return false
 if(n>=30)return islands(n).some(o=>Math.hypot(x-o.x,y-o.y)<=o.r-28)
 const r=routes[n]
 return r.slice(1).every(([u,v],k)=>{
 const [a,b]=r[k]
 return Math.hypot(Math.max(0,Math.min(a,u)-x,x-Math.max(a,u)),Math.max(0,Math.min(b,v)-y,y-Math.max(b,v)))>=69
 })
}
function fits(n,x,y,other,skip=-1){
 return buildable(n,x,y)&&other.every((o,k)=>k===skip||Math.hypot(o.x-x,o.y-y)>=56)
}
function relocate(n,items){
 const result=[],pending=[]
 items.forEach((o,j)=>{
 if(fits(n,o.x,o.y,result))result[j]=o
 else pending.push(j)
 })
 for(const j of pending){
 const o=items[j]
 let best,dist=Infinity
 function consider(x,y){
 const d=(o.x-x)**2+(o.y-y)**2
 if(d<dist&&fits(n,x,y,result)){best={i:o.i,x,y};dist=d}
 }
 if(n>=30)islands(n).forEach(v=>{for(let dx=-60;dx<=60;dx+=60)for(let dy=-60;dy<=60;dy+=60)consider(v.x+dx,v.y+dy)})
 else for(let x=30;x<=worldW(n)-28;x+=10)for(let y=30;y<=worldH(n)-28;y+=10)consider(x,y)
 if(best)result[j]=best
 }
 // A crowded island can strand the last tower. Repack only when necessary.
 if(n>=30&&result.filter(Boolean).length<items.length){
  const free=islands(n).flatMap(o=>[
   {x:o.x,y:o.y},...Array.from({length:8},(_,k)=>({
    x:o.x+Math.round(75*Math.cos(k*Math.PI/4)),y:o.y+Math.round(75*Math.sin(k*Math.PI/4))
   }))
  ])
  return items.map(({i,x,y})=>{
   free.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))
   return {i,...free.shift()}
  })
 }
 return result.filter(Boolean)
}
// Preserve the player's composition when transferring existing coordinates.
function transferLayout(items,from,to){
 const ratio=scaleAt(to)/scaleAt(from)
 return relocate(to,items.map(({i,x,y})=>({i,x:Math.round(x*ratio),y:Math.round(y*ratio)})))
}
function migrateMaps(p,version=p.mapVersion){
 p.achievements=Array.isArray(p.achievements)?[...new Set(p.achievements.filter(id=>typeof id==='string'))]:[]
 const times=p.achievementTimes&&typeof p.achievementTimes==='object'&&!Array.isArray(p.achievementTimes)?p.achievementTimes:{}
 p.achievementTimes={}
 for(const id of p.achievements)if(typeof times[id]==='number'&&Number.isFinite(times[id])&&times[id]>0)p.achievementTimes[id]=times[id]
 p.allMusic=p.allMusic===true
 p.cores=coreAmount(p.cores)
 for(const key of Object.keys(p.coreClaims||{}))p.coreClaims[key]=coreAmount(p.coreClaims[key])
 p.stars??={}
 for(const n of p.wins){
  if(p.stars[n])continue
  const recent=p.lastReport?.n===n?p.lastReport:null
  const full=recent?.kills===count(n)&&recent.leaks===0
  const hp=recent&&p.pendingResult?.win?p.pendingResult.hp:0
  p.stars[n]=full||p.coreClaims?.[n]===(n%10===9?5:2)?3:hp>50?2:1
 }
 attemptBook.normalize(p)
 if(p.owned.length===8){
  const sky=!!p.evolved[4],bone=!!(p.venom||p.capacity[5]>=2)
  for(const [i,owned] of [[8,sky],[9,bone]]){
   const base=heroes[i].base
   p.owned[i]=owned;p.evolved[i]=false
   for(const k of ['lv','skills'])p[k][i]=owned?p[k][base]:0
   p.talent[i]=owned?[...p.talent[base]]:[0,0]
   p.capacity[i]=i===8?(p.meteorTwin?2:1):bone?Math.min(2,p.capacity[5]):1
   if(owned)for(const a of Object.values(p.maps)){
    let remaining=p.capacity[i]
    for(const o of a)if(o.i===base&&remaining>0){o.i=i;remaining--}
   }
  }
  p.evolved[4]=false
 }
 for(let i=p.owned.length;i<towers.length;i++){
  p.owned[i]=p.evolved[i]=false;p.lv[i]=p.skills[i]=0
  p.capacity[i]=baseCapacity(i);p.talent[i]=[0,0]
 }
 if(p.best>=29)p.open=Math.min(lastLevel,p.best+1)
 for(const [key,items] of Object.entries(p.maps)){
 const n=+key
 let placements=items
 if(version!==2&&n>=10){
 placements=transferLayout(items,0,n)
 }
 p.maps[n]=relocate(n,placements)
 for(let i=0;i<towers.length;i++){
 const used=items.filter(o=>o.i===i).length
 p.capacity[i]=Math.max(p.capacity[i],used)
 }
 }
 p.mapVersion=2
 return p
}
const roster=n=>{
 const pool=pools[chapter(n)]
 return pool.slice(0,3+Math.ceil((pool.length-3)*(n%10)/9))
}
const towerName=(p,i)=>p.evolved[i]?variants[i][0]:towers[i][0]

// Each entry selects a combat trait from that stage's existing species.
const priorityAt=n=>priorities[chapter(n)][n%10]
function spawnPool(n){
 const ids=roster(n),f=priorityAt(n),main=ids.filter(t=>family[t]===f)
 if(!main.length)return ids
 // Keep all species. Rotate extra spawns to avoid assigning a single type to one gate.
 const weighted=[]
 for(let j=0;j<ids.length*3;j++){
  weighted.push(ids[j%ids.length])
  if(j%3===2)weighted.push(main[Math.floor(j/3)%main.length])
 }
 return weighted
}
