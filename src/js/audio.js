// Sound: the switch, the radio, cups and voices of the food shops. All other sounds, rooms and engines are in js/snd.js; js/more/sounds.js decides what is heard where.
import * as E from './snd.js';
let A,m,N={},H={on:true,mus:true};try{Object.assign(H,JSON.parse(localStorage.getItem('ipoh-snd')))}catch{}
export let on=H.on,music=H.mus;const keep=()=>{try{localStorage.setItem('ipoh-snd',JSON.stringify({on,mus:music}))}catch{}},rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const pan=v=>{const p=A.createStereoPanner?.();if(!p)return A.createGain();p.pan.value=Math.max(-1,Math.min(1,v));return p};
export function start(){if(!A)try{A=new(window.AudioContext||window.webkitAudioContext)();m=A.createGain();m.gain.value=on?.7:0;const c=A.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=6;m.connect(c).connect(A.destination);N.out=c;E.open(A,m,hit);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){song?.pause();A.suspend()}else if(on){A.resume();if(playing&&music)song.play().catch(()=>{})}});radio()}catch{A=null;return}
  if(on&&!document.hidden)A.resume()?.catch?.(()=>{})}
// Safari and phones put the sound to sleep after a call or another app: the next tap wakes it
export const wake=()=>{if(A&&on&&A.state!='running'&&!document.hidden)start()};
export function mute(v){on=!v;keep();if(m)m.gain.setTargetAtTime(v?0:.7,A.currentTime,.03);if(v)song?.pause();else{start();if(playing&&music)song?.play().catch(()=>{})}}
// one sound out of the big file; p = left to right, d = metres away
const max0=v=>v>0?v:0;export function hit(g,v=.3,p=0,d=2){if(!A||!on||A.state!='running')return;if(g=='bike')g='bike_by';if(!E.has(g))return;return/^(cup|spoon|plate|stool|wok|pour|coin|till|talk|call|gecko|bike_by)$/.test(g)?E.fx(g,{v:v/.27/(1+d*.22),pan:p}):E.fx(g,{v:v/.3/(1+max0(d-2)*.22),pan:p})}
// what the rest of the game calls (names: S/r4/sounds.md). Silent and harmless while the sound is off
const live=()=>A&&on&&A.state=='running';
export const fx=(n,o)=>live()?E.fx(n,o):null,amb=(n,o)=>E.amb(n,o),walk=o=>{if(live())E.walk(o)},crowd=yes=>{if(live()){E.fx(yes?'cheer':'laugh',{v:.8});if(yes)E.fx('clap',{v:.7,wait:.2})}},graph=()=>({A,m,out:N.out}),state=()=>({on,music,playing,...E.state()});
// ---------- the radio: one streamed player; in a food shop it is the small speaker over the counter ----------
let song,playing='',last='',nextT=0;
let tuned=true;export const noRadio=()=>{tuned=false}; // js/parade.js: an empty building has no songs
function radio(){song=new Audio();song.preload='none';const s=A.createMediaElementSource(song),d=N.dry=A.createGain(),r=N.wet=A.createGain(),h=A.createBiquadFilter(),l=A.createBiquadFilter(),p=N.rp=pan(0);d.gain.value=r.gain.value=0;h.type='highpass';h.frequency.value=380;l.frequency.value=3400;s.connect(d).connect(m);s.connect(h).connect(l).connect(r).connect(p).connect(m);song.onended=()=>{playing='';nextT=performance.now()+rnd(180,420)*1e3};song.onerror=()=>{playing='';nextT=performance.now()+3e5};if(on&&music&&tuned)play('title')}
function play(k){playing=last=k;song.src=`snd/${k}.m4a`;song.play().catch(()=>{playing='';nextT=performance.now()+4e3})}
export function setMusic(v){music=v;keep();if(!A)return start();if(!v)song.pause();else if(on){if(playing)song.play().catch(()=>{});else play(last=='title'?'morning':'title')}}
export function tone(f,d=.5,v=.1,ty='triangle',at=0){if(!A||!on)return;if(ty=='square'&&f<80)return void E.fx('crash',{v:f<60?1:.55});const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+at;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(m);o.start(t);o.stop(t+d+.05)}
export const ui=()=>fx('tick',{v:.8,out:false}),good=()=>fx('mallet_g',{v:.8,out:false}),bad=()=>fx('mallet_b',{v:.8,out:false}),step=r=>{if(live())E.step(r)};
// sounds of a side story by their name in js/content.js; they come from somewhere around the player, not from the middle of the head
const SP={koel:0,cups:0,order_call:0,chopper:()=>[0,.17,.35,.6].forEach(w=>far('chop',5,{wait:w})),school_bell:0,icecream:()=>far('bell_bike',18,{v:.7}),bread_horn:()=>far('horn_bike',26,{v:.6}),honks:()=>far('horn',34,{v:.4}),train_horn:0,mynas:()=>far('mynah',9),fan:0,temple_bell:0,mamak:()=>{hit('spoon',.2,rnd(-.6,.6),4);hit('pour',.12,rnd(-.6,.6),5)}};
let me={x:0,z:0};const far=(n,d,o)=>{const a=Math.random()*6.3;return fx(n,{at:[me.x+Math.cos(a)*d,me.z+Math.sin(a)*d],own:1,...o})};
// main.js asks every few seconds. The same sound comes again after minutes, not after seconds; 0: js/more/sounds.js and sounds_far.js play it at its own hour, or the kopitiam below does
const GAP={chopper:[35,90],icecream:[150,320],bread_horn:[150,320],honks:[25,70],mynas:[20,60],mamak:[30,80]},ready={};
export const spot=id=>{if(!(id in SP))return false;const t=performance.now()/1e3;if(SP[id]&&live()&&t>(ready[id]??0)){const[a,b]=GAP[id]||[60,150];ready[id]=t+rnd(a,b);SP[id]()}return true};
// the songs wait while the call to prayer is heard
let still=0;export const hush=v=>{still=v},still_=()=>!!still;
// ---------- what is done in a food shop: [about every n seconds, loudness, c at the counter / p at somebody's table, from hour, to hour]. No two shops alike: each does some of it more often, some of it seldom, and has its own voices ----------
const DO={cafe:{cup:[6,.9,'p'],spoon:[13,.8,'p'],stir:[7,1,'c'],saucer:[8,.9,'p'],plate:[11,.85,'p'],stool:[15,.75,'p'],pour:[13,.85,'c'],coin:[27,.9,'c'],till:[70,.8,'c'],call:[34,1.4,'c'],talk:[40,1.4,'p'],toast:[19,.9,'c',0,11.5],egg:[24,.9,'p',0,11],wok:[13,.65,'c',10.5,21],chop:[21,.5,'c',10.5,15],ice:[25,.7,'c',10.5,24],page:[38,.8,'p',0,12],broom:[30,.6,'p',16.3,24]},
  restaurant:{cup:[9,.8,'p'],spoon:[8,.9,'p'],bowl:[13,.8,'p'],plate:[8,.9,'p'],stool:[16,.75,'p'],wok:[8,.7,'c'],pot:[19,.6,'c'],pour:[24,.8,'c'],coin:[33,.8,'c'],till:[48,.9,'c'],call:[33,1.4,'c'],talk:[36,1.4,'p'],chopsticks:[15,.8,'p'],ice:[31,.6,'c']},
  coffee:{cup:[7,.8,'p'],spoon:[10,.8,'p'],saucer:[9,.9,'c'],plate:[21,.7,'p'],pour:[20,.8,'c'],card:[45,.6,'c'],page:[30,.6,'p'],stool:[25,.6,'p'],steam:[28,.35,'c']},bar:{bottle:[11,.8,'c'],ice:[14,.8,'c'],pour:[19,.7,'c'],stool:[25,.6,'p'],laugh:[45,.5,'p'],coin:[50,.7,'c']}};
