// What people say in free conversation, and the people nobody has written: names, work, homes, habits. Words only, no engine. All persons are invented.
// A line may start with "tags|": o old, y young, m middle · C Chinese, M Malay, I Indian Malaysian · w warm, k cool, f funny, q quiet · g good mood, b bad mood · n night, r rain, e in an eatery, h at home, s selling
// · t knows you, x stranger · 1 spoken to in Malay, 2 in Cantonese, 3 in Tamil. All tags must hold. {me} {call} {them} {n} {job} {area} {with} {place} {food} {like} {hate} {time} {amt} {odd} are filled in.
const L=s=>s.trim().split('\n').map(x=>x.trim()).filter(Boolean);
export const SAY={
 hi:L(`Hello, {call}.
x|Yes, {call}?
xw|Hello. You look like somebody I know. Everybody here does.
xk|Hm? Yes?
o|Ah. Hello, hello.
y|Hey.
yw|Hey! Hi.
tw|Eh, {me}! Come, come.
t|{me}. You again. Good.
tf|Look who is here. I just swept, you know.
nx|So late still outside?
n|Late already, {call}. Can't sleep?
r|Quick, come in from the rain.
r|Four o'clock, rain. You see? Like the bank.
b|Hello. Sorry, not my best day.
gw|Hello! Nice day, hor? I decided it is.
Cow|Zou san. Eaten?
1|Ya, boleh saya tolong?
1M|Ate, apa cerita?
2C|Hou hou. Lei leh?
3I|Vanakkam! Vaanga.
e|Hello. Sit, sit, standing is not cheaper.
s|Yes, {call}! Look first, no need to buy.`),
 left:L(`Last time you walked off in the middle. My sentence is still standing there.
Ah, you came back for the end of the story?
k|You again. This time you stay until the full stop.`),
 again:L(`We just talked. You forgot something?
f|Twice in one day. People will say something.
w|Back already? Good, my feet were getting lonely.`),
 howru:L(`Can lah. The knees complain, the rest is quiet.
y|Surviving. You?
o|At my age, if I wake up, it's a good day.
g|Good. Really good, today. I don't know why, so I don't ask.
b|To be honest? Tired. But you asked, so already a bit better.
w|Fine, fine. You are the first to ask today. The second was a machine at the bank.
q|Okay.
f|Same as the weather. Hot, then loud, then sleepy.
n|Awake, against the doctor's advice.
1|Khabar baik. Panas sikit je.
2C|Gei hou. Lei leh?
3I|Seri, seri. Neenga?`),
 ate:L(`Eaten already. You?
Not yet. I'm waiting for somebody to ask me.
w|Eaten. But if there is {food}, not eaten.
o|I ate at eleven. Old people eat with the sun.
f|Breakfast, second breakfast, tea. Lunch, not yet.
n|Supper is also eating. So: not finished.
b|No appetite today.
1|Dah, tadi. Awak?
1M|Belum. Ate, nak belanja ke?
2C|Sik zo la. Lei leh?
3I|Saaptaachu. Neenga?`),
 name:L(`{n}. And you are... no, wait. {me}. I heard somebody call you.
My name is {n}. Say it slowly, it lasts longer.
w|{n}. Now you can't call me "eh" any more.
o|Everybody calls me {n}. The full one is only for the clinic.
q|{n}.
k|Why? Okay. {n}.
y|{n}. You're {me}, right? This town is small.
1|Nama saya {n}. Awak?
2C|Ngo giu {n}.`),
 nameno:L(`Names, slowly slowly. First we talk about the weather.
You ask names so fast. You're from the tax office?`),
 job:L(`{job} You thought what, movie star?
{job} Long hours, but the people are the same people every day. That is the good part.
b|{job} Today I'd give it away for free.
g|{job} I like it. Don't tell my boss.
o|{job} Before that I did six other things. Nobody writes them down.
y|{job} My mother tells her friends something else.
q|{job}`),
 live:L(`{area}. Not far. Nothing in Ipoh is far, until the school bell rings.
In {area}, with {with}.
{area}. Same street since I could walk. The mango tree is older than me.
y|{area}. Still with my parents. The rent is good and the questions are many.
o|{area}. When we moved there you could hear frogs. Now you hear karaoke.
x|{area} side. Why, you want to send me a letter?
1|Saya duduk {area}. Dekat je.`),
 fam:L(`There's {with}. That's enough people for one bathroom.
w|{with}. We shout, then we eat. It works.
o|My children are in KL, Singapore, one in Melbourne. My phone is full of them. My table is not.
y|Parents, one brother, one cat. The cat decides.
q|{with}. We're okay.
b|Don't start me on family today.
x|Family, yes, got. You ask like an aunty.`),
 age:L(`Old enough to remember when this was a cinema.
f|Twenty-one. For quite some years already.
y|Guess. No, don't guess.
o|{age}. I still climb the stairs. I just stop and admire the wall in between.
k|You don't ask people that, {call}.`),
 doing:L(`Standing. It is underrated.
Waiting for {with}. "On the way," they said. That means still in the bathroom.
Going home, slowly. If I walk fast, there's work waiting.
w|Nothing that can't wait. Talk, talk.
y|Killing time before my shift.
s|Working. Can't you see? This is my working face.
e|Eating, or thinking about it.
h|I live here. I'm doing that.
n|Air. The house is still hot from the day.
r|Waiting for the rain to get bored.
1|Lepak sekejap. Panas sangat kat rumah.`),
 place:L(`This road? My father sold newspapers here. Same drain, new tiles.
{area} is home, but this part has the stories. Look up. The dates are on the roofs.
o|All of this was tin money. The rich lived upstairs, the noise lived downstairs.
y|Tourists come for the wall. I come because the corner there has wind.
Early morning is the time. Before eight you can hear your own shoes here.
f|Famous for food, hills, and people who left and miss both.
At weekends you can't move. On a Monday it belongs to the cats again.
The hills are why it's hot and why it rains and why people come back.
r|In the rain the five-foot way is the best room in town. Free, and everybody talks.
n|At night it is only the lamps, the cats and someone frying something.`),
 lost:L(`You're {where}. Lost is a big word for a town this size.
{where}. If you see the hills on your right and the river in front, you're thinking too much.
w|Don't worry. You're {where}. I'll mark it for you, where do you want to go?`),
 no:L(`Okay, no problem.
No is also an answer.
f|Wah, so fast.
w|Never mind, next time.`),
 yes:L(`Good, good.
f|Finally, someone who says yes in this town.
Okay then.
q|Hm. Good.`),
 agree:L(`Right? That's what I always say.
Ya lor.
M|Tulah.
w|You understand. Not everybody understands.
f|Remember this day. Somebody agreed with me.`),
 really:L(`Really. Would I lie to you? We've known each other for five minutes.
o|I was there. Or my cousin was. Same thing.
Ask anybody. Not the one over there, he exaggerates.
w|Really, really. And there's more, but it needs a chair.
q|Mm.`),
 why:L(`Why? Because it was always like that. That's the worst reason and the most common one.
o|If I knew why, I would have been a professor and moved to Penang.
You ask why like a six-year-old. It's a good habit.
f|Because of the government, the weather or my sister. Usually my sister.
q|I don't know. I just do it.`),
 what:L(`I said... never mind, it was better the first time.
Sorry, I mumble. What I said was: {last}
w|Slowly, slowly. I said: {last}`),
 thanks:L(`No need, no need.
Small matter.
w|Any time. I'm always here. Ask {with}.
C|M sai, m sai.
1|Sama-sama.
2C|M sai haak hei.
3I|Paravaayilla.
q|Hm. Okay.
f|Put it on my gravestone: "He was helpful once."`),
 sorrywhat:L(`Sorry for what? You didn't do anything. Yet.
w|What for? Keep it, you'll need it for something bigger.
f|Are you Canadian?`),
 sorryok:L(`Okay. Forgotten. I forget very well, ask my wife.
w|Okay lah. We all have a mouth. Come, start again.
It's all right. Next time, count to three first.
q|Okay. Thank you for saying it.
1|Takpe. Saya maafkan.
M|Kosong-kosong. Zero-zero.`),
 sorryno:L(`Hm. I heard you. Give me a while.
k|Sorry is quick. Let me be slow.
b|Not today. Maybe tomorrow.`),
 nice:L(`Aiyo, don't. My face goes red and I have work to do.
w|Thank you. I'll tell {with}. They won't believe it.
f|You need glasses, or you need money?
o|Forty years ago, yes. Now it's the light.
y|Stop. Okay, continue.
q|Oh. Thank you.
k|Hm. What do you want?
1|Ish, ada-ada je awak ni.`),
 nice2:L(`You said that already. Now I'm checking my wallet.
Enough, enough. Save some for the next person.`),
 haha:L(`See, you laughed. That's free medicine.
w|You have a good laugh. It starts late and then it runs.
f|I have more. They get worse.
k|What's so funny?`),
 rude:L(`Oi. I don't know who taught you to talk, but they stopped too early.
w|Eh, {call}. That one hurts. You're having a bad day?
o|I've been called worse by better people. Try again, politely.
f|Wah. You eat with that mouth?
q|...
y|Seriously? Okay. Wow.
C|My mother would have washed your mouth with soap. Brown soap.`),
 rude2:L(`Enough. I came out for air, not for this. I'm going.
k|We're finished here.
w|I think you should walk a bit, {call}. When you're cooler, come back. I'll still be here.`),
 threat:L(`My wallet has a photo of my cat and three ringgit. Think about your grandmother, then think again. I'm leaving.
Everybody on this street knows my name. Now they know your face too. Goodbye.
w|You don't mean that. Go home, drink water. I'm going now.`),
 flirt:L(`Haha. No. But my aunty would like to interview you.
o|At my age? The doctor said no excitement.
k|No. Talk about something else.
w|You're sweet, but no. Friends is also good. Friends brings fruit.
f|My heart belongs to {like}. We're very happy.
y|Er. No, thank you. Do you like {like}, though?`),
 flirt2:L(`I said no already. I'm going first.
No means no, {call}. Good day.`),
 harm:L(`Eh. Stop. Look at me. I'm not laughing now, and I'm not going anywhere. You don't have to carry that alone. Sit here with me first.`),
 harm2:L(`If it gets heavy when I'm not there: Befrienders, 03-7627 2929, any hour, somebody picks up. That's a real number, for real life too. And tell one person tonight. Promise me that.`),
 real:L(`Real? My knee is real. Ask it when it rains.
f|I'm as real as the RM 3.50 I paid for coffee this morning.
o|You young people. First the phone, then the uncle is not real.
Last I checked. Why, you're not?
y|Some mornings I'm not sure. Then the alarm rings again.`),
 lang:L(`Little bit everything. In this town you order in one language, count in another and scold in a third.
C|Cantonese at home, Malay at the counter, English on the forms.
M|Melayu, English, and enough Cantonese to buy fish.
I|Tamil at home, Malay outside, English when I'm angry.
y|My grandmother speaks it. I answer in English. We both understand the food part.`),
 photo:L(`Me? Wait, my hair. Okay. No. Okay.
w|Come, stand here, the light is better. One, two...
o|Take from this side. The other side is for enemies.
k|No photos, please.
q|If you want.`),
 sing:L(`You sing first. No? Then we're both safe.
Co|The moon represents... aiya, the high part. My wife used to do the high part.
f|I only sing in the bathroom. The tiles forgive me.
y|KTV on Friday. Bring a throat and thirty ringgit.
M|Kalau nyanyi, hujan. Tengok, dah mendung.`),
 wait:L(`I'm waiting, I'm waiting.
Okay. But I charge by the minute. Joking.`),
 away:L(`Okay, okay. You talked to me first, but okay.
w|All right. I go. Drink some water.`),
 hug:L(`w|Come here, come. Okay. Enough, it's hot.
M|Tangan di dada je, ya. From the heart, like this.
f|In this weather? We'll stick.
k|A nod is enough.
Handshake can. There.`),
 smoke:L(`Quit already. Three times.
o|Doctor counts, my wife counts, now you also count.
M|Tak merokok. And not that other thing either.
Not here lah, people are eating. And you, take care of your lungs, they came with no spare.`),
 time:L(`{time}. You have a phone, you know. But I like being asked.
{time}. My stomach said the same.
o|{time}. This watch is from 1988, it never lies more than five minutes.`),
 rain:L(`r|It started, then it thinks, then it really starts. Stay under here.
r|Good, the car gets washed.
Rain by four, I say. The hills are already pulling up the blanket.
o|Last time you could set the clock by the rain. Now it comes when it likes, like my nephew.
n|Night rain is the best rain. It only talks to the roof.
f|Hot like the inside of a shoe. Then rain. That is the whole forecast.
b|Too hot. Everything is too hot.`),
 eatwhat:L(`Food? {food}. Don't ask me where, people fight about it.
Two streets behind the famous place. Same thing, half the queue, and the uncle smiles.
w|Hungry? For you: {food}. I'll mark a place.
o|Go where the old people sit. If they still come after forty years, it's safe.
f|If the menu has pictures, it's for tourists. If the auntie has the menu in her head, sit.
M|Nasi kandar, extra gravy. Cheap, and you sleep like a baby.
I|Thosai, on the leaf, with the red chutney. Your hand is the spoon.
n|Now? Look for smoke and plastic chairs.`),
 dowhat:L(`Bored in Ipoh? Good. That's what people pay hotels for.
w|{sight}. Go when the sun is low. I'll put it on your map.
y|{sight}. Or a cave. Or bowling. Then supper. Then regret.
o|Walk to {sight}. Slowly. Greet everybody. That's an evening.
f|{sight}. Take one photo, then put the phone away, then you'll see it.`),
 gossip0:L(`Nothing, nothing. Quiet week. That worries me.
q|I don't talk about people.
k|Ask somebody with more time.
x|I don't know you that well yet. Next time.`),
 gossip:L(`You didn't hear this from me. {g}
{g} That's all I know. Okay, I know more, but that's all I say.
f|{g} I'm only repeating what I was asked to keep secret.
w|{g} Be nice about it, ya.
o|{g} In my time that would have been in the newspaper.`),
 secret0:L(`Secrets need time. Come back a few more times.
f|If I told you, it would be news.
k|No.`),
 advice:L(`Eat first, then decide. I've never regretted it in that order.
o|Don't sell the house. That's all I learned in seventy years.
y|I'm asking the same thing. If you find out, message me.
w|Do the one that makes you less tired when you think about it.
q|Sleep one night on it.
f|Ask three aunties, then do the fourth thing.
Call your mother. It doesn't solve it, but it's quiet in the head afterwards.`),
 sad:L(`Aiya. Come, stand in the shade. You want to talk or you want quiet? Both can.
w|I know that face. I wore it for a year. It got lighter. Not on a special day, just one day.
o|Listen. You've eaten? Eat first. Things look smaller on a full stomach.
y|Same, honestly. Some weeks are just like that.
q|I'm not good with words. But I can stand here a while.
f|I'd tell you a joke, but mine would make it worse.
C|Maan maan lei. Slowly, slowly.
M|Sabar ya. Not a big word, but it's the one we have.`),
 happy:L(`Good! Say it louder, the street needs it.
w|I'm happy for you. Really. It shows in your shoulders.
f|Then you're belanja-ing, correct?
o|Good. Write it down somewhere. For the rainy days.`),
 self:L(`{r}
w|{r} Thank you for telling me.`),
 bye:L(`Okay, okay. Go slowly.
w|Okay lah, {me}. Next time stay longer.
f|Go, go. I'll talk to the wall, it listens better.
o|Walk on the shady side. Bye bye.
y|Later!
C|Maan maan haang.
M|Jalan elok-elok. Jumpa lagi.
I|Poitu vaanga. Go and come back.
n|Get home safe. Message somebody.
r|Take the five-foot way, it's dry until the corner.
b|Bye. Next time I'll be nicer.
q|Bye.
t|Greet your grandmother for me.
1|Jumpa lagi. Jaga diri.
2C|Joi gin. Maan maan haang.`),
 iGo:L(`Okay lah, I have to go. {with} will start calling.
I must move. My ice is melting.
w|I have to run, {call}. Nice talking to you. Really.
s|Customer coming. We talk later, ya?
k|I've got things to do.
o|My legs say enough. We continue next time.
y|My ride's here. Bye!`),
 walked:L(`Oh. Okay. Bye to you too.
Eh! I wasn't finished.
f|And there goes my audience.`),
 invyes:L(`Can! I know a place. Follow me, or I follow you, same thing.
w|You asked the right person. Let's go, before the queue.
f|I said I'm on a diet. The diet starts at the corner. Go, go.
y|Jom. I've got an hour.
M|Jom! Somewhere halal, ya. Then I can eat properly.
o|Okay. But I pay for the drinks. Don't argue, you won't win.
b|You know what? Yes. I could use a chair and something hot.`),
 invhere:L(`We're already sitting in the right place. Order, order.`),
 invno:L(`Next time, ah. {with} is waiting with food at home.
x|Wah, we just met. Next time, next time.
b|Not today. No appetite.
k|No, thanks. I eat alone. It's faster.
s|Who looks after this, then? Tapau something for me.
Just ate. Look at this stomach, no vacancy.`),
 come:L(`Walk with you? Can, I need the steps. Go, I'm next to you.
w|Okay. I'll come along a bit. Two people make a street shorter.
y|Sure, I'm bored anyway.`),
 comeno:L(`Not now lah. But go, go, it's nice.
x|With somebody I met two minutes ago? My mother would wake up in her grave. She's not even dead.
s|I can't leave this here. Tell me about it after.`),
 numyes:L(`Okay, write. Zero one two... it's in your phone now. Only call for food or emergencies. Food first.
w|Here. Save me under "{n}, Ipoh". Otherwise you'll forget who.
y|Sure. I don't pick up calls, but I answer texts in four seconds.
o|My daughter set it up. You call, it plays music, I look for my glasses, then I answer. Wait long-long.`),
 numno:L(`Slowly lah. I'm here most days, that's better than a number.
x|We just met, {call}. Ask me again when I know what you eat.
k|I don't give my number.
y|Um. Maybe next time?`),
 numhave:L(`You already have it! You lost your phone again?`),
 givewow:L(`For me? You're serious? Aiyo. Thank you.
w|Wah. {item}! Now I have to like you.
o|Why spend money? ... It's nice. Thank you.
f|What did you do? Tell me the truth, I won't be angry.
q|Oh. Thank you. Really.
M|Rezeki. Terima kasih, ya.`),
 giveno:L(`No, no, keep it. You need it more than me.
x|From a stranger? No lah, thank you.
C|No need, no need. ... No, really, no need.`),
 giveno2:L(`C|Aiya, you are stubborn. Okay. Thank you.
Okay, okay. If you insist. Thank you.`),
 money:L(`Eh, for what? Take it back. I'm not a parking machine.
o|Money? Come and sit with me ten minutes, that's worth more.
f|If you're giving out money, stand further from me, people will talk.`),
 moneyok:L(`... You know what, this helps today. I won't forget it.
w|Thank you. I'm embarrassed. But thank you.`),
 lendno:L(`x|We just met and you already want my wallet?
Difficult a bit, this month.
k|No. Not about you. I don't lend, then I keep my friends.
o|I lent my cousin two hundred in 1996. He still crosses the road when he sees me. So, no.
y|Bro, I have eleven ringgit until Friday.
f|My wallet is like an onion. I open it and cry.`),
 lendyes:L(`Okay. {amt}. Pay me when you can, not when you remember.
w|{amt}? Here. Don't say anything. Everybody has that week.
o|{amt}. I write it down. Not because of you. Because of my memory.`),
 lendless:L(`That much I don't have. {amt} can. Take.`),
 lendowe:L(`You still have {amt} of mine. One at a time.`),
 paid:L(`I forgot already. No, I didn't. Thank you.
w|See? This is why people like you.
f|A person who pays back! Somebody take a photo.`),
 owedyes:L(`Right, right. Here, your {amt}. I was only waiting for you to ask.
w|I have it here since Tuesday. {amt}. Count it.`),
 owedno:L(`Payday, okay? Payday. I didn't forget.
Next week, promise. I see you, I walk slowly already.`),
 borrow:L(`Small thing to ask, {me}. Can you lend me {amt}? I pay back this week.
w|Eh, {me}, embarrassing. Can lend me {amt}? Until payday.
y|Random, but... {amt}, can? My card got eaten by the machine.`),
 helpyes:L(`w|You're kind. No, today is okay. But I'll remember you asked.
Help? Talk to me, that's help. Everybody walks like they're chased.
f|You know how to fix a son who doesn't call?`),
 helpme:L(`What happened? You're hurt? The hospital is that way, I'll mark it for you. Go now, talk later.
w|Tell me. You need a doctor, a phone or a chair? The hospital is on your map now.`),
 smalltalk:L(`So hot today. Even the crows sit in the shade.
Weekend, can't drive in Old Town. Everybody photographs the same wall.
They say it will rain at four. My knee says half past three.
o|I tell you ah, last time this road, you could sleep on it.
y|My screen broke, my shoe broke, and it's only Tuesday. Maybe it isn't.
w|I saw a man carry a whole fridge on a motorbike this morning. Tied with raffia. It arrived.
f|My neighbour bought a rooster. Now the whole row wakes up at four for free.
The ice cream motorcycle changed its tune. Nobody was asked.
M|Pasar malam tonight. Go for one thing, come back with nine.
I|My cousin's wedding is Sunday. Two hundred "close" family.
C|My aunt is learning to video call. We've seen a lot of her ceiling.`),
 huh:L(`"{odd}"? That one I don't know. Is it food?
Sorry ah, "{odd}" I can't follow. Say it another way?
o|"{odd}". You'll have to ask somebody with a newer phone.
y|"{odd}"? No idea, honestly. Is it a KL thing?
w|I don't know about "{odd}". But you say it like it matters. Explain to me?
f|"{odd}"... I nod now, and look it up at home. Joking. What is it?
k|Don't know what "{odd}" is.`),
 huh0:L(`Sorry, I didn't catch that. Traffic.
I heard the words. I didn't get the meaning. Again?
w|My fault, my ears are slow today. Tell me in a simpler way?
f|That went in here and out there. One more time?
1|Maaf, saya tak berapa faham. Cakap lagi sekali?
2C|Ngo m ming. Say it another way?
q|Hm? Sorry?`),
 huhtold:L(`Ah. So that's what it is. Okay. I learned something today, and it's still early.
f|Oh! See, that I'd have said "yes" to for an hour without knowing.
o|Hm. In my time we had another word for it. Or we didn't have it.
w|Now I understand. Thank you for not laughing at me.`),
 quiet:L(`You're quiet. That's allowed.
w|... Yes, yes. Sometimes no need to say anything.
f|Good talk.`),
 dis:L(`Oh? Then tell me your side. I have time.
f|Wrong! But said with confidence, I like that.
o|I had your opinion once. It passed.
w|Hm. Maybe. I don't have to be right today.
k|You weren't there.
q|Could be.
y|Okay, fair. Agree to disagree?`),
 dis2:L(`You disagree with everything? Say "good morning" and let me see.
b|Okay, you win. Happy? Let's talk about something else.`),
 storyopen:L(`About me? {fact}
{fact} That's not in any brochure.
w|{fact} Your turn next.`),
 topicmin:L(`That one, another day. When I know you better.
k|I don't talk about that.
f|Buy me a coffee first. Maybe two.`),
 whois:L(`{p}? Everybody knows {p}. {pj}
w|{p}! Good person. {pj}
f|{p}? {pj} Don't say I said so.`),
 whoisno:L(`Don't know {p} that well. The face, yes.`),
 whereis:L(`{p}? This time of day, {pat}. I'll mark it.
Try {pat}. If not there, wait five minutes.`),
 whereno:L(`{p}? Haven't seen since morning. Try the coffee shop, everybody passes there.`),
 price0:L(`I'm not selling anything. This shirt? Fifty, and I walk home cold.
Do I look like a shop? Don't answer.
f|For you, the whole street, five hundred. Cash.`),
 sell:L(`{item}, {amt}. Fresh today.
{item} is {amt}. Same price for the mayor.
w|{item}? {amt}. For you I choose the good one.`),
 hag:L(`Wah, {off}? My cost also not that. {amt}, can.
{off}! You're robbing me with a smile. {amt}.
w|Add a bit lah, I also must eat. {amt}?
f|{off}? Call an ambulance. ... {amt}.`),
 hagend:L(`{amt}. Last price. After this I'm paying you.
k|{amt}. That's it.`),
 hagyes:L(`Okay, okay, take. First customer brings luck. {amt}.
w|Okay lah, {amt}. Take, take. And a chilli free.
f|{amt}. Don't tell the others. Go quickly.`),
 hagfix:L(`Food at a stall, fixed price lah. You don't bargain with a noodle.`),
 hagold:L(`My last price already, {me}. {amt}. Okay?
k|You bargain with an old person over that? Okay. Okay. {amt}.`),
 hagoff:L(`Then no, lah. Walk one round, look at the others, come back. They all come back.`),
 sold:L(`Good choice. Tell your friends. The hungry ones.
w|Thank you, {call}. Come again.`),
 poor:L(`Your pocket is lighter than your mouth, {call}. Next time.`),
 jokeok:L(`Hahaha! Stop, stop. Okay, one more.
f|HAH! That one I'm stealing.
w|Haha, aiyo. My stomach.
o|Hahaha. My father told that one. He also didn't tell it well.`),
 jokebad:L(`... I'm waiting for the funny part.
k|Hm.
o|Is that the end?
w|Heh. The effort was good.
b|Not today, comedian.`),
 joketell:L(`You want one? {j}
f|Okay, listen. {j}
o|My grandson's joke. {j}`),
 jokeno:L(`I only know one, and it needs a goat.
k|I don't do jokes.`),
 taught:L(`"Maan maan haang." Walk slowly. We say it to people who leave. We mean: come back.
M|"Jom." Let's go. One word and nobody sits any more.
I|"Seri." Okay. Say it with the head, like this, and you're a local.
"Tapau." Take away. You can live here for ten years with only that.`),
};
export const JOKES=L(`Why do Ipoh people never get lost? Every road ends at a coffee shop.
My doctor said, less sugar. So I changed doctor.
A man asks for white coffee. The uncle gives him milk and says: be patient.
What is the longest distance in Ipoh? "I'm on the way."
My car is so old, the thief left a note: get well soon.
Why did the bean sprout go to KL? To look fat among thin people.
My wife says I never listen. Or something like that.
The bank asked for my signature. I said, why, are you a fan?
Two durians talk. One says: people say we smell. The other says: only the ones who can't afford us.`);
export const MYJOKES=[['Why did the chicken not cross Jalan Sultan Idris Shah?','No parking on the other side.'],['I told my boss I need a raise.','He put my chair higher.'],['What did the limestone hill say to the clouds?','You again? At four sharp?'],['My diet is going very well.','I have not seen it since Monday.'],['I asked the kopi uncle for something less sweet.','He frowned at me. Very effective.'],['How do you know somebody is from Penang?','They tell you the food is better there. Then they finish yours.']];
export const FOODS={c:['hor fun with bean sprouts','curry mee','a bowl of tau fu fah','dim sum at seven in the morning','salt baked chicken'],m:['nasi kandar','laksa with a boiled egg','rendang, my mother’s','apam balik, the thick one','roti canai, flooded'],i:['thosai with red chutney','banana leaf rice','putu mayam with brown sugar','vadai, still hot','briyani on a Sunday']};
export const GOSSIP=L(`the kopi auntie and the roti man are not talking. It is about a chair.
someone bought the empty shop on the corner. Third café this year. Oat milk again, I bet.
the night market man sells his socks at three for ten, and to his own cousin at two for ten.
the parking lady has a boyfriend. Since then, no tickets on Thursdays.
the old barber cut his own hair. With two mirrors. He won't come out until it grows.
a cat had kittens in the drawer of the clan house. The meeting is now standing up.
a tourist asked the guard at the station where the train to the cave goes. He told her. She waited two hours.
someone's nephew won RM 800, and suddenly has eleven best friends.
the aunty from the third row did not lose her gold chain. It was in the rice.
the badminton group split. One half says the line was in. It's been two years.
somebody is feeding the pigeons again behind the bank, and nobody has seen anything.
a wedding on Saturday invited two hundred and cooked for five. Go at eight, bring a box.
the new teacher rides a very loud motorbike and gives very quiet homework.
the durian seller fell asleep, and people paid into his slipper. Every ringgit was there.`);
export const AREAS=['Pasir Pinji','Bercham','Menglembu','Silibin','Gunung Rapat','Fair Park','Canning Garden','Buntong','Falim','First Garden','Ipoh Garden','Kampung Simee','Manjoi','Tambun','Chemor side','Simpang Pulai','Lahat Road','Greentown'];
export const NAMES={mc:{o:['Uncle Foo','Uncle Leong','Uncle Yip','Uncle Mok','Uncle Seah'],m:['Kah Meng','Chee Wai','Boon Keat','Wai Loon','Teck Soon'],y:['Jun Hao','Zhi Yang','Wen Kai','Jia Le','Ethan Lau']},fc:{o:['Aunty Moi','Aunty Fong','Madam Hew','Aunty Swee','Aunty Kam'],m:['Mei Kuan','Siew Ping','Lai Peng','Yoke Lin','Pui Yee'],y:['Xin Yi','Jia Wen','Hui Shan','Kar Yan','Chloe Ngui']},mm:{o:['Pak Mat','Pak Hamid','Pak Rosli','Tok Ayob'],m:['Abang Faizal','Abang Shah','Encik Nizam','Abang Lan'],y:['Amirul','Syafiq','Haziq','Irfan']},fm:{o:['Mak Som','Mak Cik Yah','Mak Cik Rokiah','Opah Mah'],m:['Kak Lina','Kak Ros','Puan Hasnah','Kak Mas'],y:['Aina','Izzati','Farah','Nabila']},mi:{o:['Mr. Nathan','Uncle Siva','Mr. Ganesan','Uncle Mano'],m:['Ravi','Prakash','Suresh','Dinesh'],y:['Tharan','Kishen','Naveen','Arvind']},fi:{o:['Aunty Pushpa','Madam Saras','Aunty Kamala','Aunty Leela'],m:['Shanti','Kavitha','Rani','Uma'],y:['Priya','Divya','Yamini','Nisha']}};
export const WITH={o:['my wife and a loud clock','my sister, since the funeral','my husband and his radio','my son’s family, upstairs','a dog who thinks he pays rent'],m:['my husband and two teenagers','my wife and her orchids','my mother, who cooks for nine','two kids and one bathroom','my brother, temporary, since 2019'],y:['my parents and my grandmother','two housemates and one good pan','my cousin, he snores','my mother and four cats','my parents, the wifi is good']};
// work: [who may have it, sentence, kind, things for sale, their own topic about it]
export const WORK=[
 ['o','I had a watch shop. Retired. Now I repair for friends, slowly.','retired',0,{id:'watch',w:['watch','clock','repair'],n:'the watch shop',say:['Forty years of other people’s time. I was late for my own wedding.','A watch stops when nobody winds it. People too, I noticed.']}],
 ['o','I taught mathematics. Thirty-four years of chalk.','retired',0,{id:'maths',w:['teacher','teach','school','mathematics','maths','chalk'],n:'teaching',say:['Half this town owes me homework. The mechanic, the dentist, one policeman.','A boy once wrote "I don’t know, teacher, do you?" I gave him the mark.']}],
 ['o','I drove a bus. Ipoh, Kampar, Tapah, back. Then my eyes retired me.','retired',0,{id:'bus',w:['bus','kampar','tapah','drive'],n:'driving the bus',say:['I knew people by the stop, not the name. "Mrs. Second Mango Tree."','One woman took my bus every day for nine years. Then we married. No more fare.']}],
 ['om','I sell kuih. My mother’s recipe, my own burnt fingers.','food',[['Kuih, six pieces',4,{hunger:14,mood:4}],['Seri muka, one box',6,{hunger:18,mood:5}]],{id:'kuih',w:['kuih','recipe','cake'],n:'the kuih',say:['Up at three. The coconut milk doesn’t wait for people.','If the green is too green, walk away. Pandan is shy.']}],
 ['om','I sell vegetables in the morning. By now they have won and I am tired.','market',[['A bunch of kangkung',2,{mood:2}],['A bag of small limes',3,{mood:2}],['Tomatoes, half a kilo',4,{mood:2,hunger:4}]],{id:'veg',w:['vegetable','vegetables','market','kangkung'],n:'the market',say:['At five the good customers come. At nine the ones who want discount.','Press the brinjal and I’ll press you.']}],
 ['m','I run a hardware shop with my brother. We agree on screws.','shop',[['A folding umbrella',12,{mood:3}],['Raffia string, one roll',3,{mood:1}]],{id:'screws',w:['hardware','screw','screws','brother'],n:'the hardware shop',say:['Everybody comes in and says "the small one". Which small one? There are ninety.','My brother wants to put it all in a computer. I am the computer.']}],
 ['m','I’m a nurse. Night shifts this month. Don’t ask what day it is.','care',0,{id:'ward',w:['nurse','hospital','ward','patient'],n:'the night shift',say:['At three in the morning everybody tells the truth.','The best medicine is a daughter who comes. We can’t prescribe it.']}],
 ['m','I drive passengers. My back seat is a confession box.','drive',0,{id:'rides',w:['driver','passenger','passengers','ride','grab'],n:'the passengers',say:['Yesterday a man practised proposing to me, all the way from Tambun. I said yes.','Airport people talk. Hospital people don’t. I turn the radio by that.']}],
 ['m','I do the books for three small shops. Two of them listen to me.','office',0,{id:'books',w:['accounts','books','tax','numbers'],n:'the numbers',say:['A receipt on a banana leaf. A real one. I filed it.','Everybody thinks the other shop earns more. I know, and I can’t say.']}],
 ['m','I teach Standard Three. My voice has a day off today.','school',0,{id:'class',w:['teacher','teach','school','pupils','class'],n:'the class',say:['I asked them what a hill is. One said: a mountain that stayed home.','They remember nothing I teach and everything I say by accident.']}],
 ['my','I fix motorbikes. If it still makes noise, there’s hope.','craft',0,{id:'moto',w:['motorbike','motorcycle','engine','workshop','mechanic'],n:'the motorbikes',say:['People come and make the sound with their mouth. I know exactly which part.','An old kapcai will bury us all.']}],
 ['y','I make coffee in a café. The kind with a plant in the toilet.','food',0,{id:'cafe',w:['cafe','coffee','barista','latte','kopi'],n:'the café',say:['My grandfather roasted coffee with margarine. I charge four times more and he laughs for free.','A man asked for "just coffee". We looked at each other like two people at a border.']}],
 ['y','I study. Officially. Library in the morning, sleeping in the library after.','student',0,{id:'study',w:['study','studying','exam','university','college','polytechnic'],n:'studying',say:['Everyone asks what I’ll be. Nobody asks what I like. I like drawing maps.','Two more semesters. Then KL, everybody says. Everybody says it like rain.']}],
 ['y','I do deliveries. I know every dog in this town by its temper.','drive',0,{id:'rider',w:['rider','delivery','deliver','orders'],n:'the deliveries',say:['Rain means better pay and worse roads. You choose.','One uncle orders one egg every day. I think he likes the bell.']}],
 ['y','I do design work from home. Logos, menus, one wedding with dragons.','office',0,{id:'design',w:['design','logo','drawing','art'],n:'the design work',say:['"Make it pop," they say. I made it pop. "Not like that."','I draw the old signboards before they come down. Seventy-one so far.']}],
 ['y','I help in my aunt’s shop until I decide something bigger.','shop',[['A phone case with a cat',9,{mood:3}],['Three pairs of socks',10,{mood:2}]],{id:'aunt',w:['aunt','shop','bigger','decide'],n:'the shop',say:['My aunt can sell an umbrella in a drought.','Bigger could be a truck with noodles in it. Don’t laugh.']}],
];
// habits: every invented person has two; [words, name on the button, lines, a question to the player]
const Q=(t,...a)=>({t,a:a.map(([t,r,fx])=>({t,r,fx}))});
export const HOBBY=[
 {id:'football',w:['football','bola','soccer','match'],n:'football',say:['I still go to the stadium. Same seat, smaller crowd, honest football.','I shouted at a referee so long that we became friends.'],q:Q('You follow football?',['“Every match.”','Good. Then you know pain.',{trust:4,mood:4}],['“Badminton is better.”','Hm. Also shouting, but indoors. Accepted.',{trust:2}],['“I sleep during it.”','Then you’ve watched most of our matches correctly.',{trust:3,mood:2}])},
 {id:'badminton',w:['badminton','shuttlecock','racket'],n:'badminton',say:['Hall on Tuesday, eight o’clock. Everybody is old and nobody loses quietly.','My smash is gone. My excuses have improved.'],q:Q('You play?',['“A little.”','Everybody who says "a little" destroys me.',{trust:3,mood:3}],['“Only against children.”','And you win? Don’t answer.',{trust:3,mood:3}],['“No.”','Come once. We need someone for the fourth corner.',{trust:2}])},
 {id:'cat',w:['cat','cats','kucing','kitten'],n:'the cat',say:['She came with the rain in May and wrote herself into the house.','She has three names, one at each neighbour. She answers to the fish.'],q:Q('Cats or dogs?',['“Cats.”','Correct.',{trust:5,mood:4}],['“Dogs.”','Loyal people, dog people. A bit loud.',{trust:3}],['“Neither, I like it quiet.”','Then you want a tortoise. My uncle has a spare one.',{trust:2,mood:2}])},
 {id:'plants',w:['plant','plants','orchid','orchids','garden','bougainvillea'],n:'the plants',say:['The bougainvillea only flowers when you insult it a little.','I talk to the orchids. The neighbours pretend it’s the phone.'],q:Q('Anything alive in your house?',['“One cactus. Barely.”','Less water. More compliments.',{trust:3,mood:3}],['“Only me.”','That’s a start. Get a basil, it needs you more.',{trust:4}],['“My grandmother’s ferns.”','Then never, never move them. They know their place.',{trust:4,mood:2}])},
 {id:'fishing',w:['fishing','fish','pond','rod'],n:'fishing',say:['An old tin mine pond. Six hours. One fish, and he looked disappointed too.','It’s not about fish. It’s about nobody asking you where the scissors are.'],q:Q('Could you sit still for six hours?',['“Easily.”','Then I pick you up at five. Bring nothing that rings.',{trust:5,mood:3}],['“Six minutes, maybe.”','Honest. The fish thank you.',{trust:3,mood:3}])},
 {id:'songs',w:['song','songs','music','karaoke','radio','lagu','sing'],n:'old songs',say:['The radio plays one good song at eleven at night, when only the bakers are awake.','I know every word, and none of the meanings.'],q:Q('What do you listen to?',['“Old Cantonese songs.”','You were born late. It’s okay, come and sit with us.',{trust:5,mood:4}],['“Whatever is on.”','That’s how you hear the best ones.',{trust:3}],['“Rain.”','Ah. That one never goes off the charts here.',{trust:4,mood:3}])},
 {id:'cooking',w:['cook','cooking','masak','kitchen','curry','rendang'],n:'cooking',say:['The secret is there is no secret, there is only longer.','My sambal made a policeman cry. He came back on Friday.'],q:Q('You cook?',['“Every day.”','Good. Somebody must hold up the country.',{trust:4,mood:3}],['“Does instant noodle count?”','With an egg, yes. Without an egg it’s a cry for help.',{trust:3,mood:4}],['“I can’t cook. I even burn water.”','Come on Sunday. You cut, I shout.',{trust:4,mood:2}])},
 {id:'chess',w:['chess','checkers','dam'],n:'chess',say:['Under the tree, every evening. He cheats, I cheat. It’s balanced.','I lost to a boy of nine. He said "good game, grandfather". That was the worst part.'],q:Q('You play chess?',['“Yes, badly.”','Perfect, I need to win something this year.',{trust:4,mood:4}],['“No, teach me.”','First lesson: look worried when you’re winning.',{trust:5,mood:2}])},
 {id:'hills',w:['hill','hills','limestone','hiking','hike','climb','cave','caves','bukit','gunung','mountain'],n:'the hills',say:['They were a sea floor once. We are the fish that stayed.','In the morning they look like somebody forgot to finish painting them.'],q:Q('You climbed one before?',['“Yes, and I regretted it halfway.”','Halfway is where everybody meets God.',{trust:4,mood:3}],['“I like them from below, with coffee.”','That’s how they look best.',{trust:4,mood:3}])},
 {id:'films',w:['film','films','movie','movies','cinema','drama','series'],n:'films',say:['There were cinemas all over town. Hand-painted posters. Everybody looked a bit like the painter’s cousin.','I cry at airport scenes. Even when they’re only parking.'],q:Q('Happy ending or true ending?',['“Happy.”','Yes. True we have at home.',{trust:4,mood:3}],['“True.”','Serious person. Sit, sit.',{trust:4}])},
 {id:'sleep',w:['nap','sleeping','sleep','tidur'],n:'sleeping',say:['Two to three in the afternoon, floor, fan on number two. That’s culture.','I’m not lazy. I’m seasonal.'],q:Q('You nap?',['“Every chance I get.”','I knew it. You have a rested face.',{trust:4,mood:4}],['“Never.”','That explains the shoulders.',{trust:2,mood:2}])},
 {id:'photos',w:['photo','photos','picture','pictures','camera','album'],n:'old photos',say:['I collect photos of streets, not people. The people walk in by themselves.','Same corner, 1962 and now. The drain didn’t move.'],q:Q('You keep old photos?',['“In a biscuit tin.”','As it should be. Blue tin, I hope.',{trust:5,mood:4}],['“All in my phone.”','Print ten. Phones die, paper only turns yellow.',{trust:3}])}];
