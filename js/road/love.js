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
 l:()=>[['*','You dropped your phone in the car park and the screen is cracked. It still works, but it’s hard to read. You take it to the phone shop.'],['kahmun','Wah, that was a bad fall. Who won, you or the floor?'],['kahmun','Give me twenty minutes. Only the glass is broken. Inside it’s fine.'],['kahmun','Do you want a case? Honestly, I’ve seen how you hold your phone. You need one.']],
 c:[{t:'“You choose one for me.”',s:'lv_case',fx:{money:-15,mood:4},r:'She picks a yellow one with a duck on it and puts it on before you can look. “Now nobody will steal it.” She writes her number on the receipt, for emergencies.',next:'lv_coupon',in:8},
  {t:'“Just a plain black one, please.”',s:'lv_black',fx:{money:-15},r:'“Wah, so serious. Even your pocket is serious,” she teases you. She writes her number on the receipt, in case you have a problem with the phone.',next:'lv_coupon',in:8},
  {t:'“No case, thanks. I’ll be careful.”',s:'lv_careful',fx:{social:3},r:'“Then see you next week,” she says. She’s sure you’ll drop it again. She writes her number on the receipt and underlines it.',next:'lv_coupon',in:8}]},

{id:'lv_coupon',t:'A coupon for two',at:'phone',h:[9,22],who:'kahmun',lane:'love',cast:KM,
 l:(S,has)=>[['kahmun',$c(["it’s kah mun, from the phone shop. ",0],has('lv_careful')?'is your screen still alive?':$c(["how is your phone? and the ",0],has('lv_black')?'serious pocket':'duck'))],['kahmun','i have a coupon for noodles for two. but i’m only one person'],['kahmun','lunch together? don’t worry if you’re shy, i can talk enough for two']],
 c:[{t:'“Yes. Where?”',fx:{mood:4},r:'She sends you a map, a photo of the noodles, and then the map again, in case you get lost.',next:'lv_hor',in:2},
  {t:'“I’m busy this week. Another time?”',s:'lv_later',r:'“can,” she writes. Two hours later: “i went with my mother. she made them change her chair haha”'},
  {t:'Read it and don’t answer.',s:'lv_later',r:'She doesn’t write again. That evening the phone shop posts a photo of two bowls of noodles and her mother. She took her mother instead.'}]},

{id:'lv_hor',t:'Noodles for two',stay:2,at:'eat',h:[11.5,14.5],who:'kahmun',lane:'love',cast:KM,ask:'Kah Mun invited you: noodles at lunchtime',
 l:()=>[['*','She’s here before you. The shop is full, and she holds the table with both hands so nobody can take it.'],['kahmun','I’ve already ordered. If you don’t like it, I’ll eat both and we’re still friends.'],['*','The man at the till looks at her coupon. It expired in 2024.'],['kahmun','Boss, your shop is so old, and this coupon is only a little bit old. Can or not?']],
 c:[{t:'Quickly pay for both of you.',s:'lv_paid',fx:{money:-22,hunger:35,mood:4},r:'“Eh!” She’s angry for one spoonful. Then she gives you all her fishballs.'},
  {t:'“Let’s each pay half.”',s:'lv_half',fx:{money:-11,hunger:35,mood:4},r:'She pays with coins from a sock. It’s a clean sock, she says. She tells you why she keeps money in it, and the story lasts until the tea is cold.'},
  {t:'Let her bargain.',s:'lv_bargain',fx:{money:-10,hunger:35,mood:6},r:'It takes her six minutes. You get RM 2 off and a free barley drink. When you leave, the whole shop says goodbye to her by name.'}]},

{id:'lv_hormiss',t:'You didn’t come for noodles',day:[14,45],at:'phone',h:[14,23],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('miss_lv_hor'),
 l:()=>[['kahmun','you didn’t come, so i ate your noodles'],['kahmun','yours were better than mine'],['kahmun','next time tell me earlier lah. then i don’t need to wear nice shoes and wait']],
 c:[{t:'“I’m sorry. I really forgot.”',s:'lv_sorry',r:'“ok. at least you tell the truth,” she writes. She isn’t angry any more.'},
  {t:'“Something happened with {gran}.”',r:'She asks at once if {gran} is all right, which hospital it is, and if she likes oranges. If it wasn’t true, you will feel bad about it.'},
  {t:'Send her a photo of noodles to say sorry.',s:'lv_sorry',r:'She sends back a photo of one fishball. She forgives you.'}]},

{id:'lv_case2',t:'Who gave you that duck?',day:[24,44],at:'kopi',h:[7,22],who:'gran',lane:'love',when:(S,has)=>has('lv_case'),
 l:()=>[['gran','What’s that on the back of your phone?'],['*','You tell her it’s a duck.'],['gran','I can see it’s a duck. I’m asking who chose it for you.']],
 c:[{t:'“A friend who sells phones.”',s:'lv_duck_open',fx:{gran:3},r:'She turns the phone over and looks at it. “A person who chooses a duck has a good heart,” she says. She likes this friend already.'},
  {t:'“Nobody. It was cheap.”',s:'lv_duck_shut',r:'She peels an orange and gives you the smaller half. She knows you’re lying.'},
  {t:'“Do you want one too?”',s:'lv_duck_two',fx:{money:-15,gran:5},r:'For two days she says no. On the third day she asks if they have a brown one.'}]},

{id:'lv_supper',t:'Supper after ten',day:[46,58],at:'eat',h:[22,2],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('share','lendum'),ask:'Kah Mun invited you: a late supper',
 l:(S,has)=>[['kahmun','You took so long that I ate yours. So I ordered it for you again.'],['kahmun',has('miss_lv_hor')?(has('lv_sorry')?'This time you came! I nearly didn’t wear my nice shoes.':'This time you really came. Good. Sit down.'):has('lv_paid')?'Tonight I pay. Last time you were too fast.':has('lv_half')?'Half each, right? I brought my sock with the coins.':has('lv_bargain')?'I don’t bargain here. This uncle is better at it than me.':has('lv_later')?'Do you remember my coupon? You still owe me noodles.':'I always lose my umbrellas, but I never miss a supper.'],['*','Then she eats a whole roti without a word. That’s not like her.'],['kahmun','You can ask me why I’m so quiet. Most people are happy when I am.']],
 c:[{t:'“Why are you so quiet?”',s:'lv_asked',fx:{hunger:25,money:-9,mood:4},r:'“There’s a letter in my bag. It’s something big,” she says. “I don’t want to talk about it today. I only wanted somebody to know.”',next:'lv_drive',in:4},
  {t:'Don’t ask. Push the last piece of roti over to her.',s:'lv_piece',fx:{hunger:20,money:-9,mood:5},r:'She tears it in two and gives you the bigger piece. She doesn’t say anything.',next:'lv_drive',in:4},
  {t:'“Let’s go for a drive. Anywhere.”',s:'lv_nowhere',need:['dare',55],fx:{hunger:20,money:-9,mood:6},r:'“Now?” She has already picked up her bag. Then she looks at the clock and puts it down. “Not tonight, my mother has the car. But that’s a promise. Don’t go with anybody else.”',next:'lv_drive',in:2},
  {t:'“It’s late. I should go home.”',fx:{hunger:20,money:-9},r:'“Go, go. {gran} is waiting for you, I’m sure.” She stays to finish her tea and listen to the quarrel at the next table.'}]},

