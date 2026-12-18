function slotSummary(data){
 return '关卡 '+label(data.level)+'　金币 '+data.gold.toLocaleString()+'　◆ '+data.cores+'　'+data.runs+' 场<br><small>'+new Date(data.time).toLocaleString('zh-CN',{hour12:false})+'</small>'
}
function slotsPage(){
 try{
 const checkpoint=JSON.parse(localStorage.getItem(manualKey(activeSlot)))
 let html='<div class="card"><h3>存档 '+activeSlot+' · 手动存档点</h3>'+
 (checkpoint?slotSummary(checkpoint):'尚未手动保存')+'<div>'+
 btn('保存当前进度','checkpointAction(false)')+btn('读取存档点','checkpointAction(true)',false,!checkpoint)+'</div></div>'+
 '<p>每个档位独立自动保存。读取手动存档点会回到保存时的布阵与养成进度。自动保存不会覆盖手动存档点。</p><div class="grid">'
 for(let id=1;id<=8;id++){
 const current=id===activeSlot
 const data=current?p:JSON.parse(localStorage.getItem(slotKey(id)))
 html+='<div class="card '+(current?'current-slot':'')+'"><div class="row"><b>存档 '+id+'</b>'+
 '<div>'+btn(current?'正在使用':data?'加载存档':'新建存档','switchSlot('+id+','+!data+')',current,current)+
 (data?'<button class="deleteSlot" aria-label="删除存档 '+id+'" onclick="deleteSlot('+id+')">删除</button>':'')+'</div></div>'+
 (data?slotSummary(data):'<small>空档位 · 从 1-1 开始</small>')+'</div>'
 }
 return html+'</div>'
 }catch{return '<p>无法访问本地存档，请检查浏览器存储权限。</p>'}
}
function deleteSlot(id){
 if(b||timer||p.pendingResult||!Number.isInteger(id)||id<1||id>8)return
 try{
  const current=id===activeSlot
  const data=current?p:JSON.parse(localStorage.getItem(slotKey(id)))
  if(!data)return showPage(7)
  let nextId=id,next=null
  if(current)for(let i=1;i<=8;i++){
   if(i===id)continue
   const other=JSON.parse(localStorage.getItem(slotKey(i)))
   if(other?.lv){nextId=i;next=other;break}
  }
  const after=current?(next?'删除后将切换到存档 '+nextId+'。':'这是最后一个存档，删除后将在此档位重新开始。'):''
  if(!confirm('确定删除存档 '+id+'（关卡 '+label(data.level)+'，已进行 '+data.runs+' 场）？\n自动进度和手动存档点都会永久删除，无法撤销。\n'+after))return
  if(current)localStorage.setItem(activeKey,String(nextId))
  localStorage.removeItem(manualKey(id))
  localStorage.removeItem(slotKey(id))
  if(current){
   activeSlot=nextId
   resumeSlot(next||fresh(),'已删除存档 '+id+'。'+after)
  }
  showPage(7)
 }catch{alert('删除未完成，请检查浏览器存储权限。')}
}
function resumeSlot(data,message){
 clearAwardNotices()
 for(const k of Object.keys(p))delete p[k]
 Object.assign(p,fresh(),data)
 migrateMaps(p,data.mapVersion||1)
 chosen=0;resetMapInput()
 closePage();refresh();note(message);reconcileAchievements()
}
function switchSlot(id,create){
 if(b||timer||id===activeSlot||!Number.isInteger(id)||id<1||id>8)return
 try{
 const raw=localStorage.getItem(slotKey(id))
 if(create!==(raw===null))return showPage(7)
 const next=create?fresh():JSON.parse(raw)
 if(!next?.lv||!save())throw Error()
 if(create)localStorage.setItem(slotKey(id),JSON.stringify(next))
 localStorage.setItem(activeKey,String(id))
 activeSlot=id
 resumeSlot(next,(create?'已新建':'已加载')+'存档 '+id+'，原档位已自动保存。')
 }catch{alert('切换失败，请检查本地存储空间和权限。')}
}
function checkpointAction(read){
 if(b||timer)return
 try{
 const name=manualKey(activeSlot),raw=localStorage.getItem(name)
 if(read){
 if(!raw||!confirm('读取存档点将替换本档位当前进度，保存后获得的资源和升级将回退。继续吗？'))return
 const next=JSON.parse(raw)
 if(!next?.lv)throw Error()
 next.time=Date.now()
 localStorage.setItem(slotKey(activeSlot),JSON.stringify(next))
 resumeSlot(next,'已读取存档 '+activeSlot+' 的手动存档点。')
 }else{
 if(raw&&!confirm('覆盖存档 '+activeSlot+' 原有的手动存档点？'))return
 if(!save())throw Error()
 localStorage.setItem(name,JSON.stringify(p))
 showPage(7)
 }
 }catch{alert('存档操作失败，请检查本地存储空间和权限。')}
}
