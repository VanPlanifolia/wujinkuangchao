module.exports=async({call,run,shot,wait})=>{
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
 const size=async(width,height)=>{
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true})
  await wait(160)
 }
 await size(844,390)
 await shot('phone-board')
 await run(`if(!phoneView.matches)throw Error('layout');document.querySelector('#quick button').click()`)
 const rect=(await call('Runtime.evaluate',{expression:'canvas.getBoundingClientRect().toJSON()',returnByValue:true})).result.value
 const touch=(type,...points)=>call('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map(([x,y],id)=>({id,x:rect.x+x*rect.width/1120,y:rect.y+y*rect.height/640}))})
 await touch('Start',[59,206]);await touch('End');await wait(120)
 await run("if(!layout().length)throw Error('place');'placed'")
 await touch('Start',[59,206]);await wait(490);await touch('Move',[59,434]);await touch('End')
 await run("if(Math.abs(layout()[0].y-434)>4)throw Error('long press');'moved'")
 await touch('Start',[59,434]);await touch('End')
 await run("if(focus!==0||$('towerMenu').hidden)throw Error('menu');browseMap();cycleQuality();if(graphics.marks!==50)throw Error('quality')")
 await touch('Start',[350,260],[650,260]);await touch('Move',[200,260],[800,260]);await touch('End')
 await run("if(view.z<1.5)throw Error('pinch');zoom(1/view.z);start();toggleDrawer('stats')")
 await wait(350);await shot('phone-dps')
 await size(390,844)
 await run("if(!b||getComputedStyle($('rotate')).display==='none')throw Error('rotate')")
 await size(667,320)
 await run("if(!b)throw Error('lost battle');stopRun()")
 await shot('phone-result')
 await run("resultDialog.querySelector('[data-action=stay]').click();if(b||p.pendingResult)throw Error('settlement')")
 for(const [w,h] of [[568,320],[844,390],[915,412]]){
  await size(w,h)
  await run(`for(let j=0;j<8;j++){showPage(j);if(document.documentElement.scrollWidth>innerWidth+1)throw Error(j+' overflow '+innerWidth)}closePage();'pages '+innerWidth`)
 }
 await size(568,320);await run('toggleDrawer("nav")');await shot('phone-menu')
 await run("if(document.querySelector('header').getBoundingClientRect().left>10)throw Error('drawer')")
 await run('showPage(1)');await shot('phone-study')
}