{id:'lv_drive',t:'A drive at night',at:'street',h:[20,1],who:'kahmun',lane:'love',cast:KM,ask:'Kah Mun has her mother’s car tonight and wants to go for a drive',...car,
 l:(S,has)=>[['*','It’s her mother’s car. It smells of oranges, and only one speaker works.',{cam:'front'}],['kahmun',has('lv_nowhere')?'You said anywhere. I know a good place.':has('lv_piece')?'You gave me your last piece of roti. So I’m showing you my favourite road.':'Left or right? Don’t think, just say it.',{cam:'her'}],['*','After the last traffic light she stops and turns off the lights. It’s dark, and you can see lots of stars above the hills.',{cam:'back',run:c=>{c.room.scene.userData.lampsOff=1}}],['kahmun','Some days I have to say sorry to forty customers. After a day like that, I come here.',{cam:'her'}],['*','She puts her hand between the two seats, with the palm up. Maybe she’s waiting for you to take it.',{cam:'hand',run:c=>{c.A.kahmun.hands={L:HERS}}}]],
 c:[{t:'Hold her hand.',cam:'hand',act:c=>{c.P.over='place';c.P.hands={R:H(0,.628,.03,[.1,-.05,-1],[-1,-.1,0],.45)};c.A.kahmun.hands={L:{...HERS,c:.45}};c.lookAt(c.A.kahmun,{x:.36,y:1.15,z:-9})},s:'lv_hand',fx:{mood:10},r:'She looks straight ahead and doesn’t dare to look at you. “Okay,” she says after a while. “Okay, okay.” She’s nervous and happy.',next:'lv_sgp',in:5},
  {t:'Turn up the music.',cam:'front',act:c=>{c.gesture(c.P,'give',{at:{x:-.08,y:.63,z:-.60},seconds:2.4})},s:'lv_speaker',fx:{mood:6},r:'It’s an old song. She knows every word except the chorus. On the way back all the lights are green, and she complains that you’ll be home too soon.',next:'lv_sgp',in:5},
  {t:'“This is nice. I’m glad you’re my friend.”',s:'lv_km_friend',fx:{mood:5},r:'She drives for two streets before she answers. “Good,” she says, and kicks off her high heels. “With a friend I don’t need to wear these.”',next:'lv_sgp',in:6}]},

{id:'lv_sgp',t:'The letter in her bag',at:'mall',h:[10,21.5],who:'kahmun',lane:'love',cast:KM,
 l:(S,has)=>[['kahmun','Here, read this. A phone company in Singapore is offering me a job. My own desk. My own chair.'],['*','She has opened and folded the letter so many times that the paper is nearly torn.'],['kahmun',has('lv_asked')?'At supper you asked me why I was quiet. This is why.':'The money is good, that part is easy. But I’d have to leave Ipoh, and I don’t know if I want to.'],['kahmun',has('lv_hand')?'And now there’s you. Why did it have to be now?':has('lv_speaker')?'There’s no music in here, so you can’t stay quiet. Say something.':'So I want to hear what you think. Everybody else will only shout congratulations.']],
 c:[{t:'“Go. I’ll take the bus and visit you.”',s:'lv_go',fx:{mood:-3},r:'“It’s eight hours,” she says. “You’ll get tired of that bus.” She smooths the letter flat on the counter.',next:'lv_mother',in:4},
  {t:'“I’d like you to stay.”',s:'lv_staykm',fx:{mood:2},r:'She nods several times. “Nobody has said that to me,” she says. “They all just said congratulations.”',next:'lv_mother',in:4},
  {t:'“If you didn’t have to care what others think, what would you do?”',s:'lv_watch',r:'She’s about to answer, but a customer asks about a charger. She sells him three. When he’s gone, she’s still thinking about your question.',next:'lv_mother',in:4},
  {t:'“I don’t know either.”',s:'lv_dunno',r:'“Good. Then we both don’t know,” she says. She puts the letter back into her bag, under her lunch box.',next:'lv_mother',in:4}]},

{id:'lv_intro',t:'Grandmother asks Kah Mun three questions',day:[47,64],at:'kopi',h:[8,18],who:'gran',lane:'love',cast:KM,when:(S,has)=>has('share','lendum'),
 l:(S,has)=>[['*','Kah Mun is at the door of the coffee shop with a bag of oranges and the charger you forgot.'],['gran',has('lv_duck_open')?'You’re the one who chose the duck.':has('lv_duck_shut')?'So you’re “nobody”. That’s what I was told when I asked who chose the duck.':has('lv_duck_two')?'I have one too, in brown. Sit down.':'Who is this? Come in or go out. You’re letting the heat in.'],['kahmun','I’m Kah Mun. I sell phones. I also repair them, but I’m better at selling.'],['gran','How much do they pay you? Does your mother cook? Can you carry a tray?'],['kahmun','Not enough. Yes, too much. A tray? One, yes.']],
 c:[{t:'“This is my friend.”',s:'lv_intro_fr',fx:{gran:3},r:'“Friend,” says {gran}, and makes her a soft-boiled egg. Your other friends only got toast. She can see that this one is special.'},
  {t:'“This is Kah Mun.”',s:'lv_intro_name',fx:{gran:4,mood:3},r:'You don’t say what she is to you. {gran} understands, and goes to boil an egg for her.'},
  {t:'Let the two of them talk, and go and wash the cups.',s:'lv_intro_cups',fx:{gran:3},r:'When you come back they’re arguing about the price of eggs. Kah Mun has already eaten one. They like each other.'}]},

{id:'lv_gran_km',t:'The loud one',day:[68,77],at:'kopi',h:[8,20],who:'gran',lane:'love',cast:KM,when:(S,has)=>has('lv_intro_fr','lv_intro_name','lv_intro_cups')&&!has('lv_km_end'),
 l:(S,has)=>[['gran','That girl. The loud one, with the nice shoes.'],['*','She can’t remember the name. She looks at the cups on the table and tries to think of it.'],['gran','Her egg: two minutes, soy sauce, no pepper. That I remember. Is she coming today?'],...(has('lv_intro_fr')?[['gran','You said “friend”. I heard how you said it.']]:[])],
 c:[{t:'“Her name is Kah Mun. She’s coming now.”',s:'lv_comes',fx:{gran:5,mood:4},r:'You secretly send Kah Mun a message. Half an hour later she’s here, out of breath, in two different shoes. She sits down and eats her egg.'},
  {t:'Just tell her the name.',s:'lv_written',fx:{gran:4},r:'“Kah Mun,” she says. “Kah Mun, egg, two minutes.” She writes it on the calendar for tomorrow, so she won’t forget.'},
  {t:'“Not today.”',r:'“Then you eat it,” says {gran}. The egg is already boiled.'}]},

{id:'lv_lang',t:'A boat on the lake',day:[58,76],at:LAKE,h:[18,20.5],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_hand')&&!has('lv_km_end'),ask:'Kah Mun invited you: a boat ride before dark',...boat,
 l:(S,has)=>[['kahmun','I can’t swim. I’m telling you now, so you won’t get a shock later.',{cam:'her'}],['*','However you row, the boat keeps turning left.',{cam:'wide'}],['kahmun',has('both')?'Our first date was at a clinic. The second one is in a broken boat. I’m not complaining.':has('withgran')?'That Saturday you went to the clinic with your grandmother and not out with me. So today you owe me this lake.':has('lv_unsure')?'I told you I won’t wait for ever until you know what you want. But not today. Today we row.':'My mother thinks I’m at the shop counting stock.',{cam:'her'}],['*','On the far side of the lake there’s no path. But somebody over there turns a torch on and off, three times.',{cam:'back',run:c=>{c.room.scene.userData.flash=3}}]],
 c:[{t:'Kiss her on the cheek.',cam:'both',do:'cheek',s:'lv_cheek',fx:{mood:12},r:'“Do that again when the boat goes straight,” she says. It never goes straight. You both laugh.'},
  {t:'Flash your phone light three times to answer.',cam:'back',act:c=>{c.room.scene.userData.flash=6},s:'lv_torch',fx:{mood:9},r:'Nothing happens. Then the light flashes back, three times. She grabs your sleeve with both hands. She’s scared, and she loves it.'},
  {t:'“Give me the other oar. I’ll row.”',cam:'wide',fx:{mood:6,energy:-6},r:'An uncle on the jetty shouts advice in two languages. You land backwards. He claps, and then he charges you for a full hour.'}]},

