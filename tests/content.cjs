const {validate,collect,register}=require('../data/register.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs')
const catalog=register()
const reject=mutate=>{
 const sample=structuredClone(catalog)
 mutate(sample)
 assert.throws(()=>validate(sample))
}
reject(d=>d.monsters[0].traits.push({event:'hit',rule:'unknown'}))
reject(d=>delete d.monsters[0].traits[0].arrow)
reject(d=>d.towers[0].legacyId=4)
reject(d=>d.towers[0].id='changed')
reject(d=>d.towers[1].base.cooldown=0)
reject(d=>d.towers[2].effects[0].status='unregistered')
reject(d=>d.monsters[0].order=1)
reject(d=>d.monsters[0].health=-1)
reject(d=>d.reactions[0].any=['absent'])
reject(d=>d.economy.attack=-1)
reject(d=>d.economy.coreExchangeGold=[0,0,0])
reject(d=>d.economy.coreExchangeGold=[1,2,3])
reject(d=>d.towers[0].special.linear=.8)
reject(d=>Object.assign(d.towers[0].special,{linear:.4,curve:.3}))
reject(d=>d.bosses[0].spawnAt=1)
reject(d=>d.formation.eliteAura.guard=0)
reject(d=>delete d.formation.eliteAura)
reject(d=>d.climates[0].slowEffect=0)
reject(d=>d.climates[0].chapter=6)
reject(d=>d.climates[0].freezeImmune='yes')
reject(d=>d.climates.push({...d.climates[0]}))
assert.deepEqual(catalog,validate(collect()))
const files=['data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle','dev/planner']
function verify(){
 const p=fresh()
 assert.equal(stats(p,1).damage,42)
 assert.equal(baseHealth(0),99)
 assert.equal(count(0),2026)
 const u={type:0,hp:50,max:100,slow:2,mire:3}
 assert.equal(react(u,3,1).name,'超导')
 assert.equal(react(u,3,2).name,'导电')
 assert.equal(applyAttackEffects({time:1},{i:0,shots:2},u,100),150)
 assert.equal(u.mark,4)
 assert.equal(traitMultiplier(u,0,1),.85*2)
 for(const k of ['lv','talent','capacity','skills','owned','evolved'])p[k].pop()
 p.lv[1]=10;migrateMaps(p)
 assert.equal(p.lv[1],10)
 assert.equal(p.owned.at(-1),false)
 assert.equal(p.owned.length,towerDefs.length)
 for(let i=0;i<towerDefs.length;i++){
  const p=fresh();p.owned.fill(false);p.owned[i]=true
  const layout=planFormation(p,0)
  assert(layout.length&&legalLayout(p,0,layout))
  const b=battle(p,0,layout)
  while(!b.done)step(b,.05,false)
  assert(b.rows[i].total>0,towerDefs[i].id)
 }
}
catalog.towers[1].base.damage=42
catalog.difficulty.health[0]=99
catalog.difficulty.opening[0]=2026
catalog.towers[0].effects=[{trigger:'hit',status:'mark',seconds:3},{trigger:'hit',requires:'mark',multiplier:1.5}]
catalog.monsters[0].traits.push({event:'hit',rule:'element',element:'arrow',factor:2})
validate(catalog)
const extra=structuredClone(catalog.towers[1])
extra.legacyId=catalog.towers.length;extra.id='test-fire'
catalog.towers.push(extra)
new Function('realmData','assert',files.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+'\n;('+verify+')()')(catalog,assert)
console.log('Catalog validation, tuning, composed effects, save extension and live attacks OK')
