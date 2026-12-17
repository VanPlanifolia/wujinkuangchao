const gameAudio=(()=>{
 const defaults={master:65,music:36,relax:true,attack:60,ui:65,mute:false,spatial:true,backgroundMusic:true,backgroundAttack:false,backgroundVolume:70}
 const prefs={...defaults},storage='realm.audio'
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  for(const k in defaults)if(typeof saved?.[k]===typeof defaults[k])
   prefs[k]=typeof defaults[k]==='boolean'?saved[k]:Math.max(0,Math.min(100,saved[k]))
 }catch{}
 const dialog=document.createElement('dialog')
 dialog.id='audioSettings'
 dialog.setAttribute('aria-label','音效设置')
 document.body.append(dialog)
 const cache=new Map(),active=new Set(),last=new Map()
 let ctx,master,attack,ui,duck,previewTimer,broken=false,nextAward=0
 function apply(){
  gameMusic.configure(prefs)
  if(!ctx)return
  const time=ctx.currentTime
  master.gain.setTargetAtTime(prefs.mute?0:prefs.master/100,time,.012)
  attack.gain.setTargetAtTime(document.hidden&&!prefs.backgroundAttack?0:prefs.attack/100,time,.012)
  ui.gain.setTargetAtTime(document.hidden?0:prefs.ui/100,time,.012)
 }
 function unlock(){
  if(broken||document.hidden||prefs.mute)return
  try{
   gameMusic.unlock()
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    const compressor=ctx.createDynamicsCompressor()
    compressor.threshold.value=-14
    compressor.ratio.value=6
    master=ctx.createGain()
    attack=ctx.createGain()
    ui=ctx.createGain()
    duck=ctx.createGain()
    duck.connect(attack)
    attack.connect(master);ui.connect(master)
    master.connect(compressor).connect(ctx.destination)
    apply()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{broken=true;ctx=null}
 }
 function stop(){
  clearTimeout(previewTimer)
  for(const source of active)source.stop()
  active.clear();last.clear();nextAward=0
 }
 function play(key,x,y,interfaceCue=false,preview=false){
  if(!ctx||prefs.mute||!prefs.master||!(interfaceCue?prefs.ui:prefs.attack))return
  if(document.hidden&&(interfaceCue||preview||!prefs.backgroundAttack))return
  if(dialog.open&&!document.hidden&&!interfaceCue&&!preview)return
  const hero=['crash','execute','mist',8,9].includes(key)
  const important=hero||interfaceCue||preview
  const mobile=phoneView.matches,limit=mobile?16:32,now=ctx.currentTime
  const gap=interfaceCue?.045:hero?.16:mobile?.1:.065
  const award=interfaceCue&&typeof key==='string'&&key.startsWith('achievement:')
  if(!award&&(now-(last.get(key)??-1)<gap||active.size>=limit-(important?0:4)))return
  last.set(key,now)
  if(!cache.has(key))cache.set(key,synthCue(ctx,key))
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=cache.get(key)
  source.playbackRate.value=interfaceCue?1:1+(Math.random()-.5)*.12
  let pan=0,volume=1
  if(x!=null){
   pan=2*(x-view.x)*view.z/bg.width-1
   const vertical=2*(y-view.y)*view.z/bg.height-1
   if(Math.max(Math.abs(pan),Math.abs(vertical))>1)volume=hero?.6:.25
  }
  gain.gain.value=volume
  source.connect(gain)
  const bus=interfaceCue?ui:hero?attack:duck
  if(prefs.spatial&&pan&&ctx.createStereoPanner){
   const stereo=ctx.createStereoPanner()
   stereo.pan.value=Math.max(-.8,Math.min(.8,pan*.8))
   gain.connect(stereo).connect(bus)
  }else gain.connect(bus)
  if(key==='crash'||key==='execute')gameMusic.accent()
  if(key==='crash'){
   duck.gain.cancelScheduledValues(now)
   duck.gain.setValueAtTime(.28,now)
   duck.gain.linearRampToValueAtTime(1,now+.58)
  }
  source.onended=()=>active.delete(source)
  active.add(source)
  if(award){
   const at=Math.max(now+.04,nextAward)
   source.start(at)
   nextAward=at+source.buffer.duration
  }else source.start()
 }
 function sound(...args){
  if(broken)return
  try{play(...args)}catch{broken=true}
 }
 function cue(key){sound(key,null,null,true)}
 function savePrefs(){
  try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{}
  if(prefs.mute)stop()
  else unlock()
  apply()
 }
 function render(){
  dialog.innerHTML='<div class="row"><h3>声音</h3><button id="listenRoom">♫ 音乐收藏室</button><button onclick="this.closest(\'dialog\').close()">完成</button></div>'+
   Object.entries({master:'主音量',attack:'防御塔',ui:'界面',music:'音乐'}).map(([k,title])=>
    '<label>'+title+'<input type="range" min="0" max="100" value="'+prefs[k]+'" name="'+k+'"><output>'+prefs[k]+'%</output></label>').join('')+
   '<div class="row"><label><input type="checkbox" name="mute" '+(prefs.mute?'checked':'')+'>全部静音</label><label><input type="checkbox" name="spatial" '+(prefs.spatial?'checked':'')+'>左右声道定位</label><button id="audioReset">恢复默认</button></div>'+
   '<label class="idleMusic"><input type="checkbox" name="relax" '+(prefs.relax?'checked':'')+'>挂机舒缓 · 3 / 5 / 10 分钟逐步精简伴奏</label>'+
   '<div class="backgroundSound"><div class="row">'+
    '<label><input type="checkbox" name="backgroundMusic" '+(prefs.backgroundMusic?'checked':'')+'>后台播放音乐</label>'+
    '<label><input type="checkbox" name="backgroundAttack" '+(prefs.backgroundAttack?'checked':'')+'>后台播放战斗音效</label></div>'+
    '<label>后台音乐音量<input type="range" name="backgroundVolume" min="0" max="100" value="'+prefs.backgroundVolume+'" '+(prefs.backgroundMusic?'':'disabled')+'><output>'+prefs.backgroundVolume+'%</output></label>'+
    '<small>按前台音乐音量的比例播放，后台界面音效始终静音。</small></div>'+
   '<hr><b>防御塔试听</b><div class="audition">'+towers.map((t,i)=>'<button data-cue="'+i+'">'+t[0]+'</button>').join('')+'<button data-cue="execute">处决</button></div>'+
   '<small>'+(broken?'当前浏览器无法播放音效':'所有存档共用声音设置')+'</small>'
 }
 dialog.oninput=e=>{
  const el=e.target
  if(el.type==='range'){
   prefs[el.name]=el.valueAsNumber
   el.nextElementSibling.textContent=el.value+'%'
  }else prefs[el.name]=el.checked
  if(el.name==='backgroundMusic')dialog.querySelector('[name=backgroundVolume]').disabled=!el.checked
  savePrefs()
 }
 dialog.onclick=e=>{
  if(e.target.id==='listenRoom'){stop();dialog.close();showPage(8);return}
  const id=e.target.dataset.cue
  if(id!==undefined){
   stop()
   const key=id==='execute'?id:+id
   sound(key,null,null,false,true)
   const impact={1:['lava',400],5:['slime',300],8:['crash',900],9:['mist',300]}[key]
   if(impact)previewTimer=setTimeout(()=>sound(impact[0],null,null,false,true),impact[1])
  }
  if(e.target.id==='audioReset'){Object.assign(prefs,defaults);savePrefs();render();cue('upgrade')}
 }
 dialog.onclose=()=>clearTimeout(previewTimer)
 for(const event of ['pointerdown','keydown','touchend'])document.addEventListener(event,unlock,{capture:true,passive:true})
 document.addEventListener('click',e=>{
  if(e.target.closest('button:not([disabled])')&&!dialog.contains(e.target))cue('tap')
 },true)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   clearTimeout(previewTimer)
   if(!prefs.backgroundAttack||dialog.open)stop()
  }
  apply()
 })
 return {sound,cue,get backgroundAttack(){return prefs.backgroundAttack&&!prefs.mute&&prefs.master>0&&prefs.attack>0},open(){unlock();stop();render();dialog.showModal()}}
})()
