// The life of the player's own pet from day to day: hunger, sand, walks, small illnesses, the vet, how it grows and what it learns about its person. Numbers and rules only,
// no pictures: _pets-check.mjs lives 92 days with it. The minute by minute is in js/petmind.js, the words in js/petwords.js, all that one sees in js/more/pet.js.
// Nothing here can kill, lose or hurt an animal: whoever forgets it finds a note from the neighbour, and an animal that is slower to come.
import {nature,pron,female,strongest,WORD,hash as H} from './petmind.js';
const {max,min,round,floor,abs,random}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v));
export const isCat=o=>o.kind=='cat';
// fields that an older save does not have
export function ready(o,day){o.c??={};o.said??={};o.knows??={};o.sand??=0;o.wet??=0;o.coat??=0;o.kid??=o.from=='shop'||o.young?1:0;o.walk??=day;o.mem??={};
  // a pet from before this list: it does not learn its own name again after two months
  if(o.v!=2){o.v=2;const d=day-o.day,b=o.mem.bond||0;if(d>14&&b>.5)for(const k of['first','name','hour'])o.knows[k]=day;if(o.kid&&!o.young&&d<GROWN)o.big=1}return o}
// ---------- it grows: eight to ten weeks old when it comes from the shop, five to six months at the end. Rows: weeks, kilos (our guess for a house cat and a village dog, between breed tables)
const GROWN=38,KG={cat:[[8,.8],[12,1.3],[16,1.9],[20,2.5],[24,3],[52,3.9]],dog:[[8,2.8],[12,5],[16,7.2],[20,9.2],[24,11],[52,15]]};
const row=(L,x)=>{for(let i=1;i<L.length;i++)if(x<=L[i][0]||i==L.length-1){const[a,u]=L[i-1],[b,v]=L[i];return u+(v-u)*cl((x-a)/(b-a))}};
export function body(o,day){const a=max(0,day-o.day),kid=o.kid&&!o.big;const kg=kid?row(KG[o.kind],9+a/7):o.kind=='cat'?3.4+1.1*H(o.seed,3):(12+5*H(o.seed,3))*(o.size||1);
  return a<GROWN&&kid?{young:1,size:1+.36*a/GROWN,kg}:{young:0,size:kid?.76+.2*cl((a-GROWN)/54):o.size||1,kg}}
// ---------- hours that pass. d minutes. The bowl holds up to two meals
export function hours(o,d){const n=nature(o.seed);o.food=max(0,o.food-d*.052);o.water=max(0,o.water-d*.045);o.love=max(0,o.love-d*(.014+.004*n.friendly));while(o.food<45&&o.bowl>0){o.bowl--;o.food=min(100,o.food+50)}
  o.wet=max(0,o.wet-d/90);if(isCat(o))o.sand=min(100,o.sand+d*.024);return o.food<30&&d>200} // true: it was hungry for a while // a tray: two days until it is asked for
// ---------- what it thinks of you grows slowly: so much a day, however often you stroke it. v 0..1, gives how much counted
export function warm(o,v,day){const n=nature(o.seed),lim=.026*(1+.22*n.friendly);if(o.kd!=day){o.kd=day;o.kn=0}const g=min(v,max(0,lim-o.kn));o.kn+=g;o.mem.bond=cl((o.mem.bond??.35)+g*(1-(o.mem.bond??.35)));return g}
const cold=(o,v)=>{const b=o.mem.bond??.35;o.best=max(o.best||0,b);o.mem.bond=min(b,max(.12,o.best*.45,b-v*(.4+b)))}; // it never forgets you altogether
export const count=(o,k)=>o.c[k]=(o.c[k]||0)+1;
// ---------- the night: gives {note} from next door when it was forgotten, {mess} for a dog that did not get out, {ill}, {grown}
export function night(o,day,rnd=random){const R={},cat=isCat(o),n=nature(o.seed),was=body(o,day-1).young;
  if(o.food<=8||o.water<=4){o.food=65;o.water=80;o.love=max(8,o.love-14);cold(o,.045);o.sad=day;o.fed_by=(o.fed_by||0)+1;if(o.fed_by<4||day-(o.noted||0)>9){R.note=1;o.noted=day}} // after some times she simply has the key and does itelse warm(o,.008,day);
  if(!cat&&day-o.walk>=2){o.sand=min(100,o.sand+45);if(o.sand>=45)R.mess=1}
  if(cat&&o.sand>=100)cold(o,.01);
  // small things a vet in Ipoh sees every week; at least twelve days between two, never in the first nine
  if(o.ill){if(day-o.ill.day>=5||o.ill.k=='tummy'&&day-o.ill.day>=2){if(o.ill.k!='tummy'){R.helped=o.ill.k;o.love=max(8,o.love-4)}o.well=day;o.ill=null}}
  else if(day-o.day>8&&day-(o.well??o.day)>12&&rnd()<1/11){const k=cat?['ears','tummy','paw','ears']:['ears','ticks','tummy','paw'];o.ill={k:k[floor(rnd()*k.length)],day};R.ill=o.ill.k}
  if(o.gift&&day-o.gift.day>3)o.gift=null;if(o.knows.gift&&!o.gift&&rnd()<.13)o.gift={i:floor(rnd()*8),day};
  if(o.love<14&&day-o.day>5)cold(o,.012);
  R.grown=was&&!body(o,day).young;return R}
