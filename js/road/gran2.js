// Ordinary days with her: twenty small things to do together, or to miss. Letters: g2. Plain data, imports nothing; how an echo is written: js/road.js.
// soft:1 = beside everything else: they are not among the three that may wait, they never stop the film of the days, and one of them waits at a time (softly in js/road.js).
// Two of them are done by hand in a set: the bean sprouts on the shop table and the thread in her room. No fail, "Skip" always works.
const {min,max,sin,cos,PI,floor,abs}=Math,mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const one=(h,...L)=>{const x=L.find(q=>h(q[0]));return x?[x[1]]:[]},the=(h,...L)=>(L.find(q=>h(q[0]))||L.at(-1))[1],some=(n,...L)=>L.flat().filter(Boolean).slice(0,n);
const well=(S,h)=>S.day<78&&!h('hosp','home','above'),ill=(S,h)=>S.day<88;

// closed fingers for the time of a game (the arms themselves follow c.grip)
const fingers=(c,on)=>{for(const p of[c.P,c.A.gran])if(p){p.over=on?'give':null;p.two=on}};

// ---------- the bean sprouts: a heap on a newspaper, a bowl, and two pairs of hands ----------
const TABLE=.755,HEAP=[.60,-1.66],BOWL=[.86,-1.73],MINE=[.42,.95,-1.62],sprout=(k,tail=1)=>{k.tu('gloss',0xf3efdf,[[0,0,0],[.012,.004,.006],[.026,.002,0],[.038,.006,-.004]],.0032,6);k.ball('gloss',0xe6d27a,-.003,.001,0,.0062,.0048,.0044);if(tail)k.tu('gloss',0xd9c49a,[[.038,.006,-.004],[.048,.004,0],[.057,.007,.004]],.0011,4)};
const heap=(k,n,r,h,tail)=>{for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n),y=h*(1-q*q)*((i*7%5)/5*.4+.6);k.at(cos(a)*r*q,y+.004,sin(a)*r*q,i*1.7,()=>sprout(k,tail))}};
const tauge={prep:c=>{c.pic(.42,.30,(x,w,h)=>{x.fillStyle='#d9d3c3';x.fillRect(0,0,w,h);x.fillStyle='#6d675c';for(let q=0;q<4;q++)for(let i=0;i<24;i++)x.fillRect(w*(.03+q*.245),h*(.16+i*.034),w*(.19+.03*((i*5+q)%3)/3),h*.012);x.fillStyle='#4a453c';x.fillRect(w*.03,h*.04,w*.6,h*.07);x.fillStyle='#9a9384';x.fillRect(w*.52,h*.3,w*.42,h*.3)},.62,TABLE+.003,-1.66).rotation.set(-PI/2,0,.12);
  c.heap=c.make(k=>heap(k,190,.105,.062,1),HEAP[0],TABLE+.004,HEAP[1]);c.bowl=c.make(k=>k.la('gloss',0xe9e4d6,0,0,0,[[0,.004],[.045,.002],[.05,.01],[.098,.052],[.104,.068],[.099,.068],[.09,.052],[.045,.016],[0,.014]],32),BOWL[0],TABLE,BOWL[1]);c.done=c.make(k=>heap(k,120,.082,.034,0),BOWL[0],TABLE+.02,BOWL[1]);c.done.scale.set(.5,.01,.5);
  c.tails=c.make(k=>{for(let i=0;i<60;i++){const a=i*2.4,q=Math.sqrt(i/60)*.05;k.at(cos(a)*q,.001+.0004*i*(1-q*14),sin(a)*q*.8,i*2.1,()=>k.tu('gloss',0xd3bd90,[[0,0,0],[.008,.002,.002],[.017,.001,0]],.0011,4))}},.50,TABLE+.005,-1.57);c.tails.scale.set(.2,.2,.2);
  c.bit=[0,1].map(()=>c.make(k=>sprout(k,1)));for(const b of c.bit)b.visible=false},
 play:async c=>{let p=0,n=0;const N=9;c.view('table');fingers(c,true);
  // one sprout: out of the heap, tail off between two hands, over into the bowl
  const go=(o,who,f,at)=>{const g=at;o.visible=f>.06&&f<.94;const u=f<.3?sm(0,.3,f):f<.62?1:1-sm(.62,1,f),h=[HEAP[0],TABLE+.06,HEAP[1]],b=[BOWL[0],TABLE+.07,BOWL[1]],from=f<.5?h:b,x=mix(from[0],g[0],u),z=mix(from[2],g[2],u),y=mix(from[1],g[1],u)+.03*sin(PI*u);o.position.set(x,y,z);o.rotation.set(0,.3,f>.3&&f<.62?.25*sin((f-.3)*20):0);const s=f>.36&&f<.6?.03+.05*sm(.44,.52,f):.05;return[[who,'R',[x+.025,y+.035,z+.03]],[who,'L',[x-s,y+.03-.02*sm(.5,.6,f),z+.03]]]};
  const ok=await c.btn('Pinch off the roots',(dt,h)=>{if(h)p=min(N,p+dt/1.15);const a=p%1,b=(p*1.35+.4)%1,q=p/N;c.grip=[...go(c.bit[0],c.P,a,MINE),...go(c.bit[1],c.A.gran,b,[1.10,.95,-1.86])];if(floor(p)>n){n=floor(p);c.Snd.tone(620+40*(n%3),.05,.022,'triangle')}c.heap.scale.set(1-.45*q,1-.8*q,1-.45*q);c.done.scale.set(.5+.5*Math.sqrt(q),.05+.95*q,.5+.5*Math.sqrt(q));c.tails.scale.setScalar(.2+.8*q)},()=>p>=N,'Take off only the thin end and keep the head. Press and hold.');
  fingers(c,false);c.grip=null;for(const b of c.bit)b.visible=false;c.heap.scale.set(.5,.15,.5);c.done.scale.set(1,1,1);c.tails.scale.setScalar(1);return ok}};

