const awardQueue=[]
let awardTimer
function clearAwardNotices(){
 clearTimeout(awardTimer)
 awardTimer=null
 awardQueue.length=0
 const toast=$('awardToast')
 toast.hidePopover?.()
 toast.hidden=true
 toast.replaceChildren()
}
function presentAward(){
 const next=awardQueue.shift()
 if(!next)return
 const toast=$('awardToast')
 const card=achievementCard(next.item,true,true)
 if(!next.saved)card.lastChild.append('未能保存进度')
 toast.replaceChildren(card)
 toast.hidden=false
 // A manual popover can sit above the code dialog without taking focus.
 toast.showPopover?.()
 gameAudio.cue('achievement:'+next.item.rank)
 awardTimer=setTimeout(()=>{
  toast.hidePopover?.()
  toast.hidden=true
  toast.replaceChildren()
  awardTimer=null
  presentAward()
 },2000)
}
function grantAchievements(event){
 const earned=achievementBook.award(p,event)
 if(!earned.length)return
 const saved=save()
 for(const item of earned)awardQueue.push({item,saved})
 if(!awardTimer)presentAward()
 if(!modal.hidden&&page===9)showPage(9)
}
function achievementIcon(icon){
 const disc=document.createElement('span')
 disc.className='achievementDisc'
 disc.setAttribute('aria-hidden','true')
 const face=document.createElementNS('http://www.w3.org/2000/svg','svg')
 face.setAttribute('viewBox','0 0 64 64')
 face.style.backgroundColor=icon?.color||'#253b49'
 const layers=icon?.paths||[{fill:'#a7bcc5',d:'M19 13H45V18H50V33H44V38H37V43H28V32H40V22H24V26H14V18H19ZM28 48H37V56H28Z'}]
 for(const layer of layers){
  const path=document.createElementNS(face.namespaceURI,'path')
  path.setAttribute('fill',layer.fill)
  path.setAttribute('d',layer.d)
  face.append(path)
 }
 disc.append(face)
 return disc
}
function achievementTimeText(item){
 const stamp=p.achievementTimes?.[item.id]
 if(!Number.isFinite(stamp))return '获取时间：未记录'
 const date=new Date(stamp),pad=value=>String(value).padStart(2,'0')
 return '获取时间：'+date.getFullYear()+'-'+pad(date.getMonth()+1)+'-'+pad(date.getDate())+' '+
  pad(date.getHours())+':'+pad(date.getMinutes())+':'+pad(date.getSeconds())
}
function achievementCard(item,earned,first=false){
 const secret=item.hidden&&!earned
 const card=document.createElement(first?'div':'button')
 card.className='achievementCard '+(earned?item.rank:'locked')
 const badge=achievementIcon(secret?null:item.icon),body=document.createElement('div')
 const status=document.createElement('small'),title=document.createElement('b'),time=document.createElement('small')
 status.textContent=secret?'隐藏成就':(first?'解锁':'')+achievementBook.ranks[item.rank].name+'成就'+(first?'':earned?' · 已获得':' · 未获得')
 title.textContent=secret?'尚未发现':item.title
 body.append(status,title)
 time.className='achievementTime'
 if(earned&&!first){
  time.textContent=achievementTimeText(item)
  body.append(time)
 }
 card.append(badge,body)
 if(!first){
  card.disabled=secret
  if(!secret){
   const hint=document.createElement('span')
   hint.textContent='详情 ›'
   card.append(hint)
   card.onclick=()=>{
    const detail=document.createElement('p')
    detail.textContent=item.description
    $('awardInfo').style.setProperty('--medal',getComputedStyle(card).getPropertyValue('--medal'))
    $('awardInfo').replaceChildren(badge.cloneNode(true),status.cloneNode(true),title.cloneNode(true),time.cloneNode(true),detail)
    $('achievementDetail').showModal()
   }
  }
 }
 return card
}
function achievementsPage(){
 const total=achievementBook.entries.length
 const count=achievementBook.entries.filter(item=>p.achievements.includes(item.id)).length
 return `<div class="row"><b>存档 ${activeSlot} · 成就进度</b><span>已获得 ${count} / ${total}</span></div>
 <progress aria-label="成就进度" value="${count}" max="${total}"></progress>
 <div id="achievementCards"></div>`
}
function renderAchievements(){
 $('achievementCards').replaceChildren(...achievementBook.ordered(p.achievementTimes).map(item=>achievementCard(item,p.achievements.includes(item.id))))
}
