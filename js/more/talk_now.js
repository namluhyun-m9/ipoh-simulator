// What belongs to this very moment of a talk in the street. Words only; js/more/talk_mind.js uses them, js/heard.js keeps count.
// NOW: remarks for the player to make, about the place, the hour, the weather, the day and what he did or carries: [when, remark, answers]. HI: the first words of the others, the same way. SELF: more words for the player, who used to say the same three sentences to everybody. JOKES: more jokes to tell.
// when(c) as in js/more/yarns.js; c.air={out,wet,haze,umb,hand,dog}: outside?, ground still wet, haze, umbrella open, thing in the hand, the own animal on a walk. Tags of the answers as in js/more/talk_lines.js.
// A greeting of the player is never a question: what follows is always the greeting of the other one.
import {Y,N,am,noon,eve,late,wet,day,from,feast,fast,all,st,zone} from './yarns.js';
const air=c=>c.air||{},out=c=>!!c.z&&c.z!='kopitiam'&&air(c).out!==false,after=c=>out(c)&&!wet(c)&&!!air(c).wet,sun=c=>out(c)&&!wet(c)&&!air(c).wet&&c.h>=10&&c.h<17,dusk=c=>out(c)&&c.h>=18.5&&c.h<19.7,early=c=>c.h>=5&&c.h<8,has=re=>c=>re.test(air(c).hand||''),dog=c=>!!air(c).dog,four=c=>out(c)&&!wet(c)&&c.h>=14.5&&c.h<16.5;
const L=s=>s.trim().split('\n').map(x=>x.trim()).filter(Boolean),M=(f,t,s)=>[f,t,L(s)];
export const NOW=[
// ---------- rain and sun ----------
M(all(wet,out),'So much for the washing.',`Mine too. Two shirts and all the towels. They'll be cleaner than before.
w|Aiyo, you also? Leave it out. It dries again tomorrow, it has no choice.
o|I hang everything under the porch, for forty years now. My sister laughs at me until three in the afternoon.`),
M(all(wet,out),'How long will this rain last, you think?',`You see the light over there, behind the roofs? Twenty minutes.
o|When it comes from the hills it goes quickly. When it comes from the other side, go home and cook.
f|Until I decide to walk. I've tested it.
y|My phone says it isn't raining.`),
M(all(wet,out),'I like the sound of it.',`Me too. Only not at night, over the bed, in a pot.
o|On zinc it was better. We had to shout at dinner, so nobody quarrelled.
q|Yes. It's the only time the street stops talking.
b|You don't have shoes made of paper. I do.`),
M(all(wet,out,c=>air(c).umb),'Come under, there’s room for two.',`Thank you! If I lean this way, then only my bag gets wet.
w|You're kind. Hold it a bit higher, please. My hair and I say thank you.
k|I'm fine. I'm already wet. But thank you.
f|For one and a half. But I've been eating well, so we'll see.`),
M(all(wet,out,c=>!air(c).umb),'I left my umbrella at home. Of course.',`Then you're the one who made it rain. Thank you very much.
w|Take a plastic bag for the phone at least. Here everybody has one in the pocket.
Same. It's hanging on the door, so I don't forget it.`),
M(after,'Smell that. Rain on a hot road.',`If somebody sold that in a bottle, half of Melbourne would buy it.
o|That's the smell of coming home from school. With one wet shoe.
You're right. I've stopped noticing. Wait. Yes. Now I have it.`),
M(after,'It’s cooler now, no?',`For ten minutes. Then the steam comes up and we're all dumplings.
Yes! I'm going to walk home the long way, before it changes its mind.
o|Now one can think again. Not that there's much to think about.`),
M(after,'Careful, that puddle is deeper than it looks.',`I know that one. It ate my cousin's slipper.
f|Thank you. We've met.
o|It's been there since they mended the road. They mended it round the puddle.`),
M(sun,'This heat today.',`Walk on the shady side. In the afternoon the shade's on the other side, so you cross over. That's all the exercise I get.
My motorbike seat is so hot, I ride standing up.
o|Barley water. Not cold, just barley water. You young people don't believe it.
f|I put an egg on the car once. Nothing happened. But now the car smells of egg.`),
M(sun,'Is there some shade around here?',`Follow the cats. They know every cool tile in this town.
Under the arches. Whoever built them knew what noon is like here.
w|Stand here, I'll move over. There. It isn't much, but it's shade.`),
M(four,'The hills are getting dark.',`Then you've got about half an hour. I'd take in the chairs.
o|I can feel it in my knee already. The left one does rain, the right one does visitors.
y|Oh no. I've just washed the car. It's me. I'm the reason.`),
M(four,'No clouds yet. That’s suspicious.',`Don't say it so loud.
Wait until four. The sky here works in the afternoon, like my nephew.
f|I've brought my umbrella, so it can't rain. We have an agreement.`),
M(c=>out(c)&&air(c).haze>.3,'You can’t see the hills today.',`Haze. My eyes itch, and my mother has closed every window and taped the kitchen one.
o|They're still there. I've counted on them for seventy years.
Yes. Without the hills it looks like any other town. I don't like it.`),
// ---------- the hour ----------
M(all(early,out),'So quiet at this hour.',`That's why I come now. By nine it belongs to everybody.
o|You're hearing it properly. Broom, bird, bus. That's how it always was.
y|I haven't slept yet, so for me it's quiet and late.`),
M(all(early,out),'You’re up early.',`The rooster next door has a new job and I'm the job.
o|Old people don't get up early. We just stop lying down.
y|I start at eight. If I sit down now, I'll sleep until Thursday.
I like the first hour. Nobody has asked me for anything yet.`),
M(all(c=>c.h>=7&&c.h<10.5,c=>!fast(c)),'I still need a coffee.',`Then why are you talking to me? Go! I'll be here.
White, with less sugar, and look at him nicely. He'll put the same sugar anyway.
o|Without coffee I don't even know my own name. Ask me after nine.`),
M(all(c=>c.h>=7&&c.h<10.5,c=>!fast(c)),'What’s a good breakfast today?',`Curry mee. If you have to work after it, then toast.
C|Chee cheong fun, with the mushroom sauce. The Ipoh way. Don't let anyone put something else on it.
M|Nasi lemak in the leaf, the small one. Then a second small one.
I|Thosai, and take it while it's still too hot to hold.`),
M(all(noon,c=>!fast(c)),'Everybody’s looking for a parking space.',`I've parked at seven and I'm not moving the car until tonight. I walk everywhere, for the parking.
There's one free behind the bank. No. Now it's gone.
f|My uncle found one in 2019. He still tells it at weddings.`),
M(all(noon,c=>!fast(c)),'I can smell three lunches at once.',`Left is curry, right is garlic. The third one's my own bag, sorry.
Go by your nose. I once found my best noodles like that, and I've never found them again.
o|It used to be charcoal, everywhere. You came home smelling like a satay.`),
M(all(c=>c.h>=14&&c.h<17,c=>!fast(c)),'It’s the hour for something sweet.',`Tau fu fah. Warm, not cold. Don't discuss it with me.
w|I've got one kaya puff left. We could each look at one half.
o|The doctor says no. The doctor isn't here.
Ice, red beans, brown sugar. I've been thinking about it since twelve.`),
M(dusk,'Look at that light.',`Five minutes. Then it's gone and we all go home and talk about prices.
o|My mother called it the hour of the kind light. Everybody looked ten years younger, and she did the shopping then.
y|I've got four hundred pictures of it, and it's never in any of them.
Yes. The hill gets it last. Watch, now the top.`),
M(dusk,'All those birds.',`They come every evening and quarrel about the same branches. Like us at New Year.
Don't stand under the wire. I'm telling you as a friend.
o|When they're quiet it's night. You don't need a watch.`),
M(all(eve,c=>!fast(c)),'Have you decided about dinner?',`My mother has decided. I only find out.
Something with soup. That's as far as I've come.
f|We're four people at home and we've decided six times.
o|Porridge. But if somebody asked me nicely, noodles.`),
M(all(late,out),'Are you waiting for somebody, so late?',`For my appetite. It usually comes at ten.
Only for the air to cool down. My room keeps the whole day in it.
y|For a friend who said "five minutes". That was the first five minutes.
o|I had a nap at six. That was the mistake.`),
M(all(late,out),'The town’s nice at night.',`It's got better manners. Nobody honks.
Listen, you can hear the traffic light click. By day you'd never know it did.
w|Yes. But write to somebody when you're home. I always say that.`),
// ---------- the day of the week ----------
M(day(0),'Monday again.',`My boss says it as well. In a different voice.
I've done nothing wrong and still it's Monday.
o|For me it's the best day. Everybody is at work and I get the good bench.`),
M(day(2),'Half the week is over.',`The slow half. The other one runs.
y|Don't say it like that. I haven't started.
You count too? I thought only children in school did that.`),
M(all(day(4),c=>c.h>11),'Any plans for the weekend?',`Washing, sleeping, eating at my aunt's. In the wrong order.
My children have plans. I've got the car.
o|Weekend! For me that's when it's hard to find a seat.
y|I say no to everything and then on Sunday night I'm sorry.`),
M(all(day(5,6),out),'A lot of KL number plates today.',`They come for the noodles and go home with six boxes of biscuits. Good for everybody.
My cousin's one of them. He's been in the queue since ten, and he was born three doors from there.
f|You recognise them by the way they look for the car park. With hope.`),
M(day(6),'Sundays go so fast.',`Because you sleep until eleven. I've had three Sundays since breakfast.
It's the ironing. Until Friday evening I don't have any, and on Sunday there's a mountain.
o|Slow down, then. Do one thing. I water one plant, and it's evening.`),
M(all(day(6),am,out,c=>!fast(c)),'It’s Sunday, and you’re up already?',`Dim sum. If you come at nine you eat what the others didn't want.
The bread's still warm at this time. That's my whole religion on a Sunday.
o|I walk before the cars wake up. Then I sleep in front of the television, like everyone.`),
// ---------- the place ----------
M(zone('old town'),'I keep looking up at the old windows.',`Good. Down here they've all got the same phone shop. Up there nobody's changed anything.
One's still got a birdcage on the hook. No bird, but someone dusts it.
o|I used to stand up there, behind the third shutter, and spit cherry stones at my brother.`),
M(zone('old town'),'Are the walls supposed to look like that?',`They peel so nicely that people photograph it. My own wall does the same and nobody comes.
That's four colours of paint. Count them. Under the green one is my childhood.
The owner's in Singapore and the tree on the roof is in charge.`),
M(zone('old town'),'Do people still live upstairs?',`Some. You see the washing? And there, somebody has basil on the window.
o|Eleven of us, in two rooms. And my father rented out the balcony.
Mostly swiftlets and cartons. But at number nine an old lady lets down a basket for her newspaper.`),
M(zone('old town'),'It’s changed a lot here.',`The shops, yes. The drain smells just the same.
o|Every year. And every year somebody comes and tells me it hasn't changed at all.
y|I only know it with cafés. My father walks behind me and says what everything was.`),
M(zone('new town'),'Which is the best corner for noodles?',`The one where your father took you. There's no other answer in Ipoh.
C|Look at the hands, not at the signboard. If he doesn't look up, sit down.
Ask four people and you've got five corners. I'll say nothing, my cousin has a stall.`),
M(zone('new town'),'I got lost between the shoe shops.',`Everyone does. You go in for slippers and come out in another street.
f|There's a back door in the third one. My aunt's been using it since 1990.
Walk until you can see the hills. If you see only shoes, ask again.`),
M(all(zone('new town'),c=>c.h>=18),'It wakes up at night here.',`At six the lamps go on and the tables come out. Ten minutes, and it's a different town.
You see that man with the trolley? He's been building the same stall every evening since I was in school.
y|My mother says don't come home late. I live two streets from the night market. What's late?`),
M(zone('market'),'What’s good today?',`The long beans. The papaya's lying to you.
o|Whatever has a queue of grandmothers. Stand behind the smallest one.
Fish, if you're early. If you're late, eggs. An egg's never late.`),
M(zone('market'),'I always buy too much here.',`Take a small bag along. That's the trick. I've got three small bags.
And at home there's still last week's cabbage, right? I know. Everybody has that cabbage.
f|I came for ginger. Ask me what this is. I don't know either.`),
M(all(zone('market'),am),'My grandmother always haggles. I can’t.',`Say the price back to her, slowly, like a question. And then say nothing. It works.
o|You don't haggle for the money. You haggle so that she knows you next time.
Then smile and ask for spring onions. Everybody gets spring onions.`),
M(zone('suburb'),'It’s peaceful here.',`Until five. Then come the dogs, the badminton and the bread man, all at once.
Yes. I can hear my neighbour stirring. By now I know how much sugar he takes.
y|Too peaceful. At nine o'clock even the frogs go home.`),
M(zone('suburb'),'Whose mangoes are those?',`Officially, his. But the branch is over the road, so there are different opinions.
o|Take the one on the ground. The one on the ground was meant for you.
Not ripe. We've all pressed them already.`),
M(zone('suburb'),'You know everybody in this street?',`By their cars. If I meet them on foot I'm a bit lost.
o|All of them, and the ones before, and why those moved out.
The dogs, yes. The people, half.`),
M(zone('park'),'How many rounds do you walk?',`Three. Two and a half, if I meet someone. I always hope to meet someone.
o|My doctor thinks five. We leave him his joy.
y|I run one, then I take a picture of my shoes.`),
M(zone('park'),'Good air here.',`Breathe it in. In the office I live on photocopier.
o|It comes down from the hill. Cool, and a bit of stone in it.
And no exhaust. Only that uncle's ointment, when the wind turns.`),
M(zone('school'),'I still dream about exams.',`Me too! I sit there, and it's the wrong subject, and I'm wearing slippers.
o|After sixty years? It doesn't stop. But by now I sometimes pass.
y|I've got one on Thursday. Please don't talk about it.`),
M(zone('school'),'Were the bags always that heavy?',`No. We had one book and a hard-boiled egg.
There's a stone in it, I'm sure. My son collects them. He won't say why.
o|We carried less and walked further. It comes to the same.`),
M(zone('temple'),'It’s calm here.',`Yes. I came in for five minutes, that was before lunch.
w|Sit down somewhere. Nobody asks what you're here for.
o|My mother brought me here with a fever, and I was better by the gate. She never said what she'd promised for it.`),
M(zone('kopitiam'),'Is this fan always so loud?',`When it stops, everybody looks up. Then we notice how loud we are.
It's got two speeds, off and aeroplane.
o|That fan's older than the owner. He got both from his father.`),
M(zone('kopitiam'),'What do people order here?',`The same as yesterday. The menu on the wall's only for visitors.
Look what's on the tables. Four times the same plate, so there you are.
w|White coffee, eggs, toast. And then you look at what I've got, and you want that also.`),
M(st('Panglima','Hale'),'It’s so narrow here.',`Two people with umbrellas have to talk to each other first.
You should see them bring in a refrigerator. Eight men and one lady who knows how.
o|We played cards from window to window. Across the lane! With a clothes peg on a stick.`),
M(st('Sultan Iskandar'),'I still say Hugh Low Street.',`Then I know how old your uncle is.
o|What else? They changed the sign, not my mouth.
y|My grandfather too! I looked it up on the map once and it wasn't there. I thought he'd made it up.`),
// ---------- what the player did, wears out, carries ----------
M(c=>N(c).worked,'I’ve just come from work.',`Then don't stand. Lean on something. That's what the pillars are for.
w|One can see it. In a good way. Like somebody who's finished something.
And? Did they say thank you? No? Then I'll say it.
y|Already? What time do you start? No, don't tell me, I'd have to change my life.`),
M(c=>N(c).walked,'I’ve walked half the town today.',`In those shoes? Respect.
o|That's how you learn it. From a car it's only corners.
Then you've passed at least six places to eat. How did you get here?
f|Which half? If it's the other one, did you see my keys?`),
M(c=>N(c).drove,'I drove through town. Those lanes!',`They change their minds in the middle, I know. You just look at the car in front and hope he lives here.
o|I learned to drive on these, when there were four cars. We still managed to hit each other.
Then you've been to the river twice. Everybody who takes the wrong bridge goes twice.`),
M(all(c=>N(c).wet,c=>!wet(c)),'I got caught in the rain earlier.',`You're steaming a bit. It's nice. Like a bun.
w|Change your socks. The rest dries, but the socks you have to change.
Everybody has once a week. It's how we wash the ones who don't look up.`),
M(c=>Y(c).late&&c.h<16,'I went to bed much too late.',`I can tell. You blink one eye after the other.
o|At your age I came home at four and went to work at six. Now I need a nap after the soup.
And was it worth it? That's the only question. No? Then sleep today.`),
M(all(c=>N(c).ate=='kopi',c=>!fast(c)),'I’ve just come from the kopitiam.',`With coffee in the thick cup? Then that counts.
o|And did you drink from the saucer? No? You young people burn your mouths for style.
You're speaking faster than you think. That was a strong one.`),
M(c=>N(c).ate=='mamak','I’ve eaten at the mamak, and now I can’t move.',`Teh tarik, small, and don't sit down. If you sit now it's over.
f|Curry on the side or curry on top? On top. I see it on the sleeve.
I had two rotis on Sunday. The word "two" isn't quite true.`),
M(c=>N(c).ate=='cafe','Coffee costs a lot in the new cafés.',`For that price I want somebody to sing while I drink it.
o|For the same money I once had a whole wedding.
y|With oat milk even more. Don't ask me how I know.
And I'm sure there was a leaf drawn on it. The leaf is ten.`),
M(c=>N(c).ate=='home'&&c.h>11,'I cooked for myself today.',`And you're still standing. Good sign.
w|What was it? No, I believe you. Next time a bit more garlic, there's always room for garlic.
o|Did you wash the pan as well? Then you're ready for marriage.`),
M(c=>N(c).bought,'I only went out for one thing.',`And now you've got a bag. That's how it starts. I've got a room.
f|Show me. No, don't show me, I'll want one.
o|My mother gave us the exact coins. She knew us.`),
M(c=>Y(c).with,'I sat with an old friend yesterday.',`And did you both say you haven't changed? One has to say it.
w|That's worth more than sleep. Do it again soon, before one of you is busy.
o|I've got two left. We meet on Tuesdays and we complain about Wednesday.`),
M(has(/umbrella/),'It’s not raining, I know. I’m carrying it anyway.',`That's a real Ipoh person. Carry it until four, then we'll all want to be your friend.
f|If you carry it, it doesn't rain. Thank you for your service.`),
M(has(/coffee|kopi|tea|teh|milo|cham|juice|soya|sugarcane|bandung|barley/),'Sorry, let me finish my drink first.',`Take your time. Ice waits for nobody.
Is that from the corner? He puts in so much ice that you're paying for weather.
w|Drink, drink. I'll talk, you nod.`),
M(has(/puff|bun|kuih|vadai|biscuit|heong|satay|roti|toast|apam|curry|cake|ball|corn|banana/),'You want a bite? I’m full.',`No, no. You eat. All right, a corner. Thank you.
w|You're a good person. But you've got to finish it, or tomorrow it rains.
f|I'm not hungry. I'm only standing here breathing in.
k|Thank you, I've eaten. It looks good, though.`),
M(has(/flower|jasmine|orchid|garland/),'They’re for my grandmother. The flowers, I mean.',`Then she'll say it's a waste of money, and she'll look at them the whole week.
w|Cut the stems slanted. And a pinch of sugar. She knows that already, but you can say it.`),
M(has(/book|paper|news/),'I read while I walk. Bad habit.',`Lamp posts don't read. They only stand there.
o|I read the paper from the back. By the time I'm at the front I'm in a good mood.
y|On paper? Really? Can I smell it?`),
M(dog,'You can stroke {dog}, if you want.',`Can I? Hello, {dog}. Hello. Oh, now I've got hair on my trousers. Never mind.
w|{dog}! What a good name. And look, there's the tail already.
M|I'll just wave, if that's all right. Hello, {dog}. You're a handsome one.
q|I'm a bit scared. But {dog} has friendly ears. Hello from here.
o|I had one like that. He waited at the bus stop every day at six, and he never took the bus.`),
M(dog,'{dog} decides where we go.',`Of course. {dog} has the better nose, you've only got the money.
So you've been to every lamp post on this road, I'm sure.
o|That's how it is with us too. Ours is called Uncle Tan and he's my brother.`),
// ---------- money, home, how long one is back ----------
M(c=>c.S.money<40,'My wallet’s very light today.',`Then eat where the lorry drivers eat. Mixed rice, and pick the eggs.
w|Everyone's been there. Tell me if it's really bad. I mean it.
o|A light wallet, a light step. That's nonsense, of course. But my father said it every month.`),
M(from(1,5),'I’ve only been back for a few days.',`Then everything still smells strong to you, right? Enjoy it. After a month you don't smell it any more.
w|Welcome home. That's what one says, isn't it? Welcome home.
o|Back from where? No, it doesn't matter. You're here, and you're too thin.
How do you know you're really back? When you complain about the parking. Wait a week.`),
M(from(6,20),'I keep comparing everything with KL.',`And? Do we win? The noodles, I hope we win with the noodles.
My sister did that for a year. Then somebody in KL honked at her, and she was cured.
o|Compare, compare. One day you'll say "over there", and you'll mean the other place.`),
M(from(21,55),'I’ve been back for some weeks already.',`And you've stopped walking so fast. I'd noticed that.
Then you're over the worst. The first two weeks everybody asks when you're leaving.
y|Is it boring? You can say it. I won't tell anyone. A bit? Me too. But nice boring.`),
M(from(56,999),'I can’t believe how long I’ve been back.',`Tell me, do you still have boxes you haven't opened? Then you haven't arrived.
o|It goes like that. You come for the holidays, and then you're seventy.
You say "we" now. You used to say "you people". I'm only mentioning it.`),
M(()=>1,'My grandmother says I walk like my grandfather.',`Then you walk like a man who knows where the coffee is.
w|She sees him in the doorway, then. For a second. That's a present you give her, and you do nothing for it.
f|Don't practise it. Otherwise you'll get his knees too.`),
M(()=>1,'What do you bring an old lady who wants nothing?',`Something she can complain about. A cake that's too sweet.
o|Sit down with her and stay longer than you'd planned. That's what I'd want. And grapes.
Batteries. I'm serious. Every old lady needs batteries.`),
M(()=>1,'If you had one hour free in Ipoh, what would you do?',`Hor fun, thirty minutes. Then walk it off by the river, thirty minutes. Then I'd need another hour.
o|I've got all of them free. I spend them here, as you see.
y|Sleep. No, wait. Go up to a cave and be cold for once.`),
M(()=>1,'Tell me something good that happened today.',`A stranger held the lift for me, and I had a big bag. He even pressed the button.
My daughter waved back. She's fourteen. In front of her friends!
o|I found the word. I'd been looking for it since Sunday. It was "colander".
b|Today? Hm. You asked. That's one.
y|My mother sent me a heart by mistake. She said it was for the plumber.`),
M(()=>1,'Which stall closed that you still miss?',`The peanut pancake man by the cinema. He never wrote anything down, not even for his son.
o|All of them. But most of all the one with the beef balls. You could play table tennis with those.
y|The burger uncle outside my tuition class. I passed mathematics because of him.`),
M(()=>1,'Do you ever want to leave Ipoh?',`Every August. Then it's September.
y|I've got an application on my desk. I water the plant beside it every day.
o|I left. Eleven years. I came back for one funeral, and here I am.
w|And who'd feed the cat? You laugh. But that's how one stays.`),
M(()=>1,'Is it always this friendly here?',`On this side of the road, yes.
f|You haven't seen us at the parcel counter.
o|We're nosy. From close up it looks the same.`),
// ---------- feast days ----------
M(c=>c.cal?.soon=='ponggal'||c.cal?.feast=='ponggal','What’s all the sugar cane for?',`Ponggal. The pot has to boil over, and everybody shouts for joy. In any other house you'd get scolded.
I|For Ponggal! New rice, milk, brown sugar. Come by when it's boiling over, that's the lucky moment.`),
M(feast('thaipusam'),'Are you going to the procession?',`To look, yes. I bring slippers I don't love and a lot of water.
I|My family walks every year. My feet are still scared, the rest of me is ready.
o|I hand out drinks. You sit, you pour, and in one night you see the whole town.`),
M(c=>c.cal?.soon=='cny'||c.cal?.m==1&&c.cal.d>22,'Is everybody cleaning their house?',`Before New Year, yes. Yesterday I found a spoon that my mother has blamed on my uncle for nine years.
C|Everything has to be out before the day. After that you mustn't sweep, or you'll sweep out the luck. So now my arms hurt.
M|Only the Chinese ones, for now. We start before Raya. Then they can watch us.`),
M(c=>c.cal?.feast=='cny'||c.cal?.after=='cny','Happy New Year! Have you got fat already?',`Since the reunion dinner. My belt has moved out.
C|Same to you! Prosperity, good health, and please take these tarts, we've got eleven tins.
f|It's not fat, it's fortune. It has to sit somewhere.
o|Thank you, thank you. Everybody was home. For two days I couldn't find my own slippers.`),
M(all(fast,c=>c.h>=15&&c.h<19.3),'Not long now until it’s time to eat.',`M|I know it to the minute. Dates first. I've had them on the table since four, and they look at me.
You can feel it. Everybody drives like there's soup on the back seat.
I'm not even fasting, and I get hungry with the others.`),
M(all(fast,c=>c.h<15),'Is it hard, the fasting month?',`M|The first three days. Then your stomach gives up arguing. It's the coffee I miss.
M|It's a good month. Everybody goes slower, and everybody comes home for dinner.
You'd have to ask my colleague. He's fine. I'm the one who hides with my sandwich.`),
M(c=>c.cal?.feast=='raya'||c.cal?.after=='raya','Selamat Hari Raya!',`M|Selamat Hari Raya! Come to the house. No, really, come, nobody phones before.
Same to you! I've had rendang in four houses, and I'd do it again.
M|Maaf zahir dan batin. And now eat something, you can't stand here like that.`),
M(c=>c.cal?.soon=='chengbeng'||c.cal?.feast=='chengbeng','Is everybody going to the graves this week?',`C|We go at six, before the sun. My aunt brings the chicken, my uncle brings the wrong map.
o|It's a nice day, really. You pull some weeds, you tell him who's got married.
The road to the hills is full by eight. All with flowers on the back seat.`),
M(c=>c.cal?.feast=='christmas'||c.cal?.soon=='christmas','Merry Christmas!',`Thank you, the same to you! In this heat my tree is dropping plastic needles.
w|And to you! There's fruit cake. My aunt makes it in October, one slice is enough until March.`)];
// ---------- their first words, by the moment. After a greeting ----------
export const HI=[
 [all(wet,out),['Hello! Stand closer, your bag’s getting wet.','Hello. Did you bring this rain, or was it you two together?','w|Oh, you poor thing. Hello. Have you got a towel at home?','o|Hello, hello. When it rains, at least somebody stops.']],
 [after,['Hello. Mind the edge, it’s slippery there. I speak from experience.','Hi! Finally one can go out again. I’ve been indoors since the first drop.']],
 [sun,['Hello. Come to this side, over there you’ll fry.','Hi. Sorry about my face, I’m looking into the sun.','o|Hello. You’ve no hat? In my day we’d have used a newspaper.','Hello. I was just talking to my water bottle. It’s empty now.']],
 [c=>out(c)&&air(c).haze>.3,['Hello. Excuse the cough, it’s the haze.','Hi. You haven’t got a mask? My mother would run after you with one.']],
 [early,['Morning. You’re the second person I’ve seen today. The first was the bread man.','Good morning! Quietly, the shutters are still asleep.','o|Morning, morning. I’ve swept already. You can walk there now.','y|Morning. My eyes are open, the rest is coming.']],
 [c=>c.h>=8&&c.h<11,['Morning! Have you had your coffee? You look like before.','Good morning. I’ve got ten minutes before somebody misses me.','o|Good morning. So polite, so early.']],
 [all(noon,c=>!fast(c)),['Hello. I’m on my lunch break, so I’m in a very good mood until one.','Hi. If I look hungry, it’s because I am.']],
 [c=>c.h>=15&&c.h<17.5,['Hello. You’ve caught me at the sleepy hour.','Hi. Is it four yet? I’ve been asking the clock and it won’t say.','o|Hello, child. The sun’s going round, now it gets nice.']],
 [eve,['Good evening. I’m only out to look at who’s out.','Evening! Do you smell that? Somebody’s got good neighbours.','Hello. The day’s over and I’ve still got my shoes on. Terrible.','o|Good evening. I walk a bit in the evening. To the lamp and back.']],
 [all(late,out),['Hello. Oh, you gave me a small shock. Hello, hello.','Evening. Or night. What is it when the noodles are still open?','w|Hello. Late, no? Get home all right afterwards.']],
 [day(0),['Hello. It’s Monday, so I’m only half here. Take the half.']],
 [all(day(4),c=>c.h>14),['Hello! It’s Friday, ask me anything.','Hi! Two more hours, then nobody can find me.']],
 [all(day(5,6),out),['Hello. You’re not from KL? You walk like somebody who knows where he’s going.','Hello! It’s full today, I’ve taken refuge here.','m|Hi. The kids are with my mother. I can hear my own thoughts, it’s strange.']],
 [zone('old town'),['Hello. If you want a photo of the wall, I’ll step aside.','Hello. You’re looking up. People who look up, I like.','o|Hello. Careful, that step. Every shop here has its own idea of a floor.']],
 [zone('new town'),['Hello! Say it louder, here comes a bus.','Hi. I’m waiting for my sister. She’s “only quickly” in the shoe shop.','Hello. Don’t go in there, they’ve got a sale. I’ve lost my mother to it.']],
 [zone('market'),['Hello. Mind your trousers, he’s carrying fish.','Hello! Hold this for a second? No? You’re right, it’s a big one.','o|Hello. You’re young for the market. Does your grandmother send you?']],
 [zone('suburb'),['Hello! Looking for somebody? Tell me the number, I know who’s home.','Hi. I’m only taking out the rubbish, that’s why I look like this.','o|Hello. I heard steps, and the dog didn’t bark. So you’re a nice one.']],
 [zone('park'),['Hello. Wait. Let me breathe. Hello.','Hi! That was my second round. Say hello as often as you like, I need the breaks.','o|Hello. Come, walk on the grass a bit, it’s good for the feet.']],
 [zone('school'),['Hello. I’m early. If I come late, he tells his grandmother.','Hi. Do you hear the bell? In one minute we won’t understand each other.']],
 [zone('temple'),['Hello. It’s all right, you can talk normally here. Just not on the phone.','Hello. I’ve left my slippers somewhere. If you see blue ones, those are mine.']],
 [zone('kopitiam'),['Hello. If you’re looking for a chair, that uncle’s been leaving for half an hour.','Hello. The toast’s good today. I say that every day, but today it’s true.']],
 [dog,['And who’s this? Hello, {dog}. And hello to you too, of course.','Hello! I saw {dog} first and then you. Sorry. That’s how it is.','o|Hello, you two. Which one of you is taking the other for a walk?']],
 [c=>out(c)&&air(c).umb&&!wet(c),['Hello. It’s stopped, you know. You can close it.']],
 [has(/flower|jasmine|orchid|garland/),['Flowers! Not for me, I suppose. Hello.']],
 [c=>N(c).worked,['Hello. You look like somebody who’s just been let out of work.']],
 [c=>N(c).bought,['Hello! What did you buy? Sorry. My mother asks everybody that, now I do it too.']],
 [c=>Y(c).late&&c.h<14,['Hello. Oh. You’ve had a short night. I’ll speak softly.']],
 [c=>c.cal?.soon=='cny',['C|Hello! Careful, wet paint. The gate has to be done before New Year.']],
 [c=>c.cal?.feast=='cny'||c.cal?.after=='cny',['Happy New Year, happy New Year! Are you wearing something red? No? I’ll look away.','C|Gong hei fat choy! There, now you’ve got to say it too.']],
 [all(fast,c=>c.h<18),['M|Hello. Don’t mind if I’m slow, it’s the fasting. It’s going well, though.']],
 [c=>c.cal?.feast=='raya'||c.cal?.after=='raya',['M|Selamat Hari Raya! Have you been to eat somewhere yet?']]];
