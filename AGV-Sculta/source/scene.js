import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const $=id=>document.getElementById(id)
const pi=Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),curve=v=>v*v*(3-2*v)
function group(parent,name){
 const o=new T.Group();o.name=name;parent.add(o);return o
}
// Draw batches preserve Sculta's moving subassemblies. Work in visual millimeters.
function assemble(raw){
 raw.updateMatrixWorld(true)
 const mm=new T.Matrix4().makeScale(1000,1000,1000)
 function build(src){
  const out=new T.Group(),batches=new Map();out.name=src.name
  for(const item of src.children){
   if(!item.isMesh){out.add(build(item));continue}
   let geo=item.geometry.clone().applyMatrix4(item.matrixWorld).applyMatrix4(mm)
   if(geo.index)geo=geo.toNonIndexed()
   for(let name of Object.keys(geo.attributes))if(!['position','normal'].includes(name))geo.deleteAttribute(name)
   let key=item.material.name
   if(!batches.has(key))batches.set(key,{m:item.material.clone(),geo:[]})
   batches.get(key).geo.push(geo)
  }
  for(const [key,val] of batches){
   const m=val.m;m.envMapIntensity=.44
   if(key==='film'){m.transparent=true;m.opacity=.22;m.depthWrite=false}
   if(key==='al'||key==='edge'){m.roughness=.4;m.metalness=.58}
   if(key==='led'||key==='green'||key==='screen'){m.emissive.copy(m.color);m.emissiveIntensity=.76}
   const mesh=new T.Mesh(mergeGeometries(val.geo),m);mesh.name=key;out.add(mesh)
  }
  return out
 }
 return build(raw)
}
function printLabel(parent,pos,w,h,lines,back,ink,face='up'){
 let c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w)
 const a=c.getContext('2d');a.fillStyle=back;a.fillRect(0,0,c.width,c.height)
 a.textBaseline='middle';a.textAlign='center';a.fillStyle=ink
 lines.forEach((l,i)=>{a.font='bold '+Math.min(360,c.height/lines.length*.72)+'px Arial, sans-serif';a.fillText(l,384,(i+.52)*c.height/lines.length,711)})
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:back==="transparent"}));o.position.set(...pos)
 o.rotation.x=face==='up'?-pi/2:pi/2;parent.add(o);return o
}
function rebase(item,point){
 const a=group(item.parent,item.name+'_axis')
 a.position.set(...point);item.position.copy(a.position).negate();a.add(item);return a
}
function edge(parent,x,y,z,w,h,d,c){
 let geo=new T.EdgesGeometry(new T.BoxGeometry(w,h,d))
 let lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:c}))
 lines.position.set(x,y,z);parent.add(lines);return lines
}
export async function startScene(){
 const cv=$('stage3').querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,1,4200)
 const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment()
 scene.environment=pm.fromScene(env,.02).texture;env.dispose();pm.dispose()
 scene.add(new T.HemisphereLight(0xe6f4ff,0x767688,.78))
 for(const [x,y,z,p,c] of [[160,380,200,1.12,0xfff4de],[-240,220,-140,.98,0x9dd7ff],[90,15,-250,.6,0x94c9ef]]){
  const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
 const grid=new T.GridHelper(1300,40,0x446583,0x456887)
 grid.material.transparent=true;grid.material.opacity=.29;grid.position.y=-1;scene.add(grid)
 const c=document.createElement('canvas');c.width=c.height=128
 let a=c.getContext('2d'),f=a.createRadialGradient(64,64,1,64,64,64)
 f.addColorStop(0,'rgba(0,6,18,.9)');f.addColorStop(.6,'rgba(0,6,18,.52)');f.addColorStop(1,'rgba(0,6,18,0)')
 a.fillStyle=f;a.fillRect(0,0,128,128)
 const shadow=new T.Mesh(new T.PlaneGeometry(370,370),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 shadow.rotation.x=-pi/2;scene.add(shadow)
 async function readGLB(id){
 const bin=atob($(id).textContent.trim()),bytes=new Uint8Array(bin.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=bin.charCodeAt(i)
 const loaded=await new GLTFLoader().parseAsync(bytes.buffer,'')
 return assemble(loaded.scene)
 }
 const model=await readGLB('scultaAsset')
 scene.add(model)
 const badge=(o,[x,y,z])=>{
  printLabel(o,[x,y,z-12],55,6.2,['DELIPOW    德力普'],'#133c86','#eef7fb')
  printLabel(o,[x,y,z],64,16.6,['18650 锂电池组','DLP-18650PACK'],'#20af93','#f4ffff')
 }
 const get=s=>model.getObjectByName(s)
 const bottom=get('Chassis'),radar=get('Radar'),control=get('Control'),pan=get('Interface'),harness=get('Harness')
 const pad=get('HookPad'),socket=get('Sockets'),battery=get('Battery')
 const screw=get('Lock'),lid=get('Lid'),bolts=get('CaseBolts'),drive=get('Drive'),caseBody=get('Housing')
 const gray=caseBody.getObjectByName('anthracite').material,blue=battery.getObjectByName('blue').material
 const led=radar.getObjectByName('led').material
 printLabel(pan,[0,190.26,0],74,28,['AGV'],'transparent','#959da8')
 printLabel(pan,[0,192.1,90],14,6,['START'],'#172526','#77ffa7')
 printLabel(pan,[-66,187.15,89],16,15,['intel','inside'],'#1268b2','#ecf5ff')
 printLabel(pan,[46,191.8,90],19,10,['LED'],'#15212a','#f7a142')
 badge(battery,[0,89.65,69])
 printLabel(caseBody,[-41.5,181.56,40],17,17,['intel','inside'],'#1464b9','#f5fdff')
 printLabel(lid,[0,136.91,-32],52,33,['T6-N100','主机底盖','AGV   /   2A'],'#d0dbe8','#18304a','down')
 printLabel(drive,[4.9,145.59,28],63.6,17.7,['ZHITAI    PC005 Active','512 GB    NVMe M.2'],'#151b26','#ffffff','down')
 const host=rebase(get('Computer'),[0,159,0])
 const pivot=rebase(drive,[-35,147.5,28]),fastener=rebase(screw,[42,145.67,28])
 const packEdge=edge(battery,0,72,70,86.8,35.5,84.8,0xffae4a),caseEdge=edge(caseBody,0,159,0,120,46,113,0xff6b55)
 const driveEdge=edge(drive,3.5,146.77,28,77.6,2.8,22.6,0xff9456)
 const caseScrews=Array.from([...bolts.children],(o,i)=>{
  const index=Number(o.name.slice(-1))
  return rebase(o,[index<2?-53:53,136.54,index%2?50:-50])
 })
 // Mating fabric on the chassis and on the underside of the pack.
 const pile=new T.InstancedMesh(new T.BoxGeometry(.37,.30,.48),new T.MeshStandardMaterial({color:0x21242b,roughness:1}),68*42)
 const tuft=new T.Object3D()
 for(let j=0;j<pile.count;j++){
  const jitter=Math.sin(j*617.34)
  tuft.position.set((j%68-33.5)*.54+.08*jitter,54.3+.09*Math.cos(j*413.2),88+(Math.floor(j/68)-20.5)*.56)
  tuft.rotation.set(jitter,.24*Math.sin(j*723),jitter*.4);tuft.updateMatrix();pile.setMatrixAt(j,tuft.matrix)
 }
 pad.add(pile)
 // A moving strain relief follows the pack. Only the vehicle-side plug stays on the panel harness.
 function wire(parent,color,r){
  let mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color,roughness:.47}))
  parent.add(mesh)
  let prev=-1
  return (amount,pts)=>{
   if(prev===amount)return
   prev=amount
   let path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
   mesh.geometry.dispose()
   mesh.geometry=new T.TubeGeometry(path,44,r,10,false)
  }
 }
 const battery2=battery.clone(true),pivot2=pivot.clone(true)
 bottom.add(battery2);pivot.parent.add(pivot2)
 function newPart(obj){
  obj.traverse(n=>{if(n.isLineSegments){n.material=n.material.clone();n.material.color.set(0x51ffd1)}
  if(n.isMesh&&n.material.map){n.material=n.material.clone();n.material.color.set(0x91ffdb)}})
 }
 newPart(pivot2);newPart(battery2)
 const blackLeads=[battery,battery2].map(part=>wire(part,0x10131a,2.04))
 const outputWires=[wire(bottom,0xc32736,1.15),wire(bottom,0x17181d,1.15)]
 printLabel(battery2,[0,89.27,95],29,10,['新件'],'#126054','#b3ffeb')
 printLabel(pivot2.children[0],[5,145.51,28],63.6,17.7,['NEW    /    NVMe M.2','512 GB    SSD'],'#00675c','#ecfff7','down')
 const screwGlow=edge(screw,42,145.67,28,6.2,3.5,6.2,0xffae44)
 const tagNames=['底盘层','雷达层','主控层','交互层']
 const tags=tagNames.map(name=>{let x=document.createElement('span');x.textContent=name;$('flags').append(x);return x})
 let fixed='home',guide='',at=0,fault=false,light='#8cf6ff',dx=0,dy=0,mag=1,drag=null
 let width=0,height=0
 const pins=[0,1].map(()=>{
  const box=document.createElement('div');box.className='pin3d';box.hidden=true
  const tag=document.createElement('b'),arm=document.createElement('i')
  box.append(tag,arm);$('stage3').append(box)
  return {box,tag,arm}
 })
 const home=[.90,.375,629,0,94,0],split=[.49,.18,842,0,191,0]
 function render(){
  let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return
  if(w!==width||h!==height){renderer.setSize(w,h,false);width=w;height=h}
  const t=at,bat=guide==='battery',ssd=guide==='ssd'
  function ramp(a,b){return curve(clamp((t-a)/(b-a)))}
  const interval=(a,b,c,d)=>ramp(a,b)-ramp(c,d)
  let view=home.slice(),lift=0,showTags=false,showBody=true,onlyPC=false,onlyCell=false,tilt=0,open=0,chg=false
  function to(next,p){view=view.map((v,i)=>v+(next[i]-v)*p)}
  const mountedPC=!guide&&fixed==='ssd'
  if(!guide){
   if(fixed==='split'){view=split.slice();showTags=true;lift=1}
   if(fixed==='side')view=[pi/2,.055,480,0,100,0]
   if(fixed==='top')view=[0,1.569,555,0,180,0]
   if(fixed==='battery'){onlyCell=true;view=[.075,1.12,365,-5,70,53]}
   if(mountedPC)view=[2.56,.62,453,0,134,0]
  }else{
   // Begin with a slow orientation pass before separating the layers.
   to([bat?.32:1.33,bat?.145:.16,571,0,99,0],interval(0,1.0,1.0,1.46))
   lift=interval(.97,1.44,7.53,7.99)
   to(split,lift);showTags=t>=1.23&&t<1.66
   if(bat){
    onlyCell=t>=1.77&&t<7.55
    to([.13,.93,327,-6,77,62],interval(1.5,2.03,7.18,7.57))
    to([.04,1.28,291,9,76,62],interval(2.1,2.72,3.66,4.06))
    to([.24,.85,195,52,76,68],Math.max(interval(2.65,3.02,3.52,3.81),interval(6.13,6.4,6.78,7.08)))
    to([.29,.73,436,0,100,61],interval(3.85,4.3,5.76,6.1))
    to([.085,1.09,290,0,62,73],interval(4.51,4.84,5.11,5.46))
    chg=t>=5
   }else{
    onlyPC=t>=1.89&&t<7.53
    to([.46,.33,314,0,159,0],interval(1.46,1.92,7.41,7.76))
    tilt=interval(2.02,2.42,7.27,7.49)
    to([.06,1.16,274,0,172,-3],interval(2.08,2.45,7.25,7.53))
    to([.12,1.03,207,7,175,-21],interval(2.88,3.27,6.68,7.08))
    to([.11,.67,239,15,184,-26],interval(3.57,4,5.99,6.48))
    open=interval(2.68,2.98,7.01,7.18)
    chg=t>=5
   }
  }
  // All poses depend only on lesson time so scrubbing is reversible.
  let boardSlide=ssd?interval(2.47,2.67,7.18,7.29):open
  let upper=bat?interval(1.48,1.82,7.43,7.62):0
  bottom.visible=!onlyPC&&!mountedPC;radar.visible=pan.visible=!onlyPC&&!onlyCell&&!mountedPC
  radar.position.y=59*lift+170*upper;pan.position.y=177*lift+170*upper
  control.visible=!onlyCell
  control.position.y=118*lift+170*upper
  // Isolate the host from the chassis on the service bench.
  control.children.forEach(o=>{o.visible=o===host||!onlyPC})
  const rise=ssd?28*interval(1.69,1.87,7.54,7.68):0
  host.position.set(0,159+rise,0)
  if(ssd)view[4]+=(control.position.y+rise)*interval(1.45,1.78,7.5,7.72)
  host.rotation.x=pi*tilt
  harness.position.z=ssd?-15*interval(1.46,1.68,7.64,7.8):0
  harness.visible=!onlyPC&&!(ssd&&t>=1.68&&t<7.64)
  lid.position.set(-170*curve(clamp((open-.48)/.52)),-45*curve(clamp(open/.5)),0)
  lid.visible=open<.97;bolts.visible=boardSlide<.97
  caseScrews.forEach((o,i)=>{
   const f=curve(clamp((boardSlide-.07*i)/.79))
   o.rotation.y=f*5*pi
   o.position.y=136.54-4*f-53*curve(clamp((f-.54)/.46))
  })
  const unlocked=ssd?interval(3.23,3.64,6.44,6.89):0
  fastener.position.y=145.67-4*unlocked-30*curve(clamp((unlocked-.51)/.49));fastener.rotation.y=unlocked*6*pi
  fastener.visible=unlocked<.98
  screwGlow.visible=ssd&&t>=3&&t<6.98
  const angle=ssd?.375*interval(3.7,4.01,6.02,6.4):0
  const pull=ssd?13*interval(4,4.43,5.56,6):0
  for(const [k,o] of [pivot,pivot2].entries()){
   o.visible=Boolean(k)===chg
   const out=ssd?(k?1-ramp(5,5.55):ramp(4.46,4.99)):0
   o.position.set(-35+pull*Math.cos(angle)+(k?-74:74)*out,147.5-pull*Math.sin(angle)-127*out,28)
   o.rotation.z=-angle
  }
  driveEdge.visible=ssd
  const dc=bat?interval(3.12,3.46,6.41,6.71):0
  const output=bat?interval(3.12,3.46,6.41,6.71):0
  socket.position.z=-output*13
  outputWires.forEach((flex,i)=>flex(output,[[-30+4*i,82,-3-13*output],[-30+4*i,79,-23-10*output],[-46+4*i,69,-50],[-34+4*i,77,-81]]))
  for(const [k,o] of [battery,battery2].entries()){
   o.visible=Boolean(k)===chg
   if(!o.visible)continue
   const raised=bat?(k?1-ramp(5.56,5.94):ramp(4.08,4.43)):0
   const aside=bat?(k?1-ramp(5.19,5.56):ramp(4.43,4.81)):0
   const peel=bat?(k?interval(5.59,5.89,5.94,6.12):interval(3.84,4.11,4.19,4.46)):0
   // Pivot about the trailing edge, then lift clear of the standoffs.
   const pivotPt=new T.Vector3(0,55,28)
   o.rotation.x=-.145*peel
   o.position.set((k?-1:1)*375*aside,raised*81+aside*25,aside*12)
   o.position.add(pivotPt).sub(pivotPt.clone().applyEuler(o.rotation))
   o.getObjectByName('ChargeFemale').position.z=-dc*19
   blackLeads[k](dc,[[40,78,38],[49,79,33],[51+3*dc,79,16-5*dc],[62+dc*3,80,8-5*dc],[71-2*dc,80,18-8*dc],[61,79,36-19*dc],[61,79,45-19*dc]])
  }
  grid.visible=shadow.visible=!onlyPC
  grid.position.y=mountedPC?130:-1;shadow.position.y=mountedPC?131:0
  const highlight=!guide&&fault
  packEdge.visible=highlight||fixed==='battery'||bat
  caseEdge.visible=mountedPC||(!onlyPC&&highlight)||(ssd&&t>1&&t<1.88)
  blue.color.set(highlight&&fixed!=='battery'?0xff8514:0x0856cf)
  gray.color.set(highlight&&!onlyPC&&!mountedPC?0xb53d3b:0x303742)
  led.emissive.set(guide?'#364153':light);led.color.copy(led.emissive)
  let [yaw,pitch,d,x,y,z]=view
  yaw+=dx;pitch=clamp(pitch+dy,.02,1.5695)
  cam.aspect=w/h;cam.updateProjectionMatrix()
  d*=Math.max(1,(mountedPC?1.35:onlyPC?1.06:1.16)/cam.aspect)/mag
  cam.position.set(x+d*Math.sin(yaw)*Math.cos(pitch),y+d*Math.sin(pitch),z+d*Math.cos(yaw)*Math.cos(pitch))
  cam.lookAt(x,y,z);renderer.render(scene,cam)
  // Project the actual part origin every frame, including during orbit and scrubbing.
  pins.forEach(o=>o.box.hidden=true)
  function label(i,parent,xyz,txt,side,relativeY,color='#74eedb'){
   let pt=parent.localToWorld(new T.Vector3(...xyz)).project(cam)
   if(Math.abs(pt.x)>.96||Math.abs(pt.y)>.95||pt.z>1||w<300)return
   let x=(1+pt.x)*w*.5,y=(1-pt.y)*h*.5
   let a=side<0?Math.min(w*.10,90):Math.max(w*.9,w-90),b=clamp(h*relativeY,56,h-27)
   if(w<600){let gap=txt.includes('DC')?78:58;a=side<0?gap:w-gap}
   const {box,tag,arm}=pins[i]
   box.hidden=false;box.style.color=color;box.style.left=x+'px';box.style.top=y+'px'
   tag.innerText=txt;tag.style.left=(a-x)+'px';tag.style.top=(b-y)+'px'
   arm.style.width=Math.hypot(a-x,b-y)+'px';arm.style.transform='rotate('+Math.atan2(b-y,a-x)+'rad)'
  }
  if(!guide&&fixed==='battery'&&mag<1.35&&Math.abs(dx)<1&&Math.abs(dy)<.55&&w>=340){
   label(0,bottom,[-58,70,128],'电源开关',-1,.81,'#ffc671')
   label(1,bottom,[57,71,130],'充电口',1,.81)
  }
  if(guide&&mag<1.45&&Math.abs(dx)<1.4&&Math.abs(dy)<.75){
   if(t>.14&&t<1.05){
    if(bat){
     label(0,bottom,[-58,70,128],'电源开关',-1,.62,'#ffc671')
     label(1,bottom,[57,71,130],'充电口',1,.70)
    }
    else label(1,caseBody,[59,157,14],'主控层主机',1,.40)
   }
   if(bat){
    const part=chg?battery2:battery
    if(t>1.84&&t<2.64||t>6.97&&t<7.34){
     label(0,bottom,[-58,70,128],'电源开关',-1,.8,'#ffc671')
     label(1,bottom,[57,71,130],'充电口',1,.81)
    }
    if(t>=2.64&&t<3.74||t>=6.22&&t<6.97){
     label(0,part.getObjectByName('ChargeFemale'),[61,84,62],'电池黑线 · DC 母头',-1,.22)
     label(1,bottom,[61,84,82],'充电口引线 · DC 公头',1,.72,'#ffc671')
    }
    if(t>=3.75&&t<4.4||t>=5.65&&t<6.21){
     label(0,part,[0,90,85],chg?'新电池组':'旧电池组',-1,.26,chg?'#74eedb':'#ffc671')
    }
    if(t>=4.35&&t<5.76)label(1,pad,[0,54.5,88],'魔术贴 · 底盘面',1,.62,'#ffc671')
    if(t>=3.79&&t<4||t>=6.05&&t<6.22)label(1,part,[-28,86,13],'白色供电插头',1,.22)
   }
   if(ssd){
    if(t>=1.5&&t<2.06)label(1,host,[34,22,12],'T6-N100',1,.33)
    if(t>=2.43&&t<2.60||t>=7.229&&t<7.26)label(0,caseScrews.find(o=>o.position.x===-53&&o.position.z===50),[0,0,0],'四角螺钉',-1,.38)
    if(t>=2.98&&t<6.99){
     label(0,caseBody,[-36.5,146,28],'M.2 插槽',-1,.44)
     if(t<3.63||t>=6.42)label(1,fastener,[0,0,0],'固定螺钉',1,.40,'#ffc671')
     else if(t<4.68||t>5.32)label(1,chg?pivot2:pivot,[67,0,0],chg?'新 SSD':'原 SSD',1,.37,chg?'#74eedb':'#ffc671')
    }
   }
  }
  tags.forEach((tag,i)=>{
   tag.hidden=!showTags||pitch>.6||mag>1.18
   const p=new T.Vector3(0,[57,112,159,194][i]+lift*59*i,0).project(cam)
   tag.style.top=clamp((1-p.y)*h/2,42,h-12)+'px'
  })
 }
 function reset(){dx=dy=0;mag=1}
 $('restoreCam').onclick=()=>{reset();render()}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 cv.onlostpointercapture=()=>drag=null
 cv.onpointermove=e=>{if(!drag)return;dx-=(e.clientX-drag[0])*.011;dy=clamp(dy+(e.clientY-drag[1])*.01,-1.55,1.55);drag=[e.clientX,e.clientY];render()}
 cv.onwheel=e=>{e.preventDefault();mag=clamp(mag*Math.exp(-e.deltaY*.001),.63,2.5);render()}
 new ResizeObserver(render).observe(cv)
 return {update(v,f,l){fixed=v;fault=f;light=l;reset();render()},pose(v,t,recenter=false){guide=v;at=t;if(recenter)reset();render()}}
}
