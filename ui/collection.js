const recordCollected=id=>{
 const song=chipScores[id]
 if(!song)return false
 if(p.allMusic||!song.unlockAfter)return true
 const [a,k]=song.unlockAfter.split('-').map(Number)
 return p.wins.includes((a-1)*10+k-1)
}
let recordOpen=recordCollected
const recordTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const recordDuration=s=>s.duration
const recordNumber=i=>String(i+1).padStart(2,'0')
const recordOrigin=i=>chipScores[i].origin
// Pixel landscapes on the front flap, in album order.
function albumArtwork(n){
 const skyline=[
  'M0 20H6V18H12V15H17V17H22V19H28V16H34V14H40V17H46V15H52V26H0Z',
  'M0 21H5V16H3V14H6V10H8V6H10V10H12V14H15V16H13V21H19V17H17V15H20V11H22V8H24V11H26V15H29V17H27V21H39V17H37V15H40V12H42V8H44V12H46V15H49V17H47V21H52V26H0Z',
  'M0 9H9V12H12V18H18V15H21V11H27V15H29V21H36V18H40V13H43V8H52V26H0Z',
  'M0 20L12 9L20 17L31 5L43 17L48 12L52 16V26H0Z',
  'M0 17H6V14H14V17H20V20H28V17H34V14H43V17H48V20H52V26H0Z',
  'M0 17H7V14H12V18H17V15H21V11H24V8H32V12H35V15H39V19H45V16H52V26H0Z'
 ]
 const detail=[
  'M22 14V5L34 2V13H31V15H27V11H31V6L25 8V16H22V18H18V14Z',
  'M31 9H33V7H35V9H37V11H35V13H33V11H31Z',
  'M0 8H9V10H0ZM21 10H27V12H21ZM43 7H52V9H43Z',
  'M23 14L31 5L39 13L33 11L31 14L29 10Z M7 14L12 9L17 14L12 12Z',
  'M4 19H13V21H4ZM20 22H27V24H20ZM33 18H40V20H33ZM20 5L24 7L28 5L24 10Z',
  'M24 8H32V11H29V15H32V18H35V22H31V19H28V16H26V11H24ZM24 3H26V5H24ZM31 1H33V4H31Z'
 ]
 return `<i class="folderIcon" aria-hidden="true"><i class="miniDisc"></i>
 <svg viewBox="0 0 52 26" shape-rendering="crispEdges">
 <circle cx="${[9,34,34,10,40,11][n]}" cy="9" r="4" fill="#fff3bd"/>
 <path d="${skyline[n]}" fill="#102737" opacity=".84"/>
 <path d="${detail[n]}" fill="#fff1bc"/></svg></i>`
}
function recordAlbums(){
 return ['主题曲',...regions].map((title,n)=>{
  const key=n?'chapter-'+n:'theme'
  const songs=chipScores.filter(s=>s.album===key)
  const count=songs.filter(s=>recordCollected(s.id)).length
  const color=songs[0].cover.color
  return `<div class="album" style="--accent:${color}">
   <button class="albumTab" aria-expanded="false" aria-controls="album-${key}" onclick="toggleAlbum(this)">
    ${albumArtwork(n)}
    <b><small>${n?'第 '+n+' 章':'序曲'}</small>${title}</b>
    <span class="albumCount">${count===songs.length?'已集齐':'已收藏'} ${count} / ${songs.length}
     <i style="--filled:${100*count/songs.length}%"></i>
    </span>
    <i class="foldArrow" aria-hidden="true"></i>
   </button>
   <div class="scrollSheet" id="album-${key}" inert><div>
   ${songs.map(s=>{
    const i=s.id,open=recordOpen(i)
    return `<button data-song="${i}" onclick="playRecord(${i})" ${open?'':'disabled'}>
     <span>${recordNumber(i)}</span><b>${s.name}</b><small>${recordOrigin(i)}</small><span>${recordCollected(i)?recordTime(s.duration):open?'试听':'通关 '+s.unlockAfter}</span>
    </button>`
   }).join('')}
   </div></div>
  </div>`
 }).join('')
}
function toggleAlbum(tab,open=tab.getAttribute('aria-expanded')!=='true'){
 tab.setAttribute('aria-expanded',String(open))
 const sheet=tab.nextElementSibling
 sheet.inert=!open
 if(open){
  const reveal=()=>{
   if(sheet.inert||!sheet.isConnected)return
   const list=$('records'),top=tab.offsetTop-list.scrollTop
   const overflow=top+tab.offsetHeight+sheet.offsetHeight-list.clientHeight
   list.scrollTop+=Math.min(top,Math.max(0,overflow))
  }
  sheet.ontransitionend=e=>{if(e.target===sheet)reveal()}
  requestAnimationFrame(reveal)
 }
}
let discFrame
function collectionPage(){
 const count=chipScores.filter(s=>recordCollected(s.id)).length
 return `<div class="collection">
 <div class="turntable">
  <div class="platter">
   <div id="vinyl"><div class="seal">
    <svg viewBox="0 0 64 64" shape-rendering="crispEdges"></svg>
   </div></div><i class="spindle"></i><i class="arm"></i>
   <button id="discButton" aria-label="唱片"></button>
  </div>
  <div class="recordMeta">
   <small id="recordOrigin"></small><h2 id="recordName"></h2>
   <progress id="recordProgress" aria-label="单曲循环播放进度" value="0" max="1"></progress>
   <div class="recordClock"><time id="elapsed"></time><span>单曲循环</span><time id="duration"></time></div>
   <button id="pauseRecord" onclick="gameMusic.togglePause()"></button>
   <small id="mutedRecord" hidden>当前已静音，可在音效设置中调整</small>
  </div>
 </div>
 <div class="sleeve">
  <div class="row"><b>原声专辑</b><small id="recordCount">已收藏 ${count} / ${chipScores.length}</small></div>
  <div id="records">${recordAlbums()}</div>
 </div></div>
 <dialog id="discSecret" aria-labelledby="discSpeech">
  <div class="row"><b>♪　唱片背后</b><button aria-label="关闭" onclick="this.closest('dialog').close()">✕</button></div>
  <div class="discGuest"><canvas width="56" height="56"></canvas>
   <div><b id="guestName"></b><div id="discSpeech" aria-live="polite">哦不！你不应该来到这里的！</div></div>
  </div>
  <form autocomplete="off"><input aria-label="暗号" placeholder="输入暗号" maxlength="48" autocapitalize="off" spellcheck="false" autofocus>
   <button class="start">确认</button></form>
  <small id="discReply" role="status"></small>
 </dialog>`
}
const recordCodes=new Map([
 ['music',()=>{
  const done=p.allMusic
  p.allMusic=true
  const list=$('records'),top=list.scrollTop
  const open=Array.from(list.querySelectorAll('.scrollSheet:not([inert])'),sheet=>sheet.id)
  list.innerHTML=recordAlbums()
  for(const id of open){
   $(id).inert=false
   $(id).previousElementSibling.setAttribute('aria-expanded','true')
  }
  $('recordCount').textContent='已收藏 '+chipScores.length+' / '+chipScores.length
  list.querySelector('[data-song="'+gameMusic.preview+'"]')?.setAttribute('aria-pressed','true')
  list.scrollTop=top
  return done?'全部音乐已经解锁啦！':'全部音乐已解锁，尽情听吧！'
 }]
])
let discClicks
function bindDiscSecret(){
 const dialog=$('discSecret'),input=dialog.querySelector('input')
 const speech=$('discSpeech'),greeting=speech.textContent,submit=input.form.querySelector('button')
 let taps=[],closeTimer
 dialog.onclose=()=>{if(!dialog.open)clearTimeout(closeTimer)}
 // Bind to the stable hit area, including the rotating cover and spindle.
 discClicks?.abort()
 discClicks=new AbortController()
 document.addEventListener('click',onTap,{signal:discClicks.signal})
 function onTap(e){
  if(!e.target.closest('.platter')||dialog.open){taps=[];return}
  const now=performance.now()
  taps=taps.filter(t=>now-t<=3000)
  taps.push(now)
  if(taps.length<3)return
  taps=[]
  clearTimeout(closeTimer)
  speech.textContent=greeting
  input.disabled=submit.disabled=false
  const id=Math.floor(Math.random()*mobs.length)
  $('guestName').textContent=mobs[id]
  dialog.querySelector('canvas').dataset.mob=id
  input.value=''
  $('discReply').textContent=''
  dialog.showModal()
  animateBook()
  grantAchievements('collection.secretOpened')
 }
 input.form.onsubmit=e=>{
  e.preventDefault()
  if(!dialog.open||input.disabled)return
  const action=recordCodes.get(input.value.trim().toLowerCase())
  if(!action){
   $('discReply').textContent=''
   speech.textContent='哈！'
   input.disabled=submit.disabled=true
   closeTimer=setTimeout(()=>dialog.close(),1500)
   return
  }
  let message=action()
  if(!save())message+=' 当前进度未能保存。'
  input.value=''
  $('discReply').textContent=message
  input.select()
 }
}
function playRecord(id){
 if(!recordOpen(id)||gameMusic.preview===id)return
 gameMusic.listen(id)
 identifyRecord()
}
function identifyRecord(){
 const id=gameMusic.preview,song=chipScores[id]
 $('recordOrigin').textContent='NO. '+recordNumber(id)+'　·　'+recordOrigin(id)+'　·　'+song.bpm+' BPM'
 $('recordName').textContent=song.name
 $('duration').textContent=recordTime(recordDuration(song))
 $('vinyl').style.setProperty('--ink',song.cover.color)
 $('vinyl').querySelector('svg').replaceChildren(...song.cover.paths.map(({d,fill})=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d);path.setAttribute('fill',fill)
  return path
 }))
 for(const button of $('records').querySelectorAll('[data-song]')){
  const current=+button.dataset.song===id
  button.setAttribute('aria-pressed',String(current))
  if(current){
   const tab=button.closest('.album').querySelector('.albumTab')
   if(tab.getAttribute('aria-expanded')!=='true')toggleAlbum(tab,true)
  }
 }
}
function startCollection(){
 cancelAnimationFrame(discFrame)
 bindDiscSecret()
 if(gameMusic.preview<0)gameMusic.listen(recordOpen(gameMusic.current)?gameMusic.current:gameMusic.home)
 identifyRecord()
 function frame(){
  const elapsed=gameMusic.elapsed,duration=recordDuration(chipScores[gameMusic.preview]),t=elapsed%duration
  $('vinyl').style.transform='rotate('+elapsed*48+'deg)'
  $('recordProgress').value=t/duration
  const stamp=recordTime(t)
  if($('elapsed').textContent!==stamp)$('elapsed').textContent=stamp
  const paused=gameMusic.paused
  const label=paused?'▶　继续播放':'Ⅱ　暂停播放'
  if($('pauseRecord').textContent!==label)$('pauseRecord').textContent=label
  if($('mutedRecord').hidden===gameMusic.muted)$('mutedRecord').hidden=!gameMusic.muted
  discFrame=requestAnimationFrame(frame)
 }
 frame()
}
function leaveCollection(){
 discClicks?.abort()
 $('discSecret')?.close()
 cancelAnimationFrame(discFrame)
 gameMusic.listen(-1)
}
