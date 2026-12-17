const fs=require('fs')
module.exports=async({call,run,shot,wait})=>{
 for(let i=0;i<60;i++){
  const ready=await call('Runtime.evaluate',{expression:"document.readyState==='complete'&&!document.getElementById('boot')"})
  if(ready.result.value)break
  await wait(100)
 }
 await run(`window.musicErrors=[]
 window.addEventListener('error',e=>musicErrors.push(e.message))
 for(const s of chipScores)if(s.chords.length!==s.bars.length||s.bars.some(bar=>!/^[0-9.\\-]{8}$/.test(bar)))throw Error('score '+s.name)
 document.querySelector('#soundButton').scrollIntoView()
 `)
 // Activate from a browser user gesture without depending on viewport resize timing.
 await call('Runtime.evaluate',{expression:"$('soundButton').click()",userGesture:true})
 for(let i=0;i<50;i++){
  const ready=await call('Runtime.evaluate',{expression:'gameMusic.current===gameMusic.formation(1)'})
  if(ready.result.value)break
  await wait(100)
 }
 await run(`if(gameMusic.current!==gameMusic.formation(1))throw Error('formation theme')
 $('listenRoom').click()
 const release=${process.argv.includes('--single')}
 if(document.querySelectorAll('[data-song]:enabled').length!==chipScores.filter(s=>!release||!s.unlockAfter).length)throw Error('locked')
 const tabs=[...document.querySelectorAll('.albumTab')]
 if(tabs.length!==6||tabs.filter(t=>!t.nextElementSibling.inert).length!==1)throw Error('album layout')
 for(const tab of tabs){
  const sheet=tab.nextElementSibling,items=[...sheet.querySelectorAll('[data-song]')]
  const collected=items.filter(item=>!chipScores[item.dataset.song].unlockAfter).length
  if(!tab.textContent.includes(collected+' / '+items.length))throw Error('album counts')
  if(items.some(item=>'album-'+chipScores[item.dataset.song].album!==sheet.id))throw Error('album membership')
 }
 const playingBeforeFold=gameMusic.preview
  const openTab=tabs.find(t=>!t.nextElementSibling.inert)
  openTab.click()
  if(!openTab.nextElementSibling.inert||gameMusic.preview!==playingBeforeFold)throw Error('collapse changed playback')
  openTab.click()
 if(!release){
  for(const item of document.querySelectorAll('[data-song]')){
   item.click()
   if(gameMusic.current!==Number(item.dataset.song))throw Error('preview '+item.dataset.song)
  }
  if(p.wins.length||loadGame().wins.length)throw Error('preview modified save')
 }
 closePage()
 p.wins=Array.from({length:50},(_,i)=>i);showPage(8)
 if(document.querySelectorAll('[data-song]:enabled').length!==chipScores.length)throw Error('unlocked')
 for(const s of chipScores){
  const item=document.querySelector('[data-song="'+s.id+'"]')
  item.click()
  if(gameMusic.current!==s.id||$('recordName').textContent!==s.name||document.querySelector('#vinyl path').getAttribute('d')!==s.cover.paths[0].d)throw Error('song '+s.key)
 }
 const testSong=chipScores.find(s=>s.scene==='chapter-4')
 document.querySelector('[data-song="'+testSong.id+'"]').click()
 if(gameMusic.current!==testSong.id||document.querySelector('#vinyl path').getAttribute('d')!==testSong.cover.paths[0].d)throw Error('preview')
 for(const tab of document.querySelectorAll('.albumTab')){
  if(!tab.textContent.includes('已集齐'))throw Error('complete album')
  if(tab.nextElementSibling.id!=='album-chapter-4')toggleAlbum(tab,false)
 }
 $('records').scrollTop=0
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
 await wait(160)
 await run(`const tab4=$('album-chapter-4').previousElementSibling
 if(tab4.clientHeight<36||tab4.scrollHeight>tab4.clientHeight+1)throw Error('clipped album')
 tab4.click()`)
 await wait(600)
 await run("if($('album-chapter-4').offsetHeight)throw Error('roll up');tab4.click()")
 await wait(700)
 await run(`const list=$('records'),sheet=$('album-chapter-4'),tab=sheet.previousElementSibling
 const box=list.getBoundingClientRect(),head=tab.getBoundingClientRect(),body=sheet.getBoundingClientRect()
 if(head.bottom>box.bottom+2||body.top<box.top-2||(body.bottom>box.bottom+2&&Math.abs(head.top-box.top)>2))throw Error('album overflow')
 'phone albums OK'`)
 await shot('jukebox-phone')
 await run(`$('pauseRecord').click();closePage()`)
 await wait(160)
 await run(`if(gameMusic.current!==gameMusic.formation(1))throw Error('return')
 showPage(0)
 if(gameMusic.current!==gameMusic.home)throw Error('main menu')
 closePage()
 if(gameMusic.current!==gameMusic.formation(1))throw Error('leave menu')
 for(let a=1;a<=5;a++){
  selectMap((a-1)*10)
  if(chipScores[gameMusic.current].scene!=='formation-'+a)throw Error('formation '+a)
 }
 selectMap(0)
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
  if(chipScores[gameMusic.current].scene!=='chapter-'+(a+1))throw Error('chapter')
  g.sent=681;gameMusic.update(g,5)
  if(chipScores[gameMusic.current].scene!=='boss-'+(a+1))throw Error('boss')
  g.boss=1;gameMusic.update(g,5)
  if(chipScores[gameMusic.current].scene!=='chapter-'+(a+1))throw Error('return to stage')
 }
 gameMusic.update(null,1,false,'formation-1')
 'five boss transitions OK'`)
 await wait(1200)
 await run("if(musicErrors.length)throw Error(musicErrors.join());'no runtime errors'")
 await run(`const ending=chipScores.find(s=>s.scene==='ending')
 p.wins=[];p.level=lastLevel
 if(recordCollected(ending.id))throw Error('premature ending unlock')
 for(const [stage,win,manual] of [[lastLevel-1,true,false],[lastLevel,false,false],[lastLevel,false,true],[lastLevel,true,false]]){
  p.level=stage
  b=battle(p,stage,[])
  Object.assign(b,{win,done:true,hp:win?100:0,kills:win?b.total:0,time:155})
  finish(manual)
  const finale=win&&stage===lastLevel&&!manual
  if((gameMusic.current===ending.id)!==finale||recordCollected(ending.id)!==finale||resultDialog.textContent.includes(ending.name)!==finale)throw Error('ending trigger '+stage)
  confirmResult('stay')
  if(gameMusic.current!==gameMusic.formation(5))throw Error('ending exit')
 }
 'ending settlement and unlock OK'`)
 const endingPreview=process.argv.includes('--ending')
 const result=await call('Runtime.evaluate',{expression:`(async()=>{
  const chunks=[]
  for(const song of chipScores){
   const exportSong=song.scene==='${endingPreview?'ending':'home'}'
   const seconds=song.scene==='ending'?song.duration:exportSong?32:5
   const samples=(await ChipMusic.render(chipLibrary,song.key,seconds)).getChannelData(0)
   const peak=samples.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
   if(!(peak>.05&&peak<1))throw Error(song.name+' peak '+peak)
   if(exportSong){
    const pcm=new Int16Array(samples.length)
    samples.forEach((x,i)=>pcm[i]=x*27000*Math.min(1,(samples.length-i)/24000))
    const raw=new Uint8Array(pcm.buffer)
    for(let i=0;i<raw.length;i+=12000)chunks.push(btoa(String.fromCharCode(...raw.subarray(i,i+12000))))
   }
  }
  return {chunks,title:chipScores.find(s=>s.scene==='${endingPreview?'ending':'home'}')?.name}
 })()`,returnByValue:true,awaitPromise:true})
 if(result.exceptionDetails)throw Error(result.exceptionDetails.exception.description)
 console.log('All offline scores OK')
 if(process.argv.includes('--preview')){
  const {chunks,title}=result.result.value
  const pcm=Buffer.concat(chunks.map(s=>Buffer.from(s,'base64')))
  const header=Buffer.from('524946460000000057415645666d74201000000001000100c05d000080bb0000020010006461746100000000','hex')
  header.writeUInt32LE(pcm.length+36,4);header.writeUInt32LE(pcm.length,40)
  fs.writeFileSync('spin/'+(title||'布阵曲').replace(/[\\/:*?"<>|]/g,'')+'.wav',Buffer.concat([header,pcm]))
 }
}
