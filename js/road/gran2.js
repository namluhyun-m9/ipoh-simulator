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
  const ok=await c.btn('Pinch off the tails',(dt,h)=>{if(h)p=min(N,p+dt/1.15);const a=p%1,b=(p*1.35+.4)%1,q=p/N;c.grip=[...go(c.bit[0],c.P,a,MINE),...go(c.bit[1],c.A.gran,b,[1.10,.95,-1.86])];if(floor(p)>n){n=floor(p);c.Snd.tone(620+40*(n%3),.05,.022,'triangle')}c.heap.scale.set(1-.45*q,1-.8*q,1-.45*q);c.done.scale.set(.5+.5*Math.sqrt(q),.05+.95*q,.5+.5*Math.sqrt(q));c.tails.scale.setScalar(.2+.8*q)},()=>p>=N,'Tail off, head stays on. Hold, and let your hands do it.');
  fingers(c,false);c.grip=null;for(const b of c.bit)b.visible=false;c.heap.scale.set(.5,.15,.5);c.done.scale.set(1,1,1);c.tails.scale.setScalar(1);return ok}};

// ---------- the thread: her needle, your eyes ----------
const NE=[.60,1.06,.02];
const thread={prep:c=>{c.make(k=>k.bentwood(),.5,0,-.55,0);c.make(k=>{k.bx('cloth',0xb8c8d8,0,0,0,.34,.03,.26,.12,.014);k.bx('cloth',0xa9bacb,.03,.03,.01,.26,.022,.2,-.1,.01);for(let i=0;i<4;i++)k.cy('gloss',0xf4f1e6,-.09+i*.055,.053,.03,.0062,.003,.0062,12)},.5,.60,-.17);
  c.nee=c.make(k=>{k.cy('shine',0xe2e4e6,0,-.030,0,.0011,.052,.0004,8);k.tu('shine',0xe2e4e6,[[0,.021,0],[.0021,.026,0],[.0021,.033,0],[0,.037,0],[-.0021,.033,0],[-.0021,.026,0],[0,.021,0]],.0007,6)},...NE);c.thr=c.make(k=>k.tu('cloth',0x3f7a5c,[[0,0,0],[.02,.001,.004],[.05,-.006,.012],[.075,-.03,.02],[.085,-.08,.03],[.09,-.16,.03]],.0011,6,false,30),...NE)},
 play:async c=>{let p=0,t=0,n=0;c.view('eye');const eye=[NE[0],NE[1]+.029,NE[2]];
  // twice it goes past the eye; the third time it goes through
  const set=(p,h)=>{const T=min(2,floor(p)),f=p-T,near=sm(0,.7,f),miss=T<2?sm(.55,.75,f)*(1-sm(.9,1,f)):0,back=T<2?sm(.88,1,f):0,w=(h?.0022:.006)*(1-.5*near),x=eye[0]+.055*(1-near)+.045*back-(T==2?.016*sm(.7,1,f):.004*miss),y=eye[1]+.010*(1-near)+(T?-1:1)*.007*miss+sin(t*5.3)*w,z=eye[2]+cos(t*3.1)*w*.6;c.thr.position.set(x,y,z);
   c.grip=[[c.P,'R',[x+.055,y+.02,z+.045]],[c.A.gran,'L',[NE[0]-.03,NE[1]-.03,NE[2]-.05]]]};set(0,false);
  const ok=await c.btn('Hold your breath',(dt,h)=>{t+=dt;p=min(3,p+(h?dt/1.5:-0));if(!h&&p%1>.02&&p%1<.7)p=max(floor(p),p-dt*.4);if(floor(p)>n){n=floor(p);c.Snd.tone(n<3?300:880,.09,.03,'sine')}set(p,h)},()=>p>=3,'Hold the thread still, and don’t look at her.');set(3,true);c.grip=null;return ok}};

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
{id:'g2_step1',t:'The second stool',soft:1,day:[8,28],at:'kopi',h:[17,20],stay:2,who:'gran',ask:'Two stools stand in front of the shop.',
 l:()=>[['*','Two plastic stools stand on the five-foot way. She is sitting on the blue one.'],['gran','It’s only nice for twenty minutes. Then the mosquitoes come.'],['*','She doesn’t say who the red one is for.']],
 c:[{t:'Sit down.',s:'g2_step_sat',fx:{gran:5,mood:5},r:'A dog passes. The bread man passes. A boy passes on one roller skate. “Busy today,” she says.',next:'g2_step2',in:38},
  {t:'Stand behind her for a minute.',s:'g2_step_stand',fx:{gran:2},r:'“You’re blocking the wind,” she says. “No, stay there.”',next:'g2_step2',in:38},
  {t:'“I have to go in.”',s:'g2_step_in',r:'“In is also good,” she says. When you look out again, her bag is on the red one.',next:'g2_step2',in:38}]},
{id:'g2_step2',t:'Who comes round the corner',soft:1,day:[46,70],at:'kopi',h:[17,20],stay:3,who:'gran',ask:'She’s looking at the corner of the street.',when:(S,h)=>h('g2_step1','miss_g2_step1')&&well(S,h),
 l:(S,h)=>[h('g2_step_sat')?['*','The stools again. Today she has the red one, and the blue one is free.']:h('g2_step1')?['*','The stools again. The red one has its back to the shop.']:['*','The red stool has been outside since January. Nobody sat on it, so now there’s a plant on it.'],
  ['gran','She comes at ten past six.'],['me','Who?'],['gran','Your mother. From school.']],
 c:[{t:'Look at the corner too.',s:'g2_step_look',fx:{gran:5},r:'After a while somebody comes round it. It’s the bread man. She’s pleased with him as well.'},
  {t:'“She’s late today.”',s:'g2_step_late',fx:{gran:6},r:'“On Fridays she’s always late,” says {gran}. At a quarter to seven she stands up. “Well,” she says. “She has a car now.”'},
  {t:'“She’s fifty-six, {gran}.”',s:'g2_step_true',r:'“Already?” she says. She counts it on her fingers. She does it twice, and then she folds the stools.'}]},

