let recordOpen=id=>id<2||p.wins.includes(Math.floor(id/2)*10-1)
const recordTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const recordDuration=s=>s.bars.length*240/s.bpm
const recordNumber=i=>String(i+1).padStart(2,'0')
function recordOrigin(i){
 const a=Math.floor(i/2)-1
 return i<2?['加载主题','布阵主题'][i]:i%2?bosses[a]:regions[a]
}
let discFrame
function collectionPage(){
 const count=chipScores.filter(s=>recordOpen(s.id)).length
 return `<div class="collection">
 <div class="turntable">
  <div class="platter" aria-hidden="true">
   <div id="vinyl"><div class="seal">
    <svg viewBox="0 0 64 64" shape-rendering="crispEdges">
     <path fill="#fff2be" d="M28 7h8v2h3v3h2v7h-2v3H25v-3h-2v-7h2V9h3zM10 25h5v2h-5zM48 19h6v2h-6z"/>
     <path fill="#183644" d="M0 42h6v-5h6v-4h5v6h4v-9h-1v-6h3v3h3v-3h3v6h-1v5h8v-5h-1v-6h3v3h3v-3h3v6h-1v9h5v-5h6v5h5v4h5v21H0z"/>
     <path fill="#ffcd70" d="M24 32h2v4h-2zM38 32h2v4h-2zM30 39h4v7h-4zM15 52h17v1H15zM35 52h12v1H35zM21 55h17v1H21z"/>
    </svg>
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
    <span>${recordNumber(i)}</span><b>${s.name}</b><small>${recordOrigin(i)}</small><span>${open?recordTime(recordDuration(s)):'通关 '+Math.floor(i/2)+'-10'}</span>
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
 $('vinyl').style.setProperty('--ink',['#efbc66','#eb9565','#95cc75','#caa65b','#ffa364','#dc6654','#a3dafa','#9f9bef','#66d8cf','#639be5','#fb8854','#de5655'][id])
 for(const button of $('records').children)button.setAttribute('aria-pressed',String(+button.dataset.song===id))
}
function startCollection(){
 cancelAnimationFrame(discFrame)
 if(gameMusic.preview<0)gameMusic.listen(recordOpen(gameMusic.current)?gameMusic.current:1)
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