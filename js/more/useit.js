// Whatever you buy has a use. One table: words of the name -> what one does with it. The bag shows the word, G (the hand button) does it.
// The movements, models and small physics are in useit_do.js and are fetched at the first use.
// For others: api.more.useWord(it) the word or null, api.more.useIt(it) does it, api.more.useKind(name).
import * as T from 'three';import {thing,learn,make} from './things.js';import {GOODS} from './shop_list.js';
let A=null,DO=null;
const N=(...w)=>new RegExp('(^|\\W)('+w.join('|')+')(\\W|$)','i');
// goods of the malls that had no look of their own in the hand
learn([/^potato chips$/i,'packet',{c:0xe0a030,t:'IPOH',w:.17,h:.23,d:.06},'food','under',6],[/^(wash and dry|wash, dry|wash and fold|dry-clean|photocopies)/i,0],// work that somebody does for you: no thing
 [/toy car$/i,'car',{},'gift','flat'],[/row of paperbacks/i,'book',{n:3},'thing','arm'],[/\bnovel$/i,'book',{},'thing','flat'],[/body lotion/i,'bottle',{solid:1,c:0xf0dcc8,t:'SABUN',s:.8,cap:0xb5623a},'thing'],
 [/thermos/i,'bottle',{solid:1,c:0x3a6a7a,t:'IPOH',s:1.1,cap:0xc4c8ca},'thing','cup'],[/glass jar|^jar$/i,'jar',{},'thing','under'],[/tin of biscuits/i,'tin',{r:.085,h:.09,c:0x2f6b58,k:'g',t:'BISKUT'},'stock','under',8],[/\bwatch$/i,'watch',{on:'wrist'},'wear','flat'],
 [/earbuds/i,'box',{b:[.055,.03,.05],c:0xf2f0ea,t:''},'thing','flat'],[/charger in a box/i,'box',{b:[.09,.12,.05],c:0xf2f0ea,t:'IPOH'},'thing','under'],[/laptop|keyboard/i,'box',{b:[.31,.018,.21],c:0x9aa0a4,t:''},'thing','arm'],[/\btablet$/i,'box',{b:[.17,.009,.24],c:0x24262b,t:''},'thing','arm'],
 [/camera$/i,'box',{b:[.12,.075,.06],c:0x24262b,t:''},'thing','flat'],[/\blens$/i,'tin',{r:.034,h:.085,c:0x24262b,k:'g'},'thing','under'],[/hairdryer/i,'box',{b:[.2,.22,.09],c:0xd98a9a,t:'IPOH'},'thing','under'],[/string of beads/i,'watch',{band:1,c:0xc4305a,on:'wrist'},'wear','flat'],
 [/hammer$/i,'packet',{c:0xb5623a,t:'IPOH',w:.12,h:.28,d:.04},'thing','flat'],[/roll of tape/i,'tin',{r:.05,h:.045,c:0xb0b4b6},'thing','under'],[/set of spanners/i,'packet',{c:0x3a5f7a,t:'IPOH',w:.16,h:.2,d:.03},'thing'],[/toolbox/i,'box',{b:[.36,.18,.18],c:0xc4302a,t:'',str:0x24262b},'thing','hang'],
 [/^\w+ (leather shoes)$/i,'shoes',{},'wear','fing'],[/^\w+ (shirt|folded top|dress)$/i,'cloth',{},'wear','under'],[/purse$/i,'sling',{on:'side'},'wear','hang'],[/\bcap$/i,'packet',{t:'IPOH',w:.16,h:.1,d:.06},'thing','under'],[/scarf$/i,'cloth',{c:0xb9506a,dots:0xf2dcc0},'thing','under'],
 [/gym bag/i,'gym',{on:'side'},'wear','hang'],[/earphones/i,'phones',{on:'neck'},'wear','fing']);