{id:'lv_jeal',t:'Kah Mun’s cousin saw you',day:[47,75],at:'mall',h:[10,21.5],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_ex_walk','lv_kg_hand')&&has('share','lendum')&&!has('lv_two','lv_km_friend'),
 l:(S,has)=>[['kahmun',has('lv_kg_hand')?'My cousin was by the river. She saw you holding somebody’s hand. It wasn’t my hand.':'My cousin saw you walking around town with somebody. Somebody from KL with very clean shoes, she said.'],['kahmun','I’m not asking you anything. I’m only telling you that I have a cousin.'],['*','She wipes the same phone for the third time. It does bother her.']],
 c:[{t:'“You’re the one I like.”',s:'lv_only',fx:{mood:5},r:'“I know,” she says. “I just wanted to hear you say it.” She calls her cousin, turns on the speaker and makes you say it again.'},
  {t:'“I’m not sure yet what I feel.”',s:'lv_unsure',fx:{mood:-3},r:'She thinks about that. “Okay. But I won’t wait for ever,” she says kindly. Then she sells you a cable you don’t need.'},
  {t:'“Are you jealous?”',r:'“Of those shoes? Always.” She laughs. Then she goes to the back to get something and doesn’t come out for a long time. She’s hurt.'}]},

{id:'lv_km_end',t:'What Kah Mun decided',day:[72,88],at:'kopi',h:[7,20],who:'kahmun',lane:'love',cast:KM,when:(S,has)=>has('lv_go','lv_staykm','lv_watch','lv_dunno')&&!has('gran_goes')&&(has('miss_lv_mother','miss_lv_kmq')||1),/* named here, so that a missed dinner or quarrel still leads to this */
 l:(S,has)=>[...(has('ill')?[['*','The shop is only half open. Your grandmother’s chair is empty. Kah Mun has put an egg in front of it anyway.']]:[]),['kahmun',has('lv_go')?'I signed. I’m going to Singapore. The bus leaves on Sunday night, and my mother has cooked enough for the whole bus.':has('lv_staykm')?'I wrote to them: thank you, but no. I’m staying. Then I ate four slices of toast.':has('lv_watch')?'I thought about what I really want, and I signed. Three months in Singapore, to try. If I don’t like it, I come home.':'The company gave me until June to decide. So we can both go on not knowing.'],
  ...(has('lv_written')?[['*','On the calendar behind her you can still read {gran}’s handwriting: Kah Mun, egg, two minutes.']]:has('lv_comes')?[['*','She boiled the egg herself. Two minutes. She watched the clock the whole time, just like your grandmother does.']]:[]),
  ...(has('lv_case')?[['*','Your phone is on the table between you. The duck on the case has lost an eye.']]:[]),
  ...(has('lv_torch')?[['*','She knocks on the table three times, like the light at the lake, and waits for you to answer.']]:[]),
  ...(has('lv_kq_ask')?[['kahmun','You asked me what I really want. A job I’m good at, and a home where I can be loud. I’ve told four people now. I only know it because you asked.']]:has('lv_kq_right','lv_kq_left')?[['kahmun','We never finished that quarrel. Let’s keep it for when we’re old.']]:has('lv_kq_sorry')?[['kahmun','I told my mother myself. Loudly. She already knew. She had even ironed the letter.']]:[]),
  ['kahmun',elsewhere(has,'Kah Mun')?$c(["And I know about ",0,". You told me yourself, and that was decent of you. But I was so angry that day that I sold eleven chargers."],elsewhere(has,'Kah Mun')):chosen(has)=='nobody'?'You still can’t choose. I’m not waiting any more. I sell things for a living. I can tell when somebody is only looking.':has('lv_unsure')?'And you? Do you know yet what you want? I’m only asking.':has('lv_km_friend')?'You’re the only one who didn’t give me a speech. Please don’t start now.':has('lv_cheek')?'That boat never did go straight. I think about that day a lot.':'Now you say something. Not too nice, please. I have to work later and I can’t cry.']],
 c:[{t:'“I want to be with you, wherever you work.”',s:'lv_km_yes',when:(S,has)=>!has('lv_km_friend')&&free(has,'Kah Mun'),fx:{mood:12},r:(S,has)=>$c(["“Louder,” says Kah Mun. “I’m a loud person.” So you say it again, louder, and ",0],has('ill')?'outside somebody stops sweeping to listen.':'the people at the front table put down their cups to look.')},
  {t:'“Send me a message every day when you’ve eaten.”',s:'lv_km_eaten',fx:{mood:6},r:'“Only that?” “Only that.” She has only just reached the door when the first one comes: “eaten”.'},
  {t:'“I like us as we are. As friends.”',s:'lv_km_friend',fx:{mood:3},r:'“Then don’t change,” she says, and eats your toast as well.'}]},

// ---------- Kugan ----------
{id:'lv_wrong',t:'A wrong number',day:[2,34],at:'phone',h:[17,23],who:'kugan',lane:'love',
 l:()=>[['*','A message from a number you don’t know.'],['kugan','Ma, I’m on the train. Please don’t bring food to the station. People look'],['kugan','Okay okay, bring food. But not the big box']],
 c:[{t:'“Wrong number. How big is the big box?”',s:'lv_box',fx:{mood:5},r:'“oh no, sorry. so big that it once had its own seat,” he writes. You find out what happened: his mother’s number ends in 4 and yours ends in 7.',next:'lv_wrong2',in:7},
  {t:'Pretend to be his mother: “Wear a jacket. The train is cold.”',s:'lv_ma',fx:{mood:6},r:'“ok ma.” A long time later: “you’re not my mother, are you? she would have asked what I ate”',next:'lv_wrong2',in:7},
  {t:'“Wrong number.”',s:'lv_curt',r:'“Sorry! Sorry. Good night.” You’re both very polite.',next:'lv_wrong2',in:9},
  {t:'Don’t answer.',s:'lv_curt',r:'Half an hour later: “ma??” Then he sends a photo of the hills from the train window. After that, nothing.',next:'lv_wrong2',in:9}]},

{id:'lv_wrong2',t:'Not a mistake this time',again:1,at:'phone',h:[10,22.5],who:'kugan',lane:'love',
 l:(S,has)=>[['kugan',has('lv_curt')?'Hello, it’s the wrong number from last time. This time it’s not a mistake. I’m Kugan':has('lv_ma')?'Kugan here, the wrong number from last time. I did wear the jacket':'Kugan here, the wrong number from last time. This week my mother’s box needed two seats'],['kugan','We play badminton, but we’re only three. We need one more for doubles'],['kugan','Do you have sports shoes? Want to join us?']],
 c:[{t:'“I have shoes. But I can’t play.”',r:'“perfect, we can’t either,” he writes, and sends you the name of the hall.',next:'lv_court1',in:3},
  {t:'“Is there food afterwards?”',r:'“we go there for the food. we only tell people it’s for badminton”',next:'lv_court1',in:3},
  {t:'“Not for me. But thanks.”',s:'lv_nocourt',r:'“no problem. if you change your mind, just message me. this number is correct haha”'}]},

