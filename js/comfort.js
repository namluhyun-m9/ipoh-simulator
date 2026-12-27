// How the player likes the screen: letters, movement, strong plates for bright light, loudness. Kept on the device ('ipoh-look'), not in the save: it belongs to the eyes and the room, not to the life.
// Read before the first picture. `calm` is a live value: whoever imports it always reads what counts now. The page that changes it is js/settings.js, loaded when it is opened.
import {TOUCH,NATIVE,hands} from './lite.js';import {graph} from './audio.js';
const K='ipoh-look',ask=matchMedia('(prefers-reduced-motion:reduce)'),B=document.body.classList;
export const LOOK={text:0,calm:null,sun:false,vol:1};try{const s=JSON.parse(localStorage.getItem(K))||{};for(const k in LOOK)if(k in s)LOOK[k]=s[k]}catch{}
LOOK.text=[0,1,2].includes(LOOK.text)?LOOK.text:0;LOOK.vol=LOOK.vol>=0&&LOOK.vol<=1?LOOK.vol:1;
export let calm=false;
// the loudness of everything together, behind the last step of js/audio.js. Put in when it is first needed; at full loudness nothing is put in
let G=null;function loud(){const{A,out}=graph();if(!A||!out||!G&&LOOK.vol==1)return;if(!G){G=A.createGain();out.disconnect();out.connect(G).connect(A.destination)}G.gain.setTargetAtTime(LOOK.vol**1.6,A.currentTime,.04)}
export function look(o={}){Object.assign(LOOK,o);calm=LOOK.calm??ask.matches;B.toggle('still',calm);B.toggle('big1',LOOK.text==1);B.toggle('big2',LOOK.text==2);B.toggle('sun',LOOK.sun);loud();if(Object.keys(o).length)try{localStorage.setItem(K,JSON.stringify(LOOK))}catch{}}
look();ask.addEventListener?.('change',()=>look());for(const e of['pointerup','keyup'])addEventListener(e,()=>G||LOOK.vol==1||loud());
// ---------- a computer with a touch screen ----------
// The first finger on the glass brings the stick and the round buttons; the mouse or a key takes them away again. A phone or tablet stays as it is.
B.toggle('touch',TOUCH);let last=-1e9,far=0;const swap=v=>{if(v==TOUCH)return;hands(v);B.toggle('touch',v);dispatchEvent(new Event('hands'))};
if(!NATIVE){addEventListener('pointerdown',e=>{if(e.pointerType=='touch'){last=e.timeStamp;far=0;swap(true)}else if(e.pointerType=='mouse')swap(false)},true);
  addEventListener('pointerup',e=>{if(e.pointerType=='touch')last=e.timeStamp},true);
  addEventListener('keydown',e=>{if(TOUCH&&e.isTrusted&&/^(Key[A-Z]|Arrow|Space|Shift|Digit|Tab)/.test(e.code)&&!/INPUT|TEXTAREA/.test(e.target.tagName))swap(false)},true); // so does a real key
  addEventListener('pointermove',e=>{if(!TOUCH||e.pointerType!='mouse'||e.timeStamp-last<900)return;if((far+=Math.abs(e.movementX)+Math.abs(e.movementY))>60)swap(false)},{passive:true,capture:true})}