// ---------- the table: [name, kind, options]. The first row that fits counts ----------
// at home: at t shelf and table, f floor, w wall, r rug; x what one sees there; can what it does there
const H=(x,at='t',can)=>({x,at,can});
export const TABLE=[
 [/notebook|exercise book/i,'write'],[/\bpens\b/i,'write',{pen:1}],[/postcard/i,'post'],[/newspaper|map of|dictionary|novel|stories|\bbooks?\b|photographs|paperback/i,'read'],
 [/mosquito racket/i,'zap'],[/mosquito spray/i,'spray'],[/racket grip/i,'grip'],[/badminton|\bracket$/i,'rally'],[/shuttlecock/i,'rally',{sh:1}],[/(foot|futsal |rubber )ball|\bball$/i,'kick'],
 [/car freshener|wiper blades|tin of wax|sun shade for|yellow cloth/i,'car',{max:8}],[/wet tissues/i,'wipe'],[/small torch/i,'home',H('For the next power cut. It lives by the door now.','t','light')],[/bag of ice/i,'home',H('It cracks and sings. Cold drinks for an hour.','f')],[/cardboard box/i,'home',H('For moving one day. Or for a cat, sooner.','f')],
 [/lens cloth/i,'clean'],[/contact lenses/i,'dab',{at:'eyes',max:30,line:'Blink, blink. The hills have edges again.'}],[/camera$/i,'photo'],[/\blens$/i,'far'],
 [/perfume|attar/i,'dab',{at:'neck',mist:1,max:60,smell:1}],[/lipstick/i,'dab',{at:'lips',max:50,line:'A small line, and a bigger smile.'}],[/nail polish|^polish|\bpolish$/i,'dab',{at:'nails',max:12,line:'Now do not touch anything for five minutes.'}],
 [/shampoo/i,'wash',{max:20}],[/face cream|rice powder|sheet mask/i,'dab',{at:'face',max:30,line:'Cool on the cheeks. Good.'}],[/sunscreen/i,'dab',{at:'face',max:30,sun:1,line:'The sun may come now.'}],[/hand cream|lotion|aloe gel/i,'dab',{at:'hands',max:30,line:'Soft hands. They smell clean.'}],
 [/medicated oil|green oil|joint rub|knee rub|muscle patches/i,'dab',{at:'sore',max:25,med:1,line:'Warm first, then nothing hurts for a while.'}],[/vitamin|paracetamol|headache|lozenge/i,'pill',{max:20}],[/rehydration/i,'pill',{max:3,mix:1}],[/plaster/i,'dab',{at:'finger',max:10,med:1,line:'One plaster. Already better.'}],
 [/herbs/i,'brew',{max:3}],[/small bottles/i,'fill'],
 [/teddy|tapir|plush/i,'hug'],[/toy car|metal car/i,'roll',{v:3.2}],[/robot/i,'roll',{v:.55,step:1}],[/toy mouse/i,'roll',{v:2.2,cat:1}],[/marbles/i,'play',{m:'marbles'}],[/seremban/i,'toss'],[/wau|kite/i,'fly'],[/congkak/i,'play',{m:'congkak'}],[/playing cards|board game/i,'play',{m:'cards'}],[/jigsaw/i,'play',{m:'jigsaw',parts:5}],[/bricks/i,'play',{m:'bricks'}],[/mystery box/i,'open'],
 [/headphone|earphone|earbuds/i,'listen'],[/speaker$|^little speaker|speaker for/i,'music'],[/umbrella/i,'umbrella'],[/hiking pole/i,'stick'],[/exercise mat/i,'mat'],[/sports towel/i,'wipe'],[/water bottle|thermos/i,'sip'],[/a small pot, tasted/i,'brew',{max:12}],
 [/sachets|tea, 100|tea bundle|chrysanthemum flowers for tea|pu.er/i,'brew',{max:12}],[/bird seed/i,'birds',{max:12}],[/cat food|dog food|purrak/i,'pour',{max:10}],
 [/rose$|bouquet|garland|sunflower|chrysanthemums|^red rose/i,'smell',H('Still fresh. The room smells of it.')],
 [/power bank/i,'charge'],[/charg(er|ing)/i,'charge',{home:1}],[/phone case|clear phone case/i,'case'],[/phone stand/i,'home',H('Now both hands are free when Grandma calls.')],[/sim with|prepaid sim/i,'sim'],[/^phone$|\w+ phone$|second-hand phone/i,'game'],[/laptop|tablet$/i,'game',{big:1}],[/keyboard|\bmouse$/i,'home',H('Ready for a long evening of letters.')],
 [/soft insoles|new laces/i,'shoes'],[/ticket|voucher/i,'send'],[/passport photos/i,'keep'],[/hairdryer/i,'dry'],
 [/thread, needles/i,'sew'],[/metre|sari\b|sampin|shirt cloth/i,'cloth'],[/sale basket/i,'open'],
 [/hammer|drill|spanner|screwdriver|toolbox/i,'fix',{tool:1}],[/kilo of nails|tap washer|bulb|roll of tape|^tape|hooks|drain spring|paint|batter|folding ladder|extension|sockets/i,'fix',{max:4}],
 [/glass bowl with|goldfish/i,'home',H('Round and round. He seems to know the way.')],[/iron$/i,'home',H('Hot, heavy, honest. Your collar thanks you.')],[/blender/i,'home',H('Sambal in eleven seconds.')],[/lamp/i,'home',H('Warm light.','t','light')],[/table fan/i,'home',H('It turns its head like an aunty.','t','fan')],
 [/kettle/i,'home',H('Four minutes, then it clicks.')],[/rice cooker/i,'home',H('One light for cooking, one for waiting.')],[/bowls/i,'home',H('One is for you. The others wait for guests.')],[/^a mug|\bmug$|tea cup|enamel tiffin/i,'home',H('Your own cup. It fits your hand.')],
 [/^glass jar|\w+ glass jar|^jar$/i,'home',H('Coins go in. They seldom come out.')],[/pot plant|orchid/i,'home',H('One new leaf.')],[/doormat/i,'home',H('Shoes stay here.','r')],[/woven mengkuang|prayer mat/i,'home',H('It smells of dry grass and clean floors.','r')],
 [/cushion|pillow/i,'home',H('Your head knows it at once.')],[/sheet set|curtain|bath towel|\btowel$/i,'home',H('Clean cloth. A new room for little money.')],[/pyjamas|pairs of socks/i,'home',H('For the evening.')],
 [/calendar/i,'home',H('One more day is crossed out.','w')],[/film poster/i,'home',H('He looks at you from every corner.','w')],[/mirror/i,'home',H('You, in Ipoh. Not bad.','w')],[/family photo/i,'home',H('Everybody blinked but one.','w')],
 [/plastic stool/i,'home',H('The red of every good breakfast.','f','sit')],[/garden hose/i,'home',H('Ten metres, and one knot.','f')],[/suitcase/i,'home',H('Empty. For now.','f')],[/washing machine/i,'home',H('It hums. In half an hour everything is clean.','f')],
 [/gold wafer/i,'home',H('One gram. You look at it more often than you should.')],[/festive packets/i,'give'],[/gift box/i,'give'],[/groceries for|fruit basket|birthday cake/i,'give'],[/grandmother|for dad|for your mother|for a cousin|for a niece|in your life|bangle|pair in a box/i,'give'],
 [/ring\b|ear studs|\bcap$|scarf$/i,'jewel'],[/wallet/i,'wallet'],[/house key|spare key/i,'keep'],
 [/rice,|eggs|soy sauce|instant noodles|kaya in a jar|garlic|spinach|prawns|kembung|fresh milk|loaf$/i,'kitchen']];
