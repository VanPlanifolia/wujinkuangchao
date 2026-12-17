const hitRules={
 gel(u,i,t,splash,d,q){
  return i===0?q.arrow:i===7?q.wind:1
 },
 plate(u,i,t,splash,d,q){
  return i===4||u.poison>t?q.bypassed:q.armored
 },
 brittle(u,i,t,splash,d,q){
  return i===4&&u.slow>t?q.factor:1
 },
 phantom(u,i,t,splash,d,q){
  if(i===6||i===3)u.mark=t+q.seconds
   return i===0&&!(u.mark>t)?q.factor:1
 },
 burrow(u,i,t,splash,d,q){
  return splash&&u.slow<=t?q.factor:1
 },
 shell(u,i,t,splash,d,q){
  if(i===6||u.burn>t||u.scorch>t)u.melt=t+q.seconds
   return u.melt>t?q.melted:q.armored
 },
 fury(u,i,t,splash,d,q){
  return u.hp<u.max*q.threshold&&u.poison<=t?q.factor:1
 },
 shadow(u,i,t,splash,d,q){
  return i===0&&t%q.period<q.window&&u.slow<=t?q.factor:1
 },
 threshold(u,i,t,splash,d,q){
  return d<q.minDamage&&i!==4&&i!==5?q.reduction:1
 },
 mirror(u,i,t,splash,d,q){
  return splash&&i!==6?q.factor:1
 },
 pin(u,i,t,splash,d,q){
  if(i===7)u.pinned=t+q.seconds;return 1
 },
 charge(u,i,t,splash,d,q){
  return i===3?(u.poison>t?q.poisoned:q.normal):1
 },
 twilight(u,i,t,splash,d,q){
  return i!==6&&t%q.period<q.window?q.factor:1
 },
 carapace(u,i,t,splash,d,q){
  if(!u.cracked){u.cracked=true;return i===4?q.impact:q.normal}return 1
 },
 haste(u,i,t,splash,d,q){
  u.haste=u.slow>t?0:Math.min(q.limit,(u.haste||0)+1);return 1
 },
 evade(u,i,t,splash,d,q){
  return splash&&i!==3&&u.slow<=t?q.factor:1
 },
 dive(u,i,t,splash,d,q){
  if(!u.dive){u.dive=t+1;return 1}return u.dive>t&&u.poison<=t?q.factor:1
 },
 erode(u,i,t,splash,d,q){
  u.armor=Math.max(0,(u.armor??q.armor)-(i===0?q.arrowLoss:q.loss));return 1-u.armor
 },
 steam(u,i,t,splash,d,q){
  return i===1?(u.slow>t?q.chilled:q.normal):1
 },
 adapt(u,i,t,splash,d,q){
  {const repeat=u.previous===i;u.previous=i;return repeat?q.factor:1}
 },
 sprint(u,i,t,splash,d,q){
  if(i===7)u.rush=t+q.seconds;return 1
 },
 disrupt(u,i,t,splash,d,q){
  if(i===6)u.cleanse=t+q.seconds;return 1
 },
 shatter(u,i,t,splash,d,q){
  return i===4&&u.freeze>t?q.factor:1
 },
 silk(u,i,t,splash,d,q){
  return u.cocoon>t&&i!==1?q.factor:1
 },
 shield(u,i,t,splash,d,q){
  if(i===3)u.broken=t+q.seconds;return t%q.period<q.window&&!(u.broken>t)?q.factor:1
 },
 toxin(u,i,t,splash,d,q){
  return u.poison>t||i===5?q.poisoned:q.normal
 },
 strikes(u,i,t,splash,d,q){
  u.strikes=(u.strikes||0)+1;return 1
 },
 rage(u,i,t,splash,d,q){
  if(i===3)u.rush=t+1;return 1
 },
 resist(u,i,t,splash,d,q){
  if(i===2&&!u.resist)u.resist=t+q.seconds;return 1
 },
 ambush(u,i,t,splash,d,q){
  return splash&&u.hp===u.max&&i!==0?q.factor:1
 },
 chilled(u,i,t,splash,d,q){
  return u.slow>t?q.factor:1
 },
 melt(u,i,t,splash,d,q){
  if(i===1)u.melt=t+q.seconds;return u.melt>t?q.melted:q.armored
 },
 heated(u,i,t,splash,d,q){
  return u.burn>t||u.scorch>t?q.factor:1
 },
 frenzy(u,i,t,splash,d,q){
  if(i===7){u.strikes=0;u.rush=0}
   else if(((u.strikes=(u.strikes||0)+1)%q.interval)===0)u.rush=t+1
   return 1
 },
 fracture(u,i,t,splash,d,q){
  if(i===3||i===6)u.cracked=true;return u.cracked?q.cracked:q.normal
 },
 vitality(u,i,t,splash,d,q){
  return u.hp>u.max*q.threshold&&u.poison<=t?q.factor:1
 },
 stagger(u,i,t,splash,d,q){
  if(i===7)u.stagger=t+q.seconds;return u.stagger>t?q.factor:1
 },
 phase(u,i,t,splash,d,q){
  return t%q.period<q.window?(i===3?q.lightning:q.normal):1
 },
 refraction(u,i,t,splash,d,q){
  if(i===3)u.openUntil=t+q.seconds
   return i===6?(u.openUntil>t||u.burn>t||u.scorch>t?q.exposed:q.normal):1
 },
 topple(u,i,t,splash,d,q){
  if(i===7)u.stagger=t+q.seconds;return i===0&&u.stagger>t?q.factor:1
 },
 expose(u,i,t,splash,d,q){
  u.strikes=(u.strikes||0)+1
   if(u.strikes%q.interval===0)u.openUntil=t+q.seconds
   return u.openUntil>t?q.exposed:1
 },
 alternate(u,i,t,splash,d,q){
  {
   if(i!==1&&i!==2)return 1
   const combo=u.element&&u.element!==i
   u.element=i
   return combo?q.factor:1
   }
 },
 marsh(u,i,t,splash,d,q){
  return u.mire>t?q.trapped:splash?q.splash:1
 },
 ground(u,i,t,splash,d,q){
  if(i===4)u.pinned=t+q.seconds;return 1
 },
 stoneShell(u,i,t,splash,d,q){
  return i===4?q.impact:q.normal
 },
 reveal(u,i,t,splash,d,q){
  if(i===7)u.openUntil=t+q.seconds;return u.openUntil>t?q.factor:1
 },
 arcDodge(u,i,t,splash,d,q){
  return splash&&i!==3?q.factor:1
 },
 poisoned(u,i,t,splash,d,q){
  return u.poison>t?q.factor:1
 },
 lightExpose(u,i,t,splash,d,q){
  if(i===6)u.openUntil=t+q.seconds;return u.openUntil>t?q.factor:1
 },
 shockExpose(u,i,t,splash,d,q){
  if(i===3)u.openUntil=t+q.seconds;return u.openUntil>t?q.factor:1
 },
 element(u,i,t,splash,d,q){
  return i===q.kind?q.factor:1
 }
}
const moveRules={
 recover(u,t,dt,q){
  if(!u.used&&u.hp<u.max*q.threshold){u.used=true;if(!(u.burn>t||u.scorch>t))u.hp+=u.max*q.heal}return 1
 },
 haste(u,t,dt,q){
  if(u.slow>t)u.haste=0;return 1+q.factor*(u.haste||0)
 },
 dash(u,t,dt,q){
  return t%q.period<q.window&&!(u.pinned>t)?q.factor:1
 },
 rage(u,t,dt,q){
  return u.rush>t&&u.poison<=t?q.factor:1
 },
 cleanse(u,t,dt,q){
  if(!u.cleanse)u.cleanse=t+q.seconds
   if(t>=u.cleanse){u.cleanse=t+q.interval;u.boneEnd=u.vineEnd=u.poison=u.burn=0}return 1
 },
 cocoon(u,t,dt,q){
  if(!u.cocoon&&u.hp<u.max*q.threshold)u.cocoon=t+1
   return u.cocoon>t?0:1
 },
 rush(u,t,dt,q){
  if(!u.rush&&u.hp<u.max*q.threshold)u.rush=t+q.seconds
   if(u.slow>t)u.rush=-q.cancel
   return u.rush>t?q.speed:1
 },
 wash(u,t,dt,q){
  if(!u.wash)u.wash=t+q.seconds
   if(t>=u.wash){u.burn=0;u.washUntil=t+q.immunity;u.wash=t+q.interval}return 1
 },
 heal(u,t,dt,q){
  if(u.hp<u.max*q.threshold&&u.poison<=t)u.hp+=u.max*q.rate*dt;return 1
 },
 rebound(u,t,dt,q){
  if(u.strikes>=q.hits&&!u.used){u.used=true;if(!(u.burn>t||u.poison>t))u.hp=Math.min(u.max,u.hp+q.heal*u.max)}return 1
 },
 spark(u,t,dt,q){
  return u.rush>t&&u.slow<=t?q.factor:1
 },
 escape(u,t,dt,q){
  return u.hp<u.max*q.threshold&&!(u.mire>t)?q.factor:1
 },
 blaze(u,t,dt,q){
  return u.burn>t?q.factor:1
 },
 mend(u,t,dt,q){
  if(u.slow<=t&&u.poison<=t)u.hp=Math.min(u.max,u.hp+q.factor*u.max*dt);return 1
 },
 sprint(u,t,dt,q){
  return t%q.period<q.window&&u.slow<=t?q.factor:1
 },
 antidote(u,t,dt,q){
  if(!u.used&&u.hp<u.max*q.threshold){u.used=true;if(u.poison<=t)u.hp+=u.max*q.heal}return 1
 },
 ambush(u,t,dt,q){
  return u.hp===u.max?q.factor:1
 },
 chilled(u,t,dt,q){
  return u.slow>t?q.factor:1
 },
 regenerate(u,t,dt,q){
  if(t>=u.regenAt)u.hp=Math.min(u.max,u.hp+u.max*q.rate*dt);return 1
 },
 frenzy(u,t,dt,q){
  return u.rush>t?q.factor:1
 },
 leap(u,t,dt,q){
  return u.d%q.distance>q.start&&u.slow<=t&&!(u.mire>t)?q.speed:1
 },
 stagger(u,t,dt,q){
  return u.stagger>t?q.factor:1
 },
 purge(u,t,dt,q){
  if(!u.used&&u.hp<=u.max*q.threshold){
   u.used=true
   if(!(u.burn>t||u.scorch>t))u.boneEnd=u.vineEnd=u.poison=u.slow=0
 }
 return 1
 }
}
if(typeof module!=='undefined')module.exports={hit:hitRules,move:moveRules}
