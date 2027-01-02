// Ipoh Parade by itself: parade.html (made from index.html by tools/parade.cjs). Only the building: nobody in it, no story, no town. You are the eyes: walk, take the escalators and the lifts, look into every shop.
// The mall is the one of the game (js/mall.js, empty:1), so nothing else is fetched. The game's own save is neither read nor written.
import {lang,setLang} from './lang.js';
import {LITE,TINY,SLIM,LEVEL,TOUCH as touch,engineLost,cameBack} from './lite.js';import {makeEase,ratioOf,soft} from './ease.js';import * as T from 'three';import {makePost,makeRenderer} from './post.js';
import {makeMall} from './mall.js';import {X,Z} from './mallplan.js';import * as Snd from './audio.js';import {tidy} from './tidy.js';import {notice as toast} from './hud3d.js';import {calm} from './comfort.js';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms)),run=window.__run;
const bar=(t,p)=>{$('load').textContent=t;$('lb').firstChild.style.width=p+'%';$('lb').setAttribute('aria-valuenow',p)};bar('Opening the doors…',5);
if(run?.hold)await run.hold;
let R;try{R=await makeRenderer($('view'))}catch(e){console.error(e);if(LEVEL>0)run?.lighter('the picture engine did not start');else run?.fail('G',e.message);throw e}
document.documentElement.dataset.gpu=R.backend?.isWebGPUBackend?'WebGPU':'WebGL 2';R.onDeviceLost=()=>engineLost();
// a file that does not arrive is asked for again, three times, before the page gives up
{const F=self.fetch;self.fetch=async(u,o)=>{for(let i=0;;i++){const r=await F(u,o).catch(e=>{if(i>2)throw e});if(r&&(r.status<500||i>2))return r;await wait(500*2**i)}};
const L=T.ImageLoader.prototype,l=L.load;L.load=function(u,ok,p,bad,n=0){return l.call(this,u,ok,p,e=>n>2?bad?.(e):setTimeout(()=>this.load(u,ok,p,bad,n+1),500*2**n))}}
const ask=new URLSearchParams(location.search).get('q'),gfx=ask?+ask:LITE?0:1,root=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.12,400);
root.userData.sky={look:{exposure:.98,contrast:1.12,sat:1.04,warm:-1.25,bloom:.05,vig:.18,night:0,gold:0,rain:0},st:{wet:0},u:{sun:{value:new T.Vector3(0,1,0)},hzA:{value:new T.Color(0x9fb4c8)},hzS:{value:new T.Color(0xd8c8b0)},zen:{value:new T.Color(0x3a5a88)}}};
const post=makePost(R,root,cam),clean=tidy(R);
// ---------- how sharp: the same steps as in the game ----------
if(LITE)soft.least=.85;if(TINY)R.shadowMap.enabled=false;let fit=1;const best=()=>Math.min(devicePixelRatio||1,TINY?1.2:SLIM?1.5:gfx>1||LITE?2:gfx?1.5:1),room=()=>Math.sqrt([TINY?9e5:SLIM?1.6e6:LITE?2.8e6:1.7e6,4.2e6,6.5e6][gfx]/(innerWidth*innerHeight));
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(ratioOf(best(),fit,room()));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();post.setSize(w,h)}addEventListener('resize',size);size();post.setQuality(gfx);
const pacer=makeEase({at:TINY?2:LITE?1:0,least:TINY?2:0,q:()=>gfx,best:()=>Math.min(best(),room()),where:()=>'in',apply([f]){fit=f;size()},lower:()=>false});pacer.set(pacer.step);
// ---------- state ----------
const o={x:0,z:0,k:1,h:0};let mode='start',busy=true,keys={},yaw=0,pitch=0,vx=0,vz=0,M=null,near=null,went=0,air=null;const joy={x:0,y:0},EYE=1.62;
const unlock=()=>document.pointerLockElement&&document.exitPointerLock(),show=v=>{$('hud').hidden=!v;$('touch').hidden=!v||!touch};
const fade=async f=>{$('fade').style.opacity=1;await wait(420);try{await f()}finally{await wait(120);$('fade').style.opacity=0}};
function panel(title,list,pick){mode='panel';unlock();keys={};const e=$('panel');e.className='';e.innerHTML=`<div class="card" role="dialog" aria-modal="true" tabindex="-1"><button class="x">Close</button><h2>${title}</h2><div class="opts">${list.map(([t,off])=>`<button ${off?'disabled':''}><span>${t}</span></button>`).join('')}</div></div>`;e.hidden=false;e.querySelector('.x').onclick=closePanel;e.querySelectorAll('.opts button').forEach((b,i)=>b.onclick=()=>{Snd.ui();closePanel();pick(i)});e.firstChild.focus({preventScroll:true})}
function closePanel(){$('panel').hidden=true;$('panel').innerHTML='';if(mode=='panel')mode='play'}
// ---------- the floors: one tap brings you there ----------
const SPOTS=[['Level 5: cinema',6,214,14],['Level 4: car park',5,213,8],['Level 3: food court, bowling, arcade',4,100,49.5],['Level 2: phones, electronics, beauty',3,100,49.5],['Level 1: fashion, watches, books',2,100,49.5],['Ground floor: main entrance',1,0,0],['B1: supermarket and food',0,57,46],['B1: car park',0,99,46.6]];
const go=([,k,n,w])=>{if(busy)return;busy=true;fade(async()=>{const s=M.start('main');M.goto(k,n?X(w):s.x,n?Z(n):s.z);M.collide(o,.28);yaw=n?k==6?Math.PI/2:0:s.yaw;pitch=vx=vz=0;await wait(500)}).finally(()=>busy=false)};
const floors=()=>{if(mode=='play'&&!busy){Snd.ui();panel('Where to?',SPOTS,i=>go(SPOTS[i]))}};
// outside: say where you want to go, the car comes; inside: the buttons of the car
const FL=['B1: supermarket and car park','Ground floor: main entrance','Level 1: fashion, watches, books','Level 2: phones, electronics, beauty','Level 3: food court, bowling, arcade','Level 4: car park','Level 5: cinema'];
function lift(a){const i=M.LIFTS.findIndex(l=>l.id==a.lift),L=[...M.LIFTS[i].ks].reverse(),k=o.car?o.car.k:a.k;panel(o.car?'Which floor?':'Call the lift',L.map(q=>[FL[q],q==k]),n=>{if(o.car)return M.lifts.go(o.car,L[n]);const c=M.lifts.call(i,k);o.want=L[n];toast(c.k==k&&c.ph!='move'?'The doors open. Walk in.':'The lift is coming. Walk in when the doors open.')})}
$('bfloor').onclick=floors;const mute=()=>{$('bsnd').textContent=Snd.on?'Sound off':'Sound on'};$('bsnd').onclick=()=>{Snd.start();Snd.mute(Snd.on);mute()};mute();
// ---------- keys, mouse, fingers ----------
const use=()=>{if(near){Snd.ui();lift(near)}};
const press=c=>{if(busy)return;if(c=='KeyE')use();else if(c=='KeyM')floors();};
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code)&&mode=='play')e.preventDefault();if(e.repeat)return;
  if(mode=='panel'){if(e.code=='Escape'||e.code=='KeyM')closePanel()}else if(mode=='play')press(e.code)});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>keys={});addEventListener('pointerup',()=>Snd.wake(),true);addEventListener('hands',()=>{if(mode=='play')show(true);joy.x=joy.y=0});
{const V=$('view');let drag=null;const look=(x,y)=>{yaw-=x*.0028;pitch=clamp(pitch+y*.0022,-1.1,1.1)};
  V.addEventListener('pointerdown',e=>{if(mode!='play')return;drag=[e.clientX,e.clientY,e.pointerId];if(!touch&&document.pointerLockElement!=V)try{V.requestPointerLock()?.catch?.(()=>{})}catch{}});
  addEventListener('pointermove',e=>{if(mode!='play')return;if(document.pointerLockElement==V)look(e.movementX,e.movementY);else if(drag?.[2]==e.pointerId){look((e.clientX-drag[0])*1.6,(e.clientY-drag[1])*1.6);drag=[e.clientX,e.clientY,e.pointerId]}});for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(drag?.[2]==e.pointerId)drag=null});
  const st=$('stick'),kn=st.firstChild;let id=null;const mv=e=>{const b=st.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/50,y=(e.clientY-b.top-b.height/2)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;kn.style.transform=`translate(${x*36}px,${y*36}px)`};
  st.onpointerdown=e=>{id=e.pointerId;st.setPointerCapture(id);mv(e)};st.onpointermove=e=>e.pointerId==id&&mv(e);st.onpointerup=st.onpointercancel=()=>{id=null;joy.x=joy.y=0;kn.style.transform=''};
  for(const b of $('tb').children){const k=b.dataset.k,sh=k=='ShiftLeft';b.onpointerdown=()=>{keys[k]=!sh||!keys[k];if(!sh&&mode=='play')press(k)};b.onpointerup=b.onpointercancel=()=>{if(!sh)keys[k]=false}}
  $('prompt').addEventListener('click',()=>mode=='play'&&!busy&&use())}
