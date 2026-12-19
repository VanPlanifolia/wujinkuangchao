const achievementConditions=(()=>{
 const stagePattern=/^([1-5])-(10|[1-9])$/
 function clearedStage(player,stage){
  const match=stagePattern.exec(String(stage))
  if(!match)return false
  const index=(Number(match[1])-1)*10+Number(match[2])-1
  return (Array.isArray(player?.wins)&&player.wins.includes(index))||(Number.isFinite(player?.best)&&player.best>=index)
 }
 const rules={
  stageCleared:{
   kind:'progress',
   compile(spec,item){
    if(!stagePattern.test(String(spec.stage)))throw Error('Invalid stageCleared rule '+item.id)
    return player=>clearedStage(player,spec.stage)
   }
  },
  attemptsWithoutClear:{
   kind:'settlement',
   compile(spec,item){
    if(!Number.isInteger(spec.min)||spec.min<1)throw Error('Invalid attemptsWithoutClear rule '+item.id)
    return (player,battle)=>battle?.attempt>=spec.min&&!battle.win&&!(player?.best>=battle.n)&&!player?.wins?.includes(battle.n)
   }
  }
 }
 function compileRule(rule,item,kind){
  if(!rule||typeof rule!=='object'||Array.isArray(rule)||typeof rule.type!=='string'||!Object.hasOwn(rules,rule.type))
   throw Error('Unknown achievement rule '+item?.id+' '+rule?.type)
  const definition=rules[rule.type]
  if(definition.kind!==kind)throw Error('Wrong achievement rule kind '+item?.id+' '+rule.type)
  return definition.compile(rule,item)
 }
 return {compileRule,clearedStage,ruleTypes:Object.keys(rules)}
})()
if(typeof module!=='undefined')module.exports=achievementConditions