// a room of kind cafe is a kopitiam, or a modern cafe when its room says coffee
const sort=R=>R.room=='coffee'?'coffee':R.kind;let due={},own={},shop=null;const word=s=>{let h=7;for(const c of String(s))h=h*31+c.charCodeAt(0)|0;return h>>>0},odd=(a,b)=>{const s=Math.sin(a%9973*12.9+b*78.2)*43758.5;return s-Math.floor(s)};let kopi=null,off=0;
// how often this shop does a thing: 0.5 to 2 times the usual pause. Its voices: a little higher or lower than next door
export const manner=(name,kind,D=DO[kind]||DO.cafe)=>{const w=word(name),o={};Object.keys(D).forEach((g,i)=>{o[g]=2**(2*odd(w,i)-1)});return{every:o,voice:.93+.14*odd(w,99)}};
// s: indoor, night, rain, car, v, calm, room (js/interior.js), o (player), yaw, hr, talk
export function update(t,s){if(!A||!on||A.state!='running')return;const k=A.currentTime,set=(n,v,c=.4)=>N[n]&&N[n].gain.setTargetAtTime(v,k,c);me=s.o||me;E.ears(me.x,me.z,s.yaw||0,s.indoor);E.duck(s.talk?.65:1);E.tick();const R=s.room,food=!!R&&/^(cafe|restaurant|coffee|bar)$/.test(R.kind),hush=s.talk?.85:1,h=s.hr??12;
  set('dry',!music||still?0:(s.calm&&!s.talk?.26:s.car&&!food?.12:0)*(s.talk?.45:1),.5);set('wet',music&&!still&&food?.14*(s.talk?.4:1):0,.5);
  // a song is only heard where a radio stands: the title, a car, the little speaker over the counter. Elsewhere the town is enough
  const air=food||s.car||s.calm;if(playing&&music&&song){if(!air){if((off+=1)==90)song.pause()}else{if(off>=90)song.play().catch(()=>{});off=0}}
  if(air&&music&&!playing&&performance.now()>nextT&&!document.hidden){const w=s.calm&&!s.talk?'title':h>=17.5||h<5?'market':h<12?'morning':pick(['morning','market','title']);play(w==last?pick(['title','morning','market'].filter(x=>x!=last)):w)}
  // the room: more people, more talk and more cups; late in the day it thins out
  const P=food?(R.people||[]).filter(p=>p.root?.visible!==false):[],n=P.length,late=h>20.5||h<6.3?.45:h>14.5&&h<17?.75:1,full=Math.min(1,.45+n*.08)*late;if(food&&!R.set?.snd?.amb){if(!kopi||kopi.dead)kopi=E.amb('kopi',{v:0,out:false});kopi.set(.85*full)}else if(kopi){kopi.end(1);kopi=null}
  const at=(x,z)=>{const dx=x-(s.o?.x||0),dz=z-(s.o?.z||0),d=Math.hypot(dx,dz)||1;return[(dx*Math.cos(s.yaw||0)-dz*Math.sin(s.yaw||0))/d*.85,d]};
  if(food){const c=at(0,-(R.D||8)/2+1);if(N.rp.pan)N.rp.pan.setTargetAtTime(c[0]*.7,k,.2);
    if(shop!==R){shop=R;due={};own=manner(R.name||R.b?.seed||R.W,sort(R))}const L=DO[sort(R)]||DO.cafe;
    for(const g in L){const[e,v,w,a=0,b=24]=L[g],pause=e*own.every[g];due[g]??=t+rnd(.1,1)*pause;if(t<due[g])continue;due[g]=t+rnd(.35,1.7)*pause/Math.max(.3,full);const say=g=='talk'||g=='call';if(h<a||h>=b||say&&(s.talk||n<2)||w=='p'&&!n)continue;const q=w=='p'?pick(P).root.position:{x:rnd(-1,1),z:-(R.D||8)/2+1};E.fx(g,{v:v*hush,at:[q.x,q.z],out:false,rate:say?own.voice:1,late:t>9?undefined:1})}}
  if(t>4)E.need('fx')}
