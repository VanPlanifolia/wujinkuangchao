const $=id=>document.getElementById(id),p=loadGame(),modal=$('modal')
let preview=null,drag=-1,origin=null
let b=null,focus=-1,chosen=0,page=0,timer=null,last=performance.now(),acc=0
const layout=()=>b?.demo?b.guns:(p.maps[p.level]??=[])
const btn=(txt,action,on=false,disabled=false)=>`<button class="${on?'on':''}" onclick="${action}" ${disabled?'disabled':''}>${txt}</button>`
const modes=['单局停止','循环刷图','自动推进','智能挂机']
let bonus=offline()
$('log').textContent=bonus?'离线获得 '+bonus+' 金币':'选择防御塔，再点击道路外空地或岛内虚线区域部署，拖动可移位，点同种塔撤下。'
function note(s){$('log').textContent=s}
function hud(){
 $('wallet').innerHTML='● '+p.gold.toLocaleString()+' 金币　 <span style="color:#9ee5ff">◆ '+p.cores+' 核心</span>'
 $('info').innerHTML='<b>'+(b?.demo?'像素演示 · 翡翠林地':label(p.level)+'　'+regions[chapter(p.level)])+'</b>'+(b?'♥ '+b.hp+'　击杀 '+b.kills+' / '+b.total+'　'+Math.floor(b.time)+' 秒'+(b.demo?'　演示不结算':'　预计 +'+reward(p,b)+' 金币'):'持续出怪 150 秒　共 '+count(p.level)+' 只'+(p.level%10===9?' · '+bosses[chapter(p.level)]:''))
}
function refresh(){
 if(!b?.demo)save()
 hud();terrain(chapter(b?.demo?0:p.level));draw()
 $('tabs').innerHTML=['关卡','研究所','符文','收益增益','挂机设置','怪物情报','战报','存档 '+activeSlot].map((x,i)=>btn(x,'showPage('+i+')',false,i!==6&&(!!b||!!timer))).join('')
 $('bar').innerHTML='<div>'+[1,2,3,5].map(x=>btn('×'+x,'p.speed='+x+';refresh()',p.speed===x)).join('')+'</div><select onchange="p.mode=+this.value;save()">'+modes.map((x,i)=>'<option value="'+i+'" '+(p.mode===i?'selected':'')+'>'+x+'</option>').join('')+'</select>'+(b||timer?btn(b?'结束并结算':'停止挂机','stopRun()'):btn('像素演示','demo()')+'<button class="start" onclick="start()">▶　开始战斗</button>')
 let t=towers[chosen],s=stats(p,chosen,p.level,towerOrdinal(layout(),chosen))
 $('panel').innerHTML=b?'<div id="meters">'+report(summary(b))+'</div><div id="live"></div>':
 '<div class="row"><h3>战前布阵</h3><b>'+'已布 '+layout().length+' 座'+'</b></div><div class="grid">'+towers.map((x,i)=>'<button class="tile '+(chosen===i?'on':'')+'" onclick="'+(p.owned[i]?'chosen='+i+';focus=-1;refresh()':'showPage(1)')+'">'+towerIcon(i)+' '+(i===4&&p.evolved[i]?'星陨系':towerName(p,i))+(p.owned[i]?'<sup> '+layout().filter(o=>o.i===i).length+'/'+capacity(p,i)+'</sup>':'')+'<small>'+(p.owned[i]?'Lv.'+p.lv[i]+' · '+(i===4&&p.evolved[i]?'天崩上限 '+meteorLimit(p):x[6]):'◆ 3 解锁')+'</small></button>').join('')+'</div><hr><b>'+(chosen===4&&p.evolved[4]?(s.meteor?'天崩':'普通星陨'):towerName(p,chosen))+'塔</b>　'+btn('强化 '+cost(p.lv[chosen]),'levelUp('+chosen+',1)',false,p.gold<cost(p.lv[chosen]))+'<p>伤害 '+s.damage.toFixed(1)+' · 间隔 '+s.cool.toFixed(2)+'s · 射程 '+Math.round(s.range)+'</p>'+capacityButton(chosen)+btn('清空','p.maps[p.level]=[];refresh()')+'<p>克制 '+families[counters[chosen][0]]+' ×1.7 · 受制于 '+families[counters[chosen][1]]+' ×0.48<br>'+(p.level>=30?'每岛可建多塔 · 虚线内自由布阵':'塔基须在道路外')+'<br>拖动移位 · 同种点撤 · 每种独立扩建</p>'
 if(!b&&!timer)document.dispatchEvent(new Event('boardready'))
 paintIcons()
 if(b?.demo)$('bar').innerHTML=(b.showMeteor?'<b>天崩 · 满级熔岩余烬 · 9 秒间隔</b>':'<b>像素演示 · 六大族群与首领</b>')+btn('退出演示','endDemo()')
 if(timer)$('panel').innerHTML='<h2>已结算</h2>即将自动开始下一局'+report(p.lastReport)
}
function point(e){
 const f=localPoint(e)
 return {x:Math.round(view.x+f.x*worldW(view.n)/view.z),y:Math.round(view.y+f.y*worldH(view.n)/view.z)}
}
function valid(x,y,skip){
 return fits(p.level,x,y,layout(),skip)
}
canvas.style.touchAction='none'
canvas.onpointerdown=e=>{
 if(!e.isPrimary&&e.pointerType==='touch')return
 origin=point(e)
 drag=layout().findIndex(o=>Math.hypot(o.x-origin.x,o.y-origin.y)<28)
 if(view.z>1&&(b||timer||drag<0||e.button===1))beginPan(e)
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(pan)return movePan(e)
 if(b||timer)return
 preview={...point(e),i:layout()[drag]?.i??chosen}
 draw()
}
canvas.onpointerleave=canvas.onpointercancel=()=>{pan=preview=origin=null;drag=-1;draw()}
canvas.onpointerup=e=>{
 const moved=pan?.moved
 pan=null
 if(!origin||b||timer||moved){preview=origin=null;drag=-1;return}
 const {x,y}=point(e),j=drag,a=layout(),moving=j>=0&&Math.hypot(origin.x-x,origin.y-y)>6
 preview=origin=null;drag=-1;focus=-1
 if((moving||j<0)&&!valid(x,y,j))note(!buildable(p.level,x,y)?(p.level>=30?'仅可在岛屿虚线圈内建塔。':'塔基不能压住道路或地图边界。'):'此处已有防御塔。')
 else if(moving){Object.assign(a[j],{x,y});focus=j}
 else if(a[j]?.i===chosen)a.splice(j,1)
 else if(a.filter(o=>o.i===chosen).length>=capacity(p,chosen))note('本塔已达上限，可用金币扩建或拖动已有塔。')
 else if(j>=0){a[j].i=chosen;focus=j}
 else focus=a.push({x,y,i:chosen})-1
 refresh()
}
function openMeteorStudy(){
 showPage(1)
 $('meteorStudy').scrollIntoView({block:'center'})
}
function capacityButton(i){
 const price=expansionCost(p,i),current=capacity(p,i)
 if(i===4&&p.evolved[4])return '<small>天崩上限 '+meteorLimit(p)+' 座 · 星陨系共 '+current+' 座</small><div>'+btn('天崩研究','openMeteorStudy()')+btn(Number.isFinite(price)?'普通星陨 +1 · '+price.toLocaleString()+' 金币':'普通塔位已满','buyCapacity(4)',false,!Number.isFinite(price)||p.gold<price)+'</div>'
 return '<div class="row"><small>上限 '+current+' 座</small>'+btn(Number.isFinite(price)?'扩至 '+(current+1)+' 座 · '+price.toLocaleString()+' 金币':'已达上限','buyCapacity('+i+')',false,!Number.isFinite(price)||p.gold<price)+'</div>'
}
function buyCapacity(i){
 if(!b&&!timer&&expandCapacity(p,i)){
 update()
 note((i===4?'星陨系':towerName(p,i))+'已永久扩建，所有地图可部署 '+capacity(p,i)+' 座。')
 }
}
function levelUp(i,n){while(n--&&upgrade(p,i)){}update()}
function update(){refresh();if(modal.open)showPage(page)}
function selectMap(n){p.level=n;focus=-1;modal.close();refresh()}
function research(i,k){
 p.cores-=k
 if(!p.owned[i])p.owned[i]=true
 else p.skills[i]++
 update()
}
function rune(i){
 if(p.runes.includes(i))p.runes=p.runes.filter(x=>x!==i)
 else if(p.runes.length<3)p.runes.push(i)
 update()
}
function showPage(j){
 page=j
 let html='<div class="row"><h2>'+['远征地图','防御塔研究所','战前符文 · '+p.runes.length+'/3','永久收益增益','放置设置','怪物情报 · '+label(p.level),'战斗分析','存档管理'][j]+'</h2><b>'+p.gold+' 金币　◆ '+p.cores+'</b>'+btn('返回','modal.close()')+'</div>'
 if(j===0)regions.forEach((r,a)=>{
 html+='<h3>'+r+' · 首领 '+bosses[a]+'</h3>'+Array.from({length:10},(_,k)=>{let n=a*10+k;return btn(label(n)+(p.wins.includes(n)?' ✓':''),'selectMap('+n+')',p.level===n,n>p.open)}).join('')+'<hr>'
 })
 if(j===1){
 html+='<p>金币扩建对所有地图永久生效，每种最多 5 座。<br>① 基础攻击 3 级 → ② 专精 3 级 → 进阶，每项专属天赋上限 8 级。金币每级增加 15% 基础伤害。核心依次解锁伤害 ×1.35、扩散范围与目标数提升、射程 +35%、每六击触发三倍伤害的大范围攻击。</p><div class="grid">'
 towers.forEach((t,i)=>{
 let l=p.lv[i],s=p.skills[i],k=p.owned[i]?s+2:3
 html+='<div class="card">'+towerIcon(i)+'<b style="color:'+t[2]+'">'+t[0]+'塔 · ① 攻击 Lv.'+l+'</b>　'+t[6]+'<br>'
 if(p.owned[i])html+=btn('+1　'+cost(l),'levelUp('+i+',1)',false,p.gold<cost(l))+btn('最多 +10','levelUp('+i+',10)',false,p.gold<cost(l))+'<br><small>'+t.slice(7,7+s).join(' · ')+'</small><br>'
 if(p.owned[i]){
 const [a,h]=p.talent[i]
 html+='<small>克制 '+families[counters[i][0]]+' ×1.7　受制 '+families[counters[i][1]]+' ×0.48</small>'
 for(let j=0;j<2;j++){
 let v=p.talent[i][j],req=j?a<3:l<3
 html+='<div class="talent">'+(j?'③ ':'② ')+traits[i][2*j]+' '+v+'/8 · '+traits[i][2*j+1]+btn(v===8?'已满':req?(j?'专精需 3 级':'攻击需 3 级'):'＋ '+talentCost(p,i,j),'train('+i+','+j+')',false,!canTrain(p,i,j))+'</div>'
 }
 }
 if(p.owned[i])html+=capacityButton(i)+evolutionCard(i)
 else if(i===4)html+=btn('预览天崩 · 满级余烬','demo(true)')
 html+=(s===4?'已觉醒':btn('◆ '+k+' '+(p.owned[i]?t[7+s]:'解锁防御塔'),'research('+i+','+k+')',false,p.cores<k))+'</div>'
 })
 html+='</div>'
 }
 if(j===2)html+='<p>点击已装备的符文即可卸下。</p>'+runes.map((x,i)=>btn(x,'rune('+i+')',p.runes.includes(i),!p.owned[Math.floor(i/3)])).join('')
 if(j===3)buffs.forEach((x,i)=>{
 let l=p.buff[i],k=i<9?500*(l+1):3+l,cur=i<9?'gold':'cores',max=i===10?4:i===11?1:10
 html+='<div class="row">'+x+' Lv.'+l+'　'+['全收益 +4%','击杀 +8%','精英 +12%','首领 +20%','失败系数 +0.1','胜利系数 +0.1','满血系数 +0.1','效率 +5%','时长 +1 小时','收益倍率 +8%','核心所需进度 -1','解锁自动强化'][i]+btn(l>=max?'已满':(i<9?'金币 ':'◆ ')+k,'p.'+cur+'-='+k+';p.buff['+i+']++;update()',false,l>=max||p[cur]<k)+'</div>'
 })
 if(j===4)html+='<p>已结算 '+p.runs+' 场 · 累计核心进度 '+p.progress.toFixed(2)+' / '+(6-p.buff[10])+'<br>离线按最高通关每秒收益的 '+(50+p.buff[7]*5)+'% 计算，上限 '+(8+p.buff[8])+' 小时。<br>自动推进失败会重试，智能挂机失败后回刷上一关，通关再推进。</p>'+modes.map((m,i)=>btn(m,'p.mode='+i+';update()',p.mode===i)).join('')+'<hr>每局结算后将可用金币投入指定塔强化<br>'+btn('关闭','p.auto=-1;update()',p.auto===-1)+towers.map((t,i)=>btn(t[0],'p.auto='+i+';update()',p.auto===i,!p.owned[i]||!p.buff[11])).join('')+'<p>在收益增益中解锁自动研究后可选。核心始终手动使用。</p>'
 if(j===5){
 html+=bestiary()
 html+='<p>克制时伤害 ×1.7，受制时 ×0.48。图鉴展示本章专属怪物，下方列出本关战斗属性。首领不受属性修正，光棱塔优先锁定精英和首领。</p>'
 families.forEach((name,f)=>{
 const group=mobs.filter((m,k)=>roster(p.level).includes(k)&&family[k]===f)
 if(!group.length)return
 const names=k=>towers.filter((t,i)=>counters[i][k]===f).map(t=>t[0]).join('、')||'无'
 html+='<div class="card"><b>'+name+'</b>　'+group.join('、')+'<br>推荐 '+names(0)+'　 ·　减伤 '+names(1)+'</div>'
 })
 }
 if(j===5)html+='<h3>元素联动</h3><p>霜晶减速 → 雷鸣超导 +25%　·　极夜冻结 → 星陨碎冰 ×2.5 并解冻<br>腐藤中毒 → 烬火毒爆 +50%　·　燃烧 → 旋风助燃延长 0.5 秒</p>'
 if(j===6)html+=report(b?summary(b):p.lastReport,true)
 if(j===7)html+=slotsPage()
 modal.innerHTML=html;paintIcons()
 if(!modal.open)modal.showModal()
 if(j===5){inspectMob(roster(p.level)[0]);animateBook()}
}
function demo(meteor=false){
 if(b||timer)return
 modal.close()
 const settings=fresh()
 settings.evolved[1]=settings.evolved[3]=true
 settings.talent[1][0]=3
 b=battle(settings,0,[[0,59,206],[1,483,463],[2,626,213],[3,1050,352],[1,59,434],[3,483,263]].map(([i,x,y])=>({i,x,y})))
 if(meteor){
 settings.owned[4]=settings.evolved[4]=true
 settings.talent[4]=[3,2];settings.meteorFire=5;settings.meteorRadius=7
 b=battle(settings,0,[{i:4,x:887,y:295}])
 b.guns[0].ready=4
 b.showMeteor=true
 }
 b.demo=true;b.total=640
 preview=null;focus=-1;last=performance.now();acc=0
 refresh()
}
function endDemo(){
 if(!b?.demo)return
 b=null;modal.close();refresh();note('演示结束，已返回原阵容。')
}
function start(){
 timer=null;preview=null
 if(!layout().length){refresh();return note('请先部署防御塔。')}
 if(!legalLayout(p,p.level,layout())){refresh();return note("请检查布阵位置和各塔建造上限。")}
 b=battle(p,p.level,layout());acc=0;last=performance.now();refresh()
}
function finish(manual){
 p.lastReport=summary(b)
 let n=b.n,{g,k,levels}=settle(p,b)
 note(label(n)+'　'+(b.win?'胜利':manual?'提前结束':'失守')+' · 击杀 '+b.kills+' · 金币 +'+g+' · 核心 +'+k+' · '+Math.floor(g*60/Math.max(1,b.time))+' 金币/分'+(levels?' · 自动强化 +'+levels:''))
 if(!manual&&p.mode){
 if(b.win&&p.mode>=2)p.level=Math.min(lastLevel,n+1)
 else if(!b.win&&p.mode===3)p.level=Math.max(0,n-1)
 if(p.level!==n&&!p.maps[p.level])p.maps[p.level]=layoutCopy(n)
 timer=setTimeout(start,2200)
 }
 b=null;focus=-1;refresh()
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
 while(acc>=.05&&!b.done){step(b,.05,!document.hidden);acc-=.05}
 if(b.done)return b.demo?endDemo():finish(false)
 if(!document.hidden){
 draw();hud()
 if(!b.lastReportAt||now-b.lastReportAt>250){
 b.lastReportAt=now
 $('meters').innerHTML=report(summary(b))
 if(modal.open&&page===6)showPage(6)
 }
 $('live').innerHTML='<progress value="'+b.sent+'" max="'+b.total+'"></progress>场上 '+b.units.length+'　精英击杀 '+b.elite+'<br> '+(b.sent===b.total?'清理剩余敌人':'剩余出怪 '+Math.ceil((b.demo?32:duration)-b.time)+' 秒')
 }
}
refresh();setInterval(tick,33)
window.addEventListener('pagehide',save)