// ---------- the words. A function may say null: then it makes no sense here and G puts the thing away as before ----------
const home=()=>A?.inside?.name=='Your home'||A?.inside?.kind=='home'&&/^your/i.test(A.inside.name||''),out=()=>!A.inside,has=r=>A.more.has?.(r);
const byCar=()=>{const c=A.myCar,o=A.P?.o;return !A.inside&&!A.car&&c&&o&&Math.hypot(c.x-o.x,c.z-o.z)<5};
const WORD={read:'Read',write:'Send a message',post:'Write and send',zap:'Swing it',spray:'Spray',grip:()=>has(/badminton|racket$/i)?'Wind it on':null,rally:()=>has(/badminton|racket$/i)?'Play':null,kick:'Kick it',clean:'Clean',car:()=>byCar()?'Use it on your car':null,photo:'Take a picture',far:'Look far',
 dab:(i,o)=>({neck:'Put some on',nails:'Paint a nail',finger:'Put one on',eyes:'Put them in',lips:'Put it on'})[o.at]||'Rub it in',wash:()=>home()?'Wash your hair':null,pill:(i,o)=>o.mix?'Mix and drink':'Take one',brew:()=>home()?'Make a cup':null,fill:()=>home()?'Fill them':null,hug:'Hug',roll:(i,o)=>o.step?'Wind it up':'Let it go',
 play:(i,o)=>({jigsaw:(i.pg||0)>=5?'Look at it':'Try a piece',bricks:'Build'})[o.m]||'Play',toss:'Toss and catch',fly:()=>out()&&!A.car?'Fly it':null,open:'Open it',listen:'Listen',music:i=>i.on?'Music off':'Music on',umbrella:()=>out()?A.more.MORE.weather?.umbrella?.()?'Close it':'Open it':null,stick:'Lean on it',mat:'Exercise',wipe:'Wipe your face',
 sip:i=>(i.w??5)>0?'Drink water':home()||A.inside?'Fill it':null,birds:()=>out()?'Feed the birds':null,pour:()=>out()?'Put some down':null,smell:()=>'Smell',charge:(i,o)=>o.home&&!A.inside?null:'Charge the phone',case:'Put it on the phone',sim:'Put it in',game:(i,o)=>o.big?'Type':'Play a game',shoes:'Put them in',
 send:'Send it',keep:'Look at it',dry:()=>home()?'Dry your hair':null,sew:()=>has(/metre|cloth\b/i)?'Sew':'Sew on a button',cloth:()=>has(/thread, needles/i)?'Sew something':null,fix:()=>home()?'Fix something':null,home:()=>home()?'Put it up here':null,kitchen:()=>home()?'Into the kitchen':null,jewel:i=>i.at=='wear'?null:'Put it on',wallet:'Count your money'};
