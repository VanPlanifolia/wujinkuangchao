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
 await call('Page.navigate',{url:require('url').pathToFileURL(entry).href})
 await wait(650)
 const run=async expression=>{let x=await call('Runtime.evaluate',{expression,returnByValue:true});console.log(x.exceptionDetails?.exception?.description||x.result.value);if(x.exceptionDetails)process.exitCode=1}
 await call('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:.75,mobile:false})
 const screenshotDir=path.resolve(__dirname,'..','spin')
 const shot=async name=>{
  if(!process.argv.includes('--preview'))return
  fs.mkdirSync(screenshotDir,{recursive:true})
  const {data}=await call('Page.captureScreenshot')
  fs.writeFileSync(path.join(screenshotDir,name+'.png'),Buffer.from(data,'base64'))
 }
 await run(`(()=>{
 p.gold=888;p.lv[0]=4;p.lastReport={n:1}
 refresh();showPage(7)
 modal.querySelector('.card button').click()
 p.gold=111;p.lv[0]=9;refresh()
 modal.querySelectorAll('.grid button')[1].click()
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
 return 'reload, rollback and isolation OK'
 })()`)
 await run(`(()=>{
 const dev=typeof planFormation==='function'
 if(dev===${process.argv.includes('--single')}||document.body.innerText.includes('推荐布阵')!==dev)throw Error('planner exposure')
 if(layout().length)throw Error('unexpected placements')
 p.gold=15000;buyCapacity(0)
 if(p.gold!==0||capacity(loadGame(),0)!==3)throw Error('upgrade')
 p.maps[0]=[]
 const r=canvas.getBoundingClientRect()
 const capture=canvas.setPointerCapture;canvas.setPointerCapture=()=>{}
 for(const [i,x,y] of [[0,59,206],[1,483,463],[2,626,213],[3,1050,352],[1,59,434],[3,483,263],[0,260,245],[0,268,335],[2,285,430],[0,285,100]]){
 chosen=i
 for(const name of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(name,{clientX:r.left+x*r.width/W,clientY:r.top+y*r.height/H,pointerId:1}))
 }
 canvas.setPointerCapture=capture
 if(layout().length!==9||!legalLayout(p,0,layout()))throw Error('capacity '+layout().length)
 if(dev)document.querySelector('#panel button:last-child').click()
 chosen=0;refresh()
 return 'capacity and build mode OK'
 })()`)
 await shot('map')
 await run("p.level=39;p.maps[39]=transferLayout(p.maps[0],0,39);refresh();if(valid(50,320,-1)||layout().length!==9)throw Error('islands');'island OK'")
 await shot('islands')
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
 await run("modal.close();showPage(1);modal.querySelector('[onclick*=demo]').click();while(b.time<4.64)step(b,.05);last=performance.now();tick();b.meteors.length")
 await shot('meteor-flight')
 await run("while(b.time<5.1)step(b,.05);last=performance.now();tick();b.rows[4].hits")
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
 await run("while(b.time<6.4)step(b,.05);draw();if(!b.rows[4].dot)throw Error('missing burn');endDemo();'meteor OK'")

 await run("modal.close()")
 await run(`(()=>{
 const saved=JSON.stringify(p)
 p.level=29;p.maps[29]=transferLayout(p.maps[0],0,29)
 p.owned.fill(true);p.lv.fill(12);p.cores=32
 for(let i=0;i<8;i++){p.talent[i]=[3,2];evolve(i)}
 start()
 b=null;showPage(1)
 const fireButton=modal.querySelector('[onclick*=upgradeFire]')
 if(!fireButton)throw Error('missing fire upgrade')
 p.gold=8000;showPage(1);modal.querySelector('[onclick*=upgradeFire]').click()
 if(p.meteorFire!==1||loadGame().meteorFire!==1||p.gold!==0)throw Error('fire save')
 modal.close()
 chosen=4;refresh();openMeteorStudy()
 p.gold=6000;update()
 modal.querySelector('[onclick*=upgradeRadius]').click()
 if(loadGame().meteorRadius!==1)throw Error('radius not saved')
 p.gold=350000;p.cores=12;p.lv[4]=35;p.wins=[29];update()
 modal.querySelector('[onclick*=buyTwin]').click()
 if(!loadGame().meteorTwin||capacity(p,4)!==2)throw Error('second meteor')
 modal.close();chosen=0
 const seen=new Set()
 for(let i=0;i<8;i++){
 p.maps[29]=relocate(29,[{i,x:70,y:routes[29][0][1]+70}]);start()
 for(let j=0;j<180;j++){
 step(b,.05)
 if(i===4&&b.meteors.length){draw();seen.add(4)}
 for(const e of b.fx)if(!seen.has(e.g.i)){attackFx(e);seen.add(e.g.i)}
 }
 }
 if(seen.size!==8||p.evolved.includes(false)||summary(b).rows.reduce((n,r)=>n+r.kills,0)!==b.kills)throw Error('effects or kills '+seen.size)
 draw();showPage(6);modal.close()
 b=null;Object.assign(p,JSON.parse(saved));refresh()
 return 'all effects and reports OK'
 })()`)
 await run(`(()=>{
 const saved=JSON.stringify(p)
 const r=canvas.getBoundingClientRect()
 const point=(name,x,y)=>canvas.dispatchEvent(new PointerEvent(name,{clientX:r.left+x*r.width/W,clientY:r.top+y*r.height/H,pointerId:1}))
 const capture=canvas.setPointerCapture
 canvas.setPointerCapture=()=>{}
 p.maps[0]=[]
 point('pointerdown',129,250);point('pointerup',129,250)
 if(layout().length)throw Error('road')
 point('pointerdown',200,200);point('pointerup',200,200)
 point('pointerdown',200,200);point('pointerup',413,300)
 if(layout()[0].x!==200)throw Error('road drag')
 point('pointerdown',200,200);point('pointermove',310,300);point('pointerup',310,300)
 if(Math.abs(layout()[0].x-310)>2)throw Error('move')
 canvas.setPointerCapture=capture
 p.gold=10000;p.lv[0]=3;showPage(1)
 if(canTrain(p,0,1))throw Error('gate')
 for(let k=0;k<3;k++)train(0,0)
 train(0,1)
 if(p.talent[0][1]!==1)throw Error('train')
 modal.close();Object.assign(p,JSON.parse(saved));refresh()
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
 await run(`(()=>{
 b=window.testMarks;delete window.testMarks
 for(let k=0;k<700;k++)leaveMark(b,{x:k*16,y:12,type:0,finish:2})
 if(b.marks.size!==360)throw Error('residue limit')
 b.time=8;drawRemains()
 if(b.marks.size)throw Error('residue expiration')
 b=null;refresh();return 'residue cleanup OK'
 })()`)
 await run("for(let i=0;i<6;i++){showPage(i);modal.close()} p.mode=2;start();tick();while(!b.done)step(b,.05);finish(false);[p.gold,p.level,p.cores]")
 await wait(2500)
 await run("if(!b||b.n!==1||b.guns.length!==9)throw Error('carry');[b.n,b.time,loadGame().gold]")
 await call('Browser.close');ws.close()
})().catch(e=>{console.error(e);proc.kill();process.exitCode=1})