// ---------- the thread: her needle, your eyes ----------
const NE=[.60,1.06,.02];
const thread={prep:c=>{c.make(k=>k.bentwood(),.5,0,-.55,0);c.make(k=>{k.bx('cloth',0xb8c8d8,0,0,0,.34,.03,.26,.12,.014);k.bx('cloth',0xa9bacb,.03,.03,.01,.26,.022,.2,-.1,.01);for(let i=0;i<4;i++)k.cy('gloss',0xf4f1e6,-.09+i*.055,.053,.03,.0062,.003,.0062,12)},.5,.60,-.17);
  c.nee=c.make(k=>{k.cy('shine',0xe2e4e6,0,-.030,0,.0011,.052,.0004,8);k.tu('shine',0xe2e4e6,[[0,.021,0],[.0021,.026,0],[.0021,.033,0],[0,.037,0],[-.0021,.033,0],[-.0021,.026,0],[0,.021,0]],.0007,6)},...NE);c.thr=c.make(k=>k.tu('cloth',0x3f7a5c,[[0,0,0],[.02,.001,.004],[.05,-.006,.012],[.075,-.03,.02],[.085,-.08,.03],[.09,-.16,.03]],.0011,6,false,30),...NE)},
 play:async c=>{let p=0,t=0,n=0;c.view('eye');const eye=[NE[0],NE[1]+.029,NE[2]];
  // twice it goes past the eye; the third time it goes through
  const set=(p,h)=>{const T=min(2,floor(p)),f=p-T,near=sm(0,.7,f),miss=T<2?sm(.55,.75,f)*(1-sm(.9,1,f)):0,back=T<2?sm(.88,1,f):0,w=(h?.0022:.006)*(1-.5*near),x=eye[0]+.055*(1-near)+.045*back-(T==2?.016*sm(.7,1,f):.004*miss),y=eye[1]+.010*(1-near)+(T?-1:1)*.007*miss+sin(t*5.3)*w,z=eye[2]+cos(t*3.1)*w*.6;c.thr.position.set(x,y,z);
   c.grip=[[c.P,'R',[x+.055,y+.02,z+.045]],[c.A.gran,'L',[NE[0]-.03,NE[1]-.03,NE[2]-.05]]]};set(0,false);
  const ok=await c.btn('Hold your breath and thread the needle',(dt,h)=>{t+=dt;p=min(3,p+(h?dt/1.5:-0));if(!h&&p%1>.02&&p%1<.7)p=max(floor(p),p-dt*.4);if(floor(p)>n){n=floor(p);c.Snd.tone(n<3?300:880,.09,.03,'sine')}set(p,h)},()=>p>=3,'Keep the thread steady. Don’t look at her.');set(3,true);c.grip=null;return ok}};

const SHOP={in:'ch_close',night:.55,stage:{me:[.05,-1.65,PI/2+.3,'sit'],gran:[1.47,-1.87,-1.5,'sit']},cam:{wide:[[-.6,1.35,4.7],[.5,1.15,-2.4],44,[-.4,1.3,2.5],[.7,1.1,-2.2],15],her:[[.35,1.35,-1.15],[1.42,1.08,-1.87],36],table:[[.42,1.62,-.86],[.80,.80,-1.72],42]},first:'wide'},
 ROOM={in:'ch_room',mode:'nochair',night:.5,stage:{me:[.95,.50,-2.6],gran:[.5,-.55,0,'sit']},cam:{wide:[[2.15,1.95,2.9],[-.2,.9,-.6],54,[1.75,1.7,2.4],[0,.9,-.4],14],her:[[-.02,1.24,.62],[.5,1.03,-.55],36],eye:[[.36,1.22,.40],[.61,1.06,0],30]},first:'wide'};

