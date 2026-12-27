// ?film : one minute of Ipoh, filmed by the game itself. Eight rides of the camera through one day, light and weather set for each; nothing of the game stands on the screen.
// Loaded only with that word in the address (js/main.js, last lines). &q=2 gives the finest picture. "Save as a video" writes the same minute into a file on this device; nothing is sent.
// The places are visited once behind a black screen, so that no shader is built while the film runs. Between two rides the city needs a moment: there the film, its clock and the recorder all wait, so the file has no gap.
// A ride: f where the city is built, hour, sec, sky (js/sky.js st), at: the frame its points are in, cam and look: points of the way [see FRAMES], fov, sc: a small scene (quizStage of js/main.js), snd: [name of js/snd.js, loudness]
import * as T from 'three';import {LANDMARKS} from './landmarks.js';import {turn} from './lm/hours.js';import {updateKarst} from './karst.js';
const {min,max,PI,sin,cos}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),ease=k=>k*k*(3-2*k);
const CLEAR={own:1,rain:0,rainTo:0,wet:0,over:0,roll:0,fx:1,fz:0,wx:-1,wz:0,far:9000,dens:0,light:1,dim:0,cum:.3,wind:.15,haze:0,mist:.5,band:0,bow:0,glow:.3,drip:0,steam:0};
const LAKE=60.1,who=(g,e,a,outfit,o)=>({g,e,a,outfit,variant:1,hair:0,cloth:0x3f7a7c,tud:0xe6d6c4,tudung:e=='m'&&g=='f',...o});
export const RIDES=[
 // the old mining lake under the limestone, before the first boat
 {id:'lake',f:[1840,-3230],hour:7.35,sec:8,at:'lake',sky:{mist:1,band:.5,cum:.25,wind:.1},snd:[['birds_dawn',.9],['stream',.3]],fov:46,
  cam:[[1838,1.1,-3236],[1806,1.3,-3246],[1776,2.6,-3254]],look:[[1722,9,-3272],[1722,9,-3269],[1720,8.5,-3268]],focus:60},
 // the first cups in Old Town
 {id:'kopi',f:[517,136],hour:7.75,sec:7,at:[517,136],sky:{mist:.8,cum:.2},snd:[['kopi',.9],['birds_day',.5]],fov:38,
  sc:{props:[['kopitiam',2.5,5.0]],cast:[[who('f','m','y','kurung',{cloth:0x7c4a63}),5.5,4.4,1.9,'text'],[who('m','i','m','shirt'),6.2,4.5,1.6,'wait'],[who('f','c','y','tee'),7.0,4.4,1.2,'talk'],[who('m','m','y','jacket'),7.7,4.6,1.4,'look']]},
  cam:[[-5.4,.7,1.75],[-3.4,1.2,1.62],[-1.6,1.7,1.55]],look:[[2.4,4.7,1.2],[2.8,4.8,1.15],[3.6,4.9,1.1]]},
 // over the roofs and down into the street
 {id:'roofs',f:[533,80],hour:9.4,sec:7.5,at:[533,80],sky:{cum:.55},snd:[['traffic',.7],['birds_day',.5]],fov:50,
  cam:[[-46,-1,27],[-30,-.8,17],[-15,-.7,7.5]],look:[[60,0,10],[50,0,5],[40,0,2.4]],focus:40},
 // Concubine Lane on a Sunday
 {id:'lane',f:[576,122],hour:11.2,sec:7.5,at:'concubine',sky:{cum:.5},snd:[['crowd_small',.9],['birds_day',.3]],fov:48,sunday:1,
  cam:[[.35,2.1,41],[-.1,1.95,31],[.2,1.8,21]],look:[[0,2.7,14],[0,2.4,6],[0,2.1,-4]],focus:10},
 // the afternoon rain, seen from the edge of the road
 {id:'rain',f:[600,83],hour:16.3,sec:7.5,at:[600,83],sky:{rain:.75,rainTo:.75,wet:1,over:1,roll:1,dens:.0012,far:0,dim:.6,light:.35,cum:.3,wind:.35,drip:1},snd:[['rain_road',.9]],fov:42,
  cam:[[-9,.6,1.5],[-5,.9,1.5],[-1,1.1,1.5]],look:[[2,3.9,1.25],[6,3.8,1.25],[11,3.5,1.25]]},
 // after the rain the evening burns: the station. The big letters in front of it read from the station side, so the camera rises past them (_film-check.mjs)
 {id:'station',f:[78,18],hour:18.75,sec:7.5,at:'station',sky:{wet:.8,cum:.45,glow:1,mist:.7},snd:[['traffic',.5],['birds_dawn',.35]],fov:42,
  cam:[[-33,1.3,54],[-32,8.5,52],[-10,15.5,47]],look:[[-17.5,8,2],[-15,10,2],[-2,11,2]],focus:45},
 // the night market
 {id:'market',f:[1262,177],hour:20.4,sec:7,at:'gerbang',sky:{cum:.2,wet:.3},snd:[['crowd_market',1]],fov:50,sunday:1,
  cam:[[-1.5,1.9,56],[-.4,1.8,46.5],[-1,1.75,38]],look:[[.4,1.7,44],[-1.6,1.7,34],[-.6,1.75,22]],focus:7},
 // the river at night, and up
 {id:'river',f:[815,-672],hour:20.9,sec:8,at:'world',sky:{cum:.2},snd:[['river',.8],['insects',.6]],fov:52,title:1,
  cam:[[806,2.7,-667],[800,7,-659],[790,21,-645]],look:[[862,2.5,-724],[872,2,-733],[884,4,-744]],focus:40}];
