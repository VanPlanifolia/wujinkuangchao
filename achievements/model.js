const achievementModel=(()=>{
 const rankIds=['common','rare','collectible','epic']
 const acquisitionTypes=['event','progress','settlement']
 const idPattern=/^[a-z][a-z0-9-]*$/,colorPattern=/^#[0-9a-f]{6}$/i,pathPattern=/^M[MmLlHhVvZz0-9 .,\-]+$/
 const text=value=>typeof value==='string'&&!!value.trim()
 function compileEntries(input,conditions){
  if(!Array.isArray(input))throw Error('Achievement entries must be an array')
  const ids=new Set(),entries=[]
  for(const raw of input){
   if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid achievement entry')
   const id=raw.id,acq=raw.acquisition
   if(typeof id!=='string'||!idPattern.test(id)||ids.has(id)||!rankIds.includes(raw.rank)||typeof raw.hidden!=='boolean'||
      !text(raw.title)||!text(raw.description)||!text(raw.event))throw Error('Invalid achievement '+id)
   if(!acq||!acquisitionTypes.includes(acq.type)||!text(acq.text)||/[<>&]/.test(acq.text))throw Error('Invalid achievement acquisition '+id)
   if(!colorPattern.test(raw.icon?.color||'')||!Array.isArray(raw.icon?.paths)||!raw.icon.paths.length||
      !raw.icon.paths.every(path=>colorPattern.test(path.fill||'')&&pathPattern.test(path.d||'')))throw Error('Invalid achievement icon '+id)
   let progress,check
   if(raw.progress!==undefined){
    if(!raw.progress||typeof raw.progress!=='object'||Array.isArray(raw.progress)||!Number.isFinite(raw.progress.order)||raw.progress.order<0||
       !raw.progress.rule||typeof raw.progress.rule!=='object'||Array.isArray(raw.progress.rule))throw Error('Invalid achievement progress '+id)
    progress={order:raw.progress.order,rule:raw.progress.rule,when:conditions.compileRule(raw.progress.rule,raw,'progress')}
   }
   if(raw.rule!==undefined){
    if(acq.type!=='settlement')throw Error('Unexpected achievement rule '+id)
    check=conditions.compileRule(raw.rule,raw,'settlement')
   }
   if(acq.type==='progress'&&!progress)throw Error('Missing achievement progress '+id)
   if(acq.type==='settlement'&&(raw.event!=='battle.settled'||!check))throw Error('Invalid settlement achievement '+id)
   const entry={...raw}
   if(progress)entry.progress=progress
   if(check)entry.check=check
   ids.add(id);entries.push(entry)
  }
  return entries
 }
 return {compileEntries,rankIds,acquisitionTypes}
})()
if(typeof module!=='undefined')module.exports=achievementModel
