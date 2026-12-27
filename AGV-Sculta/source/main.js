import {startScene} from './scene.js'
import {lessons,photoTitles} from './lessons.js'
const $=id=>document.getElementById(id),lab=$('studio'),view=$('twin'),stage=$('stage3')
const pics=JSON.parse($('photoAssets').textContent)
const photoKeys=Object.keys(pics).map(Number).sort((a,b)=>(a===9358?9349.5:a)-(b===9358?9349.5:b))
// Keep the two supplied tray photos intact. A presentation label tracks only the tray.
function showPicture(id,n){
 const img=$(id),old=img.closest('.trayFrame')
 img.classList.toggle('batteryPicture',n===9358||n===9350)
 if(n!==9328 && n!==9329){
  if(old)old.replaceWith(img)
  img.src=pics[n];return
 }
 const wrap=document.createElement('span'),surface=document.createElement('span'),plate=document.createElement('span')
 wrap.className='trayFrame frame'+id
 surface.className='traySurface'
 plate.className='trayPlate tray'+n;plate.textContent='AGV'
 ;(old||img).replaceWith(wrap)
 const panel=document.createElement('span')
 panel.className='blankPanel panel'+n
 img.src=pics[n];surface.append(img,plate,panel);wrap.append(surface)
}
let scene,photo=0,mode='home',fault=false,color='#95f6ff',task='battery',clock=0,last=-1,running=false,af,then
const duration=7,goal=8
function altPhoto(n){
 if(!$('fallback3'))return
 showPicture('fallback3',n)
}
function selectView(v){
 if(v==='big'){
  view.classList.toggle('big')
  document.querySelector('[data-v=big]').textContent=view.classList.contains('big')?'收起':'放大';return
 }
 if(mode==='split'&&v==='split')v='home'
 mode=v
 for(const b of view.querySelectorAll('[data-v]'))if(b.dataset.v!=='big')b.classList.toggle('active',b.dataset.v===v)
 view.querySelector('[data-v=split]').textContent=v==='split'?'合拢':'分层'
 let s=$('spec')
 s.hidden=!['battery','ssd'].includes(v)&&!(v==='split'&&fault)
 s.innerHTML=v==='battery'?'底盘层 · 德力普 18650 锂电池组<br>DLP-18650PACK · 魔术贴固定':v==='ssd'?'主控层 · T6-N100 车载主机<br>内置致态 PC005 Active · 512 GB NVMe M.2 SSD':'案例定位　橙色为电池，红色为主机'
 altPhoto(({battery:9364,ssd:9353,split:9343,side:9341,top:9328})[mode]||9329)
 scene?.update(mode,fault,color)
}
view.addEventListener('click',e=>{if(e.target.dataset.v)selectView(e.target.dataset.v)})
window.partView=v=>{selectView(v);view.scrollIntoView({block:'center'})}
window.setTwin=c=>{fault=false;color=c;selectView('home')}
window.showCase=()=>{fault=true;if(mode==='split')mode='home';selectView('split')}
function partPhoto(n){
 photo=n;$('photoTitle').textContent=photoTitles[n];showPicture('realPic',n);$('photoNum').textContent=(photoKeys.indexOf(n)+1)+' / '+photoKeys.length
}
function openPhoto(n){pause();partPhoto(n);$('photoView').showModal()}
function turnPhoto(by){partPhoto(photoKeys[(photoKeys.indexOf(photo)+by+photoKeys.length)%photoKeys.length])}
$('album').onclick=()=>openPhoto(9328)
$('viewRef').onclick=()=>openPhoto(lessons[task][Math.min(7,Math.floor(clock))][3])
$('beforePhoto').onclick=()=>turnPhoto(-1);$('afterPhoto').onclick=()=>turnPhoto(1)
function pause(){
 running=false;cancelAnimationFrame(af);$('playLab').textContent=clock>=goal?'↻ 重播':clock>0?'▶ 继续':'▶ 播放'
}
const fmt=n=>String(n).padStart(2,'0')
function seek(t,recenter=false){
 clock=Math.min(goal,Math.max(0,t))
 const i=Math.min(goal-1,Math.floor(clock))
 if(i!==last||clock===goal||last===8){
  const [heading,explain,check,n]=lessons[task][i]
  $('stepNumber').textContent=fmt(i+1)+' / 08';$('stepHead').textContent=heading
  $('explain').textContent=explain;$('caution').textContent=check
  showPicture('refPic',n);$('refText').textContent=photoTitles[n]
  altPhoto(n)
  Array.from($('chapters').children).forEach((b,j)=>{b.classList.toggle('current',j===i);b.setAttribute('aria-current',j===i?'step':'false')})
  last=i
 }
 $('backStep').disabled=i===0&&clock===0
 $('nextStep').disabled=clock>=goal;$('nextStep').textContent=i===7?'看结尾':'下一步'
 $('elapsed').textContent='00:'+fmt(Math.floor(clock*duration))+' / 00:56';$('track').value=clock
 scene?.pose(task,clock,recenter)
 if(!running)pause()
}
function jump(t){pause();seek(t,true)}
function tick(now){
 if(!running)return
 const delta=Math.min(250,now-then);then=now
 let t=clock+delta*Number($('rate').value)/(1000*duration)
 const end=Math.floor(clock)+1
 if(t>=end&&$('once').checked&&end<goal){
  seek(end-.0001);pause();return
 }
 seek(t)
 if(clock>=goal){pause();return}
 af=requestAnimationFrame(tick)
}
function play(){
 if(running){pause();return}
 if(clock>=goal)seek(0,true)
 if($('once').checked&&clock%1>.9998)seek(Math.ceil(clock))
 running=true;$('playLab').textContent='Ⅱ 暂停';then=performance.now();af=requestAnimationFrame(tick)
}
function loadLesson(k){
 task=k;last=-1;pause()
 $('tabBat').classList.toggle('active',k==='battery');$('tabSSD').classList.toggle('active',k==='ssd')
 $('chapterTotal').textContent='08 步 · 56 秒'
 $('chapters').replaceChildren()
 lessons[k].forEach(([title],i)=>{
  const b=document.createElement('button');b.innerHTML='<span>'+fmt(i+1)+'</span>'+title
  b.onclick=()=>{jump(i);lab.scrollTop=0};$('chapters').append(b)
 })
 lab.scrollTop=0;document.querySelector('.studioRight').scrollTop=0
 seek(0,true)
}
window.openLesson=k=>{
 if(view.classList.contains('big'))selectView('big')
 if(!lab.open){$('mount').append(stage);lab.showModal()}
 loadLesson(k)
}
$('tabBat').onclick=()=>loadLesson('battery');$('tabSSD').onclick=()=>loadLesson('ssd')
$('exitLab').onclick=()=>lab.close()
lab.addEventListener('close',()=>{pause();view.prepend(stage);scene?.pose('',0,true);let v=mode;mode='';selectView(v)})
$('playLab').onclick=play;$('track').oninput=e=>jump(+e.target.value)
$('backStep').onclick=()=>jump(Math.min(7,Math.floor(clock))-1)
$('nextStep').onclick=()=>jump(Math.floor(clock)+1)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.addEventListener('keydown',e=>{
 if($('photoView').open){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turnPhoto(e.key==='ArrowLeft'?-1:1)}
  return
 }
 if(!lab.open){if(e.key==='Escape'&&view.classList.contains('big'))selectView('big');return}
 if(e.target.matches('input,select'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();$(e.key==='ArrowLeft'?'backStep':'nextStep').click()}
 if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();play()}
})
startScene().then(api=>{
 scene=api;$('loading3').hidden=true;scene.update(mode,fault,color);if(lab.open)scene.pose(task,clock,true)
}).catch(error=>{
 console.warn('3D unavailable',error)
 stage.querySelector('canvas').hidden=true
 stage.insertAdjacentHTML('afterbegin','<img id="fallback3" style="object-fit:contain;width:100%;height:100%" alt="实物参考图">')
 $('restoreCam').hidden=true;$('loading3').hidden=true
 stage.querySelector('.orientation').textContent='实物图解 · 3D 不可用，请检查 WebGL'
 altPhoto(lab.open?lessons[task][Math.min(7,Math.floor(clock))][3]:9329)
})
