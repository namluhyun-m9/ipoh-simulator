// All sound is synthesised: traffic hum, birds, crickets, rain, engine and steps. No music.
let A,m,N={};export let on=true;
const noise=()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*7}const s=A.createBufferSource();s.buffer=b;s.loop=true;return s};
const lay=(k,f,q,t='lowpass')=>{const s=noise(),g=A.createGain(),b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(m);s.start();N[k]=g};
export function start(){if(A)return A.resume();try{A=new(window.AudioContext||window.webkitAudioContext)();m=A.createGain();m.gain.value=.7;m.connect(A.destination);lay('city',240,.4);lay('rain',3800,.3,'bandpass');const o=A.createOscillator(),g=A.createGain(),f=A.createBiquadFilter();o.type='sawtooth';f.frequency.value=320;g.gain.value=0;o.connect(f).connect(g).connect(m);o.start();N.eng=g;N.eo=o}catch{A=null}}
export function mute(v){on=!v;if(m)m.gain.value=v?0:.7}
export function tone(f,d=.5,v=.1,ty='triangle',at=0){if(!A||!on)return;const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+at;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(m);o.start(t);o.stop(t+d+.05)}
export const ui=()=>tone(660,.12,.05),good=()=>[523,659,784].forEach((f,i)=>tone(f,.5,.08,'triangle',i*.09)),bad=()=>[294,233].forEach((f,i)=>tone(f,.4,.08,'triangle',i*.12)),step=r=>tone(70+Math.random()*30,.07,r?.09:.05,'sine');
let nb=0;
export function update(t,s){if(!A)return;const k=A.currentTime,set=(n,v)=>N[n]&&N[n].gain.setTargetAtTime(v,k,.4);set('city',s.indoor?.03:.10*(1-s.night*.55));set('rain',s.rain*(s.indoor?.05:.22));N.eng.gain.setTargetAtTime(s.car?.035+Math.abs(s.v)*.0015:0,k,.08);N.eo.frequency.setTargetAtTime(38+Math.abs(s.v||0)*(5.2-Math.min(3,Math.floor(Math.abs(s.v||0)/9))*1.1),k,.06);
  if(t>nb){nb=t+(s.night>.5?4:7)+Math.random()*9;if(!s.indoor&&s.rain<.2)s.night>.5?[0,.07,.14].forEach(a=>tone(4300,.05,.005,'sine',a)):[0,.12,.2].forEach(a=>tone(2300+Math.random()*1400,.09,.006,'sine',a))}
}
