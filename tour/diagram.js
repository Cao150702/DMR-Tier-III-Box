import {landscape,artwork} from './diagram-art.js'

const amber='#ffad71'
const sea='#72dfcf'
const calm='#89a6bb'
const fog='#e8f3fc'
const clamp=(value,low,high)=>Math.min(high,Math.max(low,value))
const digits=value=>Number(value.toFixed(3))
const point=(horizontal,vertical)=>({horizontal,vertical})
const coordinates=({horizontal,vertical})=>digits(horizontal)+' '+digits(vertical)
const roleName={alpha:'甲',bravo:'乙',stationA:'A 站',stationB:'B 站',core:'核心网',dispatch:'调度席'}
const symbolName={alpha:'handset',bravo:'handset',stationA:'site',stationB:'site',core:'core',dispatch:'desk'}
const summaries={
  group:['甲正在发话','甲和乙选了同一话组。甲在 A 站发话，核心网把话音转给 B 站。乙用 B 站的频率就能听见。'],
  reply:['乙在回话','甲松开 PTT 后，乙可以接话。B 站把话音传回 A 站，甲不用重新呼叫。'],
  detached:['乙已退出话组','乙还在 B 站登记，但已经退组。B 站没有其他组员，核心网就不再往这里转发。'],
  desk:['调度席呼叫话组','调度员在浏览器里选中话组发话。A 站和 B 站都有组员，两个站都会转播。'],
  roam:['从 A 站走到 B 站','虚线连着手台当前使用的基站。走到两站都覆盖不到的地方，手台会重新搜站，在 B 站登记后恢复通话能力。']
}
export function summary(scene) {
  const [title,detail]=summaries[scene]
  return {title,detail}
}
export function layoutFor(scene,panelWidth,maxHeight=448) {
  if (!Object.hasOwn(summaries,scene)) throw Error('Unknown radio scene: '+scene)
  const width=clamp(Math.round(panelWidth),290,1120)
  const height=clamp(Math.round(width*.52+65),333,clamp(maxHeight,333,448))
  const desktop=width>=505
  const size=clamp(Math.min(width/685,height/398),.72,1.14)
  const lower=height*.756
  const desk=scene==='desk'
  const left=width*(desktop?.182:.147)
  const right=width-left
  const top=height*(desk?.43:.307)
  const nodes={
    alpha:point(left,lower),bravo:point(right,lower),
    stationA:point(left,top),stationB:point(right,top),core:point(width/2,top)
  }
  if (desk) nodes.dispatch=point(width/2,height*.128)
  const opposite=scene==='reply'
  const start=desk?'dispatch':opposite?'bravo':'alpha'
  const receivers=scene==='detached'?[]:desk?['alpha','bravo']:[opposite?'alpha':'bravo']
  const chain=['alpha','stationA','core','stationB','bravo']
  if (opposite) chain.reverse()
  const links=desk?[['dispatch','core',0],['core','stationA',1],['core','stationB',1],['stationA','alpha',2],['stationB','bravo',2]]:
    chain.slice(1).map((end,index)=>[chain[index],end,index])
  const edges=links.map(([from,to,stage])=>{
    const radio=from==='alpha'||from==='bravo'||to==='alpha'||to==='bravo'
    const live=scene!=='detached'||stage<2
    const band=radio?(live?(from===start?'上行':'下行'):''):''
    const fromGap=from==='dispatch'?32:radio?47:40
    const toGap=from==='dispatch'?35:radio?46:40
    return {from,to,stage,live,band,color:live?(radio?amber:sea):'#658597',...trim(nodes[from],nodes[to],fromGap*size+4,toGap*size+3)}
  })
  return {width,height,size,nodes,scene,edges,start,receivers,desktop}
}
function trim(start,end,gapStart,gapEnd) {
  const horizontal=end.horizontal-start.horizontal
  const vertical=end.vertical-start.vertical
  const distance=Math.hypot(horizontal,vertical)
  const heading=Math.atan2(vertical,horizontal)
  const delta=point(horizontal/distance,vertical/distance)
  const advance=length=>point(start.horizontal+length*delta.horizontal,start.vertical+length*delta.vertical)
  return {start:advance(Math.min(distance*.36,gapStart)),end:advance(Math.max(distance*.64,distance-gapEnd)),heading}
}
function along(edge,progress) {
  const {start,end}=edge
  return point(start.horizontal+(end.horizontal-start.horizontal)*progress,start.vertical+(end.vertical-start.vertical)*progress)
}
export function track({height,size,width}) {
  const center=height*.435
  const road=height*.65
  const radius=width*.249
  const depth=height*.399
  const start=width*.112
  const distance=width-start*2
  const near=width*.24
  const extent=radius*Math.sqrt(1-((road-center)/depth)**2)
  const exit=(near+extent-start)/distance
  const enter=1-exit
  return {width,height,road,size,center,radius,depth,near,start,distance,exit,enter,registered:enter+.104,stationY:height*.318}
}
export function roamState(geometry,progress,settled=false) {
  const {road,near,width,start,distance,enter,exit,registered,stationY,size}=geometry
  const phase=progress<=exit?0:progress<enter?1:progress<registered&&!settled?2:3
  const station=phase===0?'A':phase===3?'B':null
  const position=point(start+distance*progress,road)
  const base=station?point(station==='A'?near:width-near,stationY):null
  const edge=base?trim(base,position,size*38,size*31):null
  return {phase,station,position,edge}
}
function textAt(position,content,size,color=fog,weight=600) {
  return '<text x="'+digits(position.horizontal)+'" y="'+digits(position.vertical)+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+content+'</text>'
}
function pathFor(edge) {
  return 'M'+coordinates(edge.start)+'L'+coordinates(edge.end)
}
function arrow(at,angle,color) {
  return '<path d="M-8 -4.5L0 0 -8 4.5" transform="translate('+coordinates(at)+') rotate('+digits(angle*180/Math.PI)+')" fill="none" stroke="'+color+'" stroke-width="2.3"/>'
}
function rail(edge) {
  return '<path d="'+pathFor(edge)+'" fill="none" stroke="'+edge.color+'" stroke-width="1.75" opacity="'+(edge.live?'.8':'.32')+'" '+(edge.live?'':'stroke-dasharray="3 6"')+'/>'+
    (edge.live?arrow(edge.end,edge.heading,edge.color):'')
}
function node(type,at,scale,color) {
  return '<use href="#dm-'+type+'" color="'+color+'" transform="translate('+coordinates(at)+') scale('+digits(scale)+')"/>'
}
function bandTag(edge,layout) {
  if (!edge.band) return ''
  const middle=along(edge,.5)
  const side=middle.horizontal<layout.width/2?-1:1
  const shift=layout.desktop?34:24
  return textAt(point(middle.horizontal+side*shift,middle.vertical+5),edge.band,layout.desktop?15:13,amber)
}
export function wavePosition(layout,name) {
  const {nodes,size,width}=layout
  const at=nodes[name]
  const side=at.horizontal<=width/2?1:-1
  const offset=name==='dispatch'?39:22
  const scale=Math.max(.81,size)
  return {
    horizontal:at.horizontal+side*(offset*size+17*scale),
    vertical:at.vertical-5*scale,
    scale,side
  }
}
const hopSeconds=.46
function waves(layout,name,delay) {
  const at=wavePosition(layout,name)
  const receiving=name!==layout.start
  const color=receiving?sea:amber
  const placement='translate('+coordinates(at)+') scale('+digits(at.side*at.scale)+' '+digits(at.scale)+')'
  return '<g transform="'+placement+'" stroke="'+color+'" stroke-width="2.7" fill="none" data-device="'+name+'" data-wave="'+(receiving?'receive':'send')+'" style="--offset:'+digits(delay)+'s">'+
    '<path d="M-10 -5Q-5 0 -10 5"/><path d="M-4 -11Q6 0 -4 11"/><path d="M2 -17Q17 0 2 17"/></g>'
}
function signal(edge) {
  return '<path d="'+pathFor(edge)+'" class="dm-signal" pathLength="100" stroke="'+edge.color+'" stroke-width="4" opacity="0" fill="none" style="--offset:'+digits(edge.stage*hopSeconds)+'s"/>'
}
function fixedCall(layout) {
  const {edges,nodes,receivers,start,size,scene,desktop}=layout
  const heading=desktop?17:14
  let image=edges.map(edge=>rail(edge)+bandTag(edge,layout)).join('')
  for (const [name,at] of Object.entries(nodes)) {
    const portable=name==='alpha'||name==='bravo'
    const active=name===start
    const selected=receivers.includes(name)
    const station=name.startsWith('station')
    const caption=roleName[name]+(portable?active?(scene==='reply'?' · 回话':' · 发话'):selected?' · 收听':' · 退组':'')
    const tint=active?amber:selected?sea:fog
    if (station) image+='<ellipse cx="'+at.horizontal+'" cy="'+at.vertical+'" rx="'+(desktop?54:34)+'" ry="'+(desktop?54:34)+'" fill="url(#dm-field)" opacity=".55"/>'
    image+=node(symbolName[name],at,size,scene==='detached'&&name==='stationB'?calm:amber)
    const label=name==='dispatch'?point(at.horizontal-size*36-heading*2.4,at.vertical+5):
      scene==='desk'&&name==='core'?point(at.horizontal,at.vertical+size*32+18):
      point(at.horizontal,at.vertical+(portable?size*40+19:-size*40-12))
    image+=textAt(label,caption,heading,tint)
  }
  return image
}
function fixedRoam(layout) {
  const plan=track(layout)
  const {near,stationY,center,radius,depth,road,width,size,exit,start,distance,enter}=plan
  let image=''
  for (const [label,horizontal] of [['A',near],['B',width-near]]) {
    image+='<g data-cell="'+label+'"><ellipse cx="'+horizontal+'" cy="'+center+'" rx="'+radius+'" ry="'+depth+'" fill="url(#dm-field)" stroke="#79d4da" stroke-opacity=".61" stroke-dasharray="4 5"/>'
    image+='<ellipse cx="'+horizontal+'" cy="'+center+'" rx="'+radius*.81+'" ry="'+depth*.81+'" fill="none" stroke="#79d4da" stroke-opacity=".13"/>'
    image+=textAt(point(horizontal,stationY-size*40-4),label+' 站',layout.desktop?17:15)
    image+=node('site',point(horizontal,stationY),size,sea)+'</g>'
  }
  const first=start+distance*exit
  const last=start+distance*enter
  const rule=(from,to,tint)=>'<path d="M'+from+' '+road+'H'+to+'" fill="none" stroke="'+tint+'" stroke-opacity=".77" stroke-width="1.6" stroke-dasharray="2 6"/>'
  image+=rule(start,first,sea)+rule(first,last,'#a2b5c2')+rule(last,width-start,sea)
  for(const [stop,label] of [[near,'A 站覆盖'],[width-near,'B 站覆盖']]){
    image+=textAt(point(stop,layout.height*.912),label,layout.desktop?15:13,'#acced9',500)
  }
  return image
}
export function background(layout) {
  return landscape(layout.width,layout.height)+(layout.scene==='roam'?fixedRoam(layout):fixedCall(layout))
}