// ---------- bean sprouts ----------
{id:'g2_tauge1',t:'A kilo of bean sprouts',soft:1,day:[8,31],at:'kopi',h:[14,22],who:'gran',do:'Sit down with {gran} and the bean sprouts',ask:'{gran} has bought too many bean sprouts.',...SHOP,prep:tauge.prep,game:tauge.play,
 l:()=>[['*','A kilo of bean sprouts, a bowl, and a newspaper for the tails.',{cam:'wide'}],['gran','Short and fat. That’s the water here. In KL they’re long and sad.',{cam:'her'}],['gran','Tail off. The head stays on. Hands on the table.',{cam:'table'}]],
 after:(S,ok)=>[['gran',ok?'You take off too much. Somebody has paid for that part.':'Leave it. You’re looking at them as if they owe you money.',{cam:'her'}]],
 c:[{t:'“How many was that?”',s:'g2_tau_count',fx:{gran:4},r:'“Who counts?” she says. She carries the bowl to the stove. “Four hundred and twelve,” she says from there.',next:'g2_tauge2',in:34},
  {t:'“One more bag. I’ll race you.”',s:'g2_tau_race',fx:{gran:4,mood:4},r:'She wins, and does the last ten of yours while you’re complaining.',next:'g2_tauge2',in:34},
  {t:'Tell her about your day.',s:'g2_tau_day',fx:{gran:5},r:'She wipes the table and says nothing. When you’re already on the stairs she asks: “And what did he answer, that man?” That was twenty minutes ago.',next:'g2_tauge2',in:34}]},
{id:'g2_tauge2',t:'The good bowl',soft:1,day:[44,74],at:'kopi',h:[16,21],who:'gran',ask:'{gran} is sitting in the kitchen.',when:(S,h)=>h('g2_tauge1')&&well(S,h),
 l:(S,h)=>[['*','Bean sprouts again. She has been quick today: the bowl is full, and the newspaper is folded for the bin.'],['*','In the bowl lie the tails.'],the(h,['g2_tau_count',['gran','Go on, count them.']],['g2_tau_race',['gran','I’ve finished. You haven’t even sat down.']],['g2_tau_day',['gran','So? What happened today?']])],
 c:[{t:'Fry the tails.',s:'g2_tau_fry',fx:{gran:5},r:'A lot of garlic, a lot of pepper. She chews for some time. “He gave us thin ones,” she says.'},
  {t:'Change them over while she washes her hands.',s:'g2_tau_swap',fx:{gran:2},r:'She comes back, looks into the bowl, and looks at your hands. They’re wet. She takes out the pan.'},
  {t:'“{gran}. Look into the bowl.”',s:'g2_tau_say',r:'She looks. Then she laughs until she has to hold on to the table. “My mother would have hit me with the basket,” she says, and wipes her eyes, and puts the basket away herself.'}]},

