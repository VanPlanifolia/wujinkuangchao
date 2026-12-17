// Dependency-free chip synth. The same registry validator runs in Node and the browser.
const ChipMusic=(()=>{
 const modes={
  major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],sand:[0,1,4,5,7,8,10],
  dorian:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10]
 }
 // Harmonic amplitudes, attack in seconds, decay rate, sustain and release.
 const instruments={
  piano:[[1,.45,.21,.11,.08,.05],.003,5,.08,.12],
  harpsichord:[[1,.68,.34,.15,.32,.24,.08,.14,.11,.04,.1],.002,9,.06,.045],
  organ:[[1,.68,.15,.54,.02,.21,0,.12],.018,2,.88,.09],
  strings:[[1,.57,.46,.31,.24,.16,.13,.11,.08],.085,2,.7,.19],
  pizzicato:[[1,.38,.24,.06,.08],.003,17,0,.05],
  brass:[[1,.95,.74,.57,.29,.13,.07],.032,7,.58,.065],
  reed:[[1,.08,.79,.05,.34,.02,.12],.012,6,.62,.06],
  guitar:[[1,.4,.84,.24,.46,.14,.31,.08,.18,.09,.13],.004,6,.43,.06],
  bass:[[1,.44,.23,.15,.08,.04],.004,8,.46,.027],
  celesta:[[1,.09,.04,.32,0,0,.15],.002,5,.02,.17],
  bell:[[1,.52,.08,.05,.39,0,0,.23,0,.14],.003,2,.04,.32],
  saw:[Array.from({length:16},(_,i)=>1/(i+1)),.008,6,.52,.04],
  square:[[1,0,.333,0,.2,0,.143,0,.111],.005,4,.57,.035],
  flute:[[1,.22,.075,.025],.018,4,.68,.08],
  choir:[[.53,.15,1,.36,.08,.23],.12,3,.66,.22]
 }
 const drums=['kick','snare','hat','open','crash','ride','tom','timpani','roll']
 function arrangement(s,check){
  const range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
  const pitch=name=>{
   const m=/^([A-G])([#b]?)([1-7])$/.exec(name)
   check(m,'pitch '+name)
   return 12*(1+Number(m[3]))+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)
  }
  check(Array.isArray(s.tracks)&&s.tracks.length>0&&s.tracks.length<=24,'tracks')
  check(Number.isInteger(s.measures)&&range(s.measures,1,256),'measures')
  const grid=Array.from({length:16*s.measures},()=>[])
  const tracks=s.tracks.map((raw,i)=>{
   const t={volume:.6,pan:0,send:.12,vibrato:0,minIntensity:0,quiet:raw?.instrument==='drums'?1:4,...raw}
   const kit=t.instrument==='drums',label='tracks['+i+']'
   check(typeof t.instrument==='string'&&(kit||Object.hasOwn(instruments,t.instrument)),label+'.instrument')
   for(const k of ['volume','send','minIntensity'])check(range(t[k],0,1),label+'.'+k)
   check(range(t.pan,-1,1)&&range(t.vibrato,0,80)&&Number.isInteger(t.quiet)&&range(t.quiet,1,4),label+' mix')
   check(Array.isArray(t.bars)&&t.bars.length===s.measures,label+'.bars')
   t.bars.forEach((name,bar)=>{
    if(name==='-')return
    const line=s.patterns?.[name],where=label+' bar '+(bar+1)+' '+name
    check(typeof name==='string'&&typeof line==='string',where)
    let pos=0
    for(const token of line.trim().split(/\s+/)){
     const m=/^([^/@]+)(?:\/(\d+))?(?:@(\d+))?$/.exec(token)
     check(m,where+' '+token)
     const length=Number(m[2]??1),velocity=Number(m[3]??85)
     check(length>0&&pos+length<=16&&range(velocity,1,100),where+' '+token)
     if(m[1]!=='.')for(const part of m[1].split('+')){
      const notes=part.split('~')
      check(kit?drums.includes(part):notes.length<=2,where+' '+part)
      const slot=grid[bar*16+pos]
      check(slot.length<32,where+' simultaneous notes')
      slot.push({track:i,note:kit?part:pitch(notes[0]),to:notes[1]!==undefined?pitch(notes[1]):null,length,velocity:velocity/100})
     }
     pos+=length
    }
    check(pos===16,where+' length '+pos)
   })
   const angle=(t.pan+1)*Math.PI/4
   return {...t,left:Math.cos(angle),right:Math.sin(angle)}
  })
  check(grid.some(slot=>slot.length),'empty arrangement')
  return {...s,tracks,grid,duration:s.measures*240/s.bpm}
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
  if(s.version===2)return arrangement(s,check)
  check(s.version===undefined||s.version===1,'version')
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
 // V2 renders a sixteenth at a time. Live playback and WAV export share the mixer.
 function percussion(name,rate){
  const [duration,f0,drop,noise,decay]={
   kick:[.36,48,115,0,10],snare:[.24,182,74,.68,15],hat:[.065,0,0,1,48],
   open:[.32,0,0,1,10],crash:[1.3,0,0,1,3.6],ride:[.48,3210,0,.84,7],
   tom:[.36,104,70,.09,9],timpani:[.85,73,38,.055,4],roll:[.4,186,46,.7,28]
  }[name]
  const pcm=new Float32Array(Math.ceil(duration*rate))
  let seed=471,prev=0,phase=0
  for(let i=0;i<pcm.length;i++){
   const t=i/rate,age=name==='roll'?t%.05:t
   seed=seed*16807%2147483647
   const white=seed/1073741824-1,hiss=noise>.8?(white-prev)*.44:white
   prev=white
   phase+=2*Math.PI*(f0+drop*Math.exp(-age*37))/rate
   pcm[i]=((1-noise)*Math.sin(phase)+noise*hiss)*Math.exp(-decay*age)*
    Math.min(1,age*700,(duration-t)*90)*(noise>.8?.58:1)
  }
  return pcm
 }
 function createMixer(song,rate){
  const unit=15/song.bpm,tables=new Map(),kit=new Map(),active=[]
  // Separate feedback delays diffuse the per-track room sends.
  const room=[.031,.043,.059,.071].map(t=>new Float32Array(Math.ceil(rate*t)))
  let cursor=0
  function start(event,quiet){
   const t=song.tracks[event.track],id=t.instrument
   const level=t.volume*event.velocity*(quiet>=3?.52:1)
   if(!level)return
   if(active.length>=48)active.shift()
   const v={t,level,pos:0,phase:0}
   if(id==='drums'){
    if(!kit.has(event.note))kit.set(event.note,percussion(event.note,rate))
    v.pcm=kit.get(event.note)
    v.end=v.pcm.length
   }else{
    const [partials,attack,decay,sustain,release]=instruments[id]
    const frequency=n=>440*2**((n-69)/12)
    const hz=frequency(event.note),target=frequency(event.to??event.note)
    const count=Math.min(partials.length,Math.max(1,Math.floor(rate*.46/Math.max(hz,target))))
    const key=id+count
    if(!tables.has(key)){
     const wave=new Float32Array(2048)
     let peak=0
     for(let i=0;i<wave.length;i++){
      for(let k=0;k<count;k++)wave[i]+=partials[k]*Math.sin(2*Math.PI*(k+1)*i/wave.length)
      peak=Math.max(peak,Math.abs(wave[i]))
     }
     tables.set(key,wave.map(x=>x/peak))
    }
    const gate=Math.round(event.length*unit*rate*.94)
    Object.assign(v,{wave:tables.get(key),inc:hz*2048/rate,slide:(target-hz)*2048/rate,
     bell:id==='bell'||id==='celesta',ensemble:id==='strings'||id==='choir',
     gate,end:gate+Math.round(release*rate),attack:Math.min(gate*.8,attack*rate),
     decay:Math.exp(-decay/rate),env:1,sustain})
   }
   active.push(v)
  }
  function block(step,left,right,offset,size,quiet,intensity){
   for(const e of song.grid[step%song.grid.length]){
    const t=song.tracks[e.track]
    if(quiet<t.quiet&&intensity>=t.minIntensity)start(e,quiet)
   }
   const send=new Float32Array(size)
   for(let j=active.length-1;j>=0;j--){
    const v=active[j],t=v.t
    const n=Math.min(size,v.end-v.pos)
    for(let i=0;i<n;i++){
     const age=v.pos++
     let x
     if(v.pcm)x=v.pcm[age]
     else{
      const a=v.phase|0,f=v.phase-a
      x=v.wave[a&2047]*(1-f)+v.wave[(a+1)&2047]*f
      if(v.bell)x=.78*x+.22*Math.sin(v.phase*2.71*Math.PI/1024)*v.env
      if(v.ensemble)x=.6*x+.4*v.wave[Math.floor(v.phase*1.005)&2047]
      if(t.instrument==='guitar')x=Math.tanh(2.8*x)
      const envelope=age<v.attack?age/v.attack:v.sustain+(1-v.sustain)*v.env
      if(age>=v.attack)v.env*=v.decay
      x*=envelope*Math.min(1,(v.end-age)/(v.end-v.gate))
      const bend=t.vibrato?1+t.vibrato*.000578*Math.sin(33*age/rate):1
      v.phase+=(v.inc+v.slide*Math.min(1,age/v.gate))*bend
     }
     x*=v.level
     left[offset+i]+=x*t.left
     right[offset+i]+=x*t.right
     send[i]+=x*t.send
    }
    if(v.pos===v.end)active.splice(j,1)
   }
   for(let i=0;i<size;i++,cursor++){
    for(let j=0;j<room.length;j++){
     const delay=room[j],k=cursor%delay.length
     const wet=delay[k]
     delay[k]=send[i]+wet*.62
     if(j%2)right[offset+i]+=wet*.26
     else left[offset+i]+=wet*.26
    }
    left[offset+i]=Math.tanh(left[offset+i]*.24)
    right[offset+i]=Math.tanh(right[offset+i]*.24)
   }
  }
  return block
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
   // A muted backing part has no envelope. Web Audio forbids exponential ramps to zero.
   if(level===0)return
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
   const bus=gain(song.version===2?duck:output,0)
   if(song.version!==2)bus.connect(echo)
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
    const multi=part.song.version===2,unit=(multi?15:30)/part.song.bpm
    // Skip missed beats after a tab suspension or a long frame.
    const next=Math.ceil((now-part.start)/unit)
    if(next>part.step){part.step=next;part.mix=null}
    while(part.start+part.step*unit<Math.min(now+lookahead,part.until??Infinity)){
     const at=part.start+part.step*unit
     if(multi){
      const rate=ctx.sampleRate
      const size=Math.round((part.step+1)*unit*rate)-Math.round(part.step*unit*rate)
      const buffer=ctx.createBuffer(2,size,rate),source=ctx.createBufferSource()
      part.mix??=createMixer(part.song,rate)
      part.mix(part.step,buffer.getChannelData(0),buffer.getChannelData(1),0,size,rest,pressure)
      source.buffer=buffer;source.connect(part.bus)
      source.start(part.start+Math.round(part.step*unit*rate)/rate)
     }else phrase(part.song,part.step,at,part.bus,rest,pressure)
     part.step++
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
 function stereo(song,seconds=song.duration,rate=44100){
  if(song.version!==2||!Number.isFinite(seconds)||seconds<=0||!Number.isInteger(rate)||rate<16000||rate>96000)
   throw Error('Invalid stereo render settings')
  const size=Math.ceil(seconds*rate),left=new Float32Array(size),right=new Float32Array(size)
  const mix=createMixer(song,rate)
  for(let step=0,pos=0;pos<size;step++){
   const end=Math.min(size,Math.round((step+1)*15/song.bpm*rate))
   mix(step,left,right,pos,end-pos,0,1)
   pos=end
  }
  return [left,right]
 }
 async function render(catalog,key,seconds=catalog.get(key).duration,rate=24000){
  const song=catalog.get(key)
  if(song.version===2){
   const channels=stereo(song,seconds,rate)
   const buffer=new AudioBuffer({length:channels[0].length,numberOfChannels:2,sampleRate:rate})
   channels.forEach((data,i)=>buffer.copyToChannel(data,i))
   return buffer
  }
  const context=new OfflineAudioContext(1,Math.ceil(seconds*rate),rate)
  return createPlayer(catalog,context).render(key,seconds)
 }
 return {compile,register,createPlayer,render,stereo}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=ChipMusic
