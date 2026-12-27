// Friends and love (letters lv). Kah Mun, Kugan, Kelvin, Wani, the table with Aisyah, Remy from the big city, half an umbrella, a neighbour with questions.
// Kah Mun hangs on the seeds of the big moment "rain" (share, lendum). Fasting month (day 36 to 65): whoever eats in these scenes eats after sunset.
const KM={kahmun:{n:'Kah Mun',l:{g:'f',e:'c',a:'y',wear:1,seed:.71}}},
 RE={remy:{n:'Remy',l:{g:'m',e:'c',a:'y',outfit:'shirt'}}},
 AU={lv_aunt:{n:'Aunty Soh Eng',l:{g:'f',e:'c',a:'o',outfit:'office',hair:1}}},
 STAD=[3458.4,-1276.1],SONG=[1214.6,201.5],TRAIN=[104,44],LAKE=[1912.5,-3293],RIVER=[806,-690],LI=[333.3,442.2];

// Two at once: the name you told her in lv_two, 'nobody' when you did not know (js/road/love2.js keeps the same lines). free = a yes is still yours to say
const WITH=[['lv_hand','Kah Mun'],['lv_j_ear','Joan'],['lv_kg_hand','Kugan'],['lv_kv_next','Kelvin']],
 chosen=h=>{const L=WITH.filter(q=>h(q[0])&&h(q[0])<=h('lv_two'));return h('lv_two_a')?L[0][1]:h('lv_two_b')?L[1][1]:h('lv_two_none')?'nobody':h('lv_only')&&!h('lv_km_friend')?'Kah Mun':''},
 elsewhere=(h,me)=>{const c=chosen(h);return c&&c!='nobody'&&c!=me?c:''},free=(h,me)=>(!chosen(h)||chosen(h)==me)&&!['lv_km_yes','lv_kg_kiss','lv_kv_kiss','lv_j_yes'].some(k=>h(k));

// Kugan is in town from Friday evening to Sunday evening: wd(S,5,6) = Saturday or Sunday (0 is Monday). sun = a scene waits until Sunday and no longer. What does not fit this weekend waits for the next (again, soon: js/road.js)
const wd=(S,...d)=>d.includes((S.day-1)%7),sun=S=>7-(S.day-1)%7;

// two places of their own: her mother's car (js/sets/night.js, nt_car) and the boat (js/sets/chapters.js, ch_boat). H = a hand on something, in the metres of the set: place of the palm, where fingers and thumb point, how closed
const H=(x,y,z,f,u,c)=>({p:{x,y,z},f,u,c}),WHEEL=s=>H(.36+s*.17,.83,-.51,[-s*.2,.45,-.9],[-s*.3,.9,.3],.8),HERS=H(0,.592,.03,[0,.05,-1],[-1,.1,0],.22),
 car={in:'nt_car',waits:1,do:'Get into the car with Kah Mun',stage:{me:[-.36,.02,Math.PI,'sit'],kahmun:[.36,.02,Math.PI,'sit']},first:'front',prep:c=>{const k=c.A.kahmun;k.over='place';k.hands={L:WHEEL(-1),R:WHEEL(1)}},
  cam:{front:[[.16,1.30,-2.15],[0,1.02,0],40,[.06,1.24,-1.85],[0,1.02,0],14],back:[[-.04,1.20,1.02],[.05,1.02,-4],58,[-.02,1.22,.92],[.05,1.12,-4],14],her:[[.10,1.19,-.72],[.35,1.13,.06],44],hand:[[-.20,1.02,-.44],[.0,.62,.0],38,[-.16,.99,-.40],[.0,.62,.0],9]}},
 OAR=(s,q)=>H(s*(q?.24:.17),q?.685:.705,.40,[s*.5,0,.86],[-s*.8,.1,.5],.8),
 boat={in:'ch_boat',waits:1,do:'Get into the boat with Kah Mun',stage:{me:[.26,-.04,0,'sit'],kahmun:[-.26,-.04,0,'sit']},first:'wide',prep:c=>{for(const[p,s,k]of[[c.P,1,'R'],[c.A.kahmun,-1,'L']]){p.over='place';p.hands={[k]:OAR(s),[k=='R'?'L':'R']:OAR(s,1)}}},
  cam:{wide:[[2.3,1.45,3.5],[0,.75,0],42,[1.7,1.35,3.7],[0,.78,0],15],back:[[-.15,1.75,-2.5],[1.1,.95,12],46,[.05,1.65,-2.2],[1.4,.95,12],14],her:[[.42,1.22,1.22],[-.24,1.10,0],40],both:[[.25,1.28,1.95],[0,1.02,0],36,[.12,1.25,1.8],[0,1.03,0],12]}};

