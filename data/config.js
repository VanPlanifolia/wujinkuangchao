const towers=[
['风羽','箭', '#9fee95',18,.28,170,'速射','双矢','穿云','鹰眼','箭雨'],
['烬火','炎','#ff9261',24,.85,135,'范围爆炸','爆燃','扩焰','烈风','火雨'],
['霜晶','冰','#8cedff',12,.76,138,'群体减速','寒潮','冻土','深寒','碎冰'],
['雷鸣','雷','#c3a2ff',20,.62,150,'多目标闪电','回流','跳跃','电场','雷暴'],
['星陨','星','#ffe292',65,1.6,225,'远程轰击','双星','坍缩','星轨','流星雨'],
['腐藤','毒','#bef66a',18,.73,148,'群体中毒','强毒','扩散','蔓生','瘟疫'],
['光棱','光','#fff6bf',48,.38,195,'优先首领','聚焦','折射','光域','闪耀'],
['旋风','风','#58e3bc',15,.49,132,'群体击退','风刃','风墙','气旋','飓风']]
const mobs='青胶虫 疾足斥候 铁甲虫 蜜蜂 树灵 赤狼 岩盾兵 幽魂 沙虫 金甲虫 雪妖 狂魔 毒斑虫 影豹 魔像 疾影蜂 玄铁海龟 镜灵 血藤虫 冰魄 风行者 灰烬魔 雷礁甲虫 暮光使'.split(' ')
const bosses=['苔冠之王','赤砂领主','永夜巨灵','深潮海皇']
const buffs='财富积累 普怪赏金 精英猎手 首领悬赏 百折不挠 胜利荣光 完美守护 离线效率 离线时长 财富觉醒 核心凝聚 自动研究'.split(' ')
const regions=['翡翠林地','落日峡谷','暮雪山谷','潮汐群岛']

const W=1120,H=640
const lastLevel=regions.length*10-1
const scaleAt=n=>[1,1.5,2,2.5][Math.floor(n/10)]
const worldW=n=>W*scaleAt(n),worldH=n=>H*scaleAt(n)
const reachAt=n=>[1.12,1.45,1.75,2.15][Math.floor(n/10)]
const waveCount=n=>6+n%2
function seaY(n,x){
 const phase=x/worldW(n)*Math.PI*waveCount(n)
 return worldH(n)/2+(n%4<2?1:-1)*Math.tanh(1.65*Math.sin(phase))*(405+n%5*29+42*Math.cos(phase*.53+n))
}
const islandCache=new Map()
function islands(n){
 if(islandCache.has(n))return islandCache.get(n)
 const out=[],k=waveCount(n)
 for(let j=0;j<k;j++){
 const x=Math.round((j+.5)*worldW(n)/k),bend=seaY(n,x),side=Math.sign(bend-worldH(n)/2)
 const y=Math.round(bend-side*(225+(n*13+j*23)%65))
 const clearance=Math.min(...routes[n].map(([u,v])=>Math.hypot(u-x,v-y)))
 out.push({x,y,r:Math.floor(clearance)-50})
 }
 islandCache.set(n,out)
 return out
}
function route(n){
 if(n>=30)return Array.from({length:worldW(n)/8+1},(_,j)=>[8*j,seaY(n,8*j)])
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
 ['余烬','灼烧 +12% / 秒','火圈','半径 +6'],
 ['严寒','减速 +3%','凝霜','持续 +0.2 秒'],
 ['跃迁','目标 +4','导电','跳跃距离 +10'],
 ['裂地','重甲增伤 +15%','陨坑','半径 +10'],
 ['蚀骨','毒伤 +15% / 秒','滞毒','持续 +0.4 秒'],
 ['聚光','首领与精英增伤 +20%','棱镜','目标 +1'],
 ['逆风','击退 +2','风眼','半径 +6']
]
const count=n=>[3300,9600,19000,30000][chapter(n)]+[650,1000,2100,1800][chapter(n)]*(n%10)
const duration=150
const baseCapacity=i=>i<4?2:1
const capacity=(p,i)=>p.owned[i]?p.capacity[i]:0
const totalCapacity=p=>towers.reduce((sum,_,i)=>sum+capacity(p,i),0)
const talents=()=>Array.from({length:8},()=>[0,0])
const chapter=n=>Math.floor(n/10),label=n=>(chapter(n)+1)+'-'+(n%10+1)
const runes=towers.flatMap(t=>['威力 +45%','攻速 +40%','射程 +30%'].map(x=>t[0]+x))
function fresh(){
 return {meteorTwin:false,meteorRadius:0,meteorFire:0,capacity:towers.map((_,i)=>baseCapacity(i)),mapVersion:2,evolved:Array(8).fill(false),talent:talents(),gold:0,cores:2,open:0,best:-1,level:0,lv:Array(8).fill(0),skills:Array(8).fill(0),owned:towers.map((_,i)=>i<4),buff:buffs.map(()=>0),runes:[0,3,9],maps:{},wins:[],runs:0,progress:0,rate:0,time:Date.now(),mode:1,speed:1,auto:-1}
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
   {x:o.x,y:o.y},...Array.from({length:6},(_,k)=>({
    x:o.x+Math.round(62*Math.cos(k*Math.PI/3)),y:o.y+Math.round(62*Math.sin(k*Math.PI/3))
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
 ['漩涡魔',4,5,1.16,64,'#407fdf','击退强度减半，减速时受到 40% 额外直击']
]
for(const [name,,f,,,,effect] of additions){mobs.push(name);family.push(f);abilities.push(effect)}
const pools=[
 [0,1,3,5,4,12,15,24,25,26,27,18],
 [8,2,6,9,11,21,20,28,29,30,31,32],
 [10,7,13,14,17,19,23,33,34,35,36,37],
 [38,39,40,41,42,43,44,45,46,47,16,22]
]
const roster=n=>pools[chapter(n)].slice(0,3+n%10)
const towerName=(p,i)=>p.evolved[i]?variants[i][0]:towers[i][0]
