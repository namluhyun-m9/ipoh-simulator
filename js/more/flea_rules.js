// The Sunday flea market: who sells what, one line of history for each thing, and how each seller bargains. Only data and rules, no pictures: played in node by _flea-check.mjs.
// A thing: n name, w what it is really worth in RM, st how it is held, t what the seller says, b what the underside shows, d something to try [label, sound, line], more: further stories.
// pw: what a clever seller pretends it is worth (the thing is new), real: worth more than the seller knows.
const I=(n,w,st,t,b,o)=>({n,w,st,t,b,...o});
export const ITEMS={
 sign:I('shop sign',120,'both','Real gold leaf. The shop sold umbrellas.','On the back there is a second name, painted over. Two brothers, once.',{more:['It closed in a dry year.','The son sells phone covers now. Same business, if you think about it.']}),
 abacus:I('abacus',45,'both','It counted rice, credit, and who was lying.','One bead is newer than the others, and lighter.',{more:['The boss never looked at it. His fingers knew.','When the calculator came he checked it with this. The calculator was right. He was angry for a week.'],d:['Count on it','buttons','Forty-one. Or eleven. You were never taught.']}),
 palong:I('photo of a palong',15,'under','The long wooden thing is a palong. The water runs down, the tin stays behind.','In pencil: “Me, third from the left.” There are two men in the picture.',{more:['From far away it looked like a train that couldn’t decide.','The nice lakes you see from the highway? That is the hole.']}),
 stubs:I('bunch of cinema tickets',5,'under','The cinema is a car park now.','Eleven stubs. All Row K, all the same film.',{more:['Row K had a broken spring. You paid less and came out taller.','Eleven times. He liked the girl who tore the tickets.']}),
 biscuit:I('biscuit tin',25,'both','Every house had this tin. Never any biscuits in it.','Something slides inside.',{more:['Open it in front of a child and watch a heart break.','Buttons. It is always buttons.'],d:['Shake it','coin','Buttons.']}),
 tin:I('green pencil tin',0,'under','','',{}),
 tiffin:I('tiffin carrier',60,'hang','It left the house at eleven and came home at six, empty. That was the compliment.','A name is scratched into every layer, so nobody at work could swap the sambal.'),
 mug:I('enamel mug',12,'cup','A chip means it was used. Used means the coffee was good.','A ring of bare iron, worn by one table.'),
 rooster:I('rooster bowl',18,'under','Every rooster is painted by hand. This one was painted on a Friday.','A crack, mended so well that you feel it before you see it.'),
 iron:I('charcoal iron',70,'hang','The charcoal goes inside. One spark, and your school uniform had a window.','There is still ash in the corners.'),
 mould:I('biscuit mould',25,'under','For Raya. Six shapes, and everybody fights over the star.','Flour in the star. None in the others.'),
 lamp:I('kerosene lamp',40,'hang','For the nights the current went. We slept better, and told better lies.','The wick has been trimmed, as if for tonight.'),
 tray:I('wedding tray',20,'both','It carried tea to three brides. Two are still married. Not the tray’s fault.','Flowers on the front, soot on the back.'),
 lantern:I('railway lantern',90,'hang','Green, go. Red, stop. White, the tea is ready.','A number is stamped in the brass, and under it, by hand: “NOT THIS ONE”.',{d:['Turn the glass','switch','“Red. Now the whole street has to stop.”']}),
 ticket:I('train ticket',6,'under','Ipoh to Taiping, third class. A little piece of card, and you owned a window.','It was never punched. Somebody stayed.'),
 watch:I('pocket watch',110,'under','Set every morning by the station clock. So it was often late, but officially.','“For 25 years of mornings.”',{d:['Wind it','switch','“It goes for eleven minutes. Then it remembers its age.”']}),
 whistle:I('guard’s whistle',18,'under','One long, the train leaves. Two short, wait for the man with the durians.','Teeth marks.',{d:['Blow it','whistle','“Careful. Somewhere a train just left.”']}),
 times:I('railway timetable',12,'under','1958. A beautiful book. Every time in it is a hope.','One train is underlined again and again, until the paper tore.'),
 bell:I('station bell',55,'under','My father rang it for the last call. My mother was always late. That is how they met.','The clapper is a bolt from a wagon.',{d:['Ring it','bell_school','Three people just looked for their luggage.']}),
 phone:I('black telephone',95,'both','Heavy, black, original. When you put it down angry, the whole house knew.','Under the dial, a paper with a number. Four digits.',{d:['Dial it','buttons','“Nobody answers. It’s 1965 over there.”']}),
 camera:I('film camera',120,'under','From a wedding photographer. He never cut off a head. One groom, maybe.','The counter says twelve. There is still a film inside.',{d:['Click it','camera','“Nice. That was my knee.”']}),
 croc:I('tin crocodile',6,'under','Tin money, boss. They made it like a crocodile, three hundred years ago. The museum is calling me.','A line round the belly where the mould closed. And a hole for a key ring.',{pw:70,fake:'the key ring'}),
 kopi:I('kopi sign',15,'both','Kopi, ten sen. The shop is gone, the price is gone, only I am left.','The rust comes off on your thumb. It is brown paint.',{pw:60,fake:'the rust'}),
 notes:I('banana money',8,'under','From the war. In the beginning it bought a chicken. In the end, a suitcase of it bought an egg.','Bananas on one side. On the other, a child’s sums, all wrong.'),
 tape:I('mixed tape',10,'under','Side A, love songs. Side B, also love songs, but angry.','“For Linda”, crossed out. “For Susan”, crossed out.'),
 typer:I('typewriter',150,'both','From a lawyer’s clerk. The E is worn flat. That is how many letters.','A dry ribbon. The last word on it is “regret”.',{d:['Type on it','typing','It writes everything except E.']}),
 bangle:I('green bangle',30,'under','Glass, I think. She wore it to the market.','It is cold, and it stays cold. Glass would be warm by now.',{real:400}),
 sewing:I('sewing box',30,'both','She fixed everything. Trousers, curtains, once my school report.','Under the thread, a row of needles, by size.'),
 sarong:I('batik sarong',25,'under','She wore it the year the river came into the kitchen.','A brown line runs across it. That is how high it came.'),
 radio:I('transistor radio',45,'both','She answered it back. Thirty years. She won most of the arguments.','A piece of tape marks one station.',{d:['Turn the knob','switch','“Only noise now. She would still have answered.”']}),
 recipes:I('recipe book',15,'under','Her recipes. It never says how much. It says “enough”.','The last page: “If you are reading this, you are hungry. Good.”'),
 mirror:I('hand mirror',20,'under','She looked in it before she opened the door. Even for the gas man.','A lipstick mark in the corner. Very old, very red.'),
 marbles:I('jar of marbles',8,'under','61 pieces. I counted. Twice.','Sixty. You counted once.'),
 gasing:I('spinning top',14,'under','Champion of this road, 1971. The top, not me.','The nail is worn to one side. It won leaning.'),
 dacing:I('weighing stick',35,'hang','From before the kilo. One kati, one tahil, one argument.','A second mark, filed next to the first. The seller’s kati.'),
 lock:I('brass padlock',15,'under','The key is lost. That is why it is safe.','It isn’t locked.'),
 clogs:I('pair of wooden clogs',12,'under','On a cement floor, at six in the morning, you knew who was awake.','The left one is thinner. She was always turning round.',{d:['Knock them','knock','A window opens somewhere.']}),
 congkak:I('congkak board',40,'both','Sixteen holes. My sister cheats in all of them.','Tally marks on the bottom. Two names, and one of them is losing.'),
 vilakku:I('brass oil lamp',65,'both','It has seen forty Deepavalis. And one small fire.','The base is flat on one side. It has been a hammer too.'),
 kudam:I('brass water pot',50,'both','You carried it on the hip. That is why my mother had one strong side.','A dent, exactly the shape of a hip.'),
 record:I('film record',15,'under','You never saw the film. But you know the tree they danced around.','A scratch on song three.'),
 stone:I('grinding stone',45,'both','Eleven kilos. Breakfast was made of this and shouting.','The middle is hollow. That is forty years of rice.'),
 alarm:I('alarm clock',25,'under','Two bells. It wakes you, then the neighbours, and then they wake you.','One of the bells is from a bicycle.',{d:['Let it ring','bell_bike','Everybody on the pavement checks a phone.']}),
 ball:I('cricket ball',10,'under','Signed by the whole team. Then the rain signed it.','One name is still clear. It says “Extra”.')};
