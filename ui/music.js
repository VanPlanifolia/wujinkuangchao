// The loader and the game share one context. Transport runs on audio time, never simulation time.
const gameMusic=(()=>{
 let paused=false
 let ctx,volume,duck,waves,noise,echo
 let track=null,scene=0,preview=-1,activity=Date.now(),pressure=0,alert=false,warning=false
 let prefs={master:65,music:36,mute:false,relax:true},loaded=false
 try{
  const saved=JSON.parse(localStorage.getItem('realm.audio'))
  for(const k in prefs)if(typeof saved?.[k]===typeof prefs[k])prefs[k]=saved[k]
 }catch{}
 function gain(dest,value=1){
  const node=ctx.createGain()
  node.gain.value=value;node.connect(dest)
  return node
 }
 function pulse(width){
  const re=new Float32Array(10),im=new Float32Array(10)
  for(let i=1;i<10;i++)im[i]=Math.sin(Math.PI*i*width)/i**1.28
  return ctx.createPeriodicWave(re,im)
 }
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  volume=gain(ctx.destination,0)
  duck=gain(volume)
  const filter=ctx.createBiquadFilter()
  filter.frequency.value=2500;filter.Q.value=.25;filter.connect(duck)
  echo=ctx.createDelay()
  echo.delayTime.value=.29
  echo.connect(gain(filter,.15))
  waves=[pulse(.5),pulse(.25),pulse(.375)]
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.17),ctx.sampleRate)
  const pcm=noise.getChannelData(0)
  let seed=9
  for(let j=0;j<pcm.length;j++){seed=seed*16807%2147483647;pcm[j]=seed/1073741824-1}
  return filter
 }
 let output
 function tone(bus,at,hz,duration,level,voice){
  const amp=gain(bus,0),n=voice==='snare'?ctx.createBufferSource():ctx.createOscillator()
  if(voice==='snare')n.buffer=noise
  else{
   n.frequency.value=hz
   if(voice==='kick')n.frequency.exponentialRampToValueAtTime(48,at+.1)
   if(typeof voice==='number')n.setPeriodicWave(waves[voice])
   else n.type=voice==='kick'?'sine':voice
  }
  const peak=at+Math.min(.018,duration*.12)
  amp.gain.setValueAtTime(0,at)
  amp.gain.linearRampToValueAtTime(level,peak)
  amp.gain.exponentialRampToValueAtTime(level*.55,at+duration*.72)
  amp.gain.linearRampToValueAtTime(0,at+duration)
  n.connect(amp);n.start(at);n.stop(at+duration+.005)
 }
 function phrase(song,step,at,bus,rest,intensity){
  const {id,boss,bars,root,scale,chords,bpm}=song
  const unit=30/bpm,pos=step%8,bar=Math.floor(step/8)%bars.length,line=bars[bar]
  const hz=(degree,octave=0)=>{
   const i=degree-1
   return 440*2**((root-69+scale[i%7])/12+Math.floor(i/7)+octave)
  }
  const chord=+chords[bar],note=+line[pos],soft=id<2
  const variation=Math.floor(step/(bars.length*8))%2
  if(note){
   let len=1
   while(line[pos+len]==='-')len++
   const voice=soft||id===6?0:boss||id===4?1:2
   tone(bus,at,hz(note),unit*(len-(boss?.18:.07)),(soft?.14:.16)*(rest===3?.48:1),voice)
   if((id===6||variation)&&len>=3&&rest<2)
    tone(bus,at+unit,hz(note,-1),unit*(len-1),.055,'sine')
  }
  const bassPattern=boss?'0.0.4.20':soft?'0...4...':id===8?'0..4..2.':'0..4.02.'
  const offset=+bassPattern[pos]
  if(Number.isFinite(offset)&&(rest<3||pos===0)){
   tone(bus,at,hz(chord+offset,-2),unit*(soft?3.6:boss?.88:1.55),.18,'triangle')
  }
  const pattern=variation?'42024202':'02420242'
  if(rest<2&&(soft?pos%2===1:boss||pos%2===1||intensity>.58)){
   tone(bus,at,hz(chord+Number(pattern[pos]),-1),unit*.91,soft?.062:.08,soft?'triangle':2)
  }
  if(!soft&&rest<1){
   const strength=boss?1:.2+intensity*.8
   if(!pos||pos===4||boss&&pos===3)tone(bus,at,132,.14,.2*strength,'kick')
   if(pos===2||pos===6)tone(bus,at,0,.075,.075*strength,'snare')
   if((boss||intensity>.6)&&pos%2)tone(bus,at,0,.034,.029,'snare')
   if((warning||alert)&&preview<0&&pos%2===0)tone(bus,at,hz(1,-2),.13,.11,1)
  }
 }
 function fadeOut(old,at,duration){
  const param=old.bus.gain
  const level=param.value
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(at)
  else{
   param.cancelScheduledValues(at)
   param.setValueAtTime(level,at)
  }
  param.linearRampToValueAtTime(0,at+duration)
  old.until=at+duration
  tails.push(old)
  while(tails.length>2)tails.shift().bus.disconnect()
 }
 const tails=[]
 function switchTo(id){
  if(!ctx||track?.song.id===id)return
  const now=ctx.currentTime,song=chipScores[id]
  const paired=track&&song.id>=2&&track.song.bpm===song.bpm
  const duration=paired?180/song.bpm:.85
  let at=now+.035
  if(paired){
   const beat=60/song.bpm
   at=track.start+Math.ceil((at-track.start)/beat)*beat
  }
  if(track)fadeOut(track,now,duration+at-now)
  const bus=gain(output,0)
  bus.connect(echo)
  bus.gain.setValueAtTime(0,at)
  bus.gain.linearRampToValueAtTime(1,at+duration)
  track={song,bus,start:at,step:0}
  pump()
 }
 function restLevel(){
  const idle=prefs.relax&&preview<0?(Date.now()-activity)/60000:0
  return idle>=10?3:idle>=5?2:idle>=3?1:0
 }
 function pump(){
  if(!ctx||ctx.state!=='running')return
  const now=ctx.currentTime
  for(let j=tails.length-1;j>=0;j--)if(tails[j].until<=now){
   tails[j].bus.disconnect();tails.splice(j,1)
  }
  if(document.hidden||prefs.mute||!prefs.music||!prefs.master)return
  const rest=restLevel()
  for(const part of [...tails,track]){
   if(!part)continue
   const unit=30/part.song.bpm
   // Skip missed beats after a tab suspension or a long frame.
   part.step=Math.max(part.step,Math.ceil((now-part.start)/unit))
   while(part.start+part.step*unit<Math.min(now+.25,part.until??Infinity)){
    const at=part.start+part.step*unit
    phrase(part.song,part.step++,at,part.bus,rest,preview>=0?.6:pressure)
   }
  }
 }
 function configure(settings){
  Object.assign(prefs,settings)
  if(!ctx)return
  const amount=prefs.mute||document.hidden?0:prefs.master*prefs.music/10000
  volume.gain.setTargetAtTime(amount,ctx.currentTime,.025)
 }
 function unlock(){
  activity=Date.now()
  if(!ctx)output=init()
  if(!paused&&ctx.state!=='running')ctx.resume().catch(()=>{})
  configure({})
  switchTo(preview>=0?preview:scene)
  return ctx
 }
 function accent(){
  if(!ctx)return
  const t=ctx.currentTime
  duck.gain.cancelScheduledValues(t)
  duck.gain.setTargetAtTime(.42,t,.035)
  duck.gain.setTargetAtTime(1,t+.32,.23)
 }
 function signal(notes){
  if(!ctx||document.hidden||prefs.mute||!prefs.music)return
  notes.forEach((hz,i)=>tone(output,ctx.currentTime+.025+i*.105,hz,.32,.14,0))
 }
 function enter(){
  if(loaded)return
  loaded=true
  signal([392,494,587])
  scene=1
  switchTo(scene)
 }
 function update(game,speed=1){
  if(!loaded)return
  let target=1
  if(game){
   const bossIndex=game.demo?210:Math.floor(game.total*.68)
   const hasBoss=game.demo||game.n%10===9
   const boss=hasBoss&&game.sent>bossIndex&&!game.boss&&!game.leakTypes[-1]
   target=2+Math.floor(game.n/10)*2+Number(boss)
   warning=hasBoss&&game.sent<=bossIndex&&bossIndex-game.sent<game.total*speed*.018
   alert=game.hp<=25
   const density=Math.min(1,game.units.length/(game.total*.09))
   pressure+=.08*(density-pressure)
   if(preview<0&&boss&&scene!==target)accent()
   if(preview<0&&game.boss&&scene===target+1)signal([523,659,784])
  }else{pressure=0;alert=warning=false}
  scene=target
  if(preview<0)switchTo(scene)
 }
 function togglePause(){
  if(preview<0||!ctx)return
  paused=!paused
  const action=paused?ctx.suspend():ctx.resume()
  action.catch(()=>{paused=ctx.state!=='running'})
 }
 function listen(id){
  if(paused)togglePause()
  preview=id
  switchTo(id<0?scene:id)
 }
 function loading(button){
  try{
   if(prefs.mute||!prefs.music||!prefs.master){button.textContent='音乐已静音 · 进入游戏后可调整';return}
   if(ctx&&ctx.state==='running'){ctx.suspend();button.textContent='♪ 继续播放';return}
   unlock()
   signal([294,440])
   button.textContent='Ⅱ 暂停加载音乐'
  }catch{button.textContent='当前浏览器无法播放音乐'}
 }
 const button=document.getElementById('bootTune')
 if(button)button.hidden=false
 else enter()
 setInterval(pump,55)
 document.addEventListener('visibilitychange',()=>configure({}))
 return {configure,unlock,loading,enter,update,accent,listen,togglePause,
  get paused(){return paused},
  get elapsed(){return track?Math.max(0,ctx.currentTime-track.start):0},
  get muted(){return prefs.mute||!prefs.music||!prefs.master},
  get rest(){return restLevel()},get current(){return track?.song.id},get preview(){return preview}}
})()