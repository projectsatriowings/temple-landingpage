import React,{useRef,useEffect,useState} from 'react'
import {QRCodeSVG} from 'qrcode.react'
import {CalendarDays,Ticket,Users,Flower2,ArrowRight,RotateCcw,Check,ChevronLeft,Wifi,BatteryFull} from 'lucide-react'
import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {CSS3DRenderer,CSS3DObject} from 'three/examples/jsm/renderers/CSS3DRenderer.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
function Device({children,step,ta}){
const stage=useRef(),screen=useRef(),reset=useRef(),[flat,F]=useState(false)
useEffect(()=>{
 const host=stage.current,el=screen.current
 let gpu
 try{gpu=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{F(true);return}
 const css=new CSS3DRenderer(),scene=new THREE.Scene(),glass=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,1,3000)
 const pm=new THREE.PMREMGenerator(gpu),room=new RoomEnvironment(),env=pm.fromScene(room,.04)
 scene.environment=env.texture;room.dispose();pm.dispose()
 gpu.setPixelRatio(Math.min(2,devicePixelRatio))
 host.append(gpu.domElement,css.domElement)
 const body=new THREE.Group(),face=new CSS3DObject(el)
 scene.add(body);glass.add(face)
 const metal=new THREE.MeshStandardMaterial({color:0xe5b37c,metalness:.93,roughness:.21})
 const black=new THREE.MeshStandardMaterial({color:0x100d10,metalness:.3,roughness:.29})
 const wine=new THREE.MeshStandardMaterial({color:0x581729,metalness:.64,roughness:.36})
 function box(w,h,d,r,m,x,y,z){let o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),m);o.position.set(x,y,z);body.add(o);return o}
 function slab(w,h,r,depth,z,m){
 const path=new THREE.Shape()
 const x=w/2,y=h/2
 path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r);path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y);path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r);path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
 const o=new THREE.Mesh(new THREE.ExtrudeGeometry(path,{depth,bevelThickness:1.8,bevelSize:1.8,bevelSegments:4}),m);o.position.z=z;body.add(o)}
 slab(276,550,40,18,-9,metal);slab(270,544,37,1,10,black);slab(270,544,37,1,-12,wine)
 box(4,62,7,2,metal,141,54,0);for(let y of [96,44])box(4,39,7,2,metal,-141,y,0)
 box(108,114,10,5,wine,66,190,-17)
 for(let [x,y] of [[90,217],[90,164],[42,190]])for(let [r,z,m] of [[23,-23,metal],[20,-26,black],[12,-28,new THREE.MeshStandardMaterial({color:0x16283c,metalness:.8,roughness:.08})]]){
 const lens=new THREE.Mesh(new THREE.CylinderGeometry(r,r,4,48),m);lens.rotation.x=Math.PI/2;lens.position.set(x,y,z);body.add(lens)}
 const light=new THREE.DirectionalLight(0xffecce,2);light.position.set(-2,3,2);scene.add(light)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let yaw=reduced?0:-.28,pitch=0,drag=null,frame,active=false,previous=0
 function draw(ms=0){
 const t=ms*.001
 body.rotation.set(pitch+(reduced||drag?0:.035*Math.sin(t)),yaw+(reduced||drag?0:.12*Math.sin(t*.88)),reduced?0:-.035,'YXZ')
 body.position.y=reduced?0:6*Math.sin(t*1.45)
 face.quaternion.copy(body.quaternion);face.position.set(0,0,13.1).applyQuaternion(face.quaternion).add(body.position)
 el.style.visibility=Math.cos(body.rotation.y)>.13?'visible':'hidden'
 gpu.render(scene,cam);css.render(glass,cam)
 }
 function tick(ms){if(ms-previous>31){draw(ms);previous=ms}frame=requestAnimationFrame(tick)}
 function size(){const w=host.clientWidth,h=host.clientHeight;cam.aspect=w/h;cam.position.z=Math.max(603,334*h/w)/(2*Math.tan(Math.PI/10));cam.updateProjectionMatrix();gpu.setSize(w,h);css.setSize(w,h);draw()}
 const ro=new ResizeObserver(size);ro.observe(host);size()
 const io=new IntersectionObserver(([e])=>{active=e.isIntersecting;cancelAnimationFrame(frame);if(active&&!reduced)frame=requestAnimationFrame(tick)});io.observe(host)
 host.onpointerdown=e=>{if(e.target.closest('button,select'))return;drag=[e.clientX,e.clientY,yaw,pitch];host.setPointerCapture(e.pointerId)}
 host.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.014;pitch=Math.max(-.35,Math.min(.35,drag[3]+(e.clientY-drag[1])*.004));draw()}
 host.onlostpointercapture=()=>{drag=null}
 reset.current=()=>{yaw=0;pitch=0;draw()}
 host.onkeydown=e=>{if(e.target===host&&e.key.startsWith('Arrow')){yaw+=e.key==='ArrowLeft'?-.3:.3;draw();e.preventDefault()}}
 return ()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();host.append(el);gpu.domElement.remove();css.domElement.remove();body.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});env.dispose();gpu.dispose()}
},[])
useEffect(()=>{if(step)reset.current?.()},[step])
return <div className="showcase"><div className={'device '+(flat?'flat':'')} ref={stage} tabIndex={0} aria-label={ta?'முப்பரிமாண கைபேசி':'3D phone. Drag or use arrow keys to rotate.'}><div ref={screen} className="display"><div className="status">9:41 <i/><Wifi size={13}/><BatteryFull size={15}/></div>{children}</div></div>
{!flat&&<div className="turn">{ta?'சுழற்ற இழுக்கவும்':'Drag to rotate'}<button onClick={()=>reset.current?.()}><RotateCcw size={14}/>{ta?'மீட்டமை':'Reset view'}</button></div>}</div>}
export default function Journey({t,ta,step,S}){
const [service,A]=useState(0),[slot,B]=useState(0)
const services=[t('Archana','அர்ச்சனை'),t('Abhishekam','அபிஷேகம்')],times=['08:00','09:30','11:00']
const steps=[[CalendarDays,t('Book a pooja','பூஜை முன்பதிவு'),t('Pick a pooja and a morning time on the phone.','கைபேசியில் பூஜையையும் காலை நேரத்தையும் தேர்வு செய்யுங்கள்.')],[Ticket,t('Get your QR pass','QR சீட்டு'),t('Keep the booking details and entry pass together.','முன்பதிவு விவரங்களும் அனுமதிச் சீட்டும் ஒரே இடத்தில்.')],[Users,t('Follow the queue','வரிசை நிலை'),t('Check your token and see how many devotees are ahead.','உங்கள் எண்ணையும் முன்னால் உள்ள பக்தர்களின் எண்ணிக்கையையும் பாருங்கள்.')],[Flower2,t('Time for darshan','தரிசன நேரம்'),t('Show your pass at the entrance. Away from the temple? Watch live darshan from home.','நுழைவாயிலில் சீட்டைக் காட்டுங்கள். வீட்டிலிருந்தும் நேரலை தரிசனம் காணலாம்.')]]
const next=[t('Get sample pass','சீட்டைப் பெறுக'),t('View queue','வரிசை நிலை'),t('See arrival','வருகை'),t('Start again','மீண்டும் தொடங்கு')]
return <section className="wrap visit"><Device step={step} ta={ta}>
<div className="apphead">{step>0&&<button aria-label="Back" onClick={()=>S(step-1)}><ChevronLeft size={18}/></button>}TempleOS <small>{t('Demo','மாதிரி')}</small></div>
<div className="flow" key={step}>
{step===0?<><img src="/temple.png" alt=""/><h3>{steps[0][1]}</h3>{services.map((v,i)=><button key={i} className="service" aria-pressed={i===service} onClick={()=>A(i)}>{v}{i===service&&<Check size={16}/>}</button>)}<small>{t('Tomorrow morning','நாளை காலை')}</small><div className="times">{times.map((v,i)=><button key={i} aria-pressed={i===slot} onClick={()=>B(i)}>{v}</button>)}</div></>:<>
<h3>{steps[step][1]}</h3><div className="ticket">{step===2?<div className="token">24</div>:<QRCodeSVG size={138} value={'TempleOS SAMPLE ONLY / '+['Archana','Abhishekam'][service]+' / '+times[slot]}/>}<b>{step===2?t('3 people ahead','முன்னால் 3 பேர்'):step===3?t('Proceed to Gate 1','வாயில் 1 செல்லவும்'):t('Sample · No entry','மாதிரி மட்டும்')}</b></div>
<b>{services[service]}</b><p>{t('Tomorrow','நாளை')} · {times[slot]} AM</p></>}
</div>
<button className="advance" onClick={()=>{if(step===3){A(0);B(0)}S((step+1)%4)}}>{next[step]}<ArrowRight size={16}/></button>
</Device><div className="journey"><h2>{t('From booking to','முன்பதிவு முதல்')} <em>{t('darshan','தரிசனம் வரை')}</em></h2>
{steps.map(([I,title,info],i)=><button className="stop" key={i} aria-pressed={i===step} onClick={()=>S(i)}><span><I size={21}/></span><div>{title}{step===i&&<p>{info}</p>}</div><small>0{i+1}</small></button>)}</div></section>}

