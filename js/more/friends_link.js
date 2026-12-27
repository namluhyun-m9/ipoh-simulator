// A real friend by a link. No server and no request: everything is in the part after '#', which a browser never sends anywhere.
// Whatever comes out of a link was written by a stranger. It is read as a flat list, every value is checked against the lists of this game, words are plain text with a limit.
import {FACE,TOP,mend} from '../wardrobe.js';import {CAST_LIST} from '../people.js';
export const LIM={code:1200,name:18,line:80,text:4000};
// what somebody did, as a number of this list: the words are ours, never theirs
export const DID=[['came','came back to Ipoh',()=>1],['walk','walked {n} km around Ipoh',s=>s.km|0],['cats','made friends with {n} cats',s=>s.cats|0],['help','helped {n} strangers, and told nobody',s=>s.help|0],['work','worked {n} shifts and still likes coffee',s=>s.work|0],['call','held a phone out in the rain, so that a cousin far away could hear it',s=>s.rain|0],['table','sat down to eat with friends {n} times',s=>s.meet|0],['dance','danced the cha-cha by the river with a 71-year-old man',s=>s.dance|0]];
export const did=(i,n)=>$r(DID[i][1],'replace','{n}',n);
const cut=(t,n)=>[...t].slice(0,n).join('');
// letters, marks, spaces and the signs that names have; never more than two marks on one letter
export const name=t=>typeof t=='string'?cut($r($r($r(cut(t,200),'replace',/[^\p{L}\p{M}'’. -]/gu,'').normalize('NFC'),'replace',/(\p{M}{2})\p{M}+/gu,'$1').replace(/\s+/g,' '),'replace',/^[\s\p{M}'’.-]+|\s+$/gu,''),LIM.name).trim():'';
export const line=t=>typeof t=='string'?cut($r($r(cut(t,600).normalize('NFC'),'replace',/\p{C}/gu,c=>c=='\u200d'?c:' '),'replace',/(\p{M}{2})\p{M}+/gu,'$1').replace(/\s+/g,' ').trim(),LIM.line).trim():'';
const num=(v,a,b,d)=>typeof v=='number'&&v>=a&&v<=b?v:d,col=(v,d=null)=>Number.isInteger(v)&&v>=0&&v<=0xffffff?v:d,bit=v=>v===1||v===true?1:0,of=(v,l,d)=>l.includes(v)?v:d;
const OUT=['tee','shirt','kurung','office','dress','jacket','stripe','polo','suit'],KIND=[9,4,1,2,0,3,5];
// the look as a list, in this order; everything not known falls back to something plain
export function pack(l){const f=l.fit;return[l.g=='f'?1:0,'cmi'.indexOf(l.e),l.a=='m'?1:0,Math.max(-1,CAST_LIST.findIndex(c=>c.id==l.id)),Math.max(0,OUT.indexOf(l.outfit)),l.variant|0,+(l.hue||0),l.cloth??-1,l.tud??-1,f?[f.head,f.style||'',f.sari?'saree':f.body,f.top,f.bot,f.dots,f.kind,+(f.scale||1.2).toFixed(2),f.shoe,+(f.tone||1).toFixed(2),f.hair??-1,f.tud,bit(f.jean),bit(f.glass),+(f.fat||0).toFixed(3),+(f.h||1).toFixed(3),bit(f.skirt)]:0]}
export function look(a){if(!Array.isArray(a))a=[];const g=a[0]===1?'f':'m',e='cmi'[num(a[1],0,2,0)|0],L=CAST_LIST.filter(c=>c.g==g&&c.a!='o'),c=Number.isInteger(a[3])&&L.includes(CAST_LIST[a[3]])?CAST_LIST[a[3]]:null,l={g,e,a:a[2]===1?'m':'y',outfit:OUT[num(a[4],0,OUT.length-1,0)|0],variant:num(a[5],0,40,1)|0,hue:num(a[6],0,1,0)};if(c)l.id=c.id;if(col(a[7])!=null)l.cloth=a[7];if(col(a[8])!=null)l.tud=a[8];
  const q=a[9];if(Array.isArray(q)){const h=FACE[g].find(f=>f[0]===q[0]&&(f[1]||'')===q[1])||FACE[g][0],b=TOP[g].find(t=>t[0]===q[2])||TOP[g][0];l.fit=mend({g,head:h[0],style:h[1]||'',body:b[0]=='saree'?'f_c5':b[0],sari:b[0]=='saree'?1:0,top:col(q[3],0x3f7a7c),bot:col(q[4],0x34506e),dots:col(q[5],0xf0e6d0),kind:of(q[6],KIND,9),scale:num(q[7],.3,4,1.2),shoe:col(q[8],0xf2ede2),tone:num(q[9],.6,1.25,1),hair:col(q[10]),tud:col(q[11],0xe6d6c4),jean:bit(q[12]),glass:bit(q[13]),fat:num(q[14],0,.035,0),h:num(q[15],.94,1.06,1),skirt:bit(q[16])});l.id=h[0];l.outfit=l.fit.body=='f_m1'?'kurung':'tee';if(l.fit.body=='f_m1')l.e='m'}
  if(!l.id)l.wear=1;return l}
export function encode({n,x,did:d,v,l,re}){const s=JSON.stringify([1,name(n),line(x),num(d,0,DID.length-1,0)|0,num(v,0,999,0)|0,pack(l),re?1:0]);let b='';for(const c of new TextEncoder().encode(s))b+=String.fromCharCode(c);return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
// a whole link, a pasted line, or only the code: {n,x,did,v,l,re} or null. Never throws
export function decode(t){try{if(typeof t!='string'||!t||t.length>LIM.text)return null;t=t.trim();const m=/(?:^|[#&?])ipoh=([A-Za-z0-9_-]+)(?=$|[&\s#])/.exec(t),c=m?m[1]:/^[A-Za-z0-9_-]+$/.test(t)?t:null;if(!c||c.length<24||c.length>LIM.code)return null;const b=atob(c.replace(/-/g,'+').replace(/_/g,'/')),u=Uint8Array.from(b,q=>q.charCodeAt(0)),a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(u));
  if(!Array.isArray(a)||a[0]!==1||a.length<6||a.length>12)return null;const n=name(a[1]);return{n:n||'A friend',x:line(a[2]),did:Number.isInteger(a[3])&&DID[a[3]]?a[3]:0,v:num(a[4],0,999,0)|0,l:look(a[5]),re:a[6]===1?1:0}}catch{return null}}
// the address of this page, or only the code when the page is shown inside another one and has no address of its own to give
export const base=()=>{try{return/^https?:$/.test(location.protocol)&&self.top===self?location.origin+location.pathname:''}catch{return''}};
export const linkOf=o=>$c([0,"#ipoh=",1],base(),encode(o));