// what the whole town talks about: two sides, a person holds one of them and remembers yours
export const TOPICS=[
 {id:'parking',w:['parking','park my car','saman','traffic','jam','jalan sesak'],n:'parking',a:'Eight in the morning, no space. Eleven, no space. I think some of these cars are furniture.',b:'Walk lah. Five minutes from the river, plenty of parking, and you digest.'},
 {id:'cafes',w:['cafe','cafes','oat milk','hipster','latte'],n:'all the new cafés',a:'Let them try. Close, open, try again. My street has lights at night now.',b:'Three oat milk shops, and nobody left who mends shoes.'},
 {id:'tourists',w:['tourist','tourists','visitors','crowd','crowds','kl people'],n:'the weekend crowds',a:'Eight hours of noise pay for five days of quiet. I can count.',b:'On Saturday I’m the background in a stranger’s holiday photo.'},
 {id:'leaving',w:['kl','kuala lumpur','singapore','penang','leave ipoh','leaving','migrate','overseas','melbourne','young people'],n:'the young ones leaving',a:'You can’t eat hills. If the pay is there, go. The bus runs both ways.',b:'You can’t hug a salary. Somebody has to be here when the lamp breaks.'},
 {id:'comeback',w:['coming back','come back','return','returned','balik ipoh','home'],n:'coming back',a:'Best thing I saw this year: young people carrying boxes in, not out.',b:'Coming back is easy. Staying in February, that is the exam.'},
 {id:'prices',w:['prices','mahal gila','cost of living','inflation','salary','gaji','money'],n:'prices',a:'KL price, Ipoh pay. Do the sum on your own fingers.',b:'Oil up, gas up, rent up. What should the noodle man do, put in less noodle?'},
 {id:'sprouts',w:['bean sprout','bean sprouts','taugeh','tauge','ayam tauge','nga choi gai','best chicken','chicken'],n:'bean sprout chicken',a:'The famous one is famous for a reason.',b:'The reason is the car park. Go two streets behind.'},
 {id:'coffee',w:['coffee','kopi','white coffee','kopitiam','kopi o'],n:'white coffee',a:'White coffee, hot, no ice. Ice is for people in a hurry.',b:'Peng. Always peng. Drinking hot coffee in this weather is a kind of exam.'},
 {id:'durian',w:['durian','durians','musang king','fruit','pomelo','rambutan','mango'],n:'durian',a:'Under the tree, on newspaper, with the hands. Everything else is a cake shop.',b:'I respect it. From the other side of the road.'},
 {id:'floods',w:['flood','floods','banjir','drain','river','sungai','kinta'],n:'the floods',a:'We clean the drain, next week there’s a mattress in it. It starts with us.',b:'Every new house up the hill sends its rain down to me. Dig a real drain.'},
 {id:'murals',w:['mural','murals','painting','wall painting','street art'],n:'the murals',a:'They got people to look up. That’s not nothing.',b:'They look at the wall and never go into the shop.'},
 {id:'oldhouses',w:['old buildings','old houses','shophouse','shophouses','heritage','empty shop','empty shops','abandoned'],n:'the empty old houses',a:'Fix it or let somebody else fix it. Ten years empty is enough.',b:'You pay for the roof? One tile leaks and the bill has three zeros.'},
 {id:'letters',w:['letters','ipoh sign','ipoh letters','sign on the hill'],n:'the letters on the hill',a:'When they were gone I kept looking up. Like the tongue looks for a tooth.',b:'Letters on a hill. Very nice. Now my road, please.'},
 {id:'train',w:['train','ets','trains','railway'],n:'the train',a:'Sit, sleep, wake up in the hills. No jam, no toll. I’d ride it for fun.',b:'Easier to come home, easier to go. I’m not sure yet which one it’s for.'},
 {id:'bus',w:['bus','buses','public transport'],n:'the bus',a:'It’s cold inside and the driver knows me. What more do you want?',b:'Good bus, if it comes. Forty minutes in the sun, that part they don’t advertise.'},
 {id:'mall',w:['mall','malls','shopping','aircon','ipoh parade','shopping centre'],n:'the malls',a:'Free aircon, clean toilet, and I can watch people. That’s a holiday.',b:'All malls are the same mall. The market has a smell, at least.'},
 {id:'mandarin',w:['cantonese','mandarin','dialect','loghat','perak malay','tamil language'],n:'the old way of talking',a:'Speak it to them at home, no excuse. A language dies at the dinner table first.',b:'Let them speak what gets them a job. But teach them the lullabies.'},
 {id:'phones',w:['phone','phones','facebook','tiktok','internet','social media','online','wifi'],n:'phones',a:'My grandchildren are in there. Of course I look at it all day.',b:'Four people, one table, four phones. The noodles were the only ones talking.'},
 {id:'scam',w:['scam','scams','scammer','scammers','fake call','macau scam'],n:'the scam calls',a:'They had my name, my IC number and a kind voice. Don’t laugh at people who fell for it.',b:'My rule: if it’s urgent, it’s fake. My sister has never once been urgent.'},
 {id:'ghosts',w:['ghost','ghosts','hantu','haunted','spirit','spirits','pontianak'],n:'ghosts',a:'I don’t believe in them. I also don’t whistle at night.',b:'My aunt’s stairs creak in order, bottom to top. Nobody on them. We say good night to it.'},
 {id:'politics',w:['politics','politician','politicians','government','election','vote','minister','party','kerajaan'],n:'politics',a:'All also same. I say it every time and then I go and vote.',b:'Then vote, don’t only drink coffee. That’s all I say. The coffee is getting cold.'},
 {id:'faith',w:['god','religion','temple','mosque','church','pray','prayer','islam','buddhist','hindu','christian','tuhan','surau','gurdwara'],n:'faith',a:'I go, I light, I ask for the family. Then I still look left and right before I cross.',b:'My neighbours bring me kuih at their feast, I bring them mine. That part I understand completely.'},
 {id:'love',w:['love','marriage','wedding','jodoh','cinta','relationship','divorce'],n:'love',a:'Love is who gets up to switch off the fan.',b:'We never said the word. She put the bigger fish on my side for forty years.'},
 {id:'work',w:['jobs','boss','office','overtime','resign','career'],n:'work',a:'Work is work. At six I hang it on the hook with my shirt.',b:'If you don’t like the people there, no salary is enough. I tried. Three years.'},
 {id:'school',w:['school','exam','exams','spm','homework','children','kids'],n:'school',a:'All that tuition, and they can’t boil an egg.',b:'Let them study. Eggs you can learn at thirty.'},
 {id:'health',w:['health','diabetes','sugar','blood pressure','gym','exercise','jogging','diet','kencing manis'],n:'health',a:'I walk round the park every morning. Then roti canai. It cancels.',b:'Doctor says less sugar. I said, doctor, then who will drink with my friends?'},
 {id:'tin',w:['tin','mine','mines','miners','tin mining','bijih timah','lombong'],n:'the tin days',a:'My grandfather had white sand in his ears until he died. That’s what built those houses.',b:'Tin is finished, people say. The ponds are still there. We just fish in the holes now.'},
 {id:'festival',w:['festival','raya','chinese new year','deepavali','christmas','cny','hari raya','open house','new year','thaipusam','ang pow','duit raya'],n:'the festivals',a:'Best thing about here: somebody’s always celebrating, and somebody else is always invited.',b:'By the third open house I’m walking like a duck. I still go to the fourth.'},
 {id:'cars',w:['car','cars','kereta','myvi','kancil','driving','petrol'],n:'cars',a:'An old car, you know its cough. A new car only has a screen that’s disappointed in you.',b:'Small white cars, I tell you. Nothing can stop them. Physics tried.'},
 {id:'dogs',w:['dog','dogs','stray','strays','anjing'],n:'the stray dogs',a:'Catch one, two come. Neuter them, then it ends.',b:'They chase my grandchildren. I like dogs, but I like my grandchildren a bit more.'},
 {id:'future',w:['future','ai','technology','robots','computer','blockchain','bitcoin','crypto'],n:'the future',a:'The machine can write a poem, I hear. Can it carry a gas tank up three floors?',b:'My nephew explained it to me for an hour. I understood "invest" and I held my wallet.'},
 {id:'happiness',w:['happiness','meaning of life','purpose','success','rich','life'],n:'what makes a good life',a:'A chair, a breeze, and nobody looking for you for one hour.',b:'To be needed. Not too much. Like salt.'},
 {id:'space',w:['stars','moon','sky','universe','space'],n:'the sky at night',a:'From the padang you see maybe twenty stars. From my father’s farm you couldn’t count.',b:'The moon is the same one my daughter sees in London. We checked, on the phone.'},
 {id:'sweet',w:['cake','dessert','ice cream','cendol','abc','tau fu fah','ais kacang','biscuit','biscuits','heong peng'],n:'sweet things',a:'Cendol, standing up, in the sun. Sitting down it’s only half.',b:'One biscuit with tea. One. The tin was full on Monday.'},
 {id:'spicy',w:['spicy','pedas','chilli','sambal','cili'],n:'chilli',a:'If you don’t sweat, it was only lunch.',b:'I say "less spicy" and they look at me like I asked for less truth.'},
 {id:'sea',w:['sea','beach','pantai','island','pangkor','lumut'],n:'the sea',a:'An hour and a half to Lumut, ferry to Pangkor, dried squid. That’s my whole dream.',b:'We have the hills. The sea left them here and never came to collect.'}];