// ---------- thread and needle ----------
{id:'g2_needle1',t:'Your eyes, her needle',soft:1,day:[8,33],at:'kopi',h:[17,23],who:'gran',do:'Go up. {gran} needs somebody with eyes',ask:'{gran} is looking for somebody with eyes.',...ROOM,prep:thread.prep,game:thread.play,
 l:()=>[['*','Your shirt lies on her knees. It has one button too few.',{cam:'wide'}],['gran','My eyes are fine. They make the holes smaller now.',{cam:'her'}],['*','She has licked the thread so often that it’s got shorter.',{cam:'eye'}]],
 after:(S,ok)=>[['gran',ok?'Third time. I was at nineteen.':'Give it here. I’ll do it by feeling.',{cam:'her'}]],
 c:[{t:'“That thread is green.”',s:'g2_ndl_green',fx:{mood:4,gran:2},r:'“The other buttons are white,” she says. “So you’ll know which one is mine.”',next:'g2_needle2',in:36},
  {t:'Thread ten more, and stick them in the curtain.',s:'g2_ndl_ten',fx:{gran:6},r:'Ten needles with ten green tails. She turns the curtain round, so that nobody can see them from the street.',next:'g2_needle2',in:36},
  {t:'Hold the thread while she sews.',s:'g2_ndl_hold',fx:{gran:4},r:'Four times through, twice round, one knot. Then she pulls at all the other buttons, and finds another one that isn’t to be trusted.',next:'g2_needle2',in:36}]},
{id:'g2_needle2',t:'One sleeve is shut',soft:1,day:[46,76],at:'kopi',h:[6,11],ask:'{gran} has your good shirt upstairs.',who:'gran',when:(S,h)=>h('g2_needle1')&&well(S,h),
 l:(S,h)=>[['*','You’ve come for your good shirt. You’re late, and your arm won’t go through it.'],['*','The left cuff has been sewn up. Small stitches, very even, all the way across.'],...one(h,['g2_ndl_green',['*','In green.']],['g2_ndl_ten',['*','One of the ten needles is missing from the curtain.']]),['gran','It was open at the end. '+(h('g2_ndl_hold')?'You weren’t there to hold the thread, so I did it alone.':'So I closed it.')]],
 c:[{t:'Wear it. Keep that hand in your pocket.',s:'g2_ndl_wear',fx:{gran:3,mood:3},r:'Two people ask what happened to your hand. In the evening the cuff is open again. There is one green stitch she couldn’t find.'},
  {t:'Sit down and unpick it with her.',s:'g2_ndl_open',fx:{gran:5},r:'You cut, she pulls. “Who does a thing like that?” she says. And a bit later: “Nice stitches.”'},
  {t:'“Thank you. There was a draught.”',s:'g2_ndl_joke',fx:{gran:4,mood:4},r:'“You see,” she says. The next shirt you fetch has the other sleeve shut, and she’s waiting behind the door to hear you.'}]},

