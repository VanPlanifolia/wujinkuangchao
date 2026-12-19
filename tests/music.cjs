const fs=require('fs')
module.exports=async({call,run,shot,wait})=>{
 for(let i=0;i<60;i++){
  const ready=await call('Runtime.evaluate',{expression:"document.readyState==='complete'&&!document.getElementById('boot')"})
  if(ready.result.value)break
  await wait(100)
 }
 await run(`window.musicErrors=[]
 window.addEventListener('error',e=>musicErrors.push(e.message))
 for(const s of chipScores){
  if(s.version===2){
   if(s.grid.length!==s.measures*16||s.tracks.some(t=>t.bars.length!==s.measures))throw Error('multitrack '+s.name)
  }else if(s.chords.length!==s.bars.length||s.bars.some(bar=>!/^[0-9.\\-]{8}$/.test(bar)))throw Error('score '+s.name)
 }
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
 const finale=chipScores.find(s=>s.scene==='boss-5')
 if(finale.version!==2||finale.key!=='siegebreaker-finale')throw Error('finale binding')
 document.querySelector('[data-song="'+finale.id+'"]').click()
 const finaleStart=gameMusic.elapsed
 'multitrack selected'`)
 await wait(750)
 await run(`if(gameMusic.current!==finale.id||gameMusic.elapsed<=finaleStart)throw Error('multitrack stalled')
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
 await run(`switchSlot(2,true)
 if(activeSlot!==2)throw Error('test slot')
 checkpointAction(false)
 showPage(8)
 const tapDisc=()=>$('discButton').click()
 const secretOpen=()=>$('discSecret').open
 const oldData=JSON.parse(localStorage.getItem(slotKey(2)))
 delete oldData.achievements;delete oldData.achievementTimes;delete oldData.allMusic
 localStorage.setItem(slotKey(2),JSON.stringify(oldData))
 if(loadGame().achievements.length||Object.keys(loadGame().achievementTimes).length||loadGame().allMusic)throw Error('legacy secret')
 const openAwards=()=>$('tabs').querySelector('[onclick="showPage(9)"]').click()
 openAwards()
 if(!$('achievementCards').querySelector('.locked .achievementDisc svg')||$('achievementCards').textContent.includes('第四面墙'))throw Error('hidden achievement')
 const initialCards=[...$('achievementCards').children]
 if(initialCards.length!==3||modal.querySelector('progress[aria-label="成就进度"]').value!==0||modal.querySelector('progress[aria-label="成就进度"]').max!==3||
  initialCards.filter(card=>card.textContent.includes('尚未发现')).length!==2||
  !initialCards.some(card=>card.textContent.includes('再试一次，再试一次就好……')&&card.textContent.includes('稀有成就 · 未获得'))||
  initialCards.some(card=>card.textContent.includes('喜报')||card.textContent.includes('村口最强勇者')||card.textContent.includes('获取时间')||card.textContent.includes('获取方式')||!card.disabled))throw Error('fresh achievement page')
 showPage(8)
 const oldCue=gameAudio.cue,awardSounds=[]
 gameAudio.cue=k=>{if(k.startsWith('achievement:'))awardSounds.push(k);oldCue(k)}
 try{
  let stamp=0
  performance.now=()=>stamp
  tapDisc();tapDisc();stamp=3001;tapDisc()
  if(secretOpen()||p.achievements.length)throw Error('expired taps')
 }finally{delete performance.now}
 closePage();showPage(8)
 tapDisc();tapDisc()
 if(secretOpen())throw Error('stale taps')
 $('pauseRecord').click();tapDisc()
 if(secretOpen())throw Error('interrupted taps')
 tapDisc();tapDisc()
 const hiddenAt=p.achievementTimes['fourth-wall']
 if(!secretOpen()||!mobs.includes($('guestName').textContent)||!$('awardToast').querySelector('.epic .achievementDisc svg path')||
  !loadGame().achievements.includes('fourth-wall')||!Number.isFinite(hiddenAt)||loadGame().achievementTimes['fourth-wall']!==hiddenAt||p.allMusic)throw Error('discover secret')
 if($('discSecret').scrollHeight>$('discSecret').clientHeight+1)throw Error('secret clipped')
 const secretInput=$('discSecret').querySelector('input')
 const guest=$('discSecret').querySelector('canvas'),guestCtx=guest.getContext('2d')
 const guestFrames=new Set(),drawGuest=guestCtx.drawImage.bind(guestCtx)
 guestCtx.drawImage=(source,x,y,...args)=>{
  if(source===pixelMobs&&y===mobs.indexOf($('guestName').textContent)*28)guestFrames.add(x)
  drawGuest(source,x,y,...args)
 }
 if(document.activeElement!==secretInput||$('discSecret').contains($('awardToast'))||!$('awardToast').matches(':popover-open'))throw Error('toast focus')
 'award shown'`)
 await wait(2150)
 await run(`if(!$('awardToast').hidden||!secretOpen()||document.activeElement!==secretInput)throw Error('toast timeout')
 if(guestFrames.size<2)throw Error('guest animation')
 guestFrames.clear()
 secretInput.value='wrong';secretInput.form.requestSubmit()
 if(p.allMusic||recordCollected(ending.id))throw Error('invalid code')
 if(!secretOpen()||$('discSpeech').textContent!=='哈！'||!secretInput.disabled)throw Error('wrong code reaction')`)
 await wait(1050)
 await run(`if(!secretOpen())throw Error('secret closed early')
 if(guestFrames.size<2)throw Error('guest stopped during reply')`)
 await wait(600)
 await run(`if(secretOpen()||page!==8||!gameMusic.paused)throw Error('wrong code timeout')
 guestFrames.clear();animateBook()
 if(guestFrames.size)throw Error('hidden guest animation')
 delete guestCtx.drawImage
 tapDisc();tapDisc();tapDisc()
 secretInput.value='wrong';secretInput.form.requestSubmit()
 $('discSecret').close();tapDisc();tapDisc();tapDisc()`)
 await wait(1650)
 await run(`if(!secretOpen()||secretInput.disabled||secretInput.value||$('discSpeech').textContent!=='哦不！你不应该来到这里的！')throw Error('stale close timer')
 secretInput.value='music';secretInput.focus()
 'disc secret OK'`)
 for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',text:type==='keyDown'?'\r':'',windowsVirtualKeyCode:13})
 await run(`if(!loadGame().allMusic||p.wins.length||p.open||p.gold||p.cores||!recordCollected(ending.id)||
  document.querySelector('[data-song]:disabled')||!gameMusic.paused)throw Error('music code')
 $('discSecret').close();tapDisc();tapDisc();tapDisc()
 if(!secretOpen()||$('awardToast').childElementCount||p.achievements.length!==1)throw Error('duplicate achievement')
 gameAudio.cue=oldCue
 if(awardSounds.join()!=='achievement:epic')throw Error('award sound')
 $('discSecret').close();openAwards()
 if(page!==9||!$('achievementCards').querySelector('.epic')||$('achievementDetail').open)throw Error('achievement list')
 const shownAt=new Date(hiddenAt),pad=n=>String(n).padStart(2,'0')
 const timeLabel='获取时间：'+shownAt.getFullYear()+'-'+pad(shownAt.getMonth()+1)+'-'+pad(shownAt.getDate())+' '+pad(shownAt.getHours())+':'+pad(shownAt.getMinutes())+':'+pad(shownAt.getSeconds())
 const epicCard=$('achievementCards').querySelector('.epic')
 if(!epicCard||$('achievementCards').firstElementChild!==epicCard||epicCard.querySelector('.achievementTime')?.textContent!==timeLabel||
  $('achievementCards').querySelector('.locked').textContent.includes('获取时间'))throw Error('achievement order and time')
 epicCard.click()
 if(!$('achievementDetail').open||$('awardInfo').querySelector('p').textContent!=='哦不不不不，你怎么知道这里有作弊码！'||
  $('awardInfo').querySelector('.achievementTime')?.textContent!==timeLabel||
  $('awardInfo').querySelector('.achievementMethod')?.textContent!=='获取方式：在音乐收藏室连续点击唱片三次，打开隐藏控制台。')throw Error('achievement detail')
 $('achievementDetail').close()
 closePage();switchSlot(3,true)
 if(p.allMusic||p.achievements.length||Object.keys(p.achievementTimes).length)throw Error('shared unlock')
 switchSlot(2,false)
 if(!p.allMusic||p.achievements.length!==1||p.achievementTimes['fourth-wall']!==hiddenAt)throw Error('lost unlock')
 const savedConfirm=window.confirm
 try{window.confirm=()=>true;checkpointAction(true)}finally{window.confirm=savedConfirm}
 if(p.allMusic||p.achievements.length||Object.keys(p.achievementTimes).length)throw Error('unlock rollback')
 if(musicErrors.length)throw Error(musicErrors.join())
 'music code, achievement and rollback OK'`)
 await run(`(()=>{
 const firstAward=achievementBook.entries.find(x=>x.id==='first-clear')
 if(!firstAward||firstAward.event!=='stage.firstCleared'||firstAward.rank!=='common'||!firstAward.hidden||
  firstAward.title!=='喜报！勇者终于通关了 1-1'||firstAward.description!=='翡翠林地冒险者工会已经颁发『村口最强勇者』称号！至于为什么S/L了好多次，那那....勇者大人一定有他自己的理由！'||
  p.achievements.length||p.wins.length||Object.keys(p.achievementTimes).length)throw Error('first clear setup')
 const lockedPreview=achievementCard({...firstAward,hidden:false},false)
 if(!lockedPreview.disabled||lockedPreview.textContent.includes('详情'))throw Error('locked card action')
 const cues=[],oldCue=gameAudio.cue,realNow=Date.now,t1=1700000100000,t2=t1+60000
 const fmt=stamp=>{const d=new Date(stamp),pad=n=>String(n).padStart(2,'0')
  return '获取时间：'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())}
 const commonCard=()=>$('achievementCards').querySelector('.common')
 gameAudio.cue=k=>{if(String(k).startsWith('achievement:'))cues.push(k);oldCue(k)}
 try{
  Date.now=()=>t1
  b=battle(p,0,[])
  stopRun()
  if(p.achievements.length||Object.keys(p.achievementTimes).length||!p.pendingResult.manual||p.pendingResult.win||$('awardToast').childElementCount)throw Error('first clear on manual stop')
  confirmResult('stay')
  b=battle(p,0,[])
  Object.assign(b,{win:false,done:true,hp:0,kills:100,time:30})
  finish(false)
  if(p.achievements.length||Object.keys(p.achievementTimes).length||$('awardToast').childElementCount||resultDialog.textContent.includes(firstAward.title))throw Error('first clear on defeat')
  confirmResult('stay')
  p.level=1
  b=battle(p,1,[]);b.sent=b.total
  Object.assign(b,{win:true,done:true,hp:100,kills:b.total,time:30})
  finish(false)
  if(p.achievements.includes('first-clear')||cues.length||Object.keys(p.achievementTimes).length||$('awardToast').childElementCount)throw Error('first clear on later stage')
  confirmResult('stay')
  p.level=0
  b=battle(p,0,[]);b.sent=b.total
  Object.assign(b,{win:true,done:true,hp:100,kills:b.total,time:30})
  finish(false)
  const savedConfirm=window.confirm
  if(!resultDialog.open||!$('awardToast').matches(':popover-open')||!$('awardToast').textContent.includes(firstAward.title)||
     cues.join()!=='achievement:common'||p.achievements.filter(id=>id==='first-clear').length!==1||
     p.achievementTimes['first-clear']!==t1||loadGame().achievementTimes['first-clear']!==t1||
     !loadGame().achievements.includes('first-clear'))throw Error('first clear unlock')
  confirmResult('stay')
  openAwards()
  const earnedCard=commonCard()
  if(!earnedCard||!earnedCard.classList.contains('common')||!earnedCard.textContent.includes(firstAward.title)||
     earnedCard.querySelector('.achievementTime')?.textContent!==fmt(t1)||
     $('achievementCards').lastElementChild!==earnedCard||!$('achievementCards').firstElementChild.textContent.includes('尚未发现'))throw Error('first clear display')
  earnedCard.click()
  if(!$('achievementDetail').open||$('awardInfo').querySelector('p').textContent!==firstAward.description||
     $('awardInfo').querySelector('.achievementTime')?.textContent!==fmt(t1)||
     $('awardInfo').querySelector('.achievementMethod')?.textContent!=='获取方式：首次通关 1-1。旧存档已有通关进度时会在进入游戏后自动补领。')throw Error('first clear detail')
  $('achievementDetail').close();closePage()
  Date.now=()=>t2
  b=battle(p,0,[]);b.sent=b.total
  Object.assign(b,{win:true,done:true,hp:100,kills:b.total,time:30})
  finish(false)
  if(p.achievements.filter(id=>id==='first-clear').length!==1||cues.length!==1||p.achievementTimes['first-clear']!==t1||
     loadGame().achievementTimes['first-clear']!==t1)throw Error('first clear replay')
  confirmResult('stay')
  try{window.confirm=()=>true;checkpointAction(true)}finally{window.confirm=savedConfirm}
  if(p.achievements.length||Object.keys(p.achievementTimes).length||loadGame().achievements.length||Object.keys(loadGame().achievementTimes).length)throw Error('first clear rollback')
  Date.now=()=>t2
  b=battle(p,0,[]);b.sent=b.total
  Object.assign(b,{win:true,done:true,hp:100,kills:b.total,time:30})
  finish(false)
  if(!p.achievements.includes('first-clear')||p.achievementTimes['first-clear']!==t2)throw Error('first clear re-earn')
  confirmResult('stay')
  openAwards()
  const before=achievementBook.entries.length
  try{
   achievementBook.entries.push({id:'test-old',rank:'common'},{id:'test-new',rank:'common'},{id:'test-lock',rank:'common'},
    {id:'test-rare',rank:'rare'},{id:'test-collectible',rank:'collectible'},{id:'test-epic',rank:'epic'})
   const order=achievementBook.ordered({'first-clear':500,'fourth-wall':100,'test-old':200,'test-new':600,'test-rare':50,'test-collectible':40}).map(x=>x.id)
   if(order.join()!=='fourth-wall,test-epic,test-collectible,test-rare,try-again,test-new,first-clear,test-old,test-lock')throw Error('achievement sort '+order.join())
  }finally{achievementBook.entries.length=before;renderAchievements()}
  const time=p.achievementTimes['first-clear']
  delete p.achievementTimes['first-clear'];renderAchievements()
  const legacyCard=commonCard()
  if(!legacyCard||legacyCard.querySelector('.achievementTime')?.textContent!=='获取时间：未记录')throw Error('legacy time display')
  legacyCard.click()
  if($('awardInfo').querySelector('.achievementTime')?.textContent!=='获取时间：未记录')throw Error('legacy detail time')
  $('achievementDetail').close();p.achievementTimes['first-clear']=time;renderAchievements()
  const legacy=Object.assign(fresh(),{achievements:['fourth-wall','first-clear','fourth-wall'],achievementTimes:{'fourth-wall':123,'first-clear':'bad','ghost':999}})
  migrateMaps(legacy,2)
  if(legacy.achievements.join()!=='fourth-wall,first-clear'||legacy.achievementTimes['fourth-wall']!==123||Object.keys(legacy.achievementTimes).length!==1)throw Error('achievement time migration')
  const broken=fresh();broken.achievementTimes=['bad'];migrateMaps(broken,2)
  if(Object.keys(broken.achievementTimes).length||broken.achievements.length)throw Error('broken achievement time migration')
  closePage()
 }finally{gameAudio.cue=oldCue;Date.now=realNow}
 if(musicErrors.length)throw Error(musicErrors.join())
 return 'first clear checks OK'
})()`)
 await run("openAwards();if(page!==9||!$('achievementCards').querySelector('.common .achievementTime'))throw Error('first clear awards')")
 await wait(400)
 await shot('achievement-list')
 await run("$('achievementCards').querySelector('.common').click()")
 await shot('achievement-detail')
 await run("$('achievementDetail').close();closePage()")
 await run(`clearAwardNotices()
 const legacy=fresh()
 legacy.best=20;legacy.open=21;legacy.level=20;legacy.wins=[];legacy.achievements=[];legacy.achievementTimes={}
 localStorage.setItem(activeKey,'4');localStorage.setItem(slotKey(4),JSON.stringify(legacy))
 'legacy save prepared'`)
 await call('Page.reload')
 await wait(750)
 await run(`if(activeSlot!==4||!p.achievements.includes('first-clear')||!Number.isFinite(p.achievementTimes['first-clear'])||
  !loadGame().achievements.includes('first-clear')||!loadGame().achievementTimes['first-clear']||
  !$('awardToast').matches(':popover-open')||!$('awardToast').textContent.includes('喜报'))throw Error('legacy boot reconciliation')
 'legacy progress boot OK'`)
 await run(`(async()=>{
 clearAwardNotices()
 const originalCue=gameAudio.cue,originalCheck=achievementBook.checkProgress,base=achievementBook.entries.length
 const icon=achievementBook.entries[0].icon
 try{
  for(const [id,stage,order] of [['stage-3-10','3-10',30],['stage-1-10','1-10',10],['stage-2-10','2-10',20]])
   achievementBook.entries.push({id,event:'test.progress',rank:'common',hidden:false,title:'测试 '+stage,description:id,icon,
    progress:{order,when:player=>achievementBook.clearedStage(player,stage)}})
  p.achievements=[];p.achievementTimes={};p.wins=[0,9,19];p.best=20;p.level=20;save()
  const start=performance.now(),cues=[]
  let slices=0
  achievementBook.checkProgress=(...args)=>{slices++;return originalCheck(...args)}
  gameAudio.cue=key=>{
   if(String(key).startsWith('achievement:'))cues.push({key,at:performance.now()-start,title:$('awardToast').textContent})
   originalCue(key)
  }
  reconcileAchievements()
  if(p.achievements.length||slices||!$('awardToast').hidden)throw Error('reconcile blocked main thread')
  await new Promise(resolve=>setTimeout(resolve,25))
  if(slices<2||p.achievements.length!==3)throw Error('progress batches '+slices+' '+p.achievements.length)
  await new Promise(resolve=>setTimeout(resolve,2275))
  if(cues.length!==1||!$('awardToast').hidden)throw Error('award gap '+cues.length+' '+$('awardToast').hidden)
  const deadline=Date.now()+12000
  while(cues.length<3&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,25))
  if(cues.length!==3||cues.some((item,index)=>index&&item.at-cues[index-1].at<2900))throw Error('serial awards '+JSON.stringify(cues.map(x=>[x.title,x.at])))
  const titles=cues.map(x=>x.title)
  if(!titles[0].includes('喜报')||!titles[1].includes('1-10')||!titles[2].includes('2-10'))throw Error('award order '+titles.join('|'))
  if(!p.achievements.includes('stage-1-10')||p.achievements.includes('stage-3-10')||loadGame().achievements.length!==3)throw Error('progress save')
  clearAwardNotices();p.achievements=[];p.achievementTimes={};p.wins=[0];p.best=0;save()
  reconcileAchievements();switchSlot(5,true)
  await new Promise(resolve=>setTimeout(resolve,60))
  if(activeSlot!==5||p.achievements.length||$('awardToast').childElementCount)throw Error('switch cancellation')
  return 'batched legacy progress and serial award queue OK'
 }finally{
  achievementBook.entries.length=base
  achievementBook.checkProgress=originalCheck
  gameAudio.cue=originalCue
  clearAwardNotices()
 }
 })()`)
 const endingPreview=process.argv.includes('--ending')
 const result=await call('Runtime.evaluate',{expression:`(async()=>{
  const chunks=[]
  for(const song of chipScores){
   const exportSong=song.scene==='${endingPreview?'ending':'home'}'
   const seconds=song.version===2||song.scene==='ending'||song.backing?.includes(0)?song.duration:exportSong?32:5
   const buffer=await ChipMusic.render(chipLibrary,song.key,seconds)
   if(song.version===2&&buffer.numberOfChannels!==2)throw Error('stereo '+song.name)
   const samples=buffer.getChannelData(0)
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
