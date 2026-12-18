// Stable ids belong to the save. Event names and display text may change independently.
const achievementBook=(()=>{
 function clearedStage(player,stage){
  const [chapter,level]=String(stage).split('-').map(Number)
  const index=(chapter-1)*10+level-1
  return (Array.isArray(player?.wins)&&player.wins.includes(index))||(Number.isFinite(player?.best)&&player.best>=index)
 }
 const ranks={
  common:{name:'普通',notes:[523,659],gap:.105,volume:.13},
  rare:{name:'稀有',notes:[587,740,880],gap:.085,volume:.16},
  collectible:{name:'珍藏',notes:[659,831,988,1319],gap:.07,volume:.19},
  epic:{name:'史诗',notes:[784,988,1175,1568,1976],gap:.055,volume:.22}
 }
 const entries=[
  {id:'first-clear',event:'stage.firstCleared',rank:'common',hidden:true,
   progress:{order:0,when:player=>clearedStage(player,'1-1')},
   title:'喜报！勇者终于通关了 1-1',
   description:'翡翠林地冒险者工会已经颁发『村口最强勇者』称号！至于为什么S/L了好多次，那那....勇者大人一定有他自己的理由！',
   icon:{color:'#174f4a',paths:[
    {fill:'#e3eef2',d:'M30 7H34V11H38V15H42V36H22V15H26V11H30Z'},
    {fill:'#9ab6c5',d:'M34 11H38V15H34ZM36 15H42V36H36Z'},
    {fill:'#ffffff',d:'M29 13H32V33H29Z'},
    {fill:'#f4b63f',d:'M12 36H52V42H12ZM24 52H40V57H24Z'},
    {fill:'#ffe18c',d:'M16 36H48V38H16ZM26 52H38V54H26Z'},
    {fill:'#c98028',d:'M12 40H52V42H12Z'},
    {fill:'#8e5c3f',d:'M27 42H37V52H27Z'},
    {fill:'#5b3527',d:'M27 45H37V47H27ZM27 49H37V51H27Z'},
    {fill:'#ffec99',d:'M49 11H51V15H55V17H51V21H49V17H45V15H49ZM15 19H18V22H15Z'}
   ]}},
  {id:'fourth-wall',event:'collection.secretOpened',rank:'epic',hidden:true,
   title:'不要打破第四面墙！你这小聪明鬼！',description:'哦不不不不，你怎么知道这里有作弊码！',
   icon:{color:'#532b78',paths:[
    {fill:'#321d54',d:'M0 9H64V15H0ZM0 24H64V30H0ZM0 39H64V45H0ZM0 54H64V60H0Z'},
    {fill:'#f6c6ff',d:'M16 0H22V8H27V15H21V11H16ZM48 5H53V14H48V20H42V12H48ZM9 31H2V26H12V21H17V35H9ZM48 32H55V28H64V34H58V39H48ZM27 46H35V56H30V64H25V54H30V50H27Z'},
    {fill:'#120f29',d:'M12 17H22V21H42V17H52V27H56V45H49V51H15V45H8V27H12Z'},
    {fill:'#7ae0ba',d:'M15 12H20V17H25V22H39V17H44V12H49V26H52V41H12V26H15Z'},
    {fill:'#3a8e91',d:'M12 36H52V43H12ZM16 22H21V26H16ZM43 22H48V26H43Z'},
    {fill:'#1e1739',d:'M18 26H28V37H18ZM36 26H46V37H36ZM29 38H35V43H29Z'},
    {fill:'#fff4c4',d:'M20 27H25V32H20ZM38 27H43V32H38ZM10 41H22V47H10ZM42 41H54V47H42Z'},
    {fill:'#ffbb5b',d:'M11 47H21V50H11ZM43 47H53V50H43ZM30 7H34V11H30ZM30 14H34V17H30Z'}
   ]}}
 ]
 const byEvent=new Map(),ids=new Set()
 for(const item of entries){
  if(typeof item.id!=='string'||!/^[a-z][a-z0-9-]*$/.test(item.id)||ids.has(item.id)||!Object.hasOwn(ranks,item.rank)||
     ![item.title,item.description,item.event].every(x=>typeof x==='string'&&x.trim())||typeof item.hidden!=='boolean')throw Error('Invalid achievement '+item.id)
  const color=value=>/^#[0-9a-f]{6}$/i.test(value)
  if(!color(item.icon?.color)||!Array.isArray(item.icon.paths)||!item.icon.paths.length||
     !item.icon.paths.every(path=>color(path.fill)&&/^M[MmLlHhVvZz0-9 .,\-]+$/.test(path.d)))
   throw Error('Invalid achievement icon '+item.id)
  if(item.progress!==undefined&&(typeof item.progress!=='object'||typeof item.progress.when!=='function'||
     !Number.isFinite(item.progress.order)||item.progress.order<0))throw Error('Invalid achievement progress '+item.id)
  ids.add(item.id)
  if(!byEvent.has(item.event))byEvent.set(item.event,[])
  byEvent.get(item.event).push(item)
 }
 function awardItem(player,item,now=Date.now()){
  if(!item||player.achievements.includes(item.id))return null
  player.achievements.push(item.id)
  player.achievementTimes??={}
  player.achievementTimes[item.id]=now
  return item
 }
 function award(player,event,now=Date.now()){
  return (byEvent.get(event)||[]).map(item=>awardItem(player,item,now)).filter(Boolean)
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
 return {entries,ranks,award,awardItem,progressList,checkProgress,clearedStage,ordered}
})()