// ---------- pencil lines ----------
{id:'g2_mark1',t:'Lines on the door frame',soft:1,day:[10,38],at:'kopi',h:[7,22],who:'gran',ask:'There is something on the frame of the kitchen door.',
 l:S=>[['*','On the frame of the kitchen door there are pencil lines, one above the other. Your name, and the years.'],['*','Three of them have a question mark.'],['gran',S.from=='away'?'Those years you didn’t come. So I guessed.':'Those years you said “later”. So I guessed.'],['gran','I was only wrong once. Two centimetres.']],
 c:[{t:'Stand against the frame.',s:'g2_mark_me',fx:{gran:5},r:'She needs a stool to reach. The new line is exactly where the last one was. She writes the year next to it anyway.',next:'g2_mark2',in:38},
  {t:'“And where are yours?”',s:'g2_mark_her',fx:{gran:4},r:'She points with her foot. On the other side, lower down: six lines, close together, and the newest is the lowest. “The floor is coming up,” she says.',next:'g2_mark2',in:38},
  {t:'“Lend me a rubber.”',s:'g2_mark_rub',fx:{gran:3},r:'You rub out two of the question marks. At the third she takes the rubber out of your hand. “Leave one,” she says.',next:'g2_mark2',in:38}]},
{id:'g2_mark2',t:'“Do me”',soft:1,day:[52,77],at:'kopi',h:[7,22],who:'gran',ask:'{gran} is standing very straight in the kitchen.',when:(S,h)=>h('g2_mark1')&&well(S,h),
 l:(S,h)=>[['*','She stands in the kitchen door with her heels against the wood. She has the pencil and a cookery book.'],['gran','Do me. Put the book flat, and don’t press on the hair.'],the(h,['g2_mark_her',['*','The seventh line comes out below the sixth. A finger’s width, a bit more.']],['g2_mark_rub',['*','Her line comes out a finger’s width below last year’s. Up on your side there’s still the one question mark.']],['g2_mark_me',['*','Her line comes out a finger’s width below last year’s, and a long way under yours.']]),['gran','Well?']],
 c:[{t:'“The same.”',s:'g2_mark_same',fx:{gran:4},r:'“Liar,” she says, very pleased. She writes the date herself, and it’s the right one.'},
  {t:'“One finger less.”',s:'g2_mark_less',fx:{gran:2},r:'She nods. “Then the top shelf is yours now,” she says, and starts to tell you what’s on it.'},
  {t:'“Wait. Put your slippers on.”',s:'g2_mark_slip',fx:{gran:4,mood:4},r:'Two centimetres better than last year. You both look at the line for a while, like people who have sold a car.'}]},

// ---------- what she doesn't eat ----------
{id:'g2_ubi',t:'Two pieces of tapioca',soft:1,day:[14,52],at:'kopi',h:[14,21],who:'gran',ask:'You have something warm in a paper bag.',
 l:()=>[['*','You’ve brought her steamed tapioca with coconut, still warm. A piece each.'],['*','She puts hers back on your plate.'],['gran','I’ve had mine.'],['me','When?'],['gran','Before I was seven.']],
 c:[{t:'“Every day?”',s:'g2_ubi_ask',fx:{gran:4},r:'“Until the war was over. Then there was rice, and my mother cooked too much of it, and nobody told her to stop.” She turns the plate a little. “We didn’t have the coconut.”'},
  {t:'Eat both pieces.',s:'g2_ubi_eat',fx:{hunger:20},r:'She watches you eat, and pushes the coconut over to your side. “Good that you like it,” she says. She means it.'},
  {t:'Put it away and fry her an egg.',s:'g2_ubi_egg',fx:{gran:6},r:'She eats all round the yolk first. “This,” she says, “I haven’t had mine of yet.”'}]},

