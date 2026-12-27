// A little stamp book in the phone: 24 places of Ipoh and 24 things to eat. It fills by itself: walk past a place and look at it for two seconds, or finish the plate. Nothing is counted down, nothing is asked for,
// and all one ever sees of it is one small line. The drawings and the pages are in stamps_book.js, which is fetched when the book is opened. S.more.stamps = {g:{id:[day, minute, where, times]}, new:{id:1}}
import {LANDMARKS} from '../landmarks.js';import {SIGHTS} from '../content.js';
// id: how near it counts, in metres from the middle of the place or from one of the points; free: standing there is enough, one need not look at it; h: only at these hours
export const PLACES={station:{n:'Railway station',r:65},townhall:{n:'Town Hall',r:62},court:{n:'High Court',r:45},clock:{n:'Clock tower',r:36},mosque:{n:'State mosque',r:75},hsbc:{n:'Bank of 1931',r:36},concubine:{n:'Concubine Lane',r:24,free:1,at:[[576,122],[540,110]]},hanchin:{n:'Han Chin Pet Soo',r:28},
 smi:{n:'St Michael’s',r:90},stjohn:{n:'St John’s',r:33},panglima:{n:'Panglima Kinta Mosque',r:36},littleindia:{n:'Little India',r:28,free:1,at:[[160,563],[245,506],[272,443]]},riverwalk:{n:'Riverwalk',r:75,free:1},pasarbesar:{n:'Pasar Besar',r:42,free:1},
 gerbang:{n:'Gerbang Malam',r:26,free:1,h:[18,1.3],at:[[1243,237],[1202,231],[1215,334],[1261,177]]},drpark:{n:'D.R. Park',r:85,free:1,at:[[1022,-580],[1290,-690],[1100,-650]]},parade:{n:'Ipoh Parade',r:122},kallumalai:{n:'Gunung Cheroh',r:46},stadium:{n:'Stadium',r:125},
 pomelorow:{n:'Pomelo row',r:62,free:1},lang:{n:'Gunung Lang',r:130,free:1},peraktong:{n:'Perak Tong',r:80},sampohtong:{n:'Sam Poh Tong',r:62},keklok:{n:'Kek Lok Tong',r:72}};
export const DISHES={white_coffee:['White coffee',/white coffee|kopi putih/i],kaya_toast:['Kaya toast',/kaya.*toast|toast.*kaya/i],dim_sum:['Dim sum',/dim ?sum|siew mai|har gow/i],hor_fun:['Hor fun',/hor ?fun/i],tauge_ayam:['Bean sprout chicken',/sprout chicken|tauge ayam/i],curry_mee:['Curry mee',/curry mee/i],
 chee_cheong_fun:['Chee cheong fun',/chee cheong/i],yong_tau_fu:['Yong tau fu',/yong tau/i],fried_kt:['Char kuey teow',/kuey teow/i],nasi_lemak:['Nasi lemak',/nasi lemak/i],nasi_kandar:['Nasi kandar',/nasi kandar/i],banana_leaf:['Banana leaf rice',/banana leaf/i],roti_canai:['Roti canai',/roti canai/i],
 teh_tarik:['Teh tarik',/teh tarik/i],laksa:['Laksa',/laksa/i],satay:['Satay',/satay/i],caramel_custard:['Caramel custard',/custard/i],tau_fu_fah:['Tau fu fah',/tau ?fu ?fah/i],goreng_pisang:['Goreng pisang',/goreng pisang/i],kuih:['Kuih',/kuih/i],kacang_putih:['Kacang putih',/kacang putih/i],
 heong_peng:['Heong peng',/heong peng/i],groundnuts:['Menglembu groundnuts',/groundnut/i],pomelo:['Tambun pomelo',/^(tambun )?pomelo/i]};
