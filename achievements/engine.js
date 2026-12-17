// Stable ids belong to the save. Event names and display text may change independently.
const achievementBook=(()=>{
 const ranks={
  common:{name:'普通',notes:[523,659],gap:.105,volume:.13},
  rare:{name:'稀有',notes:[587,740,880],gap:.085,volume:.16},
  collectible:{name:'珍藏',notes:[659,831,988,1319],gap:.07,volume:.19},
  epic:{name:'史诗',notes:[784,988,1175,1568,1976],gap:.055,volume:.22}
 }
 const entries=[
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
  ids.add(item.id)
  if(!byEvent.has(item.event))byEvent.set(item.event,[])
  byEvent.get(item.event).push(item)
 }
 function award(player,event){
  const unlocked=[]
  for(const item of byEvent.get(event)||[]){
   if(player.achievements.includes(item.id))continue
   player.achievements.push(item.id)
   unlocked.push(item)
  }
  return unlocked
 }
 return {entries,ranks,award}
})()
