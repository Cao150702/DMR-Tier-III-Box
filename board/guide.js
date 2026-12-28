import {jp1,cameraSide} from './hardware.js'

const ink='#181a1c'
const paper='#f6f6f3'
const orange='#ff5a1b'
const secondary='#45494c'
const labels='"Helvetica Neue",Helvetica,Arial,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const digits='"SF Mono",Menlo,"Courier New",monospace'
const location=cameraSide(jp1)
export const focusPoint=[location[0],location[1]+1.56,location[2]]

export function cardFor(viewer){
  const page=document.createElement('canvas')
  page.width=1440
  page.height=1640
  const ctx=page.getContext('2d')
  const text=(value,left,top,size,weight=500,color=ink,face=labels)=>{
    ctx.font=weight+' '+size+'px '+face
    ctx.fillStyle=color
    ctx.fillText(value,left,top)
  }
  const rect=(left,top,span,rise,radius=0)=>{
    ctx.beginPath()
    ctx.roundRect(left,top,span,rise,radius)
  }
  const image=(left,top,width,height,detail,covered=false)=>{
    const view=viewer.draw({
      stack:false,split:0,pitch:0,yaw:0,roll:0,solder:covered,
      zoom:detail?4.87:1,center:detail?focusPoint:[0,0,0]
    },{width,height},1)
    ctx.save()
    ctx.translate(left,top)
    if(detail){
      rect(0,0,width,height,16)
      ctx.clip()
    }else{
      ctx.shadowColor='rgba(6,24,39,0.16)'
      ctx.shadowBlur=28
      ctx.shadowOffsetY=17
    }
    ctx.drawImage(viewer.surface,0,0,width,height)
    ctx.shadowColor='transparent'
    const point=view.screen(location)
    const span=view.zoom*(jp1.width+1.08)
    const rise=view.zoom*(jp1.height+.83)
    rect(point.x-span/2,point.y-rise/2,span,rise,rise*.21)
    ctx.lineWidth=10
    ctx.strokeStyle='white'
    ctx.stroke()
    ctx.strokeStyle=orange
    ctx.lineWidth=6
    ctx.stroke()
    if(!detail){
      ctx.fillStyle=orange
      ctx.fillRect(point.x+span/2,point.y-3,64,6)
      rect(point.x+span/2+51,point.y-31,113,62,9)
      ctx.fill()
      text('JP1',point.x+span/2+72,point.y+13,38,700,ink,digits)
    }
    ctx.restore()
  }
  ctx.fillStyle=paper
  ctx.fillRect(0,0,page.width,page.height)
  ctx.fillStyle=orange
  for(let index=0;index<3;index++){
    ctx.save()
    ctx.translate(80+index*17,89)
    ctx.transform(1,0,-.33,1,0,0)
    ctx.fillRect(0,-(index+2)*9,11,(index+2)*9)
    ctx.restore()
  }
  text('DMR Tier III',158,91,41,700)
  text('BH3BBU  /  YH20210226V2.2.2',784,89,35,600,secondary,digits)
  ctx.fillStyle='#ced1ce'
  ctx.fillRect(80,126,1280,2)
  text('双工板上的 JP1 在哪？',77,223,73,700)
  text('两颗射频芯片朝向你，长排焊点在上。沿三个圆孔中间的 GND 往下看。',81,288,35,500,secondary)
  image(55,306,1330,616,false)
  text('两个焊盘',81,998,39,700)
  text('有焊锡时的外观示例',748,998,39,700)
  image(80,1031,611,374,true)
  image(749,1031,611,374,true,true)
  text('不要短接上方三个圆孔。背面的 JP2 也不是目标。',79,1491,40,700)
  text('仅供此版定位，不判断导通或是否需要短接。接触实板前请先断电。',81,1562,33,500,secondary)
  return page
}