export default [
// ---------- Kah Mun ----------
{id:'lv_screen',t:'A cracked screen',day:[5,30],at:'mall',h:[10,21],who:'kahmun',lane:'love',cast:KM,
 l:()=>[['*','Your phone met the floor of the car park. It still works, if you read around the crack.'],['kahmun','Wah. Who won, you or the floor?'],['kahmun','Twenty minutes. Only the glass is broken. Inside it’s fine.'],['kahmun','Case or no case? Be honest. I’ve seen how you hold things.']],
 c:[{t:'“You choose one.”',s:'lv_case',fx:{money:-15,mood:4},r:'She takes a yellow one with a duck on it and puts it on before you can look. “Now nobody will steal it.” Her number is on the receipt, for emergencies.',next:'lv_coupon',in:8},
  {t:'“Plain black, please.”',s:'lv_black',fx:{money:-15},r:'“Very serious,” she says to the till. “Somebody has a serious pocket.” She writes her number on the receipt, in case the pocket has a question.',next:'lv_coupon',in:8},
  {t:'“No case. I’ll be careful.”',s:'lv_careful',fx:{social:3},r:'“See you next week, then.” She writes her number on the receipt and underlines it.',next:'lv_coupon',in:8}]},

{id:'lv_coupon',t:'A coupon for two',at:'phone',h:[9,22],who:'kahmun',lane:'love',cast:KM,
 l:(S,has)=>[['kahmun','it’s kah mun. phone shop. '+(has('lv_careful')?'is the screen still alive':'how is the '+(has('lv_black')?'serious pocket':'duck'))],['kahmun','i have a coupon. noodles for two. i am one'],['kahmun','lunch? you don’t have to talk, i can do both sides']],
 c:[{t:'“Yes. Tell me where.”',fx:{mood:4},r:'She sends a map, a photo of the noodles, and then the same map again.',next:'lv_hor',in:2},
  {t:'“This week is full. Another time?”',s:'lv_later',r:'“can,” she writes. Two hours later: “went with my mother. she sent back the chair”'},
  {t:'Read it and don’t answer.',s:'lv_later',r:'Nothing more comes. That evening the phone shop’s page has a photo of two bowls and somebody’s mother.'}]},

{id:'lv_hor',t:'Noodles for two',stay:2,at:'eat',h:[11.5,14.5],who:'kahmun',lane:'love',cast:KM,ask:'Kah Mun asked: noodles, lunchtime',
 l:()=>[['*','She got there before you and has both hands flat on the table, so that nobody takes it.'],['kahmun','I ordered. If you don’t like it, I’ll eat both and we stay friends.'],['*','The man at the till turns the coupon over. It ended in 2024.'],['kahmun','Boss, your noodles are older than that. Can or not?']],
 c:[{t:'Pay for both, quickly.',s:'lv_paid',fx:{money:-22,hunger:35,mood:4},r:'“Eh!” She’s cross for one spoon. Then all her fishballs move into your bowl.'},
  {t:'“Half half.”',s:'lv_half',fx:{money:-11,hunger:35,mood:4},r:'She pays her half in coins, out of a sock. A clean sock, she says. There’s a story about it, and it lasts until the tea is cold.'},
  {t:'Let her bargain.',s:'lv_bargain',fx:{money:-10,hunger:35,mood:6},r:'It takes six minutes. You get two ringgit off and a free barley drink, and the whole shop says goodbye to her by name.'}]},

{id:'lv_hormiss',t:'The other half',day:[14,45],at:'phone',h:[14,23],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('miss_lv_hor'),
 l:()=>[['kahmun','i ate your half'],['kahmun','it was the better half'],['kahmun','next time tell me lah. then i wear ugly shoes and eat faster']],
 c:[{t:'“I forgot. That’s the truth.”',s:'lv_sorry',r:'“ok. truth is cheaper than flowers,” she writes. That’s the end of it.'},
  {t:'“Something came up with {gran}.”',r:'She asks at once if {gran} is all right, and which hospital, and whether she likes oranges. If it wasn’t true, you’ll be thinking about the oranges.'},
  {t:'Send her a photo of noodles.',s:'lv_sorry',r:'She sends back one fishball. You’re even.'}]},

{id:'lv_case2',t:'What is that bird?',day:[24,44],at:'kopi',h:[7,22],who:'gran',lane:'love',when:(S,has)=>has('lv_case'),
 l:()=>[['gran','What is that on your telephone?'],['*','You tell her it’s a duck.'],['gran','I can see it’s a duck. Who chose it?']],
 c:[{t:'“Somebody who sells phones.”',s:'lv_duck_open',fx:{gran:3},r:'She turns the phone over twice. “A person who chooses a duck isn’t stingy,” she says, and gives it back with both hands.'},
  {t:'“Nobody. It was cheap.”',s:'lv_duck_shut',r:'She peels an orange and gives you the smaller half. That’s what a lie costs here.'},
  {t:'“Do you want one too?”',s:'lv_duck_two',fx:{money:-15,gran:5},r:'She says no for two days. On the third day she asks if it comes in brown.'}]},

{id:'lv_supper',t:'Supper after ten',day:[46,58],at:'eat',h:[22,2],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('share','lendum'),ask:'Kah Mun asked: supper, late',
 l:(S,has)=>[['kahmun','You took so long that I ate yours. So I ordered yours again.'],['kahmun',has('miss_lv_hor')?(has('lv_sorry')?'And this time you came. I nearly wore the ugly shoes.':'This time you came. Good. Sit before I say something nice.'):has('lv_paid')?'Tonight I pay. Last time you were too fast.':has('lv_half')?'Half half, yes? I brought the sock.':has('lv_bargain')?'Here I don’t bargain. This uncle is stronger than me.':has('lv_later')?'You remember my coupon? The noodles remember you.':'My umbrella count is zero. My supper count is very good.'],['*','Then she says nothing for a whole roti.'],['kahmun','You can ask me why I’m quiet. People usually celebrate.']],
 c:[{t:'“Why are you quiet?”',s:'lv_asked',fx:{hunger:25,money:-9,mood:4},r:'“There’s a paper in my bag,” she says. “Not today. Today I only wanted somebody to know there’s a paper.”',next:'lv_drive',in:4},
  {t:'Push the last piece over to her.',s:'lv_piece',fx:{hunger:20,money:-9,mood:5},r:'She tears it in two. The halves aren’t equal, and she gives you the big one without a word.',next:'lv_drive',in:4},
  {t:'“Let’s go somewhere. Nowhere.”',s:'lv_nowhere',need:['dare',55],fx:{hunger:20,money:-9,mood:6},r:'“Now?” She has her bag already. Then she looks at the clock and puts it down. “Not tonight, my mother has the car. Keep the idea. Don’t give it to anybody.”',next:'lv_drive',in:2},
  {t:'“It’s late. I should go home.”',fx:{hunger:20,money:-9},r:'“Go, go. {gran} counts the stairs, I’m sure.” She stays with her tea and a quarrel at the next table that she’s enjoying.'}]},

{id:'lv_drive',t:'Driving nowhere',at:'street',h:[20,1],who:'kahmun',lane:'love',cast:KM,ask:'Kah Mun has her mother’s car tonight',...car,
 l:(S,has)=>[['*','Her mother’s car smells of oranges and has one working speaker.',{cam:'front'}],['kahmun',has('lv_nowhere')?'You wanted nowhere. I know a very good one.':has('lv_piece')?'You gave me your last piece. So you get my best road.':'Left or right? Don’t think.',{cam:'her'}],['*','Past the last traffic light she stops and turns off the lamps. The hills are where there are no stars.',{cam:'back',run:c=>{c.room.scene.userData.lampsOff=1}}],['kahmun','I come here on days when I’ve said sorry to forty customers.',{cam:'her'}],['*','Her hand lies between the seats, open.',{cam:'hand',run:c=>{c.A.kahmun.hands={L:HERS}}}]],
 c:[{t:'Take her hand.',cam:'hand',act:c=>{c.P.over='place';c.P.hands={R:H(0,.628,.03,[.1,-.05,-1],[-1,-.1,0],.45)};c.A.kahmun.hands={L:{...HERS,c:.45}};c.lookAt(c.A.kahmun,{x:.36,y:1.15,z:-9})},s:'lv_hand',fx:{mood:10},r:'She looks straight ahead, very carefully, at nothing. “Okay,” she says after a while. “Okay, okay.”',next:'lv_sgp',in:5},
  {t:'Turn up the one speaker.',cam:'front',act:c=>{c.gesture(c.P,'give',{at:{x:-.08,y:.63,z:-.60},seconds:2.4})},s:'lv_speaker',fx:{mood:6},r:'It’s an old song. She knows every word except the chorus. On the way back all the lights are green, and she’s annoyed about it.',next:'lv_sgp',in:5},
  {t:'“I like this. Being your friend.”',s:'lv_km_friend',fx:{mood:5},r:'“Good,” she says. It takes her two streets. Then she kicks off her shoes under the pedals. “Good. For friends I don’t need to be tall.”',next:'lv_sgp',in:6}]},

{id:'lv_sgp',t:'The paper in her bag',at:'mall',h:[10,21.5],who:'kahmun',lane:'love',cast:KM,
 l:(S,has)=>[['kahmun','Here. Read. Phone company, Singapore. My own desk. My own chair.'],['*','The paper has been folded so often that it opens by itself.'],['kahmun',has('lv_asked')?'You asked, at supper. This is the why.':'I can do the sum. The money is good. It’s the other sum I can’t do.'],['kahmun',has('lv_hand')?'And now there’s you. Terrible timing. I’d like to complain to somebody.':has('lv_speaker')?'There’s no music in here, so you have to say something.':'So you say something. Everybody else will only shout.']],
 c:[{t:'“Go. I’ll learn the bus times.”',s:'lv_go',fx:{mood:-3},r:'“It’s eight hours,” she says. “You’ll learn them very well.” She smooths the paper flat on the glass.',next:'lv_mother',in:4},
  {t:'“I’d like you to stay.”',s:'lv_staykm',fx:{mood:2},r:'She nods several times. “Nobody has said that,” she says. “They all said congratulations.”',next:'lv_mother',in:4},
  {t:'“What would you do if nobody was watching?”',s:'lv_watch',r:'She opens her mouth, and a man asks about a charger. She sells him three. When he’s gone she’s still thinking.',next:'lv_mother',in:4},
  {t:'“I don’t know either.”',s:'lv_dunno',r:'“Good. Then we’re two.” The paper goes back into the bag, under the lunch box.',next:'lv_mother',in:4}]},

{id:'lv_intro',t:'Three questions and an egg',day:[47,64],at:'kopi',h:[8,18],who:'gran',lane:'love',cast:KM,when:(S,has)=>has('share','lendum'),
 l:(S,has)=>[['*','Kah Mun stands in the door of the shop with a bag of oranges and your charger.'],['gran',has('lv_duck_open')?'You’re the duck.':has('lv_duck_shut')?'So this is nobody.':has('lv_duck_two')?'Mine is brown. Sit.':'Who is this? In or out, the heat comes in.'],['kahmun','Kah Mun. I sell phones. I also repair them, but I’m better at selling.'],['gran','What do they pay you? Does your mother cook? Can you carry a tray?'],['kahmun','Not enough. Too much. One tray, yes.']],
 c:[{t:'“This is my friend.”',s:'lv_intro_fr',fx:{gran:3},r:'“Friend,” says {gran}, and puts a soft-boiled egg in front of her. You’ve had friends here before. They got toast.'},
  {t:'“This is Kah Mun.”',s:'lv_intro_name',fx:{gran:4,mood:3},r:'You leave the sentence there. {gran} listens to how short it is. Then she boils an egg.'},
  {t:'Leave them to it and wash the cups.',s:'lv_intro_cups',fx:{gran:3},r:'When you come back they’re quarrelling about the price of eggs. One has been eaten. It’s going well.'}]},

{id:'lv_gran_km',t:'The loud one',day:[68,77],at:'kopi',h:[8,20],who:'gran',lane:'love',cast:KM,when:(S,has)=>has('lv_intro_fr','lv_intro_name','lv_intro_cups')&&!has('lv_km_end'),
 l:(S,has)=>[['gran','That girl. The loud one, with the shoes.'],['*','She looks for the name on the table, among the cups.'],['gran','Egg, two minutes. Soy sauce, no pepper. Is she coming?'],...(has('lv_intro_fr')?[['gran','You said “friend”. I heard you.']]:[])],
 c:[{t:'“Kah Mun. She’s coming.”',s:'lv_comes',fx:{gran:5,mood:4},r:'You send a message under the table. Half an hour later she’s there, out of breath, in two different shoes, and sits down to her egg.'},
  {t:'Only say the name.',s:'lv_written',fx:{gran:4},r:'“Kah Mun,” she says. “Kah Mun. Egg, two minutes.” She writes it on the wall calendar, on tomorrow.'},
  {t:'“Not today.”',r:'“Then you eat it,” says {gran}. It’s already boiled.'}]},

{id:'lv_lang',t:'Once round the lake',day:[58,76],at:LAKE,h:[18,20.5],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_hand')&&!has('lv_km_end'),ask:'Kah Mun asked: the lake, before dark',...boat,
 l:(S,has)=>[['kahmun','I can’t swim. I’m telling you now, so it’s not a surprise later.',{cam:'her'}],['*','The boat turns left, whatever you do.',{cam:'wide'}],['kahmun',has('both')?'First date, a clinic. Second date, a boat with a problem. I’m not complaining.':has('withgran')?'You were at the clinic that Saturday. So today you owe me one lake.':has('lv_unsure')?'I said I’m not a waiting room. This is a boat. It’s different.':'My mother thinks I’m counting stock.',{cam:'her'}],['*','On the far side, where nobody can walk, a torch goes on and off. Three times.',{cam:'back',run:c=>{c.room.scene.userData.flash=3}}]],
 c:[{t:'Kiss her on the cheek.',cam:'both',do:'cheek',s:'lv_cheek',fx:{mood:12},r:'“Do that again when we’re going straight,” she says. You never go straight.'},
  {t:'Answer with your phone. Three times.',cam:'back',act:c=>{c.room.scene.userData.flash=6},s:'lv_torch',fx:{mood:9},r:'Nothing. Then, very small, three times back. She holds your sleeve with both hands and tells the lake to be quiet.'},
  {t:'“Give me the other oar.”',cam:'wide',fx:{mood:6,energy:-6},r:'A man on the jetty shouts advice in two languages. You land backwards. He claps, and charges you for an hour.'}]},

{id:'lv_jeal',t:'Kah Mun has a cousin',day:[47,75],at:'mall',h:[10,21.5],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_ex_walk','lv_kg_hand')&&has('share','lendum')&&!has('lv_two','lv_km_friend'),
 l:(S,has)=>[['kahmun',has('lv_kg_hand')?'My cousin was by the river. She saw you holding a hand. I checked, it wasn’t mine.':'My cousin saw you walking round town with somebody. Very clean shoes, she said. From KL, she said.'],['kahmun','I’m not asking. I’m only telling you that I have a cousin.'],['*','She wipes the same phone a third time.']],
 c:[{t:'“It’s you I came to see.”',s:'lv_only',fx:{mood:5},r:'“I know,” she says. “I wanted to hear how you’d say it.” She rings the cousin and makes you say it again on speaker.'},
  {t:'“I don’t know yet what it is.”',s:'lv_unsure',fx:{mood:-3},r:'She thinks about that. “Okay. But I’m not a waiting room,” she says, quite kindly, and sells you a cable you don’t need.'},
  {t:'“You’re jealous.”',r:'“Of shoes? Always.” She laughs first. Then she goes to the back for a box, and it takes her a long time to find it.'}]},

{id:'lv_km_end',t:'What she did with it',day:[72,88],at:'kopi',h:[7,20],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_go','lv_staykm','lv_watch','lv_dunno')&&!has('gran_goes')&&(has('miss_lv_mother','miss_lv_kmq')||1),/* named here, so that a missed dinner or quarrel still leads to this */
 l:(S,has)=>[...(has('ill')?[['*','The shutter is half up. Your grandmother’s chair is empty. Kah Mun has put an egg in front of it anyway.']]:[]),['kahmun',has('lv_go')?'I signed. The bus goes on Sunday night. My mother has cooked for the whole bus.':has('lv_staykm')?'I wrote to them. Thank you, and no. Then I ate four slices of toast.':has('lv_watch')?'Nobody was watching, so I signed. Three months, to try. If the chair is bad, I come home.':'They’ve given me until June. So we can both go on not knowing.'],
  ...(has('lv_written')?[['*','On the calendar behind her it still says, in {gran}’s hand: Kah Mun, egg, two minutes.']]:has('lv_comes')?[['*','She has boiled the egg herself. Two minutes. She looked at the clock the whole time.']]:[]),
  ...(has('lv_case')?[['*','Your phone lies between you. The duck has lost an eye.']]:[]),
  ...(has('lv_torch')?[['*','She knocks on the table, three times, and waits.']]:[]),
  ...(has('lv_kq_ask')?[['kahmun','Good at something, on a chair, and loud at home. I’ve said that to four people now. I got it from you.']]:has('lv_kq_right','lv_kq_left')?[['kahmun','We never finished that quarrel. I’ve kept your half. You can have it back when you’re old.']]:has('lv_kq_sorry')?[['kahmun','I told my mother myself. Loudly. She’d ironed the paper.']]:[]),
  ['kahmun',elsewhere(has,'Kah Mun')?'And I know about '+elsewhere(has,'Kah Mun')+'. You told me yourself, that was decent. I sold eleven chargers that day, out of anger.':chosen(has)=='nobody'?'And you’re still counting. I’m not. I sell things, I know when somebody only looks.':has('lv_unsure')?'And you? Do you know yet? I’m only checking the stock.':has('lv_km_friend')?'You’re the only one who didn’t make a speech. Please don’t start.':has('lv_cheek')?'That boat never did go straight. I’ve thought about it a lot.':'Now you say something. Not too nice, I have to work today.']],
 c:[{t:'“I want to try. Wherever your chair is.”',s:'lv_km_yes',when:(S,has)=>!has('lv_km_friend')&&free(has,'Kah Mun'),fx:{mood:12},r:(S,has)=>'“Louder,” says Kah Mun. “I’m a loud person.” So you say it louder, and '+(has('ill')?'outside somebody stops sweeping.':'the front table puts down its cups.')},
  {t:'“Message me when you’ve eaten. Every day.”',s:'lv_km_eaten',fx:{mood:6},r:'“Only that?” “Only that.” The first one comes from the door. It says: eaten.'},
  {t:'“I like us like this. As friends.”',s:'lv_km_friend',fx:{mood:3},r:'“Then don’t change,” she says, and eats your toast as well.'}]},

// ---------- Kugan ----------
{id:'lv_wrong',t:'A wrong number',day:[2,34],at:'phone',h:[17,23],who:'kugan',lane:'love',
 l:()=>[['*','A number you don’t know.'],['kugan','Ma, I’m on the train. Please don’t come with food. People look'],['kugan','Okay come with food. But not the big box']],
 c:[{t:'“Wrong number. How big is the big box?”',s:'lv_box',fx:{mood:5},r:'“oh no. sorry. it once had its own seat,” he writes. You work it out together: his mother ends in four, you end in seven.',next:'lv_wrong2',in:7},
  {t:'“Wear a jacket. The train is cold.”',s:'lv_ma',fx:{mood:6},r:'“ok ma.” A long time later: “you’re not my mother, are you. she’d have asked what I ate”',next:'lv_wrong2',in:7},
  {t:'“Wrong number.”',s:'lv_curt',r:'“Sorry! Sorry. Good night.” You’re both extremely polite.',next:'lv_wrong2',in:9},
  {t:'Don’t answer.',s:'lv_curt',r:'After half an hour: “ma??” Then a photo through a train window, dark blue hills. Then nothing.',next:'lv_wrong2',in:9}]},

{id:'lv_wrong2',t:'On purpose this time',again:1,at:'phone',h:[10,22.5],who:'kugan',lane:'love',
 l:(S,has)=>[['kugan',has('lv_curt')?'Hello, wrong number here. On purpose this time. I’m Kugan':has('lv_ma')?'Kugan here. The wrong number. I wore the jacket':'Kugan here, the wrong number. Report: this week the box got two seats'],['kugan','We play badminton and we’re three. Three is very sad for doubles'],['kugan','Do you own shoes?']],
 c:[{t:'“I own shoes. I can’t play.”',r:'“perfect, that’s our level,” he writes, and sends the name of a hall.',next:'lv_court1',in:3},
  {t:'“Is there food afterwards?”',r:'“the food is the reason. the badminton is what we tell people”',next:'lv_court1',in:3},
  {t:'“Not for me. But thanks.”',s:'lv_nocourt',r:'“no problem. if your knees change their mind, this number works. it’s been tested”'}]},

{id:'lv_court1',t:'Twenty-one to six',at:STAD,h:[19.5,23],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>has('lv_wrong2')&&!has('lv_nocourt')&&wd(S,4,5,6),ask:'Kugan asked: badminton, then food',
 l:()=>[['*','You lost, 21 to 6. One of the six was an accident.'],['kugan','You hit me on the forehead in the first minute. That’s when I knew you’d fit in.'],['*','Four glasses of lime juice, no sugar, because Coach Bal is watching.'],['kugan','I say I come home for my mother. It’s also for this.']],
 c:[{t:'“Same time next week?”',s:'lv_regular',fx:{mood:7,energy:-12},r:'“You said it first,” says Kugan. “In this group that means you book the court.”'},
  {t:'Pay for the lime juice.',s:'lv_regular',fx:{money:-12,mood:6,energy:-12},r:'They all shout no, and nobody gets up. “Now you have to come back,” says Kugan. “Or we owe you for life.”'},
  {t:'“Once was enough. My arm has resigned.”',s:'lv_once',fx:{energy:-12},r:'He shakes your other hand. “It was a good once,” he says.'}]},

{id:'lv_station',t:'You’re not my mother',day:[47,47],at:TRAIN,h:[20,23],who:'kugan',lane:'love',when:(S,has)=>has('lv_wrong'),ask:'Kugan’s mother asked: the station, tonight, with the box',
 l:(S,has)=>[['*','His mother found your number, one digit from her own. She has a wedding to thread for tomorrow. Could you take the box to the train?'],['*','It’s heavy and still warm. The doors open.'],['kugan','You’re not my mother.'],['kugan',has('lv_ma')?'Although you did tell me to wear a jacket.':has('lv_nocourt')?'And you don’t even play badminton.':has('lv_box')?'So now you know how big it is.':'And that’s the big box.']],
 c:[{t:'“I’m the box. She’s at work.”',s:'lv_boxme',fx:{hunger:35,mood:8},r:'You eat on the bench, straight from the lid. Three curries. At the second one he closes his eyes.',next:'lv_marry',in:6},
  {t:'“How was the week?”',s:'lv_week',fx:{mood:5},r:'He thinks about it as far as the taxis. “I pressed a button,” he says. “Nobody asks on a Friday. They ask about the traffic.”',next:'lv_marry',in:6},
  {t:'Give him the box and wave.',s:'lv_wave',fx:{mood:3},r:'At the corner he turns round and lifts the box over his head with both arms, for the whole car park.',next:'lv_marry',in:7}]},

{id:'lv_marry',t:'Hold this thread',day:[49,69],at:LI,h:[14,19],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>has('lv_regular','lv_boxme','lv_week','lv_wave')&&wd(S,5,6)&&S.day<70,
 l:(S,has)=>[['vani',has('lv_boxme','lv_week','lv_wave')?'Hold this thread. Good. You’re the one who brought the box.':has('miss_lv_station')?'You’re the one who couldn’t come to the station. Never mind. The curry waited. Hold this.':'Hold this thread. So you’re the badminton.'],['vani','My son is twenty-nine. When I was twenty-nine, he could read.'],['kugan','Ma.'],['vani','I’m not asking. I’m counting. You ask him when.']],
 c:[{t:'“When the train is on time.”',s:'lv_joke',fx:{mood:6},r:'She laughs until she loses the thread. Behind the jasmine Kugan says thank you without any sound.',next:'lv_river',in:1},
  {t:'“He’s good company. That’s rarer than married.”',s:'lv_company',need:['heart',50],fx:{mood:6},r:'Nobody says anything. She makes the garland a hand longer and hangs it on your bag.',next:'lv_river',in:1},
  {t:'“Please don’t ask me next.”',s:'lv_notme',fx:{mood:4},r:'“You are next,” she says. “He was only practice.” Kugan pulls you out by the sleeve.',next:'lv_river',in:1}]},

{id:'lv_river',t:'Past the car, twice',at:RIVER,h:[20,23],who:'kugan',lane:'love',stay:sun,again:3,soon:1,when:(S,has)=>has('lv_joke','lv_company','lv_notme')&&!has('lv_kg_end')&&wd(S,4,5,6),ask:'Kugan asked: a walk by the river',
 l:(S,has)=>[['kugan','In KL I walk on a machine, in front of a picture of a river.'],['kugan',has('lv_notme')?'She asked about you again. I said you have a weak arm and a kind face.':has('lv_company')?'What you said to my mother. The whole street has it by now.':'The train was on time '+(wd(S,4)?'tonight':'on Friday')+'. My mother has bought a sari.'],['*','The lights in the trees turn from blue to green. Neither of you has an opinion about it.'],['*','You’ve walked past the car twice.']],
 c:[{t:'Take his hand.',do:'hand',s:'lv_kg_hand',fx:{mood:11},r:'He looks down to see whose it is. “Oh good,” he says. You walk past the car again.',next:'lv_kgq',in:1},
  {t:'Walk on and say nothing.',do:'walk',s:'lv_kg_walk',fx:{mood:6},r:'It’s a good nothing. On the bridge he says, “Next week,” and it isn’t a question.',next:'lv_offer',in:3},
  {t:'“I’m glad you can’t type. I needed a friend.”',s:'lv_kg_friend',fx:{mood:6},r:'“Me too,” he says at once. Then he talks about rackets for a quarter of an hour without stopping.',next:'lv_offer',in:6}]},

{id:'lv_offer',t:'A row called curry',at:'cafe',h:[10,18],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>wd(S,5,6)&&(has('lv_kg_walk','lv_kg_friend','lv_kgq','miss_lv_kgq')||has('lv_kg_hand')&&!!elsewhere(has,'Kugan')),
 l:(S,has)=>[['kugan','There’s an offer. Here, in Ipoh. Same buttons, smaller firm, a lot less money.'],['kugan','Please don’t say it’s wonderful. My mother will say no for my sake, and I’ll have to listen to her being kind.'],['*','He’s made a table on his laptop, KL on the left, Ipoh on the right. One row is called “curry”.'],['kugan',has('lv_kg_hand')?'There’s a row with your name. It’s empty. I thought I should ask first.':'There’s a row called “people”. In KL I wrote “the guard downstairs”.']],
 c:[{t:'“I’d like you to be here.”',s:'lv_kg_here',fx:{mood:7},r:'He types one word on the right and turns the screen away. “Noted,” he says. His ears are red.',next:'lv_kg_end',in:4},
  {t:'“Where do you sleep better?”',s:'lv_kg_sleep',fx:{mood:3},r:'“I have a very expensive mattress there,” he says. “I sleep on the train.” Then he hears himself.',next:'lv_kg_end',in:4},
  {t:'“Keep the good job. There’s a train.”',s:'lv_kg_far',fx:{mood:2},r:'“Seat 14A,” he says. “Okay. But then you have to stand on the platform sometimes. That’s how it works.”',next:'lv_kg_end',in:4}]},

{id:'lv_kg_end',t:'Seat 14A',day:[72,88],at:TRAIN,h:[7,22.5],who:'kugan',lane:'love',stay:S=>wd(S,6)?2:1,/* the last train on Sunday, or the first on Monday */again:2,soon:1,when:(S,has)=>has('lv_kg_here','lv_kg_sleep','lv_kg_far')&&S.day<89&&!has('gran_goes')&&wd(S,6,0),
 l:(S,has)=>[...(has('lv_kg_far')?[['kugan',(has('lv_joke')?'On time again. My mother is running out of saris. And she’s packed for two.':'Coach 4, as always. My mother has packed for two.')+' The second box is yours, for the walk home.']]:[['*','The train to KL pulls out. He stands next to you with nothing in his hands.'],['kugan','That’s my seat going. I’ve never seen it from this side.']]),...(has('lv_gq_say','lv_gq_wait','lv_gq_home')?[['kugan','The aunty in green rang. I told her the long sentence, with your name in it. She had to sit down. Then she asked what you like to eat.']]:[]),['kugan',chosen(has)=='nobody'?'I heard you don’t know yet. I made a table for it, two columns. Then I deleted my column. It’s fine. Known issue.':elsewhere(has,'Kugan')?'I heard about '+(elsewhere(has,'Kugan')=='Kah Mun'?'the phone shop':elsewhere(has,'Kugan'))+'. I’m happy for you. Give me until Friday and I’ll be good at it.':has('lv_kg_hand')?'I told my mother. She said, “I know, I threaded the flowers.”':has('lv_kg_friend')?(has('lv_kg_far')?'You said you needed a friend. So hold this while I look for my ticket.':'You said you needed a friend. Good. Friends carry mattresses. Saturday.'):has('lv_kg_walk')?'I told my mother about the bridge. She said, “And? What did you say?” I said, “Next week.”':'I told my mother about the offer. She cried, and then she asked if I’d still need the box.']],
 c:[{t:'Kiss him on the cheek.',do:'kiss',s:'lv_kg_kiss',when:(S,has)=>!!has('lv_kg_hand')&&free(has,'Kugan'),fx:{mood:12},r:'The man with the broom goes to sweep another part of the platform.'},
  {t:'“I’ve booked the court.”',when:(S,has)=>!!has('lv_court1'),fx:{mood:6},r:'“For four?” “For four.” He goes home the long way, past the shop with the rackets.'},
  {t:'“Come, let’s see if she’s outside.”',fx:{mood:5},r:'She is. She happened to be passing. She’s holding another box.'}]},

// ---------- Kelvin ----------
{id:'lv_quest',t:'Player two',day:[8,42],at:'mall',h:[11,21],who:'kelvin',
 l:()=>[['kelvin','I have nineteen people for card night. I need twenty. Do you know how to play? Say no.'],['*','On the counter stands an old man the size of a thumb, with a tiny umbrella.'],['kelvin','Don’t touch him, he’s wet. The paint, I mean.']],
 c:[{t:'“No. Teach me.”',s:'lv_cards',fx:{mood:7,energy:-6},r:'You lose to a boy of nine and then to his mother. At ten Kelvin writes your name on a sticker and puts it on the wall.',next:'lv_quest2',in:14},
  {t:'Ask what the little uncle costs.',s:'lv_tiny',fx:{mood:4},r:'“He’s not for sale,” says Kelvin, and wraps him in tissue for you.',next:'lv_quest2',in:14},
  {t:'“Another night.”',r:'“Nineteen is also a number,” he says, and goes to ring his mum.'}]},

{id:'lv_quest2',t:'Side quest',at:'phone',h:[10,23],who:'kelvin',lane:'love',
 l:(S,has)=>[['kelvin','SIDE QUEST: dinner, stadium food court. Party size: 2'],['kelvin','To be clear, this isn’t card night. It’s a date. I looked up how to write that'],['kelvin',has('lv_cards')?'Also I let you win that one round. Now you know everything':'The little uncle can come as a witness']],
 c:[{t:'“Quest accepted.”',s:'lv_kv_yes',fx:{mood:6},r:'Nothing for four minutes. Then: “ok. OK. my mum is asking why I shouted”',next:'lv_kv_din',in:3},
  {t:'“You’re one of my favourite people here. And no.”',s:'lv_kv_no',fx:{mood:-2},r:'“Thank you for saying it in one go,” he writes. And then: “you’re still on the wall. the wall is permanent”',next:'lv_kv_late',in:16},
  {t:'“Can I answer tomorrow?”',s:'lv_kv_tmr',r:'“take your turn,” he writes. “there’s no timer”',next:'lv_kv_late',in:16},
  {t:'Put the phone away.',s:'lv_kv_tmr',r:'Three dots come and go, twice. He doesn’t write it again.',next:'lv_kv_late',in:16}]},

{id:'lv_kv_din',t:'Party size: two',at:STAD,h:[19.5,22.9],who:'kelvin',lane:'love',ask:'Kelvin asked: dinner, stadium food court',
 l:()=>[['*','He’s wearing a shirt with a collar. The price tag hangs out of the sleeve.'],['kelvin','I made a list of topics. My mum found the list. She added two.'],['kelvin','Topic one. What did you want to be when you were ten?'],['*','While he waits he draws the old Ipoh Parade on a napkin, with every shop that used to be there.']],
 c:[{t:'“Somebody who’s asked that.”',do:'hug',s:'lv_kv_next',fx:{money:-18,hunger:35,mood:9},r:'He forgets topics two to nine. In the car park you hug, and the price tag scratches your ear.',next:'lv_kv_late',in:14},
  {t:'Tell him about the tag.',s:'lv_kv_next',fx:{money:-18,hunger:35,mood:8},r:'He goes red. Then he holds out the sleeve so the next table can read it. “Half price,” he tells them.',next:'lv_kv_late',in:14},
  {t:'“I think we’re friends, Kelvin. Good ones.”',s:'lv_kv_no',fx:{money:-18,hunger:35},r:'He looks at his list. “That was topic four,” he says. “I was hoping we’d run out of time.” You share the last satay fairly.',next:'lv_kv_late',in:14}]},

{id:'lv_kv_late',t:'Twenty chairs',day:[46,88],at:'mall',h:[11,21],who:'kelvin',lane:'love',when:(S,has)=>has('lv_kv_yes','lv_kv_no','lv_kv_tmr')&&!has('gran_goes'),
 l:(S,has)=>[['kelvin',has('miss_lv_kv_din')?'The shirt went back to the shop. I still had the receipt. It’s fine. I ate your satay.':has('lv_kv_next')?'I kept the price tag. Don’t make it strange.':has('lv_kv_no')?'I told my mum you said no. She says you have good manners.':'You never took your turn. That’s also a move. It’s allowed.'],['kelvin','Tonight we’re twenty. Exactly twenty. Count the chairs.'],['*','One chair has a cushion on it and a sticker with your name.'],...(has('lv_vq_talk')?[['kelvin','I pay on Mondays now. You wrote “Mondays” next to your score, and underlined it. My mum has framed it.']]:has('lv_vq_hard')?[['kelvin','The dragon lives with a dentist now. The lights are on. You were right not to laugh.']]:has('lv_vq_joke')?[['kelvin','My mum found the letters. She’s at the till now, on Mondays. She doesn’t roll dice. She’s terrifying.']]:[]),
  ...(elsewhere(has,'Kelvin')?[['kelvin','I heard about '+elsewhere(has,'Kelvin')+'. The wall is still permanent. I’ve only moved your chair next to my mum. She asked for that.']]:chosen(has)=='nobody'?[['kelvin','They say you don’t know yet. That’s okay. I’m only not going to sit here and hold a card for it.']]:[]),
  ...(has('lv_tiny')?[['kelvin','How’s the little uncle? Does he still have his umbrella?']]:[])],
 c:[{t:'Kiss him on the cheek. Everybody’s looking.',s:'lv_kv_kiss',when:(S,has)=>!!has('lv_kv_next')&&free(has,'Kelvin'),fx:{mood:11},r:'Nineteen people find something very interesting in their cards. “Critical hit,” says the boy of nine.'},
  {t:'Sit down on it.',fx:{mood:7,energy:-6},r:'You’re out in four turns. The boy of nine pats your arm and explains what you did wrong, all of it.'},
  {t:'“I can’t tonight. {gran}.”',fx:{mood:2},r:'He nods, and lifts something out from behind the till: a very small lady with a very small coffee pot. “For her window,” he says. “She’s dry.”'}]},

// ---------- Wani ----------
{id:'lv_song',t:'The second verse',day:[7,32],at:SONG,h:[20,22.4],who:'wani',
 l:()=>[['*','A girl with a guitar sings on the corner by Gerbang Malam. After the chorus most people clap and go.'],['wani','There’s a second verse. There’s always a second verse.'],['*','She says this to a lamp post.']],
 c:[{t:'Stay for it.',s:'lv_verse2',fx:{mood:7},r:'It’s about a bus that waits for nobody and a driver who waits for her. Then the real one comes round the corner, and she runs, guitar and all.',next:'lv_askw',in:14},
  {t:'Ask if she takes requests.',s:'lv_request',fx:{mood:5},r:'“No,” says Wani. “Which one?” She plays it twice as fast, to get it over with.',next:'lv_askw',in:14},
  {t:'Put two ringgit in the box and walk on.',fx:{money:-2,mood:2},r:'“Thaaank you,” she sings, in the same key.'}]},

{id:'lv_askw',t:'Seven minutes to the bus',at:SONG,h:[20.5,23.5],who:'wani',lane:'love',
 l:(S,has)=>[['wani',has('lv_request')?'You’re the one with the request. I’ve nearly forgiven you.':'You’re the one who stays for second verses.'],['wani','Seven minutes. The driver and I have an understanding.'],['*','She sits on the guitar case and moves up to make room.']],
 c:[{t:'“Would you have dinner with me? Just us.”',s:'lv_wani_no',fx:{mood:-4},r:'“No,” says Wani. She says it gently, and she looks at you while she says it. “There’s somebody. But I’d hate to lose the front row. Is that rude?” The bus is on time, tonight of all nights.',next:'lv_song2',in:20},
  {t:'“What rhymes with bus?”',fx:{mood:5},r:'“Us,” she says at once, and pulls a face. “Too easy. Go home and find me a harder one.”',next:'lv_song2',in:20},
  {t:'Wait with her and say nothing.',s:'lv_unsaid',fx:{mood:3},r:'Seven minutes is long. She hums. When the doors open she says, “You were going to say something,” and lets you not say it.',next:'lv_song2',in:20}]},

{id:'lv_song2',t:'Front row',at:SONG,h:[20,22.4],who:'wani',
 l:(S,has)=>[['wani','New one. It’s called “Front Row”. '+(has('lv_verse2')?'For you it starts with the second verse.':'Don’t look at your shoes.')],['*',has('lv_wani_no')?'One line is about a straight question at a bus stop. She sings it to you. The person in the song is brave, and gets the bus home.':has('lv_unsaid')?'In the middle she only hums, for a long time. You know which seven minutes those are.':'Every second line ends in “bus”. She’s found fifteen.'],['wani','A label in KL wants it. Without the Ipoh words.']],
 c:[{t:'“Then it’s a different song.”',fx:{mood:6},r:'“That’s what I told the kettle.” She answers them from the kerb, one line, and reads it to you twice before she sends it.'},
  {t:'“Sing it there. We’ll hear it here.”',fx:{mood:4},r:'She tunes a string that doesn’t need it. “Five hundred people,” she says. “And not one who knows the driver.” She isn’t saying no.'},
  {t:'Clap first.',fx:{mood:8},r:'For a second you’re the only one. Then the satay man puts down his fan.'}]},

// ---------- the table under the fan ----------
{id:'lv_fan',t:'The table under the fan',day:[4,22],at:'kopi',h:[7,10],who:'aisyah',lane:'friend',
 l:(S,has)=>[['*',S.seen?.d1||has('alone5')?'Every table is full except the one under the fan. Aisyah is asleep at it, sitting up, in her hospital shoes.':'Every table is full except the one under the fan. A woman in hospital shoes is asleep at it, sitting up.'],['aisyah','I’m not asleep. I’m resting my eyes from last night.'],['aisyah','Sit. But don’t tell me anything medical.']],
 c:[{t:'Eat quietly. Wake her at eight.',s:'lv_wake',fx:{aisyah:5,hunger:15},r:'At eight you tap the table. She’s up and gone in a minute, and when you want to pay, your coffee is paid.',next:'lv_fan2',in:7},
  {t:'“Then tell me one thing that isn’t.”',s:'lv_onething',fx:{aisyah:6,social:5},r:'She thinks for so long that you think she’s asleep again. “I’ve been to the sea twice,” she says.',next:'lv_fan2',in:7},
  {t:'Put your head on the table as well.',s:'lv_nap',fx:{aisyah:4,energy:10},r:'Somebody turns the radio down for the two of you. When you wake up there’s toast in front of you and a note on it: eat.',next:'lv_fan2',in:7}]},

{id:'lv_fan2',t:'Rules of the table',at:'kopi',h:[7,10],who:'aisyah',lane:'friend',
 l:(S,has)=>[['aisyah','You’re late. It’s our table now, so there are rules.'],['aisyah',has('lv_nap')?'Rule one: no snoring. That was you, not me.':has('lv_onething')?'Rule one: one thing each, not medical. Your turn.':'Rule one: out at eight. You did that well.'],['aisyah','Rule two: nobody says “you look tired”.']],
 c:[{t:'“Rule three: whoever’s late pays.”',s:'lv_rule',fx:{money:-8,aisyah:5,hunger:15},r:'So you pay. She orders a second egg, slowly, on principle.'},
  {t:'“I can’t promise every week.”',s:'lv_loose',fx:{aisyah:3,hunger:15},r:'“Did I say promise? I said table.”'},
  {t:'Tell her how it really is at home.',s:'lv_toldher',fx:{aisyah:7,mood:5},r:'You talk until the toast is cold. She gives no advice. She asks what {gran} ate yesterday and who cut it up.'}]},

{id:'lv_sunset',t:'The same table, at sunset',day:[37,64],at:'kopi',h:[18.8,20.5],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_rule','lv_loose','lv_toldher'),
 l:S=>[['*','In the fasting month the table under the fan moves to the evening.'],['aisyah',S.look?.e=='m'?'Three dates. One for you, one for me, one for whoever had the worse day.':'You can start, I’m not the police. No? Then wait with me. Three dates, we’ll fight for the third.'],['*','The call to prayer comes over the roofs. For a minute there are only cups.'],['*','The uncle at the next table looks from her to you. “When’s the wedding?”']],
 c:[{t:'“She only wants me for the table.”',s:'lv_uncle',fx:{aisyah:5,mood:6,hunger:20},r:'“It has a fan,” says Aisyah. The uncle says that’s how his started.'},
  {t:'“This is my friend. That’s the whole news.”',s:'lv_just',fx:{aisyah:8,mood:6,hunger:20},r:'Aisyah turns a date stone round on her plate. “Say that again next week,” she says. “People always want the other story.”'},
  {t:'Let her answer.',s:'lv_uncle',fx:{aisyah:4,mood:5,hunger:20},r:'“Uncle, I have thirty patients and one table,” she says. “Don’t take my table.”'}]},

{id:'lv_sea',t:'Number three',day:[67,77],at:'phone',h:[9,21],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_uncle','lv_just','lv_toldher','lv_rule'),
 l:(S,has)=>[['aisyah','I have a whole day off tomorrow. I’ve checked it three times.'],['aisyah',has('lv_onething')?'I’m going to the sea. You know what number that is.':'I’m going to the sea. I’ve been twice in my life. It’s embarrassing.'],['aisyah',has('lv_toldher')?'There’s a seat. I’ve asked two people who could sit with her. Both said yes before I finished.':'There’s a seat.']],
 c:[{t:'“I’ll bring the food.”',s:'lv_sea_yes',fx:{aisyah:10,mood:12,energy:-10,money:-20},r:'The sea is brown and warm and very wide. She stands in it to the ankles for an hour with her shoes in her hand. Her phone rings in the car, and stays there.'},
  {t:'“I can’t leave {gran}.”',s:'lv_sea_no',fx:{aisyah:4,gran:4},r:'At noon a photo comes: two feet, water. In the evening a small bottle of sand stands on the counter, with the date and time on a hospital label.'},
  {t:'“Go alone. A day with nobody to look after.”',s:'lv_sea_alone',fx:{aisyah:7},r:'She takes an hour to answer. “I’d forgotten that was possible,” she writes. She’s back at nine, sunburnt on one side.'}]},

{id:'lv_door',t:'Rule two',day:[79,91],at:'kopi',h:[7,10],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_sea_yes','lv_sea_no','lv_sea_alone','lv_loose','lv_rule','lv_toldher'),
 l:(S,has)=>[['aisyah','Sit. I’m not here as a nurse.'],...(has('lv_sea_yes')?[['*','There’s still sand in her bag. It gets on the table.']]:has('lv_sea_no')?[['*','Her little bottle of sand is in your pocket. You don’t remember putting it there.']]:has('lv_sea_alone')?[['*','Her nose is peeling. On one side.']]:[]),['aisyah',has('lv_just')?'I tell people about this table, you know. I say, that’s my friend, that’s the whole news.':has('lv_wake')?'I’ll wake you at eight. I learned that here, from somebody who did it well.':'I came last week too. I kept your chair. A man asked for it and I coughed at him.'],['aisyah','You look like somebody who should have an egg.']],
 c:[{t:'Sleep, sitting up.',fx:{energy:15,aisyah:3},r:'At eight she taps the table. Your coffee is paid.'},
  {t:'Say the thing you’re afraid of.',fx:{aisyah:6,mood:4},r:'She doesn’t tell you it’ll be all right. She moves the toast to your side, and stays past the end of the toast.'},
  {t:'“You look tired.”',fx:{aisyah:5,mood:8},r:'“RULE TWO,” says Aisyah, and the whole shop turns round. You both laugh far too long.'}]},

// ---------- somebody from before ----------
{id:'lv_ex1',t:'A box in Kuala Lumpur',day:[9,26],at:'phone',h:[19,24],who:'remy',lane:'love',cast:RE,
 l:()=>[['remy','hey. it’s remy. i still have a box of yours'],['remy','one lamp, the good knife, nine socks'],['remy','no rush. how is it up there without me']],
 c:[{t:'“Keep the lamp. You liked it.”',s:'lv_lamp',r:'“i did,” writes Remy. Then the dots come and go for a while, and nothing arrives.',next:'lv_ex2',in:18},
  {t:'“Quiet. The good kind.”',s:'lv_goodq',fx:{mood:3},r:'“you hated quiet,” writes Remy. You open the window for a minute, to check.',next:'lv_ex2',in:18},
  {t:'Don’t answer tonight.',s:'lv_ex_late',r:'You turn the phone over. Nine socks. So that’s where they were.',next:'lv_ex2',in:18}]},

{id:'lv_ex2',t:'Nine socks',at:'cafe',h:[11,22],who:'remy',lane:'love',cast:RE,ask:'Remy is in town for two days, with a box',
 l:(S,has)=>[['*','Remy has come up for two days, with the box and very clean shoes.'],['remy','I stood an hour in a queue for chicken. Everybody was so calm about it.'],['remy',has('lv_lamp')?'I brought the lamp after all. It doesn’t work without somebody complaining about it.':has('lv_ex_late')?'You didn’t answer, so I thought the socks should come in person.':'Okay. It’s a good quiet. I’ll give you that.'],['remy','Do you ever think about it? Us, the flat, all that?']],
 c:[{t:'“Come. I’ll show you the town.”',s:'lv_ex_walk',fx:{mood:5,energy:-8},r:'You show Remy the lane, the river, and the man with the peanuts. By evening you notice you’ve been saying “we” all day, and you meant the town.'},
  {t:'“Sometimes. Less than I expected.”',s:'lv_ex_less',fx:{mood:3},r:'Remy stirs for a while. “Same,” says Remy. “That’s the rude part.” You hug goodbye with the box between you.'},
  {t:'“Thanks for the socks.”',s:'lv_ex_less',r:'You both look into the box. There are ten. Neither of you wants to know.'}]},

// ---------- half an umbrella ----------
{id:'lv_sun',t:'Half an umbrella',day:[3,24],at:'street',h:[11,16],who:'manjit',lane:'friend',
 l:()=>[['*','Midday, and no shade on your side of the road. An umbrella comes over your head from behind.'],['manjit','You’ll cook. Walk with me as far as the corner.'],['manjit','That sign says “NO PARKING INFRONT”. “In front” is two words. I’ve written to them twice.']],
 c:[{t:'Carry the umbrella for her.',s:'lv_hold',fx:{mood:4},r:'You hold it too high. She corrects that too.'},
  {t:'Ask which other signs are wrong.',s:'lv_signs',fx:{mood:6,social:5},r:'You come to the corner, and the next one, and the one after. There are seven. The laundry is the worst.'},
  {t:'“I’m fine, thank you.”',s:'lv_fine',r:'“Nobody asked if you were fine.” She walks beside you with the umbrella anyway. It’s her way as well, she says.'}]},

{id:'lv_sun2',t:'Two words',day:[56,90],at:'street',h:[10,17],who:'manjit',lane:'friend',when:(S,has)=>has('lv_hold','lv_signs','lv_fine'),
 l:(S,has)=>[['*','The council has painted the sign new. NO PARKING IN FRONT.'],['manjit','Two words. It took them until now and I’m not going to be modest about it.'],['manjit',has('lv_hold')?'You. You hold it too high. Here, practise.':has('lv_signs')?'Six to go. I’ve kept the laundry for you.':'Still fine? Good. Walk with me anyway.']],
 c:[{t:'Take the umbrella and walk.',fx:{mood:6},r:'At her gate she doesn’t take it back. “I have two,” she says. “Find somebody without a hat.”'},
  {t:'Go and see the laundry.',fx:{mood:9},r:'DROP YOUR TROUSERS HERE FOR BEST RESULT. “Results,” says Cikgu Manjit. “Plural.” You have to sit down on the kerb.'},
  {t:'“Another day, Cikgu.”',r:'“Another day is also two words,” she says. “Good. You were listening.”'}]},

// ---------- questions ----------
{id:'lv_ny',t:'Five questions and oranges',day:[34,35],at:'home',h:[9,21],who:'lv_aunt',lane:'love',cast:AU,
 l:()=>[['*','New Year. The neighbour from across the road brings oranges and sits down to work.'],['lv_aunt','Married? No. Somebody? How much do they pay you? Thinner. Stand up. No, fatter.'],['gran','Eat a biscuit.'],['*','She says it to the neighbour. She holds out the whole tin.']],
 c:[{t:'“Next question, please.”',s:'lv_aunt_next',fx:{mood:3},r:'There is one. There are several. You get an orange for each, so in the end it’s a kind of job.'},
  {t:'“There’s somebody. Maybe.”',s:'lv_aunt_maybe',fx:{mood:4},r:'{gran} stops with the lid in her hand. By lunchtime the whole street knows that “maybe” has very nice hair.'},
  {t:'Ask her all five back.',s:'lv_aunt_back',fx:{social:6,mood:5},r:'“Married, forty-four years. Never paid. Fatter,” she says. She laughs, and then she stops. “You know, nobody asks me back.”'}]},

{id:'lv_aunt2',t:'Soup, no questions',day:[79,91],at:'home',h:[10,20],who:'lv_aunt',lane:'friend',cast:AU,when:(S,has)=>has('lv_aunt_next','lv_aunt_maybe','lv_aunt_back'),
 l:(S,has)=>[['*','The neighbour with the oranges is at the door. This time it’s a pot of soup.'],['*','You wait for the five questions.'],['lv_aunt','It’s hot. Don’t put it on the wood.'],['lv_aunt',has('lv_aunt_back')?'You asked me something at New Year. So now I ask. Do you sleep?':has('lv_aunt_maybe')&&has('lv_hand','lv_kg_hand','lv_kv_next','lv_km_yes')?'And tell your maybe to come and eat too. There’s enough.':'No questions. I left them at home.']],
 c:[{t:'“Married? How much do they pay you?”',fx:{mood:8,social:5},r:'She stares at you. Then she has to hold on to the door. “Fatter,” she says, wiping her eyes. “Write it down. Fatter.”'},
  {t:'Get two bowls.',fx:{hunger:30,mood:5},r:'She eats with you and tells you how long to boil it. It’s the first time you’ve heard her finish a story.'},
  {t:'Thank her and take the pot.',fx:{hunger:25},r:'It’s far too much. She knew that. On the lid it says: day one, day two.'}]},

{id:'lv_alone',t:'One bowl, two spoons',day:[48,76],at:'eat',h:[19.7,23],who:'me',lane:'love',when:(S,has)=>!has('lv_hand','lv_kg_hand','lv_kv_yes'),
 l:(S,has)=>[['*','Tau fu fah at the last stall that’s open. The uncle brings one bowl and two spoons, from habit.'],...(has('lv_ex_less','lv_ex_walk')?[['*','The couple behind you is quarrelling about a lamp. You know that quarrel. You eat.']]:has('eat_alone_n')>5?[['*','He knows your order by now. He forgot only that it’s for one.']]:has('lv_goodq')?[['*','It’s quiet. The good kind. You wrote that to somebody in January, before you were sure.']]:[]),['*','He sees the second spoon and doesn’t know what to do with his hand.']],
 c:[{t:'“Then bring another bowl. One hot, one cold.”',fx:{money:-6,hunger:20,mood:7},r:'So you have ginger syrup and you have ice, and nobody at the table says it’s too much.'},
  {t:'Give him the spoon and smile.',fx:{money:-3,hunger:12,mood:4},r:'“My wife eats alone every Thursday,” he says. “She irons a blouse for it.”'},
  {t:'“Sit, Uncle. That one’s yours.”',fx:{money:-3,hunger:10,mood:8,social:8},r:'He looks left, he looks right, he sits. In twelve years he hasn’t eaten at his own stall. “Too sweet,” he says, and finishes it.'}]}
];

