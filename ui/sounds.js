// Mono samples, generated once per cue. Each layer sweeps between two frequencies.
function synthCue(ctx,key){
 const rate=24000, samples=new Float32Array(rate*2)
 let length=0,seed=7351
 function layer(at,duration,from,to,volume,noise=false,attack=.003){
  const start=Math.round(at*rate),count=Math.round(duration*rate)
  let phase=0,low=0
  length=Math.max(length,start+count)
  for(let j=0;j<count;j++){
   const t=j/count,f=from*(to/from)**t
   phase+=6.283185*f/rate
   if(noise){
    seed=seed*16807%2147483647
    low+=(seed/1073741824-1-low)*Math.min(1,6*f/rate)
   }
   const env=Math.min(1,j/(attack*rate))*(1-t)**2
   samples[start+j]+=volume*env*(noise?low:Math.sin(phase))
  }
 }
 const air=(at,d,a,b,v,r)=>layer(at,d,a,b,v,true,r)
 const bell=(at,f,d=.28,v=.28)=>{layer(at,d,f,f,v);layer(at,d*.57,f*2.01,f*2.01,v*.32)}
 const bubbles=(n,f)=>{for(let j=0;j<n;j++)layer(.039*j,.095,f*(1+j%3),f*(2+j%3),.21)}
 if(typeof key==='string'&&key.startsWith('achievement:')){
  const {notes,gap,volume}=achievementBook.ranks[key.slice('achievement:'.length)]
  notes.forEach((f,i)=>bell(i*gap,f,i===notes.length-1?.29:.16,volume))
 }else switch(key){
  case 0:air(0,.13,4200,750,.32);layer(0,.065,790,190,.23);air(.065,.06,950,250,.42);break
  case 1:air(0,.25,480,2900,.65,.034);layer(0,.16,120,300,.21);break
  case 'lava':air(0,.45,1800,120,.79);layer(0,.32,155,48,.55);air(.08,.13,4400,650,.26);break
  case 2:air(0,.55,3400,900,.32,.06);[988,1480,1976].forEach((f,j)=>bell(.052*j,f,.42,.16));break
  case 3:for(let j=0;j<4;j++){air(j*.032,.047,6900,540,.52);layer(j*.032,.041,1350,85,.26)}break
  case 4:bell(0,554,.48,.2);bell(.023,831,.45,.16);layer(.055,.42,260,53,.52);air(.06,.31,780,100,.65);break
  case 5:bubbles(3,210);air(0,.22,1400,310,.32);break
  case 'slime':air(0,.26,2100,360,.5);bubbles(4,115);break
  case 6:layer(0,.18,1820,350,.19);layer(.01,.13,920,185,.21);bell(.08,1245,.11,.1);break
  case 7:for(let j=0;j<3;j++)air(.073*j,.24,440,3900,.59,.046);break
  case 8:air(0,.92,220,3100,.96,.29);layer(0,.86,480,70,.35,false,.32);break
  case 'crash':layer(0,.75,184,39,.77);air(0,1.5,1250,48,.98);air(.012,.2,4700,630,.63);layer(.12,1.35,77,34,.47);air(.23,.88,380,92,.75);break
  case 9:bubbles(6,83);air(0,.36,500,2300,.53,.065);break
  case 'mist':air(0,.67,2200,160,.63);layer(0,.48,163,66,.32);bubbles(5,147);break
  case 'execute':air(0,.32,5200,135,.88);layer(0,.36,387,47,.64);bell(.04,740,.43,.25);bell(.075,1109,.42,.18);break
  case 'tap':bell(0,660,.066,.16);break
  case 'place':layer(0,.12,245,93,.45);bell(.04,784,.14,.21);break
  case 'remove':layer(0,.16,490,164,.3);break
  case 'upgrade':[659,988,1318].forEach((f,j)=>bell(.064*j,f));break
  case 'start':[330,494,659].forEach((f,j)=>bell(.085*j,f,.33));break
  case 'win':[523,659,784,1046].forEach((f,j)=>bell(.11*j,f,.57));break
  case 'loss':[440,392,294].forEach((f,j)=>bell(.15*j,f,.5,.22));break
  default:throw Error('Unknown sound '+key)
 }
 const buffer=ctx.createBuffer(1,length,rate)
 buffer.getChannelData(0).set(samples.subarray(0,length))
 return buffer
}