// ---------- more words for the player ----------
export const GREET=[
 [()=>1,L(`Hi, {them}.
Hello there.
Hello, {them}. I just wanted to say hello.
Hi. I'm walking around a bit and thought I'd say hello.
Hello, {them}. Don't let me disturb you.
Hi there. I've seen you here before, I think.
Hello. You looked like somebody I could ask.
Hey. Have you got a minute, {them}?
Excuse me, {them}. Hello.
Hello. My grandmother says one should greet people, so: hello.
Hi, {them}. You smiled, so I came over.
Hello, {them}. I'm trying to talk to one new person a day.
Hi. I was going to walk past, and then I didn't.
Hello. I'm from around here, but I've been away.
Hi, {them}. Good to see somebody standing still for once.`)],
 [all(wet,out),['Hello, {them}. What a rain.','Hi! We’re both getting wet, so hello.','Hello. That came down fast.','Hello, {them}. I’ve given up on my shoes.']],
 [after,['Hello, {them}. It’s stopped at last.','Hi. Nice, how everything’s dripping.']],
 [sun,['Hello, {them}. Hot, today.','Hi. I’ve been walking from shade to shade.','Hello. This sun is no joke.','Hi, {them}. I should have brought a hat.']],
 [early,['Morning, {them}. I thought I’d be the only one.','Good morning. The air’s still cool, how nice.','Good morning, {them}. Early for both of us.']],
 [am,['Morning, {them}.','Good morning! I hope I’m not too loud for this hour.','Good morning. The whole street smells of coffee.']],
 [noon,['Hello, {them}. Lunchtime, everybody’s running.','Hi. I’m looking for lunch and found you.']],
 [c=>c.h>=14&&c.h<17,['Afternoon, {them}.','Good afternoon. A slow one, today.','Hello, {them}. I needed a break from walking.']],
 [eve,['Evening, {them}.','Good evening. It’s nice out, now that it’s cooler.','Good evening, {them}. I’m walking until I’m hungry again.','Hello. This is my favourite hour here.']],
 [all(late,out),['Evening, {them}. Still out as well?','Hello. I couldn’t sleep, so I’m walking.','Good evening. Don’t be afraid, I only want to say hello.']],
 [day(0),['Hello, {them}. We’ve nearly survived Monday.']],
 [day(4),['Hello, {them}. Friday at last.']],
 [day(5,6),['Hello, {them}. Nice weekend to you.','Hi. It’s busy today, isn’t it. Hello.']],
 [zone('old town'),['Hello, {them}. I was looking at the old houses and nearly walked into you.','Hi. I came for the old walls and stayed for the shade.']],
 [zone('new town'),['Hi, {them}. So much traffic, I’m glad to stand still.','Hello. I’ve been past four shoe shops, now I need a person.']],
 [zone('market'),['Hello, {them}. I’m in everybody’s way here, sorry.','Hi. I came to buy two things and forgot both.']],
 [zone('suburb'),['Hello, {them}. I’m only taking a walk through the neighbourhood.','Hi. Lovely plants in this street.']],
 [zone('park'),['Hello, {them}. I’m on my first round.','Hi. Good place to do nothing.']],
 [zone('temple'),['Hello, {them}. I’ll speak quietly.']],
 [zone('kopitiam'),['Hello, {them}. It smells good in here.','Hi. I don’t mind sharing a table, if you don’t.']],
 [dog,['Hello, {them}. This is {dog}. We come as a pair.','Hi. {dog} wanted to meet you.']],
 [c=>N(c).worked,['Hello, {them}. I’ve just finished work.']],
 [c=>c.cal?.feast=='cny'||c.cal?.after=='cny',['Happy New Year, {them}!','Hello, {them}, and a happy New Year!']],
 [c=>c.cal?.feast=='raya'||c.cal?.after=='raya',['Selamat Hari Raya, {them}!']]];