// js/road.js reads these too (part 'love'): only for lives that went further than the big moments tell
export const ends=[
{part:'love',id:'lv_e_km',t:'Kah Mun',w:'kahmun',when:(S,has)=>has('lv_km_yes'),x:(S,has)=>has('lv_go','lv_watch')?'Every other Friday there’s a bus, eight hours. She says the chair is good. Every evening your phone says: eaten.':'Kah Mun stayed. She still sells phones, and on Sundays she carries one tray. Two different shoes, some days.'},
{part:'love',id:'lv_e_kg',t:'Kugan',w:'kugan',when:(S,has)=>has('lv_kg_kiss'),x:(S,has)=>has('lv_kg_far')?'Friday night, coach 4. His mother comes with one box and you come with the other. She says people look. She waves anyway.':'He took the job that pays less. The big box goes round the corner now, on foot. In the spreadsheet your row is full.'},
{part:'love',id:'lv_e_kv',t:'Kelvin',w:'kelvin',when:(S,has)=>has('lv_kv_kiss'),x:()=>'Card night has twenty-one people now, so somebody always has to sit out. It’s usually you two, on one chair, with a waffle.'},
{part:'love',id:'lv_e_kme',w:'',t:'Eaten',when:(S,has)=>has('lv_km_eaten')&&!has('lv_two_none','lv_j_yes'),x:(S,has)=>'Your phone says it every evening, at about eight: eaten. Sometimes there’s a picture. '+(has('lv_go','lv_watch')?'From Singapore it looks smaller.':'She lives ten minutes away, and she still writes it.')+' You’ve never missed one, and she’s noticed that.'},
{part:'love',id:'lv_e_fr',w:'kahmun',t:'No shoes',when:(S,has)=>has('lv_km_friend')&&!has('lv_j_yes','lv_two_none'),x:(S,has)=>'Kah Mun is your friend. '+(has('lv_go','lv_watch')?'When she’s back for a weekend she':'She')+' comes up the stairs without ringing, takes off her shoes, and opens your fridge before she says hello.'}
];