{id:'lv_court1',t:'Twenty-one to six',at:STAD,h:[19.5,23],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>has('lv_wrong2')&&!has('lv_nocourt')&&wd(S,4,5,6),ask:'Kugan invited you: badminton, then food',
 l:()=>[['*','You played, and you lost 21 to 6. One of your six points was an accident.'],['kugan','In the first minute you hit me on the forehead. That’s when I knew you’d fit in with us.'],['*','There are four glasses of lime juice on the table. No sugar, because Coach Bal is watching.'],['kugan','I tell people I come home at the weekend for my mother. It’s also for this.']],
 c:[{t:'“Same time next week?”',s:'lv_regular',fx:{mood:7,energy:-12},r:'“You said it first,” says Kugan. “Here that means you have to book the court.”'},
  {t:'Pay for everybody’s lime juice.',s:'lv_regular',fx:{money:-12,mood:6,energy:-12},r:'They all shout no, but nobody gets up to pay. “Now you have to come back,” says Kugan. “Or we’ll owe you for life.”'},
  {t:'“Once was enough. My arm hurts.”',s:'lv_once',fx:{energy:-12},r:'He shakes your other hand. “It was fun having you,” he says.'}]},

{id:'lv_station',t:'You’re not my mother',day:[47,47],at:TRAIN,h:[20,23],who:'kugan',lane:'love',when:(S,has)=>has('lv_wrong'),ask:'Kugan’s mother asks you: bring his food box to the station tonight',
 l:(S,has)=>[['*','Kugan’s mother found your number. It’s almost the same as hers. She has to finish flower garlands for a wedding tomorrow, so she asks you to bring the food box to the station for him.'],['*','The box is heavy and still warm. The train comes in and the doors open.'],['kugan','You’re not my mother.'],['kugan',has('lv_ma')?'But you did tell me to wear a jacket, just like her.':has('lv_nocourt')?'And you don’t even play badminton.':has('lv_box')?'Now you know how big the box is.':'So this is the big box.']],
 c:[{t:'“Your mother is busy, so I’m bringing the food. Shall we eat it together?”',s:'lv_boxme',fx:{hunger:35,mood:8},r:'You sit on a bench and eat straight from the box. There are three curries. At the second one he closes his eyes, it’s so good.',next:'lv_marry',in:6},
  {t:'“How was your week?”',s:'lv_week',fx:{mood:5},r:'He thinks about it until you reach the taxis. “I sat at a computer and pressed buttons,” he says. “Nobody ever asks me that. They only ask about the traffic.”',next:'lv_marry',in:6},
  {t:'Give him the box and wave goodbye.',s:'lv_wave',fx:{mood:3},r:'At the corner he turns round and holds the box high over his head to thank you. The whole car park can see him.',next:'lv_marry',in:7}]},

{id:'lv_marry',t:'Kugan’s mother',day:[49,69],at:LI,h:[14,19],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>has('lv_regular','lv_boxme','lv_week','lv_wave')&&wd(S,5,6)&&S.day<70,
 l:(S,has)=>[['vani',has('lv_boxme','lv_week','lv_wave')?'Hold this thread for me. Good. You’re the one who brought the box to the station.':has('miss_lv_station')?'You’re the one who couldn’t go to the station that day. Never mind, he ate at home. Here, hold this thread for me.':'Hold this thread for me. So you’re the friend from badminton.'],['vani','My son is twenty-nine and not married. When I was twenty-nine, he could already read.'],['kugan','Ma...'],['vani','I’m not asking him. I’m only counting. You ask him when he will marry.']],
 c:[{t:'“When the train comes on time.”',s:'lv_joke',fx:{mood:6},r:'She laughs so much that she drops the thread. Everybody knows the train is always late. Behind the flowers Kugan silently says “thank you”.',next:'lv_river',in:1},
  {t:'“He’s good company. That’s harder to find than somebody to marry.”',s:'lv_company',need:['heart',50],fx:{mood:6},r:'Everybody goes quiet. She makes the garland a bit longer and hangs it on your bag. She likes you.',next:'lv_river',in:1},
  {t:'“Please don’t ask me next.”',s:'lv_notme',fx:{mood:4},r:'“You are next,” she says. “He was only for practice.” Kugan pulls you out by the sleeve.',next:'lv_river',in:1}]},

{id:'lv_river',t:'Past the car, twice',at:RIVER,h:[20,23],who:'kugan',lane:'love',stay:sun,again:3,soon:1,when:(S,has)=>has('lv_joke','lv_company','lv_notme')&&!has('lv_kg_end')&&wd(S,4,5,6),ask:'Kugan invited you: a walk by the river',
 l:(S,has)=>[['kugan','In KL I walk on a machine and look at a picture of a river. This one is real.'],['kugan',has('lv_notme')?'My mother asked about you again. I told her you’re bad at badminton, but you have a kind face.':has('lv_company')?'What you said to my mother, the whole street knows it by now.':$c(["You told my mother I’d get married when the train is on time. Well, it was on time ",0,". She has already bought a new sari."],wd(S,4)?'tonight':'on Friday')],['*','The lights in the trees change from blue to green. Neither of you says anything. You’re both a bit nervous.'],['*','You’ve walked past his car twice now. Neither of you wants to go home yet.']],
 c:[{t:'Take his hand.',do:'hand',s:'lv_kg_hand',fx:{mood:11},r:'He looks down to see whose hand it is. “Oh good,” he says. You walk past the car again.',next:'lv_kgq',in:1},
  {t:'Walk on and say nothing.',do:'walk',s:'lv_kg_walk',fx:{mood:6},r:'It feels good, even without talking. On the bridge he says, “Next week again.” He isn’t asking. He knows you’ll come.',next:'lv_offer',in:3},
  {t:'“I’m glad you sent it to the wrong number. I needed a friend.”',s:'lv_kg_friend',fx:{mood:6},r:'“Me too,” he says at once. Then he talks about rackets for fifteen minutes without stopping.',next:'lv_offer',in:6}]},

{id:'lv_offer',t:'Should he move back to Ipoh?',at:'cafe',h:[10,18],who:'kugan',lane:'love',stay:sun,again:2,soon:1,when:(S,has)=>wd(S,5,6)&&(has('lv_kg_walk','lv_kg_friend','lv_kgq','miss_lv_kgq')||has('lv_kg_hand')&&!!elsewhere(has,'Kugan')),
 l:(S,has)=>[['kugan','I’ve been offered a job here in Ipoh. The same work, a smaller company, a lot less money.'],['kugan','Please don’t say it’s wonderful. My mother will tell me not to come, for my own good. When she’s so kind it only makes it harder.'],['*','He has made a table on his laptop to compare them: KL on the left, Ipoh on the right. One row says “curry”.'],['kugan',has('lv_kg_hand')?'One row has your name. It’s still empty. I wanted to ask you first.':'One row says “people”. For KL, I could only think of the guard downstairs.']],
 c:[{t:'“I’d like you to come back.”',s:'lv_kg_here',fx:{mood:7},r:'He types one word on the Ipoh side and doesn’t let you see it. “Noted,” he says. His ears are red.',next:'lv_kg_end',in:4},
  {t:'“Where do you sleep better?”',s:'lv_kg_sleep',fx:{mood:3},r:'“I have a very expensive bed in KL,” he says. “But I only sleep well on the train home.” Then he hears what he just said.',next:'lv_kg_end',in:4},
  {t:'“Keep the good job. There’s always the train.”',s:'lv_kg_far',fx:{mood:2},r:'“I always sit in 14A,” he says. “Okay. But then you have to come to the platform sometimes. That’s the deal.”',next:'lv_kg_end',in:4}]},

