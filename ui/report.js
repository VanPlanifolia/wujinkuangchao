function canEvolve(i){
 const q=towerDefs[i].evolution
 return i!==4&&q&&p.owned[i]&&!p.evolved[i]&&p.lv[i]>=q.level&&p.talent[i][1]>=q.talent&&p.cores>=q.cores
}
function evolve(i){
 if(!canEvolve(i))return
 p.cores=coreAmount(p.cores-towerDefs[i].evolution.cores);p.evolved[i]=true;update()
}
function evolutionCard(i){
 const [name,detail]=variants[i],q=towerDefs[i].evolution
 return '<div class="evolve"><b>✦ '+name+'</b>　'+(p.evolved[i]?'已进化':btn('◆ '+q.cores+' 进化','evolve('+i+')',false,!canEvolve(i)))+
 '<br>'+detail+(p.evolved[i]?'':'<br><small>攻击 '+q.level+' 级 · 进阶天赋 '+q.talent+' 级</small>')+'</div>'
}
function summary(b){
 const rows=b.rows.map((r,i)=>({...r,i,name:b.demo?(b.guns.some(g=>g.i===i&&i<8&&g.evo)?variants[i][0]:towers[i][0]):towerName(p,i),qty:b.guns.filter(g=>g.i===i).length})).filter(r=>r.qty).sort((a,b)=>b.total-a.total)
 return {rows,pack:{...b.pack},time:b.time,n:b.n,kills:b.kills,leaks:b.leaks,total:rows.reduce((t,r)=>t+r.total,0)}
}
function report(data,full=false){
 if(!data)return '<p>完成一局后可查看详细战报。</p>'
 const {rows,time,n,kills,leaks,total}=data,fmt=x=>Math.round(x).toLocaleString()
 return '<div class="row"><b>'+label(n)+' · 伤害统计</b><small>'+time.toFixed(1)+' 秒</small></div>'+
 '<div class="metrics"><div>有效伤害<b>'+fmt(total)+'</b></div><div>平均 DPS<b>'+fmt(total/(time||1))+'</b></div></div>'+
 '<small>击杀 '+kills+'　漏怪 '+leaks+'　同类塔合计 · DPS 按战斗秒数计算</small>'+
 (data.pack?'<div class="formationStats">破阵 '+fmt(data.pack.breaks)+' 次 · 额外伤害 '+fmt(data.pack.bonus)+'<br>敌方减伤 '+fmt(data.pack.blocked)+' · 共生治疗 '+fmt(data.pack.healed)+' · 精英庇护 '+fmt(data.pack.auraBlocked||0)+'</div>':'')+
 (data.pack?.openings||data.pack?.repelled?'<small>主力压制 '+data.pack.openings+' 次 · 主力特性减伤 '+fmt(data.pack.repelled)+'</small>':'')+
 rows.map(r=>{
 let share=r.total*100/(total||1),col=towers[r.i][2]
 return '<div class="meter" style="--ink:'+col+'"><div class="row"><span>'+r.name+(r.mixed?'':' ×'+r.qty)+'</span><strong>'+fmt(r.total)+'　'+share.toFixed(1)+'%</strong></div><i style="width:'+share+'%"></i><small>DPS '+fmt(r.total/(time||1))+' · 击杀 '+r.kills+' · 命中 '+r.hits+'</small>'+
 (r.i===1&&r.lavaDamage?'<br><small>子母弹地火 '+fmt(r.lavaDamage)+' · 已计入持续伤害</small>':'')+
 (r.i===9&&r.assist!=null?'<br><small>易损助攻 +'+fmt(r.assist)+'（+'+fmt(r.assist/(time||1))+' DPS）<br>处决 '+r.executes+' 次 · 伤害 '+fmt(r.executeDamage)+'</small>':'')+
 (full?'<br>出手 '+r.shots+' 次　平均命中 '+(r.hits/(r.shots||1)).toFixed(1)+' 个　最高直击 '+fmt(r.peak)+'<br>持续伤害 '+fmt(r.dot)+'　精英及首领伤害 '+fmt(r.elite)+'　联动 '+(r.reactions||0)+'　控制命中 '+r.control+(r.i===9&&r.assist==null?'　处决 '+(r.executes||0):''):'')+'</div>'
 }).join('')+(full?'<p>有效伤害扣除了溢出。持续伤害和精英伤害均计入总量，两者可重叠。控制命中含减速和击退，易损助攻只统计其他塔因易损多扣的生命，已计入攻击塔，不重复累加。处决扣除的剩余生命计入蚀骨 DPS，不计入最高直击。</p>':'')
}
function fireCard(){
 const lv=p.meteorFire,price=firePrices[lv],st=stats(p,8)
 return '<hr><b>熔岩余烬 '+lv+'/'+firePrices.length+'</b><br>陨坑持续 '+skySpec.fireSeconds+' 秒，每秒造成基础陨击伤害的 '+Math.round(scorchRate(lv||1)*100)+'%（'+Math.round(st.damage*scorchRate(lv||1))+'）。进入火区也会受伤，重叠取最高值。<br>'+
 (price?btn((lv?'提升至 '+Math.round(scorchRate(lv+1)*100)+'%':'解锁灼烧')+' · '+price.toLocaleString()+' 金币','if(upgradeFire(p))update()',false,p.gold<price):'已满级')
}
function meteorResearch(){
 const lv=p.meteorRadius,price=radiusPrices[lv],radius=stats(p,8).blast
 const next=stats({...p,meteorRadius:lv+1},8).blast
 return '<hr><b id="meteorStudy">天崩许可 '+meteorLimit(p)+'/2</b><p>独立部署，不消耗星陨额度。每三击伤害翻倍。</p>'+
 (p.meteorTwin?'已解锁第二座天崩':'通关 '+label(twin.stage)+' '+(p.wins.includes(twin.stage)?'✓':'未完成')+' · 攻击 '+p.lv[8]+'/'+twin.level+' 级<br>'+
 btn('第二座 · '+twin.gold.toLocaleString()+' 金币 + ◆ '+twin.cores,'if(buyTwin(p))update()',false,!canBuyTwin(p)))+
 '<hr><b>陨爆扩散 '+lv+'/'+radiusPrices.length+'</b><p>本关普通陨击半径 '+Math.round(radius)+'，同步扩大余烬。射程保持不变。</p>'+
 (price?btn('半径升至 '+Math.round(next)+' · '+price.toLocaleString()+' 金币','if(upgradeRadius(p))update()',false,p.gold<price):'已满级')
}
function venomCard(){
 const locked=!p.wins.includes(boneSpec.stage)
 const {perStack,hitsNeeded}=venomStats(p)
 function track(path,title,description,next){
  const level=p[venomPaths[path]]||0,fee=venomFee(p,path)
  const unlock=boneSpec.fees[path]
  const action=p.venom<=path
   ?btn('◆ '+unlock+' 解锁','if(learnVenom(p))update()',false,locked||p.venom!==path||p.cores<unlock)
   :fee?btn('◆ '+fee+' 强化至 '+next,'if(upgradeVenom(p,'+path+'))update()',false,locked||p.cores<fee):'已满级'
  return '<b>'+title+'</b> '+level+'/'+boneSpec.prices.length+'<br>'+description+'<br>'+action
 }
 return '<div class="evolve">'+track(0,'腐蚀易损','中毒期间每层全来源增伤 '+perStack+'%。解锁斩杀后可叠层。',(perStack+boneSpec.fragileStep)+'%')+
 '<hr>'+track(1,'腐败斩杀','中毒期间累计命中 '+hitsNeeded+' 次处决，包含首领。毒伤不叠层，断毒清空。',(hitsNeeded-1)+' 次')+
 '<br><small>绿条显示斩杀进度，精英和首领头顶数字显示实际增伤。</small></div>'
}