export const nameOf=id=>PLACES[id]?.n||DISHES[id]?.[0]||id,dish=n=>{for(const k in DISHES)if(DISHES[k][1].test(n||''))return k;return null};
const {hypot,sin,cos,min}=Math,LM={};for(const l of LANDMARKS)LM[l.id]=l;LM.lang=(s=>s&&{x:s.at[0],z:s.at[1]})(SIGHTS.find(s=>s.id=='lang'));
export const points=id=>{const p=PLACES[id],l=LM[id];return p?.at||(l?[[l.x,l.z]]:[])};
const INSIDE={cave_perak:'peraktong',cave_samp:'sampohtong',cave_kek:'keklok',gerbang:'gerbang'},OLD={lane:'concubine',clock:'clock',mosque:'mosque',hall:'townhall',station:'station',gerbang:'gerbang',lang:'lang'};
let A=null,t=0,since=99,B=null,loading=null;const look={},say=[],wait=[],hand=new Map(),mem=()=>{const m=A.S.more.stamps??={};m.g??={};m.new??={};return m};
const where=()=>{const b=A.inside?.b;return b?String(b.fam?'at somebody’s home':b.n||'').slice(0,40):''};
export function stamp(id,at=where()){const m=mem(),o=m.g[id];if(o){if(DISHES[id]){o[3]=(o[3]||1)+1}return false}m.g[id]=[A.S.day,A.S.min|0,at,1];m.new[id]=1;say.push(id);since=0;return true}
// is one of its points near, and does the player look that way
const sees=(p,id,o,yaw)=>{for(const[x,z]of points(id)){const dx=x-o.x,dz=z-o.z,d=hypot(dx,dz);if(d>p.r)continue;if(p.free||d<6)return true;if((dx*yaw[0]+dz*yaw[1])/d>.72)return true}return false};
const eaten=(n,at)=>{const id=dish(n);if(id)stamp(id,at)};
function food(){
  // sold and eaten in one go: counted at once; a box, a bag of nuts, a pomelo to carry home: the stamp comes with it; everything else when it is finished
  for(const it of wait.splice(0))if(!it.later&&!it.stolen)eaten(it.n);
  const h=A.more.hands?.me?.();if(!h)return;for(const c of[h.R,h.L])if(c?.it?.n&&!hand.has(c.it)&&(c.it.left??1)>.02&&dish(c.it.n))hand.set(c.it,1);
  for(const it of hand.keys()){if((it.left??1)<=.02){hand.delete(it);eaten(it.n)}else if(hand.size>6)hand.delete(it)}}
function line(){if(!say.length||since<5||A.busy||A.car||A.ride)return;const m=mem(),ph=A.more.MORE.phone,L=say.splice(0);if(ph?.quiet?.()||ph?.box)return;const w=L.slice(0,2).map(nameOf).join(L.length>2?', ':' and ')+(L.length>2? $t` and ${L.length-2} more`:'');A.toast(m.told? $t`Stamp: ${w}.`: $t`A stamp for your book: ${w}. The book is in your phone.`);m.told=1}
const me={name:'stamps',
  init(a){A=a;const m=mem(),s=A.S.seen||{};/* a life from before the book: what was seen then is in it, without a date */if(!m.v){m.v=1;for(const k in OLD)if(s['s_'+k])m.g[OLD[k]]??=[0,0,'',1]}},
  tick(dt){if(!A||A.mode!='play'||(since+=dt,(t+=dt)<.5))return;t=0;food();line();if(A.inside){if(A.inside.kind=='mall')stamp('parade','');return}
    const o=A.car||A.P.o,q=A.cam?.matrixWorld?.elements;if(!o||!q)return;const l=hypot(q[8],q[10])||1,y=[-q[8]/l,-q[10]/l],g=mem().g,h=A.hr();
    for(const id in PLACES){if(g[id])continue;const p=PLACES[id];if(p.h&&!(h>=p.h[0]||h<p.h[1])){look[id]=0;continue}look[id]=sees(p,id,o,y)?(look[id]||0)+1:0;if(look[id]>=4)stamp(id,'')}},
  entered(r){const id=INSIDE[r?.b?.place];if(id)stamp(id,'')},
  bought(it){if(it?.n&&!it.stolen&&dish(it.n)&&(it.fx?.hunger||it.x?.[2]||!it.later)&&wait.length<12)wait.push(it)},
  ate(){for(const f of A.more.MORE.eat?.list?.()||[])if(f.own&&f.eaten&&!f.stamped){f.stamped=1;eaten(f.n)}},
  has:id=>mem().g[id]||null,stamp,get book(){return B},need:()=>loading??=import('./stamps_book.js').then(async b=>{b.init(A,mem,me);await b.ready;B=b}).catch(e=>{loading=null;console.warn('stamps',e.message)}),
  app:{n:'Stamps',icon:'<path d="M5 4h14v16H5zM9 4v16"/><path d="M12 9h4v5h-4z"/>',html:id=>B?B.page(id):'<p class="mut">One moment.</p>',wire:r=>B?B.wire(r):me.need().then(()=>A.more.MORE.phone.refresh('stamps')),badge:()=>Object.keys(mem().new).length}};
export default me;
