// The body in play: it yawns, sweats, coughs, gets its breath back slower or faster, sleeps, and is looked after. No bar, no number: you see it on the body and in what other people do.
// Rules: health_body.js. The clinic with the queue: health_clinic.js and js/sets/hl_clinic.js. For other features: MORE.health.level() 0..1 how ill, .sign(), .steps(), .do(person,'cough'|'sneeze'|'yawn'|'wipe'|'pant'|'belly'), .sick(k), .mc(day).
import * as T from 'three';
import * as B from './health_body.js';import {hand} from './shift.js';import {kit} from '../interior.js';import {SPOTS} from '../more.js';import {SETS} from '../homes.js';import {has,granAt} from '../road.js';
const {sin,cos,PI,min,max,hypot,atan2,abs:ab,random}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),wrap=a=>atan2(sin(a),cos(a)),pick=a=>a[random()*a.length|0];
const DOORS=[[709,213.3],[2528.7,793]];
let wall=()=>null;import('../view.js').then(m=>wall=m.place).catch(()=>0);
export let A,h,env={t:30,sun:0,soak:0},eT=0,nextT=0,puff=null,lid=null,alt=null,things={},C=null,X=null,Q=null,last=null,near2=0,refund=0,bot=0;
export const S=()=>A.S,P=()=>A.P,abs=()=>A.abs(),M=()=>A.more.MORE,still=()=>{last=abs()},D=(a,b)=>hypot(a.x-b.x,a.z-b.z),gran=()=>A.CAST.gran.n(A.S),out=()=>!A.inside&&!A.car&&!A.ride,free=()=>!A.busy&&A.mode=='play'&&!A.more.any('onduty');
const msg=(who,n,t)=>{const p=M().phone;p?.msg?p.msg(who,t):A.toast(`${n} writes: “${t}”`)};
export const empty=()=>{A.more.drop?.('R');A.more.drop?.('L')};
export const says=(n,t)=>A.toast( $t`${n}: “${t}”`);

