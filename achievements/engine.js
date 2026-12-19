// Runtime indexes and awards compiled entries. Edit entries.json and conditions.js.
const achievementBook=(()=>{
 const conditions=typeof achievementConditions!=='undefined'?achievementConditions:require('./conditions.js')
 const model=typeof achievementModel!=='undefined'?achievementModel:require('./model.js')
 const source=typeof gameAchievementEntries!=='undefined'?gameAchievementEntries:require('./catalog.js')
 const ranks={
  common:{name:'普通',notes:[523,659],gap:.105,volume:.13},
  rare:{name:'稀有',notes:[587,740,880],gap:.085,volume:.16},
  collectible:{name:'珍藏',notes:[659,831,988,1319],gap:.07,volume:.19},
  epic:{name:'史诗',notes:[784,988,1175,1568,1976],gap:.055,volume:.22}
 }
 const entries=model.compileEntries(source,conditions),byEvent=new Map()
 for(const item of entries){
  if(!byEvent.has(item.event))byEvent.set(item.event,[])
  byEvent.get(item.event).push(item)
 }
 const clearedStage=conditions.clearedStage
 function awardItem(player,item,now=Date.now()){
  if(!item||player.achievements.includes(item.id))return null
  player.achievements.push(item.id)
  player.achievementTimes??={}
  player.achievementTimes[item.id]=now
  return item
 }
 function accepts(item,player,context={},now=Date.now()){
  return typeof item.check!=='function'||!!item.check(player,context,now)
 }
 function award(player,event,now=Date.now(),context={}){
  return (byEvent.get(event)||[]).filter(item=>accepts(item,player,context,now)).map(item=>awardItem(player,item,now)).filter(Boolean)
 }
 function progressList(){
  return entries.filter(item=>item.progress).sort((a,b)=>a.progress.order-b.progress.order||entries.indexOf(a)-entries.indexOf(b))
 }
 function checkProgress(player,offset=0,limit=2,now=Date.now(),list=progressList()){
  const end=Math.min(list.length,offset+limit),unlocked=[]
  for(let i=offset;i<end;i++){
   const item=list[i],hit=item.progress.when(player)&&awardItem(player,item,now)
   if(hit)unlocked.push(hit)
  }
  return {unlocked,next:end,done:end>=list.length}
 }
 function ordered(times={}){
  const rankOrder=Object.keys(ranks)
  const stamp=id=>Number.isFinite(times?.[id])?times[id]:0
  return entries.map((item,index)=>({item,index})).sort((a,b)=>{
   const rarity=rankOrder.indexOf(b.item.rank)-rankOrder.indexOf(a.item.rank)
   if(rarity)return rarity
   return stamp(b.item.id)-stamp(a.item.id)||a.index-b.index
  }).map(entry=>entry.item)
 }
 return {entries,ranks,accepts,award,awardItem,progressList,checkProgress,clearedStage,ordered}
})()
if(typeof module!=='undefined')module.exports=achievementBook
