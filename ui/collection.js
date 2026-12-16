let recordOpen=id=>{
 const song=chipScores[id]
 if(!song)return false
 if(!song.unlockAfter)return true
 const [a,k]=song.unlockAfter.split('-').map(Number)
 return p.wins.includes((a-1)*10+k-1)
}
const recordTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const recordDuration=s=>s.duration
const recordNumber=i=>String(i+1).padStart(2,'0')
const recordOrigin=i=>chipScores[i].origin
let discFrame
function collectionPage(){
 const count=chipScores.filter(s=>recordOpen(s.id)).length
 return `<div class="collection">
 <div class="turntable">
  <div class="platter" aria-hidden="true">
   <div id="vinyl"><div class="seal">
    <svg viewBox="0 0 64 64" shape-rendering="crispEdges"></svg>
   </div></div><i class="spindle"></i><i class="arm"></i>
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
  <div class="row"><b>原声曲目</b><small>已收藏 ${count} / ${chipScores.length}</small></div>
  <div id="records">${chipScores.map(s=>{
   const i=s.id,open=recordOpen(i)
   return `<button data-song="${i}" onclick="playRecord(${i})" ${open?'':'disabled'}>
    <span>${recordNumber(i)}</span><b>${s.name}</b><small>${recordOrigin(i)}</small><span>${open?recordTime(recordDuration(s)):'通关 '+s.unlockAfter}</span>
   </button>`
  }).join('')}</div>
 </div></div>`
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
 for(const button of $('records').children)button.setAttribute('aria-pressed',String(+button.dataset.song===id))
}
function startCollection(){
 cancelAnimationFrame(discFrame)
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
 cancelAnimationFrame(discFrame)
 gameMusic.listen(-1)
}