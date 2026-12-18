const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const assert=require('node:assert/strict')
const ChipMusic=require('../music/engine.js')
const {register,readScores}=require('../music/register.cjs')
const root=path.resolve(__dirname,'../music')
const example=JSON.parse(fs.readFileSync(path.join(root,'README.md'),'utf8').split('```json')[1].split('```')[0])
const multi=JSON.parse(fs.readFileSync(path.join(root,'multitrack.md'),'utf8').split('```json')[1].split('```')[0])
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tafang-scores-'))
try{
 const scores=path.join(dir,'scores'),cache=path.join(dir,'catalog.js')
 fs.cpSync(path.join(root,'scores'),scores,{recursive:true})
 const original=readScores()
 assert.deepEqual(original.filter(s=>!s.unlockAfter).map(s=>s.key).sort(),['dawn','jasmine-in-formation','lanterns'])
 for(let chapter=2;chapter<=5;chapter++){
  assert.equal(original.find(s=>s.scene==='formation-'+chapter).unlockAfter,(chapter-1)+'-10')
 }
 const boss=ChipMusic.compile(original.find(s=>s.scene==='boss-5'))
 assert.equal(boss.key,'siegebreaker-finale')
 assert.equal(original.some(s=>s.key==='siegebreaker'||s.name==='破阵曲'),false)
 assert.equal(original.find(s=>s.key==='molten-heart').scene,null)
 assert.equal(boss.unlockAfter,'5-10')
 if(original.some(s=>s.key===multi.key))multi.key+='-test-'+Date.now()
 const v2file=path.join(scores,'test-multi.json')
 fs.writeFileSync(v2file,JSON.stringify(multi))
 const compiled=ChipMusic.register(register(scores,cache)).get(multi.key)
 assert.equal(compiled.duration,8)
 assert.equal(compiled.grid[0].length,4)
 assert.equal(compiled.grid[0][0].note,74)
 assert.equal(compiled.grid[24][0].to,81)
 const rate=16000
 const [left,right]=ChipMusic.stereo(compiled,16,rate)
 assert.equal(left.length,16*rate)
 assert(left.some((x,i)=>Math.abs(x-right[i])>.01))
 for(const channel of [left,right]){
  assert(channel.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
  assert(channel.some(x=>Math.abs(x)>.05))
  assert(Math.abs(channel[8*rate]-channel[8*rate-1])<.06)
 }
 const before=fs.readFileSync(cache,'utf8')
 const editTrack=changes=>({tracks:[{...multi.tracks[0],...changes},...multi.tracks.slice(1)]})
 for(const changes of [{version:3},{measures:3},{tracks:[]},editTrack({pan:1.1}),editTrack({volume:-1}),
  editTrack({instrument:'missing'}),editTrack({instrument:'drums'}),editTrack({bars:['call']}),
  editTrack({quiet:0}),editTrack({send:2}),editTrack({minIntensity:2}),editTrack({vibrato:81}),
  ...['D9/16','D4/15','D4/17','D4/0','A4/16@101','C4~/16','kick/16'].map(call=>({patterns:{...multi.patterns,call}}))]){
  fs.writeFileSync(v2file,JSON.stringify({...multi,...changes}))
  assert.throws(()=>register(scores,cache))
  assert.equal(fs.readFileSync(cache,'utf8'),before)
 }
 fs.unlinkSync(v2file)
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
  for(const f of ['ui','systems','data','towers','monsters','mechanics','balance','assets','music','achievements','attempts','VERSION','index.html','build.cjs']){
   fs.cpSync(path.join(root,'..',f),path.join(game,f),{recursive:true})
  }
  fs.writeFileSync(path.join(game,'music','scores','test-example.json'),JSON.stringify(example))
  fs.writeFileSync(path.join(game,'music','scores','test-multi.json'),JSON.stringify(multi))
  const run=args=>execFileSync(process.execPath,args,{cwd:game,stdio:'inherit'})
  run(['build.cjs'])
  run([path.join(__dirname,'browser.cjs'),'--single','--music'])
 }
 console.log('Documented score registered, malformed entries rejected, previous cache intact')
}finally{
 fs.rmSync(dir,{recursive:true,force:true})
}