export const GREET2=[[()=>1,L(`Hello, {them}! It's me again.
Hi, {them}. I was hoping you'd be here.
{them2}! Good to see you.
Hello, {them}. Still here, both of us.
Ah, {them}! I nearly walked past.
Hi, {them}. I've been thinking about what you said.
Hello again! I had some time, so I came this way.
{them2}, hello. You look well.
Hey, {them}. Now I've got somebody to say hello to.
Hello, {them}. I recognised you from behind.
Hi again. This is getting to be a habit.
{them2}! Just who I wanted to see.`)],
 [all(wet,out),['{them2}! You’re out in this as well?','Hello again. Always when it’s raining.']],[am,['Morning, {them}! Same time, same place.']],[eve,['Evening, {them}. How nice, a face I know.']],[late,['{them2}! You don’t sleep either.']],[day(4),['{them2}! Friday, we’ve made it.']],[dog,['Look, {dog}, it’s {them}!']]];
export const BYE=[[()=>1,L(`Bye, take care.
See you around, {them}.
It was nice talking to you.
I have to move on. Bye, {them}.
Thanks for the talk. See you.
All right, I'll walk on. Bye!
I'll let you go. Take care of yourself.
I've kept you long enough. Bye bye.
Right, I should get going.
See you soon, I hope.
I'm off. Say hello to your family.
Bye, {them}. That did me good.
I'll go on a bit, before I put down roots here.
Good talking to you, {them}. Really.
My legs want to go on. See you.
I must go. But I'll come by again.
Take it easy, {them}.
Goodbye. I'll remember that.
Okay, time to go. Thank you for your time.
I'll be going. Stay well.`)],
 [all(wet,out),['I’ll make a run for it now. Bye!','I’ll go before it gets worse. Stay dry.','Bye, {them}. Don’t get wet.']],[sun,['I’ll go and find some shade. Bye!','I need something cold to drink. See you, {them}.']],[am,['Have a good day, {them}.','I’ll go and start my day. Bye.']],[noon,['I’m going to find some lunch. Bye, {them}.','My stomach’s calling. See you.']],
 [c=>c.h>=14&&c.h<17,['Have a nice afternoon.','I’ve still got things to do today. Bye!']],[eve,['Have a nice evening, {them}.','My grandmother’s waiting with dinner. Bye!']],[late,['Good night, {them}.','I really should go to bed. Good night.','Get home safely. Good night.']],
 [day(4,5),['Have a good weekend, {them}.']],[day(6),['Enjoy what’s left of Sunday.']],[dog,['{dog}’s pulling already. Bye, {them}!']],
 [c=>c.cal?.soon=='cny'||c.cal?.soon=='raya',['If I don’t see you before the holidays, enjoy them.']]];