for(const k in ITEMS)ITEMS[k].id=k;
const an=n=>/^[aeiou]/.test(n)?'an ':'a ',the=i=>$c(["the ",0],i.n);export{an,the};
// at: [side of the road, metres along it]. y: 1 = on a table, 0 = on a cloth on the ground
export const SELLERS={
 kwong:{n:'Uncle Kwong',as:'the man with the magnifying glass',l:{g:'m',e:'c',a:'o',outfit:'shirt'},age:74,k:'story',at:[-1,7],y:0,cloth:0x7a2f2a,umb:0x2f5f4a,items:['sign','palong','abacus','stubs','biscuit','tin'],
  hi:['Look with the eyes first.','Everything here belonged to somebody. Some of them still come.'],wait:'First you listen. Then you ask me that.',ask:a=> $t`${a}. It was more, but you listened.`,low:'You are buying a number. I am selling a thing.',no:'Not today. Put it down like you found it.',ok:'Good. Now it is yours to talk about.',sold:'He folds it into a newspaper from last Sunday.',call:'You didn’t hear the end of it.'},
 som:{n:'Mak Cik Som',as:'the woman behind the enamel',l:{g:'f',e:'m',a:'o',outfit:'kurung'},age:66,k:'gift',at:[-1,17],y:1,cloth:0x2f6f86,umb:0xd9632a,items:['tiffin','mug','rooster','iron','mould','lamp','tray'],
  hi:['Touch, touch. If it breaks, it was already broken.','Hold it. Enamel you must hold.'],ask:a=> $t`${a}. One price, for everybody. Even for my son, and he complains also.`,gifts:['No. But I give you a spoon.','Still no. Two spoons.','Now you have two spoons and nothing to put them in.'],ok:'Use it, ya. Don’t put it in a cupboard to look at you.',sold:'She wraps it twice and ties it with raffia.',call:'Eh, your spoon!'},
 raj:{n:'Mr Selvaraj',as:'the man in the railway cap',l:{g:'m',e:'i',a:'o',outfit:'shirt'},age:71,k:'half',at:[-1,28],y:1,cloth:0x2f4a38,umb:0x24364f,items:['lantern','ticket','watch','whistle','times','bell'],
  hi:['Good morning. You are on time. It’s a compliment.','Twenty-nine years on the railway. I still wake up for the night mail.'],ask:a=> $t`${a}, my friend.`,low:'That is not a number. That is weather.',half:a=> $t`We meet at ${a}. Halfway. It’s only mathematics.`,no:'That train has left.',ok:'Thank you. Mind the gap.',sold:'He writes you a receipt, with the time on it.',call:''},
 boon:{n:'Ah Boon',as:'the boy with the sunglasses',l:{g:'m',e:'c',a:'y',outfit:'tee'},age:26,k:'bluff',at:[1,11],y:1,cloth:0x23242a,umb:0xc9302c,items:['phone','camera','croc','kopi','notes','tape','typer'],
  hi:['Boss! Museum quality. The museum also bargains.','Boss, today is a good day. I can feel it in your wallet.'],ask:a=> $t`For you, ${a}. I am losing money, but look at your face.`,moan:['Boss. Boss. I have a mother.','You are killing me on a Sunday. My mother goes to church. She will hear.','I need to sit down. I am sitting down. I need to lie down.'],call:a=> $t`Okay, okay! ${a}! Come back! My mother can eat less!`,no:'Lower than that I must sell it to my enemy.',ok:'Take it, take it, before I cry.',sold:'He is already looking for the next one.',caught:a=> $t`Shh. Shh! Okay. ${a}. And you never saw your thumb.`},
 mooi:{n:'Miss Mooi',as:'the woman with her mother’s things',l:{g:'f',e:'c',a:'m',outfit:'tee'},age:47,k:'lost',at:[1,21],y:0,cloth:0xd8c7a6,umb:0x8fb0b8,items:['bangle','sewing','sarong','radio','recipes','mirror'],
  hi:['It’s my mother’s house. I mean, it was in her house.','I don’t know what anything costs. I only know where it stood.'],ask:()=>'I don’t know. You say, lah. How much is fair?',ok:'Okay. She would have liked you. She would have asked if you’ve eaten.',sold:'She holds it a second longer than she needs to.',call:''},
 ham:{n:'Pak Hamzah',as:'the man asleep in the chair',l:{g:'m',e:'m',a:'o',outfit:'shirt'},age:70,k:'asleep',at:[1,31],y:0,cloth:0x4a5a3a,umb:0xb98a56,items:['marbles','gasing','dacing','lock','clogs','congkak'],hi:['Mmh.','Hrrm.'],ask:a=>`${a}`,ok:'Mmh.',sold:'The coins are loud in the empty milk tin. He does not move.',call:''},
 rani:{n:'Aunty Rani',as:'the couple with the brass',l:{g:'f',e:'i',a:'o',outfit:'sari'},age:63,k:'two',at:[-1,39],y:0,cloth:0x8a3a5a,umb:0xe2b23c,items:['vilakku','kudam','record','stone','alarm','ball'],him:{n:'Uncle Kuppu',l:{g:'m',e:'i',a:'o',outfit:'tee',variant:1},age:66},
  hi:['Don’t look at him. Look at me. I do the money.','Come, come. He carries, I talk.'],ask:a=> $t`${a}. Ask him and he’ll give you his shirt.`,him_:a=> $t`Psst. ${a}. Quick, before she turns round.`,told:a=> $t`He said WHAT? ${a}, then. And he walks home.`,low:a=> $t`${a}. That is me being nice. Enjoy it.`,no:'My ears are closed.',ok:'Good. Carry it with the back straight.',sold:'She counts it. She counts it again, looking at him.',call:''}};
