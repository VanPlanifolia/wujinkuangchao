const {spawn}=require('child_process'),fs=require('fs'),path=require('path')
const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'tafang-test-'))
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--user-data-dir='+dir,'--remote-debugging-port=0','about:blank'],{windowsHide:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
 let file=path.join(dir,'DevToolsActivePort')
 for(let i=0;i<80&&!fs.existsSync(file);i++)await wait(100)
 await wait(250)
 let port=parseInt(fs.readFileSync(file,'utf8'))
 let pages=await (await fetch('http://127.0.0.1:'+port+'/json')).json()
 let ws=new WebSocket(pages.find(x=>x.type==='page').webSocketDebuggerUrl)
 await new Promise(r=>ws.onopen=r)
 let id=0,pending={}
 ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.id)pending[m.id](m.result)}
 const call=(method,params={})=>new Promise(r=>{pending[++id]=r;ws.send(JSON.stringify({id,method,params}))})
 let entry=path.resolve('index.html')
 if(process.argv.includes('--single')){
 entry=path.join(dir,'独立游戏.html')
 fs.copyFileSync(path.resolve('dist','无尽守域.html'),entry)
 }
 if(process.argv.includes('--loading')){
  const data=fs.readFileSync(path.resolve('dist','无尽守域.html'))
  let response
  const server=require('http').createServer((req,res)=>{
   if(req.url!=='/')return res.end()
   response=res
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
   res.write(data.subarray(0,16384))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try{
   await call('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true})
   await call('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'})
   const check=async expression=>{
    await wait(400)
    const {result}=await call('Runtime.evaluate',{expression})
    if(!result.value)throw Error(expression)
   }
   await check("document.querySelector('#boot progress').value===0")
   const mid=Math.floor(data.length/2)
   await check("document.querySelector('#boot p span').textContent.length>0 && !!(window.pose=document.querySelector('#boot canvas').toDataURL())")
   response.write(data.subarray(16384,mid))
   await check("document.getElementById('bootTune').hidden===false")
   const pos=(await call('Runtime.evaluate',{expression:"document.getElementById('bootTune').getBoundingClientRect().toJSON()",returnByValue:true})).result.value
   for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x:pos.x+10,y:pos.y+10,button:'left',clickCount:1})
   await check("chipScores[gameMusic.current]?.scene==='loading'")
   await check("window.pose!==document.querySelector('#boot canvas').toDataURL()")
   await check("document.querySelector('#boot progress').value>40 && document.querySelector('#boot progress').value<55")
   if(process.argv.includes('--preview')){
    fs.mkdirSync('spin',{recursive:true})
    fs.writeFileSync('spin/loading.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
   }
   response.end(data.subarray(mid))
   await wait(600)
   await check("gameMusic.current===gameMusic.formation(1) && !document.querySelector('#boot') && !!sheets.world && !!sheets.towers && !!document.querySelector('#panel .tile')")
   console.log('Streaming load OK')
  }finally{server.close();server.closeAllConnections()}
  await call('Browser.close');ws.close();return
 }
 await call('Page.navigate',{url:require('url').pathToFileURL(entry).href})
 await wait(650)
 const run=async expression=>{let x=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});console.log(x.exceptionDetails?.exception?.description||x.result.value);if(x.exceptionDetails)process.exitCode=1}
 await call('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:.75,mobile:false})
 const screenshotDir=path.resolve(__dirname,'..','spin')
 const shot=async name=>{
  if(!process.argv.includes('--preview'))return
  fs.mkdirSync(screenshotDir,{recursive:true})
  const {data}=await call('Page.captureScreenshot')
  fs.writeFileSync(path.join(screenshotDir,name+'.png'),Buffer.from(data,'base64'))
 }
 if(process.argv.includes('--lava')){
  await run(`p.owned[1]=true;p.cores=5;selectStudy(1)
  modal.querySelector('[onclick*=unlockLava]').click()
  if(!loadGame().lavaShards||p.cores)throw Error('unlock')
  closePage();p.maps[0]=[{i:1,x:59,y:206}];start()
  for(let i=0;i<500&&!b.lava.length;i++)step(b,.05,true)
  if(!b.lava.length)throw Error('no shards')
  for(let i=0;i<10;i++)step(b,.05,true)
  zoom(2,0,0);draw()`)
  await shot('lava')
  await call('Browser.close');ws.close();return
 }
 if(process.argv.includes('--music')){
  await require('./music.cjs')({call,run,shot,wait})
  await call('Browser.close');ws.close();return
 }
 if(process.argv.includes('--audio')){
  await require('./audio.cjs')({call,run,shot,wait})
  await call('Browser.close');ws.close();return
 }
 if(process.argv.includes('--phone')){
  await require('./phone.cjs')({call,run,shot,wait})
  await call('Browser.close');ws.close();return
 }
 await run(`(()=>{
 p.gold=888;p.lv[0]=4;p.lastReport={n:1}
 refresh();showPage(7)
 modal.querySelector('.card button').click()
 p.gold=111;p.lv[0]=9;refresh()
 modal.querySelector('[onclick="switchSlot(2,true)"]').click()
 if(activeSlot!==2||p.gold||p.lastReport||p.lv[0])throw Error('new slot')
 p.gold=456;refresh()
 return 'new slot OK'
 })()`)
 await call('Page.reload')
 await wait(850)
 await run(`(()=>{
 if(activeSlot!==2||p.gold!==456)throw Error('reload')
 showPage(7);switchSlot(1,false)
 if(p.gold!==111||p.lv[0]!==9)throw Error('load slot')
 const original=window.confirm
 window.confirm=()=>false;showPage(7);checkpointAction(true)
 if(p.gold!==111)throw Error('cancel')
 window.confirm=()=>true;checkpointAction(true);window.confirm=original
 if(p.gold!==888||p.lv[0]!==4||loadGame().gold!==888)throw Error('rollback')
 switchSlot(2,false)
 if(p.gold!==456||p.lastReport)throw Error('isolation')
 switchSlot(3,true)
 showPage(7);window.confirm=()=>false
 modal.querySelector('[onclick="deleteSlot(1)"]').click()
 if(!localStorage.getItem(manualKey(1))||!localStorage.getItem(slotKey(1)))throw Error('cancel delete')
 window.confirm=()=>true
 modal.querySelector('[onclick="deleteSlot(1)"]').click()
 if(localStorage.getItem(manualKey(1))||localStorage.getItem(slotKey(1))||activeSlot!==3)throw Error('delete inactive')
 modal.querySelector('[onclick="deleteSlot(3)"]').click()
 if(activeSlot!==2||p.gold!==456||localStorage.getItem(slotKey(3)))throw Error('delete active')
 modal.querySelector('[onclick="deleteSlot(2)"]').click()
 if(activeSlot!==2||p.gold||loadGame().gold)throw Error('delete last')
 window.confirm=original
 switchSlot(3,true)
 return 'reload, rollback and isolation OK'
 })()`)
 await run(`(()=>{
 const dev=typeof planFormation==='function'
 if(dev===${process.argv.includes('--single')}||document.body.innerText.includes('推荐布阵')!==dev)throw Error('planner exposure')
 if(layout().length)throw Error('unexpected placements')
 if(totalCapacity(p)!==2||p.cores||p.runes.length!==1)throw Error('fresh start')
 p.maps[0]=[{i:0,x:59,y:206},{i:0,x:260,y:245}];start()
 while(!b.done)step(b,.05,false)
 if(b.win)throw Error('opening pressure')
 finish(false)
 if(p.gold<650||!resultDialog.open)throw Error('aid')
 if(p.achievements.length||Object.keys(p.achievementTimes).length||$('awardToast').childElementCount)throw Error('first clear on defeat')
 resultDialog.querySelector('[onclick*=studyFromResult]').click()
 if(study!==1||modal.hidden||resultDialog.open)throw Error('study shortcut')
 const priceBefore=p.gold
 modal.querySelector('[onclick*=purchaseTower]').click()
 if(p.gold!==priceBefore-650||!p.owned[1]||!loadGame().owned[1])throw Error('fire purchase')
 p.cores=14;research(2,5);research(3,9);closePage()
 p.gold=13000;buyCapacity(2);buyCapacity(3)
 if(p.cores||totalCapacity(p)!==8)throw Error('core purchase')
 p.gold=15000;buyCapacity(0)
 if(p.gold!==0||capacity(loadGame(),0)!==3)throw Error('upgrade')
 p.maps[0]=[]
 const r=canvas.getBoundingClientRect()
 const capture=canvas.setPointerCapture;canvas.setPointerCapture=()=>{}
 for(const [i,x,y] of [[0,59,206],[1,483,463],[2,626,213],[3,1050,352],[1,59,434],[3,483,263],[0,260,245],[0,268,335],[2,285,430],[0,285,100]]){
 chooseTower(i)
 for(const name of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(name,{clientX:r.left+x*r.width/W,clientY:r.top+y*r.height/H,pointerId:1}))
 }
 canvas.setPointerCapture=capture
 browseMap()
 if(layout().length!==9||!legalLayout(p,0,layout()))throw Error('capacity '+layout().length)
 if(dev)document.querySelector('#panel > button:last-child').click()
 chosen=0;refresh()
 return 'capacity and build mode OK'
 })()`)
 await shot('map')
 await run("focus=0;refresh()")
 await shot('tower-menu')
 await run('browseMap()')
 await run("p.level=39;p.maps[39]=transferLayout(p.maps[0],0,39);refresh();if(valid(50,320,-1)||layout().length!==9)throw Error('islands');'island OK'")
 await shot('islands')
 if(process.argv.includes('--preview')){
  for(const n of [31,34,35,42,43,46]){
   await run('p.level='+n+';refresh()')
   await shot('layout-'+(Math.floor(n/10)+1)+'-'+(n%10+1))
  }
  await run('p.level=39;refresh()')
 }
 await run("p.level=49;p.maps[49]=transferLayout(p.maps[39],39,49);refresh()")
 await shot('volcano')
 await run("start();for(let k=0;k<110;k++)step(b,.05,false);draw();if(!b.units.every(u=>Number.isFinite(u.x)))throw Error('volcano movement');last=performance.now()")
 await shot('volcano-battle')
 await run("b=null;p.level=39;refresh();start();for(let k=0;k<210;k++)step(b,.05,false);draw();last=performance.now()")
 await shot('islands-battle')
 await run("b=null;refresh()")
 await run(`(()=>{
 const o=islands(39)[0]
 zoom(2.5,o.x/bg.width,o.y/bg.height)
 if(mini.hidden||bg.width!==2800||view.z!==2.5)throw Error('zoom')
 const rect=canvas.getBoundingClientRect()
 const e={clientX:rect.left+(o.x-view.x)*rect.width/1120,clientY:rect.top+(o.y-view.y)*rect.height/640}
 const pt=point(e)
 if(pt.x!==o.x||pt.y!==o.y)throw Error('coordinate')
 if(!fits(39,o.x,o.y-46,[{x:o.x,y:o.y+46}]))throw Error('multi tower')
 return 'camera and multi tower OK'
 })()`)
 await shot('island-close')
 await run('zoom(.1)')
 await run("start();b.sent=Math.floor(b.total*.68);spawn(b,b.sent++);step(b,.05);draw();b=null;p.level=0;refresh()")
 await run(`(()=>{
 if(!sheets.towers||!sheets.world)throw Error('sprites')
 window.snapshot=JSON.stringify({...p,time:0})
 demo()
 while(b.time<22&&!b.done)step(b,.05)
 if(!b.units.some(u=>u.boss))throw Error('boss')
 tick();draw()
 return 'demo and boss OK'
 })()`)
 await shot('demo')
 await run("endDemo();if(window.snapshot!==JSON.stringify({...p,time:0}))throw Error('demo changed save');'demo isolation OK'")
 await run("showPage(5);animateBook();document.querySelectorAll('[data-mob]').length")
 await shot('book')
 await run("selectStudy(0)")
 await shot('study')
 await run("selectStudy(4);if(!modal.textContent.includes('陨击伤害随距离递减'))throw Error('starfall study');selectStudy(0);'starfall study OK'")
 await run("showPage(2);setSwap(0);rune(1);if(p.runes[0]!==1)throw Error('swap');setSwap(0);rune(0)")
 await shot('runes')
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await run("for(let j=0;j<8;j++){showPage(j);if(document.documentElement.scrollWidth>390)throw Error('overflow '+j)} selectStudy(8)")
 await shot('study-mobile')
 await run("showPage(5);modal.querySelector('.bookFilters button').click();if(modal.querySelectorAll('[data-mob]').length!==roster(p.level).length)throw Error('book filter');modal.querySelector('.bookFilters button:nth-child(2)').click();closePage();if(battlefield.hidden||!modal.hidden)throw Error('return')")
 await call('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:.75,mobile:false})
 await run(`(()=>{
 const level=p.level,types=new Set()
 for(const n of [9,19,29,39,49]){
 p.level=n;showPage(5);animateBook()
 for(const el of modal.querySelectorAll('[data-mob]')){
 const t=+el.dataset.mob
 inspectMob(t)
 if(!document.getElementById('trait').textContent.includes(abilities[t]))throw Error('trait '+t)
 if(!el.getContext('2d').getImageData(0,0,56,56).data.some(v=>v))throw Error('empty sprite '+t)
 types.add(t)
 }
 }
 p.level=level;showPage(5)
 if(types.size!==78)throw Error('bestiary count '+types.size)
 return '78 bestiary sprites and traits OK'
 })()`)
 await run("closePage();selectStudy(8);modal.querySelector('[onclick*=demo]').click();while(b.time<4.64)step(b,.05);last=performance.now();tick();b.meteors.length")
 await shot('meteor-flight')
 await run("while(b.time<5.1)step(b,.05);last=performance.now();tick();b.rows[8].hits")
 await shot('meteor-impact')
 await run(`(()=>{
 if(!b.quake)throw Error('no impact shake')
 const enabled=shakeToggle.checked
 for(let elapsed of [0,80]){
  shakeToggle.checked=true;b.quake.start=performance.now()-elapsed;beginFrame()
  const m=ctx.getTransform()
  if(!(m.a>1&&m.a<1.02))throw Error('shake scale')
  shakeToggle.checked=false;beginFrame()
  if(ctx.getTransform().a!==1)throw Error('shake off')
 }
 shakeToggle.checked=enabled
 b.quake.start=performance.now()-300;beginFrame()
 if(ctx.getTransform().a!==1)throw Error('shake decay')
 return 'shake and reduced motion OK'
 })()`)
 await run("while(b.time<6.4)step(b,.05);draw();if(!b.rows[8].dot)throw Error('missing burn');endDemo();'meteor OK'")

 await run("closePage()")
 await run(`(()=>{
 const saved=JSON.stringify(p)
 p.owned[5]=false;p.venom=0;p.wins=[];p.cores=40
 selectStudy(5)
 modal.querySelector('[onclick="research(5,6)"]').click()
 if(!p.owned[5]||p.cores!==34||learnVenom(p)||heroReady(p,9))throw Error('early venom unlock')
 p.wins=[9];p.lv[5]=15;selectStudy(9);modal.querySelector('[onclick="research(9,10)"]').click()
 for(let i=0;i<2;i++)modal.querySelector('[onclick*=learnVenom]').click()
 for(let i=0;i<2;i++)modal.querySelectorAll('[onclick*=upgradeVenom]')[i].click()
 const check=loadGame()
 if(p.cores!==0||check.venom!==2||check.venomPower!==1||check.venomSpeed!==1)throw Error('venom save')
 closePage();Object.assign(p,JSON.parse(saved))
 p.level=29;p.maps[29]=transferLayout(p.maps[0],0,29)
 p.owned[4]=true;p.lv[4]=20;p.cores=15
 research(8,15)
 if(p.owned[8])throw Error('early meteor')
 p.wins=[19];research(8,15)
 if(!p.owned[8]||p.cores||p.evolved[4])throw Error('meteor purchase')
 p.owned.fill(true);p.lv.fill(12);p.cores=32
 for(let i=0;i<8;i++){p.talent[i]=[3,2];evolve(i)}
 start()
 b=null;selectStudy(8)
 const fireButton=modal.querySelector('[onclick*=upgradeFire]')
 if(!fireButton)throw Error('missing fire upgrade')
 p.gold=8000;showPage(1);modal.querySelector('[onclick*=upgradeFire]').click()
 if(p.meteorFire!==1||loadGame().meteorFire!==1||p.gold!==0)throw Error('fire save')
 closePage()
 chosen=4;refresh();openMeteorStudy()
 p.gold=6000;update()
 modal.querySelector('[onclick*=upgradeRadius]').click()
 if(loadGame().meteorRadius!==1)throw Error('radius not saved')
 p.gold=350000;p.cores=12;p.lv[8]=35;p.wins=[29];update()
 modal.querySelector('[onclick*=buyTwin]').click()
 if(!loadGame().meteorTwin||capacity(p,8)!==2||capacity(p,4)!==1)throw Error('second meteor')
 closePage();chosen=0
 const seen=new Set()
 for(let i=0;i<10;i++){
 b=null;p.maps[29]=relocate(29,[{i,x:70,y:routes[29][0][1]+70}]);start()
 for(let j=0;j<180;j++){
 step(b,.05)
 if(i===8&&b.meteors.length){draw();seen.add(8)}
 for(const cast of b.casts){draw();if(cast.seen)seen.add(2)}
 for(const e of b.fx)if(!seen.has(e.g.i)){attackFx(e);seen.add(e.g.i)}
 }
 }
 if(seen.size!==10||summary(b).rows.reduce((n,r)=>n+r.kills,0)!==b.kills)throw Error('effects or kills '+seen.size)
 draw();showPage(6);closePage()
 b=null;Object.assign(p,JSON.parse(saved));refresh()
 return 'all effects and reports OK'
 })()`)
 await run(`(async()=>{
 const saved=JSON.stringify(p)
 const r=canvas.getBoundingClientRect()
 const point=(name,x,y)=>canvas.dispatchEvent(new PointerEvent(name,{clientX:r.left+x*r.width/W,clientY:r.top+y*r.height/H,pointerId:1}))
 const capture=canvas.setPointerCapture
 canvas.setPointerCapture=()=>{}
 p.maps[0]=[];browseMap()
 const tap=(x,y)=>{point('pointerdown',x,y);point('pointerup',x,y)}
 tap(200,200)
 if(layout().length||canvas.style.cursor!=='grab')throw Error('default hand')
 document.querySelector('#panel .tile').click()
 point('pointerdown',129,250);point('pointerup',129,250)
 if(layout().length)throw Error('road')
 point('pointerdown',200,200);point('pointerup',200,200)
 point('pointerdown',200,200);point('pointerup',413,300)
 if(layout()[0].x!==200)throw Error('road drag')
 if(placing)throw Error('sticky build')
 tap(200,200)
 if(focus!==0||$('towerMenu').hidden||layout().length!==1)throw Error('inspect')
 start();tap(200,200)
 if(focus!==0||$('towerMenu').hidden||!$('moveTower').hidden||!$('removeTower').hidden)throw Error('battle inspection')
 b=null;browseMap();tap(200,200)
 $('moveTower').click();tap(129,250)
 if(layout()[0].x!==200)throw Error('bad move')
 tap(310,300)
 if(Math.abs(layout()[0].x-310)>2)throw Error('move')
 point('pointerdown',310,300)
 await new Promise(resolve=>setTimeout(resolve,480))
 point('pointermove',200,200);point('pointerup',200,200)
 if(layout()[0].x!==200||drag!==-1)throw Error('hold')
 const touch=(name,id,x)=>canvas.dispatchEvent(new PointerEvent(name,{clientX:r.left+x,clientY:r.top+100,pointerType:'touch',pointerId:id}))
 touch('pointerdown',1,100);touch('pointerdown',2,200);touch('pointermove',2,300)
 touch('pointerup',2,300);touch('pointerup',1,100)
 if(view.z!==2||layout().length!==1||focus!==-1)throw Error('pinch')
 const previous=view.x
 point('pointerdown',500,300);point('pointermove',300,300);point('pointerup',300,300)
 if(view.x<=previous||layout()[0].x!==200)throw Error('pan')
 zoom(.1);tap(200,200);$('removeTower').click()
 if(layout().length||!$('towerMenu').hidden)throw Error('remove')
 chooseTower(0);window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
 if(placing)throw Error('cancel')
 canvas.setPointerCapture=capture
 p.gold=10000;p.lv[0]=3;showPage(1)
 if(canTrain(p,0,1))throw Error('gate')
 for(let k=0;k<3;k++)train(0,0)
 train(0,1)
 if(p.talent[0][1]!==1)throw Error('train')
 closePage();Object.assign(p,JSON.parse(saved));refresh()
 return 'placement and talent OK'
 })()`)
 await run(`(()=>{
 const game=battle(p,0,[])
 b=game
 for(let i=0;i<8;i++){
  const x=150+(i%4)*265,y=165+Math.floor(i/4)*300
  const g={i,x:x-90,y:y+64}
  const points=[[x,y],[x+33,y-32],[x-38,y+24],[x+35,y+38]]
  b.fx.push({x,y,g,start:-.15,end:.26,radius:82,points,amount:135,ult:false})
  for(let k=0;k<6;k++){
   const u={x:x-90+36*k,y:y+108,d:k,type:breed.indexOf(k),hp:1}
   hurt(b,u,i,1);leaveMark(b,u)
  }
 }
 if(b.marks.size!==48)throw Error('missing residue')
 draw();window.testMarks=b;b=null;return '48 residue types OK'
 })()`)
 await shot('tower-effects')
 for(const [frame,name] of [[5,'surge'],[12,'bloom'],[19,'pool']]){
 await run(`(()=>{
 const saved=p.maps[0]
 p.maps[0]=[{i:9,x:260,y:375}]
 b=battle({...p,venom:2},0,layout())
 b.sent=b.total
 spawn(b,1)
 Object.assign(b.units[0],{type:0,v:0,d:400,hp:1e7,max:1e7,off:0,venomStacks:9,boneEnd:3,boneDot:0,poison:3})
 spawn(b,2);Object.assign(b.units[1],{d:402,v:0,hp:1e6,max:1e6})
 for(let k=0;k<${frame};k++)step(b,.05)
 if(${frame}===5?!b.casts.length:!b.bogs.length||!b.rows[9].executes)throw Error('miasma timing')
 draw();b=null;p.maps[0]=saved
 })()`)
 await shot('bone-'+name)
 }
 await run(`(()=>{
 b=window.testMarks;delete window.testMarks
 for(let k=0;k<700;k++)leaveMark(b,{x:k*16,y:12,type:0,finish:2})
 if(b.marks.size!==360)throw Error('residue limit')
 b.time=8;drawRemains()
 if(b.marks.size)throw Error('residue expiration')
 b=null;refresh();return 'residue cleanup OK'
 })()`)
 await run("for(let i=0;i<6;i++){showPage(i);closePage()} p.mode=2;start();tick();while(!b.done)step(b,.05);finish(false);[p.gold,p.level,p.cores]")
 await wait(350)
 await shot('settlement-win')
 await run("if(!p.achievements.includes('first-clear')||loadGame().achievements.filter(id=>id==='first-clear').length!==1||!Number.isFinite(p.achievementTimes['first-clear'])||loadGame().achievementTimes['first-clear']!==p.achievementTimes['first-clear']||!$('awardToast').matches(':popover-open')||!$('awardToast').querySelector('.common .achievementDisc svg')||!$('awardToast').textContent.includes('喜报！勇者终于通关了 1-1')||!resultDialog.open)throw Error('first clear achievement')")
 await wait(2500)
 await run("if(!resultDialog.open||b||p.level!==0||!p.pendingResult.win||!resultDialog.innerText.includes('MVP')||!$('awardToast').hidden)throw Error('settlement wait');localStorage.setItem('beforeConfirm',JSON.stringify([p.gold,p.runs,p.cores]))")
 await call('Page.reload');await wait(800)
 await run("if(!p.achievements.includes('first-clear')||!Number.isFinite(p.achievementTimes['first-clear'])||loadGame().achievementTimes['first-clear']!==p.achievementTimes['first-clear']||$('awardToast').childElementCount)throw Error('first clear persisted')")
 await run("if(!resultDialog.open||JSON.stringify([p.gold,p.runs,p.cores])!==localStorage.getItem('beforeConfirm'))throw Error('reward duplicated');resultDialog.querySelector('.start').click()")
 await run("if(!b||b.n!==1||b.guns.length!==9)throw Error('carry');[b.n,b.time,loadGame().gold]")
 await run("b.hp=1;spawn(b,1);b.units.at(-1).d=b.path.length;step(b,.05);finish(false);if(!resultDialog.open||p.pendingResult.win||p.level!==1||!p.pendingResult.advice[0].includes('漏过'))throw Error('defeat')")
 await shot('settlement-loss')
 await run("resultDialog.querySelector('.start').click();if(!b||b.n!==1)throw Error('retry');stopRun();resultDialog.querySelector('[data-action=stay]').click();if(b||resultDialog.open||p.pendingResult||loadGame().pendingResult||p.level!==1)throw Error('stay');document.querySelector('#panel .tile').click();if(!placing)throw Error('edit');browseMap();start();if(!b)throw Error('restart');b.win=true;finish(false);resultDialog.querySelector('[data-action=retry]').click();if(!b||b.n!==1)throw Error('replay');p.mode=3;finish(false);resultDialog.querySelector('[data-action=back]').click();if(!b||b.n!==0)throw Error('back');'settlement OK'")
 await run(`stopRun();confirmResult('stay')
 p.gold=350000;p.cores=.2;p.wins=[];p.stars={}
 showPage(3)
 const exchangeButton=()=>modal.querySelector('button[onclick*="exchangeCore"]')
 if(exchangeButton())throw Error('exchange before final clear')
 p.wins.push(39);showPage(3);exchangeButton().click()
 if(p.gold!==150000)throw Error('chapter four exchange')
 p.wins=Array.from({length:lastLevel+1},(_,i)=>i);showPage(3);exchangeButton().click()
 if(p.gold!==50000||!exchangeButton().disabled)throw Error('final exchange')
 for(const n of p.wins)p.stars[n]=3
 showPage(3);exchangeButton().click()
 if(p.gold!==0||p.cores!==3.2||!exchangeButton().disabled||loadGame().cores!==3.2)throw Error('exchange or persistence')
 closePage();'core exchange OK'`)
 await run(`switchSlot(6,true)
 p.maps[0]=[{i:0,x:59,y:206},{i:0,x:260,y:245}]
 start()
 if(p.stageAttempts[0].total!==1||loadGame().stageAttempts[0].total!==1)throw Error('attempt start')
 Object.assign(b,{win:false,done:true,hp:0,kills:10,leaks:b.total-10,time:10})
 finish(false);confirmResult('stay')
 if(p.stageAttempts[0].clear!==null||p.stageAttempts[0].threeStar!==null)throw Error('failure milestone')
 start();stopRun()
 if(p.stageAttempts[0].total!==2||p.stageAttempts[0].clear!==null)throw Error('manual attempt')
 confirmResult('stay')
 start()
 Object.assign(b,{win:true,done:true,hp:70,kills:b.total-1,leaks:1,time:20})
 finish(false)
 if(!resultDialog.textContent.includes('本关尝试 3 次')||!resultDialog.textContent.includes('首次通关 第 3 次')||
  !resultDialog.textContent.includes('首次三星 尚未达成'))throw Error('two star settlement attempt')
 confirmResult('stay')
 if(JSON.stringify(p.stageAttempts[0])!==JSON.stringify({total:3,clear:3,threeStar:null,legacy:false}))throw Error('clear attempt')
 start()
 Object.assign(b,{win:true,done:true,hp:100,kills:b.total,leaks:0,time:25})
 finish(false)
 if(!resultDialog.textContent.includes('本关尝试 4 次')||!resultDialog.textContent.includes('首次通关 第 3 次')||
  !resultDialog.textContent.includes('首次三星 第 4 次'))throw Error('three star settlement attempt')
 const savedAttempt=loadGame().stageAttempts[0]
 if(JSON.stringify(savedAttempt)!==JSON.stringify({total:4,clear:3,threeStar:4,legacy:false}))throw Error('attempt persisted')
 confirmResult('stay');showPage(0)
 if(!modal.textContent.includes('尝试 4 · 首通 3 · 三星 4'))throw Error('attempt stage display')
 if(!modal.textContent.includes('霜寒')||!modal.textContent.includes('减速效果 -50%')||!modal.textContent.includes('免疫冻结'))throw Error('frost climate display')
 closePage();'stage attempts OK'`)
 await run(`const originalGrant=grantAchievements,events=[]
 try{
  grantAchievements=(event,context)=>{if(event==='battle.settled')events.push(context);return originalGrant(event,context)}
  switchSlot(7,true)
  p.maps[0]=[{i:0,x:59,y:206},{i:0,x:260,y:245}]
  start()
  Object.assign(b,{win:true,done:true,hp:70,kills:b.total-1,leaks:1,time:20})
  finish(false)
  if(events.length!==1)throw Error('battle settle event')
  const c=events[0]
  if(c.n!==0||!c.win||c.manual||c.hp!==70||c.stars!==2||c.attempt!==1||!c.firstClear||c.report.n!==0||
   !Array.isArray(c.towers)||c.towers.join()!=='arrow'||!c.result||c.result.win!==true||c.payout.g<=0)throw Error('settlement context')
  confirmResult('stay')
 }finally{grantAchievements=originalGrant;clearAwardNotices()}
 closePage();'battle settlement context OK'`)
 await run(`switchSlot(8,true)
 p.maps[0]=[{i:0,x:59,y:206},{i:0,x:260,y:245}]
 for(let i=1;i<=6;i++){
  start()
  Object.assign(b,{win:false,done:true,hp:0,kills:10,leaks:b.total-10,time:10})
  finish(false)
  if(i<6){
   if(p.achievements.includes('try-again')||!resultDialog.open)throw Error('retry achievement early '+i)
   confirmResult('stay')
  }
 }
 if(!p.achievements.includes('try-again')||!Number.isFinite(p.achievementTimes['try-again'])||
  !loadGame().achievements.includes('try-again')||loadGame().achievementTimes['try-again']!==p.achievementTimes['try-again'])throw Error('retry achievement unlock')
 if(!$('awardToast').matches(':popover-open')||!$('awardToast').textContent.includes('再试一次，再试一次就好……')||!$('awardToast').querySelector('.rare .achievementDisc svg'))throw Error('retry achievement toast')
 confirmResult('stay');showPage(9)
 const retryCard=[...$('achievementCards').children].find(card=>card.textContent.includes('再试一次'))
 if(!retryCard||!retryCard.classList.contains('rare')||retryCard.disabled)throw Error('retry achievement card')
 retryCard.click()
 if(!$('achievementDetail').open||$('awardInfo').querySelector('p').textContent!=='勇者已经第六次回到同一关，并且依然没有通关。冒险者工会坚持称之为「战术复盘」，前线小怪更愿意称之为「回城补给路线」。'||
  $('awardInfo').querySelector('.achievementMethod')?.textContent!=='获取方式：在同一关卡累计尝试 6 次及以上仍未通关，失败、重试和手动停止均计入。')throw Error('retry achievement detail')
 $('achievementDetail').close();closePage();clearAwardNotices();'retry achievement OK'`)
 await call('Browser.close');ws.close()
})().catch(e=>{console.error(e);proc.kill();process.exitCode=1})
