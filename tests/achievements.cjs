const fs=require('node:fs'),assert=require('node:assert/strict')
eval(fs.readFileSync('achievements/engine.js','utf8')+`
function player(overrides={}){return {achievements:[],achievementTimes:{},wins:[],best:-1,...overrides}}
const fresh=player()
assert.deepEqual(achievementBook.checkProgress(fresh,0,10).unlocked,[])
const won=player({wins:[0]}),first=achievementBook.checkProgress(won,0,10)
assert.deepEqual(first.unlocked.map(x=>x.id),['first-clear'])
assert.equal(won.achievements.join(),'first-clear')
assert.equal(Number.isFinite(won.achievementTimes['first-clear']),true)
assert.equal(achievementBook.checkProgress(won,0,10).done,true)
assert.equal(achievementBook.checkProgress(won,0,10).unlocked.length,0)
const old=player({best:20})
assert.deepEqual(achievementBook.checkProgress(old,0,10).unlocked.map(x=>x.id),['first-clear'])
const best=player({best:9})
assert.equal(achievementBook.clearedStage(best,'1-10'),true)
assert.equal(achievementBook.clearedStage(best,'2-1'),false)
assert.equal(achievementBook.clearedStage(player({wins:[0],best:-1}),'1-1'),true)
const before=achievementBook.entries.length
try{
 const icon=achievementBook.entries[0].icon
 for(const [id,stage,order] of [['stage-3-10','3-10',30],['stage-1-10','1-10',10],['stage-2-10','2-10',20]])
  achievementBook.entries.push({id,event:'test',rank:'common',hidden:false,title:id,description:id,icon,
   progress:{order,when:p=>achievementBook.clearedStage(p,stage)}})
 const batch=player({best:20})
 const a=achievementBook.checkProgress(batch,0,2),b=achievementBook.checkProgress(batch,a.next,2),c=achievementBook.checkProgress(batch,b.next,2)
 assert.deepEqual([...a.unlocked,...b.unlocked,...c.unlocked].map(x=>x.id),['first-clear','stage-1-10','stage-2-10'])
 assert.equal(a.done,false)
 assert.equal(c.done,true)
 assert.equal(batch.achievements.includes('stage-3-10'),false)
 assert.equal(achievementBook.checkProgress(batch,0,10).unlocked.length,0)
}finally{achievementBook.entries.length=before}
assert.equal(player({best:49}).achievements.includes('fourth-wall'),false)
console.log('Achievement progress reconciliation, order, batching and dedupe OK')
`)
