// Dependency-free chip synth. The same registry validator runs in Node and the browser.
const ChipMusic=(()=>{
 const modes={
  major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],sand:[0,1,4,5,7,8,10],
  dorian:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10]
 }
 function compile(raw){
  const s={style:'normal',voice:2,bass:'0..4.02.',doubleLong:false,order:9999,...raw}
  function check(ok,field){
   if(!ok)throw Error((s.key||'score')+' · invalid '+field)
  }
  check(typeof s.key==='string'&&/^[a-z][a-z0-9-]*$/.test(s.key),'key')
  check(typeof s.name==='string'&&s.name.trim(),'name')
  check(Number.isInteger(s.order)&&s.order>=0,'order')
  check(Number.isFinite(s.bpm)&&s.bpm>=40&&s.bpm<=240,'bpm (40–240)')
  check(Number.isInteger(s.root)&&s.root>=36&&s.root<=84,'root (36–84)')
  check(typeof s.mode==='string'&&Object.hasOwn(modes,s.mode),'mode')
  check(['calm','normal','intense'].includes(s.style),'style')
  check([0,1,2].includes(s.voice),'voice')
  check(typeof s.doubleLong==='boolean','doubleLong')
  check(typeof s.bass==='string'&&/^[0-9.]{8}$/.test(s.bass),'bass')
  check(Array.isArray(s.bars)&&s.bars.length,'bars')
  check(typeof s.chords==='string'&&/^[1-7]+$/.test(s.chords)&&s.chords.length===s.bars.length,'chords (one root per bar)')
  if(s.backing!==undefined)check(Array.isArray(s.backing)&&s.backing.length===s.bars.length&&s.backing.every(v=>Number.isFinite(v)&&v>=0&&v<=1),'backing')
  if(s.answer!==undefined)check(Array.isArray(s.answer)&&s.answer.length===s.bars.length,'answer')
  for(const part of s.answer?['bars','answer']:['bars'])s[part].forEach((bar,i)=>check(typeof bar==='string'&&/^[0-9.\-]{8}$/.test(bar)&&!/(^|\.)-/.test(bar),part+'['+i+']'))
  return {...s,scale:modes[s.mode],duration:s.bars.length*240/s.bpm}
 }
 function register(raw){
  const songs=raw.map(compile).sort((a,b)=>a.order-b.order||a.key.localeCompare(b.key))
  const byKey=new Map()
  songs.forEach((song,id)=>{
   if(byKey.has(song.key))throw Error('Duplicate song key '+song.key)
   song.id=id
   byKey.set(song.key,song)
  })
  return {songs,get(key){
   const song=byKey.get(key)
   if(!song)throw Error('Unknown song '+key)
   return song
  }}
 }
 function createPlayer(catalog,context=null){
  let paused=false,ctx,volume,duck,waves,noise,echo
  let track=null,pressure=.6,warning=false,rest=0,timer=null,level=1,lookahead=.25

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
   ctx=context||new (window.AudioContext||window.webkitAudioContext)()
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
   const {bars,root,scale,chords,bpm,voice}=song
   const boss=song.style==='intense'
   const unit=30/bpm,pos=step%8,bar=Math.floor(step/8)%bars.length,line=bars[bar]
   const hz=(degree,octave=0)=>{
    const i=degree-1
    return 440*2**((root-69+scale[i%7])/12+Math.floor(i/7)+octave)
   }
   const chord=+chords[bar],note=+line[pos],soft=song.style==='calm'
   const variation=Math.floor(step/(bars.length*8))%2
   if(Number.isFinite(note)){
    let len=1
    while(line[pos+len]==='-')len++
    // A zero in the melody denotes the seventh below the tonic.
    const pitch=note===0?hz(7,-1):hz(note)
    tone(bus,at,pitch,unit*(len-(boss?.18:.07)),(soft?.14:.16)*(rest===3?.48:1),voice)
    if((song.doubleLong||variation)&&len>=3&&rest<2)
     tone(bus,at+unit,pitch/2,unit*(len-1),.055,'sine')
   }
   const reply=song.answer?.[bar],answer=+reply?.[pos]
   if(rest<2&&Number.isFinite(answer)){
    let len=1
    while(reply[pos+len]==='-')len++
    tone(bus,at,answer===0?hz(7,-2):hz(answer,-1),unit*(len-.12),.073,1)
   }
   const backing=song.backing?.[bar]??1
   const offset=+song.bass[pos]
   if(Number.isFinite(offset)&&(rest<3||pos===0)){
    tone(bus,at,hz(chord+offset,-2),unit*(soft?3.6:boss?.88:1.55),.18*backing,'triangle')
   }
   const pattern=variation?'42024202':'02420242'
   if(rest<2&&(soft?pos%2===1:boss||pos%2===1||intensity>.58)){
    tone(bus,at,hz(chord+Number(pattern[pos]),-1),unit*.91,(soft?.062:.08)*backing,soft?'triangle':2)
   }
   if(!soft&&rest<1){
    const strength=boss?1:.2+intensity*.8
    if(!pos||pos===4||boss&&pos===3)tone(bus,at,132,.14,.2*strength,'kick')
    if(pos===2||pos===6)tone(bus,at,0,.075,.075*strength,'snare')
    if((boss||intensity>.6)&&pos%2)tone(bus,at,0,.034,.029,'snare')
    if(warning&&pos%2===0)tone(bus,at,hz(1,-2),.13,.11,1)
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
  function play(key){
   const song=catalog.get(key)
   if(!ctx)unlock()
   if(track?.song===song)return
   const now=ctx.currentTime
   const paired=track&&track.song.bpm===song.bpm
   const duration=paired?Math.max(2.4,180/song.bpm):1.8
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
  function pump(){
   if(!ctx||ctx.state!=='running')return
   const now=ctx.currentTime
   for(let j=tails.length-1;j>=0;j--)if(tails[j].until<=now){
    tails[j].bus.disconnect();tails.splice(j,1)
   }
   if(!level)return
   for(const part of [...tails,track]){
    if(!part)continue
    const unit=30/part.song.bpm
    // Skip missed beats after a tab suspension or a long frame.
    part.step=Math.max(part.step,Math.ceil((now-part.start)/unit))
    while(part.start+part.step*unit<Math.min(now+lookahead,part.until??Infinity)){
     const at=part.start+part.step*unit
     phrase(part.song,part.step++,at,part.bus,rest,pressure)
    }
   }
  }
  function accent(){
   if(!ctx)return
   const t=ctx.currentTime
   duck.gain.cancelScheduledValues(t)
   duck.gain.setTargetAtTime(.42,t,.035)
   duck.gain.setTargetAtTime(1,t+.32,.23)
  }
  function signal(notes){
   if(!ctx||!level)return
   notes.forEach((hz,i)=>tone(output,ctx.currentTime+.025+i*.105,hz,.32,.14,0))
  }

  function setVolume(value,horizon=lookahead){
   lookahead=horizon
   level=Math.max(0,Math.min(1,value))
   if(ctx){
    volume.gain.setTargetAtTime(level,ctx.currentTime,.025)
    if(!paused)pump()
   }
  }
  function unlock(){
   if(!ctx){
    output=init()
    setVolume(level)
    timer=setInterval(pump,55)
   }
   if(!paused&&ctx.state!=='running')ctx.resume().catch(()=>{})
  }
  function pause(value=true){
   if(!ctx||paused===value)return
   paused=value
   const action=paused?ctx.suspend():ctx.resume()
   action.catch(()=>{paused=ctx.state!=='running'})
  }
  function dispose(){
   clearInterval(timer)
   if(ctx&&!context)ctx.close()
   volume?.disconnect()
  }
  function layers(intensity,quiet=0,alarm=false){
   pressure=intensity;rest=quiet;warning=alarm
  }
  // Offline rendering uses the same voices and note scheduling as real-time playback.
  async function render(key,seconds){
   const song=catalog.get(key)
   output=init();volume.gain.value=1
   const bus=gain(output);bus.connect(echo)
   for(let j=0;j*30/song.bpm<seconds;j++)phrase(song,j,j*30/song.bpm,bus,0,.65)
   return ctx.startRendering()
  }
  if(context)return {render}
  return {play,pause,unlock,dispose,setVolume,layers,accent,signal,
   get paused(){return paused},get current(){return track?.song},
   get elapsed(){return track?Math.max(0,ctx.currentTime-track.start):0}}
 }
 function render(catalog,key,seconds=catalog.get(key).duration,rate=24000){
  const context=new OfflineAudioContext(1,Math.ceil(seconds*rate),rate)
  return createPlayer(catalog,context).render(key,seconds)
 }
 return {compile,register,createPlayer,render}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=ChipMusic