// ---------- bodies: added to whatever the person does at the moment, after js/body.js has moved him ----------
const q1=new T.Quaternion(),q2=new T.Quaternion(),v1=V();
const bend=(p,b,k)=>{const n=p.N?.[$c(["Bip01_",0],b)];if(!n||!k)return;const r=p.root.rotation.y;n.parent.getWorldQuaternion(q1).invert();v1.set(cos(r),0,-sin(r)).applyQuaternion(q1);n.quaternion.premultiply(q2.setFromAxisAngle(v1,k));n.updateWorldMatrix(false,true)};
const at=(p,b)=>p.N[$c(["Bip01_",0],b)].getWorldPosition(V()),rel=(p,o,x,y,z)=>{const r=p.root.rotation.y;return o.add(V(cos(r)*x+sin(r)*z,y,-sin(r)*x+cos(r)*z))},way=(p,x,y,z)=>rel(p,V(),x,y,z).normalize();
const lip=(p,x,y,z)=>{const b=['MUpperLip','MJaw'].find(n=>p.N[$c(["Bip01_",0],n)]);return b?rel(p,at(p,b),x,y,z):rel(p,at(p,'Head'),x,y,z+.11)};
const up=(t,a,b,c,d)=>cl((t-a)/(b-a))*(1-cl((t-c)/(d-c))),hit=(t,a)=>t<a?0:Math.exp(-(t-a)*9)*min(1,(t-a)*30);
const DO={cough:{len:1.7,snd:'cough',f(p,t,arm){const k=up(t,0,.22,1.25,1.7),j=hit(t,.28)+hit(t,.58)+.7*hit(t,.95);bend(p,'Spine1',.10*k+.12*j);bend(p,'Head',.16*k+.2*j);if(arm)hand(p,'R',lip(p,-.01,-.068,.035),way(p,.8,.45,.15),way(p,0,0,-1),.95,k)}},
 sneeze:{len:1.7,snd:'sneeze',f(p,t,arm){const a=up(t,0,.5,.55,.66),k=up(t,.45,.62,1.2,1.7),j=hit(t,.62);bend(p,'Spine1',-.12*a+.2*k+.15*j);bend(p,'Head',-.3*a+.3*k+.25*j);if(arm)hand(p,'R',rel(p,at(p,'Head'),0,.04,.13),way(p,.8,.5,.1),way(p,0,0,-1),.4,max(k,a*.7))}},
 yawn:{len:3.1,snd:'yawn',f(p,t,arm){const k=up(t,0,1.1,1.9,3);bend(p,'Head',-.26*k);bend(p,'Spine1',-.07*k);if(arm)hand(p,'R',rel(p,at(p,'Head'),0,.03,.14),way(p,.75,.6,.1),way(p,0,0,-1),.12,up(t,.3,1,2.1,2.9))}},
 wipe:{len:2.2,f(p,t,arm){const k=up(t,0,.5,1.7,2.2),w=(t-1.1)*.11;bend(p,'Head',.1*k);if(arm)hand(p,'R',rel(p,at(p,'Head'),-w,.13,.1),way(p,.85,.3,.1),way(p,0,.1,-1),.1,k)}},
 belly:{len:2.8,snd:'rumble',f(p,t,arm){const k=up(t,0,.5,2.1,2.8);bend(p,'Spine1',.24*k);bend(p,'Head',.12*k);if(arm){const c=at(p,'Spine');hand(p,'R',rel(p,c.clone(),-.05,.02,.16),way(p,.9,0,.1),way(p,0,0,-1),.2,k);hand(p,'L',rel(p,c,.06,-.03,.17),way(p,-.9,0,.1),way(p,0,0,-1),.2,k)}}},
 pant:{len:1e9,f(p,t,arm,o){const k=o.b=cl((o.b||0)+(o.stop?-.05:.045)),y=sin(t*(6.4-2.2*o.air))*.05*k;if(o.stop&&k<=0)o.len=0;bend(p,'Spine1',.5*k);bend(p,'Spine2',.4*k+y);bend(p,'Head',-.4*k);/* not Spine: the thighs hang on it */if(arm)for(const s of['R','L']){const b=p.N[`Bip01_${s}_Calf`];if(b)hand(p,s,rel(p,b.getWorldPosition(V()),s=='R'?-.04:.04,.09,.09),way(p,0,-.75,.6),way(p,0,-.5,-.6),.25,k)}}},
 nod:{len:1e9,f(p,t,arm,o){const c=t%7,k=o.stop?0:c<5.6?min(1,c/4):max(0,1-(c-5.6)*6);o.b=(o.b||0)+(k-(o.b||0))*.12;if(o.stop&&o.b<.02)o.len=0;bend(p,'Neck',.3*o.b);bend(p,'Head',.42*o.b);bend(p,'Spine1',.1*o.b)}},
 palm:{len:1e9,f(p,t,arm,o){const k=o.b=cl((o.b||0)+(o.stop?-.03:.03));if(o.stop&&k<=0)o.len=0;bend(p,'Spine1',.4*k);const H=at(o.to,'Head'),d0=p.root.position.clone().sub(o.to.root.position).setY(0).normalize(),r=o.lie?d0.multiplyScalar(.08).setY(.05):rel(o.to,V(),0,.1,.12),d=H.clone().add(r).sub(p.root.position);hand(p,'R',H.add(r),d.setY(-.1).normalize(),o.lie?V(0,-1,0):way(p,0,-.1,1),.1,k)}}};
