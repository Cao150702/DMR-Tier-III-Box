import {jp1,cameraSide} from './hardware.js'
import {createViewer} from './render.js'
import {cardFor,focusPoint as focused} from './guide.js'

const find=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
const clamp=(value,lower=0,upper=1)=>Math.max(lower,Math.min(value,upper))
const mix=(start,end,step)=>start+(end-start)*step
const smooth=(value,low=0,high=1)=>{
  const ratio=clamp((value-low)/(high-low))
  return ratio*ratio*(3-2*ratio)
}
const track=find('.journey')
const scene=find('.stage')
const mount=find('#mount')
const orbit=find('.orbit')
const shadow=find('.lift')
const chapters=all('.phase')
const layers=find('.inside')
const network=find('.network')
const nodes=find('.nodes')
const choices=all('.options [data-option]')
const options=all('.answers article')
const layerAnchor=find('#layers')
const routeAnchor=find('#route')
const membership=find('#membership')
const feedback=find('.end-note')
const insideSlot=find('.layers-slot')
const initialSlot=find('.front-slot')
const routeSlot=find('.origin-slot')
const dialog=find('#inspect')
const socket=find('#socket')
const rotation=find('#rotation')
const spot=find('.spot')
const solder=find('#solder')
const edges=all('.flow')
const maxZoom=3.8
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
const slotStyle=()=>matchMedia('(max-width:744px),(max-width:960px) and (max-aspect-ratio:4/5)').matches
const startPose={pitch:-30,yaw:-13,roll:16,stack:true,split:10.35}
const splitPose={pitch:-54,yaw:9,roll:-12,stack:true,split:27.7}
const endpointPose={pitch:-34,yaw:-8,roll:11,stack:true,split:10.35}
const closeUp=cameraSide(jp1)
const viewerPresets={
  view:{pitch:-28,yaw:-11,roll:12,zoom:1,center:[0,0,0]},
  front:{pitch:0,yaw:0,roll:0,zoom:1,center:[0,0,0]},
  back:{pitch:0,yaw:180,roll:0,zoom:1,center:[0,0,0]},
  jp:{pitch:0,yaw:0,roll:0,zoom:3.2,center:focused}
}
const staticMode=()=>reduced.matches||innerHeight<630||slotStyle()&&innerHeight<713||innerWidth<325
let viewer
let moving=false
let pending=0
let motionProgress=-1
let layouts=[]
let viewportHeight=0
let duration=0
let viewerPose=viewerPresets.view
let activePreset='view'
let hand=null
let moveRequest=0
let selectedVisit=''
let lastChapter=-1
let previousKey=''
let previousModal=''

