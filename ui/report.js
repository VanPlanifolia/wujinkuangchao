function canEvolve(i){
 return p.owned[i]&&!p.evolved[i]&&p.lv[i]>=12&&p.talent[i][1]>=2&&p.cores>=4
}
function evolve(i){
 if(!canEvolve(i))return
 p.cores-=4;p.evolved[i]=true;update()
}
function evolutionCard(i){
 const [name,detail]=variants[i]
 const fire=i===4&&p.evolved[i]?meteorResearch()+fireCard():''
 return '<div class="evolve"><b>✦ '+name+'</b>　'+(p.evolved[i]?'已进化':btn('◆ 4 进化','evolve('+i+')',false,!canEvolve(i)))+
 '<br>'+detail+(p.evolved[i]?'':'<br><small>攻击 12 级 · 进阶天赋 2 级</small>')+fire+(i===4?btn('预览天崩 · 满级余烬','demo(true)'):'')+'</div>'
}
function summary(b){
 const rows=b.rows.map((r,i)=>({...r,i,name:b.demo?(b.guns.some(g=>g.i===i&&g.evo)?variants[i][0]:towers[i][0]):towerName(p,i),qty:b.guns.filter(g=>g.i===i).length})).filter(r=>r.qty).sort((a,b)=>b.total-a.total)
 const star=rows.find(r=>r.i===4)
 if(star){
 const sky=b.guns.filter(g=>g.meteor).length
 star.name=sky===star.qty?'天崩':sky?'天崩 '+sky+' + 星陨 '+(star.qty-sky):'星陨'
 star.mixed=sky>0&&sky<star.qty
 }
 return {rows,time:b.time,n:b.n,kills:b.kills,leaks:b.leaks,total:rows.reduce((t,r)=>t+r.total,0)}
}
function report(data,full=false){
 if(!data)return '<p>完成一局后可查看详细战报。</p>'
 const {rows,time,n,kills,leaks,total}=data,fmt=x=>Math.round(x).toLocaleString()
 return '<div class="row"><b>'+label(n)+' · 伤害统计</b><small>'+time.toFixed(1)+' 秒</small></div>'+
 '<div class="metrics"><div>有效伤害<b>'+fmt(total)+'</b></div><div>平均 DPS<b>'+fmt(total/(time||1))+'</b></div></div>'+
 '<small>击杀 '+kills+'　漏怪 '+leaks+'　按同类塔合计</small>'+
 rows.map(r=>{
 let share=r.total*100/(total||1),col=towers[r.i][2]
 return '<div class="meter" style="--ink:'+col+'"><div class="row"><span>'+r.name+(r.mixed?'':' ×'+r.qty)+'</span><strong>'+fmt(r.total)+'　'+share.toFixed(1)+'%</strong></div><i style="width:'+share+'%"></i><small>DPS '+fmt(r.total/(time||1))+' · 击杀 '+r.kills+' · 命中 '+r.hits+'</small>'+
 (full?'<br>出手 '+r.shots+' 次　平均命中 '+(r.hits/(r.shots||1)).toFixed(1)+' 个　最高直击 '+fmt(r.peak)+'<br>持续伤害 '+fmt(r.dot)+'　精英及首领伤害 '+fmt(r.elite)+'　联动 '+(r.reactions||0)+'　控制命中 '+r.control:'')+'</div>'
 }).join('')+(full?'<p>有效伤害扣除了溢出。持续伤害和精英伤害均计入总量，两者可重叠。控制命中含减速和击退，易伤带来的额外输出归实际攻击塔。</p>':'')
}
function fireCard(){
 const lv=p.meteorFire,price=firePrices[lv],st=stats(p,4)
 return '<hr><b>熔岩余烬 '+lv+'/5</b><br>陨坑持续 4 秒，每秒造成基础陨击伤害的 '+Math.round(scorchRate(lv||1)*100)+'%（'+Math.round(st.damage*scorchRate(lv||1))+'）。进入火区也会受伤，重叠取最高值。<br>'+
 (price?btn((lv?'提升至 '+Math.round(scorchRate(lv+1)*100)+'%':'解锁灼烧')+' · '+price.toLocaleString()+' 金币','if(upgradeFire(p))update()',false,p.gold<price):'已满级')
}
function meteorResearch(){
 const lv=p.meteorRadius,price=radiusPrices[lv],radius=stats(p,4).blast
 const next=stats({...p,meteorRadius:lv+1},4).blast
 return '<hr><b id="meteorStudy">天崩许可 '+meteorLimit(p)+'/2</b><p>按布阵顺序，前 '+meteorLimit(p)+' 座星陨自动进化。其余保留普通形态。普通扩建只增加星陨总塔位。</p>'+
 (p.meteorTwin?'已解锁第二座天崩':'通关 '+label(twin.stage)+' '+(p.wins.includes(twin.stage)?'✓':'未完成')+' · 攻击 '+p.lv[4]+'/'+twin.level+' 级<br>'+
 btn('第二座 · '+twin.gold.toLocaleString()+' 金币 + ◆ '+twin.cores,'if(buyTwin(p))update()',false,!canBuyTwin(p)))+
 '<hr><b>陨爆扩散 '+lv+'/'+radiusPrices.length+'</b><p>本关普通陨击半径 '+Math.round(radius)+'，同步扩大余烬。射程保持不变。</p>'+
 (price?btn('半径升至 '+Math.round(next)+' · '+price.toLocaleString()+' 金币','if(upgradeRadius(p))update()',false,p.gold<price):'已满级')
}