const run=[];export const act=(p,k,o={})=>{if(!p?.N||run.some(q=>q.p===p))return null;const q={p,k,t:0,len:DO[k].len,...o};run.push(q);if(DO[k].snd&&!o.mute)sound(DO[k].snd,p);return q};
const busyArm=p=>!!p.over||p===A.P&&(!!M().hands&&A.more.held?.('R')||A.car);
const late={tick(dt){for(const q of[...run]){q.t+=dt;if(q.t>=q.len||!q.p.root.parent){run.splice(run.indexOf(q),1);continue}try{DO[q.k].f(q.p,q.t,!busyArm(q.p),q)}catch(e){run.splice(run.indexOf(q),1);console.warn('health',e.message)}}
  if(!bowlOf.p)return;const p=bowlOf.p,g=bowlOf.g,o=rel(p,at(p,'Spine1'),0,-.02,.3);g.position.copy(o);g.rotation.y=p.root.rotation.y;hand(p,'L',rel(p,o.clone(),.075,.02,0),way(p,-.4,0,.9),way(p,-.4,.9,0),.35,1);if(!run.some(q=>q.p===p))hand(p,'R',rel(p,o.clone(),-.075,.02,0),way(p,.4,0,.9),way(p,.4,.9,0),.35,1)}};
export const bowlOf={p:null,g:null};
export const BOWL=()=>{const g=new T.Group(),L=kit(k=>{k.la('gloss',0xf2efe4,0,0,0,[[0,0],[.035,0],[.04,.012],[.078,.055],[.074,.056],[.036,.016],[0,.014]],28);k.la('matte',0xefe6cc,0,.042,0,[[0,0],[.066,.002],[.066,0]],24);for(let i=0;i<7;i++)k.bx('leaf',0x5c8a3a,cos(i*2.4)*.03,.045,sin(i*2.4)*.03,.012,.003,.005,i);k.tu('shine',0xc8ccce,[[.03,.045,.01],[.075,.075,.02],[.115,.098,.03]],.005,6)});g.add(...L);return g};