function selectOption(selected){
  for(const key of choices)key.setAttribute('aria-pressed',String(key.dataset.option===selected))
  for(const answer of options)answer.hidden=answer.id!==selected
}
for(const button of choices)button.onclick=()=>selectOption(button.dataset.option)
selectOption('duplex')
membership.onclick=()=>{
  const disconnected=network.classList.toggle('off')
  membership.textContent=disconnected?'让乙重新入组':'让乙退出话组'
  find('.listen strong').textContent=disconnected?'乙已退组':'乙收听'
  nodes.setAttribute('aria-label',disconnected?'甲经本站向核心网发话，异地站没有本组成员，不转播':'甲发话，经本站、核心网和异地站传到乙的手台。')
  feedback.querySelector('h3').textContent=disconnected?'乙仍在站内，但听不到这一组':'乙能收到这次组呼'
  feedback.querySelector('p').textContent=disconnected?'这个例子里，异地站只有乙一人。乙退出话组后，这个组在异地站没有听众，核心网就不再向它转发。':'两人加入了同一话组。核心网把话音转到乙所在的站，再由该站发给手台。'
}
function rectFor(slot){
  const bounds=slot.getBoundingClientRect()
  return {width:Math.round(bounds.width),height:Math.round(bounds.height),x:bounds.left+bounds.width/2,y:bounds.top-scene.getBoundingClientRect().top+bounds.height/2}
}
function snapshot(slot,pose){
  const frame=rectFor(slot)
  if(!frame.width||!frame.height)return
  const poster=slot.querySelector('canvas')||document.createElement('canvas')
  slot.classList.add('flat-frame')
  const target={width:Math.min(1280,frame.width*1.3),height:Math.min(1400,frame.height*1.3)}
  viewer.draw(pose,target)
  poster.width=viewer.surface.width
  poster.height=viewer.surface.height
  poster.getContext('2d').drawImage(viewer.surface,0,0)
  poster.setAttribute('aria-hidden','true')
  if(!poster.isConnected)slot.append(poster)
}
function showPhase(index){
  if(lastChapter===index)return
  lastChapter=index
  chapters.forEach((section,chapter)=>{
    section.inert=moving&&chapter!==index
  })
}
function travel(){
  pending=0
  if(!moving||dialog.open)return
  const place=clamp(-track.getBoundingClientRect().top/duration)
  if(motionProgress===place)return
  motionProgress=place
  const first=smooth(place,.014,.435)
  const second=smooth(place,.572,.774)
  showPhase(place<.222?0:place<.662?1:2)
  nodes.style.opacity=smooth(place,.752,.797)
  nodes.style.setProperty('--arrival',String(smooth(place,.98,.997)))
  const step=(origin,middle,destination)=>mix(mix(origin,middle,first),destination,second)
  const pose={
    pitch:step(startPose.pitch,splitPose.pitch,endpointPose.pitch),
    yaw:step(startPose.yaw,splitPose.yaw,endpointPose.yaw),
    roll:step(startPose.roll,splitPose.roll,endpointPose.roll),
    split:step(startPose.split,splitPose.split,endpointPose.split),
    stack:true
  }
  const [from,mid,to]=layouts
  const size=step(1,Math.min(mid.width/from.width,mid.height/from.height),Math.min(to.width/from.width,to.height/from.height))
  const xCenter=step(from.x,mid.x,to.x)
  const yCenter=step(from.y,mid.y,to.y)
  orbit.style.transform='translate3d('+(xCenter-from.width*size/2)+'px,'+(yCenter-from.height*size/2)+'px,0) scale('+size+')'
  shadow.style.opacity=step(.65,.48,.3)
  const state=[pose.pitch,pose.roll,pose.split,from.width,from.height].join('_')
  if(state!==previousKey){
    viewer.draw(pose,from)
    previousKey=state
  }
  edges.forEach((edge,index)=>{
    const amount=clamp((place-.822-index*.037)/.058)
    edge.style.setProperty('--amount',amount*100+'%')
    edge.style.setProperty('--pulse',String(amount===0||amount===1?0:1))
  })
}
function requestTravel(){
  if(!pending&&moving)pending=requestAnimationFrame(travel)
}
function compose(){
  if(dialog.open){renderDetail();return}
  const isSmall=slotStyle()
  const currentId=location.hash
  const atChapter=currentId==='#layers'||currentId==='#route'
  const anchor=atChapter?find(currentId):null
  const preserve=anchor&&Math.abs(anchor.getBoundingClientRect().top)<4
  moving=!staticMode()
  document.documentElement.classList.toggle('moving',moving)
  motionProgress=-1
  previousKey=''
  lastChapter=-1
  nodes.style.opacity=''
  for(const edge of edges)edge.style.removeProperty('--pulse')
  layerAnchor.style.top=''
  routeAnchor.style.top=''
  routeAnchor.style.bottom=''
  for(const section of chapters){
    section.inert=false
  }
  for(const slot of [initialSlot,insideSlot,routeSlot])slot.querySelector('canvas')?.remove()
  viewportHeight=scene.offsetHeight
  duration=track.offsetHeight-viewportHeight
  const expanse=[initialSlot,insideSlot,routeSlot].map(rectFor)
  if(moving&&(expanse.some(frame=>frame.width<1||frame.height<1)||duration<10||chapters.some(section=>section.scrollHeight>section.clientHeight+5))) {
    moving=false
    document.documentElement.classList.remove('moving')
  }
  if(moving){
    layouts=expanse
    orbit.style.width=layouts[0].width+'px'
    orbit.style.height=layouts[0].height+'px'
    snapshot(find('.twin'),endpointPose)
    if(preserve)anchor.scrollIntoView()
    travel()
  }else{
    layerAnchor.style.top=layers.offsetTop+'px'
    routeAnchor.style.top=network.offsetTop+'px'
    routeAnchor.style.bottom='auto'
    showPhase(-1)
    snapshot(initialSlot,isSmall?{...startPose,roll:10}:startPose)
    snapshot(insideSlot,splitPose)
    snapshot(routeSlot,endpointPose)
    snapshot(find('.twin'),endpointPose)
    if(preserve)anchor.scrollIntoView()
  }
}
function setTip(key){
  if(previousModal===key)return
  previousModal=key
  const copy={
    front:['JP1 在三个圆孔的正下方','两颗射频芯片朝向你，长排焊点在上。看右上方的三个圆孔，再往下找到标有 JP1 的小白框。'],
    jp:['白框里的两个焊盘','从左到右，三个孔旁分别标着 +3.3V、GND 和 +5V。沿中间的 GND 往下看，白框在 JP1 字样的上方。'],
    covered:['焊锡可能遮住两个焊盘','仍然认准白框和下方的 JP1 字样。画面模拟了焊锡覆盖的样子，不代表实板已导通。'],
    back:['这面能看到 JP2','两排黑色插座朝向你时，右边另一对白框焊盘标的是 JP2。要找 JP1，请翻到有两颗射频芯片的那面。'],
    free:['先核对板子上的版本号','看板边印的型号和版本，和上方一致再继续。拖动可以看两面，也可以直接定位 JP1。']
  }[key]
  find('.cue h3').textContent=copy[0]
  find('.cue p').textContent=copy[1]
  find('[data-pose="jp"] span').textContent=['jp','covered'].includes(key)?'查看 JP1 全板位置':key==='back'?'翻面定位 JP1':key==='front'?'放大 JP1':'定位 JP1'
}
function renderDetail(){
  if(!dialog.open)return
  const frame={width:socket.clientWidth,height:socket.clientHeight}
  if(!frame.width||!frame.height)return
  const view=viewer.draw({...viewerPose,split:0,stack:false,solder:solder.checked},frame)
  const selected=activePreset==='jp'||activePreset==='front'
  const point=view.screen(closeUp)
  const sizeX=Math.max(21,view.zoom*(jp1.width+1.02))
  const sizeY=Math.max(14,view.zoom*(jp1.height+.72))
  spot.hidden=!(selected&&view.front&&point.x>sizeX/2&&point.y>sizeY/2&&point.x<frame.width-sizeX/2-71&&point.y<frame.height-sizeY/2)
  if(!spot.hidden) {
    spot.toggleAttribute('data-near',activePreset==='jp')
    spot.setAttribute('aria-label',activePreset==='jp'?'在整块板上查看 JP1':'放大短接点 JP1')
    spot.classList.toggle('mini',view.zoom<9)
    spot.style.left=point.x+'px'
    spot.style.top=point.y+'px'
    spot.style.width=sizeX+'px'
    spot.style.height=sizeY+'px'
  }
  for(const button of all('.tools [data-pose]'))button.setAttribute('aria-pressed',String(button.dataset.pose===activePreset))
  find('#magnification').textContent=Number(viewerPose.zoom.toFixed(1))+'×'
  find('#minus').disabled=viewerPose.zoom<=.75
  find('#plus').disabled=viewerPose.zoom>=maxZoom
  if(!moveRequest){
    const back=activePreset==='back'&&viewerPose.zoom<=1.04
    find('.controls small').textContent=spot.hidden?'拖动旋转 · 方向键微调':'点 JP1 切换远近 · 拖动旋转'
    setTip(back?'back':spot.hidden?'free':activePreset==='jp'&&solder.checked?'covered':activePreset)
  }
}
const nearest=(start,target)=>target+360*Math.round((start-target)/360)
function cancelMove(){
  if(moveRequest)cancelAnimationFrame(moveRequest)
  moveRequest=0
}
function setView(selected,instant=false){
  cancelMove()
  hand=null
  const from=viewerPose
  const dest=viewerPresets[selected]
  const durationMs=reduced.matches||instant?0:selected==='jp'?690:490
  const beginning=performance.now()
  activePreset=''
  const intermediate=timestamp=>{
    const ratio=durationMs===0?1:clamp((timestamp-beginning)/durationMs)
    const progress=smooth(ratio)
    const zoomingIn=dest.zoom>from.zoom
    const turning=smooth(ratio,zoomingIn?0:.22,zoomingIn?.78:1)
    viewerPose={
      pitch:mix(from.pitch,nearest(from.pitch,dest.pitch),turning),
      yaw:mix(from.yaw,nearest(from.yaw,dest.yaw),turning),
      roll:mix(from.roll,nearest(from.roll,dest.roll),turning),
      zoom:mix(from.zoom,dest.zoom,smooth(ratio,zoomingIn?.29:0,zoomingIn?1:.74)),
      center:dest.center.map((value,index)=>mix(from.center[index],value,progress))
    }
    if(ratio<1)moveRequest=requestAnimationFrame(intermediate)
    else{
      activePreset=selected
      viewerPose=dest
      moveRequest=0
    }
    renderDetail()
  }
  intermediate(beginning)
}
function scaleView(direction){
  cancelMove()
  const zoom=clamp(viewerPose.zoom*(direction>0?1.38:1/1.38),.75,maxZoom)
  if(activePreset==='front'&&zoom>1.14)activePreset='jp'
  if(activePreset==='jp'&&zoom<1.35)activePreset='front'
  viewerPose={...viewerPose,center:activePreset==='jp'?focused:activePreset==='front'?[0,0,0]:viewerPose.center,zoom}
  renderDetail()
}
function turnBoard(yaw,pitch,pose){
  cancelMove()
  activePreset=''
  const away=smooth(Math.max(Math.abs(pose.yaw+yaw-nearest(pose.yaw+yaw,0)),Math.abs(pose.pitch+pitch)),4,48)
  const pullback=pose.center[0]?away:0
  viewerPose={...pose,yaw:pose.yaw+yaw,pitch:clamp(pose.pitch+pitch,-80,80),roll:0,zoom:mix(pose.zoom,1,pullback),center:pose.center.map(value=>value*(1-pullback))}
  renderDetail()
}
function inspect(mode){
  selectedVisit=mode
  solder.checked=false
  dialog.showModal()
  dialog.scrollTop=0
  socket.replaceChildren(viewer.surface)
  setView(mode,true)
}
for(const target of all('[data-show]'))target.onclick=()=>inspect(target.dataset.show)
for(const item of all('[data-pose]'))item.onclick=()=>{
  const desired=item.dataset.pose
  setView(activePreset==='jp'&&desired==='jp'?'front':desired)
}
find('#plus').onclick=()=>scaleView(1)
find('#minus').onclick=()=>scaleView(-1)
spot.onclick=()=>{
  const action=find('[data-pose="jp"]')
  action.focus({preventScroll:true})
  action.click()
}
solder.onchange=()=>{
  if(activePreset==='jp')renderDetail()
  else setView('jp')
}
const reference=find('#reference')
find('#save').onclick=()=>{
  try{
    const image=find('#sheet')
    if(!image.getAttribute('src')){
      const sheet=cardFor(viewer)
      image.src=sheet.toDataURL('image/png')
      const download=find('#download')
      download.href=image.src
      sheet.toBlob(blob=>{
        if(blob)download.href=URL.createObjectURL(blob)
      },'image/png')
    }
    reference.showModal()
    reference.scrollTop=0
  }catch{
    find('#save').textContent='生成失败，请截屏保留位置'
  }finally{
    renderDetail()
  }
}
find('#dismiss').onclick=()=>reference.close()
find('#close').onclick=()=>dialog.close()
find('#mismatch').onclick=()=>{
  selectedVisit='mismatch'
  selectOption('unknown')
  dialog.close()
}
dialog.addEventListener('close',()=>{
  cancelMove()
  hand=null
  mount.replaceChildren(viewer.surface)
  if(location.hash==='#jp1'){
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash='overview'}
  }
  compose()
  if(selectedVisit==='mismatch'){
    find('#check').scrollIntoView()
    find('[data-option="unknown"]').focus({preventScroll:true})
  }
})
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return
  const bounds=dialog.getBoundingClientRect()
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close()
})
rotation.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey)return
  const moves={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-12],ArrowDown:[0,12]}
  if(moves[event.key])turnBoard(...moves[event.key],viewerPose)
  else if(['+','=','-'].includes(event.key))scaleView(event.key==='-'?-1:1)
  else if(event.key==='Home')setView('view')
  else return
  event.preventDefault()
})
rotation.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||spot.contains(event.target))return
  cancelMove()
  rotation.setPointerCapture(event.pointerId)
  hand={id:event.pointerId,left:event.clientX,top:event.clientY,pose:viewerPose}
})
rotation.addEventListener('pointermove',event=>{
  if(hand?.id!==event.pointerId)return
  const yaw=215*(event.clientX-hand.left)/Math.max(265,rotation.clientWidth)
  const pitch=132*(event.clientY-hand.top)/Math.max(210,rotation.clientHeight)
  if(Math.abs(yaw)+Math.abs(pitch)>.98)turnBoard(yaw,pitch,hand.pose)
})
for(const message of ['lostpointercapture','pointercancel','pointerup'])rotation.addEventListener(message,event=>{
  if(event.pointerId===hand?.id)hand=null
})
function initialize(){
  viewer=createViewer(mount,typeof CANVAS_REVIEW!=='undefined'&&CANVAS_REVIEW)
  document.documentElement.classList.add('ready')
  viewer.surface.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    viewer=createViewer(dialog.open?socket:mount,true)
    compose()
  },{once:true})
  compose()
  window.addEventListener('scroll',requestTravel,{passive:true})
  let resizing=0
  function resize(){
    if(resizing)return
    resizing=requestAnimationFrame(()=>{resizing=0;compose()})
  }
  window.addEventListener('resize',resize)
  window.addEventListener('pageshow',resize)
  function deepLink(){
    if(location.hash==='#jp1'&&!dialog.open)inspect('jp')
    else requestTravel()
  }
  window.addEventListener('hashchange',deepLink)
  reduced.addEventListener('change',resize)
  document.fonts.ready.then(resize)
  deepLink()
}
initialize()