export function motion(layout,positionOnRoute=1,settled=false) {
  const {scene,size,start,receivers,edges}=layout
  if (scene==='roam') {
    const {position,station,phase,edge}=roamState(track(layout),positionOnRoute,settled)
    let image=''
    if (edge) {
      image+='<g data-connected="'+station+'"><path d="'+pathFor(edge)+'" fill="none" stroke-width="2.2" stroke="'+amber+'" stroke-dasharray="4 5"/>'+arrow(edge.start,edge.heading+Math.PI,amber)+arrow(edge.end,edge.heading,amber)+'</g>'
    } else {
      const radius=24*size+6+8*Math.sin(positionOnRoute*39)**2
      image+='<circle cx="'+position.horizontal+'" cy="'+position.vertical+'" r="'+radius+'" fill="#ffb271" fill-opacity=".055" stroke="'+amber+'" stroke-width="1.5" stroke-dasharray="3 5"/>'
    }
    const hint=['已连 A 站','寻找邻站','正在登记','已连 B 站'][phase]
    const center=clamp(position.horizontal,48,layout.width-48)
    image+='<g data-moving="radio">'+node('handset',position,size*.83,amber)+'</g>'+
      '<rect x="'+(center-40)+'" y="'+(position.vertical+size*33+4)+'" width="80" height="25" rx="12.5" fill="'+(station?sea:amber)+'"/>'+
      textAt(point(center,position.vertical+size*33+21),hint,13,'#11273a',650)
    return image
  }
  const active=edges.filter(edge=>edge.live)
  const arrival=(active.at(-1).stage+1)*hopSeconds
  return active.map(signal).join('')+waves(layout,start,0)+receivers.map(name=>waves(layout,name,arrival)).join('')
}

export function still(scene,width,positionOnRoute=1) {
  const layout=layoutFor(scene,width)
  return '<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="none" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 '+layout.width+' '+layout.height+'" font-family="PingFang SC, Microsoft YaHei, sans-serif">'+artwork()+background(layout)+motion(layout,positionOnRoute)+'</svg>'
}