// the other things he asks, each in more ways
export const SELF={
howru:['Is everything all right with you?','And how’s life treating you?','How’s your day been so far?','How have you been?','You look well. Are you?','Good day or bad day?','Busy today?','So, how is it going?','How’s the family, how’s everything?','Did you sleep well?','What sort of day is it for you?','All good, {them}?'],
name:['I’m {name}. And you are?','We haven’t introduced ourselves. I’m {name}.','May I ask your name?','Sorry, I didn’t ask. What’s your name?','What do people call you?','I’m {name}, by the way.','I should know your name by now, shouldn’t I?','Who am I talking to, if I may ask?','And what’s your name, {them}?','Tell me your name, then I can greet you properly next time.'],
job:['And what do you do all day?','Do you work around here?','What do you do for a living?','Are you off work today, or is this your break?','What kind of work do you do?','I’m trying to guess your job. I give up. What is it?','Do you still work, or are you free?','What did you learn, what’s your trade?','How do you earn your rice, {them}?','Is your work near here?','What do you do when you’re not standing here?','Have you got a job you like?'],
live:['Is your house near here?','Which part of town are you from?','Do you live far away?','Are you from this side of the river?'],
fam:['Have you got brothers and sisters?','Do you live with your family?','Is there a big family at home?','Do you go home to a full house?'],
doing:['Am I keeping you from something?','And what brings you here?','Are you on your way somewhere?','What are you doing here, if I may ask?'],
ate:['Have you eaten?','Did you have your {meal}?','You’ve eaten, I hope?','Eaten? Properly, I mean?'],
place:['Do you know anything about this street?','Has it always looked like this here?','Is there a story to this corner?','What’s this street like when I’m not here?','You know it here. What should I look at?','How long have you known this road?','What used to be here, do you remember?','What do you like about this place?'],
way:['Excuse me, do you know your way around here?','Could you help me? I’m looking for a place.','I’m a bit turned around. Can I ask you the way?','You look like you know the town. Can I ask you something?','My phone sends me in circles. Could you help me?','How do I get somewhere from here?','I need directions, {them}.','Could you point me the right way?'],
eatwhat:['Where do you go when you’re hungry?','Which place would you send a friend to?','What’s good to eat near here?','I haven’t eaten yet. Where should I go?','If you had to eat one thing here, where?'],
dowhat:['What would you show a visitor?','I’ve got a free afternoon. What should I do with it?','What do you do here when you’re free?','Is there something here I shouldn’t miss?'],
time:['Do you know what time it is?','Have you got the time?','Is it late already?'],

nice:['You’ve got a nice way of telling things.','I like your laugh.','It’s easy to talk to you.','That colour suits you.','You notice things. I like that.','You’ve just made my day better.','I wish everybody was as patient as you.','You seem like somebody people can rely on.','You’ve got good eyes. Kind ones.'],
haha:['Ha! That’s good.','Stop, my stomach hurts.','I have to remember that one.','Haha! Very good.'],
gossip:['Has anything happened around here?','What are people talking about these days?','Any news from the street?','Did I miss anything?','Tell me what everybody knows except me.','What’s new in town?','You hear things, no? What’s going on?'],
story:['Tell me about yourself a bit.','What’s something you like to remember?','Have you always lived here?','What were you like as a child?','I’d like to hear a story, if you’ve got one.'],
thanks:['Thanks a lot.','That’s kind of you.','I appreciate it, {them}.','Thank you, really.'],
sorry:['Sorry. I didn’t mean it like that.','That came out wrong. I’m sorry.','I take that back. Sorry, {them}.'],
disagree:['Hm. I’m not so sure about that.','I think you’re wrong there, {them}.','For me it’s the other way round.','I don’t agree, but go on.'],
agree:['That’s exactly how it is.','I think so too.','You’re right about that.','Yes. I’ve often thought that.','You took the words out of my mouth.'],
really:['Tell me more.','And what happened then?','Is that true?','Go on, I’m listening.','No! And?','I want to hear the rest.','How did it go on?'],
why:['How come?','What makes you say that?','And why?'],
eat:['I’m going to eat something. Come along?','I don’t like eating alone. Will you join me?','Are you hungry as well? Let’s go together.','Can I invite you to a plate of something?','Come, I’ll buy you a plate of noodles.','Shall we get something to eat?','I’m starving. Do you want to come?','There’s good food near here. Come with me?','Let me buy you a drink and something small.','If you’ve got half an hour, let’s eat.'],
come:['I’m going that way. Come with me?','Shall we walk a bit?','Do you feel like a short walk?','Keep me company for a few streets?','Let’s stretch our legs together.'],
number:['Shall we exchange numbers?','Give me your number, then I can write to you.','I’d like to stay in touch. Can I have your number?','Can I call you some time?'],
help:['Can I do something for you?','Do you need help with that?','If I can help you with something, tell me.','Is there anything I can carry for you?'],
advice:['Can you give me some advice?','You’ve seen more than I have. What should I do?','How would you do it, in my place?'],
photo:['May I take a picture of you?','The light’s good. Can I take your picture?','Would you mind a photo?'],
lang:['Can you teach me something in your language?','Which language do you dream in?','How do you say hello at home?'],
price:['What have you got there?','And what does it cost?','What’s that, and how much is it?','Can I see what you’re selling?','What would you recommend?'],
sad:['It’s been a hard day, to be honest.','I’m not doing so well today.','I feel a bit low, I don’t know why.'],
happy:['I’m in such a good mood today.','Today everything’s going right for me.','I feel really good today.'],
joketell:['Do you know a good joke?','Make me laugh, {them}.','I could use a joke.'],
topic:['What’s that like, with {x}?','You were going to tell me about {x}.','I’d like to hear more about {x}.','What’s your view on {x}?','Is there anything new with {x}?','{x2}, what do you say about that?'],
goto:['Do you know where I find {x}?','I’m looking for {x}.','How do I get to {x}?','Which way is it to {x}?','Is it far to {x}?'],
sit:['Let’s sit for a moment.','My feet hurt. Shall we sit down?','There’s a place to sit. Come.']};
// ---------- jokes the player can tell: first line, the end ----------
export const JOKES=[
['Why do Ipoh people never win at hide and seek?','They always tell you where the good food is.'],
['What’s the longest road in Ipoh?','The one with no parking.'],
['How do you find a free table in a kopitiam?','You stand behind one until you’re part of the family.'],
['I asked my grandmother for the recipe.','She said: enough, enough, not so much.'],
['Why does the umbrella never get invited?','It only opens up when things are bad.'],
['My phone said: turn left.','Now I know the fishmonger.'],
['What does a bean sprout say in the morning?','Move over, I’m the fat one.'],
['I went on a diet for two weeks.','I lost fourteen days.'],
['Why did the white coffee go to the doctor?','It felt a bit pale.'],
['I told my cat about my problems.','He moved to the neighbours.'],
['What’s the difference between a pothole and a lake?','The lake’s on the map.'],
['How do you recognise a tourist at noon?','He’s the one in the sun.'],
['I bought shoes at the night market.','One of them is very comfortable.'],
['Why was the chopstick so sad?','It had lost its other half.'],
['My uncle has stopped arguing about politics.','He’s asleep.'],
['What did the kettle say to the cup?','Lean back, this comes from very high up.'],
['I wanted to get up early today.','The day started without me. It’s doing fine.'],
['Why does nobody race the salted chicken?','It’s already wrapped up.'],
['What do you call a queue with nobody in it?','Closed on Tuesdays.'],
['I can carry all the shopping in one trip.','I can’t open the door, but I can carry it.'],
['How many aunties does it take to change a bulb?','One to change it, four to say the old one was better.'],
['I’ve got a photographic memory.','I just forgot to take off the cap.']];
export const HMM={q:['I don’t know. {w}?','No idea. {w}?','Hm, {w2}?','{w}? Tell me.','I give up. {w}?','Wait, I know this one. No. {w}?','Go on, say it.'],s:['And?','Yes? And then?','Oh?','Hm? Go on.','And what happened?','Okay, I’m listening.','I can feel something coming.','Aha. And?']};