{id:'lv_kg_end',t:'Seat 14A',day:[72,88],at:TRAIN,h:[7,22.5],who:'kugan',lane:'love',stay:S=>wd(S,6)?2:1,/* the last train on Sunday, or the first on Monday */again:2,soon:1,when:(S,has)=>has('lv_kg_here','lv_kg_sleep','lv_kg_far')&&S.day<89&&!has('gran_goes')&&wd(S,6,0),
 l:(S,has)=>[...(has('lv_kg_far')?[['kugan',$c([0," The second box is for you, to take home."],has('lv_joke')?'The train is on time again. My mother is running out of saris to buy. And she packed food for two.':'Coach 4, as always. My mother packed food for two today.')]]:[['*','The train to KL leaves without him. He stands next to you with no bags. He has chosen Ipoh.'],['kugan','That’s my seat going away, and I’m not in it. I’ve never seen it from the platform.']]),...(has('lv_gq_say','lv_gq_wait','lv_gq_home')?[['kugan','The aunty in green from the wedding rang. This time I told her who you really are to me, with your name. She had to sit down. Then she asked what you like to eat.']]:[]),['kugan',chosen(has)=='nobody'?'I heard you still can’t choose between us. I made a table to compare, and then I deleted my own column. It’s okay. I’ll be fine.':elsewhere(has,'Kugan')?$c(["I heard about you and ",0,". I’m happy for you. Give me until Friday and I’ll be fine with it."],elsewhere(has,'Kugan')=='Kah Mun'?'the phone shop girl':elsewhere(has,'Kugan')):has('lv_kg_hand')?'I told my mother about us. She said, “I know. Why do you think I made the flowers?”':has('lv_kg_friend')?(has('lv_kg_far')?'You said you needed a friend. So, friend, hold this while I look for my ticket.':'You said you needed a friend. Good. Friends help to move beds. See you on Saturday.'):has('lv_kg_walk')?'I told my mother about our walk on the bridge. She said, “And? What did you say?” I said, “Next week again.”':'I told my mother about the job in Ipoh. She cried. Then she asked if I’d still need the big box.']],
 c:[{t:'Kiss him on the cheek.',do:'kiss',s:'lv_kg_kiss',when:(S,has)=>!!has('lv_kg_hand')&&free(has,'Kugan'),fx:{mood:12},r:'The man with the broom sees it and kindly goes to sweep somewhere else.'},
  {t:'“I’ve booked the badminton court.”',when:(S,has)=>!!has('lv_court1'),fx:{mood:6},r:'“For four?” “For four.” He’s so happy that he goes home the long way, past the racket shop.'},
  {t:'“Come, let’s see if your mother is outside.”',fx:{mood:5},r:'She is. She says she was just passing by. She’s holding another box of food.'}]},

// ---------- Kelvin ----------
{id:'lv_quest',t:'Player two',day:[8,42],at:'mall',h:[11,21],who:'kelvin',
 l:()=>[['kelvin','It’s game night at my shop. I have nineteen people and I need twenty. Do you know how to play? Say no, then I can teach you.'],['*','On the counter stands a little model of an old man. He’s as big as your thumb and holds a tiny umbrella.'],['kelvin','Don’t touch him, he’s still wet. I mean the paint.']],
 c:[{t:'“No. Teach me.”',s:'lv_cards',fx:{mood:7,energy:-6},r:'You lose to a boy of nine and then to his mother. At ten Kelvin writes your name on a sticker and puts it on the wall. You’re a member now.',next:'lv_quest2',in:14},
  {t:'Ask how much the little model costs.',s:'lv_tiny',fx:{mood:4},r:'“He’s not for sale,” says Kelvin. Then he wraps the little man in tissue and gives him to you.',next:'lv_quest2',in:14},
  {t:'“Another night.”',r:'“Okay. Nineteen is also fine,” he says, and goes to ring his mum to ask her.'}]},

{id:'lv_quest2',t:'Side quest',at:'phone',h:[10,23],who:'kelvin',lane:'love',
 l:(S,has)=>[['kelvin','SIDE QUEST: dinner at the stadium food court. Players: 2'],['kelvin','To be clear, this isn’t game night. It’s a date. I looked up how to ask'],['kelvin',has('lv_cards')?'Also, I let you win one round that night. Now you know all my secrets':'You can bring the little old man as a witness']],
 c:[{t:'“Quest accepted.”',s:'lv_kv_yes',fx:{mood:6},r:'Nothing for four minutes. Then: “ok. OK. my mum is asking why I shouted”',next:'lv_kv_din',in:3},
  {t:'“You’re one of my favourite people here. But no, not a date.”',s:'lv_kv_no',fx:{mood:-2},r:'“Thank you for telling me straight,” he writes. And then: “your name stays on the wall. the wall is for ever”',next:'lv_kv_late',in:16},
  {t:'“Can I answer tomorrow?”',s:'lv_kv_tmr',r:'“take your time,” he writes. “there’s no timer”',next:'lv_kv_late',in:16},
  {t:'Put the phone away and don’t answer.',s:'lv_kv_tmr',r:'You see him typing, then stopping, twice. He doesn’t ask again.',next:'lv_kv_late',in:16}]},

{id:'lv_kv_din',t:'Players: two',at:STAD,h:[19.5,22.9],who:'kelvin',lane:'love',ask:'Kelvin invited you: dinner at the stadium food court',
 l:()=>[['*','He’s wearing a new shirt with a collar. The price tag is still hanging from the sleeve. He hasn’t noticed.'],['kelvin','I made a list of things to talk about. My mum found it and added two more.'],['kelvin','Number one. What did you want to be when you were ten?'],['*','While he waits, he draws the old Ipoh Parade on a napkin. He remembers every shop that used to be there.']],
 c:[{t:'“Somebody who gets asked nice questions like that.”',do:'hug',s:'lv_kv_next',fx:{money:-18,hunger:35,mood:9},r:'After that he forgets questions two to nine. You hug in the car park, and the price tag scratches your ear.',next:'lv_kv_late',in:14},
  {t:'Tell him about the price tag.',s:'lv_kv_next',fx:{money:-18,hunger:35,mood:8},r:'He goes red. Then he shows the sleeve to the next table. “Half price,” he tells them.',next:'lv_kv_late',in:14},
  {t:'“I think we’re friends, Kelvin. Good friends.”',s:'lv_kv_no',fx:{money:-18,hunger:35},r:'He looks at his list. “That was question four,” he says. “I was hoping we wouldn’t get to it.” He’s a bit sad. You share the last satay.',next:'lv_kv_late',in:14}]},

{id:'lv_kv_late',t:'Twenty chairs',day:[46,88],at:'mall',h:[11,21],who:'kelvin',lane:'love',when:(S,has)=>has('lv_kv_yes','lv_kv_no','lv_kv_tmr')&&!has('gran_goes'),
 l:(S,has)=>[['kelvin',has('miss_lv_kv_din')?'You didn’t come to dinner that night. I took the shirt back to the shop, I still had the receipt. It’s fine. I ate your satay.':has('lv_kv_next')?'I kept the price tag from that night. Don’t think I’m strange.':has('lv_kv_no')?'I told my mum you said no. She says you have good manners.':'You never gave me an answer. That’s okay. That’s also an answer.'],['kelvin','Tonight we’re twenty. Exactly twenty. Count the chairs.'],['*','One chair has a cushion and a sticker with your name. You’re number twenty.'],...(has('lv_vq_talk')?[['kelvin','I pay off a bit of my debt every Monday now. When you helped me with the numbers, you wrote “Mondays” and underlined it. My mum has framed that paper.']]:has('lv_vq_hard')?[['kelvin','I sold the big dragon model to a dentist and paid the electricity bill. The lights are on. You were right not to joke about it that day.']]:has('lv_vq_joke')?[['kelvin','My mum found the unpaid bills. Now she sits at the till every Monday. She never jokes about money. She’s scary.']]:[]),
  ...(elsewhere(has,'Kelvin')?[['kelvin',$c(["I heard about you and ",0,". Your name is still on the wall. I’ve only moved your chair next to my mum’s. She asked for that."],elsewhere(has,'Kelvin'))]]:chosen(has)=='nobody'?[['kelvin','I heard you still can’t choose. That’s okay. But I’m not going to sit here and wait for it.']]:[]),
  ...(has('lv_tiny')?[['kelvin','How is the little old man? Does he still have his umbrella?']]:[])],
 c:[{t:'Kiss him on the cheek. Everybody is watching.',s:'lv_kv_kiss',when:(S,has)=>!!has('lv_kv_next')&&free(has,'Kelvin'),fx:{mood:11},r:'Nineteen people suddenly look down at their cards and pretend they saw nothing. “Critical hit!” says the boy of nine.'},
  {t:'Sit down and play.',fx:{mood:7,energy:-6},r:'You’re out after four turns. The boy of nine pats your arm and explains everything you did wrong.'},
  {t:'“I can’t tonight. I have to be with {gran}.”',fx:{mood:2},r:'He nods and takes something from behind the till: a tiny model of an old lady with a coffee pot. He made it for your grandmother. “For her window,” he says. “The paint is dry.”'}]},

