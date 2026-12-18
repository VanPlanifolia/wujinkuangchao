const fs=require('node:fs'),assert=require('node:assert/strict')
eval(['data/catalog','data/config','systems/economy','attempts/engine','systems/formation','monsters/behaviors','mechanics/engine','towers/behaviors','systems/battle'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
assert.equal(mobs.length,abilities.length)
function probe(type,ids,steps=13){
 const p=fresh()
 p.runes=[]
 p.talent.forEach(a=>a[0]=3)
 p.evolved[2]=true
 const b=battle(p,0,ids.map(i=>({i,x:35,y:routes[0][0][1]})))
 b.sent=b.total;spawn(b,1)
 const u=b.units[0]
 Object.assign(u,{hp:5000,max:5000,type,off:0})
 for(let [j,g] of b.guns.entries()){g.shots=3;if(j===1&&g.i!==1)g.ready=.5}
 for(let k=0;k<steps;k++)step(b,.05,false)
 return {u,b}
}
for(const [ids,name] of [[[2,4],'shatter'],[[5,1],'ignite'],[[2,3],'conduct'],[[1,7],'fan']]){
 const {b}=probe(4,ids)
 assert.equal(b.rows[ids[1]].reactions,1,name)
}
assert.equal(probe(19,[2]).u.freeze,undefined)
assert.equal(probe(21,[1]).u.burn,undefined)
assert.ok(probe(22,[5,3]).b.rows[3].total>probe(22,[3]).b.rows[3].total)
assert.ok(probe(18,[1],13).b.rows[1].dot>0)
assert.equal(probe(14,[7]).b.rows[7].control,0)
for(let i=0;i<mobs.length;i++){
 let {u,b}=probe(i,[0,1,2,3,4,5,6,7],5)
 assert.ok(Number.isFinite(u.hp))
 assert.ok(b.rows.every(r=>Number.isFinite(r.total)))
}
for(const i of [1,5])assert.equal(probe(0,[i],5).b.rows[i].hits,0)
assert.equal(probe(0,[2],8).b.rows[2].hits,1)
const hero=fresh();hero.cores=18
assert(!learnVenom(hero))
hero.owned[9]=true
assert(!learnVenom(hero));hero.wins=[9]
assert(learnVenom(hero))
assert.equal(hero.cores,12)
assert(learnVenom(hero))
assert.equal(hero.cores,0)
function venomTest(level,reset){
 const {perStack,hitsNeeded}=venomStats(hero)
 const state=battle({...hero,venom:level},0,[{i:9,x:35,y:routes[0][0][1]}])
 state.sent=state.total;spawn(state,1)
 const target=state.units[0]
 Object.assign(target,{boss:true,type:-1,v:0,off:0,hp:1e8,max:1e8})
 const row=state.rows[9]
 for(let j=0;j<500&&!state.done&&row.hits<12;j++){
  const hits=row.hits
  step(state,.05,false)
  if(j===8)assert(target.mire>state.time)
  if(row.hits>hits){
   assert.equal(target.fragile,level===1?perStack:perStack*(reset&&hits>=2?hits-1:hits+1))
   if(reset&&hits===1)target.boneEnd=target.poison=0
  }
 }
 assert.equal(row.executes,level===1?0:1)
 assert.equal(row.hits,level===1?12:hitsNeeded+(reset?2:0))
}
venomTest(1,false);venomTest(2,false);venomTest(2,true)
assert(!upgradeVenom(hero,0))
hero.cores=100
for(let path of [0,1]){
 for(let k=0;k<5;k++)assert(upgradeVenom(hero,path))
 assert(!upgradeVenom(hero,path))
}
assert.equal(hero.cores,28)
assert.deepEqual(venomStats(hero),{perStack:20,hitsNeeded:5})
venomTest(2,false);venomTest(2,true)
const audit=battle({...hero,venom:2,venomPower:0,venomSpeed:0},0,[{i:9,x:35,y:routes[0][0][1]}])
audit.sent=audit.total;spawn(audit,1)
const dummy=audit.units[0]
Object.assign(dummy,{boss:true,type:-1,v:0,off:0,hp:10000,max:10000})
while(audit.rows[9].hits<2&&audit.time<3)step(audit,.05,false)
const bone=audit.rows[9]
assert(Math.abs(bone.peak-23*1.1)<1e-6)
hurt(audit,dummy,0,100)
assert.equal(audit.rows[0].total,120)
assert.equal(bone.assist,20)
hurt(audit,{...dummy,hp:105},0,100)
assert.equal(bone.assist,25)
while(!audit.done&&audit.time<15)step(audit,.05,false)
assert.equal(bone.executes,1)
assert(bone.executeDamage>9000&&bone.peak<50)
assert(Math.abs(bone.total+120-10000)<1e-6)
console.log({assist:bone.assist,execute:bone.executeDamage,peak:bone.peak,total:bone.total})
const group=battle(hero,0,[4,5,8,9].map(i=>({i,x:35,y:routes[0][0][1]})))
group.sent=group.total;spawn(group,1)
Object.assign(group.units[0],{type:0,v:0,hp:1e8,max:1e8,off:0})
for(let k=0;k<55;k++)step(group,.05,false)
for(const i of [4,5,8,9])assert(group.rows[i].total>0)
assert(group.rows[5].dot>0&&group.rows[9].dot>0)
assert.equal(group.units[0].venomStacks,group.rows[9].hits)
const sample=type=>({type,hp:100,max:100,slow:0,poison:0,d:250})
for(let type=48;type<66;type++){
 const {u}=probe(type,[0,1,2,3,4,5,6,7],40)
 assert(Number.isFinite(u.hp)&&Number.isFinite(u.d))
}
const mirror=sample(61)
for(const [i,m] of [[1,1],[2,2],[2,1],[1,2]])assert.equal(traitMultiplier(mirror,i,1),m)
const mist=sample(62)
assert.equal(traitMultiplier(mist,1,1,true),.75)
mist.mire=2
assert.equal(traitMultiplier(mist,1,1,true),1.6)
const shield=sample(53)
assert.equal(traitMultiplier(shield,0,1),.6)
assert.equal(traitMultiplier(shield,3,1),1)
assert.equal(traitMultiplier(shield,0,10),1)
const rat=sample(55)
assert.equal(specialMove(rat,1,.05),1.8)
rat.mire=2
assert.equal(specialMove(rat,1,.05),1)
const coldField=battle(fresh(),20,[])
spawn(coldField,0)
const coldUnit=coldField.units[0]
assert.equal(coldUnit.climate.id,'frost')
assert.equal(coldUnit.climate.freezeImmune,true)
const slowed={type:0,climate:climateAt(0),slow:5,chill:.35,mire:5}
assert(Math.abs(slowSpeed(slowed,1)-.35)<1e-12)
assert(Math.abs(mireSpeed(slowed)-.65)<1e-12)
slowed.climate=climateAt(20)
assert(Math.abs(slowSpeed(slowed,1)-.675)<1e-12)
assert(Math.abs(mireSpeed(slowed)-.825)<1e-12)
const slowType=monsterDefs.findIndex(m=>m.resist.slow)
assert(slowType>=0)
assert(Math.abs(slowSpeed({...slowed,type:slowType,climate:climateAt(20)},1)-.9)<1e-12)
const frozenProbe={type:0,climate:climateAt(20),hp:100,max:100,freeze:0}
applyAttackEffects(coldField,{i:2,evo:true,shots:4},frozenProbe,100)
assert.equal(frozenProbe.freeze,0)
const warmProbe={...frozenProbe,climate:climateAt(0)}
applyAttackEffects(battle(fresh(),0,[]),{i:2,evo:true,shots:4},warmProbe,100)
assert(warmProbe.freeze>0)
console.log('78 traits, reactions, delayed impacts and venom checks passed')
`)