// ---------- the serial ----------
{id:'g2_tv1',t:'Half past eight',soft:1,day:[8,32],at:'kopi',h:[20,23],who:'gran',ask:'Her serial is on.',
 l:()=>[['*','Half past eight. On the television a woman in a white blouse is crying on a staircase.'],['gran','That’s his sister. She doesn’t know it. The gardener knows.'],['gran','Sit. But no questions during.']],
 c:[{t:'“Who’s the one with the umbrella?”',s:'g2_tv_ask',fx:{gran:3,mood:3},r:'“Shh. The lawyer.” And half a minute later: “Which umbrella?” By then you’ve both missed the slap.',next:'g2_tv2',in:34},
  {t:'Watch it to the end.',s:'g2_tv_end',fx:{gran:5},r:'At the end the gardener opens his mouth, and the music starts. “Every evening,” she says. “Every evening he nearly tells them.”',next:'g2_tv2',in:34},
  {t:'Wash up, and listen from the kitchen.',s:'g2_tv_wash',fx:{gran:2},r:'From there it’s mostly doors. She shouts the important parts down to you.',next:'g2_tv2',in:34}]},
{id:'g2_tv2',t:'The gardener knows',soft:1,day:[42,76],at:'kopi',h:[20,23],who:'gran',ask:'Her serial is on.',when:(S,h)=>h('g2_tv1')&&well(S,h),
 l:(S,h)=>[['*','Half past eight. White blouse, staircase. They’re showing it again from the beginning.'],['gran','Now watch. There’s something wrong in that family.'],['*','Her hand is on your sleeve already, before the door opens.'],the(h,['g2_tv_ask',['gran','Who’s that, with the umbrella?']],['g2_tv_end',['gran','Look at the gardener. He wants to say something.']],['g2_tv_wash',['gran','Leave the plates. You haven’t seen any of this.']])],
 c:[{t:'“What do you think he knows?”',s:'g2_tv_new',fx:{gran:6},r:'“He’s her father,” she says at once. That isn’t what the gardener knows. It’s much better.'},
  {t:'“We’ve seen this one, {gran}.”',s:'g2_tv_told',fx:{gran:1},r:'“So?” she says. “I’ve seen you also.” She moves over and makes room.'},
  {t:'Jump when she jumps.',s:'g2_tv_jump',fx:{gran:4,mood:4},r:'The slap comes. You both jump. She pats your knee. “It’s only television,” she says.'}]},

// ---------- her pictures ----------
{id:'g2_pic1',t:'Fourteen pictures',soft:1,day:[14,42],at:'phone',h:[9,21],who:'gran',
 l:()=>[['*','Fourteen pictures from {gran}. Thirteen of them are her thumb.'],['*','The last one is soup, from very near.'],['gran','Can you see it?']],
 c:[{t:'“I can see a thumb.”',s:'g2_pic_thumb',fx:{gran:2,mood:4},r:'Another picture comes. It’s the other thumb.',next:'g2_pic2',in:32},
  {t:'“I’m coming.”',s:'g2_pic_come',fx:{gran:5},r:'Picture fifteen: two bowls. Picture sixteen: the thumb.',next:'g2_pic2',in:32},
  {t:'Send her a picture of your own lunch.',s:'g2_pic_lunch',fx:{gran:3},r:'She rings at once. “Where’s the green?” she says.',next:'g2_pic2',in:32}]},
{id:'g2_pic2',t:'A corner, a little crooked',soft:1,day:[48,77],at:'phone',h:[9,18],who:'gran',when:(S,h)=>h('g2_pic1')&&well(S,h),
 l:(S,h)=>[['*','One picture from {gran}. A street corner, a little crooked.'+(h('g2_pic_thumb')?' No thumb.':'')],['gran','Can you see it?'],['me','Yes. Where is that?'],['gran','That’s what I’m asking.']],
 c:[{t:'“Stay there. Send me the shop next to you.”',s:'g2_pic_shop',fx:{gran:5},r:'A shop with lamps. You know it, it’s two streets from the shop. When you get there she has bought a bulb, so that it looks planned.'},
  {t:'“Ask somebody to ring me.”',s:'g2_pic_ring',fx:{gran:2},r:'A boy rings. “Your grandmother says she isn’t lost,” he says. “She says you are.” He waits with her until you’re found.'},
  {t:'“What does it smell of?”',s:'g2_pic_smell',fx:{gran:5},r:'“Biscuits,” she writes. A minute later: “Ah.” When you come in she’s sitting there with a warm paper bag. She hasn’t opened it without you.'}]},

