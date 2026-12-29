import {useLayoutEffect,useRef,type ReactNode} from 'react'
import './cinematic.css'

function sketch(img:HTMLImageElement){
 const w=900,h=Math.round(w*img.naturalHeight/img.naturalWidth)
 function layer(){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')!
 }
 const photo=layer(),outline=layer(),detail=layer(),gold=layer()
 photo.drawImage(img,0,0,w,h)
 gold.filter='sepia(1) saturate(2.6) brightness(1.22)'
 gold.drawImage(photo.canvas,0,0)
 const pixels=photo.getImageData(0,0,w,h).data
 const gray=new Uint8Array(w*h)
 for(let i=0;i<gray.length;i++)gray[i]=(pixels[i*4]+2*pixels[i*4+1]+pixels[i*4+2])/4
 for(const ctx of [outline,detail]){
  const fine=ctx===detail, data=ctx.createImageData(w,h),d=data.data
  const r=fine?1:3
  for(let i=0;i<gray.length;i++){
   const edge=Math.abs(gray[i+r]-gray[i-r])+Math.abs(gray[i+r*w]-gray[i-r*w])
   const ink=Math.max(0,edge-(fine?8:49))*1.65
   const tone=fine?(255-gray[i])*(.23+Math.random()*.27):0
   const v=242-Math.min(209,ink+tone)-Math.random()*11
   const j=4*i;d[j]=v+9;d[j+1]=v;d[j+2]=v-17;d[j+3]=255
  }
  ctx.putImageData(data,0,0)
 }
 return {outline,detail,gold,w,h}
}

export function CinematicHero({children}:{children:ReactNode;ta?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const root=ref.current!,img=root.querySelector('img')!
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  if(motion.matches)return
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  if(!ctx)return
  let frame=0,stopped=false
  function finish(){
   img.style.removeProperty('opacity');canvas.remove();root.classList.remove('drawing')
  }
  function start(){
   if(stopped||!img.naturalWidth)return
   const {outline,detail,gold,w,h}=sketch(img)
   canvas.width=w;canvas.height=h;canvas.className='drawing-layer'
   img.after(canvas)
   function align(){
    Object.assign(canvas.style,{top:img.offsetTop+'px',left:img.offsetLeft+'px',width:img.offsetWidth+'px',height:img.offsetHeight+'px'})
   }
   align()
   const observer=new ResizeObserver(align)
   observer.observe(img);observer.observe(root)
   const begin=performance.now()
   function draw(now:number){
    const t=(now-begin)/4000
    if(t>=1||motion.matches){observer.disconnect();finish();return}
    const g=ctx!
    g.globalAlpha=1;g.drawImage(outline.canvas,0,0)
    g.globalAlpha=Math.max(0,Math.min(1,(t-.10)/.29))
    g.drawImage(detail.canvas,0,0)
    if(t>.36){
     g.save()
     const radius=(t-.36)*2.35*w
     g.beginPath()
     for(let i=0;i<=200;i++){
      const a=i*Math.PI/100
      const r=radius*(1+.085*Math.sin(5*a+t*5)+.045*Math.cos(11*a)+.022*Math.sin(27*a+t*9))
      g.lineTo(w*.5+r*Math.cos(a),h*.38+r*Math.sin(a))
     }
     g.clip();g.globalAlpha=1
     g.drawImage(gold.canvas,0,0)
     g.restore()
    }
    canvas.style.opacity=String(Math.min(1,(1-t)/.29))
    img.style.opacity=t>.71?'1':'0'
    frame=requestAnimationFrame(draw)
   }
   draw(begin)
   return ()=>observer.disconnect()
  }
  let release:(()=>void)|undefined
  root.classList.add('drawing')
  img.decode().then(()=>{release=start()}).catch(finish)
  return ()=>{stopped=true;cancelAnimationFrame(frame);release?.();finish();img.style.removeProperty('opacity')}
 },[])
 return <div className="cine" ref={ref}><div className="cine-stage">{children}</div></div>
}
