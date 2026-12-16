const fs=require('fs')
module.exports=async({call,run,shot,wait})=>{
 for(let i=0;i<60;i++){
  const ready=await call('Runtime.evaluate',{expression:"document.readyState==='complete'&&!document.getElementById('boot')"})
  if(ready.result.value)break
  await wait(100)
 }
 await run(`window.musicErrors=[]
 window.addEventListener('error',e=>musicErrors.push(e.message))
 for(const s of chipScores)if(s.chords.length!==s.bars.length||s.bars.some(bar=>!/^[1-9.\\-]{8}$/.test(bar)))throw Error('score '+s.name)
 document.querySelector('#soundButton').scrollIntoView()
 `)
 const r=(await call('Runtime.evaluate',{expression:"$('soundButton').getBoundingClientRect().toJSON()",returnByValue:true})).result.value
 for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:r.x+12,y:r.y+12,button:'left',clickCount:1})
 await wait(300)
 await run(`if(gameMusic.current!==1)throw Error('home')
 $('listenRoom').click()
 const release=${process.argv.includes('--single')}
 if(document.querySelectorAll('[data-song]:enabled').length!==(release?2:12))throw Error('locked')
 if(!release){
  for(const item of document.querySelectorAll('[data-song]')){
   item.click()
   if(gameMusic.current!==Number(item.dataset.song))throw Error('preview '+item.dataset.song)
  }
  if(p.wins.length||loadGame().wins.length)throw Error('preview modified save')
 }
 closePage()
 p.wins=[9,19,29,39,49];showPage(8)
 if(document.querySelectorAll('[data-song]:enabled').length!==12)throw Error('unlocked')
 document.querySelector('[data-song="8"]').click()
 if(gameMusic.current!==8)throw Error('preview')
 'collection OK'`)
 await wait(700)
 await shot('jukebox')
 await run("$('pauseRecord').click()")
 await wait(150)
 await run("window.frozen=[gameMusic.elapsed,$('vinyl').style.transform,$('recordProgress').value]")
 await wait(360)
 await run(`if(!gameMusic.paused||gameMusic.elapsed!==frozen[0]||$('vinyl').style.transform!==frozen[1]||$('recordProgress').value!==frozen[2])throw Error('pause')
 if(!$('recordProgress').matches('progress')||modal.querySelector('input[type=range]'))throw Error('seek')
 $('pauseRecord').click()`)
 await wait(320)
 await run("if(gameMusic.paused||gameMusic.elapsed<=frozen[0]||gameMusic.elapsed>frozen[0]+.6)throw Error('resume');'pause OK'")
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3})
 await call('Emulation.setDeviceMetricsOverride',{width:667,height:320,deviceScaleFactor:1,mobile:true})
 await wait(160);await shot('jukebox-phone')
 await run(`$('pauseRecord').click();closePage()`)
 await wait(160)
 await run(`if(gameMusic.current!==1)throw Error('return')
 const dateNow=Date.now
 try{
  const start=dateNow()
  for(const [minutes,level] of [[0,0],[3,1],[5,2],[10,3]]){
   Date.now=()=>start+minutes*60000
   if(gameMusic.rest!==level)throw Error('idle '+minutes)
  }
  gameMusic.configure({relax:false})
  if(gameMusic.rest)throw Error('relax toggle')
  gameMusic.configure({relax:true})
 }finally{Date.now=dateNow}
 for(let a=0;a<5;a++){
  const g={n:a*10+9,hp:100,sent:670,total:1000,units:[],leakTypes:{},boss:0}
  gameMusic.update(g,5)
  if(gameMusic.current!==2+a*2)throw Error('chapter')
  g.sent=681;gameMusic.update(g,5)
  if(gameMusic.current!==3+a*2)throw Error('boss')
  g.boss=1;gameMusic.update(g,5)
  if(gameMusic.current!==2+a*2)throw Error('return to stage')
 }
 gameMusic.update(null)
 'five boss transitions OK'`)
 await wait(1200)
 await run("if(musicErrors.length)throw Error(musicErrors.join());'no runtime errors'")
 // Exercise the same synthesizer in an offline context, including all twelve instrument arrangements.
 const code=fs.readFileSync('ui/music.js','utf8')
 const engine=code.slice(code.indexOf(' let ctx,'),code.indexOf(' function fadeOut')).replace('new (window.AudioContext||window.webkitAudioContext)()', 'new OfflineAudioContext(1,Math.ceil(seconds*rate),rate)')
 const result=await call('Runtime.evaluate',{expression:`(async()=>{
  const chunks=[]
  for(const song of chipScores){
   const rate=24000,seconds=song.id===1?32:5
   ${engine}
   output=init();volume.gain.value=1
   const bus=gain(output);bus.connect(echo)
   for(let j=0;j*30/song.bpm<seconds;j++)phrase(song,j,j*30/song.bpm,bus,0,.65)
   const samples=(await ctx.startRendering()).getChannelData(0)
   const peak=samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
   if(!(peak>.05&&peak<1))throw Error(song.name+' peak '+peak)
   if(song.id===1){
    const pcm=new Int16Array(samples.length)
    samples.forEach((x,i)=>pcm[i]=x*27000*Math.min(1,(samples.length-i)/24000))
    const raw=new Uint8Array(pcm.buffer)
    for(let i=0;i<raw.length;i+=12000)chunks.push(btoa(String.fromCharCode(...raw.subarray(i,i+12000))))
   }
  }
  return chunks
 })()`,returnByValue:true,awaitPromise:true})
 if(result.exceptionDetails)throw Error(result.exceptionDetails.exception.description)
 console.log('12 offline scores OK')
 if(process.argv.includes('--preview')){
  const pcm=Buffer.concat(result.result.value.map(s=>Buffer.from(s,'base64')))
  const header=Buffer.from('524946460000000057415645666d74201000000001000100c05d000080bb0000020010006461746100000000','hex')
  header.writeUInt32LE(pcm.length+36,4);header.writeUInt32LE(pcm.length,40)
  fs.writeFileSync('spin/远方的灯火.wav',Buffer.concat([header,pcm]))
 }
}