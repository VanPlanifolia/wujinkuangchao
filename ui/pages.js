let study=0,swapSlot=-1,bookMob=-1,bookFilter=-1,localOnly=false
const battlefield=document.querySelector('main')
function highlightPage(){
 toggleDrawer()
 Array.from($('tabs').children).forEach((el,i)=>{
  const active=i===(modal.hidden?0:page+1)
  el.classList.toggle('on',active)
  if(active&&el.parentElement.scrollWidth>el.parentElement.clientWidth)el.parentElement.scrollLeft=el.offsetLeft-el.parentElement.clientWidth/2
  if(active)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
}
function closePage(){
 if(modal.hidden)return
 $('achievementDetail').close()
 const collection=page===8
 modal.hidden=true;battlefield.hidden=false
 swapSlot=-1;highlightPage();window.scrollTo(0,0)
 syncMusic()
 if(collection)leaveCollection()
 draw()
}
function renderPage(j,title,html,same){
 const oldY=same?window.scrollY:0
 const rail=modal.querySelector('.towerRail')
 const x=rail?.scrollLeft||0,y=rail?.scrollTop||0
 const focusAction=same&&modal.contains(document.activeElement)?document.activeElement.getAttribute('onclick'):null
 if(!same)swapSlot=-1
 battlefield.hidden=true;modal.hidden=false
 modal.dataset.page=j
 modal.innerHTML='<div class="pageHeading"><h2>'+title+'</h2>'+btn('← 返回战场','closePage()')+'</div><div class="pageContent">'+html+'</div>'
 highlightPage();paintIcons()
 if(j===5){inspectMob(bookMob);animateBook()}
 if(j===1){
  const list=modal.querySelector('.towerRail')
  list.scrollLeft=x;list.scrollTop=y
  const active=list.querySelector('.on')
  if(active.offsetLeft<list.scrollLeft||active.offsetLeft+active.offsetWidth>list.scrollLeft+list.clientWidth)list.scrollLeft=active.offsetLeft
  if(active.offsetTop<list.scrollTop||active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop
 }
 if(focusAction)Array.from(modal.querySelectorAll('button')).find(el=>el.getAttribute('onclick')===focusAction)?.focus({preventScroll:true})
 if(window.scrollY!==oldY)window.scrollTo(0,oldY)
}
function selectStudy(i){
 study=i;showPage(1);window.scrollTo(0,0)
}
function studyRail(){
 return '<div class="studyLayout"><div class="towerRail">'+towerOrder.map(i=>
  (i===0||i===firstHero?'<h3>'+(i?'✦ 英雄塔':'普通塔')+'</h3>':'')+
  '<button class="'+(i===study?'on':'')+'" onclick="selectStudy('+i+')" aria-pressed="'+(i===study)+'">'+towerIcon(i)+
  '<span>'+towers[i][0]+'</span><small>'+(p.owned[i]?'Lv.'+p.lv[i]:'未解锁')+'</small></button>').join('')+'</div>'
}
function studyHero(i){
 const t=towers[i],s=stats(p,i)
 const blast=towerDefs[i].special.linear!==undefined?volleyRadius(i,p.skills[i],p.talent[i][1],p.level):0
 const spec=towerDefs[i].special
 return '<div class="towerBanner" style="--accent:'+t[2]+'">'+towerIcon(i)+
  '<div><small>'+(heroes[i]?'英雄':'普通')+' · '+t[6]+'</small><h2>'+towerName(p,i)+'　Lv.'+p.lv[i]+'</h2></div>'+
  [['伤害',s.damage.toFixed(1)],['攻击间隔',s.cool.toFixed(2)+' 秒'],['射程',Math.round(s.range)],['建造额度',capacity(p,i)+' 座']].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
  (spec.linear!==undefined?'<p>'+(spec.falloffLabel||'范围')+'伤害随距离递减：中心 100%，半径一半 '+percent(radialDamage((blast/2)**2,blast,spec))+'，边缘 '+percent(radialDamage(blast**2,blast,spec))+' · 当前半径 '+Math.round(blast)+'</p>':'')
}
function studySkills(i,s,k){
 const owned=p.owned[i],effects=['基础伤害 ×'+combatConfig.skillDamage+'',attackKind[i]===2?'寒潮半径 +'+percent(towerDefs[i].special.skillRange-1):'扩大攻击范围与目标数','射程 +'+percent(combatConfig.skillRange-1),'每 '+combatConfig.ultimateEvery+' 击触发范围重击']
 return '<h3>核心技能　'+s+' / 4</h3>'+effects.map((v,j)=>'<div class="skillStep '+(s>j?'learned':'')+'"><b>'+
  (s>j?'✓ ':j+1+'　')+towers[i][7+j]+'</b><small>'+v+'</small></div>').join('')+
  (!owned?'':s===4?'<b>已觉醒</b>':btn('◆ '+k+' '+(owned?towers[i][7+s]:'解锁防御塔'),'research('+i+','+k+')',false,p.cores<k||!!heroes[i]&&!owned&&!heroReady(p,i)))
}
function setSwap(j){swapSlot=swapSlot===j?-1:j;showPage(2)}
function runePage(){
 const full=p.runes.length===3
 return '<div class="loadout">'+Array.from({length:3},(_,j)=>{
  const id=p.runes[j]
  return '<div class="card">'+(id===undefined?'空槽 '+(j+1):towerIcon(Math.floor(id/3))+'<b>'+runes[id]+'</b><div>'+
   (full?btn(swapSlot===j?'取消替换':'替换','setSwap('+j+')',swapSlot===j):'')+btn('卸下','rune('+id+')')+'</div>')+'</div>'
 }).join('')+'</div><p>'+(full?(swapSlot<0?'已装备三枚符文。先选择上方要替换的符文，或点击已装备项卸下。':'选择新符文替换「'+runes[p.runes[swapSlot]]+'」。'):'选择下方符文装入空槽。')+'</p><div class="runeGrid">'+
 towers.map((t,i)=>'<div class="card"><div>'+towerIcon(i)+'<b>'+t[0]+'</b>'+(p.owned[i]?'':'　未解锁')+'</div>'+
 [0,1,2].map(j=>{
  const id=i*3+j,on=p.runes.includes(id)
  return btn((on?'✓ ':'')+runes[id].slice(t[0].length),'rune('+id+')',on,!p.owned[i]||full&&!on&&swapSlot<0)
 }).join('')+'</div>').join('')+'</div>'
}
function bestiary(){
 const current=roster(p.level),pool=pools[chapter(p.level)]
 const list=localOnly?current:pool
 const filtered=list.filter(t=>bookFilter===-1||breed[t]===bookFilter)
 if(!filtered.length){bookFilter=-1;return bestiary()}
 if(!filtered.includes(bookMob))bookMob=filtered.find(t=>current.includes(t))??filtered[0]
 return '<div class="bookFilters">'+btn('本关 '+current.length,'localOnly=true;bookFilter=-1;showPage(5)',localOnly)+
 btn('本章 '+pool.length,'localOnly=false;bookFilter=-1;showPage(5)',!localOnly)+'　'+
 ['全部族群',...breeds].map((v,i)=>btn(v,'bookFilter='+(i-1)+';showPage(5)',bookFilter===i-1,i>0&&!list.some(t=>breed[t]===i-1))).join('')+
 '</div><div class="bookLayout"><div class="mobGrid">'+filtered.map(t=>'<button onclick="inspectMob('+t+',true)"><canvas data-mob="'+t+'" width="56" height="56"></canvas>'+mobs[t]+'<small>'+breeds[breed[t]]+(current.includes(t)?family[t]===priorityAt(p.level)?' · 主力':' · 本关':'')+'</small></button>').join('')+
 '</div><div id="trait" class="card" aria-live="polite"></div></div>'
}
function inspectMob(t,scroll=false){
 bookMob=t
 const f=family[t]
 const names=k=>towers.map((v,i)=>counters[i][k]===f?v[0]+(p.owned[i]?'':'（未解锁）'):'').filter(Boolean).join('、')||'无'
 modal.querySelectorAll('[data-mob]').forEach(el=>el.parentElement.classList.toggle('on',+el.dataset.mob===t))
 $('trait').innerHTML='<canvas id="portrait" width="56" height="56"></canvas><h2>'+mobs[t]+'</h2><small>'+breeds[breed[t]]+' · '+families[f]+'</small><p>'+abilities[t]+'</p><p>本关生命 '+Math.round(baseHealth(p.level)*monsterDefs[t].health)+' · 移速 '+(difficulty.speed[chapter(p.level)]*difficulty.pace*monsterDefs[t].speed).toFixed(1)+'</p><p>'+packTraits[f]+'</p><hr><b>推荐 ×'+combatConfig.strong+'</b><p>'+names(0)+'</p><b>受制 ×'+combatConfig.weak+'</b><p>'+names(1)+'</p>'
 animateBook()
 if(scroll&&window.innerWidth<=760)$('trait').scrollIntoView({block:'start'})
}
function formationGuide(){
 const types=new Set(roster(p.level).map(t=>family[t]))
 const list=[]
 if(types.has(2))list.push((types.has(0)?'虫群受到强化掩护，直击减伤 30%。':'重甲会掩护附近同伴。')+'用中毒压制掩护，或用星陨、光棱直接穿透。')
 if(types.has(3))list.push((types.has(5)?'寒裔借助迷雾抵消 35% 同系连击伤害。':'灵体保护周围同伴，降低同系连击伤害。')+'交错布置不同塔系，或用雷鸣压制灵体。')
 if(types.has(4))list.push((types.has(1)?'疾行怪在共生范围内额外加速。':'再生怪会给同伴回血。')+'毒沼与灼烧能阻断治疗，冰缓可压制追风。')
 return list.length?'<div class="packHelp card"><b>本关怪群配合</b>'+list.map(x=>'<p>'+x+'</p>').join('')+'</div>':''
}
function familyGuide(){
 return formationGuide()+'<details class="packHelp"><summary>怪群支援与精英庇护 · 本关半径 '+Math.round(86*reachAt(p.level))+'</summary><p>普通怪和精英每 0.25 秒支援周围同伴，不支援自己。首领不参与。同类效果不叠加，支援最多抵消 45% 直击。脚下蓝、紫、绿、橙色标记分别表示掩护、迷雾、共生、破阵。</p><p>第 '+eliteAura.fromChapter+' 章起，活跃精英会庇护周围普通小怪：移速 +'+percent(eliteAura.speed-1)+'、受到伤害 ×'+eliteAura.guard+'、负面持续与相关抗性 ×'+eliteAura.resist+'。不叠加，不作用于精英、首领或处决；脚下金色短线表示受到庇护。冻结、压制或破阵会使精英暂时失去光环。</p>'+
 packTraits.map(text=>'<p>'+text+'</p>').join('')+
 '<p>克制直击能让支援者停供 1.5 秒，命中受支援者还会触发破阵。星陨系、光棱和对中毒目标的直击可穿透掩护。标记可穿透迷雾。持续伤害不受支援减伤影响。</p><p>对受支援或正在提供支援的怪物触发元素联动，可使它和周围敌人破阵 1 秒，失去支援并额外承受 25% 直击。破阵期间不会再次向外传播。</p></details><details><summary>本关出怪与属性克制</summary>'+families.map((name,f)=>{
  const group=roster(p.level).filter(t=>family[t]===f)
  const names=k=>towers.filter((_,i)=>counters[i][k]===f).map(t=>t[0]).join('、')||'无'
  return group.length?'<p><b>'+name+'</b>　'+group.map(t=>mobs[t]).join('、')+'<br>推荐 '+names(0)+'　受制 '+names(1)+'</p>':''
 }).join('')+'</details>'
}

function threatCard(n){
 const f=priorityAt(n)
 if(f<0)return ''
 const [name,rule]=priorityRules[f],pool=spawnPool(n)
 const share=Math.round(100*pool.filter(t=>family[t]===f).length/pool.length)
 const list=counters.flatMap(([strong],i)=>strong===f?[i]:[])
 const options=list.map(i=>btn(towerName(p,i)+(p.owned[i]?'':' · 未解锁'),'selectStudy('+i+')')).join('')
 const countered=layout().some(o=>list.includes(o.i))
 return '<div class="card threat"><b>'+name+' · '+families[f]+'约占 '+share+'%</b><p>'+rule+'</p>'+
  '<small>克制塔直击可压制主力特性 1.5 秒，冻结、破阵期间也会失效。'+
  (countered?'当前阵容已有克制塔。':'当前阵容未部署克制塔。')+'</small><div>'+options+'</div></div>'
}

function starRow(stars){
 return '<span class="stageStars" aria-label="'+stars+' 星">'+'★'.repeat(stars)+'<span>'+'★'.repeat(3-stars)+'</span></span>'
}
function stagePage(){
 const ratings=Array.from({length:lastLevel+1},(_,n)=>bestStars(p,n))
 const sum=values=>values.reduce((a,b)=>a+b,0)
 return '<div class="card"><b>★ '+sum(ratings)+' / '+ratings.length*3+'</b>　通关一星　·　城防超过 50% 二星　·　全歼三星'+
  '<br><small>保留最高星级。关卡核心只从首次通关与无伤补领获取，重复挑战不再产核心。</small></div>'+
  regions.map((region,a)=>{
   const chapterStars=ratings.slice(a*10,a*10+10)
   const climate=climateForChapter(a)
   return '<h3 class="row">'+region+' · 首领 '+bosses[a]+'<b>★ '+sum(chapterStars)+' / 30</b></h3>'+
    (climate.id?'<p class="climateRule">❄ '+climate.name+' · 该章怪物减速效果 -'+Math.round((1-climate.slowEffect)*100)+'%'+(climate.freezeImmune?' · 免疫冻结':'')+'</p>':'')+
    '<div class="stageGrid">'+
    chapterStars.map((stars,k)=>{
     const n=a*10+k,rule=priorityRules[priorityAt(n)],attempt=attemptBook.get(p,n)
     const attemptText=attempt?'<small class="stageAttempts">尝试 '+attempt.total+' · 首通 '+(attempt.clear??(attempt.legacy?'旧档':'—'))+' · 三星 '+(attempt.threeStar??(attempt.legacy?'旧档':'—'))+'</small>':''
     return btn('<b>'+label(n)+(n>=30?' '+arena(n).name:'')+'</b>'+starRow(stars)+
      '<small>'+(rule?rule[0]:'初次布阵')+'</small><small>◆ '+claimedCores(p,n)+' / '+stageCores(n)+'</small>'+attemptText,
      'selectMap('+n+')',p.level===n,n>p.open)
    }).join('')+'</div>'
  }).join('')
}

function percent(x){return +(x*100).toFixed(2)+'%'}
function reactionGuide(){
 const labels={burn:'燃烧',scorch:'地火',slow:'减速',freeze:'冻结',poison:'中毒',mire:'毒沼',mark:'标记'}
 return [...realmData.reactions].sort((a,b)=>a.priority-b.priority).map(r=>{
  const names=towerDefs.filter(t=>t.attack.element===r.element).map(t=>t.name)
  const effect=r.operation==='extend'?'延长 '+r.seconds+' 秒':'×'+r.multiplier+(r.operation==='consume'?' 并解除状态':'')
  return r.any.map(k=>labels[k]).join('或')+' → '+names.join('、')+' · '+r.name+' '+effect
 }).join('<br>')
}
