export const width = 65
export const height = 30
export const thickness = 1.4
export const jp1 = {left:42.05, top:11.92, width:2.64, height:1.42}
export const jp2 = {left:56.96, top:10.77, width:2.42, height:1.52}
const headers=[{first:jp1.left-2.54,names:['+3.3V','GND','+5V']},{first:48.85,names:['GND','CLK','DIO','3.3V'],square:true}]
const rowHeight=8.19
export const cameraSide = point => [point.left - width/2, height/2 - point.top, thickness/2 + .27]
const scale = 36
const tau = 2 * Math.PI
export const solderMark={left:jp1.left,top:jp1.top,sizeX:2.69,sizeY:1.46,depth:.47,finish:'solder',type:'blob',bottom:.094,reverse:false}
const finishes = {tin:'#dadbd7', pin:'#e8b05c', dark:'#26282c', green:'#125c40', beige:'#dfbb89', clay:'#b88760', plastic:'#151920', led:'#d6e688', clear:'#ede8dd', black:'#1a1e20', ivory:'#efeee4', chip:'#222326', crystal:'#a2a39c', solder:'#c3c7cc', recess:'#07090b', ruby:'#922211'}
const rect = (ctx, left, top, sizeX, sizeY, radius = 0)=>{
  ctx.beginPath()
  ctx.roundRect(left-sizeX/2,top-sizeY/2,sizeX,sizeY,radius)
}
const circle = (ctx, left, top, radius)=>{
  ctx.beginPath()
  ctx.arc(left,top,radius,0,tau)
}
function layer(){
  const canvas=document.createElement('canvas')
  canvas.width=width*scale
  canvas.height=height*scale
  const ctx=canvas.getContext('2d')
  ctx.scale(scale,scale)
  ctx.lineJoin='round'
  ctx.lineCap='round'
  return ctx
}
function imprint(ctx, text, left, top, size=.8, align='center', fill='#f3f6ee', angle=0, weight=600){
  ctx.save()
  ctx.translate(left,top)
  ctx.rotate(angle)
  ctx.fillStyle=fill
  ctx.textBaseline='middle'
  ctx.textAlign=align
  ctx.scale(.023,.028)
  ctx.font=weight+' '+size/.028+'px ui-monospace, Menlo, "Courier New", monospace'
  ctx.fillText(text,0,0)
  ctx.restore()
}
function line(ctx,points,stroke,weight=.09){
  ctx.beginPath()
  points.forEach(([left,top],index)=>index?ctx.lineTo(left,top):ctx.moveTo(left,top))
  ctx.strokeStyle=stroke
  ctx.lineWidth=weight
  ctx.stroke()
}
function underlay(ctx,pi,reverse){
  const ink=ctx.createLinearGradient(14,0,55,30)
  ink.addColorStop(0,pi?'#11714f':'#10578c')
  ink.addColorStop(.45,pi?'#116751':'#074575')
  ink.addColorStop(1,pi?'#17563c':'#083b64')
  rect(ctx,32.5,15,65,30,3.2)
  ctx.fillStyle=ink
  ctx.fill()
  ctx.save()
  ctx.clip()
  let seed=pi?228:379
  function random(){
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  const via=(left,top)=>{
    circle(ctx,left,top,.135)
    ctx.fillStyle=pi?'#143b26':'#022d4c'
    ctx.fill()
    circle(ctx,left,top-.01,.083)
    ctx.strokeStyle='rgba(172,216,231,.24)'
    ctx.lineWidth=.047
    ctx.stroke()
  }
  function trace(points){
    line(ctx,points,pi?'rgba(3,50,30,.5)':'rgba(1,39,68,.7)',.235)
    line(ctx,points.map(([left,top])=>[left,top-.03]),pi?'rgba(47,140,97,.6)':'rgba(64,140,194,.55)',.114)
    via(...points.at(-1))
  }
  for(const polarity of [-1,1]){
    for(let lane=0;lane<9;lane++){
      const start=32.5+polarity*(reverse?3.1:5.8)
      const stop=32.5+polarity*(16.4+.28*lane)
      const offset=11.8+lane*.55
      const bend=32.5+polarity*(8+.22*lane)
      trace([[start,offset],[bend,offset],[bend+polarity*3.8,offset+3.8],[stop,offset+3.8]])
    }
    for(let lane=0;lane<6;lane++){
      const edge=32.5+polarity*(.8+lane*.58)
      const offset=23-lane*.49
      trace([[edge,16],[edge,offset],[edge+polarity*2.5,offset+2.5],[edge+polarity*9,offset+2.5]])
      const pin=32.5+polarity*(1.27+2.54*lane)
      trace([[pin,4.7],[pin,6+lane*.49],[pin-polarity*1.3,7.3+lane*.49],[edge,7.3+lane*.49],[edge,12.4]])
    }
    for(let lane=0;lane<5;lane++){
      const edge=32.5+polarity*(22.2+lane*.48)
      trace([[edge,14],[edge,20.7+lane*.53],[edge+polarity*2,22.7+lane*.53],[edge+polarity*4,22.7+lane*.53]])
    }
  }
  for(let index=0;index<220;index++){
    const left=Math.floor(random()*63)+1
    const top=Math.floor(random()*28)+1
    if((left>36 && left<49 && top<15)||(left>54 && left<60 && top<16)||top<6) continue
    via(left,top)
  }
  for(let index=0;index<27000;index++){
    ctx.fillStyle=index%2?'rgba(5,15,21,.099)':'rgba(241,247,230,.105)'
    ctx.fillRect(random()*width,random()*height,.032,.032)
  }
  ctx.restore()
}
function makeSide(pi,reverse){
  const base=layer()
  const parts=[]
  const holes=[]
  const labels=[]
  underlay(base,pi,reverse)
  const text=(...args)=>imprint(base,...args)
  const border=(left,top,sizeX,sizeY,radius=.13,thick=.1,shade='#e2ebe7')=>{
    rect(base,left,top,sizeX,sizeY,radius)
    base.strokeStyle=shade
    base.lineWidth=thick
    base.stroke()
  }
  const hole=(left,top,radius,gap=.28,ink='#d6c8a2',square=false)=>{
    holes.push({left,top,radius})
    if(square)rect(base,left,top,(radius+gap)*2,(radius+gap)*2,.045)
    else circle(base,left,top,radius+gap)
    base.fillStyle=ink
    base.fill()
    circle(base,left,top,radius)
    base.fillStyle='#071622'
    base.fill()
    base.strokeStyle='#716449'
    base.lineWidth=.06
    base.stroke()
  }
  const part=(left,top,sizeX,sizeY,depth,finish,type='box',bottom=0,shadow=true)=>{
    const item={left,top,sizeX,sizeY,depth,finish,type,bottom,reverse}
    parts.push(item)
    if(shadow){
      base.save()
      base.shadowBlur=Math.min(.56,depth*.29+.07)*scale
      base.shadowColor='rgba(0,7,15,.85)'
      base.shadowOffsetY=Math.min(.9,depth*.33+.03)*scale
      base.shadowOffsetX=Math.min(.39,depth*.14)*scale
      base.fillStyle='rgba(0,8,20,.78)'
      if(type==='ball'||type==='cylinder')circle(base,left,top,sizeX*.47)
      else rect(base,left,top,sizeX*.97,sizeY*.97,.07)
      base.fill()
      base.restore()
    }
  }
  function label(value,left,top,size,level,fill,angle=0){
    const opts=[value,left,top,size,'center',fill,angle]
    labels.push({opts,level})
  }
  const small=(left,top,vertical=false,style='beige',length=1.95,breadth=.82)=>{
    const [sizeX,sizeY]=vertical?[breadth,length]:[length,breadth]
    const isLed=style==='led'||style==='clear'
    if(isLed)border(left,top,sizeX+.23,sizeY+.21,.1,.07)
    part(left,top,sizeX,sizeY,isLed?.49:.36,style,'bevel')
    for(const sign of [-1,1]){
      part(left+(vertical?0:sign*length*.39),top+(vertical?sign*length*.39:0),vertical?breadth+.051:length*.24,vertical?length*.24:breadth+.051,isLed?.525:.392,'tin','bevel',0,false)
    }
  }
  function chip(left,top,body,count,labelText,bodyHeight=1.06){
    const pitch=(body-.68)/count
    for(let row=0;row<count;row++){
      const offset=(row-(count-1)/2)*pitch
      for(const sign of [-1,1]){
        const side=sign*(body/2+.41)
        const leg=pitch*.55
        part(left+side,top+offset,.89,leg,.23,'tin','box')
        part(left+offset,top+side,leg,.89,.23,'tin','box')
        part(left+sign*(body/2+.09),top+offset,.28,leg,.49,'solder','box',0,false)
        part(left+offset,top+sign*(body/2+.09),leg,.28,.49,'solder','box',0,false)
      }
    }
    part(left,top,body,body,bodyHeight,'chip','bevel',.07)
    part(left-body/2+.55,top-body/2+.55,.39,.39,.045,'recess','cylinder',bodyHeight+.066,false)
    label(labelText,left,top-.57,.78,bodyHeight+.07,'#929291')
    if(labelText==='ADF7021')label('BCPZ',left,top+.41,.62,bodyHeight+.07,'#828384')
  }
  const slots=[[3.5,3.5],[61.5,3.5],[3.5,26.5],[61.5,26.5]]
  for(const [left,top] of slots){
    if(!pi&&top>25&&left===(reverse?61.5:3.5)){
      circle(base,left,top,2.61)
      base.fillStyle='#bd9d52'
      base.fill()
      if(!reverse)part(left,top,2.42,2.42,.72,'pin','hex')
    }else hole(left,top,1.35,1.26,'#bd9d52')
  }
  if(!pi){
    slots.forEach(([left,top])=>{
      border(left,top,5.48,5.48,2.73,.077,'rgba(229,213,154,.7)')
    })
  }
  for(let index=0;index<20;index++){
    for(const row of [0,1]){
      const left=8.37+index*2.54
      const top=2.23+row*2.54
      const opening=!pi&&index>=8&&index<=11&&row===0
      if(opening)hole(left,top,.5,.33,'#c5c6bc')
      else if(!reverse){
        if(!pi){
          part(left,top,1.53,1.53,.78,'solder','ball')
          part(left,top,.55,.55,.45,'tin','bevel',.57,false)
        }else{
          part(left,top,.56,.56,7.33,'pin')
        }
      }else if(pi||index>=8&&index<=11)part(left,top,1.42,1.42,.63,'solder','ball')
    }
  }
  if(!reverse) {
    border(32.5,3.5,50.94,5.02,.17,.128)
    border(8.37,4.77,2.38,2.47,.03,.125)
  }
  if(pi){
    if(!reverse){
      part(32.5,3.5,50.7,5,2.38,'plastic','bevel')
      for(const left of [8.6,41.3,54.1]){
        const size=left===8.6?11.4:7.57
        part(left,26.65,size,7.55,3.01,'tin','bevel')
        part(left,30.46,size-1.1,.16,1.96,'recess','box',.5,false)
      }
      part(23.1,16.12,14.1,14.1,1.32,'chip','bevel')
      label('RP3A0',23.1,16,.9,1.32,'#939696')
      part(5.4,16.36,11.1,12,1.32,'tin','bevel')
      part(57.3,13.5,8.27,9.1,1.27,'crystal','bevel')
      part(38.8,15.6,4.4,4.4,.89,'chip','bevel')
      for(let row=0;row<7;row++){
        small(32.3,11+row*1.34,false,row%2?'dark':'beige')
        small(49,10+row*1.4)
        small(13.4,10+row*1.36)
        small(43.2,10+row*1.4,false,'dark')
      }
      text('ZERO 2 W',39.3,8.47,1.47)
      text('USB',41.3,21.57,.9)
      text('PWR',54.1,21.57,.9)
      text('HDMI',8.6,21.57,.9)
      for(const left of [34.3,35.3,36.3,37.3,38.3,39.3,40.3])small(left,19.6,true,'dark',1.28,.54)
    }else{
      part(6.5,16,11,11.2,1.25,'tin','bevel')
      text('Raspberry Pi Zero 2 W',32.5,14.7,1.9)
    }
  }else if(!reverse){
    for(const [message,left] of [['3.3V',28.5],['GND',31.3],['SCL',34],['SDA',36.4]]) text(message,left,.52,.83)
    text('OLED',23.42,7.18,1.16)
    text('NXT',23.42,8.58,1.16)
    for(let index=0;index<4;index++){
      const left=28.69+index*2.54
      part(left,5.18,2.44,2.06,2.25,'plastic','bevel',.1)
      part(left,7.93,.55,6.47,.55,'tin','bevel',1.18)
      part(left,4.77,.54,.54,1.62,'tin','box',.1,false)
    }
    const strip=(first,top,names,firstSquare=false)=>{
      names.forEach((name,index)=>{
        const left=first+index*2.54
        hole(left,top,.56,.37,'#d7d6cc',firstSquare&&index===0)
        text(name,left,top+(firstSquare?-1.62:1.82),.79)
      })
      border(first+(names.length-1)*1.27,top,names.length*2.54,2.44,.04,.11)
    }
    for(const section of headers)strip(section.first,rowHeight,section.names,section.square)
    text('WKFS',42.1,6.59,.85)
    text('STlink',59,7.83,.9,'center','#f3f6ee',-Math.PI/2)
    border(jp1.left,jp1.top,3.08,1.85,.62,.15)
    for(const side of [-1,1]){
      part(jp1.left+side*.70,jp1.top,1.24,1.40,.105,'pad','bevel')
    }
    text('JP1',jp1.left,jp1.top+1.96,1.16)
    for(const [index,name] of ['DY','JS','FS','ZT'].entries()){
      const top=14.47+index*2.38
      small(36.08,top,false,'clear',2.38,1.02)
      small(39.2,top,false,'dark',2.01,.83)
      text(name,33.5,top,.97)
      text('D'+(index+1),38.14,top-1.01,.53)
    }
    for(const [index,name] of ['D*','DMR','YSF','P25','NXD'].entries()){
      const top=13.54+index*2.38
      small(28.53,top,false,'led',2.38,1.02)
      small(25.33,top,false,'dark',1.94,.82)
      text(name,30,top,1.02,'left')
      text('D'+(index+4),26.93,top,.61)
    }
    text('BH3BBU',15.23,28.03,1.67)
    text('YH20210226V2.2.2',32.25,28.18,1.39)
    for(const sign of [-1,1]){
      const mirror=left=>sign===-1?left:65-left
      const first=sign===-1
      const chipX=mirror(15.73)
      chip(chipX,17.89,7.29,12,'ADF7021')
      text(first?'U2':'U1',chipX-3.71,13.45,.86)
      text(first?'P2':'P1',mirror(1.75),14,.94)
      if(first){
        for(const [index,left] of [11.6,14.44,17.48].entries()){
          small(left,7.39)
          small(left,9.4,false,'dark')
          text(['C23','C22','C25'][index],left,6.47,.62)
          text(['R5','R7','R9'][index],left,10.23,.57)
        }
        for(const left of [19.58,21.61,23.68])small(left,11.96,true)
        small(13.1,12.02,true,'clay')
        small(15.57,12.02,false,'beige')
      }
      for(let index=first?0:1;index<6;index++){
        small(mirror(8.76),11.78+index*1.94,false,['beige','dark','beige','beige','dark','beige'][index])
      }
      small(mirror(22.23),15.14)
      small(mirror(22.23),20.63,false,'dark')
      for(const [index,left] of [8.1,10.2,14.4,17.15,19.83,22.58].entries()){
        small(mirror(left),24.65,index===2,index%2?'beige':'dark',1.74,.72)
      }
      small(mirror(7.21),26.45,true)
      small(mirror(16.78),26.69)
      const port=mirror(1.95)
      part(port,17.82,2.85,2.83,.47,'tin','bevel')
      part(port,17.82,2.64,2.64,.76,'pin','cylinder',.46)
      part(port,17.82,1.87,1.87,.18,'ivory','cylinder',1.18)
      part(port,17.82,.6,.6,.28,'pin','cylinder',1.36)
      part(port,22.31,2.75,1.69,.56,'solder','bevel')
      text(first?'T2':'T1',mirror(4.43),22.31,.82)
      for(const [index,top] of [16.43,17.84,19.24].entries())small(mirror(index===1?5.48:4.69),top,false,'dark',1.36,.72)
    }
    small(29.32,11.92,false,'dark')
    small(32.5,8.44,true,'crystal',3.94,1.48)
    small(35.65,11.92)
    for(const [labelText,left] of [['R15',46.92],['R25',49.81],['C20',52.43],['R4',54.69]]){
      small(left,11.89,false,labelText==='C20'?'beige':'dark',1.76,.87)
      text(labelText,left,10.89,.62)
    }
  }else {
    for (const left of [17.26,47.74]) {
      part(left,3.5,20.26,5.04,7.8,'plastic','bevel')
      for(let index=0;index<8;index++){
        for(const top of [2.23,4.77]){
          const center=left+(index-3.5)*2.54
          part(center,top,1.86,1.86,.05,'recess','box',7.815,false)
          part(center,top,.53,.25,.05,'pin','box',7.87,false)
        }
      }
    }
    text('PH2',17.5,6.45,.96)
    text('PH1',42.55,6.45,.96)
    for(const section of headers) {
      for(let index=0;index<section.names.length;index++)hole(width-section.first-index*2.54,rowHeight,.56,.31,'#d2cfc6',section.square&&index===0)
    }
    chip(32.53,16.1,7.25,12,'MCU')
    text('U3',26.91,19.45,1.05)
    for(const left of [27.33,37.8]){
      small(left,11.64)
      small(left,20.93)
      text(left===27.33?'C45':'C44',left,10.62,.67)
      text(left===27.33?'C46':'C47',left,22.02,.67)
    }
    for(const left of [1.99,63.01]){
      part(left,15.12,3.33,16.6,2.45,'ivory','bevel')
      for (const top of [7.04,23.2])part(left,top,3.38,.76,2.51,'tin','bevel',0,false)
    }
    border(jp2.left,jp2.top,3.09,1.99,.59,.16)
    for(const sign of [-1,1])part(jp2.left+sign*.66,jp2.top,1.17,1.45,.12,'pad','bevel')
    text('JP2',jp2.left,9,1.2)
    text('TP1',20.53,19.98,.73)
    text('TP2',44.76,18.2,.73)
    text('HS DUAL HAT',53.02,19.79,1.18)
    text('GPIO',53,14.83,1.21)
    border(16.46,26.57,19.3,4.86,.18,.1)
    text('RXOffset',8.01,25.4,1,'left')
    text('TXOffset',8.01,27.37,1,'left')
    part(32.4,25.51,6.27,3.29,1.02,'crystal','bevel')
    for(const left of [29.73,35.07])part(left,25.51,.82,3.31,1.07,'tin','bevel')
    small(30.31,23.17)
    small(33.52,23.17)
    small(45.42,26.44,true,'beige',3.7,1.9)
    part(53.21,26.11,4.41,3.52,1.31,'black','bevel')
    for(const left of [51.89,53.21,54.53])part(left,23.79,.6,1.15,.39,'tin')
    part(50.29,26.11,1.47,3,.48,'tin','bevel')
    small(46.63,22.65)
    small(56.48,23.48)
    small(57.02,27)
    const connectorX=61.5
    for(const [diameter,depth,level,finish,type] of [[5,2.75,0,'pin','hex'],[4.76,4.98,2.64,'pin','cylinder'],[3.81,.12,7.59,'recess','cylinder'],[2.94,.15,7.67,'ivory','cylinder'],[.61,.18,7.8,'pin','cylinder']]){
      part(connectorX,26.5,diameter,diameter,depth,finish,type,level)
    }
    for(let index=0;index<8;index++)part(connectorX,26.5,5.12,5.12,.19,'pin','cylinder',3+index*.55,false)
  }
  for(const {left,top,radius} of holes){
    base.save()
    base.globalCompositeOperation='destination-out'
    circle(base,left,top,radius-.035)
    base.fill()
    base.restore()
  }
  return {base:base.canvas,parts,holes,labels}
}
export const makeModel=(pi=false)=>({front:makeSide(pi,false),back:makeSide(pi,true),pi})
export function printTexture(labels,level){
  const ctx=layer()
  labels.filter(label=>label.level===level).forEach(label=>imprint(ctx,...label.opts))
  return ctx.canvas
}
finishes.pad='#c9c9bf'
export {finishes}
