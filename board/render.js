import * as Three from './three-0.180.0.js'
import {makeModel, printTexture, width, height, thickness, finishes, solderMark} from './hardware.js'

const {RoundedBoxGeometry,mergeGeometries}=Three
const half=thickness/2
const white=0xffffff
const TAU=2*Math.PI
const turn=Math.PI
const indexed=geometry=>geometry.index?geometry.toNonIndexed():geometry
function reflections(){
  const sides=[]
  for(let side=0;side<6;side++){
    const panel=document.createElement('canvas')
    panel.width=panel.height=200
    const ctx=panel.getContext('2d')
    const tone=ctx.createLinearGradient(0,0,0,200)
    tone.addColorStop(0,'#f9faf9')
    tone.addColorStop(.39,'#d7dbe1')
    tone.addColorStop(.50,'#252628')
    tone.addColorStop(.58,'#5e615f')
    tone.addColorStop(.71,'#fffef4')
    tone.addColorStop(.92,'#d1cfc9')
    tone.addColorStop(1,'#acb5b8')
    ctx.fillStyle=side===2?'#ffffff':side===3?'#807e78':tone
    ctx.fillRect(0,0,200,200)
    ctx.fillStyle='#21252b'
    ctx.fillRect(side%2?19:117,23,18,160)
    ctx.fillStyle='#ffffff'
    ctx.fillRect(side%2?48:151,10,29,153)
    sides.push(panel)
  }
  const map=new Three.CubeTexture(sides)
  map.colorSpace=Three.SRGBColorSpace
  map.needsUpdate=true
  return map
}
function palette(){
  const studio=reflections()
  return Object.fromEntries(Object.entries(finishes).map(([finish,tint])=>{
    const gleam=['tin','solder','pin','crystal','pad'].includes(finish)
    const polish=finish==='solder'||finish==='tin'
    return [finish,new Three.MeshPhongMaterial({
      color:tint,
      specular:gleam?0xababab:finish==='chip'?0x222121:0x242728,
      shininess:gleam?42:24,
      envMap:gleam?studio:null,
      combine:Three.MultiplyOperation,
      reflectivity:finish==='pad'?.26:polish?.87:.7
    })]
  }))
}
function support(data){
  const shape=new Three.Shape()
  const span=width/2
  const rise=height/2
  const radius=3.16
  shape.moveTo(-span+radius,-rise)
  shape.lineTo(span-radius,-rise)
  shape.absarc(span-radius,-rise+radius,radius,-turn/2,0,false)
  shape.lineTo(span,rise-radius)
  shape.absarc(span-radius,rise-radius,radius,0,turn/2,false)
  shape.lineTo(-span+radius,rise)
  shape.absarc(-span+radius,rise-radius,radius,turn/2,turn,false)
  shape.lineTo(-span,-rise+radius)
  shape.absarc(-span+radius,-rise+radius,radius,turn,turn*1.5,false)
  for(const hole of data.front.holes){
    const path=new Three.Path()
    path.absarc(hole.left-span,rise-hole.top,hole.radius,0,TAU,true)
    shape.holes.push(path)
  }
  const core=new Three.ExtrudeGeometry(shape,{depth:thickness-.048,bevelEnabled:false,curveSegments:6})
  core.translate(0,0,-half+.024)
  return new Three.Mesh(core,new Three.MeshPhongMaterial({color:data.pi?0x184734:0x072e49,shininess:15}))
}
function overlay(canvas,depth,reverse,ink=false){
  const map=new Three.CanvasTexture(canvas)
  map.anisotropy=4
  map.colorSpace=Three.SRGBColorSpace
  const obj=new Three.Mesh(new Three.PlaneGeometry(width,height),new Three.MeshPhongMaterial({
    map,alphaTest:.22, specular:ink?0x070807:0x162434,shininess:ink?7:48
  }))
  obj.position.z=(half+depth)*(reverse?-1:1)
  if(reverse)obj.rotation.y=turn
  return obj
}
export function boardGroup(model,materials){
  const group=new Three.Group()
  group.add(support(model))
  const chunks=new Map()
  const cache=new Map()
  const add=part=>{
    const {type,left,top,sizeX,sizeY,depth,finish,bottom,reverse}=part
    const key=[type,sizeX,sizeY,depth].join('/')
    let unit=cache.get(key)
    if(!unit){
      if(type==='cylinder'||type==='hex'){
        unit=new Three.CylinderGeometry(sizeX/2,sizeX/2,depth,type==='hex'?6:32)
        unit.rotateX(turn/2)
      }else if(type==='ball'){
        unit=new Three.SphereGeometry(sizeX/2,14,7,0,TAU,0,turn/2)
        unit.scale(1,depth*2/sizeX,1)
        unit.rotateX(turn/2)
        unit.translate(0,0,-depth/2)
      }else if(type==='bevel'){
        const radius=Math.min(sizeX/4,sizeY/4,depth*.34,.12)
        unit=new RoundedBoxGeometry(sizeX,sizeY,depth,1,radius)
      }else unit=new Three.BoxGeometry(sizeX,sizeY,depth)
      unit=indexed(unit)
      cache.set(key,unit)
    }
    const geometry=unit.clone()
    if(reverse)geometry.rotateY(turn)
    const sign=reverse?-1:1
    geometry.translate((left-width/2)*sign,height/2-top,sign*(half+bottom+depth/2))
    if(!chunks.has(finish))chunks.set(finish,[])
    chunks.get(finish).push(geometry)
  }
  for(const reverse of [false,true]){
    const data=reverse?model.back:model.front
    group.add(overlay(data.base,0,reverse))
    for(const part of data.parts)add(part)
    for(const level of new Set(data.labels.map(label=>label.level))){
      group.add(overlay(printTexture(data.labels,level),level+.015,reverse,true))
    }
  }
  for(const [finish,batch] of chunks){
    group.add(new Three.Mesh(mergeGeometries(batch,false),materials[finish]))
  }
  return group
}
const degrees=value=>value*turn/180
const angles=pose=>new Three.Euler(degrees(pose.pitch),degrees(pose.yaw),degrees(pose.roll),'ZXY')
const axis=(left,top,level)=>new Three.Vector3(left,top,level)
const boundCorners=(lower,upper)=>[-width/2,width/2].flatMap(left=>[-height/2,height/2].flatMap(top=>[lower,upper].map(level=>axis(left,top,level))))
export function measure(pose,frame){
  const rotation=angles(pose)
  const rotated=value=>value.clone().applyEuler(rotation)
  const extent=new Three.Box3().setFromPoints(boundCorners(pose.stack?-pose.split-2.5:-8.72,3.2).map(rotated))
  const size=extent.getSize(new Three.Vector3())
  const fit=Math.min(frame.width/size.x,frame.height/size.y)*.944
  const rotationCenter=extent.getCenter(new Three.Vector3())
  const pivot=pose.center?rotated(axis(...pose.center)):rotationCenter
  const zoom=fit*(pose.zoom||1)
  const screen=point=>{
    const value=rotated(axis(...point)).sub(pivot).multiplyScalar(zoom)
    return {x:value.x+frame.width/2,y:frame.height/2-value.y,z:value.z}
  }
  return {screen,rotation,zoom,pivot,front:rotated(axis(0,0,1)).z>=0}
}
export function stackCanvas(canvas,boards){
  const ctx=canvas.getContext('2d')
  const render=(pose,frame,view,ratio)=>{
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,frame.width,frame.height)
    const stamp=(model,level)=>{
      const sign=view.front?1:-1
      const data=view.front?model.front:model.back
      function transform(depth){
        const point=view.screen([-width/2*sign,height/2,level+depth*sign])
        const horiz=view.screen([(1-width/2)*sign,height/2,level+depth*sign])
        const vert=view.screen([-width/2*sign,height/2-1,level+depth*sign])
        ctx.setTransform((horiz.x-point.x)*ratio,(horiz.y-point.y)*ratio,(vert.x-point.x)*ratio,(vert.y-point.y)*ratio,point.x*ratio,point.y*ratio)
      }
      for(let step=0;step<12;step++){
        transform(-half+thickness*step/12)
        ctx.fillStyle=model.pi?'#043a2e':'#082a46'
        ctx.beginPath()
        ctx.roundRect(0,0,width,height,3)
        ctx.fill()
      }
      transform(half)
      ctx.drawImage(data.base,0,0,width,height)
      const visible=pose.solder&&view.front&&!model.pi?[...data.parts,solderMark]:data.parts
      const order=visible.map(part=>({part,distance:view.screen([(part.left-width/2)*sign,height/2-part.top,level+sign*(part.bottom+part.depth*.5)]).z})).sort((first,next)=>first.distance-next.distance)
      for(const {part} of order){
        const count=part.depth>1?20:3
        for(let slice=0;slice<=count;slice++){
          transform(half+part.bottom+part.depth*slice/count)
          const delta=part.type==='ball'?1-.32*(slice/count)**2:1
          ctx.beginPath()
          if(part.type==='blob')ctx.ellipse(part.left,part.top,part.sizeX/2,part.sizeY/2,-.035,0,TAU)
          else if(['ball','hex','cylinder'].includes(part.type))ctx.arc(part.left,part.top,part.sizeX*.5*delta,0,TAU)
          else ctx.roundRect(part.left-part.sizeX/2,part.top-part.sizeY/2,part.sizeX,part.sizeY,.067)
          const base=finishes[part.finish]
          const tone=ctx.createLinearGradient(part.left-part.sizeX/2,part.top-part.sizeY*.3,part.left+part.sizeX/2,part.top+part.sizeY*.25)
          const metal=['tin','solder','pin','pad'].includes(part.finish)
          const end=slice===count
          if(part.type==='blob'){
            for(const [at,color] of [[0,'#555b60'],[.1,'#c6c9ca'],[.26,'#ffffff'],[.4,'#919395'],[.52,'#ebeded'],[.72,'#646568'],[1,'#cbcdcf']])tone.addColorStop(at,color)
          }else{
            tone.addColorStop(0,end?base:'#171b24')
            tone.addColorStop(.32,metal?'#fffcf3':base)
            tone.addColorStop(.73,metal?part.finish==='pin'?'#827452':'#888b8d':base)
            tone.addColorStop(1,end?base:'#171b24')
          }
          ctx.fillStyle=tone
          ctx.fill()
        }
      }
      transform(half+1.13)
      for(const label of data.labels){
        const [value,left,top,,align,fill]=label.opts
        ctx.fillStyle=fill
        ctx.font='.74px monospace'
        ctx.textAlign=align
        ctx.fillText(value,left,top)
      }
    }
    if(view.front&&pose.stack)stamp(boards.pi,-pose.split)
    stamp(boards.rf,0)
    if(!view.front&&pose.stack)stamp(boards.pi,-pose.split)
    ctx.resetTransform()
  }
  return {render,resize:(widthPx,heightPx,ratio)=>{
    canvas.width=Math.round(widthPx*ratio)
    canvas.height=Math.round(heightPx*ratio)
  }}
}
function stackWebGL(canvas,boards,gl){
  const renderer=new Three.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power'})
  const scene=new Three.Scene()
  const camera=new Three.OrthographicCamera(-1,1,1,-1,1,5000)
  camera.position.z=1800
  renderer.setClearColor(0xffffff,0)
  const paletteSet=palette()
  const world=new Three.Group()
  const rf=boardGroup(boards.rf,paletteSet)
  const pi=boardGroup(boards.pi,paletteSet)
  const solder=new Three.Mesh(new Three.SphereGeometry(1,48,20,0,TAU,0,turn/2),paletteSet.solder)
  solder.rotation.set(turn/2,0,.035,'ZXY')
  solder.position.set(solderMark.left-width/2,height/2-solderMark.top,half+solderMark.bottom)
  solder.scale.set(solderMark.sizeX/2,solderMark.depth,solderMark.sizeY/2)
  rf.add(solder)
  world.add(rf,pi)
  scene.add(world,new Three.HemisphereLight(0xfaffff,0xdfe4f1,1.61))
  const lamp=(tint,power,location)=>{
    const light=new Three.DirectionalLight(tint,power)
    light.position.set(...location)
    scene.add(light)
  }
  lamp(0xfff9ef,1.74,[-4,7,7])
  lamp(0xecf3fc,.91,[5,-1,3])
  lamp(white,1.87,[3,5,-4])
  return {
    resize:(widthPx,heightPx,ratio)=>{
      renderer.setPixelRatio(ratio)
      renderer.setSize(widthPx,heightPx,false)
      camera.left=-widthPx/2
      camera.right=widthPx/2
      camera.top=heightPx/2
      camera.bottom=-heightPx/2
      camera.updateProjectionMatrix()
    },
    render:(pose,frame,view)=>{
      world.rotation.copy(view.rotation)
      world.scale.setScalar(view.zoom)
      world.position.copy(view.pivot).multiplyScalar(-view.zoom)
      pi.position.z=-pose.split
      pi.visible=pose.stack
      solder.visible=!!pose.solder
      renderer.render(scene,camera)
    }
  }
}
export function createViewer(mount,withoutWebGL=false){
  const boards={rf:makeModel(),pi:makeModel(true)}
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  let backend
  let mode='webgl'
  let context
  try{
    if(!withoutWebGL)context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(context)backend=stackWebGL(canvas,boards,context)
  }catch{}
  let surface=canvas
  if(!backend){
    if(context)surface=document.createElement('canvas')
    surface.setAttribute('aria-hidden','true')
    backend=stackCanvas(surface,boards)
    mode='canvas'
  }
  surface.dataset.renderer=mode
  mount.replaceChildren(surface)
  let lastSize=''
  const draw=(pose,frame,density=window.devicePixelRatio||1)=>{
    const ratio=Math.min(density,2.4,2048/Math.max(frame.width,frame.height))
    const key=[frame.width,frame.height,ratio].join('-')
    if(lastSize!==key){
      backend.resize(frame.width,frame.height,ratio)
      lastSize=key
    }
    const edge=90+180*Math.round((pose.yaw-90)/180)
    const projected=mode==='canvas'&&Math.abs(pose.yaw-edge)<2
      ?{...pose,yaw:edge+(pose.yaw>edge?2:-2)}:pose
    const view=measure(projected,frame)
    backend.render(pose,frame,view,ratio)
    return view
  }
  return {draw,boards,surface,mode}
}
