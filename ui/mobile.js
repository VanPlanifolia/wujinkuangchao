const phoneView=matchMedia('(pointer:coarse) and (max-height:600px) and (orientation:landscape)')
const presets=[
 {name:'高画质',marks:360,frames:12,particles:1,shake:1},
 {name:'均衡',marks:150,frames:8,particles:.55,shake:.55},
 {name:'省电',marks:50,frames:4,particles:.25,shake:0}
]
let qualityIndex=1,lastPaint=0,toastTimer
try{
 const saved=localStorage.getItem('realm.quality')
 if(['0','1','2'].includes(saved))qualityIndex=+saved
}catch{}
let graphics=presets[phoneView.matches?qualityIndex:0]
function renderDue(now){
 if(graphics===presets[2]){
  if(now-lastPaint<50)return false
  lastPaint=now-(now-lastPaint)%50
 }else lastPaint=now
 return true
}
function cycleQuality(){
 qualityIndex=(qualityIndex+1)%3
 graphics=presets[qualityIndex]
 $('quality').textContent=graphics.name
 try{localStorage.setItem('realm.quality',qualityIndex)}catch{}
 note('画质 · '+graphics.name)
}
function toggleDrawer(name){
 const body=document.body
 body.dataset.drawer=body.dataset.drawer===name?'':name||''
 if(body.dataset.drawer==='stats'&&b)$('meters').innerHTML=report(summary(b))
}
function toastMap(){
 if(!phoneView.matches)return
 clearTimeout(toastTimer)
 $('log').classList.add('visible')
 toastTimer=setTimeout(()=>$('log').classList.remove('visible'),1900)
}
function syncShake(){
 $('navExtras').firstElementChild.textContent='震屏 · '+(shakeToggle.checked?'开':'关')
}
function syncPhone(){
 document.body.classList.toggle('mobile',phoneView.matches)
 graphics=presets[phoneView.matches?qualityIndex:0]
 if(!phoneView.matches)return
 syncShake();$('sample').hidden=!!b||!!timer
 $('quality').textContent=graphics.name
 $('full').hidden=!document.fullscreenEnabled
 $('details').textContent=b?'▥ DPS':'布阵详情'
 const rail=$('quick'),y=rail.scrollTop
 rail.innerHTML=b||timer?'':towers.map((t,i)=>p.owned[i]?
  btn(towerIcon(i)+'<span>'+t[0]+' '+layout().filter(o=>o.i===i).length+'/'+capacity(p,i)+'</span>','chooseTower('+i+')',placing&&chosen===i):'').join('')+btn('＋ 研究所','showPage(1)')
 rail.scrollTop=y
 $('actions').innerHTML=b?.demo?btn('退出演示','endDemo()'):
  btn(modes[p.mode],'p.mode=(p.mode+1)%4;refresh()')+
  btn('速度 ×'+p.speed,'p.speed=({1:2,2:3,3:5,5:1})[p.speed];refresh()')+
  (b||timer?btn(b?'结束结算':'停止挂机','stopRun()'):'<button class="start" onclick="start()">▶ 开战</button>')
}
async function toggleFull(){
 try{
  if(document.fullscreenElement)return await document.exitFullscreen()
  await document.documentElement.requestFullscreen()
  try{await screen.orientation.lock('landscape')}catch{}
 }catch{note('当前浏览器无法切换全屏')}
}
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'⛶ 全屏'})
phoneView.addEventListener('change',()=>{
 toggleDrawer();syncPhone();paintIcons()
})