// what the bag says when the place is wrong
export const WHERE={car:'Next to your own car.',fix:'For your home. There is always something loose.',home:'For your home. Hold it there and press G.',kitchen:'For your kitchen at home.',brew:'You need hot water. At home there is some.',wash:'At home, with water.',dry:'At home, with a plug.',fill:'At home.',grip:'You have no racket for it yet.',rally:'You need a racket.',fly:'Outside, with wind.',umbrella:'Outside.',birds:'Outside, where the birds are.',pour:'Outside, near a cat or a dog.',charge:'Where there is a plug.',sip:'Empty. Any tap will do.',cloth:'You need a needle and thread.',give:'It is a present. Stand next to somebody and give it.'};
const memo=new Map();
export const kindOf=n=>{let r=memo.get(n);if(r===undefined){r=TABLE.find(r=>r[0].test(n))||null;const s=r&&thing(n);if(r&&(!s||s.cls=='wear'&&!/^(listen|jewel)$/.test(r[1])||/^(food|dish|drink)$/.test(s.cls)||s.sips&&r[1]!='kitchen'))r=null;memo.set(n,r)}return r};
const word=it=>{if(!A||!it||it.rub||it.temp)return null;const r=kindOf(it.n);if(!r||r[1]=='give')return null;const w=WORD[r[1]];return typeof w=='function'?w(it,r[2]||{}):w||null};
const load=async()=>DO??=await import('./useit_do.js').then(m=>(m.init(A,{kindOf,home,has,mem,row}),m));
async function useIt(it){return(await load()).use(it,kindOf(it.n))}
// after a reload: the case is on the phone and the ring on the finger
let up=0;const wake=()=>{up=1;const m=A.S.more.use;if(m?.case!=null||A.S.more.bag?.items?.some(i=>i.at=='wear'&&kindOf(i.n)?.[1]=='jewel'))load().then(d=>d.cover()).catch(()=>{})};
const mem=()=>A.S.more.use??={t:{},n:{}};