export const LENGTH=RIDES.reduce((n,r)=>n+r.sec,0);
// where the camera of ride r is at share k of its way. A constant pace with a soft start and end; street(at) is streetFrame of js/main.js
export function way(r,{H,street}){let to;
  if(r.at=='lake')to=(x,h,z)=>new T.Vector3(x,LAKE+h,z);else if(r.at=='world')to=(x,h,z)=>new T.Vector3(x,H(x,z)+h,z);
  else if(typeof r.at=='string'){const l=LANDMARKS.find(l=>l.id==r.at),c=cos(l.ry),q=sin(l.ry),y=H(l.x,l.z);to=(a,h,o)=>new T.Vector3(l.x+a*c+o*q,y+h,l.z-a*q+o*c)}else to=street(r.at);
  const A=new T.CatmullRomCurve3(r.cam.map(p=>to(...p)),false,'centripetal'),B=new T.CatmullRomCurve3(r.look.map(p=>to(...p)),false,'centripetal'),v=new T.Vector3();
  return(k,cam)=>{const u=k*.6+ease(k)*.4;A.getPointAt(u,cam.position);cam.lookAt(B.getPoint(u,v));return cam.position.distanceTo(v)}}
export const dress=(r,st)=>{Object.assign(st,CLEAR,r.sky);turn(r.hour,LANDMARKS.filter(l=>l.hours))};