// ---------- when she lies in bed ----------
// The echoes of the last weeks have no place of their own (js/road.js, atOf). They are played at her bed, with you on a stool beside it and whoever came at the foot: her room, or the ward. Before, she stood next to you on the pavement and said that she was lying down.
// nap:1 in an echo = her eyes stay shut. js/more/road.js asks here before a scene; null = play it as it is.
export const lying=(x,y,z,r,col,nap)=>c=>{const g=c.A.gran;if(!g)return;g.seat=y;g.now=1;g.awake=!nap;c.make(k=>{k.bx('cloth',col,0,-.01,.42,.76,.40,1.06,0,.14);k.bx('cloth',col,0,0,col==0x6a9aa8?.78:.90,.70,.42,col==0x6a9aa8?.32:.40,0,.14);k.bx('cloth',0xf2efe6,0,.03,-.16,.76,.23,.12,0,.05)},x,y,z,r);const m=c.P.root.position;c.make(k=>k.stool(0x2a5a9a),m.x,0,m.z)};
export const BED={in:'ch_room',mode:'nochair',at3:[.02,-2.15,-PI/2],stage:{me:[-.58,-2.15,-PI/2-.1,'sit'],gran:[-1.4,-1.75,0,'sleep']},cam:{wide:[[1.30,1.65,.35],[-1.05,.85,-1.85],46,[.85,1.55,.0],[-1.1,.82,-1.95],16],her:[[-.92,1.30,-1.28],[-1.40,.74,-2.50],40],both:[[-.12,1.60,-.28],[-1.35,.80,-2.15],44,[-.25,1.52,-.45],[-1.35,.80,-2.15],14]},first:'wide'},
 WARD={in:'wo_ward',at3:[-4.3,1.1,PI],shell:{fill:[[-3.6,2.3,.9,5,0xffe2bc],[-4.9,1.7,-.4,3,0xffd6a0]]},stage:{me:[-4.55,-.60,0,'sit'],gran:[-4.4,.4,PI/2,'sleep']},cam:{wide:[[-2.75,1.55,-.90],[-4.70,.85,.10],48,[-2.95,1.5,-.80],[-4.75,.82,.10],16],her:[[-3.75,1.40,-.25],[-5.05,.78,.34],36],both:[[-2.95,1.50,-.55],[-4.80,.85,.18],50,[-3.1,1.45,-.50],[-4.8,.85,.10],14]},first:'wide'};
export function bedside(S,e,h){if(!e||e.at||e.in||e.must||e.lane!='gran'||!h('hosp','home','above')||h('gran_goes'))return null;const W=h('hosp'),b=W?WARD:BED,o=e.who&&!['gran','me'].includes(e.who)?{[e.who]:b.at3}:{};
  if(!W&&h('home'))return null; // at your own place she lies in your own room: js/more/gran.js
  return{...b,do:'Go in and sit with {gran}',stage:{...b.stage,...o},prep:W?lying(-4.4,.62,.4,PI/2,0x6a9aa8,e.nap):lying(-1.4,.58,-1.75,0,0xb9c9c2,e.nap),l:(S,h)=>e.l(S,h).map(([w,t],i)=>[w,t,{cam:!i?'wide':w=='gran'?'her':w=='*'||w=='me'?'both':'wide'}])}}