// ---------- what she did when she was young ----------
{id:'g2_bike',t:'She learned at night',soft:1,day:[16,60],at:'street',h:[8,19],who:'gran',when:well,
 l:()=>[['*','Somebody has left a bicycle against a wall. She puts one hand on the handlebar and looks up and down the street.'],['gran','I learned at night. Behind the houses.'],['me','Why at night?'],['gran','So that nobody could say I fell.']],
 c:[{t:'Hold the saddle for her.',s:'g2_bike_hold',fx:{gran:7,mood:5},r:'She sits on it. That’s all. Both her feet stay on the ground, and she rings the bell four times.'},
  {t:'“What colour was yours?”',s:'g2_bike_col',fx:{gran:4},r:'“Green. And it wasn’t mine, it was my brother’s. Every morning he asked who had moved the seat.”'},
  {t:'“Did you fall?”',s:'g2_bike_fall',fx:{gran:3},r:'She turns her elbow to the light. There’s a thin white line on it. You’ve known that elbow all your life.'}]},
{id:'g2_row1',t:'Cloth, gold, teeth',soft:1,day:[20,56],at:'street',h:[9,19],who:'gran',when:well,
 l:()=>[['*','She has come to walk a bit with you. She nods at every door in the row.'],['gran','Cloth. Gold. Teeth. Cloth. A man who mended fans. Gold.'],['*','What you see is two cafés, a shutter, and a shop for phone covers.'],['gran','You didn’t have to look for the teeth. You heard them.']],
 c:[{t:'“Again, please. I’ll write it down.”',s:'g2_row_write',fx:{gran:5},r:'She says it again, in the same order, faster. You write it on the back of a receipt. She checks the spelling of “fans”.',next:'g2_row2',in:34},
  {t:'“Who lived over the gold?”',s:'g2_row_gold',fx:{gran:4},r:'“Three sisters.” She walks on for a bit. “Two,” she says. “The small one went to Penang.”',next:'g2_row2',in:34},
  {t:'“That one is a phone shop, {gran}.”',s:'g2_row_now',r:'“Today,” she says, and gives it a nod as well.',next:'g2_row2',in:34}]},
{id:'g2_row2',t:'From left to right',soft:1,day:[79,87],who:'gran',lane:'gran',nap:1,when:(S,h)=>h('g2_row1')&&ill(S,h),
 l:(S,h)=>[['*','Her eyes are closed. One finger moves over the blanket, from left to right, and stops at every door.'],['gran','Cloth. Gold. Teeth.'],['*','The finger waits.'],the(h,['g2_row_write',['*','You still have the receipt. It has been through the wash once.']],['g2_row_gold',['gran','Who was it, over the gold? The small one.']],['g2_row_now',['gran','And one of them has phones.']]),...one(h,['g2_bike_col',['gran','And his bicycle in front. With the seat too low.']],['g2_bike_hold',['gran','And a bell. Four times.']],['g2_bike_fall',['*','Her other hand is on her elbow.']])],
 c:[{t:'“Cloth.”',fx:{gran:5},r:'The finger goes on. “A man who mended fans,” you say, both of you. “Gold,” she says, alone.'},
  {t:'“A hat shop?”',fx:{gran:5,mood:4},r:'She opens both eyes. “There was never a hat shop.” You get the whole street again, this time with house numbers.'},
  {t:'Wait.',fx:{gran:4},r:'It takes four minutes, by the clock on the wall. “Cloth,” she says.'}]},

