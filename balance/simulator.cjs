const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {parseArgs}=require('node:util')
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')
const options={}
for(const k of ['stage','tower','monster','chapter','level','seed','runs','compare','max-tries','output','formation'])options[k]={type:'string'}
for(const k of ['all','json','progress','help','advanced'])options[k]={type:'boolean'}
function simulate(o){
 function integer(value,min,max){
  const n=Number(value)
  if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('参数越界 '+value)
  return n
 }
 const index=(list,id)=>list.find(x=>[x.id,x.name,String(x.legacyId)].includes(id))?.legacyId
 const tower=index(towerDefs,o.tower),monster=index(monsterDefs,o.monster)
 if(o.tower!=null&&tower==null||o.monster!=null&&monster==null)throw Error('未知塔或怪物 ID')
 const campaign=!!o.progress
 if(campaign&&(o.tower!=null||o.monster!=null||o.level!=null||o.advanced||o.formation))throw Error('推图模式使用真实存档成长，不支持沙盒参数')
 if([o.stage,o.chapter,o.all].filter(Boolean).length>1)throw Error('请选择一种关卡范围')
 let start=0,end=49
 if(o.chapter){start=(integer(o.chapter,1,5)-1)*10;end=start+9}
 else if(!o.all&&(!campaign||o.stage)){
  const fallback=monster!=null?monsterDefs[monster].chapter+'-10':'1-3'
  const stage=o.stage||fallback
  start=end=Array.from({length:50},(_,i)=>label(i)).indexOf(stage)
  if(start<0)throw Error('关卡应为 1-1 至 5-10')
 }
 const runs=integer(o.runs??1,1,1000),seed=integer(o.seed??41,0,4294967295)
 const maxTries=integer(o['max-tries']??12,1,1000)
 const layouts={starter:[0,1],mixed:[0,1,2,3],control:[2,3,5,7],siege:[4,6,8,9]}
 if(o.formation&&!Object.hasOwn(layouts,o.formation))throw Error('未知阵容')
 const groups=campaign?['campaign']:tower!=null?[towerDefs[tower].id]:o.formation?[o.formation]:['starter','mixed','control']
 const result=[]
 for(let run=0;run<runs;run++)for(const group of groups){
  const account=fresh()
  stages:for(let n=campaign?0:start;n<=end;n++){
   const p=campaign?account:fresh()
   p.level=n
   if(!campaign){
    const ids=tower!=null?[tower]:layouts[group]
    p.owned.fill(false);p.runes=[]
    for(const i of ids){
     p.owned[i]=true;p.lv[i]=integer(o.level??[4,10,25,45,70][chapter(n)],0,100000)
     if(p.runes.length<3)p.runes.push(i*3)
     if(o.advanced){
      p.skills[i]=4;p.talent[i]=[5,5];p.evolved[i]=!!towerDefs[i].evolution&&i!==4
      if(i===1)p.lavaShards=true
      if(i===8)p.meteorFire=3
      if(i===9)p.venom=2
     }
    }
   }
   for(let attempt=1;attempt<=(campaign?maxTries:1);attempt++){
    let state=(seed+run*100003+n*1009+attempt)>>>0
    Math.random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    const layout=planFormation(p,n)
    assert(layout.length&&legalLayout(p,n,layout),'布阵异常 '+label(n))
    const b=battle(p,n,layout)
    if(monster!=null)b.pool=[monster]
    let peak=0
    while(!b.done){
     step(b,.05,false)
     peak=Math.max(peak,b.units.length)
     assert(b.time<1800,'模拟超时 '+label(n))
    }
    const {g,k,stars}=settle(p,b)
    const rows=b.rows.flatMap((x,i)=>layout.some(t=>t.i===i)?[{id:towerDefs[i].id,level:p.lv[i],quantity:layout.filter(t=>t.i===i).length,dps:Math.round(x.total/b.time),...x}]:[])
    const row={run,stage:label(n),group,attempt,win:b.win,hp:b.hp,stars,kills:b.kills,total:b.total,leaks:b.leaks,seconds:+b.time.toFixed(2),peak,gold:g,cores:k,dps:rows.reduce((v,r)=>v+r.dps,0),rows,pack:b.pack}
    result.push(row)
    if(!o.json)console.log(row.stage,group,'#'+attempt,b.win?'胜':'败','HP',b.hp,'击杀',b.kills+'/'+b.total,'金币',g,'核心',k,'DPS',row.dps)
    if(!campaign)break
    spendAfterBattle(p,b,attempt)
    if(b.win)break
    if(attempt===maxTries)break stages
   }
  }
 }
 return {seed,runs,progress:campaign,results:result}
}
function main(){
 const {values:o}=parseArgs({options})
 if(o.help)return console.log(read('balance/README.md'))
 require('../data/register.cjs').register()
 const files=['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner','balance/policy']
 const engine=new Function('Math','assert','options',files.map(f=>read(f+'.js')).join('\n')+'\nreturn ('+simulate+')(options)')
 const report=engine(Object.create(Math),assert,o)
 report.version=read('VERSION').trim()
 const {output,compare,json,...scenario}=o
 report.scenario=scenario
 if(compare){
  const before=JSON.parse(fs.readFileSync(compare,'utf8'))
  assert.deepEqual(before.scenario,scenario,'请使用相同场景和种子')
  const key=r=>[r.run,r.stage,r.group,r.attempt].join('/')
  const old=new Map(before.results.map(r=>[key(r),r]))
  report.comparison={version:before.version,delta:report.results.map(r=>{
   const id=key(r),prev=old.get(id)
   old.delete(id)
   return prev?{id,hp:r.hp-prev.hp,kills:r.kills-prev.kills,gold:r.gold-prev.gold,cores:r.cores-prev.cores,dps:r.dps-prev.dps}:{id,added:true}
  }),removed:[...old.keys()]}
  if(!json)console.table(report.comparison.delta)
 }
 const content=JSON.stringify(report,null,2)
 if(output)fs.writeFileSync(output,content+'\n')
 if(json)console.log(content)
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