// ---------- Wani ----------
{id:'lv_song',t:'The second verse',day:[7,32],at:SONG,h:[20,22.4],who:'wani',
 l:()=>[['*','A girl sings with her guitar on the corner by Gerbang Malam. After the chorus most people clap and leave.'],['wani','There’s a second verse. Everybody always leaves before the second verse.'],['*','Nobody is left, so she says it to a lamp post.']],
 c:[{t:'Stay and hear the rest.',s:'lv_verse2',fx:{mood:7},r:'It’s a song about a bus that never waits for anybody, but the driver waits for her. Then the real bus comes, and she runs for it with her guitar.',next:'lv_askw',in:14},
  {t:'Ask if you can request a song.',s:'lv_request',fx:{mood:5},r:'“No,” says Wani. “Which one?” She sings it anyway, twice as fast, to get it over with.',next:'lv_askw',in:14},
  {t:'Put RM 2 in her box and walk on.',fx:{money:-2,mood:2},r:'“Thaaank you,” she sings after you.'}]},

{id:'lv_askw',t:'Seven minutes until the bus',at:SONG,h:[20.5,23.5],who:'wani',lane:'love',
 l:(S,has)=>[['wani',has('lv_request')?'You’re the one who requested a song. I’ve nearly forgiven you.':'You’re the one who stayed for the second verse.'],['wani','My bus comes in seven minutes. The driver knows me. He waits for me.'],['*','She sits down on her guitar case and moves over to make room for you.']],
 c:[{t:'“Would you have dinner with me? Just the two of us.”',s:'lv_wani_no',fx:{mood:-4},r:'“No,” says Wani. She says it gently and looks at you. “There’s already somebody. But I hope you’ll still come and hear me sing. Is that rude?” Tonight, of all nights, the bus is on time.',next:'lv_song2',in:20},
  {t:'“What rhymes with bus?”',fx:{mood:5},r:'“Us,” she says at once, and makes a face. “Too easy. Go home and find me a harder one.”',next:'lv_song2',in:20},
  {t:'Wait with her and say nothing.',s:'lv_unsaid',fx:{mood:3},r:'Seven minutes is a long time. She hums. When the bus doors open she says, “You wanted to tell me something.” You don’t say it, and she doesn’t push you.',next:'lv_song2',in:20}]},

{id:'lv_song2',t:'Front row',at:SONG,h:[20,22.4],who:'wani',
 l:(S,has)=>[['wani',$c(["This is a new song. It’s called “Front Row”. ",0],has('lv_verse2')?'For you, I’ll start with the second verse.':'It’s about you. Don’t be shy.')],['*',has('lv_wani_no')?'One line is about somebody who asked her out at a bus stop. She looks at you when she sings it. The person in the song is brave, and gets home safely.':has('lv_unsaid')?'In the middle there are no words for a long time. She only hums. You know it’s about the seven minutes when you waited together and said nothing.':'Every second line rhymes with “bus”. She has found fifteen words.'],['wani','A record company in KL wants this song. But they want me to take out the Ipoh words.']],
 c:[{t:'“Without them it’s a different song.”',fx:{mood:6},r:'“That’s what I think too,” she says. She sits on the kerb and writes one line to say no. She reads it to you twice before she sends it.'},
  {t:'“Go and sing there. We’ll hear you here.”',fx:{mood:4},r:'She tunes her guitar, though it doesn’t need it. “Five hundred people would hear me,” she says. “But not one of them knows my bus driver.” She hasn’t said no.'},
  {t:'Be the first to clap.',fx:{mood:8},r:'At first you’re the only one. Then the satay man puts down his fan and claps too.'}]},

// ---------- the table under the fan ----------
{id:'lv_fan',t:'The table under the fan',day:[4,22],at:'kopi',h:[7,10],who:'aisyah',lane:'friend',
 l:(S,has)=>[['*',S.seen?.d1||has('alone5')?'The shop is full. Only the table under the fan has a free seat. Aisyah is asleep there, sitting up, still in her hospital shoes.':'The shop is full. Only the table under the fan has a free seat. A woman in hospital shoes is asleep there, sitting up.'],['aisyah','I’m not asleep. I’m only resting my eyes. I worked all night.'],['aisyah','Sit down. But please don’t tell me anything medical.']],
 c:[{t:'Eat quietly and wake her at eight.',s:'lv_wake',fx:{aisyah:5,hunger:15},r:'At eight you tap the table. She’s up and gone in a minute. When you want to pay, you find out that she has already paid for your coffee.',next:'lv_fan2',in:7},
  {t:'“Then tell me something that isn’t medical.”',s:'lv_onething',fx:{aisyah:6,social:5},r:'She thinks for so long that you think she’s asleep again. “I’ve been to the sea twice in my life,” she says.',next:'lv_fan2',in:7},
  {t:'Put your head on the table and nap too.',s:'lv_nap',fx:{aisyah:4,energy:10},r:'Somebody turns down the radio for the two of you. When you wake up, there’s toast in front of you and a note from her: eat.',next:'lv_fan2',in:7}]},

{id:'lv_fan2',t:'The rules of our table',at:'kopi',h:[7,10],who:'aisyah',lane:'friend',
 l:(S,has)=>[['aisyah','You’re late. This is our table now, so we need rules.'],['aisyah',has('lv_nap')?'Rule one: no snoring. Last time that was you, not me.':has('lv_onething')?'Rule one: we each tell one thing that isn’t medical. It’s your turn.':'Rule one: we leave at eight. You woke me right on time last week.'],['aisyah','Rule two: nobody says “you look tired”.']],
 c:[{t:'“Rule three: whoever is late pays.”',s:'lv_rule',fx:{money:-8,aisyah:5,hunger:15},r:'So you pay today. She slowly orders a second egg, just to tease you.'},
  {t:'“I can’t promise to come every week.”',s:'lv_loose',fx:{aisyah:3,hunger:15},r:'“I didn’t ask you to promise,” she says. “The table is here. Come when you can.”'},
  {t:'Tell her how things really are at home.',s:'lv_toldher',fx:{aisyah:7,mood:5},r:'You talk until the toast is cold. She doesn’t give you advice. She only asks what {gran} ate yesterday and who cut up her food.'}]},