// ---------- the picture, the feet, the fan ----------
{id:'g2_photo',t:'Only down to here',soft:1,day:[54,76],at:'kopi',h:[8,18],who:'gran',ask:'{gran} has put on her good blouse.',when:well,
 l:()=>[['*','The going-out blouse, a bit of powder, and she’s sitting very straight on a kitchen chair.'],['gran','Take one of me. Only down to here. It’s for the bus card.'],['*','Her bus card is on the fridge. It’s good for another three years.'],['gran','Not so near. Near is for doctors.']],
 c:[{t:'Take it properly, by the window.',s:'g2_photo_good',fx:{gran:5},r:'The third one. She holds the phone away from her and looks for a long time. “That one,” she says. “Put it where your mother can find it.”'},
  {t:'Say something that makes her laugh.',s:'g2_photo_laugh',fx:{gran:6,mood:4},r:'Shoulders up, eyes shut, all her teeth. “Not that one,” she says. In the evening she asks if you really deleted it. You didn’t. “Good.”'},
  {t:'“Now one with both of us.”',s:'g2_photo_two',fx:{gran:5,mood:3},r:'Your arm is too short. Half of your face, all of hers. The bus company won’t take it, she says, and she’d like two prints.'}]},
{id:'g2_nails',t:'Her feet have moved',soft:1,day:[36,74],at:'kopi',h:[18,22],who:'gran',ask:'There’s a basin of water on the kitchen floor.',when:well,
 l:()=>[['*','She has one foot in a basin and the nail scissors in her hand. The water stopped being warm some time ago.'],['gran','They’ve moved. They used to be nearer.']],
 c:[{t:'Fetch warm water and a towel. Do it for her.',s:'g2_nails_do',fx:{gran:8},r:'Ten toes, a quarter of an hour. She looks at the ceiling and tells you the price of prawns at three different stalls.'},
  {t:'“Who does this for you, normally?”',s:'g2_nails_who',fx:{gran:3},r:'“The lady from number nine.” You wait. “She lives with her son now,” she says. “Since October.” You go and look for the towel.'},
  {t:'“Tomorrow we’ll go where they have chairs for that.”',s:'g2_nails_shop',fx:{gran:4,money:-45,mood:4},r:'RM 45. She has never in her life sat so far back in a chair. At the end she asks the girl whether she has eaten.'}]},
{id:'g2_fan1',t:'You weren’t asleep',soft:1,day:[26,66],at:'kopi',h:[22,4],ask:'It’s late. {gran} has made up a bed for you upstairs.',do:'Stay the night above the shop',who:'me',lane:'gran',when:well,
 l:()=>[['*','It got too late to go home. You’re on the folding bed above the shop when the door opens by a hand’s width. You keep your eyes shut.'],['*','She turns the fan down one notch. She pulls the sheet over your foot.'],['*','Then nothing. She hasn’t gone.']],
 c:[{t:'Go on sleeping.',s:'g2_fan_sleep',fx:{gran:3},r:'She says something, very quietly. You only hear the end of it: “... and too thin.”',next:'g2_fan2',in:30},
  {t:'“I’m awake.”',s:'g2_fan_awake',fx:{gran:3},r:'“I’m only looking for the scissors,” she says. She goes out again without any scissors.',next:'g2_fan2',in:30},
  {t:'Push the foot out again.',s:'g2_fan_foot',fx:{gran:4,mood:4},r:'A sigh. The sheet comes back. The third time she holds on to your toes, so that they stay in.',next:'g2_fan2',in:30}]},
{id:'g2_fan2',t:'One notch down',soft:1,day:[79,87],h:[21,3],who:'gran',lane:'gran',nap:1,when:(S,h)=>h('g2_fan1')&&ill(S,h),
 l:(S,h)=>[['*',h('hosp')?'The ward is asleep. The fan over her bed is turned up too high.':'You look in on her. The fan is turned up too high.'],['*','You turn it down one notch. You pull the sheet over her foot.'],the(h,['g2_fan_awake',['gran','Are you looking for the scissors?']],['g2_fan_foot',['*','The foot comes out again.']],['g2_fan_sleep',['*','Then you stand there. She has got thin.']]),
  ...some(2,one(h,['g2_photo_two',['*','On the locker, against the water glass, stands half of your face and all of hers.']],['g2_photo_laugh',['*','On the locker stands the picture with all her teeth. She put it there herself.']],['g2_photo_good',['*','You think of the picture by the window, and where you’ve put it.']]),one(h,['g2_step_late',['gran','Is she late again?']],['g2_ubi_egg',['gran','I still haven’t had mine. Of the eggs.']],['g2_nails_do',['gran','Those are nice toenails. Who did those?']],['g2_pic_smell',['gran','It smells of biscuits.']]))],
 c:[{t:'Stay in the doorway for a bit.',fx:{gran:4},r:'Her eyes are shut. After a while she moves over by a hand’s width, towards the wall.'},
  {t:'“Go to sleep, {gran}.”',fx:{gran:3,mood:3},r:'“I am asleep,” she says. “Turn it up again.”'},
  {t:'Sit down on the floor by the bed.',fx:{gran:5},r:'Her hand comes down and finds your forehead, and checks it for fever. It’s normal. The hand stays.'}]}
];