for(const k in SELLERS)SELLERS[k].id=k;
export const RM=v=>$c(["RM ",0],Number.isInteger(v)?v:v.toFixed(2));
const {round,max,min,ceil}=Math;export const nice=v=>v<20?max(1,round(v)):v<100?round(v/5)*5:round(v/10)*10;
// what makes a price today: late (they want to go home), rain, being known for fair play, being known for the other thing
export const mood=c=>(c.late?.8:1)*(c.rain?.85:1)*(c.like>0?.92:c.like<0?1.25:1)*(c.thief?1.5:1);
export const fresh=()=>({ask:null,n:0,told:0,turned:0,who:'',end:0,off:0,gift:0,walk:0,exposed:0});
const base=i=>i.pw||i.w;
// what the player can say now: [{k, v, t}], best known first. The stage adds: put it back, turn it over, try it
export function options(s,i,q,c){const O=[],f=mood(c),w=base(i)*f,offer=(...r)=>{for(const x of r){const v=nice(q.ask*x);if(v<q.ask&&!O.some(o=>o.v==v))O.push({k:'offer',v,t: $t`“${RM(v)}?”`})}},pay=()=>O.push({k:'pay',v:q.ask,t: $t`Pay ${RM(q.ask)}`});if(q.off)return O;
 if(s.k=='lost'){if(q.ask==null)return[{k:'price',t:'“How much?”'}];if(c.like<0)return[{k:'pay',v:q.ask,t: $t`Pay ${RM(q.ask)}`}];if(i.real){O.push({k:'pay',v:5,t:'“Five ringgit?”'},{k:'pay',v:nice(i.w),t: $t`“${RM(nice(i.w))}?”`});if(q.turned)O.push({k:'tell',t:'“This isn’t glass. Don’t sell it.”'});return O}for(const x of[.3,1,1.4]){const v=nice(i.w*x);O.push({k:'pay',v,t: $t`“${RM(v)}?”`})}return O}
 if(s.k=='asleep'){const v=nice(i.w);return[{k:'pay',v,t: $t`Put ${RM(v)} in the tin`},{k:'pay',v:nice(i.w/2),t: $t`Put ${RM(nice(i.w/2))} in the tin`},{k:'pay',v:0,t:'Just take it'}]}
 if(s.k=='two'){if(q.ask!=null)pay();if(q.who!='her')O.push({k:'price',who:'her',t:'Ask her'});if(q.who!='him'&&!q.told)O.push({k:'price',who:'him',t:'Ask him'});if(q.who=='her'&&q.him&&!q.told)O.push({k:'told',t: $t`“He said ${RM(q.him)}.”`});else if(q.who=='her'&&!q.end)offer(.7);return O}
 if(q.ask==null){if(!q.said||q.told)O.push({k:'price',t:'“How much?”'});if(s.k=='story'&&q.told<3)O.push({k:'more',t:'“What is it?”'});return O}
 pay();if(s.k=='story'){if(q.told<3)O.push({k:'more',t:'“And then?”'});offer(.75,.4);return O}
 if(s.k=='bluff'&&i.fake&&q.turned&&!q.exposed)O.push({k:'expose',t: $t`“And ${i.fake}?”`});if(!q.end)offer(...(s.k=='bluff'?[.6,.3]:s.k=='half'?[.7,.5,.3]:[.65,.35]));return O}
