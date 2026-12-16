module.exports=async({call,run,shot,wait})=>{
 await run(`window.played=[]
 const originalStart=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  played.push(this)
  return originalStart.apply(this,args)
 }`)
 const click=async selector=>{
  const {result}=await call('Runtime.evaluate',{expression:"document.querySelector('"+selector+"').getBoundingClientRect().toJSON()",returnByValue:true})
  const {x,y,width,height}=result.value
  for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:x+width/2,y:y+height/2,button:'left',clickCount:1})
 }
 await click('#soundButton')
 await wait(180)
 await shot('audio')
 await run(`if(!$('audioSettings').open||played[0]?.context.state!=='running')throw Error('activation')
 for(const button of document.querySelectorAll('[data-cue]'))button.click()
 if(played.length<12)throw Error('previews')
 for(const s of played){
 const pcm=s.buffer.getChannelData(0)
 if(!pcm.every(Number.isFinite)||!pcm.some(x=>Math.abs(x)>.03))throw Error('empty audio')
 }
 $('audioSettings').querySelector('[name=mute]').click()
 const oldCount=played.length
 gameAudio.cue('win')
 if(oldCount!==played.length)throw Error('mute')
 'preview and mute OK'`)
 await call('Page.reload');await wait(750)
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:3})
 await call('Emulation.setDeviceMetricsOverride',{width:667,height:320,deviceScaleFactor:1,mobile:true})
 await wait(160)
 await run("toggleDrawer('nav')")
 await click('#soundButton');await wait(150)
 await shot('audio-phone')
 await run(`const mute=$('audioSettings').querySelector('[name=mute]')
 if(!mute?.checked||!$('audioSettings').open)throw Error('persist')
 mute.click();$('audioSettings').close()
 window.started=[]
 const original=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){started.push(this);return original.apply(this,args)}
 for(let j=0;j<100;j++)for(let i=0;i<10;i++)gameAudio.sound(i)
 if(started.length!==10)throw Error('throttling '+started.length)
 '1000 events -> '+started.length`)
 await run(`const check=battle(fresh(),0,[8,9].map(i=>({i,x:35,y:routes[0][0][1]})))
 check.sent=0;spawn(check,2)
 for(const u of check.units)Object.assign(u,{type:0,v:0,hp:1e8,max:1e8,off:0})
 const cues=[]
 check.sound=k=>cues.push(k)
 check.venom=2;check.hitsNeeded=1
 check.guns[0].ready=0
 for(let i=0;i<8;i++)step(check,.05,true)
 if(!cues.includes(8)||cues.includes('crash')||cues.filter(x=>x==='execute').length!==1)throw Error('execution '+cues)
 for(let i=0;i<13;i++)step(check,.05,true)
 if(!cues.includes('crash'))throw Error('impact '+cues)
 cues`)
}