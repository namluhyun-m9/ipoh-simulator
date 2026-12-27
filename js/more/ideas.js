// The page behind the H key when nothing is planned: up to three places that are open now, near first, each with a button that shows the way. Only there, only when the player asks.
import {places} from './phone_apps.js';
let A=null,L=[];const FAR=d=>d>950?$c([0," km"],(d/1000).toFixed(1)):$c([0," m"],Math.max(10,Math.round(d/10)*10));
const open=(p,h)=>!p.hrs||(p.hrs[0]<p.hrs[1]?h>=p.hrs[0]&&h<p.hrs[1]:h>=p.hrs[0]||h<p.hrs[1]%24);
// one to eat, one to look at, one to do. seen(p): been there. Pure, so that it can be checked without a screen
export function three(P,h,seen=()=>0,hungry=0){const L=P.filter(p=>p.d>40&&p.id!='lostworld'&&open(p,h)),night=h>=19||h<6.5,out=[],put=(f,near)=>{const p=L.filter(q=>!out.includes(q)&&!out.some(o=>o.n==q.n)&&f(q)).sort((a,b)=>(near?0:(seen(a)?1:0)-(seen(b)?1:0))||a.d-b.d)[0];if(p)out.push(p)};
  put(p=>p.k=='eat'&&p.id!='gerbang'&&(p.hrs||!night),1);if(h>=18||h<1)put(p=>p.id=='gerbang');put(p=>p.k=='see'&&!/gerbang/i.test(p.n)&&(!night||p.d<1500));put(p=>p.k=='play'&&!/market/i.test(p.n));if(out.length<3)put(p=>p.k=='see'&&!/gerbang/i.test(p.n)||p.k=='play');
  return(hungry?out:out.sort((a,b)=>a.d-b.d)).slice(0,3)}
export default{name:'ideas',init(a){A=a},
 // html for js/main.js, whereAmI
 ideas(){if(!A||A.inside||A.ride||A.more.any('onduty'))return'';const s=A.S;try{L=three(places(),A.hr(),p=>s.been[Math.round(p.x/200)+','+Math.round(p.z/200)],s.need.hunger<50)}catch(e){console.warn('ideas',e);L=[]}
  return L.length? $t`<p>These are open now:</p><div class="opts food">${L.map((p,i)=> $t`<button data-idea="${i}"><span>${A.esc(p.n)}<small>${A.esc(p.s||(p.k=='eat'?'Something to eat.':''))}</small></span><em>${FAR(p.d)}</em></button>`).join('')}</div>`:''},
 ideasWire(){for(const b of document.querySelectorAll('[data-idea]'))b.onclick=()=>{const p=L[+b.dataset.idea];A.closePanel();A.S.follow=null;A.setWp(p.x,p.z,p.n);A.toast('Follow the gold line on the ground.')}}};