// about the weather: he does not ask whether it will rain while it rains
export const SKY=[[wet,['This rain, ah.','Will it stop soon, what do you think?','Does it always come down like this?','Is this the end of it, or only the beginning?','I hope somebody at home closed the windows.']],
 [c=>!wet(c),['You think it will rain?','This weather, ah.','Strange weather, isn’t it?','Will it stay like this, what do you think?','Do you think I’ll get home dry?','What does the sky say today?']]].map(([f,L])=>[f.length?c=>f(c):f,L]);
export const RAIN=[
 [wet,['It’ll stop when the drains are full. So, soon.','o|Let it. The hills need it more than I need my shoes.','See how the lorries slow down? Then it’s serious. When only the bicycles do, it’s nothing.','y|My weekend plan was “outside”. Now it’s “under something”.','It does this every time I’ve ironed.','m|Give it half an hour. If my son’s bus comes in dry, it’s over in the north.','w|Wait here with me. It’s nicer to be stuck in twos.','f|I asked it to wait until I’m home. It’s got no manners.','o|This is a thin one. The thick ones, you hear them walking over the roofs first.','q|I don’t mind it. Everybody’s a bit slower and a bit kinder.']],
 [c=>!wet(c)&&c.h<13,['Dry until two. After that I make no promises.','You see the clouds on the hills? If they stay up there for lunch, we’ll get them for tea.','o|My wall’s sweating. That’s rain in the afternoon, it’s never been wrong.']],
 [c=>!wet(c)&&c.h>=13&&c.h<17,['Look at the swallows, how low they are. I’d take the washing in.','The wind’s just turned. Do you feel it on the neck? Half an hour.','y|My hair’s gone round. That’s the most exact instrument in Ipoh.']],
 [c=>!wet(c)&&c.h>=17,['If it hasn’t come by now it’ll come at night, when we’ve got the roof for it.','A dry evening, I’d say. I’ve put my chair out, so that’s how sure I am.','w|It stays nice. Go and walk, evenings like this don’t come in the post.']]];
