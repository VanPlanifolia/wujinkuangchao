const key='endless.realm.1'
const activeKey=key+'.active'
const slotKey=id=>id===1?key:key+'.slot.'+id
const manualKey=id=>slotKey(id)+'.manual'
let activeSlot=1
try{
 const id=Number(localStorage.getItem(activeKey))
 if(Number.isInteger(id)&&id>=1&&id<=8&&localStorage.getItem(slotKey(id)))activeSlot=id
}catch{}
function loadGame(){
 try{
 const data=JSON.parse(localStorage.getItem(slotKey(activeSlot)))
 const p=Object.assign(fresh(),data)
 if(data&&!data.talent){
  for(let [n,a] of Object.entries(p.maps)){
   const ids=a.filter(i=>i>=0)
   p.maps[n]=relocate(+n,ids.map((i,j)=>({i,x:100+j%4*240,y:130+Math.floor(j/4)*240})))
  }
  p.rate*=.25
 }
 return migrateMaps(p,data&&!data.talent?2:data?.mapVersion||1)
 }catch{return fresh()}
}
function save(){
 p.time=Date.now()
 try{localStorage.setItem(slotKey(activeSlot),JSON.stringify(p));return true}catch{document.title='存档不可用，请允许本地存储';return false}
}
function offline(){
 let secs=Math.min((Date.now()-p.time)/1000,(prices.offlineHours+p.buff[8])*3600)
 let g=secs>60?Math.floor(secs*p.rate*(prices.offlineRate+prices.offlineStep*p.buff[7])):0
 p.gold+=g;save();return g
}