// ---------- the show ----------
const IN=.45,OUT=.45,CSS=`#film{position:fixed;inset:0;z-index:90;background:#000;color:#f3ead8;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center}#film[hidden]{display:none}#film h1{margin:0}#film p{margin:0;max-width:34em;line-height:1.5}#film div{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}#film button{min-height:48px;padding:10px 22px;font-size:18px}#filmtop{position:fixed;inset:0;width:100%;height:100%;z-index:80;pointer-events:none}body.rolling,body.rolling *{cursor:none!important}`;
// api: the hand that js/main.js gives to every part of the game. m: {stage, street, strike, at, hour, full, film}
export async function run(api,m){const{cam,sky,W,H,Snd,extras,R,wait}=api,D=document,el=(t,o)=>Object.assign(D.createElement(t),o);
  D.head.append(el('style',{textContent:CSS}));const box=el('section',{id:'film'}),top=el('canvas',{id:'filmtop'}),x=top.getContext('2d');box.setAttribute('aria-live','polite');D.body.append(top,box);for(const i of['start','hud','touch'])D.getElementById(i).hidden=true;
  const tell=(h,p,...b)=>{box.replaceChildren(el('h1',{textContent:h}),el('p',{textContent:p}));if(b.length){const d=el('div');d.append(...b.map(([t,f],i)=>el('button',{textContent:t,onclick:f,className:i?'':'go'})));box.append(d);d.firstChild.focus()}box.hidden=false};
  if(api.P)api.P.root.visible=false;m.full();m.film(true);
  // the black and the words lie on a canvas of their own, so that the video gets them too
  let black=1,words=0,rec=null,cur=null,clock=0,on=false,go=null,stop=null,ambs=[];const rock={o:{x:1e9,z:1e9},tick(){}},font=getComputedStyle(D.querySelector('#start h1')||D.body).fontFamily;
  const paint=()=>{const w=R.domElement.width,h=R.domElement.height;if(top.width!=w||top.height!=h){top.width=w;top.height=h}x.clearRect(0,0,w,h);if(black>0){x.fillStyle= $t`rgba(0,0,0,${black})`;x.fillRect(0,0,w,h)}
    if(words>0){const s=min(h*.13,w*.1);x.globalAlpha=words;x.textAlign='center';x.fillStyle='#f7ecd6';x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=s*.35;x.font= $t`700 ${s}px ${font}`;x.fillText('Ipoh Simulator',w/2,h*.5);x.font= $t`400 ${s*.32}px ${font}`;x.fillText('You left. The hills didn’t. Come home for a while.',w/2,h*.5+s*.75);x.globalAlpha=1;x.shadowBlur=0}
    rec?.draw()};
  let last=performance.now();(function tick(now){if(stop===0)return;requestAnimationFrame(tick);const dt=min(.1,max(0,(now||last)-last)/1e3);last=now||last;
    if(on&&cur){clock+=dt;const t=clock,s=cur.sec;black=max(1-ease(cl(t/IN)),ease(cl((t-s+OUT)/OUT)));words=cur.title?ease(cl((t-s+4.6)/1.4)):0}paint()})();
  const film=()=>{if(!go)return;const k=api.calm?.5:cl(clock/cur.sec),d=go(k,cam);api.lens(api.fovFor(cur.fov));shot.focus=cur.focus||d;const low=cam.position.y-H(cam.position.x,cam.position.z)<3.2;rock.o.x=low?cam.position.x:1e9;rock.o.z=cam.position.z},shot={t:0,dur:1e9,last:1,focus:20,fn:film};
  const drawn=n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f()});
  async function set(r){on=false;black=1;words=0;await api.fade(async()=>{api.S.cal={...api.S.cal,w:r.sunday?6:2};m.strike();m.hour(r.hour);dress(r,sky.st);
      if(r.sc)await m.stage({...r.sc,at:r.at,hour:r.hour,cam:r.cam[0],look:r.look[0],fov:r.fov});const[X,Z]=r.f;m.at({x:X,z:Z});await api.settle(X,Z);for(let i=0;i<900&&(W.ready<.97||W.around400);i++)await wait(20);
      dress(r,sky.st);cur=r;clock=0;go=way(r,{H,street:m.street});extras.push(rock);api.shot(shot);
      // the game puts up hills and full landmarks only while pictures are drawn; here it is black, so it is done now (at most 15 s). Without it a ride begins with the coarse stand-ins
      const raw=()=>LANDMARKS.some(l=>l.near&&!l.up||l.ask>1e11&&!l.full&&Math.hypot(l.x-X,l.z-Z)<400);for(let ok=0,t=performance.now();ok<12&&performance.now()-t<15e3;){go(0,cam);W.growTrees(cam.position,api.tt,1,sky.st.rain);let left=0;try{left=updateKarst(cam.position,api.tt,12)}catch{}ok=left||raw()?0:ok+1;await wait(20)}});await drawn(3)}
  const play=async r=>{ambs=(r.snd||[]).map(([n,v])=>{try{return Snd.amb(n,{v,out:false})}catch{return null}});last=performance.now();rec?.roll(true);on=true;await new Promise(y=>{const f=()=>stop||clock>=r.sec?y():requestAnimationFrame(f);f()});on=false;black=1;paint();rec?.roll(false);for(const a of ambs)a?.end(.4);ambs=[]};
  const loud=(v,s)=>{const g=Snd.graph?.();if(g?.m&&Snd.on)g.m.gain.setTargetAtTime(v,g.A.currentTime,s)};
  async function show(save){Snd.start();stop=false;box.hidden=true;D.body.classList.add('rolling');if(save)rec=recorder(R.domElement,top,Snd);const song=window.__snd?.().song;try{if(song)song.currentTime=0}catch{}
    for(const[i,r]of RIDES.entries()){if(stop)break;if(i||cur!=r)await set(r);if(stop)break;if(i==RIDES.length-1)setTimeout(()=>stop===false&&loud(0,.8),(r.sec-2)*1e3);await play(r)}
    const off=stop,file=rec&&await rec.end(!off);rec=null;D.body.classList.remove('rolling');setTimeout(()=>loud(.7,.3),900);black=1;words=0;ready(off?'Stopped.':file? $t`The video is saved as ${file}. It is on this device only.`:'One day in Ipoh, sixty seconds.')}
  const ready=async t=>{tell('Ipoh Simulator','Getting the first picture ready…');await set(RIDES[0]);const b=[['Watch the film',()=>show()]];if(canSave())b.push(['Save as a video',()=>show(true)]);b.push(['Play the game',()=>{location.search=location.search.replace(/[?&]film(=[^&]*)?/,'').replace(/^&/,'?')}]);
    tell('Ipoh Simulator',$c([0," Esc stops it."],t),...b)};
  addEventListener('keydown',e=>{if(e.code=='Escape'&&D.body.classList.contains('rolling')){stop=true;black=1}});
  // once round behind the black: houses, people and shaders of every place
  for(const[i,r]of RIDES.entries()){tell('Ipoh Simulator', $t`Getting the film ready: place ${i+1} of ${RIDES.length}.`);await set(r);for(const k of[.05,.5,.95]){clock=k*r.sec;await drawn(4)}}
  await ready('One day in Ipoh, sixty seconds.');return{RIDES,set,at:k=>{clock=k*cur.sec;black=0},show}}

