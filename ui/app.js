const $=id=>document.getElementById(id),p=loadGame(),modal=$('modal')
let preview=null,drag=-1,origin=null
let b=null,focus=-1,chosen=0,page=0,timer=null,last=performance.now(),acc=0
const layout=()=>b?.demo?b.guns:(p.maps[p.level]??=[])
const btn=(txt,action,on=false,disabled=false)=>`<button class="${on?'on':''}" onclick="${action}" ${disabled?'disabled':''}>${txt}</button>`
const modes=['单局停止','循环刷图','自动推进','智能挂机']
let bonus=offline()
function musicIdle(){return modal.hidden?'formation-'+(chapter(b?.demo?0:p.level)+1):'home'}
function syncMusic(){gameMusic.update(b,p.speed,finalClear(),musicIdle())}
$('log').textContent=bonus?'离线获得 '+bonus+' 金币':'拖动浏览地图，点击已建塔查看射程，选择右侧塔卡开始放置。'
function note(s){toastMap();$('log').textContent=s}
function hud(){
 $('wallet').innerHTML='● '+p.gold.toLocaleString()+' 金币　 <span style="color:#9ee5ff">◆ '+p.cores+' 核心</span>'
 $('info').innerHTML='<b>'+(b?.demo?'像素演示 · 翡翠林地':label(p.level)+'　'+regions[chapter(p.level)]+(p.level>=30?' · '+arena(p.level).name:''))+'</b>'+(b?'♥ '+b.hp+'　击杀 '+b.kills+' / '+b.total+'　'+Math.floor(b.time)+' 秒'+(b.demo?'　演示不结算':'　预计 +'+reward(p,b)+' 金币'):(priorityAt(p.level)<0?'':'<button class=threatLink onclick="showPage(5)">'+priorityRules[priorityAt(p.level)][0]+' ›</button>')+'持续出怪 '+spawnSeconds(p.level)+' 秒　共 '+count(p.level)+' 只'+(p.level%10===9?' · '+bosses[chapter(p.level)]:''))
}
function refresh(){
 syncMusic()
 if(!b?.demo)save()
 hud();terrain(chapter(b?.demo?0:p.level));draw()
 $('tabs').innerHTML=btn('战场','closePage()',modal.hidden)+['关卡','研究所','符文','收益增益','挂机设置','怪物情报','战报','存档 '+activeSlot,'♫ 音乐收藏室','★ 我的成就'].map((x,i)=>btn(x,'showPage('+i+')',false,i!==6&&i!==8&&i!==9&&(!!b||!!timer))).join('')
 $('bar').innerHTML='<div>'+[1,2,3,5].map(x=>btn('×'+x,'p.speed='+x+';refresh()',p.speed===x)).join('')+'</div><select onchange="p.mode=+this.value;save()">'+modes.map((x,i)=>'<option value="'+i+'" '+(p.mode===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'+(b||timer?btn(b?'结束并结算':'停止挂机','stopRun()'):btn('像素演示','demo()')+'<button class="start" onclick="start()">▶　开始战斗</button>')
 let t=towers[chosen],s=stats(p,chosen,p.level,towerOrdinal(layout(),chosen,focus>=0?focus:layout().length))
 $('panel').innerHTML=b?'<div id="meters">'+report(summary(b))+'</div><div id="live"></div>':
 '<div class="row"><h3>战前布阵</h3><b>'+'已布 '+layout().length+' 座'+'</b></div>'+(p.level===0&&!p.owned[1]?'<p>先布置两座风羽。'+(!p.startAid&&p.best<0?'首次自然失守至少获得 '+unlocks[1].gold+' 金币。':'')+'可用金币解锁烬火或强化箭塔。</p>':'')+'<div class="grid">'+towerOrder.map(i=>(i===firstHero?'</div><h3 class=heroLabel>✦ 英雄塔</h3><div class="grid heroes">':'')+'<button class="tile '+(placing&&chosen===i?'on':'')+'" onclick="'+(p.owned[i]?'chooseTower('+i+')':'selectStudy('+i+')')+'">'+towerIcon(i)+' '+towerName(p,i)+(p.owned[i]?'<sup> '+layout().filter(o=>o.i===i).length+'/'+capacity(p,i)+'</sup>':'')+'<small>'+(p.owned[i]?'Lv.'+p.lv[i]+' · '+towers[i][6]:unlockLabel(i))+'</small></button>').join('')+'</div><hr><b>'+towerName(p,chosen)+'塔</b>　'+btn('强化 '+cost(p.lv[chosen]),'levelUp('+chosen+',1)',false,p.gold<cost(p.lv[chosen]))+'<p>伤害 '+s.damage.toFixed(1)+' · 间隔 '+s.cool.toFixed(2)+'s · 射程 '+Math.round(s.range)+'</p>'+capacityButton(chosen)+btn('清空','p.maps[p.level]=[];browseMap()')+'<p>克制 '+families[counters[chosen][0]]+' ×'+combatConfig.strong+' · 受制于 '+families[counters[chosen][1]]+' ×'+combatConfig.weak+'<br>'+(p.level>=30?arena(p.level).ports.length+' 个入口 · 绕障寻路 · '+(p.level>=40?'岩台':'海岛')+'虚线内可建多塔':'塔基须在道路外')+'<br>点塔查看 · 长按拖动 · 右键或 Esc 取消</p>'
 if(!b&&!timer)document.dispatchEvent(new Event('boardready'))
 syncMapMode();syncPhone();paintIcons();highlightPage()
 if(b?.demo)$('bar').innerHTML=(b.showMeteor?'<b>天崩 · 满级熔岩余烬 · 9 秒间隔</b>':'<b>像素演示 · 六大族群与首领</b>')+btn('退出演示','endDemo()')
}
function point(e){
 const f=localPoint(e)
 return {x:Math.round(view.x+f.x*worldW(view.n)/view.z),y:Math.round(view.y+f.y*worldH(view.n)/view.z)}
}
function valid(x,y,skip){
 return fits(p.level,x,y,layout(),skip)
}
function openMeteorStudy(){
 study=8;showPage(1)
 $('meteorStudy').scrollIntoView({block:'center'})
}
function capacityButton(i){
 const q=towerDefs[i].capacity.second,price=expansionCost(p,i),current=capacity(p,i)
 if(i===8)return btn('天崩研究','openMeteorStudy()')
 if(i===9)return '<p>蚀骨 · 上限 '+current+' 座</p>'+(current===1?btn('第二座 · '+q.gold.toLocaleString()+' 金币 + ◆'+q.cores+'','buyCapacity(9)',false,!p.wins.includes(q.stage)||p.lv[9]<q.level||p.gold<price||p.cores<q.cores)+'<small>需通关 '+label(q.stage)+'，攻击 '+q.level+' 级</small>':'')
 return '<div class="row"><small>上限 '+current+' 座</small>'+btn(Number.isFinite(price)?'扩至 '+(current+1)+' 座 · '+price.toLocaleString()+' 金币':'已达上限','buyCapacity('+i+')',false,!Number.isFinite(price)||p.gold<price)+'</div>'
}
function buyCapacity(i){
 if(!b&&!timer&&expandCapacity(p,i)){
 update()
 note(towerName(p,i)+'已永久扩建，所有地图可部署 '+capacity(p,i)+' 座。')
 }
}
function levelUp(i,n){const old=p.lv[i];while(n--&&upgrade(p,i)){}if(p.lv[i]>old)gameAudio.cue("upgrade");update()}
function update(){refresh();if(!modal.hidden)showPage(page)}
function selectMap(n){p.level=n;resetMapInput();closePage();refresh()}
function purchaseTower(i,currency){
 if(!unlockTower(p,i,currency))return
 gameAudio.cue("upgrade")
 chosen=i
 update()
 note('已解锁'+towers[i][0]+'，返回战场点塔卡布阵。')
}
function research(i,k){
 if(!p.owned[i]){
  if(k===unlocks[i].cores)purchaseTower(i,'cores')
  return
 }
 if(p.skills[i]>=4||k!==skillPrice(p,i)||p.cores<k)return
 p.cores=coreAmount(p.cores-k);p.skills[i]++
 update()
}
function rune(i){
 if(!p.owned[Math.floor(i/3)])return
 if(p.runes.includes(i))p.runes=p.runes.filter(x=>x!==i)
 else if(p.runes.length<3)p.runes.push(i)
 else if(swapSlot>=0)p.runes[swapSlot]=i
 else return
 swapSlot=-1
 update()
}
function showPage(j){
 if(!modal.hidden&&page===8&&j!==8)leaveCollection()
 if(placing||drag>=0||focus>=0||origin)browseMap()
 const same=!modal.hidden&&page===j
 if(!same)swapSlot=-1
 page=j
 const title=['远征地图','防御塔研究所','战前符文 · '+p.runes.length+'/3','永久收益增益','放置设置','怪物情报 · '+label(p.level),'战斗分析','存档管理','音乐收藏室','我的成就'][j]
 let html=''
 if(j===0)html=stagePage()
 if(j===1){
 const i=study,t=towers[i]
 html+=studyRail()+ '<div class="studyBody">'+studyHero(i)+'<div class="studyColumns"><div>'
 let l=p.lv[i],s=p.skills[i],k=p.owned[i]?skillPrice(p,i):unlocks[i].cores
 html+='<div class="card"><h3>'+(p.owned[i]?'攻击与天赋':'解锁条件')+'</h3>'
 if(!p.owned[i]){
  const h=heroes[i]
  if(h)html+='<p>'+(p.wins.includes(h.stage)?'✓ 已通关 ':'需通关 ')+label(h.stage)+' · '+towers[h.base][0]+'攻击 '+p.lv[h.base]+'/'+h.level+' 级</p>'
  const price=unlocks[i]
  html+='<p>解锁后可部署 '+p.capacity[i]+' 座'+(price.gold&&k?'，任选一种货币支付。':'。')+'</p>'
  if(price.gold)html+=btn('● '+price.gold.toLocaleString()+' 金币解锁',"purchaseTower("+i+",'gold')",false,p.gold<price.gold)
  if(k)html+=btn('◆ '+k+' 核心解锁','research('+i+','+k+')',false,p.cores<k||!!h&&!heroReady(p,i))
 }
 if(p.owned[i])html+=btn('攻击 +1　● '+cost(l),'levelUp('+i+',1)',false,p.gold<cost(l))+btn('最多 +10','levelUp('+i+',10)',false,p.gold<cost(l))+'<p>每级增加 '+percent(towerDefs[i].growth)+' 基础伤害 · 攻击 '+prices.level+' 级开放专精</p>'
 if(p.owned[i]){
 const [a,h]=p.talent[i]
 html+='<small>克制 '+families[counters[i][0]]+' ×'+combatConfig.strong+'　受制 '+families[counters[i][1]]+' ×'+combatConfig.weak+'</small>'
 for(let j=0;j<2;j++){
 let v=p.talent[i][j],req=j?a<prices.prerequisite:l<prices.level
 const effect=i===1&&j===1?'本关爆炸半径 '+[v,...(v<prices.maxTalent?[v+1]:[])].map(rank=>+volleyRadius(1,s,rank,p.level).toFixed(1)).join(' → '):traits[i][2*j+1]
 html+='<div class="talent">'+(j?'③ ':'② ')+traits[i][2*j]+' '+v+'/'+prices.maxTalent+' · '+effect+btn(v>=prices.maxTalent?'已满':req?(j?'专精需 '+prices.prerequisite+' 级':'攻击需 '+prices.level+' 级'):'＋ '+talentCost(p,i,j),'train('+i+','+j+')',false,!canTrain(p,i,j))+'</div>'
 }
 }
 html+=studySkills(i,s,k)+'</div></div><div class="card"><h3>'+ (heroes[i]?'英雄专精':'建造与进化')+'</h3>'
 if(i===5)html+='<p>毒沼持续 '+combatConfig.mireDuration+' 秒，减速 '+percent(1-combatConfig.mireSpeed)+'。与蚀骨共同施毒时，腐藤毒伤 +'+percent(combatConfig.dualPoison-1)+'，延长蚀骨毒性，不增加斩杀层数。</p>'
 if(i===1)html+='<div class="evolve"><b>子母弹 · '+(p.lavaShards?'已解锁':'独立特性')+'</b><p>解锁后，每发落地向周围随机溅出 '+ember.lava.count+' 枚岩浆碎片，留下小片熔岩，持续 '+ember.lava.seconds+' 秒，每秒造成攻击力 '+percent(ember.lava.dps)+' 的灼烧伤害。重叠取最高值。</p>'+
  (p.lavaShards?'':btn('◆ '+lavaCost+' 解锁子母弹',"if(unlockLava(p)){gameAudio.cue('upgrade');update()}",false,!p.owned[1]||p.cores<lavaCost))+'</div>'
 if(!p.owned[i]&&i<=3)html+='<p>有空闲符文槽时，解锁后自动装备本塔威力符文。</p>'
 if(!p.owned[i])html+='<p>'+ (i===9?'易损与处决需单独研究。叠加毒性可处决首领。':variants[i===8?4:i][1])+'</p><p>克制 '+families[counters[i][0]]+' ×'+combatConfig.strong+' · 受制 '+families[counters[i][1]]+' ×'+combatConfig.weak+'</p>'
 if(i===4||i===5)html+=btn('查看英雄 · '+towers[i+4][0],'selectStudy('+(i+4)+')')
 if(p.owned[i])html+=(i===8?meteorResearch()+fireCard():capacityButton(i))+(i===9?venomCard():i===4||i===8?'':evolutionCard(i))
 if(i===8)html+=btn('预览天崩 · 满级余烬','demo(true)')
 else if(i===4)html+=btn('预览天崩 · 满级余烬','demo(true)')
 html+='</div></div></div></div>'

 }
 if(j===2)html+=runePage()
 if(j===3){
  const {price,next,goal}=coreExchange(p)
  html+='<div class="row"><b>核心兑换</b>'+(Number.isFinite(price)?
   btn('● '+price.toLocaleString()+' 兑换 ◆ 1','if(exchangeCore(p))update()',false,p.gold<price):'')+
   '</div><small>'+goal+(next?' · '+next.toLocaleString()+' 金币 / 核心':'')+'</small><hr>'
 }
 if(j===3)buffs.forEach((x,i)=>{
 let l=p.buff[i],k=i<9?prices.buffGold*(l+1):prices.buffCores+l,cur=i<9?'gold':'cores',max=prices.buffLimits[i]
 html+='<div class="row">'+x+' Lv.'+l+'　'+['全收益 +'+percent(income.buff[0]),'击杀 +'+percent(income.buff[1]),'精英 +'+percent(income.buff[2]),'首领 +'+percent(income.buff[3]),'失败系数 +'+income.buff[4],'胜利系数 +'+income.buff[5],'满血系数 +'+income.buff[6],'效率 +'+percent(prices.offlineStep),'时长 +1 小时','收益倍率 +'+percent(income.buff[9]),'非无伤首通 +'+percent(income.buff[10])+'核心','解锁自动强化'][i]+btn(l>=max?'已满':(i<9?'金币 ':'◆ ')+k,(cur==='cores'?'p.cores=coreAmount(p.cores-'+k+')':'p.gold-='+k)+';p.buff['+i+']++;update()',false,l>=max||p[cur]<k)+'</div>'
 })
 if(j===4)html+='<p>已结算 '+p.runs+' 场 · 核心只从每关首次通关与无伤补领获取，重复挑战不再产出核心。<br>离线按最高通关每秒收益的 '+Math.round(100*(prices.offlineRate+p.buff[7]*prices.offlineStep))+'% 计算，上限 '+(prices.offlineHours+p.buff[8])+' 小时。<br>每局结算需确认。循环刷图可再次挑战，自动推进可确认进入下一关，智能挂机失败时可选择回刷上一关。</p>'+modes.map((m,i)=>btn(m,'p.mode='+i+';update()',p.mode===i)).join('')+'<hr>每局结算后将可用金币投入指定塔强化<br>'+btn('关闭','p.auto=-1;update()',p.auto===-1)+towers.map((t,i)=>btn(t[0],'p.auto='+i+';update()',p.auto===i,!p.owned[i]||!p.buff[11])).join('')+'<p>在收益增益中解锁自动研究后可选。核心始终手动使用。</p>'
 if(j===5)html+=threatCard(p.level)+'<p>本关基础生命 '+baseHealth(p.level)+' · 精英 ×'+difficulty.eliteHp+' · 首领 ×'+bossDefs[chapter(p.level)].health+' · 实际生命受物种倍率影响</p>'+bestiary()+familyGuide()+'<h3>元素联动</h3><p>'+reactionGuide()+'</p>'
 if(j===6)html+=report(b?summary(b):p.lastReport,true)
 if(j===7)html+=slotsPage()
 if(j===8)html=collectionPage()
 if(j===9)html=achievementsPage()
 renderPage(j,title,html,same)
 if(j===8)startCollection()
 if(j===9)renderAchievements()
 syncMusic()
}
function demo(meteor=false){
 if(b||timer)return
 closePage()
 const settings=fresh()
 settings.lavaShards=true
 settings.evolved[1]=settings.evolved[3]=true
 settings.talent[1][0]=3
 b=battle(settings,0,[[0,59,206],[1,483,463],[2,626,213],[3,1050,352],[1,59,434],[3,483,263]].map(([i,x,y])=>({i,x,y})))
 if(meteor){
 settings.owned[8]=true
 settings.talent[8]=[3,2];settings.meteorFire=5;settings.meteorRadius=7
 b=battle(settings,0,[{i:8,x:887,y:295}])
 b.guns[0].ready=4
 b.showMeteor=true
 }
 b.sound=gameAudio.sound
 b.demo=true;b.total=640
 resetMapInput();last=performance.now();acc=0
 refresh()
}
function endDemo(){
 if(!b?.demo)return
 b=null;resetMapInput();closePage();refresh();note('演示结束，已返回原阵容。')
}
function start(){
 if(b||p.pendingResult)return
 timer=null;resetMapInput()
 if(!layout().length){refresh();return note('请先部署防御塔。')}
 if(!legalLayout(p,p.level,layout())){refresh();return note("请检查布阵位置和各塔建造上限。")}
 b=battle(p,p.level,layout());b.attempt=attemptBook.begin(p,p.level);b.sound=gameAudio.sound;gameAudio.cue("start");acc=0;last=performance.now();refresh()
}
function finish(manual){
 if(!b||p.pendingResult)return
 const first=b.win&&!p.wins.includes(b.n)
 const beforeStars=bestStars(p,b.n),stars=manual?0:clearStars(b)
 const attempt=Number.isInteger(b.attempt)&&b.attempt>0?b.attempt:attemptBook.begin(p,b.n)
 p.lastReport=summary(b)
 const payout=settle(p,b)
 attemptBook.finish(p,b.n,{attempt,firstClear:first&&!manual,firstThreeStar:!manual&&stars===3&&beforeStars<3,manual})
 const settlementResult={n:b.n,win:b.win,manual,hp:b.hp,stars,attempt,firstClear:first&&!manual,kills:b.kills,leaks:b.leaks,total:b.total,elite:b.elite,boss:b.boss,
  towers:[...new Set(b.guns.map(g=>towerDefs[g.i].id))],report:p.lastReport,payout}
 gameAudio.cue(b.win?"win":"loss")
 p.pendingResult={...payout,first,manual,win:b.win,hp:b.hp,elite:b.elite,boss:b.boss,
  advice:battleAdvice(b,p.lastReport),auto:p.auto}
 settlementResult.result=p.pendingResult
 b=null;resetMapInput();closePage();refresh()
 showSettlement()
 if(p.pendingResult.win&&!p.pendingResult.manual&&p.lastReport.n===0)grantAchievements('stage.firstCleared')
 grantAchievements('battle.settled',settlementResult)
 reconcileAchievements()
}
function layoutCopy(n){
 return transferLayout(p.maps[n],n,p.level)
}
function stopRun(){
 clearTimeout(timer);timer=null
 if(b)finish(true);else refresh()
}
function tick(){
 if(!b)return
 let now=performance.now();acc+=Math.min(3,(now-last)/1000)*(b.demo?1:p.speed);last=now
 const visual=!document.hidden
 while(acc>=.05&&!b.done){step(b,.05,visual,visual||gameAudio.backgroundAttack);acc-=.05}
 gameMusic.update(b,b.demo?1:p.speed)
 if(b.done)return b.demo?endDemo():finish(false)
 if(!document.hidden){
 if(!renderDue(now))return
 draw()
 if(!b.lastReportAt||now-b.lastReportAt>250){
 hud();b.lastReportAt=now
 if(!phoneView.matches||document.body.dataset.drawer==='stats')$('meters').innerHTML=report(summary(b))
 if(!modal.hidden&&page===6)showPage(6)
 $('live').innerHTML='<progress value="'+b.sent+'" max="'+b.total+'"></progress>场上 '+b.units.length+'　精英击杀 '+b.elite+'<br> '+(b.sent===b.total?'清理剩余敌人':'剩余出怪 '+Math.ceil((b.demo?32:spawnSeconds(b.n))-b.time)+' 秒')
 }
 }
}
refresh();if(p.pendingResult)showSettlement();reconcileAchievements();setInterval(tick,33)
new ResizeObserver(()=>{menuKey='';positionTowerMenu()}).observe(canvas)
window.addEventListener('pagehide',save)