// ---------- sounds, made here: one cough is two claps of air and a grunt ----------
let ns=null;function sound(k,p){const s=window.__snd?.();if(!s?.A||s.A.state!='running'||!s.m)return;const X=s.A,me=p===A.P||!p,f=(p?p.look?.g||p.g:S().look.g)=='f',d=me?0:p?D(p.root.position,P().root.position):0,L=(me?.5:.42)/(1+d*.35),t=X.currentTime+.02;if(L<.03)return;
  if(ns?.X!==X){const b=X.createBuffer(1,X.sampleRate,X.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=random()*2-1;ns={X,b}}
  const air=(at,len,f0,f1,v,q=.9,a=.01)=>{const b=X.createBufferSource(),w=X.createBiquadFilter(),g=X.createGain();b.buffer=ns.b;b.loop=true;w.type='bandpass';w.Q.value=q;w.frequency.setValueAtTime(f0,t+at);w.frequency.exponentialRampToValueAtTime(f1,t+at+len);g.gain.setValueAtTime(1e-4,t+at);g.gain.linearRampToValueAtTime(v*L,t+at+a);g.gain.exponentialRampToValueAtTime(1e-4,t+at+len);b.connect(w).connect(g).connect(s.m);b.start(t+at,random()*.8);b.stop(t+at+len+.03)};
  const tone=(at,len,F,v,ty='sawtooth',lp=700)=>{const o=X.createOscillator(),w=X.createBiquadFilter(),g=X.createGain();o.type=ty;w.frequency.value=lp;F.forEach((x,i)=>i?o.frequency.linearRampToValueAtTime(x,t+at+len*i/(F.length-1)):o.frequency.setValueAtTime(x,t+at));g.gain.setValueAtTime(1e-4,t+at);g.gain.linearRampToValueAtTime(v*L,t+at+len*.18);g.gain.exponentialRampToValueAtTime(1e-4,t+at+len);o.connect(w).connect(g).connect(s.m);o.start(t+at);o.stop(t+at+len+.03)},u=f?1.35:1;
  if(k=='cough')for(const[a,v]of[[.28,1],[.58,.85],[.95,.6]]){air(a,.17,1500*u,650*u,v*1.5,.8);tone(a+.01,.13,[210*u,120*u],v*.5)}else if(k=='sneeze'){air(.05,.5,500,1500,.22,.7,.4);air(.62,.3,2600,900,1.7,.6);tone(.62,.2,[330*u,150*u],.5)}
  else if(k=='yawn'){air(.1,1,700,900,.16,.8,.7);tone(1.1,1.7,[250*u,300*u,170*u],.16,'sawtooth',620)}else if(k=='rumble'){tone(0,.7,[62,90,48],.9,'sine',200);tone(.75,.5,[85,55,70],.7,'sine',200)}else if(k=='puff'){air(0,.5,900*u,1200*u,.2,1,.3);air(.55,.55,1100*u,600*u,.26,1,.12)}
  else if(k=='ding'){tone(0,.9,[784,784],.4,'triangle',3e3);tone(.42,1.3,[622,622],.4,'triangle',3e3)}}

// ---------- every frame ----------
const COOL=/clinic|mall|bank|office|coffee|cinema|lobby|pharmacy/;
function look(){const W=M().weather,n=W?.now?.(),o=P().o,H=A.hr(),day=max(0,sin((H-7)/12.1*PI)),wet=W?.soaked?.()||0;env={t:n?.t??31,haze:cl(((n?.api??50)-105)/90),soak:wet,sun:A.inside||A.car?0:(W?.covered?.(o.x,o.z)?.12:1)*(n?.light??1)*day,ac:!!A.inside&&COOL.test($c([0," ",1],A.inside.kind,A.inside.room))};if(A.inside)env.t=env.ac?24:min(env.t,30)}
function tick(dt){const s=S(),p=P();if(!h||!p)return;if(s.more.health!==h)adopt();if(!A.extras.includes(late))A.extras.push(late);if((eT-=dt)<0){eT=.5;look()}
  const now=abs(),d=last===null?0:max(0,now-last);last=now;if(d>1500)B.away(h,d/1440,now);else if(d>240&&!on){const r=B.sleep(h,min(9,d/60),now,1e9);h.wake=now;h.lay=0}const sp=A.car||A.ride?0:p.sp||0,go=d>5?0:sp>3?2:sp>.3?1:0;B.step(h,min(d,600),{...env,go,m:sp*dt,abs:now,work:!!A.more.any('onduty')});
  if((h.roll||0)<s.day&&s.min>=390)morning();
  const c=B.pace(h,s.need.energy);p.pace=(p.pace||1)+((go==2?c.r:c.k)*(urgent()?.72:1)-(p.pace||1))*min(1,dt*2);
  if(go==2&&(refund+=dt*.07*h.fit)>.5){A.apply({energy:refund});refund=0}
  // out of breath: hands on the knees as soon as he stops
  if(h.air<.28&&go<2&&!puff&&free()&&!A.car&&!busyArm(p)){puff=act(p,'pant',{air:h.air});if(puff&&out())gasp()}if(puff){puff.air=h.air;if(go||h.air>.62||!free())puff.stop=1;if(puff.len===0||!run.includes(puff))puff=null}
  if((h.air<.45||puff)&&go<2&&(bot-=dt)<0){bot=1.15+h.air;sound('puff')}
  if(h.wake==null)h.wake=now;const g=B.sign(h,now,now-h.wake);
  if(g!=sgn){sgn=g;nextT=A.tt+(g=='hot'?1:4+random()*8)}
  if(g&&A.tt>nextT&&free()&&!puff){const l=B.level(h);nextT=A.tt+(g=='hot'?14+random()*12:g=='tired'?34+random()*34:g=='belly'?24+random()*16:(26+random()*34)*(1.7-l));const k=g=='hot'?'wipe':g=='tired'?'yawn':g=='belly'?'belly':random()<.2&&h.ill?.k=='cold'?'sneeze':'cough';if(act(p,k)){first(g);if(/cough|sneeze/.test(k))heard();if(g=='tired')heavy()}}
  if(h.tum&&now>h.tum.next&&!h.tum.go){h.tum.go=now;act(p,'belly');A.toast(h.tum.n?'Again.':pick(['Your stomach hurts. You need a toilet, soon.','Something you ate was not good. You need a toilet.']))}
  if(free()&&out()&&!M().deeds?.live&&B.faint(h,now))scene('dizzy');if((s.need.energy<1.6||s.need.hunger<1.6)&&free()&&!A.car)scene('collapse');
  passBy(go,now,dt);C?.tick?.(dt);Q?.tick?.(dt)}
let sgn='';const urgent=()=>h.tum?.go&&abs()-h.tum.go>45;
const FIRST={hot:'Your shirt is stuck to you. Shade, or something cold.',tired:'You have been awake longer than the kopi can explain.'};
function first(g){if(FIRST[g]&&h.flags[g]!=S().day){h.flags[g]=S().day;A.toast(FIRST[g])}}
// the eyes fall shut for a moment; at the wheel you notice it by where the car is afterwards
function heavy(){if(A.calm||h.debt<7)return;if(!lid){lid=document.createElement('div');lid.style.cssText='position:fixed;inset:0;z-index:2;pointer-events:none;background:linear-gradient(#0b0708 46%,transparent 50%,#0b0708 54%);background-size:100% 100%;opacity:0;transition:opacity .22s';document.body.append(lid)}setTimeout(()=>{lid.style.opacity=.96;setTimeout(()=>lid.style.opacity=0,A.car?750:420)},900)}
export function morning(){h.roll=S().day;const n=M().weather?.now?.();const k=B.morning(h,abs(),random,cl(((n?.api??50)-120)/80));if(k&&!A.busy)A.toast(k=='cold'?'Your throat hurts when you swallow. You are getting ill.':'The haze has moved into your throat.');return k}

// ---------- the street answers ----------
const KIND=[['An auntie with a market bag','Take one. I have the whole tin.'],['A man selling lottery tickets','Not the numbers, the sweet. Take. Numbers you pay.'],['A woman at the crossing','For the throat. My mother swears by it, and she swears a lot.']];
async function heard(){const o=P().o,L=(A.inside?A.inside.people:A.peds).filter(q=>q.root&&q!==P()&&D(q.root.position,P().root.position)<5&&q.pose!='talk'&&q.pose!='sleep');for(const q of L.slice(0,3)){A.lookAt(q,P());setTimeout(()=>q.root.parent&&A.lookAt(q,null),2100);if(!A.inside&&q.o&&D(q.o,o)<2.4){const d=D(q.o,o)||1;q.jt=.55;q.jx=(q.o.x-o.x)/d*1.3;q.jz=(q.o.z-o.z)/d*1.3}}
  const q=L.find(q=>q.o&&!q.wx&&(q.look?.a||q.look?.id?.[3])!='y');if(A.inside||!q||!out()||h.flags.sweet>S().day-2||random()>.5||P().over||A.more.held?.('R'))return;h.flags.sweet=S().day;const a=atan2(o.x-q.o.x,o.z-q.o.z);q.stop=6;q.jt=0;q.root.rotation.y=a;P().root.rotation.y=a+PI;A.busy=true;const l=KIND[h.flags.kn=((h.flags.kn??-1)+1)%3];setTimeout(()=>says(...l),500);await Promise.all([A.gesture(q,'give',{seconds:2.2}),A.gesture(P(),'take',{seconds:2.2})]);A.busy=false;A.apply({mood:4});if(h.ill&&h.ill.fed<3)h.ill.fed+=.3}
// where he once stood with his hands on his knees; weeks later he runs past
function gasp(){const o=P().o;if(h.gasp.some(g=>D(g,o)<70))return;h.gasp.push({x:Math.round(o.x),z:Math.round(o.z),day:S().day,fit:h.fit});if(h.gasp.length>8)h.gasp.shift()}
const PAST=['Eh! You! Last time you were holding this pillar.','You don’t stop here any more? I had a chair ready.','Slowly! Last month you sounded like my kettle.'];
function passBy(go,now,dt){const o=P().o;if((near2-=dt)>0||A.inside)return;near2=.4;if(go==2&&h.air>.4&&free())for(const g of h.gasp)if(!g.told&&S().day-g.day>=12&&h.fit>g.fit+.2&&D(g,o)<11){const q=A.peds.find(q=>D(q.o,o)<15&&q.pose!='talk');if(!q)continue;g.told=S().day;q.stop=3;A.lookAt(q,P());A.gesture(q,'wave');says('Somebody on the five-foot way',pick(PAST));A.apply({mood:6,social:3})}
  if(h.him)X?X.help():scenes()}

export const mc=d=>!!h.mc&&d>=h.mc.a&&d<=h.mc.b;
function family(now){const g=h.gran;if(!g)return;if(rd('ill')||S().day>45){h.gran=null;return}if(g.st=='soon'&&now>g.at&&A.hr()>7.5&&A.hr()<19){g.st='ill';g.at=now;msg('aisyah','Aisyah','Your grandmother says she is not coughing. I am standing next to her not coughing.')}else if(g.st=='ill'&&now-g.at>1.6*1440){g.st='well';g.at=now;msg('gran',gran(),'I am better. The tailor’s wife brought soup. Nice woman. Eat.')}else if(g.st=='well'&&now-g.at>20*1440)h.gran=null}


export const ground=(g,x,z)=>g.position.set(x,A.W.groundY?.(x,z,99)??A.H(x,z),z);
export const paper=(L,w=.42)=>{const c=document.createElement('canvas');c.width=256;c.height=180;const x=c.getContext('2d');x.fillStyle='#f3ecd8';x.fillRect(0,0,256,180);x.fillStyle='#1d2a5a';x.textAlign='center';L.forEach((t,i)=>{x.font= $t`${i?500:800} ${i?22:34}px Georgia,serif`;x.fillText(t,128,(i?84:52)+max(0,i-1)*30,236)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w*.7),new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide}));return m};
function notice(on){const q=S(),o=A.SP.shop;if(!on){if(things.note){A.scene.remove(things.note);things.note=null}return}if(things.note||D(o,P().o)>70)return;const g=new T.Group();g.add(...kit(k=>k.stool(0xc2261c)));const m=paper(['TUTUP SEKEJAP','Grandchild sick.','Back soon.','Kopi: make yourself.']);m.position.set(0,.63,-.05);m.rotation.x=-.25;g.add(m);const w=wall(A.W,o.x,o.z);if(w){ground(g,w.x-w.nx*.7+w.nz*1.1,w.z-w.nz*.7-w.nx*1.1);g.rotation.y=atan2(w.nx,w.nz)}else ground(g,o.x+.7,o.z);A.scene.add(g);things.note=g}
const LINES=['Better already? Your grandmother shut the door for an hour. First time since the flood.','So it is you. I had to drink instant.','She told the whole market your temperature.'];
// what the big story has already said about her comes first: once she is ill there, she is never ill or up and about here
export const rd=(...k)=>S().road?has(S())(...k):0;
export const down=()=>{const s=S();return granAt(s)!='shop'||!!s.flags.left||/^d[234]$/.test(s.node)};
// ---------- the toilet ----------
async function toilet(){const t=h.tum,k=t.n++;A.busy=true;act(P(),'belly');await A.wait(700);const m=A.inside.b?.job||/home/.test(A.inside.kind)?0:.2;await A.fade(async()=>{if(m)A.apply({money:-m});A.pass(9+k*4);last=abs()});A.busy=false;t.go=0;t.next=abs()+60+random()*50;A.apply({mood:3,energy:-3});A.toast(m?['Twenty sen, in the saucer. The uncle at the door looks at the clock when you go in, and again when you come out.','“You again,” says the uncle. The second time is also twenty sen.','He doesn’t say anything now. He has moved the saucer closer.'][min(2,k)]:['Nobody asks. Everybody heard.','You are getting to know this tile.','You and this tile are friends.'][min(2,k)])}