// ---------- the same minute as a file: picture and sound are taken together, and both wait between two rides ----------
const TYPES=['video/mp4;codecs="avc1.640033,mp4a.40.2"','video/mp4;codecs="avc1.640028,mp4a.40.2"','video/webm;codecs="vp9,opus"','video/webm;codecs="vp8,opus"','video/webm'],type=()=>TYPES.find(t=>MediaRecorder.isTypeSupported(t)),canSave=()=>!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&type());
function recorder(view,top,Snd){const c=document.createElement('canvas'),x=c.getContext('2d',{alpha:false}),kind=type(),parts=[];c.width=view.width&~1;c.height=view.height&~1;const S=c.captureStream(60),g=Snd.graph?.();let ear=null;if(g?.A&&g.out){ear=g.A.createMediaStreamDestination();g.out.connect(ear);for(const t of ear.stream.getAudioTracks())S.addTrack(t)}
  const M=new MediaRecorder(S,{mimeType:kind,videoBitsPerSecond:min(4e7,max(8e6,c.width*c.height*10)),audioBitsPerSecond:192e3}),song=()=>window.__snd?.().song;M.ondataavailable=e=>e.data.size&&parts.push(e.data);
  return{draw(){x.drawImage(view,0,0,c.width,c.height);x.drawImage(top,0,0,c.width,c.height)},
    roll(v){if(v){if(M.state=='inactive')M.start(1000);else M.resume();if(Snd.on&&Snd.music)song()?.play().catch(()=>{})}else if(M.state=='recording'){M.pause();song()?.pause()}},
    async end(keep){if(M.state!='inactive')await new Promise(r=>{M.onstop=r;M.stop()});if(ear)g.out.disconnect(ear);for(const t of S.getTracks())t.stop();if(Snd.on&&Snd.music)song()?.play().catch(()=>{});if(!keep||!parts.length)return'';const n=$c(["ipoh-film.",0],/mp4/.test(kind)?'mp4':'webm'),u=URL.createObjectURL(new Blob(parts,{type:kind.split(';')[0]})),a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return n}}}