export default [
// ---------- two stools ----------
{id:'g2_step1',t:'The other stool',soft:1,day:[8,28],at:'kopi',h:[17,20],stay:2,who:'gran',ask:'There are two stools outside the shop.',
 l:()=>[['*','There are two plastic stools on the five-foot way, one blue and one red. She is sitting on the blue one.'],['gran','It’s only nice out here for twenty minutes. Then the mosquitoes come.'],['*','She doesn’t say who the red one is for. She’s hoping you’ll sit down.']],
 c:[{t:'Sit down with her.',s:'g2_step_sat',fx:{gran:5,mood:5},r:'A dog goes by. Then the bread man. Then a boy on one roller skate. “Busy today,” she says.',next:'g2_step2',in:38},
  {t:'Stand behind her for a minute.',s:'g2_step_stand',fx:{gran:2},r:'“You’re blocking the wind,” she says. You move, and she says, “No, stay.”',next:'g2_step2',in:38},
  {t:'“I have to go inside.”',s:'g2_step_in',r:'“All right, go in,” she says. Later you look out. Nobody is on the red stool. She has put her bag on it.',next:'g2_step2',in:38}]},
{id:'g2_step2',t:'Who is she waiting for?',soft:1,day:[46,70],at:'kopi',h:[17,20],stay:3,who:'gran',ask:'She keeps looking at the corner of the street.',when:(S,h)=>h('g2_step1','miss_g2_step1')&&well(S,h),
 l:(S,h)=>[h('g2_step_sat')?['*','The stools are out again. Today she has the red one and the blue one is for you.']:h('g2_step1')?['*','The stools are out again. The red one is turned away from the shop.']:['*','The red stool has been outside since January. You never sat on it, so now she keeps a plant on it.'],
  ['gran','She comes at ten past six.'],['me','Who?'],['gran','Your mother. She’s coming home from school.']],
 c:[{t:'Watch the corner with her.',s:'g2_step_look',fx:{gran:5},r:'After a while somebody comes round the corner. It’s the bread man. She’s happy to see him too.'},
  {t:'“She’s a bit late today.”',s:'g2_step_late',fx:{gran:6},r:'“She’s always late on Fridays,” says {gran}. At a quarter to seven she gets up. Now she remembers. “Oh well,” she says. “She has a car now.”'},
  {t:'“{gran}, my mother is fifty-six.”',s:'g2_step_true',r:'“Already?” she says. She counts on her fingers, twice. Then she puts the stools away.'}]},

// ---------- bean sprouts ----------
{id:'g2_tauge1',t:'A kilo of bean sprouts',soft:1,day:[8,31],at:'kopi',h:[14,22],who:'gran',do:'Sit down and help {gran} with the bean sprouts',ask:'{gran} bought too many bean sprouts and needs help.',...SHOP,prep:tauge.prep,game:tauge.play,
 l:()=>[['*','On the table are a kilo of bean sprouts, a bowl, and a newspaper for the roots.',{cam:'wide'}],['gran','Ipoh sprouts are short and fat. It’s because of our water. In KL they’re long and thin.',{cam:'her'}],['gran','Take off the root and keep the head. Come, hands on the table.',{cam:'table'}]],
 after:(S,ok)=>[['gran',ok?'You’re taking off too much. I paid for that part too.':'Never mind, leave it. You look so angry with those sprouts.',{cam:'her'}]],
 c:[{t:'“How many did we do?”',s:'g2_tau_count',fx:{gran:4},r:'“Who counts?” she says. She carries the bowl to the stove. “Four hundred and twelve,” she says from there.',next:'g2_tauge2',in:34},
  {t:'“One more bag. Let’s race.”',s:'g2_tau_race',fx:{gran:4,mood:4},r:'She wins. While you complain, she does your last ten for you.',next:'g2_tauge2',in:34},
  {t:'Tell her about your day.',s:'g2_tau_day',fx:{gran:5},r:'She wipes the table and doesn’t seem to listen. Twenty minutes later, when you’re going upstairs, she asks, “So what did that man say to you?” She heard everything.',next:'g2_tauge2',in:34}]},
{id:'g2_tauge2',t:'The wrong part in the bowl',soft:1,day:[44,74],at:'kopi',h:[16,21],who:'gran',ask:'{gran} is sitting in the kitchen.',when:(S,h)=>h('g2_tauge1')&&well(S,h),
 l:(S,h)=>[['*','Bean sprouts again. She was quick today. The bowl is full, and the rubbish is already wrapped in newspaper.'],['*','But the bowl is full of roots. The good sprouts are in the newspaper. She has mixed them up.'],the(h,['g2_tau_count',['gran','Go on, count them.']],['g2_tau_race',['gran','I’ve finished, and you haven’t even sat down.']],['g2_tau_day',['gran','So, what happened today?']])],
 c:[{t:'Say nothing and fry the roots.',s:'g2_tau_fry',fx:{gran:5},r:'You use a lot of garlic and pepper. She chews for a long time. “He sold us thin ones today,” she says.'},
  {t:'Swap them back while she washes her hands.',s:'g2_tau_swap',fx:{gran:2},r:'She comes back and looks at the bowl, and then at your wet hands. She understands. She says nothing and takes out the pan.'},
  {t:'“{gran}, look in the bowl.”',s:'g2_tau_say',r:'She looks, and laughs so hard that she has to hold on to the table. “My mother would have hit me with the basket,” she says. She wipes her eyes and puts everything away herself.'}]},

// ---------- thread and needle ----------
{id:'g2_needle1',t:'Threading her needle',soft:1,day:[8,33],at:'kopi',h:[17,23],who:'gran',do:'Go up and thread the needle for {gran}. She can’t see it well',ask:'{gran} can’t see well and needs somebody to thread a needle.',...ROOM,prep:thread.prep,game:thread.play,
 l:()=>[['*','Your shirt is on her knees. A button is missing, and she wants to sew on a new one.',{cam:'wide'}],['gran','My eyes are fine. They make the holes in needles smaller now.',{cam:'her'}],['*','She has licked the thread again and again, but it won’t go through the hole.',{cam:'eye'}]],
 after:(S,ok)=>[['gran',ok?'You did it on the third try. I had already tried nineteen times.':'Give it to me. I’ll do it by touch.',{cam:'her'}]],
 c:[{t:'“But that thread is green.”',s:'g2_ndl_green',fx:{mood:4,gran:2},r:'“All the other buttons have white thread,” she says. “This way you’ll know which one I sewed.”',next:'g2_needle2',in:36},
  {t:'Thread ten more needles for later and stick them in the curtain.',s:'g2_ndl_ten',fx:{gran:6},r:'Ten needles with green thread. She turns the curtain round so nobody can see them from the street.',next:'g2_needle2',in:36},
  {t:'Hold the thread while she sews.',s:'g2_ndl_hold',fx:{gran:4},r:'Four times through, twice round, one knot. Then she pulls at all the other buttons and finds one more that is loose.',next:'g2_needle2',in:36}]},
{id:'g2_needle2',t:'The sleeve is sewn shut',soft:1,day:[46,76],at:'kopi',h:[6,11],ask:'{gran} has your good shirt upstairs.',who:'gran',when:(S,h)=>h('g2_needle1')&&well(S,h),
 l:(S,h)=>[['*','You’ve come for your good shirt. You’re late, and your hand won’t go through the sleeve.'],['*','She has sewn the left cuff shut by mistake, with small, neat stitches.'],...one(h,['g2_ndl_green',['*','With green thread.']],['g2_ndl_ten',['*','One of the ten needles is gone from the curtain.']]),['gran',$c(["I saw that the sleeve was open at the end. ",0],h('g2_ndl_hold')?'You weren’t here to hold the thread, so I sewed it alone.':'So I closed it for you.')]],
 c:[{t:'Wear it like that and keep that hand in your pocket.',s:'g2_ndl_wear',fx:{gran:3,mood:3},r:'Two people ask what happened to your hand. By evening the sleeve is open again. She noticed, and took out the stitches herself. She missed one green one.'},
  {t:'Sit down and take out the stitches with her.',s:'g2_ndl_open',fx:{gran:5},r:'You cut and she pulls. “Who does a silly thing like that?” she says. A bit later she says, “But it’s nice sewing.”'},
  {t:'“Thank you. Now the wind can’t get in.”',s:'g2_ndl_joke',fx:{gran:4,mood:4},r:'“You see,” she says. The next time, she sews the other sleeve shut on purpose, and hides behind the door to hear you shout.'}]},

// ---------- pencil lines ----------
{id:'g2_mark1',t:'Your height on the door frame',soft:1,day:[10,38],at:'kopi',h:[7,22],who:'gran',ask:'There are some lines on the kitchen door frame.',
 l:S=>[['*','There are pencil lines on the kitchen door frame. She marked how tall you were every year, with your name and the date.'],['*','Three of the lines have a question mark.'],['gran',S.from=='away'?'Those years you didn’t come home. So I guessed.':'Those years you always said “later”. So I guessed.'],['gran','I only got one wrong, by two centimetres.']],
 c:[{t:'Stand there and let her measure you again.',s:'g2_mark_me',fx:{gran:5},r:'She has to stand on a stool. You haven’t grown, so the new line is on top of the last one. She writes this year next to it anyway.',next:'g2_mark2',in:38},
  {t:'“And where are yours?”',s:'g2_mark_her',fx:{gran:4},r:'She points with her foot. On the other side, lower down, are six lines close together. The newest is the lowest. “The floor is getting higher,” she says.',next:'g2_mark2',in:38},
  {t:'“Lend me an eraser.”',s:'g2_mark_rub',fx:{gran:3},r:'You rub out two of the question marks. Before you do the third, she takes the eraser. “Leave one,” she says. She wants to remember the year she missed you.',next:'g2_mark2',in:38}]},
{id:'g2_mark2',t:'“Measure me”',soft:1,day:[52,77],at:'kopi',h:[7,22],who:'gran',ask:'{gran} is standing up very straight in the kitchen.',when:(S,h)=>h('g2_mark1')&&well(S,h),
 l:(S,h)=>[['*','She stands against the kitchen door frame with a pencil and a cookbook. She wants you to measure her.'],['gran','Measure me. Put the book flat on my head, and don’t press down my hair.'],the(h,['g2_mark_her',['*','The seventh line is lower than the sixth, by a finger or a bit more. She has got shorter again.']],['g2_mark_rub',['*','Her line is one finger lower than last year. She has got shorter. On your side there’s still that one question mark.']],['g2_mark_me',['*','Her line is one finger lower than last year, and much lower than yours. She has got shorter.']]),['gran','Well?']],
 c:[{t:'“The same as last year.”',s:'g2_mark_same',fx:{gran:4},r:'“Liar,” she says, and she’s pleased. She writes today’s date herself, and gets it right.'},
  {t:'“One finger shorter.”',s:'g2_mark_less',fx:{gran:2},r:'She nods. “Then the top shelf is yours from now on,” she says, and starts telling you what’s on it.'},
  {t:'“Wait. Put your slippers on first.”',s:'g2_mark_slip',fx:{gran:4,mood:4},r:'With slippers she’s two centimetres taller than last year. You both look at the line and feel very clever.'}]},

// ---------- what she doesn't eat ----------
{id:'g2_ubi',t:'Two pieces of tapioca',soft:1,day:[14,52],at:'kopi',h:[14,21],who:'gran',ask:'You’ve brought something warm in a paper bag.',
 l:()=>[['*','You’ve brought her steamed tapioca with coconut, still warm. One piece each.'],['*','She puts hers back on your plate.'],['gran','I’ve had enough of it.'],['me','When?'],['gran','Before I was seven.']],
 c:[{t:'“Did you eat it every day?”',s:'g2_ubi_ask',fx:{gran:4},r:'“Every day, until the war was over. Then there was rice again. My mother always cooked too much, and nobody told her to stop.” She turns the plate a little. “We had no coconut then.”'},
  {t:'Eat both pieces yourself.',s:'g2_ubi_eat',fx:{hunger:20},r:'She watches you eat and pushes the coconut over to you. “Good that you like it,” she says, and she means it.'},
  {t:'Put it away and fry her an egg.',s:'g2_ubi_egg',fx:{gran:6},r:'She eats the white first and keeps the yolk for last. “This,” she says, “I haven’t had enough of.”'}]},

// ---------- the serial ----------
{id:'g2_tv1',t:'The half past eight serial',soft:1,day:[8,32],at:'kopi',h:[20,23],who:'gran',ask:'Her TV serial is starting.',
 l:()=>[['*','Half past eight. On TV a woman in a white blouse is crying on the stairs.'],['gran','She’s his sister, but she doesn’t know it. Only the gardener knows.'],['gran','Sit down. But no questions while it’s on.']],
 c:[{t:'“Who’s the man with the umbrella?”',s:'g2_tv_ask',fx:{gran:3,mood:3},r:'“Shh. The lawyer.” Half a minute later she asks, “What umbrella?” So you both miss the part where somebody gets slapped.',next:'g2_tv2',in:34},
  {t:'Watch it with her to the end.',s:'g2_tv_end',fx:{gran:5},r:'At the end the gardener is about to speak, and the music starts. That’s all for today. “Every evening,” she says. “Every evening he nearly tells them.”',next:'g2_tv2',in:34},
  {t:'Wash up and listen from the kitchen.',s:'g2_tv_wash',fx:{gran:2},r:'You can’t hear much in the kitchen. She shouts the important parts to you.',next:'g2_tv2',in:34}]},
{id:'g2_tv2',t:'The gardener’s secret',soft:1,day:[42,76],at:'kopi',h:[20,23],who:'gran',ask:'Her TV serial is starting.',when:(S,h)=>h('g2_tv1')&&well(S,h),
 l:(S,h)=>[['*','Half past eight. The woman in white is crying on the stairs again. They’re repeating the serial from the start, but she thinks it’s new.'],['gran','Watch this. Something is wrong in that family.'],['*','She grabs your sleeve before the door even opens. Part of her remembers.'],the(h,['g2_tv_ask',['gran','Who’s that, with the umbrella?']],['g2_tv_end',['gran','Look at the gardener. He wants to say something.']],['g2_tv_wash',['gran','Leave the dishes. You haven’t seen any of this.']])],
 c:[{t:'“What do you think the gardener knows?”',s:'g2_tv_new',fx:{gran:6},r:'“He’s her father,” she says at once. That’s not the real story. Hers is much better.'},
  {t:'“{gran}, we’ve already seen this one.”',s:'g2_tv_told',fx:{gran:1},r:'“So what?” she says. “I see you every day too.” She moves over so you can sit down.'},
  {t:'Pretend it’s your first time, and jump when she jumps.',s:'g2_tv_jump',fx:{gran:4,mood:4},r:'Somebody gets slapped, and you both jump. She pats your knee. “Don’t worry, it’s only television,” she says.'}]},

// ---------- her pictures ----------
{id:'g2_pic1',t:'Fourteen photos',soft:1,day:[14,42],at:'phone',h:[9,21],who:'gran',
 l:()=>[['*','{gran} has sent you fourteen photos. Thirteen of them show her thumb.'],['*','The last one is a very close picture of soup.'],['gran','Can you see it?']],
 c:[{t:'“I can see your thumb.”',s:'g2_pic_thumb',fx:{gran:2,mood:4},r:'She sends another one. It’s her other thumb.',next:'g2_pic2',in:32},
  {t:'“I’m coming home for soup.”',s:'g2_pic_come',fx:{gran:5},r:'Photo fifteen: two bowls of soup, ready on the table. Photo sixteen: her thumb.',next:'g2_pic2',in:32},
  {t:'Send her a photo of your own lunch.',s:'g2_pic_lunch',fx:{gran:3},r:'She rings you at once. “Where are the vegetables?” she says.',next:'g2_pic2',in:32}]},
{id:'g2_pic2',t:'She is lost',soft:1,day:[48,77],at:'phone',h:[9,18],who:'gran',when:(S,h)=>h('g2_pic1')&&well(S,h),
 l:(S,h)=>[['*',$c(["One photo from {gran}. It’s a street corner, a bit crooked.",0],h('g2_pic_thumb')?' No thumb this time.':'')],['gran','Can you see it?'],['me','Yes. Where is that?'],['gran','That’s what I’m asking you.']],
 c:[{t:'“Stay there. Send me a photo of the shop next to you.”',s:'g2_pic_shop',fx:{gran:5},r:'It’s a lamp shop, only two streets from home. When you get there she has bought a light bulb, so it looks like she went there on purpose.'},
  {t:'“Ask somebody there to call me.”',s:'g2_pic_ring',fx:{gran:2},r:'A boy calls. “Your grandmother says she isn’t lost,” he says. “She says you are.” He waits with her until you come.'},
  {t:'“What can you smell there?”',s:'g2_pic_smell',fx:{gran:5},r:'“Biscuits,” she writes. A minute later: “Ah, now I know.” It’s the biscuit shop she always goes to. When you get there she’s sitting inside with a warm bag. She waited for you to open it.'}]},

// ---------- what she did when she was young ----------
{id:'g2_bike',t:'She learned to ride at night',soft:1,day:[16,60],at:'street',h:[8,19],who:'gran',when:well,
 l:()=>[['*','Somebody has left a bicycle against a wall. She puts a hand on it and checks if anybody is watching.'],['gran','I learned to ride a bicycle at night, behind the houses.'],['me','Why at night?'],['gran','So nobody would see me fall.']],
 c:[{t:'Hold the bicycle for her.',s:'g2_bike_hold',fx:{gran:7,mood:5},r:'She sits on it with both feet on the ground. She doesn’t ride. She only rings the bell four times, and she’s very happy.'},
  {t:'“What colour was your bicycle?”',s:'g2_bike_col',fx:{gran:4},r:'“Green. And it wasn’t mine, it was my brother’s. Every morning he asked who had moved his seat.”'},
  {t:'“Did you ever fall?”',s:'g2_bike_fall',fx:{gran:3},r:'She shows you her elbow. There’s a thin white scar on it. You’ve seen it all your life, and only now you know where it came from.'}]},
{id:'g2_row1',t:'The shops that used to be here',soft:1,day:[20,56],at:'street',h:[9,19],who:'gran',when:well,
 l:()=>[['*','She’s walking with you for a bit. She nods at every shop in the row.'],['gran','Cloth shop. Gold shop. Dentist. Cloth shop. A man who fixed fans. Gold shop.'],['*','She means the old days. What you see now is two cafés, a closed shop, and a shop for phone covers.'],['gran','The dentist was easy to find. You could hear people screaming.']],
 c:[{t:'“Say it again, please. I’ll write it down.”',s:'g2_row_write',fx:{gran:5},r:'She says it again in the same order, only faster. You write it on the back of a receipt. She checks your spelling.',next:'g2_row2',in:34},
  {t:'“Who lived above the gold shop?”',s:'g2_row_gold',fx:{gran:4},r:'“Three sisters.” She walks on for a bit. “No, two,” she says. “The youngest one moved to Penang.”',next:'g2_row2',in:34},
  {t:'“{gran}, that one is a phone shop now.”',s:'g2_row_now',r:'“Now it is,” she says, and nods at the phone shop too.',next:'g2_row2',in:34}]},
{id:'g2_row2',t:'She walks down the street in her mind',soft:1,day:[79,87],who:'gran',lane:'gran',nap:1,when:(S,h)=>h('g2_row1')&&ill(S,h),
 l:(S,h)=>[['*','Her eyes are closed. Her finger moves over the blanket from left to right. She is walking down the old street and stops at every shop.'],['gran','Cloth shop. Gold shop. Dentist.'],['*','Her finger stops. She can’t remember the next one.'],the(h,['g2_row_write',['*','You still have the receipt with the list. It went through the wash once, but you can read it.']],['g2_row_gold',['gran','Who was it, above the gold shop? The youngest one.']],['g2_row_now',['gran','And one of them sells phones.']]),...one(h,['g2_bike_col',['gran','And my brother’s bicycle stands in front, with the seat too low.']],['g2_bike_hold',['gran','And a bell. Four times.']],['g2_bike_fall',['*','Her other hand is on the scar on her elbow.']])],
 c:[{t:'“Cloth.”',fx:{gran:5},r:'Her finger moves on. “A man who fixed fans,” you both say. “Gold shop,” she says, and this one she remembers by herself.'},
  {t:'“Was it a hat shop?”',fx:{gran:5,mood:4},r:'She opens her eyes at once. “There was never a hat shop!” Then she tells you the whole street again, this time with the house numbers.'},
  {t:'Give her time to remember.',fx:{gran:4},r:'You wait four minutes by the clock on the wall. “Cloth shop,” she says. She has remembered it.'}]},

// ---------- the picture, the feet, the fan ----------
{id:'g2_photo',t:'Take a picture of me',soft:1,day:[54,76],at:'kopi',h:[8,18],who:'gran',ask:'{gran} has put on her good blouse.',when:well,
 l:()=>[['*','She’s wearing her good blouse and a bit of powder. She sits up very straight on a kitchen chair.'],['gran','Take a picture of me, from here up. It’s for my bus card.'],['*','Her bus card is on the fridge, and it’s good for another three years. You understand. She wants a picture for her funeral.'],['gran','Not so close. Only doctors come that close.']],
 c:[{t:'Take a good one, by the window.',s:'g2_photo_good',fx:{gran:5},r:'You take three. She looks at the last one for a long time. “That one,” she says. “Keep it where your mother can find it.”'},
  {t:'Say something funny and take it while she laughs.',s:'g2_photo_laugh',fx:{gran:6,mood:4},r:'She laughs with her eyes shut and all her teeth showing. “Not that one,” she says. In the evening she asks if you really deleted it. You didn’t. “Good,” she says.'},
  {t:'“Now one of us together.”',s:'g2_photo_two',fx:{gran:5,mood:3},r:'Your arm is too short, so you only get half of your own face and all of hers. She says she can’t use it for the bus card, but she’d like two prints.'}]},
{id:'g2_nails',t:'She can’t reach her toenails',soft:1,day:[36,74],at:'kopi',h:[18,22],who:'gran',ask:'There’s a basin of water on the kitchen floor.',when:well,
 l:()=>[['*','She has one foot in the basin and the nail scissors in her hand. She can’t bend down far enough, and the water has gone cold.'],['gran','My feet are further away than before.']],
 c:[{t:'Fetch warm water and a towel, and do it for her.',s:'g2_nails_do',fx:{gran:8},r:'Ten toes take a quarter of an hour. She’s a bit shy about it. She looks at the ceiling and tells you what prawns cost at three different stalls.'},
  {t:'“Who normally does this for you?”',s:'g2_nails_who',fx:{gran:3},r:'“The lady from number nine.” You wait. “She lives with her son now,” she says. “Since October.” Nobody has helped her since then. You go and get the towel.'},
  {t:'“Tomorrow I’ll take you to a foot salon, with the big chairs.”',s:'g2_nails_shop',fx:{gran:4,money:-45,mood:4},r:'RM 45. She has never sat in such a comfortable chair in her life. At the end she asks the girl if she has eaten.'}]},
{id:'g2_fan1',t:'She thinks you’re asleep',soft:1,day:[26,66],at:'kopi',h:[22,4],ask:'It’s late. {gran} has made a bed for you upstairs.',do:'Sleep above the shop tonight',who:'me',lane:'gran',when:well,
 l:()=>[['*','It was too late to go home, so you’re on the folding bed above the shop. The door opens a little. You keep your eyes shut and pretend to sleep.'],['*','She turns the fan down one step and pulls the sheet over your foot.'],['*','Then it’s quiet. She hasn’t gone. She’s standing there, looking at you.']],
 c:[{t:'Go on pretending to sleep.',s:'g2_fan_sleep',fx:{gran:3},r:'She says something very quietly. You only hear the end: “... too thin.”',next:'g2_fan2',in:30},
  {t:'“I’m awake.”',s:'g2_fan_awake',fx:{gran:3},r:'“I was only looking for the scissors,” she says. She goes out again without any scissors.',next:'g2_fan2',in:30},
  {t:'Push your foot out again to tease her.',s:'g2_fan_foot',fx:{gran:4,mood:4},r:'She sighs and covers it again. The third time she holds on to your toes, so they stay under the sheet.',next:'g2_fan2',in:30}]},
{id:'g2_fan2',t:'Now you cover her feet',soft:1,day:[79,87],h:[21,3],who:'gran',lane:'gran',nap:1,when:(S,h)=>h('g2_fan1')&&ill(S,h),
 l:(S,h)=>[['*',h('hosp')?'Everybody in the ward is asleep. The fan over her bed is on too high.':'You look in on her. The fan is on too high.'],['*','You turn it down one step and pull the sheet over her foot, just like she did for you.'],the(h,['g2_fan_awake',['gran','Are you looking for the scissors?']],['g2_fan_foot',['*','She pushes her foot out again to tease you.']],['g2_fan_sleep',['*','You stand there and look at her. She has got very thin.']]),
  ...some(2,one(h,['g2_photo_two',['*','On the bedside table is the photo of you two: half of your face and all of hers.']],['g2_photo_laugh',['*','On the bedside table is the photo where she’s laughing. She put it there herself.']],['g2_photo_good',['*','You think of the photo you took by the window, and where you’re keeping it.']]),one(h,['g2_step_late',['gran','Is your mother late again? Isn’t school over yet?']],['g2_ubi_egg',['gran','I still haven’t had enough of them. Those fried eggs.']],['g2_nails_do',['gran','My toenails look nice. Who did them?']],['g2_pic_smell',['gran','I smell biscuits.']]))],
 c:[{t:'Stay in the doorway for a while.',fx:{gran:4},r:'Her eyes are shut. After a while she moves over a little towards the wall, to make space for you.'},
  {t:'“Go to sleep, {gran}.”',fx:{gran:3,mood:3},r:'“I am asleep,” she says. “Turn the fan up again.”'},
  {t:'Sit down on the floor next to her bed.',fx:{gran:5},r:'Her hand comes down and feels your forehead, to see if you have a fever. You don’t. She leaves her hand there.'}]}
];