// questions they ask on their own. key: remembered; a: answers and what they say
export const ASKS=[
 {k:'from',t:'You’re from here, or only passing through?',a:[['“From here. I was away and came back.”','I knew it. People who came back look up more.',{trust:5}],['“From here, never left.”','Then you and I are the furniture. Good.',{trust:5}],['“Just looking.”','Look slowly, then.',{trust:2}]]},
 {k:'stay',t:'You’ll stay, or it’s only for a while?',a:[['“I want to stay.”','Say that again in February. But I hope so.',{trust:5,mood:3}],['“I don’t know yet who I like.”','That’s the honest one. Don’t let anybody rush you.',{trust:4}],['“Just a while.”','They all say that. Some have been saying it since 1990.',{trust:3,mood:2}]]},
 {k:'kopi',t:'Kopi or teh? Careful how you answer.',a:[['“Kopi.”','Good. We can talk.',{trust:4,mood:3}],['“Teh tarik.”','Also a serious drink. Okay.',{trust:4,mood:2}],['“Both. Cham.”','A diplomat! This town needs you.',{trust:5,mood:4}]]},
 {k:'spice',t:'You can take spicy or not?',a:[['“The more the better.”','We’ll see. Everybody is brave until the second spoon.',{trust:3,mood:3}],['“A little only.”','Nothing to be ashamed of. A little ashamed.',{trust:3,mood:3}]]},
 {k:'mother',t:'You called your mother this week?',a:[['“Yes.”','Good. Then I don’t need to scold you.',{trust:5,mood:3}],['“Not yet.”','Tonight. She won’t say she’s waiting.',{trust:3}],['“It’s complicated.”','Hm. Then I won’t push. Families have weather too.',{trust:5}]]},
 {k:'job',t:'And you, what do you do all day?',a:[['“{myjob}”','Ah. Honest work. Your back okay?',{trust:4,mood:2}],['“This and that.”','I also did this and that. Mostly that.',{trust:3,mood:3}],['“I’m still finding out.”','Good. The ones who know at twenty change at forty.',{trust:4}]]},
 {k:'hills',t:'Do you ever really look at the hills?',a:[['“Every morning.”','Then you’ll be all right here.',{trust:5,mood:4}],['“I forgot they were there.”','Everybody forgets. They don’t mind.',{trust:3}]]},
 {k:'best',t:'Serious question. Best chicken rice in town?',a:[['“The one near my house.”','Correct answer. It’s always the one near the house.',{trust:5,mood:5}],['“I’m not getting into that.”','Wise. I lost a cousin over it.',{trust:4,mood:5}],['“Penang has better.”','I’ll pretend a lorry passed just now.',{trust:-1,mood:3}]]},
 {k:'afraid',t:'Can I ask you something? You look like you’re thinking a lot.',min:22,a:[['“I am. About my grandmother’s shop.”','An old shop is like an old person. First ask what it wants to eat.',{trust:7}],['“No, that’s just my face.”','Haha. Then it’s a good face for poker.',{trust:4,mood:5}],['“A bit, yes.”','You don’t have to tell me. Just don’t only think. Also walk.',{trust:6}]]},
 {k:'umbrella',t:'You have an umbrella with you?',a:[['“No.”','You came home without an umbrella. What did they teach you in the city?',{trust:3,mood:3}],['“Always.”','Marry this one, somebody.',{trust:4,mood:4}]]},
 {k:'dream',t:'If you had one empty shop on this street, what would you put in it?',min:12,a:[['“A kopitiam, like before.”','With the round tables? Then I’m your first customer.',{trust:6,mood:4}],['“Books and chairs.”','You’ll be poor and I’ll be there every day.',{trust:5,mood:4}],['“Nothing. Let the cats have it.”','The first honest developer I’ve met.',{trust:4,mood:5}]]},
 {k:'time',t:'What did you miss most, when you were away?',min:15,a:[['“The food.”','Everybody says food. They mean the people who cooked it.',{trust:5}],['“The quiet.”','Ah. Yes. You don’t hear it until you’ve lost it.',{trust:6}],['“Nothing, at first.”','And then one day it was everything, correct?',{trust:7}]]}];
