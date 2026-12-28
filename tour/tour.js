import {background,layoutFor,motion,summary,track,roamState} from './diagram.js'

const host=document.querySelector('#topology .lab')
const map=host.querySelector('.lab-map')
const fixed=map.querySelector('.lab-fixed')
const animated=map.querySelector('.lab-motion')
const choices=host.querySelector('.lab-options')
const buttons=Array.from(choices.querySelectorAll('button'))
const note=host.querySelector('.lab-live')
const legend=host.querySelector('.lab-legend')
const actions=host.querySelector('.lab-actions')
const trial=host.querySelector('.lab-trial')
const reply=host.querySelector('#radio-reply')
const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
let scene='group'
let visible=!window.IntersectionObserver
let layout
let frame
let lastTime
let travel=0
let dragging=null
let manual=false
let registered=false
let registrationTimer
let currentPhase=-1

function showRadio() {
  animated.innerHTML=motion(layout,travel,registered)
  const {phase}=roamState(track(layout),travel,registered)
  if(phase!==currentPhase) {
    currentPhase=phase
    const state=['已连 A 站','寻找邻站','在 B 站登记','已连 B 站'][phase]
    map.setAttribute('aria-label',state+'。拖动手台，或用左右方向键移动。')
  }
}

function draw() {
  const limit=window.innerWidth>970?window.innerHeight-280:448
  layout=layoutFor(scene,map.parentElement.clientWidth,limit)
  map.setAttribute('viewBox','0 0 '+layout.width+' '+layout.height)
  fixed.innerHTML=background(layout)
  if(scene==='roam') showRadio()
  else animated.innerHTML=motion(layout)
}

function move(time) {
  if(lastTime!=null) travel=Math.min(1,travel+Math.min(100,time-lastTime)/9000)
  lastTime=time
  showRadio()
  if(travel<1) frame=requestAnimationFrame(move)
}
function sync() {
  cancelAnimationFrame(frame)
  lastTime=null
  const awake=visible&&!document.hidden&&!preference.matches
  host.classList.toggle('lab-active',awake)
  if(awake&&scene==='roam'&&!manual&&travel<1) frame=requestAnimationFrame(move)
}
function select(next) {
  clearTimeout(registrationTimer)
  scene=next
  dragging=null
  travel=0
  manual=registered=false
  currentPhase=-1
  host.dataset.example=scene
  const roam=scene==='roam'
  const copy=summary(scene)
  const inGroup=['group','reply','detached'].includes(scene)
  for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.mode===(inGroup?'group':scene)))
  legend.children[0].textContent=roam?'双向联系':'无线电'
  legend.children[1].textContent=roam?'覆盖范围':'网络'
  legend.lastElementChild.textContent=roam?'可拖动手台':'示意图'
  map.setAttribute('role',roam?'group':'img')
  if(roam) map.setAttribute('tabindex','0')
  else map.removeAttribute('tabindex')
  map.setAttribute('aria-label',copy.detail)
  note.querySelector('h3').textContent=copy.title
  note.querySelector('p').textContent=copy.detail
  actions.hidden=!inGroup
  reply.hidden=!inGroup||scene==='detached'
  reply.textContent=scene==='reply'?'换甲发话':'换乙发话'
  trial.hidden=!inGroup||scene==='reply'
  trial.textContent=scene==='detached'?'让乙重新入组':'让乙退组'
  draw()
  sync()
}
function positionRadio(fraction) {
  cancelAnimationFrame(frame)
  clearTimeout(registrationTimer)
  manual=true
  travel=Math.max(0,Math.min(1,fraction))
  const plan=track(layout)
  if(travel<plan.enter) registered=false
  if(travel>=plan.registered) registered=true
  showRadio()
  if(currentPhase===2) registrationTimer=setTimeout(()=>{
    registered=true
    showRadio()
  },800)
}
function followPointer(event) {
  const bounds=map.getBoundingClientRect()
  const plan=track(layout)
  positionRadio(((event.clientX-bounds.left)*plan.width/bounds.width-plan.start)/plan.distance)
}
map.addEventListener('pointerdown',event=>{
  if(scene!=='roam'||!event.isPrimary||event.button!==0) return
  dragging={id:event.pointerId,left:event.clientX,top:event.clientY,active:false}
  map.setPointerCapture(dragging.id)
})
map.addEventListener('pointermove',event=>{
  if(dragging?.id!==event.pointerId) return
  if(!dragging.active) {
    const across=Math.abs(event.clientX-dragging.left)
    const down=Math.abs(event.clientY-dragging.top)
    if(Math.max(across,down)<7) return
    if(down>=across) {
      dragging=null
      return
    }
    dragging.active=true
  }
  followPointer(event)
})
map.addEventListener('pointerup',event=>{
  if(dragging?.id!==event.pointerId) return
  if(dragging.active||Math.abs(event.clientY-dragging.top)<7) followPointer(event)
  dragging=null
})
for(const type of ['lostpointercapture','pointercancel']) map.addEventListener(type,event=>{
  if(dragging?.id===event.pointerId) dragging=null
})
map.addEventListener('keydown',event=>{
  if(scene!=='roam'||event.altKey||event.ctrlKey||event.metaKey) return
  const positions={ArrowLeft:travel-.05,ArrowRight:travel+.05,Home:0,End:1}
  if(!Object.hasOwn(positions,event.key)) return
  event.preventDefault()
  positionRadio(positions[event.key])
})
trial.addEventListener('click',()=>select(scene==='detached'?'group':'detached'))
reply.addEventListener('click',()=>select(scene==='reply'?'group':'reply'))
for(const button of buttons) button.addEventListener('click',()=>select(button.dataset.mode))
if(window.IntersectionObserver) {
  const observer=new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting
    sync()
  })
  observer.observe(map)
}
window.addEventListener('resize',()=>{
  if(window.innerWidth>970||map.parentElement.clientWidth!==layout.width) draw()
})
document.addEventListener('visibilitychange',sync)
window.addEventListener('pagehide',()=>cancelAnimationFrame(frame))
window.addEventListener('pageshow',sync)
preference.addEventListener?.('change',sync)
function linkedMode() {
  if (location.hash==='#radio-reply') return 'reply'
  if (location.hash==='#radio-local'||location.hash==='#topology') return 'group'
  return buttons.find(button=>'#'+button.id===location.hash)?.dataset.mode
}
function openLinkedMode() {
  const target=linkedMode()
  if(!target) return
  select(target)
  if(location.hash.startsWith('#radio-')) document.getElementById('topology').scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',openLinkedMode)
document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[href^="#radio-"], a[href="#topology"]')
  if(anchor&&anchor.hash===location.hash) openLinkedMode()
})
choices.hidden=false
if(linkedMode()) openLinkedMode()
else select('group')
