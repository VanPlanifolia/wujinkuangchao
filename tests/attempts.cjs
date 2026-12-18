const fs=require('node:fs'),assert=require('node:assert/strict')
eval(`
const lastLevel=49
function bestStars(player,n){
 return Array.isArray(player.wins)&&player.wins.includes(n)?player.stars?.[n]??1:0
}
${fs.readFileSync('attempts/engine.js','utf8')}
const p={wins:[],stars:{},stageAttempts:null}
attemptBook.normalize(p)
assert.deepEqual(p.stageAttempts,{})
assert.equal(attemptBook.begin(p,0),1)
attemptBook.finish(p,0,{attempt:1,manual:false})
assert.deepEqual(attemptBook.get(p,0),{total:1,clear:null,threeStar:null,legacy:false})
assert.equal(attemptBook.begin(p,0),2)
attemptBook.finish(p,0,{attempt:2,firstClear:true,manual:true})
assert.equal(attemptBook.get(p,0).clear,null)
assert.equal(attemptBook.begin(p,0),3)
attemptBook.finish(p,0,{attempt:3,firstClear:true})
assert.deepEqual(attemptBook.get(p,0),{total:3,clear:3,threeStar:null,legacy:false})
assert.equal(attemptBook.begin(p,0),4)
attemptBook.finish(p,0,{attempt:4,firstClear:true,firstThreeStar:true})
assert.deepEqual(attemptBook.get(p,0),{total:4,clear:3,threeStar:4,legacy:false})
assert.equal(attemptBook.begin(p,0),5)
attemptBook.finish(p,0,{attempt:5,firstClear:true,firstThreeStar:true})
assert.deepEqual(attemptBook.get(p,0),{total:5,clear:3,threeStar:4,legacy:false})
const legacy={wins:[1],stars:{1:2},stageAttempts:null}
attemptBook.normalize(legacy)
assert.deepEqual(attemptBook.get(legacy,1),{total:0,clear:null,threeStar:null,legacy:true})
assert.equal(attemptBook.begin(legacy,1),1)
attemptBook.finish(legacy,1,{attempt:1,firstClear:true,firstThreeStar:true})
assert.deepEqual(attemptBook.get(legacy,1),{total:1,clear:null,threeStar:null,legacy:true})
assert.equal(attemptBook.begin(legacy,2),1)
attemptBook.finish(legacy,2,{attempt:1,firstClear:true})
assert.deepEqual(attemptBook.get(legacy,2),{total:1,clear:1,threeStar:null,legacy:false})
const broken={wins:[],stars:{},stageAttempts:{0:{total:2,clear:5,threeStar:3,legacy:'yes'},1:{total:-1,clear:1},2:'bad'}}
attemptBook.normalize(broken)
assert.deepEqual(broken.stageAttempts[0],{total:2,clear:null,threeStar:null,legacy:false})
assert.deepEqual(broken.stageAttempts[1],{total:0,clear:null,threeStar:null,legacy:false})
assert.equal(broken.stageAttempts[2],undefined)
assert.equal(attemptBook.begin(broken,50),0)
assert.equal(attemptBook.finish(broken,50,{attempt:1}),null)
assert.equal(attemptBook.get(broken,-1),null)
console.log('Stage attempts, milestones, legacy, sanitization and bounds OK')
`)