// ---------- walking ----------
function move(dt){const fw=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,sd=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,l=Math.min(1,Math.hypot(fw,sd)),run=keys.ShiftLeft||keys.ShiftRight,sp=l>.08?(run?4.6:2)*l:0,a=yaw+Math.PI+Math.atan2(-sd,fw),q=1-Math.exp(-dt*(sp?8:11)),x=o.x,z=o.z;
  vx+=(Math.sin(a)*sp-vx)*q;vz+=(Math.cos(a)*sp-vz)*q;if(!sp&&Math.hypot(vx,vz)<.1)vx=vz=0;o.x+=vx*dt;o.z+=vz*dt;M.collide(o,.28);const d=Math.hypot(o.x-x,o.z-z);if(sp&&d<1&&(went+=d)>(run?1.15:.78)){went=0;Snd.step(run)}}
const eye=new T.Vector3();function camera(){const c=Math.cos(pitch),bob=calm?0:Math.sin(went*8)*.012;cam.position.set(o.x,(o.h||0)+EYE+bob,o.z);cam.lookAt(eye.set(o.x-Math.sin(yaw)*c,cam.position.y-Math.sin(pitch),o.z-Math.cos(yaw)*c));const f=innerWidth<innerHeight?74:62;if(cam.fov!=f){cam.fov=f;cam.updateProjectionMatrix()}post.focus?.(6)}
function scan(){near=mode=='play'&&!busy&&M.acts.find(a=>a.type=='lift'&&Math.hypot(a.x-o.x,a.z-o.z)<a.r)||null;const h=near?`<span><kbd>E</kbd>${near.label}</span>`:'';if(scan.h!=h)$('prompt').innerHTML=scan.h=h;for(const b of $('tb').children)b.classList.toggle('on',b.dataset.k=='ShiftLeft'?!!keys.ShiftLeft:!!near);const s=FL[o.k];if(scan.s!=s)$('street').textContent=scan.s=s;
  for(const q of M.lifts.rang.splice(0))if(Math.hypot(q.L.x-o.x,q.L.z-o.z)<14&&Math.abs(q.y-(o.h||0))<3){Snd.tone(988,.35,.09,'sine');Snd.tone(784,.5,.08,'sine',.26)}if(!air)air=Snd.amb('aircon',{v:.5})}