// one thing said. Changes q; returns {t: the answer, who: 'him' or nobody, sold: price, gift, off, act: gesture}
export function say(s,i,q,o,c){const f=mood(c),w=base(i)*f,sold=(v,x)=>({sold:v,t:s.ok,...x});
 if(o.k=='pay'){if(s.k=='two'&&q.who=='him')return sold(o.v,{t:'Go, go. You were never here.',who:'him',peace:-1});if(s.k=='lost')return sold(o.v,o.v<i.w*.6?{t:i.real?'Five. Okay. It’s only glass.':'Oh. Okay. If you think so.'}:o.v>i.w*1.2?{t:'So much? No, no. Okay. But then take a bag.'}:{});return sold(o.v,s.k=='asleep'?{t:o.v?s.ok:'',short:max(0,nice(i.w)-o.v)}:{})}
 if(o.k=='tell')return{t:'Not glass? She told everybody it was glass. For thirty years. That woman.',keep:1,act:'take'};
 if(o.k=='price'){if(s.k=='story'){if(!q.told){q.said=1;return{t:s.wait}}q.ask=nice(w*(1.55-.2*q.told));return{t:s.ask(RM(q.ask))}}
  if(s.k=='two'){if(o.who=='him'){q.who='him';q.ask=q.him=nice(w*.8);return{t:s.him_(RM(q.ask)),who:'him'}}q.who='her';q.ask=q.her??(q.her=nice(w*1.45));return{t:s.ask(RM(q.ask))}}
  if(s.k=='lost'&&c.like<0){q.ask=nice((i.real||i.w)*1.6);return{t: $t`${RM(q.ask)}. I look everything up now.`}}
  q.ask=nice(s.k=='gift'?i.w*(c.thief?1.5:1):w*({half:1.4,bluff:3}[s.k]||1));return{t:s.ask(s.k=='lost'?0:RM(q.ask))}}
 if(o.k=='more'){const t=(q.told?i.more?.[q.told-1]:i.t)||'That’s all I know. The rest is dust.';q.told++;if(q.ask!=null)q.ask=min(q.ask,nice(w*(1.55-.2*q.told)));return{t,story:1,act:'point'}}
 if(o.k=='told'){q.told=1;q.ask=q.her=nice(w);q.end=1;return{t:s.told(RM(q.ask)),peace:-2,act:'point'}}
 if(o.k=='expose'){q.exposed=1;q.ask=nice(i.w*1.3);q.end=1;return{t:s.caught(RM(q.ask))}}
 // an offer
 const v=o.v;q.n++;
 if(s.k=='gift'){const n=min(q.n,3)-1;if(q.n<3)q.gift=q.n;return{t:s.gifts[n],gift:q.n<3}}
 if(s.k=='story'){if(v>=.7*w&&q.told>1)return sold(v);if(v<w*.62){q.off=1;return{t:s.no,off:1}}return{t:q.told>2?'No. But you may hold it a little longer.':s.low}}
 if(s.k=='half'){if(v<q.ask*.45)return{t:s.low};q.ask=nice((q.ask+v)/2);q.end=1;return{t:s.half(RM(q.ask))}}
 if(s.k=='two'){q.ask=q.her=nice(w*1.25);q.end=1;return{t:s.low(RM(q.ask))}}
 if(s.k=='bluff'){const lo=base(i)*f*.85;if(v>=lo&&v>=q.ask*.4)return sold(v);if(q.n>3){q.end=1;return{t:s.no}}q.ask=max(nice(lo),nice(q.ask*.85));return{t:s.moan[q.n-1]+ $t` ${RM(q.ask)}.`,act:'wave'}}
 return{t:s.no||'No.'}}
// the player put the thing back and walks away: does the seller call? Returns the line and lowers the price
export function away(s,i,q,c){if(q.ask==null||q.off||q.end&&s.k!='bluff'||q.exposed)return'';if(s.k=='bluff'){if(q.walk>2)return'';const lo=nice(base(i)*mood(c)*.85),a=max(lo,nice(q.ask*.7));if(a>=q.ask)return'';q.walk++;q.ask=a;return s.call(RM(a))}
 if(s.k=='story'&&q.told<3&&!q.walk){q.walk=1;return s.call}if(s.k=='gift'&&q.gift&&!q.walk){q.walk=1;return s.call}
 if(s.k=='two'&&q.who!='him'&&!q.told&&!q.walk){q.walk=1;q.who='him';q.ask=q.him=nice(base(i)*mood(c)*.8);return$c(["him:",0],s.him_(RM(q.ask)))}return''}
