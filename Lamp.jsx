import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
export default function Lamp({ta}){
const ref=useRef(),[failed,fail]=useState(false)
useEffect(()=>{
const canvas=ref.current
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{fail(true);return}
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,50),group=new T.Group()
scene.add(group)
const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,.035)
room.dispose();pm.dispose();scene.environment=env.texture;scene.environmentIntensity=.56
const brass=new T.MeshStandardMaterial({color:0xffbd50,metalness:.92,roughness:.23}),dark=new T.MeshStandardMaterial({color:0xad500e,metalness:.9,roughness:.35})
function add(geometry,material,x=0,y=0,z=0){const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);group.add(mesh);return mesh}
function lathe(arr,m=brass){return add(new T.LatheGeometry(arr.map(([a,b])=>new T.Vector2(a,b)),96),m)}
lathe([[0,-2.3],[.98,-2.3],[1,-2.23],[.98,-2.16],[.83,-2.12],[.83,-2.04],[.78,-2],[.66,-1.96],[.45,-1.82],[.3,-1.68],[.29,-1.59],[.35,-1.56],[.35,-1.5],[.19,-1.43],[.14,-1.22],[.14,-.69],[.2,-.53],[.34,-.45],[.4,-.32],[.37,-.22],[.22,-.1],[.18,.12],[.22,.26],[.5,.34],[.84,.43],[1.21,.62],[1.42,.79],[1.46,.87],[1.43,.93],[1.35,.93],[1.25,.79],[1,.64],[.35,.55],[.23,.65],[.22,.95],[.3,1.07],[.28,1.2],[.15,1.31],[.13,1.54],[.24,1.7],[.22,1.86],[.09,2.09],[0,2.43]])
for(let [y,r] of [[-2.15,.94],[-2.03,.8],[-1.46,.25],[-1.19,.15],[-.78,.15],[-.69,.16],[-.33,.4],[.23,.26],[.46,.89],[.68,1.29],[.9,1.44],[1.04,.27],[1.24,.24],[1.55,.16]]){
add(new T.TorusGeometry(r,.028,10,88),brass,0,y).rotation.x=Math.PI/2}
const bead=new T.SphereGeometry(.055,12,10)
for(let [y,r,count] of [[.74,1.37,80],[-2.1,.88,60],[-.32,.39,22]])for(let i=0;i<count;i++){let a=i*2*Math.PI/count;add(bead,brass,r*Math.cos(a),y,r*Math.sin(a))}
for(let i=0;i<22;i++){let a=i*Math.PI/11,p=add(bead,brass,.54*Math.cos(a),-1.89,.54*Math.sin(a));p.scale.set(4,1.2,1.3);p.rotation.order='YXZ';p.rotation.y=-a;p.rotation.z=-.5}
const tex=document.createElement('canvas');tex.width=tex.height=128
const ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
;['#ffefaaff','#ff98006e','#ff650020','#ff440000'].forEach((v,i)=>grad.addColorStop([0,.18,.5,1][i],v))
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const map=new T.CanvasTexture(tex),halo=new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false})
const flames=[]
for(let i=0;i<5;i++){
let a=2*Math.PI*i/5,x=1.4*Math.sin(a),z=1.4*Math.cos(a)
const cup=add(new T.SphereGeometry(.23,24,16),dark,x,.89,z);cup.scale.set(1,.34,1.4);cup.rotation.y=a
let light=new T.PointLight(0xff9e38,2,3);light.position.set(x,1.22,z);group.add(light)
let fire=lathe([[0,0],[.072,.045],[.087,.11],[.078,.17],[.044,.27],[0,.51]],new T.MeshBasicMaterial({color:0xfff3ac}));fire.position.set(x,.95,z)
let glow=new T.Sprite(halo);glow.position.copy(light.position);glow.scale.setScalar(1.45);group.add(glow);flames.push({fire,light})
}
let rim=new T.DirectionalLight(0xffebbd,1.65);rim.position.set(-3,5,4);scene.add(rim)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let target=.33,held=false,last=0,frame,visible=false
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,2.1,Math.max(9.7,6.7/cam.aspect));cam.lookAt(0,0,0);cam.updateProjectionMatrix();render()}
function render(){renderer.render(scene,cam)}
function tick(ms){let t=ms/1000;group.rotation.y=target+(held?0:Math.sin(t*.61)*.44);flames.forEach(({fire,light},i)=>{fire.scale.y=1+.09*Math.sin(t*7+i)+.05*Math.sin(t*13+i);fire.rotation.z=.13*Math.cos(i+t*4);light.intensity=fire.scale.y*1.1});render();frame=requestAnimationFrame(tick)}
const ro=new ResizeObserver(resize);ro.observe(canvas)
const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;cancelAnimationFrame(frame);if(visible&&!reduced)frame=requestAnimationFrame(tick)});io.observe(canvas)
canvas.onpointerdown=e=>{held=true;last=e.clientX;target=group.rotation.y;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(held){target+=(e.clientX-last)*.015;last=e.clientX;group.rotation.y=target;render()}}
canvas.onlostpointercapture=()=>{held=false;if(!reduced)target-=Math.sin(performance.now()*.00061)*.44}
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowRight'?.4:-.4;group.rotation.y=target;render()}}
resize()
return ()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});map.dispose();env.dispose();renderer.dispose()}
},[])
return failed?<img src="/temple.png" alt=""/>:<><canvas tabIndex="0" aria-label={ta?'குத்துவிளக்கு':'3D brass lamp, rotate with arrow keys'} ref={ref}/><div className="hint">↔　{ta?'சுழற்ற இழுக்கவும்':'Drag to rotate'}</div></>
}