// their names: said by nobody else in the same words
export const NAME=[[()=>1,['{n}. Like my grandfather, only with better knees.','{n}. My teachers said it a lot, and loudly.','w|{n}. How nice, that somebody asks.','{n}. If you forget it, just say “eh”, I turn round for that too.','k|{n}. Why?','f|{n}. The autograph’s free today.','o|{n}. It used to be a very modern name.','y|{n}. On the coffee cup they write something else every time.','{n}. There’s a longer one on my IC, but nobody’s got the time.','q|{n}. You don’t have to remember it.','m|{n}. At home I’m only called “where’s my”.','{n}. And I warn you, I never remember names. Faces, always.','{n}. My aunt still uses the wrong one, and I’ve stopped telling her.','w|{n}. Now we can’t be strangers any more, that’s how it goes.','o|{n}. The other {n} on this road is the one who owes money.','{n}. It means something beautiful, but my mother’s forgotten what.','y|{n}. I’m trying to be more serious about it since last week.','f|{n}. As in, the famous one. No? Not yet, then.','{n}. Say it like you’re calling somebody for dinner, then it’s right.','{n}. I was nearly called something else, but my uncle got to the office late.','m|{n}. My son has just learned to write it. With one letter the wrong way round.','{n}. You’ll hear it shouted from that window at half past six.','b|{n}. On better days I say it with a smile.','k|{n}. That’s enough for the first day.']]];
// what somebody with a table full of things says first
export const TABLE=['Everything here has been carried by hand. By mine.','Start on the left, that’s where the good ones are. Don’t tell the ones on the right.','You may ask, you may smell, you may go away again.','I’ll read it to you, my writing’s only for me.','The prices are friendly. I’m working on it myself.','What’s left is what’s best. That’s what I say at this hour.','Take a look. If you find something cheaper, I’d like to buy it there too.','It isn’t much, but I know every piece.','Since six this morning you’re the first one who’s asked nicely.','I had more. Then my relatives came by.'];
// who is wished a good feast answers that, and not something about the bus
export const WISH={cny:['And to you! Health first, the rest finds the door by itself.','Happy New Year! You’re the ninth today, and I’m still happy about it.','C|Same to you, same to you! Wait, I’ve got a mandarin orange in my bag. Here, take it in your mind, it’s squashed.','M|Happy New Year! I’ve been to three open houses, my colleague’s, my dentist’s, and one by mistake.','o|Thank you, and long life to you. That’s what one says to me, but you need it too.','I|Happy New Year! My neighbour’s firecrackers have woken up the whole row. So now we’re all awake and happy.'],
raya:['M|Selamat Hari Raya! Have you had ketupat yet? No? Then what are you still doing in the street?','M|Thank you! Forgive me anything I’ve done to you. I know, we’ve only just met. It’s for later.','Same to you! My neighbour’s sent over a pot this big. We’re looking for people.','C|Selamat Hari Raya! I’ve got no feast, I’ve only got the rendang. That’s enough for me.','M|Selamat Hari Raya! The whole kampung is at my mother’s, I’m only out for ice.','I|And to you! I’ve eaten at two houses, and my shirt at a third.']};