// ---------- signs over the two clinic doors ----------
function signs(){for(const[i,d]of DOORS.entries()){const k=$c(["sg",0],i),n=hypot(d[0]-P().o.x,d[1]-P().o.z);if(n>120&&things[k]){A.scene.remove(things[k]);things[k]=null}if(n>90||things[k])continue;const w=wall(A.W,...d);if(!w)continue;const r=atan2(w.nx,w.nz),c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#1f5a3c';x.fillRect(0,0,512,128);x.fillStyle='#f6f1dc';x.textAlign='center';x.font='800 62px Arial';x.fillText('KLINIK SEKEJAP',256,66,480);x.font='600 28px Arial';x.fillText('KLINIK  ·  CLINIC  ·  诊所   9 – 9',256,108,480);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(2.6,.65,.12),[0,1,2,3,4,5].map(q=>new T.MeshStandardMaterial(q==4?{map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.35,roughness:.5}:{color:0x24402f})));m.position.y=3.25;g.add(m);ground(g,w.x+w.nx*.12,w.z+w.nz*.12);g.rotation.y=r;A.scene.add(g);things[k]=g}}
// a new life, or an older day of this one, brings its own body
const adopt=()=>{h=A.S.more.health??=B.fresh();for(const[k,v]of Object.entries(B.fresh()))h[k]??=v;h.roll??=A.S.day;last=null};
let slow=0,me=null,oc=null,ox=null,oh=null,on=0;
// loaded when they are needed: the scenes at the first bed or the first cough, the clinic when you are in its street
const scenes=()=>ox??=import('./health_scenes.js').then(m=>X=m),scene=async(k,...a)=>{if(on)return;on=1;try{const x=X||await scenes();await x[k](...a)}catch(e){console.warn('health',k,e.stack||e);A.busy=false;A.shot(null);bowlOf.p=null}finally{on=0;still()}};
export const clinic=()=>oc??=Promise.all([import('../sets/hl_clinic.js'),import('./health_clinic.js')]).then(([s,c])=>{for(const q of s.default)SETS[q.id]=q;c.init(A,me,B);return C=c});
const hall=()=>oh??=Promise.all([import('./health_hall.js'),clinic()]).then(([m])=>{m.init(A,me,B);Q=m;if(A.inside)Q.entered(A.inside)}).catch(e=>console.warn('health',e.message));
export default{name:'health',steps:()=>({today:Math.round(h.m),days:h.days}),level:()=>h?B.level(h):0,sign:()=>h?B.sign(h,abs(),abs()-(h.wake??abs())):'',do:act,empty,sound:k=>sound(k),mc,get h(){return h},BOWL,says,down:()=>down(),scene:(k,...a)=>scene(k,...a),
  sick(k='cold',s=.9){B.fall(h,k,abs(),s);h.ill.u=.2},bowlOf,view:(...a)=>X.view(...a),lie:b=>X.lie(b),
  async init(a){A=a;adopt();SPOTS.push({id:'sekejap',n:'Klinik Sekejap',at:DOORS,r:4,hours:[9,21],shut:'Klinik Sekejap opens at nine. The shutter has a phone number on it that is also closed.',set:'hl_klinik',go:'Enter Klinik Sekejap'});
    me=this},
  tick(dt){tick(dt);if((slow-=dt)<0){slow=1;family(abs());notice(h.shut==S().day&&A.hr()<12&&!A.inside);if(A.inside?.set?.hall&&!Q)hall();if(!X&&(sgn||A.inside?.acts.some(a=>a.t=='sleep')))scenes();if(!C&&DOORS.some(d=>hypot(d[0]-P().o.x,d[1]-P().o.z)<140))clinic();if(h.shut&&S().day==h.shut+1&&!h.flags.asked&&!A.inside){const q=A.peds.find(q=>D(q.o,P().o)<4&&q.pose!='talk');if(q&&free()){h.flags.asked=1;q.stop=2;A.lookAt(q,P());says('A neighbour',pick(LINES))}}else if(h.shut!=S().day-1)h.flags.asked=0}},
  street(){if(slow>.95)signs()},
  near(o){alt=null;if(!h||A.busy)return null;const K=A.touch?'F':'2',s=S(),c=C?.near?.(o)||Q?.near?.(o);if(c)return c;if(A.inside)return h.tum?.go?(alt=toilet,[K,'Ask for the toilet',toilet]):null;if(A.car||A.ride)return null;
    if(X?.him&&D(X.him.p.o,o)<2.1)return['E',$c(["Buy a cold one, ",0],A.rm(2)),X.drink,{first:1}];
    const j=A.job(),H=A.hr(),l=B.level(h),has=t=>A.near.some(n=>n[0]=='E'&&t.test(n[1]));if(j&&(l>.25||mc(s.day))&&h.door!=s.day&&s.worked<s.day&&H>=j.h[0]-1.5&&H<j.h[1]-1.5&&D(A.SP[j.spot],o)<4.5&&has(/^Go in to work/))return['E','Go in to work',()=>scene('atWork'),{first:1}];
    if(D(A.SP.shop,o)<4.5&&has(/^Enter Kedai Kopi/)){if(h.gran?.st=='ill'&&SETS.ch_room)return['E','Go up to her room, with a bowl',()=>scene('upstairs'),{first:1}];if(l>.2&&h.ill?.k=='cold'&&h.flags.door!=s.day&&h.shut!=s.day&&!down()&&H>6)return alt=()=>scene('callOut'),[K,'Stay outside and call her',alt]}return null},
  key(c){if(c!=(A.touch?'KeyF':'Digit2')||!alt||A.busy)return false;const f=alt;alt=null;f();return true},
  // js/more/road.js asks here first when a bed is touched; days = its film of passing days
  bed(a,days){if(on||!h)return false;scene('bed',a,days);return true},
  // js/more/smoke.js: a little less breath for a while, nothing said
  smoked(){if(h)h.air=min(h.air,.62)},
  entered(R){last=abs();if(A.more.held?.('L')?.n=='Medicine'&&/home/i.test(R.name||''))A.more.drop('L');C?.entered?.(R);Q?.entered?.(R);if(R.b?.fam&&h.ill?.k=='cold'&&B.level(h)>.3&&!h.gran&&S().day<44&&!down()&&random()<.35)h.gran={at:abs()+1.7*1440,st:'soon'};if(R.b?.fam&&h.fit>.5&&!h.flags.legs&&!down()){h.flags.legs=1;setTimeout(()=>says(gran(),'You walked here again? The bus is sick?'),2600)}},
  left(){C?.left?.();Q?.left?.()},
  bought(it){if(!it?.n||!h||/\bkit|shirt|phone/i.test(it.kind||''))return;if(!(it.x?it.x[2]:it.fx?.hunger)&&!B.kind(it.n).drink)return;const r=B.ate(h,it.n,abs(),random,S().need.hunger);if(r.times==4)setTimeout(()=>A.toast('“The same?” It is already on the way to you.'),900);else if(B.level(h)>.3&&r.k.soup)A.toast('It goes down like a warm road.')},
  newDay(){const s=S();if(!document.body.classList?.contains?.('dayfilm'))B.dusk(h);if(mc(s.day-1))s.worked=max(s.worked,s.day-1);if(h.mc&&s.day>h.mc.b+3)h.mc=null;},
  phone(){const L=h.days.slice(-7),k=n=>$c([0," km"],(n/1000).toFixed(1)),w=L.reduce((a,b)=>a+b,0),b=max(0,...h.days);return $t`<div class="list"><div><b>Steps</b><span>today ${k(h.m)}</span><p>${L.length? $t`The last ${L.length==1?'day':$c([0," days"],L.length)}: ${k(w)}. Your longest day: ${k(b)}.`:'The phone has started counting. It counts the walk to the fridge too.'}${mc(S().day)?' You have a paper from the clinic for today.':''}</p></div></div>`}};
