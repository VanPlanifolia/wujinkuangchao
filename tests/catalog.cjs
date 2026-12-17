const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const assert=require('node:assert/strict')
const ChipMusic=require('../music/engine.js')
const {register,readScores}=require('../music/register.cjs')
const root=path.resolve(__dirname,'../music')
const example=JSON.parse(fs.readFileSync(path.join(root,'README.md'),'utf8').split('```json')[1].split('```')[0])
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tafang-scores-'))
try{
 const scores=path.join(dir,'scores'),cache=path.join(dir,'catalog.js')
 fs.cpSync(path.join(root,'scores'),scores,{recursive:true})
 const original=readScores()
 const source=path.join(scores,'test-example.json')
 const save=changes=>fs.writeFileSync(source,JSON.stringify({...example,...changes}))
 // Support running this test even if the example is already part of the game.
 if(original.some(s=>s.key===example.key))example.key+='-test-'+Date.now()
 save({})
 const tracks=register(scores,cache)
 const list=ChipMusic.register(tracks)
 const song=list.get(example.key)
 assert.equal(tracks.length,original.length+1)
 assert.equal(song.duration,4*240/84)
 assert.deepEqual(song.cover,example.cover)
 const good=fs.readFileSync(cache,'utf8')
 assert(good.includes(example.key))
 for(const changes of [{key:original[0].key},{scene:'boss-1'},{bars:['1.......']},{chords:'0'},{bass:'0'},{mode:'unknown'},{bpm:0},{answer:['1-------']},{answer:example.bars.map(()=>'x.......')},{backing:example.bars.map(()=>1.1)},{cover:{color:'red'}},{unlockAfter:'6-1'}]){
  save(changes)
  assert.throws(()=>register(scores,cache))
  assert.equal(fs.readFileSync(cache,'utf8'),good)
 }
 if(process.argv.includes('--browser')){
  const {execFileSync}=require('node:child_process')
  const game=path.join(dir,'game')
  for(const f of ['ui','systems','data','towers','monsters','mechanics','balance','assets','music','VERSION','index.html','build.cjs']){
   fs.cpSync(path.join(root,'..',f),path.join(game,f),{recursive:true})
  }
  fs.writeFileSync(path.join(game,'music','scores','test-example.json'),JSON.stringify(example))
  const run=args=>execFileSync(process.execPath,args,{cwd:game,stdio:'inherit'})
  run(['build.cjs'])
  run([path.join(__dirname,'browser.cjs'),'--single','--music'])
 }
 console.log('Documented score registered, malformed entries rejected, previous cache intact')
}finally{
 fs.rmSync(dir,{recursive:true,force:true})
}