{id:'lv_sunset',t:'The same table, at sunset',day:[37,64],at:'kopi',h:[18.8,20.5],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_rule','lv_loose','lv_toldher'),
 l:S=>[['*','It’s the fasting month, and Aisyah doesn’t eat in the day. So now you meet in the evening, at the same table under the fan.'],['aisyah',S.look?.e=='m'?'Three dates. One for you, one for me, and one for whoever had the worse day.':'You can eat first, I don’t mind. No? Then wait with me. There are three dates. We’ll fight for the last one.'],['*','You hear the call to prayer. Now she can eat. For a minute everybody just eats and drinks.'],['*','The uncle at the next table looks at her and then at you. “So when’s the wedding?”']],
 c:[{t:'“She only likes me for my table.”',s:'lv_uncle',fx:{aisyah:5,mood:6,hunger:20},r:'“It has a fan,” says Aisyah. The uncle says that’s how it started with his wife.'},
  {t:'“She’s my friend. That’s all it is.”',s:'lv_just',fx:{aisyah:8,mood:6,hunger:20},r:'Aisyah is pleased. “Please say that again next week,” she says. “Nobody ever believes that people can just be friends.”'},
  {t:'Let her answer.',s:'lv_uncle',fx:{aisyah:4,mood:5,hunger:20},r:'“Uncle, I have thirty patients and only one table to rest at,” she says. “Please leave my table alone.”'}]},

{id:'lv_sea',t:'Her third time at the sea',day:[67,77],at:'phone',h:[9,21],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_uncle','lv_just','lv_toldher','lv_rule'),
 l:(S,has)=>[['aisyah','I have a whole day off tomorrow! I checked it three times.'],['aisyah',has('lv_onething')?'I’m going to the sea. You know I’ve only been twice, so this is number three.':'I’m going to the sea. I’ve only been twice in my life. It’s embarrassing.'],['aisyah',has('lv_toldher')?'There’s a seat in the car for you. I asked two people if they could sit with your grandmother. They both said yes at once.':'There’s a seat in the car. Do you want to come?']],
 c:[{t:'“I’ll bring the food!”',s:'lv_sea_yes',fx:{aisyah:10,mood:12,energy:-10,money:-20},r:'The sea is brown and warm and very big. She stands in the shallow water for an hour with her shoes in her hand. Her phone rings in the car, and she lets it ring.'},
  {t:'“I can’t leave {gran}.”',s:'lv_sea_no',fx:{aisyah:4,gran:4},r:'At noon she sends a photo of her feet in the water. In the evening there’s a small bottle of sand on the counter for you. It has a hospital label with the date and time.'},
  {t:'“Go by yourself. For one day, don’t look after anybody.”',s:'lv_sea_alone',fx:{aisyah:7},r:'She answers an hour later. “I’d forgotten I could do that,” she writes. She’s back at nine, sunburnt on one side and happy.'}]},

{id:'lv_door',t:'Rule two',day:[79,91],at:'kopi',h:[7,10],who:'aisyah',lane:'friend',when:(S,has)=>has('lv_sea_yes','lv_sea_no','lv_sea_alone','lv_loose','lv_rule','lv_toldher'),
 l:(S,has)=>[['aisyah','Sit down. I’m not here as a nurse today. I’m here as your friend.'],...(has('lv_sea_yes')?[['*','There’s still sand from the beach in her bag. Some falls on the table.']]:has('lv_sea_no')?[['*','The little bottle of sand she gave you is in your pocket. You don’t remember putting it there.']]:has('lv_sea_alone')?[['*','Her nose is peeling from the sun, on one side.']]:[]),['aisyah',has('lv_just')?'I tell people about our table, you know. I say, that’s my friend, and that’s all.':has('lv_wake')?'You sleep. I’ll wake you at eight. You did that for me once.':'I was here last week too and kept your chair for you. A man wanted to take it, so I coughed at him until he left.'],['aisyah','I’m ordering you an egg. You need to eat something.']],
 c:[{t:'Sleep a bit, sitting up.',fx:{energy:15,aisyah:3},r:'At eight she taps the table. She has already paid for your coffee.'},
  {t:'Tell her what you’re afraid of.',fx:{aisyah:6,mood:4},r:'She doesn’t tell you that everything will be all right. She gives you the toast. When the toast is gone, she still stays with you.'},
  {t:'“You look tired.”',fx:{aisyah:5,mood:8},r:'“RULE TWO!” shouts Aisyah, and the whole shop turns round. You both laugh for a long time.'}]},

// ---------- somebody from before ----------
{id:'lv_ex1',t:'A box in Kuala Lumpur',day:[9,26],at:'phone',h:[19,24],who:'remy',lane:'love',cast:RE,
 l:()=>[['remy','hey. it’s remy. there’s still a box of your things in our old flat'],['remy','one lamp, the good knife, nine socks'],['remy','no rush. how is life up there without me?']],
 c:[{t:'“Keep the lamp. You always liked it.”',s:'lv_lamp',r:'“i did,” writes Remy. You can see Remy typing for a while, but nothing more comes.',next:'lv_ex2',in:18},
  {t:'“It’s quiet here. I like it.”',s:'lv_goodq',fx:{mood:3},r:'“you used to hate quiet,” writes Remy. You open the window and listen for a minute. No, you really like it.',next:'lv_ex2',in:18},
  {t:'Don’t answer tonight.',s:'lv_ex_late',r:'You put the phone down. Nine socks. You’d been looking for those.',next:'lv_ex2',in:18}]},

{id:'lv_ex2',t:'Nine socks',at:'cafe',h:[11,22],who:'remy',lane:'love',cast:RE,ask:'Remy is in Ipoh for two days and has your box',
 l:(S,has)=>[['*','Remy is here for two days with your box, in very clean city shoes. The two of you used to be together.'],['remy','I queued for an hour for bean sprout chicken. Nobody was in a hurry. So strange.'],['remy',has('lv_lamp')?'I brought the lamp after all. It’s not the same without you complaining that it’s too bright.':has('lv_ex_late')?'You didn’t answer my message, so I brought the socks myself.':'Okay, you were right. It’s quiet here, and it’s nice.'],['remy','Do you ever think about the old days? Us, the flat, all that?']],
 c:[{t:'“Come. I’ll show you the town.”',s:'lv_ex_walk',fx:{mood:5,energy:-8},r:'You show Remy the lane, the river and the peanut man. In the evening you notice that you said “we” all day. You meant the people of Ipoh, not you and Remy.'},
  {t:'“Sometimes. Less than I expected.”',s:'lv_ex_less',fx:{mood:3},r:'Remy stirs the coffee for a while. “Me too,” says Remy. “That’s a bit sad.” You hug and say goodbye.'},
  {t:'“Thanks for the socks.”',s:'lv_ex_less',r:'You both look into the box. There are ten socks. Whose is the extra one? Neither of you asks.'}]},

// ---------- half an umbrella ----------
{id:'lv_sun',t:'Sharing an umbrella',day:[3,24],at:'street',h:[11,16],who:'manjit',lane:'friend',
 l:()=>[['*','It’s midday, and there’s no shade on the road. Somebody behind you holds an umbrella over your head. She’s a retired teacher.'],['manjit','You’ll get sunstroke like that. Walk with me to the corner.'],['manjit','Look at that sign: “NO PARKING INFRONT”. “In front” is two words. I’ve written to the council about it twice.']],
 c:[{t:'Carry the umbrella for her.',s:'lv_hold',fx:{mood:4},r:'You hold it too high. She corrects that too.'},
  {t:'Ask which other signs are wrong.',s:'lv_signs',fx:{mood:6,social:5},r:'You walk to the corner, and the next one, and the one after that. Seven signs are wrong. The one at the laundry is the worst.'},
  {t:'“I’m fine, thank you.”',s:'lv_fine',r:'“I didn’t ask if you were fine,” she says. She walks next to you with the umbrella anyway. She’s going the same way, she says.'}]},