// ---------- what stands at home: the shop of the phone (js/more/shop_room.js) places, keeps and moves it. id 'u:<name>'; rows are made when asked for and are not in the app ----------
const rows={},row=k=>rows[k]??=(()=>{const n=k.slice(2),q=kindOf(n),o=q?.[2]||{};return{n,rm:0,by:'You',from:'ipoh',at:o.at&&o.x?o.at:'t',m:'h:'+n,x:o.x||'It has a good place here.',v:'',...(o.can&&{can:o.can})}})();
Object.setPrototypeOf(GOODS,new Proxy({},{get:(o,k)=>typeof k=='string'&&k.startsWith('u:')?row(k):undefined}));
export function homeModel(n){const g=new T.Group(),o=kindOf(n)?.[2]||{};if(/washing machine/i.test(n)){const m=(c,r=.35)=>new T.MeshStandardNodeMaterial({color:c,roughness:r}),p=(ge,ma,x,y,z)=>{const q=new T.Mesh(ge,ma);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;g.add(q);return q};p(new T.BoxGeometry(.58,.84,.56),m(0xf1f2f0),0,.42,0);p(new T.BoxGeometry(.56,.1,.01),m(0xd4d8da),0,.77,.283);p(new T.TorusGeometry(.17,.022,10,32),m(0xb8bcc0,.2),0,.4,.285);p(new T.CircleGeometry(.155,28),m(0x26323c,.08),0,.4,.286);p(new T.CylinderGeometry(.026,.026,.02,18),m(0x8a9094),.17,.77,.295).rotation.x=1.57;return g}
 const q=make(thing(n)||'box');if(o.at=='w'){const b=new T.Box3().setFromObject(q);if(/poster/i.test(n)){const m=new T.Mesh(new T.PlaneGeometry(.46,.66),new T.MeshStandardNodeMaterial({color:0x2f5b62,roughness:.7})),d=new T.Mesh(new T.CircleGeometry(.13,28),new T.MeshStandardNodeMaterial({color:0xe9b83a,roughness:.7})),e=new T.Mesh(new T.PlaneGeometry(.34,.035),new T.MeshStandardNodeMaterial({color:0xf2ede2,roughness:.7}));m.position.z=.004;d.position.set(0,.08,.006);e.position.set(0,-.22,.006);g.add(m,d,e);return g}q.position.y=-(b.min.y+b.max.y)/2}g.add(q);return g}

// ---------- big things really come: the lorry of the furniture men ----------
const BIG=[[/two-seat sofa/i,'sofa2'],[/single mattress/i,'springs'],[/rattan chair/i,'lounge'],[/folding table/i,'foldtable'],[/rug|runner|carpet/i,'rug']];
function big(it){const F=A.more.MORE.furniture;let day=A.S.day+1;if(day%7==0)day++;if(/washing machine/i.test(it.n)){(mem().due??=[]).push([day,it.n]);return}const q=BIG.find(q=>q[0].test(it.n));if(q&&F?.L?.[q[1]])try{F.bring({it:[{i:q[1],v:0,rm:it.rm||0}],from:'The shop',day})}catch(e){console.warn('useit',e.message)}}
export default{name:'useit',
 init(a){A=a;if(!Object.isExtensible(a.more))a.more={...a.more};Object.assign(a.more,{useWord:word,useIt:it=>word(it)?(useIt(it).catch(e=>console.warn('useit',e.stack||e)),true):false,useKind:kindOf,
   // a row for the bag: the word, or where the thing can be used
   useRow(it){const w=word(it);if(w)return[w,()=>A.more.useIt(it)];const r=!it.rub&&it.at!='wear'&&kindOf(it.n);return r&&WHERE[r[1]]?['Where to use it',()=>A.toast(WHERE[r[1]])]:null}})},
 bought(it){if(thing(it.n)?.cls=='big')big(it)},
 newDay(){const m=mem();if(m.reply?.length||m.mail?.length)load().then(d=>d.morning()).catch(()=>{});const L=m.due;if(!L?.length)return;const go=L.filter(q=>q[0]<=A.S.day),s=A.more.MORE.shop?.s;if(!go.length||!s)return;mem().due=L.filter(q=>q[0]>A.S.day);for(const[,n]of go)s.th.push({id:++s.n,i:'u:'+n,o:0,rm:0,d:A.abs()});A.more.MORE.phone?.msg?.('The shop','Your washing machine stands in your room and is connected. We left the paper with the picture on it.')},
 tick(dt){if(!up&&A.P&&A.mode=='play')wake();DO?.tick(dt)},near(o){return DO?.near(o)||null},entered(){DO?.moved()},left(){DO?.moved()},get lab(){return DO}};
