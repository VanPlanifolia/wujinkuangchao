const towers=[
['风羽','箭', '#9fee95',16,.28,170,'速射','双矢','穿云','鹰眼','箭雨'],
['烬火','炎','#ff9261',21,.85,135,'岩浆溅射','爆燃','扩焰','烈风','火雨'],
['霜晶','冰','#8cedff',12,.76,138,'环形寒潮','寒潮','冻土','深寒','碎冰'],
['雷鸣','雷','#c3a2ff',19,.62,150,'多目标闪电','回流','跳跃','电场','雷暴'],
['星陨','星','#ffe292',65,1.6,225,'远程轰击','双星','坍缩','星轨','流星雨'],
['腐藤','毒','#bef66a',18,.73,148,'减速毒沼','强毒','扩散','蔓生','瘟疫'],
['光棱','光','#fff6bf',48,.38,195,'优先首领','聚焦','折射','光域','闪耀'],
['旋风','风','#58e3bc',15,.49,132,'群体击退','风刃','风墙','气旋','飓风']]
towers.push(
 ['天崩','陨','#ffb649',65,9,225,'全域陨击','重陨','震域','天轨','浩劫'],
 ['蚀骨','蚀','#db94ff',23,.94,165,'易损处决','侵蚀','毒域','追魂','凋零'])
const heroes={8:{base:4,level:20,stage:19,fee:15},9:{base:5,level:15,stage:9,fee:10}}
const mobs='青胶虫 疾足斥候 铁甲虫 蜜蜂 树灵 赤狼 岩盾兵 幽魂 沙虫 金甲虫 雪妖 狂魔 毒斑虫 影豹 魔像 疾影蜂 玄铁海龟 镜灵 血藤虫 冰魄 风行者 灰烬魔 雷礁甲虫 暮光使'.split(' ')
const bosses=['苔冠之王','赤砂领主','永夜巨灵','深潮海皇','熔核君王']
const buffs='财富积累 普怪赏金 精英猎手 首领悬赏 百折不挠 胜利荣光 完美守护 离线效率 离线时长 财富觉醒 核心凝聚 自动研究'.split(' ')
const regions=['翡翠林地','落日峡谷','暮雪山谷','潮汐群岛','熔火环山']