// a thing each invented person only tells later
export const SECRETS=['I go to the station sometimes, only to see people arrive. I have nobody coming.','I bought a one-way ticket once. I still have it. It’s a very good bookmark.','I can’t read very well. The newspaper is for sitting behind.','I write letters to my late husband. The postman knows and doesn’t say.','I won a singing competition in 1984. I told my family I was at a wedding.','I told everybody I came back for my father. I came back because I was tired of being nobody.','The famous recipe is from the back of a packet. Three generations of us have kept quiet.','I still pay my brother’s phone bill, so that I can call and hear his voice on the machine.'];
SECRETS[3]='I write letters to someone who died. The postman knows and doesn’t say.';
// little facts for "tell me about you"
export const FACTS=['I was born in the year of the big flood, on a table.','I can peel a pomelo in one piece. It has never helped me in life.','I’ve never been on a plane. I’ve waved at many.','I broke this finger catching a jackfruit. The jackfruit was fine.','I learned to swim in a mining pond. Nobody told us it was forty feet deep.','I once shook hands with a sultan’s driver.','I’ve eaten lunch at the same table since 1999. When it broke, I had it repaired, not the owner.','I wanted to be a radio announcer. Now I announce things to the cat.'];
// one more thing after you leave
export const AFTER=['Nice person. A bit thin.','That one is Tiga Daun’s grandchild, I’m telling you.','Where was I? Ah, yes.','Hm. What did I come out for?','You see? Young people still talk.','Okay, okay, I’m coming!'];