export const hungry=(o,day)=>{if(o.hd!=day){o.hd=day;cold(o,.012)}};
export const heal=(o,day)=>{o.ill=null;o.well=day};
// ---------- the vet: what is due today. rm: prices of private clinics in Perak 2025/26, rounded
const what=(o,day)=>{const a=day-o.day,L=[];if(o.ill)L.push({id:'ill',rm:{ears:38,ticks:45,tummy:35,paw:30}[o.ill.k],min:25});if(!o.jab&&a>=14)L.push({id:'jab',rm:45,min:20});else if(o.kid&&o.jab&&!o.jab2&&day-o.jab>=21)L.push({id:'jab2',rm:45,min:20});
  if(!o.fix&&(o.kid?a>=75:a>=20))L.push({id:'fix',rm:o.kind=='cat'?female(o.seed)?180:120:female(o.seed)?300:220,min:240});if(day-(o.look_??-99)>=21)L.push({id:'look',rm:20,min:15});return L};
export {what as due};
export function vet(o,id,day){if(id=='ill')heal(o,day);else if(id=='look')o.look_=day;else o[id]=day;if(id!='look')o.look_=day}
// ---------- what it has learned about you. Each needs its own time together AND something you did. Gives the next one that is ripe, one a day at most
export const STEPS=[['first',1,0,()=>1],['name',5,0,o=>(o.c.fed||0)>=4],['hour',9,.42,o=>(o.mem.sure||0)>=.45],['bed',14,.52,o=>1],['gift',20,.58,o=>(o.c.play||0)+(o.c.stroke||0)>=8],['way',27,.62,o=>(o.c.walk||0)>=(isCat(o)?3:8)],['key',36,.66,o=>(o.mem.sure||0)>=.6],['storm',44,.70,o=>1],['low',55,.75,o=>(o.c.stroke||0)>=20],['us',72,.80,()=>1]];
export function learn(o,day,can=()=>1){if(o.ln==day)return'';const a=day-o.day,b=o.mem.bond??.35;for(const[k,d,m,f]of STEPS)if(!o.knows[k]&&a>=d&&b>=m&&f(o)&&can(k)){o.knows[k]=day;o.ln=day;return k}return''}
export const clock=h=>{const q=round(((h%24)+24)%24*4)/4%24,H_=floor(q),m=round((q-H_)*60);return(H_%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(H_<12?' in the morning':H_<17?' in the afternoon':H_<21?' in the evening':' at night')};
export const fill=(t,o)=>$r(t,'replace',/\{(\w+)\}/g,(m,w)=>w=='N'?o.name:w=='ret'?clock(o.mem.ret??18):w=='himself'?female(o.seed)?'herself':'himself':/^(he|him|his|He|His|Him)$/.test(w)?(p=>w[0]=='H'?p[0].toUpperCase()+p.slice(1):p)(pron(o.seed,w.toLowerCase())):m);
// ---------- one line of a pool that it has not said for as long as the pool allows. Lines that fit this very moment go first, three times out of four
export function say(P,o,pool,c={},rnd=random){const L=P?.[o.kind]?.[pool]||P?.both?.[pool];if(!L)return'';const S=o.said[pool]??=[],fit=L.map((l,i)=>Array.isArray(l)?l[1](c)?[i,1]:null:[i,0]).filter(Boolean);if(!fit.length)return'';
  // S: what was said, the latest last. New ones first, then the ones said longest ago
  let F=fit.filter(f=>!S.includes(f[0]));if(!F.length){const at=f=>S.indexOf(f[0]);F=[...fit].sort((a,b)=>at(a)-at(b)).slice(0,max(1,fit.length>>2))}
  const own=F.filter(f=>f[1]),G=own.length&&rnd()<.75?own:F,[i]=G[floor(rnd()*G.length)],k=S.indexOf(i);if(k>=0)S.splice(k,1);S.push(i);const l=L[i];return fill(Array.isArray(l)?l[0]:l,o)}
export const ctx=(o,day,x)=>({b:o.mem.bond??.35,d:day-o.day,n:nature(o.seed),young:body(o,day).young,love:o.love,...x});
// how it is, in words: for the phone
export function feels(o,day){const b=o.mem.bond??.35;return o.ill?'Not quite well today.':o.sad&&day-o.sad<2?'A little offended, and right.':o.food<30?'Thinks about the bowl.':o.love<30?'Has been alone a lot.':isCat(o)&&o.sand>70||!isCat(o)&&day-o.walk>=2?isCat(o)?'Would like clean sand.':'Would like to go out.':o.love>70&&b>.7?'Happy. It’s the quiet kind.':o.love>55?'Content.':'Fine. Some company would be nice.'}
export {strongest,WORD};
