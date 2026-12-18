const resultDialog=document.getElementById('settlement')
resultDialog.oncancel=e=>e.preventDefault()
resultDialog.addEventListener('click',event=>{
 const button=event.target.closest('button[data-action]')
 if(button)confirmResult(button.dataset.action)
})
function battleAdvice(game,data){
 const n=game.n,tips=[]
 const most=counts=>Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]
 const deployed=i=>data.rows.some(r=>r.i===i)
 const bestTower=ids=>ids.find(deployed)??ids.find(i=>p.owned[i])
 if(n===0&&!p.owned[1]){
  tips.push('风羽擅长单体速射。可用 '+unlocks[1].gold+' 金币解锁烬火，在拐角补两座范围塔。也可以强化风羽，装备攻速和射程符文。')
  return tips
 }
 if(game.leakTypes[-1]){
  const killer=bestTower([6,8,9,4,0])
  tips.push(bosses[chapter(n)]+'突破防线。把'+towerName(p,killer)+'放在'+
   (n>=30?'靠近据点的汇合区':'能同时覆盖两段道路的弯道内侧')+'，延长对首领的输出时间。')
 }else{
  const type=most(game.leakTypes)
  const t=type===undefined?game.pool.at(-1):+type
  const ids=counters.flatMap(([strong],i)=>strong===family[t]?[i]:[])
  const counter=bestTower(ids)
  const action=counter===undefined?'可研究'+ids.map(i=>towers[i][0]).join('或')+'来克制它。':
   (deployed(counter)?'优先强化':'可补一座')+towerName(p,counter)+'，对'+families[family[t]]+'造成 '+combatConfig.strong+' 倍伤害。'
  tips.push((type===undefined?'本关有': '漏过 '+game.leakTypes[t]+' 只')+mobs[t]+'。'+abilities[t]+'。'+action)
 }
 if(n>=30&&game.leaks){
  const map=arena(n),[x,y]=map.ports[most(game.leakGates)]
  const side=x<100?'左侧':x>worldW(n)-100?'右侧':y<100?'上方':'下方'
  const pos=side.endsWith('侧')?Math.round(100*y/worldH(n))+'% 高度':Math.round(100*x/worldW(n))+'% 宽度'
  tips.push(map.name+'损失最多的来路是'+side+'入口（'+pos+'）。优先覆盖这条来路与其他路线的交汇处。')
 }else{
  const idle=data.rows.find(r=>!r.shots)
  if(idle&&game.time>10)tips.push(idle.name+'本局未出手。点塔查看射程，移到'+(n>=30?'入口附近的平台边缘':'道路内弯')+'。')
  else if(deployed(2)&&deployed(3))tips.push('让霜晶先减速，再让雷鸣覆盖同一区域，超导可让雷击增伤 25%。')
  else tips.push(n>=30?'红圈标记主攻入口。留一组塔守住据点附近的汇合区，应对主攻方向轮换。':'把霜晶放在弯道内侧，让减速范围同时覆盖来路和去路。')
 }
 if(!game.win||game.hp<100){
  const rule=priorityRules[priorityAt(n)]
  if(rule)tips.push(rule[0]+' · '+rule[1])
 }
 if(!game.win&&n<3&&deployed(1)&&p.talent[1][1]<5)tips.push('烬火的火圈可以扩大爆炸范围。攻击升到 3 级后，先把余烬升至 3 级，再升级火圈。')
 const nextTower=[1,2,3].find(i=>!p.owned[i])
 if(nextTower&&n<10)tips.push('下一座可研究 '+towers[nextTower][0]+'（'+unlockLabel(nextTower)+'），解锁后记得回到战场布阵。')
 if(game.pack.blocked+game.pack.healed>data.total*.05){
  tips.push('怪群减伤 '+Math.round(game.pack.blocked)+'，共生治疗 '+Math.round(game.pack.healed)+'。让霜晶先减速，再用雷鸣触发超导破阵，其他塔趁机集火。')
 }
 return tips
}
function finalClear(){
 return !!p.pendingResult?.win&&!p.pendingResult.manual&&p.lastReport?.n===lastLevel
}
function showSettlement(){
 const r=p.pendingResult,d=p.lastReport,n=d.n
 const fmt=x=>Math.round(x).toLocaleString()
 const attempt=attemptBook.get(p,n)
 const attemptLabel=(value,legacy)=>value?'第 '+value+' 次':legacy?'旧档未记录':'尚未达成'
 const heading=r.win?(n===lastLevel?'全章通关':'守卫成功'):r.manual?'提前结算':'防线失守'
 const stars=r.stars??clearStars({...r,total:count(n),kills:d.kills,leaks:d.leaks})
 const next=r.win&&n<lastLevel
 const rank=d.rows.map((row,j)=>{
  const share=row.total*100/(d.total||1)
  return '<div class="rankLine" style="--ink:'+towers[row.i][2]+'"><span>'+
   (!j&&row.total>0?'★ MVP':j+1)+'</span><div><b>'+row.name+' ×'+row.qty+'</b>'+
   '<div><i style="width:'+share+'%"></i></div></div><div>'+fmt(row.total)+' · '+share.toFixed(1)+'%'+
   '<br><small>DPS '+fmt(row.total/(d.time||1))+'　击杀 '+row.kills+'</small></div></div>'
 }).join('')
 const item=(title,value)=>'<div>'+title+'<b>'+value+'</b></div>'
 resultDialog.innerHTML='<div class="row"><h2 id="resultTitle" style="color:'+(r.win?'#ffdc86':'#ffad91')+'">'+heading+
  '</h2><b>'+label(n)+' · '+(n>=30?arena(n).name:regions[chapter(n)])+'</b></div>'+
  (finalClear()?'<div style="color:#ffdc86">♫ '+chipScores.find(s=>s.scene==='ending').name+'　·　已收录至主题曲专辑</div>':'')+
  (r.win?'<div class="resultStars">'+starRow(stars)+' 本次 '+stars+' 星　·　最佳 '+bestStars(p,n)+' 星'+
    (stars>r.previousStars?'　新纪录':'')+'</div>':'')+
  (attempt?'<p class="attemptSummary">本关尝试 '+attempt.total+' 次　·　首次通关 '+attemptLabel(attempt.clear,attempt.legacy)+'　·　首次三星 '+attemptLabel(attempt.threeStar,attempt.legacy)+'</p>':'')+
  '<small>'+d.time.toFixed(1)+' 秒　城防 '+r.hp+'/100　击杀 '+fmt(d.kills)+'　精英 '+r.elite+'　首领 '+r.boss+'　漏怪 '+d.leaks+'</small>'+
  '<div class="metrics">'+item('获得金币','+'+fmt(r.g))+item('获得核心','+'+r.k)+
  item('金币 / 分钟',fmt(r.g*60/Math.max(1,d.time)))+item('本关核心',claimedCores(p,n)+' / '+stageCores(n))+'</div>'+
  (r.stageAward!==undefined?'<p>本关新领核心 +'+r.stageAward+'　·　已领 '+claimedCores(p,n)+' / '+stageCores(n)+
   (claimedCores(p,n)===stageCores(n)?'（已领满）':p.wins.includes(n)?'（无伤补领 '+coreAmount(Math.max(0,stageCores(n)-claimedCores(p,n)))+'）':r.win?'（非无伤首通，无伤可补满）':'（未通关不产核心）')+'</p>':'')+
  (n===0&&!p.owned[1]&&p.gold>=unlocks[1].gold?btn('前往研究所 · 烬火','studyFromResult(1)'):'')+
  (d.pack&&d.pack.breaks+d.pack.blocked+d.pack.healed>0?'<p>破阵 '+fmt(d.pack.breaks)+' 次 · 增伤 '+fmt(d.pack.bonus)+' · 敌方减伤 '+fmt(d.pack.blocked)+' · 共生治疗 '+fmt(d.pack.healed)+'</p>':'')+
  (r.levels?'<p>自动强化 '+towerName(p,r.auto)+' +'+r.levels+' 级，剩余 '+fmt(p.gold)+' 金币。</p>':'')+
  '<div class="row"><h3>输出排行</h3><small>同类塔合计 · 有效伤害 '+fmt(d.total)+'</small></div>'+
  '<div class="ranking">'+rank+'</div><div class="evolve"><b>本关建议</b>'+
  r.advice.map(t=>'<p>'+t+'</p>').join('')+'</div>'+
  '<div class="resultActions"><button data-action="stay">返回布阵</button>'+
  (!r.manual&&!r.win&&p.mode===3&&n>0?'<button data-action="back">回刷 '+label(n-1)+'</button>':'')+
  (next?'<button data-action="retry">再刷本关</button>':'')+
  '<button class="start" data-action="'+(next?'next':'retry')+'">'+
  (next?'确认进入 '+label(n+1):r.win?'确认再战':'确认重试')+'</button></div>'
 resultDialog.showModal()
 resultDialog.scrollTop=0
}
function confirmResult(action){
 const r=p.pendingResult
 if(!r)return
 const n=p.lastReport.n
 if(action==='next'&&r.win)p.level=Math.min(n+1,lastLevel)
 if(action==='back')p.level=Math.max(0,n-1)
 if(p.level!==n&&!p.maps[p.level])p.maps[p.level]=layoutCopy(n)
 delete p.pendingResult
 resultDialog.close()
 note(label(n)+' 已结算 · 金币 +'+r.g+' · 核心 +'+r.k)
 resetMapInput();refresh()
 if(action!=='stay'&&p.mode!==0)start()
}

function studyFromResult(i){
 confirmResult('stay')
 selectStudy(i)
}