window.__snd=()=>({A,N,m,song,playing,state:A?.state,E}); // for tests
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*7}const s=A.createBufferSource();s.buffer=b;s.loop=true;return s};
// voices of animals, made here: 'bark' 'meow' 'purr' (purr goes on until end()). v loudness, p left to right, d metres away
export function beast(n,v=1,p=0,d=2){if(!live())return null;if(n=='meow'){const r=E.fx('cat',{v:v*.8/(1+d*.13),pan:p,late:1});if(r)return r}const t=A.currentTime,g=A.createGain(),f=A.createBiquadFilter(),w=pan(p),o=A.createOscillator(),lp=A.createBiquadFilter(),far=1/(1+d*.13);lp.frequency.value=Math.max(500,7000-d*70);g.gain.value=0;g.connect(lp).connect(w).connect(m);
  if(n=='purr'){const s=noise(),am=A.createGain(),l=A.createOscillator(),lg=A.createGain(),br=A.createOscillator(),bg=A.createGain();f.type='bandpass';f.frequency.value=190;f.Q.value=.6;l.type='sawtooth';l.frequency.value=25;am.gain.value=.5;lg.gain.value=.5;l.connect(lg).connect(am.gain);br.frequency.value=.42;bg.gain.value=.05*v;br.connect(bg).connect(g.gain);s.connect(f).connect(am).connect(g);s.start();l.start();br.start();g.gain.setTargetAtTime(.16*v,t,.6);return{end(){const e=A.currentTime;bg.gain.setTargetAtTime(0,e,.2);g.gain.setTargetAtTime(0,e,.3);for(const q of[s,l,br])q.stop(e+2)}}}
  const cat=n=='meow',q=rnd(.9,1.12),L=cat?rnd(.42,.62):rnd(.13,.17),F=o.frequency;o.type='sawtooth';f.type='bandpass';f.Q.value=cat?2.6:1.1;
  if(cat){F.setValueAtTime(470*q,t);F.linearRampToValueAtTime(690*q,t+L*.35);F.linearRampToValueAtTime(430*q,t+L);f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1900,t+L*.4);f.frequency.linearRampToValueAtTime(950,t+L)}else{F.setValueAtTime(300*q,t);F.linearRampToValueAtTime(430*q,t+L*.25);F.exponentialRampToValueAtTime(170*q,t+L);f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1150,t+L*.3);f.frequency.linearRampToValueAtTime(520,t+L);const s=noise(),k=A.createGain();k.gain.value=.8;s.connect(k).connect(f);s.start(t);s.stop(t+L)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((cat?.13:.5)*v*far,t+(cat?.07:.012));g.gain.setTargetAtTime(0,t+L*(cat?.6:.4),L*.22);o.connect(f).connect(g);o.start(t);o.stop(t+L+.25);return{end(){g.gain.setTargetAtTime(0,A.currentTime,.05)}}}