const W=1120,H=640
const lastLevel=regions.length*10-1
const scaleAt=n=>[1,1.5,2,2.5,3][Math.floor(n/10)]
const worldW=n=>W*scaleAt(n),worldH=n=>H*scaleAt(n)
const reachAt=n=>[1.12,1.45,1.75,2.15,3.05][Math.floor(n/10)]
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
const families=['虫群','疾行','重甲','灵体','再生','寒裔']
const family=[0,1,2,0,4,1,2,3,1,2,5,4,4,3,5,0,2,3,4,5,1,4,0,3]
const counters=[[1,2],[5,3],[1,5],[3,4],[2,1],[4,3],[2,0],[0,2]]
const traits=[
 ['连弩','攻速 +6%','贯穿','目标 +2'],
 ['余烬','灼烧 +12% / 秒','火圈','爆炸半径 +6'],
 ['严寒','减速 +3%','凝霜','持续 +0.2 秒'],
 ['跃迁','目标 +4','导电','跳跃距离 +10'],
 ['裂地','重甲增伤 +15%','陨坑','半径 +10'],
 ['浓毒','毒伤 +15% / 秒','滞毒','持续 +0.4 秒'],
 ['聚光','首领与精英增伤 +20%','棱镜','目标 +1'],
 ['逆风','击退 +2','风眼','半径 +6']
]
counters.push([2,1],[4,3])
traits.push(['震裂','重甲增伤 +15%','陨坑','半径 +10'],['腐蚀','毒伤 +15% / 秒','缠毒','持续 +0.4 秒'])
const count=n=>n===0?1120:n===1?2450:[3300,9600,19000,30000,49000][chapter(n)]+[650,1000,2100,1800,2200][chapter(n)]*(n%10)
const spawnSeconds=n=>n===0?90:n===1?120:150
// Fixed progression, independent of the player's upgrades.
function baseHealth(n){
 const a=chapter(n)
 return Math.round([64,340,820,1430,2350][a]*[1.14,1.055,1.03,1.03,1.03][a]**(n%10))
}
const baseCapacity=i=>i<2?2:1
const capacity=(p,i)=>p.owned[i]?p.capacity[i]:0
const totalCapacity=p=>towers.reduce((sum,_,i)=>sum+capacity(p,i),0)
const talents=()=>Array.from({length:towers.length},()=>[0,0])
const chapter=n=>Math.floor(n/10),label=n=>(chapter(n)+1)+'-'+(n%10+1)
const runes=towers.flatMap(t=>['威力 +45%','攻速 +40%','射程 +30%'].map(x=>t[0]+x))
function fresh(){
 return {lavaShards:false,venom:0,venomPower:0,venomSpeed:0,meteorTwin:false,meteorRadius:0,meteorFire:0,capacity:towers.map((_,i)=>baseCapacity(i)),mapVersion:2,evolved:Array(towers.length).fill(false),talent:talents(),gold:0,cores:0,open:0,best:-1,level:0,lv:Array(towers.length).fill(0),skills:Array(towers.length).fill(0),owned:towers.map((_,i)=>i===0),buff:buffs.map(()=>0),runes:[0],maps:{},wins:[],stars:{},coreClaims:{},runs:0,progress:0,rate:0,time:Date.now(),mode:1,speed:1,auto:-1}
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
 p.stars??={}
 for(const n of p.wins){
  if(p.stars[n])continue
  const recent=p.lastReport?.n===n?p.lastReport:null
  const full=recent?.kills===count(n)&&recent.leaks===0
  const hp=recent&&p.pendingResult?.win?p.pendingResult.hp:0
  p.stars[n]=full||p.coreClaims?.[n]===(n%10===9?5:2)?3:hp>50?2:1
 }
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
const variants=[
 ['千羽','每三次射击触发扇射，半径与目标数翻倍'],
 ['熔核','直接伤害附加 4 秒燃烧，最低每秒 80%'],
 ['极夜','每四击冻结 1.2 秒，首领除外'],
 ['天链','每次放电附带 4 秒易伤，受到直击 +30%'],
 ['天崩','全域陨击 · 射程为地图对角线的 92%，优先首领与密集怪群。基础间隔 9 秒，单发 8 倍星陨伤害，每第三击伤害再翻倍。'],
 ['噬生','对中毒敌人追加最大生命 12% 的伤害，首领 1%'],
 ['日冕','锁定精英或首领时造成三倍伤害并扩束'],
 ['龙卷','每三击产生涡流，将非首领拖回 70 像素']
]
const abilities=[
 '胶体吸收风羽直击 15%，旋风额外增伤 25%',
 '每 4 秒冲刺，霜晶减速期间无法冲刺',
 '硬壳降低直击 15%，中毒或遭星陨时失效',
 '振翅抵抗击退，雷鸣额外增伤 30%',
 '每秒再生 1.5%，灼烧或中毒时停止恢复',
 '半血后加速 25%，中毒可压制加速',
 '石肤抵抗击退，减速后受星陨伤害 +60%',
 '降低风羽伤害 30%，光棱与雷鸣可显形 3 秒并使其易伤',
 '钻沙减免溅射 20%，减速期间失效',
 '金甲减伤 20%，灼烧或光棱可熔甲 4 秒',
 '减速后仍保留 80% 移速，受烬火额外伤害 30%',
 '低于四成生命时减伤 25%，中毒时失效',
 '毒伤持续时间减半，灼烧伤害翻倍',
 '周期闪避风羽直击的 50%，减速可破除',
 '体型巨大，免疫击退，光棱额外增伤 50%',
 '每 3 秒冲刺，霜晶减速时无法冲刺',
 '低于 80 的直击减伤 35%，星陨和腐藤绕过硬壳',
 '溅射减伤 40%，光棱折射可穿透',
 '每秒恢复 5%，灼烧或中毒时停止恢复',
 '免疫冻结，减速后仍保留 80% 移速，烬火额外增伤 40%',
 '残血加速 45%，旋风可使加速失效 2 秒',
 '免疫灼烧，受到霜晶额外伤害 50%',
 '雷电减伤 40%，中毒后逆转为增伤 30%',
 '每 5 秒前 1 秒减伤 40%，光棱无视此效果'
]
// name, species, affinity, life, speed, palette, trait
const additions=[
 ['荆刺甲虫',0,2,1.3,58,'#92c345','首次命中减伤 50%，星陨可直接破壳'],
 ['草药师',1,4,.9,69,'#59bf8a','半血时回复 20% 生命一次，灼烧阻断'],
 ['林地鹿',2,1,.86,87,'#a9c16b','每受一次攻击加速 5%，最多四层，减速清空'],
 ['萤灯灵',3,3,.78,73,'#ffde74','未受控制时溅射减伤 30%，雷鸣可穿透'],
 ['潜沙蝎',0,0,.93,78,'#c99139','首击后潜伏 1 秒，直击减伤 40%，中毒可破除'],
 ['砂岩投手',1,2,1.35,52,'#e08555','护甲每次受击减弱，初始减伤 36%，风羽可快速剥离'],
 ['赤鬃狮',2,1,1.1,80,'#d98732','每 5 秒猛冲，击退可压制 3 秒'],
 ['熔沙魔',4,4,1.2,60,'#f87349','火焰直击减半，减速后火焰增伤 50%'],
 ['石英蠕虫',5,2,1.5,50,'#ffcb97','防御连续相同塔种，换塔攻击可破防'],
 ['冰盾斥候',1,5,.85,91,'#90ccf4','抵挡首次减速，灼烧可破盾'],
 ['霜牙狼',2,1,.9,89,'#bbdbef','每次被击退后加速 2 秒，毒素压制'],
 ['极光灵',3,3,.92,77,'#92ffdf','每 4 秒净化燃烧和中毒，光棱延长状态'],
 ['寒晶魔',4,5,1.25,59,'#81a4fa','冻结时易碎，星陨增伤 100%'],
 ['雪蚕',5,5,1,66,'#dcfaff','残血时结茧 1 秒，停步并减伤，烬火可穿透'],
 ['潮汐蟹',0,2,1.35,54,'#ef6751','每 6 秒闭壳 2 秒，雷鸣可破壳'],
 ['礁岛水手',1,1,.89,81,'#42cbb9','半血后乘浪冲刺一次，霜晶打断'],
 ['海鳞兽',2,2,1.4,56,'#4e9cb7','附带 25% 护鳞，腐藤令护鳞失效'],
 ['浪花灵',3,3,.75,89,'#4fd9ff','每 3 秒洗去灼烧，雷鸣增伤 40%'],
 ['深渊魔',4,4,1.14,67,'#6753bd','低于半血时每秒恢复 4%，中毒阻断'],
 ['海葵虫',5,4,1,63,'#ff8bc0','遭受三次直击后再生一次，持续伤害可阻止'],
 ['电鳗虫',5,1,.72,96,'#eacc53','雷击后加速 1 秒，减速状态下失效'],
 ['潮歌者',3,3,.92,78,'#9198ff','首次被控制后获得 3 秒减速抗性'],
 ['珊瑚甲虫',0,0,.83,88,'#fe9681','满血时抵抗溅射，风羽直接穿甲'],
 ['漩涡魔',4,5,1.16,64,'#407fdf','击退强度减半，减速时受到 40% 额外直击'],
 ['蜜露蜂',0,1,.68,101,'#ffda43','满血加速 30%，受伤后恢复常速'],
 ['琥珀蚁',0,2,1.28,58,'#dc7629','甲壳减伤 30%，烬火熔甲 3 秒'],
 ['冰翼蛾',0,5,.82,85,'#99faff','受寒后加速振翅，灼烧时额外承伤 40%'],
 ['苔帽药童',1,4,.92,69,'#93d53e','未受伤 2 秒后每秒恢复 5%，持续伤害可打断'],
 ['黄沙旗手',1,1,1,76,'#ffac51','每三次受击冲刺 1 秒，旋风重置计数并中断冲刺'],
 ['潜水工匠',1,2,1.26,58,'#29baba','气罩抵挡 40% 伤害，雷鸣或光棱可永久击破'],
 ['荆棘野猪',2,2,1.42,57,'#bc7349','生命高于 60% 减伤 25%，中毒可绕过'],
 ['沙丘跳鼠',2,1,.69,94,'#ffdf9a','每前进 300 像素跳跃加速，冰霜或毒沼压制'],
 ['雪脊牦牛',2,5,1.46,54,'#afbadb','受击退后重整 2 秒，移速减半并额外承伤 30%'],
 ['露珠灵',3,3,.79,78,'#72edca','每 3 秒凝露 1 秒，减伤 35%，雷鸣命中凝露时增伤 60%'],
 ['霜镜灵',3,3,.89,74,'#baadff','抵抗光棱 40%，灼烧或雷击后 2 秒内光棱增伤 80%'],
 ['海风灵',3,1,.78,91,'#50edfc','旋风命中后失速 2 秒，期间风羽伤害翻倍'],
 ['熔核魔',4,2,1.32,55,'#ff573c','每三次受击泄露核心 1.5 秒，期间直击增伤 50%'],
 ['冻焰魔',4,5,1.09,66,'#746aff','冰火交替命中时，本次伤害翻倍'],
 ['盐雾魔',4,3,1.01,68,'#bc80db','毒沼中直击增伤 60%，其他位置抵抗溅射 25%'],
 ['流沙蠕虫',5,0,1.06,69,'#e1b35c','每 4 秒潜行 1 秒，移速翻倍，星陨震慑 4 秒'],
 ['雪绒虫',5,4,1.11,60,'#ffe0fd','首次降到半血时蜕皮，清除中毒和冰缓，灼烧阻止蜕皮'],
 ['夜光海蛞蝓',5,4,1.08,62,'#97e952','受雷击后发光 3 秒，期间任何直击增伤 35%'],
 ['熔岩蚁',0,0,.79,76,'#ed7431','成群移动，受霜晶伤害提高 40%'],
 ['炭火斥候',1,1,.72,92,'#ffbd51','低于半血疾跑，毒沼压制'],
 ['火山犀',2,2,1.48,47,'#a25749','硬皮减伤 25%，星陨和天崩穿透'],
 ['灰烬灵',3,3,.85,70,'#ffc279','灼烧时加速，雷鸣额外增伤 40%'],
 ['熔脊虫',5,4,1.12,59,'#e05732','每秒恢复 3% 生命，冰缓或中毒阻断'],
 ['玄武魔',4,2,1.36,51,'#99597e','受击退后护甲破裂 2 秒，承伤提高 50%'],
 ['赤晶蛾',0,1,.7,98,'#ff9391','每 4 秒振翅加速，霜晶可以压制'],
 ['炉心匠',1,4,.98,65,'#db9558','首次低于半血回复 20%，中毒打断'],
 ['炎牙猎犬',2,1,.87,89,'#fc5431','满血加速 25%'],
 ['烟尘精',3,3,.81,77,'#ceacd2','溅射减伤 30%，雷鸣无视'],
 ['硫磺魔',4,4,1.17,60,'#ffd55e','中毒时直击增伤 50%'],
 ['黑曜巨蠕',5,2,1.6,45,'#9372af','光棱破甲 3 秒，其间直击增伤 40%']
]
for(const [name,,f,,,,effect] of additions){mobs.push(name);family.push(f);abilities.push(effect)}
const pools=[
 [0,1,3,5,48,4,12,51,15,24,54,25,26,57,27,18],
 [8,2,6,9,55,11,21,49,20,28,52,29,30,63,31,32,60],
 [10,7,13,14,50,17,19,56,23,33,58,34,35,64,36,37,61],
 [38,39,40,41,59,42,43,53,44,45,65,46,47,62,16,22],
 [66,67,68,69,70,71,72,73,74,75,76,77]
]
const roster=n=>{
 const pool=pools[chapter(n)]
 return pool.slice(0,3+Math.ceil((pool.length-3)*(n%10)/9))
}
const towerName=(p,i)=>p.evolved[i]?variants[i][0]:towers[i][0]

// Each entry selects a combat trait from that stage's existing species.
const priorities=[
 [-1,1,0,4,1,2,4,3,0,2],
 [2,1,4,2,0,1,4,0,1,2],
 [3,5,3,5,3,5,1,4,5,3],
 [2,1,3,4,2,1,0,5,3,4],
 [0,2,4,3,1,2,4,0,3,2]
]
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