let last=performance.now(),tt=0,sT=0,fT=0,fN=0,drawn=0,on=false;
let slowN=[0];function frame(now){requestAnimationFrame(frame);const raw=now-last,dt=Math.min(.25,raw/1000),N=Math.ceil(dt/.05)||1;last=now;if(!on)return;tt+=dt;
  fT+=raw;fN++;if(raw>70)slowN[slowN.length-1]++;if(fT>=1000){window.__fps=fN/fT*1000;fT=fN=0;slowN=slowN.slice(-9).concat(0);const m=$('fps');if(/[?&]fps\b/.test(location.search)){m.hidden=false;m.textContent=`${Math.round(__fps)} fps, ${R.domElement.width} x ${R.domElement.height}, step ${pacer.step}, ${slowN.reduce((a,b)=>a+b)} stops in 10 s, ${['tiny','light','full'][LEVEL]}`}}if(mode!='play'||document.hidden||window.__test||busy)pacer.idle();else pacer.frame(raw);
  if(mode=='play'&&!busy)for(let i=0;i<N;i++)move(dt/N);M.update(dt,0,o,cam);camera();clean(now/1e3);if(tt>sT){sT=tt+.14;scan()}
  Snd.update(tt,{indoor:true,night:0,rain:0,car:false,calm:false,room:M,o,yaw,hr:14});post.scene=M.scene;post.calm=calm;M.mirror(R,cam,gfx);post.flow=drawn>3;post.render(dt);drawn++}
Snd.noRadio();const begin=()=>{Snd.start();$('start').hidden=true;mode='play';show(true);busy=false;toast(touch?'Left thumb walks, right thumb looks around.':'W A S D to walk, mouse to look, Shift to run.')};
try{M=makeMall({quality:gfx,door:'main',empty:1});M.o=o;let p=30;const tick=setInterval(()=>bar('Switching on the lights…',p=Math.min(92,p+(92-p)*.05)),400);await M.ready;
  const s=M.start('main');o.x=s.x;o.z=s.z;yaw=s.yaw;M.collide(o,.28);await M.prepare(R,post);on=true;clearInterval(tick);requestAnimationFrame(frame);for(let i=0;i<600&&drawn<3;i++)await wait(50);bar('',100);
  window.__up=1;if(run)run.play=1;$('still').hidden=true;$('load').hidden=$('lb').hidden=true;$('sbtn').hidden=false;$('new').onclick=begin;
  const l=document.createElement('button');l.lang=lang=='zh'?'en':'zh-Hans';l.append(lang=='zh'?'English':'中文版');l.onclick=()=>{setLang(lang=='zh'?'en':'zh');if(run)run.off=1;location.reload()};$('sbtn').append(l);if(run?.want||cameBack())begin()}
catch(e){console.error(e);run?.fail(/fetch|network|load failed/i.test(e.message)?'N':'E',e.message)}
window.__p={o,get M(){return M},get mode(){return mode},get near(){return near},get busy(){return busy},R,press,go,SPOTS,cam,setYaw(a,b=0){yaw=a;pitch=b}};