{id:'lv_sun2',t:'Two words',day:[56,90],at:'street',h:[10,17],who:'manjit',lane:'friend',when:(S,has)=>has('lv_hold','lv_signs','lv_fine'),
 l:(S,has)=>[['*','The council has painted the sign again. Now it says: NO PARKING IN FRONT.'],['manjit','Two words! It took them so long. They did it because of my letters, and I’m very proud.'],['manjit',has('lv_hold')?'It’s you. You hold the umbrella too high. Here, practise.':has('lv_signs')?'Six more signs to go. I saved the laundry one so we can look at it together.':'Are you still fine? Good. Walk with me anyway.']],
 c:[{t:'Take the umbrella and walk with her.',fx:{mood:6},r:'At her gate she doesn’t take it back. “I have two,” she says. “Keep it, and share it with somebody who has no hat.”'},
  {t:'Go and see the sign at the laundry.',fx:{mood:9},r:'DROP YOUR TROUSERS HERE FOR BEST RESULT. It sounds like you should take them off right there. “Results,” says Cikgu Manjit. “With an s.” That’s all she sees wrong with it. You laugh so much that you have to sit down on the kerb.'},
  {t:'“Another day, Cikgu.”',r:'“’Another day’ is also two words,” she says. “Good. You were listening.”'}]},

// ---------- questions ----------
{id:'lv_ny',t:'Five questions at New Year',day:[34,35],at:'home',h:[9,21],who:'lv_aunt',lane:'love',cast:AU,
 l:()=>[['*','It’s Chinese New Year. Aunty Soh Eng from across the road brings oranges. She sits down and starts asking you questions.'],['lv_aunt','Married? No? Are you seeing somebody? How much do they pay you? You’ve got thinner. Stand up. No, fatter.'],['gran','Eat a biscuit.'],['*','She says it to the neighbour and holds out the whole tin, to keep her mouth busy.']],
 c:[{t:'“Next question, please.”',s:'lv_aunt_next',fx:{mood:3},r:'There is one. There are many more. You get an orange for every answer, so it’s a bit like a job.'},
  {t:'“There’s somebody. Maybe.”',s:'lv_aunt_maybe',fx:{mood:4},r:'{gran} stops with the lid in her hand. By lunchtime the whole street knows that you may be seeing somebody, and that this somebody has very nice hair.'},
  {t:'Ask her all five questions back.',s:'lv_aunt_back',fx:{social:6,mood:5},r:'“Married for forty-four years. No salary. Fatter,” she says. She laughs, and then she stops. “You know, nobody ever asks me anything back.”'}]},

{id:'lv_aunt2',t:'Soup, and no questions',day:[79,91],at:'home',h:[10,20],who:'lv_aunt',lane:'friend',cast:AU,when:(S,has)=>has('lv_aunt_next','lv_aunt_maybe','lv_aunt_back'),
 l:(S,has)=>[['*','Aunty Soh Eng from across the road is at the door. This time she has brought a pot of soup.'],['*','You wait for her five questions.'],['lv_aunt','It’s hot. Don’t put it straight on the wood.'],['lv_aunt',has('lv_aunt_back')?'At New Year you asked about me too. So today I’m asking about you. Are you sleeping?':has('lv_aunt_maybe')&&has('lv_hand','lv_kg_hand','lv_kv_next','lv_km_yes')?'And tell your “maybe” to come and eat too. There’s enough soup.':'No questions today. Just eat well.']],
 c:[{t:'Tease her: “Married? How much do they pay you?”',fx:{mood:8,social:5},r:'She stares at you. Then she laughs so much that she has to hold on to the door. “Fatter,” she says and wipes her eyes. “You can say it. Fatter.”'},
  {t:'Get two bowls and ask her to eat with you.',fx:{hunger:30,mood:5},r:'She eats with you and tells you how to cook it. Usually she only asks questions. Today, for the first time, she really tells you about herself.'},
  {t:'Thank her and take the pot.',fx:{hunger:25},r:'It’s too much for one day, and she knows that. On the lid she has written: day one, day two.'}]},

{id:'lv_alone',t:'One bowl, two spoons',day:[48,76],at:'eat',h:[19.7,23],who:'me',lane:'love',when:(S,has)=>!has('lv_hand','lv_kg_hand','lv_kv_yes'),
 l:(S,has)=>[['*','It’s late, and only one tau fu fah stall is still open. You’re here alone. Out of habit the uncle brings one bowl with two spoons.'],...(has('lv_ex_less','lv_ex_walk')?[['*','The couple behind you is arguing about a lamp. You and Remy used to have the same argument. You go on eating.']]:has('eat_alone_n')>5?[['*','He knows your order by now. He only forgot that you always come alone.']]:has('lv_goodq')?[['*','It’s quiet, and you like it. You told Remy that in January, when you weren’t sure yet. Now you are.']]:[]),['*','The uncle notices the second spoon. He’s embarrassed and doesn’t know if he should take it back.']],
 c:[{t:'“Then bring me another bowl. One hot, one cold.”',fx:{money:-6,hunger:20,mood:7},r:'Now you have one with hot ginger syrup and one with ice. You eat both yourself, and nobody tells you it’s too much.'},
  {t:'Smile and give him the spoon.',fx:{money:-3,hunger:12,mood:4},r:'“My wife goes out to eat alone every Thursday,” he says. “She even irons a nice blouse for it.” He wants you to know that it’s a good thing to do.'},
  {t:'“Sit down, Uncle. That spoon is for you.”',fx:{money:-3,hunger:10,mood:8,social:8},r:'He looks left and right, and then he sits down. In twelve years he has never eaten at his own stall. “Too sweet,” he says, and finishes it.'}]}
];

// js/road.js reads these too (part 'love'): only for lives that went further than the big moments tell
export const ends=[
{part:'love',id:'lv_e_km',t:'Kah Mun',w:'kahmun',when:(S,has)=>has('lv_km_yes'),x:(S,has)=>has('lv_go','lv_watch')?'Every second Friday you take the bus to see Kah Mun in Singapore, eight hours. She says the chair at work is good. Every evening she sends you a message: eaten.':'Kah Mun stayed. She still sells phones, and on Sundays she helps in the coffee shop, one tray at a time. Some days she still wears two different shoes.'},
{part:'love',id:'lv_e_kg',t:'Kugan',w:'kugan',when:(S,has)=>has('lv_kg_kiss'),x:(S,has)=>has('lv_kg_far')?'Friday night, coach 4. You and Kugan’s mother wait for him on the platform, each with a box of food. She says people are looking. She waves anyway.':'Kugan took the job that pays less and moved back to Ipoh. His mother can bring the big box on foot now. In his table, the row with your name is full.'},
{part:'love',id:'lv_e_kv',t:'Kelvin',w:'kelvin',when:(S,has)=>has('lv_kv_kiss'),x:()=>'Game night has twenty-one people now, so somebody always has to sit out. It’s usually you and Kelvin, on one chair, sharing a waffle.'},
{part:'love',id:'lv_e_kme',w:'',t:'Eaten',when:(S,has)=>has('lv_km_eaten')&&!has('lv_two_none','lv_j_yes'),x:(S,has)=>$c(["Every evening at about eight Kah Mun sends you a message: eaten. Sometimes there’s a photo. ",0," You always answer, and she has noticed that."],has('lv_go','lv_watch')?'She’s in Singapore, and the bowls there look smaller.':'She lives ten minutes away, and she still sends it every day.')},
{part:'love',id:'lv_e_fr',w:'kahmun',t:'No nice shoes needed',when:(S,has)=>has('lv_km_friend')&&!has('lv_j_yes','lv_two_none'),x:(S,has)=>$c(["Kah Mun is your friend. ",0," comes up the stairs without ringing, takes off her shoes, and opens your fridge before she says hello."],has('lv_go','lv_watch')?'When she’s back from Singapore for a weekend, she':'She')}
];
