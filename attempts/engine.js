// Per-stage attempt history lives in the save. Exact legacy counts cannot be reconstructed.
const attemptBook=(()=>{
 const stages=lastLevel+1
 const ordinal=value=>Number.isInteger(value)&&value>0?value:null
 function clean(raw){
  const total=Number.isInteger(raw?.total)&&raw.total>=0?raw.total:0
  let clear=ordinal(raw?.clear),threeStar=ordinal(raw?.threeStar)
  if(clear&&clear>total)clear=null
  if(threeStar&&threeStar>total)threeStar=null
  return {total,clear,threeStar,legacy:raw?.legacy===true}
 }
 function normalize(player){
  const source=player.stageAttempts&&typeof player.stageAttempts==='object'&&!Array.isArray(player.stageAttempts)?player.stageAttempts:null
  const result={}
  for(let n=0;n<stages;n++){
   const raw=source?.[n]
   if(raw&&typeof raw==='object'&&!Array.isArray(raw))result[n]=clean(raw)
   else if(bestStars(player,n)>0)result[n]={total:0,clear:null,threeStar:null,legacy:true}
  }
  player.stageAttempts=result
 }
 function valid(n){return Number.isInteger(n)&&n>=0&&n<stages}
 function get(player,n){
  return valid(n)?player.stageAttempts?.[n]??null:null
 }
 function begin(player,n){
  if(!valid(n))return 0
  player.stageAttempts??={}
  const record=player.stageAttempts[n]??{total:0,clear:null,threeStar:null,legacy:false}
  record.total+=1
  player.stageAttempts[n]=record
  return record.total
 }
 function finish(player,n,{attempt,firstClear=false,firstThreeStar=false,manual=false}={}){
  if(!valid(n))return null
  const total=Number.isInteger(attempt)&&attempt>0?attempt:begin(player,n)
  player.stageAttempts??={}
  const record=player.stageAttempts[n]??{total:0,clear:null,threeStar:null,legacy:false}
  record.total=Math.max(record.total,total)
  if(!manual&&!record.legacy){
   if(firstClear&&record.clear==null)record.clear=total
   if(firstThreeStar&&record.threeStar==null)record.threeStar=total
  }
  player.stageAttempts[n]=record
  return record
 }
 return {normalize,get,begin,finish}
})()
