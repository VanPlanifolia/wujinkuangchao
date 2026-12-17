// Scene selection and settings belong to the game, not the synthesizer.
const chipLibrary=ChipMusic.register(gameScores)
const chipScores=chipLibrary.songs
const gameMusic=(()=>{
 const player=ChipMusic.createPlayer(chipLibrary)
 const scenes=new Map(chipScores.filter(s=>s.scene).map(s=>[s.scene,s.id]))
 const home=scenes.get('home')
 const formation=n=>scenes.get('formation-'+n)??home
 let idleScene=formation(1)
 let scene=scenes.get('loading'),preview=-1,activity=Date.now(),pressure=0,ready=false
 let prefs={master:65,music:36,mute:false,relax:true,backgroundMusic:true,backgroundVolume:70},loaded=false
 try{
  const saved=JSON.parse(localStorage.getItem('realm.audio'))
  for(const k in prefs)if(typeof saved?.[k]===typeof prefs[k])prefs[k]=saved[k]
 }catch{}
 function restLevel(){
  const idle=prefs.relax&&preview<0?(Date.now()-activity)/60000:0
  return idle>=10?3:idle>=5?2:idle>=3?1:0
 }

 let alarm=false
 function syncLayers(){
  const previewStrength=chipScores[preview]?.version===2?1:.6
  player.layers(preview>=0?previewStrength:pressure,restLevel(),preview<0&&alarm)
 }
 function playScene(){
  syncLayers()
  if(ready)player.play(chipScores[preview>=0?preview:scene].key)
 }
 function configure(settings){
  Object.assign(prefs,settings)
  const factor=document.hidden?(prefs.backgroundMusic?prefs.backgroundVolume/100:0):1
  player.setVolume(prefs.mute?0:prefs.master*prefs.music/10000*factor,document.hidden?2:.25)
  syncLayers()
 }
 function unlock(){
  activity=Date.now()
  configure({})
  player.unlock()
  ready=true
  playScene()
 }
 function enter(){
  if(loaded)return
  loaded=true
  player.pause(false)
  player.signal([392,494,587])
  scene=idleScene
  playScene()
 }
 function update(game,speed=1,ending=false,idle='home'){
  idleScene=ending?scenes.get('ending'):scenes.get(idle)??home
  if(!loaded)return
  let target=idleScene
  if(game){
   const bossIndex=game.demo?210:Math.floor(game.total*.68)
   const hasBoss=game.demo||game.n%10===9
   const boss=hasBoss&&game.sent>bossIndex&&!game.boss&&!game.leakTypes[-1]
   const chapter=Math.floor(game.n/10)+1
   target=scenes.get((boss?'boss-':'chapter-')+chapter)??home
   alarm=game.hp<=25||hasBoss&&game.sent<=bossIndex&&bossIndex-game.sent<game.total*speed*.018
   const density=Math.min(1,game.units.length/(game.total*.09))
   pressure+=.08*(density-pressure)
   if(preview<0&&boss&&scene!==target)player.accent()
   if(preview<0&&game.boss&&scene===scenes.get('boss-'+chapter))player.signal([523,659,784])
  }else{pressure=0;alarm=false}
  scene=target
  playScene()
 }
 function togglePause(){
  if(preview>=0)player.pause(!player.paused)
 }
 function listen(id){
  player.pause(false)
  preview=id
  playScene()
 }
 function loading(button){
  try{
   if(prefs.mute||!prefs.music||!prefs.master){button.textContent='音乐已静音 · 进入游戏后可调整';return}
   if(ready&&!player.paused){player.pause();button.textContent='♪ 继续播放';return}
   player.pause(false)
   unlock()
   player.signal([294,440])
   button.textContent='Ⅱ 暂停加载音乐'
  }catch{button.textContent='当前浏览器无法播放音乐'}
 }
 const button=document.getElementById('bootTune')
 if(button)button.hidden=false
 else enter()
 setInterval(syncLayers,1000)
 document.addEventListener('visibilitychange',()=>configure({}))
 return {configure,unlock,loading,enter,update,accent:player.accent,listen,togglePause,home,formation,
  get paused(){return player.paused},get elapsed(){return player.elapsed},
  get muted(){return prefs.mute||!prefs.music||!prefs.master},
  get rest(){return restLevel()},get current(){return player.current?.id},get preview(){return preview}}
})()
