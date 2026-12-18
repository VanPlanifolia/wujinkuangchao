const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(path.join(root,f),'utf8')
const load=f=>JSON.parse(read(f+'.json'))
function list(dir){
 return fs.readdirSync(path.join(root,dir)).sort().filter(f=>f.endsWith('.json')).map(f=>{
  const obj=load(dir+'/'+f.slice(0,-5))
  assert(/^[a-z][a-z0-9-]*$/.test(obj.id)&&obj.id+'.json'===f,dir+'/'+f+' id')
  return obj
 })
}
function collect(){
 const formation=load('mechanics/formation')
 return {formation,climates:load('mechanics/climates'),towers:list('towers'),monsters:Object.keys(formation.races).flatMap(r=>list('monsters/'+r).map(m=>{assert.equal(m.race,r,m.id+' race directory');return m})),bosses:list('monsters/bosses'),
  elements:load('mechanics/elements'),statuses:load('mechanics/statuses'),reactions:load('mechanics/reactions'),
  combat:load('balance/combat'),difficulty:load('balance/difficulty'),economy:load('balance/economy'),rewards:load('balance/rewards')}
}
function validate(data){
 const {formation,climates,towers,monsters,bosses,elements,statuses,reactions,difficulty}=data
 const ids=load('data/identity'),positive=v=>Number.isFinite(v)&&v>0,idx=(n,len)=>Number.isInteger(n)&&n>=0&&n<len
 const rules=require('../monsters/behaviors.js')
 assert.deepEqual(elements,'arrow fire ice lightning impact poison light wind'.split(' '))
 for(const key of ['towers','monsters','bosses']){
  const items=data[key]
  items.sort((a,b)=>key==='bosses'?a.chapter-b.chapter:a.legacyId-b.legacyId)
  assert.deepEqual(items.map(o=>o.id),ids[key],key+' 请检查身份表及旧存档索引')
  assert.equal(new Set(ids[key]).size,items.length)
  items.forEach((o,i)=>{
   assert(o.name&&o.name.length>0&&o.name.search(/[<>&"']/)===-1,o.id+' name')
   if(key!=='bosses')assert(o.legacyId===i&&/^#[0-9a-f]{6}$/i.test(o.color),o.id+' legacyId/color')
  })
 }
 const timed=k=>Object.hasOwn(statuses,k)&&k!=='fragile'
 for(const k of ['burn','freeze','mire','slow','mark','poison','scorch'])assert(['refresh','longest','strongest'].includes(statuses[k]),'status '+k)
 assert.equal(statuses.fragile,'stack')
 assert.equal(formation.families.length,6)
 assert.equal(formation.priorityLoss.length,6)
 assert.equal(formation.packTraits.length,6)
 assert.equal(formation.priorityRules.length,6)
 const family=n=>idx(n,formation.families.length)
 assert(Array.isArray(climates))
 const climateIds=new Set(),climateChapters=new Set()
 for(const c of climates){
  assert(c&&/^[a-z][a-z0-9-]*$/.test(c.id)&&!climateIds.has(c.id)&&!climateChapters.has(c.chapter),'climate id/chapter')
  assert(idx(c.chapter-1,5)&&typeof c.name==='string'&&c.name&&!/[<>&"']/.test(c.name),'climate chapter/name')
  assert(Number.isFinite(c.slowEffect)&&c.slowEffect>0&&c.slowEffect<=1&&c.slowEffect!==undefined,'climate slowEffect')
  assert(Number.isFinite(c.slowEffect)&&typeof c.freezeImmune==='boolean','climate freezeImmune')
  climateIds.add(c.id);climateChapters.add(c.chapter)
 }
 const aura=formation.eliteAura
 assert(aura&&idx(aura.fromChapter-1,5)&&[aura.radius,aura.refresh,aura.speed].every(positive)&&aura.guard>0&&aura.guard<=1&&aura.resist>0&&aura.resist<=1,'formation.eliteAura')
 for(const t of towers){
  const a=t.attack
  assert(elements.includes(a.element)&&[t.base.cooldown,t.base.damage,t.base.range,t.growth,t.capacity.initial,a.radius].every(positive),t.id+' base/attack')
  assert(family(t.counter.strong)&&family(t.counter.weak)&&t.counter.strong!==t.counter.weak,t.id+' counter')
  assert(t.skills.length===4&&t.skills.every(s=>s.name&&positive(s.cores))&&t.talents.length===2&&t.talents.every(v=>v.name&&positive(v.step)),t.id+' skills')
  assert(idx(t.media.sprite,17)&&idx(t.media.evolvedSprite,17)&&idx(t.media.sound,10)&&positive(t.media.fxSeconds),t.id+' media')
  assert(t.legacyId===0||Object.values(t.unlock).some(positive),t.id+' unlock')
  if(t.hero)assert(idx(t.hero.base,t.legacyId)&&positive(t.unlock.cores)&&idx(t.hero.stage,50)&&t.capacity.second,t.id+' hero')
  else assert(t.capacity.prices.slice(1).every(positive)&&t.evolution?.description,t.id+' capacity/evolution')
  assert(Number.isFinite(t.crowd)&&Number.isInteger(a.targets)&&(t.legacyId===8||a.targets>0),t.id+' targets')
  if(['ice','fire','poison'].includes(a.element)||t.legacyId===8)assert(positive(a.delay),t.id+' delay')
  const required={fire:['burnSeconds','evolvedSeconds','evolvedMin'],ice:['duration','chill','skillRange'],poison:['duration','dps'],light:['elite'],wind:['push','surge']}
  for(const k of required[a.element]||[])assert(positive(t.special[k]),t.id+' special.'+k)
  if(a.element==='ice')assert(t.special.chill>t.talents[0].step*data.economy.maxTalent,t.id+' 冰缓不可导致负速度')
  if(t.special.falloffLabel!==undefined)assert(typeof t.special.falloffLabel==='string'&&!/[<>&]/.test(t.special.falloffLabel),t.id+' falloffLabel')
  const {linear,curve}=t.special
  if(linear!==undefined||curve!==undefined){
   assert([linear,curve].every(positive)&&linear>=2*curve&&1-linear+curve>=0,t.id+' 径向衰减曲线')
  }
  if(t.hero){
   const q=t.capacity.second
   assert(idx(q.stage,50)&&positive(q.gold)&&positive(q.cores)&&positive(q.level),t.id+' second')
  }else assert([t.evolution.level,t.evolution.talent,t.evolution.cores].every(positive),t.id+' evolution')
  for(const e of t.effects){
   assert(['hit','evolvedHit','ultimateHit'].includes(e.trigger),t.id+' trigger')
   assert(!e.requires||timed(e.requires),t.id+' requires')
   if(e.every!=null)assert(Number.isInteger(e.every)&&positive(e.every),t.id+' every')
   if(e.status)assert(['mark','freeze','mire'].includes(e.status)&&positive(e.seconds),t.id+' status')
   if(e.maxHp!=null)assert(positive(e.maxHp)&&positive(e.bossHp),t.id+' maxHp')
   if(e.multiplier!=null)assert(positive(e.multiplier),t.id+' multiplier')
   assert(e.status||e.maxHp||e.multiplier,t.id+' empty effect')
  }
  if(t.legacyId>9)assert(!t.hero&&positive(a.targets),t.id+' 新塔请使用普通塔模板')
 }
 const lava=towers[1].special.lava,sky=towers[8].special,bone=towers[9].special
 assert([lava.count,lava.dps,lava.radius,lava.seconds,lava.cost].every(positive)&&Number.isInteger(lava.count))
 assert([sky.power,sky.diagonal,sky.heavyDamage,sky.heavyRadius,sky.awakenedRadius,sky.radiusStep,sky.fireSeconds,sky.scorchBase,sky.scorchStep,...sky.firePrices,...sky.radiusPrices].every(positive))
 assert(bone.hits>bone.prices.length&&idx(bone.stage,50)&&bone.fees.length===2&&[bone.fragile,bone.fragileStep,...bone.fees,...bone.prices].every(positive))
 assert.equal(bosses.length,5)
 for(const m of [...monsters,...bosses]){
  assert(Object.hasOwn(formation.races,m.race)&&idx(m.chapter-1,5)&&positive(m.health)&&positive(m.speed),m.id+' race/chapter/base')
  if(m.spawnAt!=null){assert(m===bosses[m.chapter-1]&&m.spawnAt>=0&&m.spawnAt<1&&positive(m.leak)&&idx(m.sprite,monsters.length),m.id);continue}
  assert(family(m.family)&&m.description&&m.resist&&['heat','poisonDuration','push'].every(k=>Number.isFinite(m.resist[k])&&m.resist[k]>=0),m.id+' family/resist')
  for(const q of m.traits){
   assert(['hit','move'].includes(q.event),m.id+' event')
   const table=rules[q.event]
   assert(table&&Object.hasOwn(table,q.rule),m.id+' unknown '+q.rule)
   for(const [,k] of table[q.rule].toString().matchAll(/q\.(\w+)/g))
    assert(k==='kind'?elements.includes(q.element):Number.isFinite(q[k]),m.id+' '+q.rule+'.'+k)
  }
 }
 for(let a=0;a<5;a++){
  const p=monsters.filter(m=>m.chapter===a+1).sort((a,b)=>a.order-b.order)
  assert(p.length>=3&&p.every((m,i)=>m.order===i),'章节怪物排序 '+(a+1))
  assert(difficulty.priorities[a].length===10&&difficulty.priorities[a].every(n=>n===-1||family(n)))
  for(const k of ['reach','area','health','growth','count','increment','speed'])assert(positive(difficulty[k][a]),'difficulty.'+k)
 }
 assert([difficulty.duration,difficulty.eliteEvery,difficulty.eliteHp,difficulty.eliteLeak,difficulty.pace,...difficulty.opening,...difficulty.seconds].every(positive))
 assert(difficulty.linear>=0&&difficulty.linear<=1)
 assert(data.combat.runes.length===3&&data.economy.buffLimits.length===12&&data.rewards.partial>0&&data.rewards.partial<=1)
 assert(data.rewards.partial+data.rewards.buff[10]*data.economy.buffLimits[10]<=1,'rewards core ratio')
 assert([data.combat.ultimateEvery,data.combat.surgeEvery,data.rewards.cores,data.rewards.bossCores,data.economy.talent].every(positive))
 for(const r of reactions){
  assert(elements.includes(r.element)&&r.any.length&&r.any.every(timed)&&positive(r.multiplier)&&Number.isInteger(r.priority),r.name)
  assert(!r.operation||r.operation==='consume'||r.operation==='extend'&&positive(r.seconds),r.name)
 }
 for(const k of ['economy','combat','rewards'])for(const [field,value] of Object.entries(data[k]))
  assert([value].flat().every(x=>Number.isFinite(x)&&x>=0),k+'.'+field)
 assert(data.economy.attack>0&&formation.interval>0&&formation.radius>0)
 const rates=data.economy.coreExchangeGold
 assert(Array.isArray(rates)&&rates.length===3&&rates.every((v,i)=>Number.isSafeInteger(v)&&v>0&&(!i||v<rates[i-1])),'economy.coreExchangeGold')
 assert(positive(data.rewards.buff[10])&&data.rewards.partial+data.rewards.buff[10]*data.economy.buffLimits[10]<=1)
 return data
}
function register(){
 const data=validate(collect())
 const file=path.join(__dirname,'catalog.js')
 const source='// Generated by node data/register.cjs\nconst realmData='+JSON.stringify(data).replaceAll('<','\\u003c')+'\n'
 if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==source)fs.writeFileSync(file,source)
 return data
}
module.exports={collect,validate,register}
if(require.main===module){
 const d=register()
 console.log('注册成功',d.towers.length,'塔',d.monsters.length,'怪物',d.bosses.length,'首领')
}
