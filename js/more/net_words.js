// More words for Lorong, so that nobody says the same thing twice in the three months. Every line is dealt once in a life (dealer in net_folk.js); when a person has nothing new to say, he only presses the heart.
// Same drawers as net_voice.js (c f r l p w a), and new: d = you wrote what you did, back = you were away and came back. Strangers also: s stall, v seen by very many, bad honest ad true cold sad, sour = somebody in a bad mood.
const P=t=>Object.fromEntries(t.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i).trim(),l.slice(i+1).split('|').map(s=>s.trim())]}));
export const MORE={
yoon:P(`c=I asked my own cat about this. He left the room.
f=The bowl has a chip at nine o’clock. Good bowl, still.
l=In 1974 a pigeon stopped the traffic there. One pigeon.|I walked past there with a gearbox under my arm. Nobody asked.
a=My granddaughter says I must write “nice”. Nice.|Where does the picture go when I close it?
d=Good. Now oil it.|I also did something today. I found the small screwdriver.
back=You were in the drawer? Many good things are in the drawer.`),
latif:P(`c=It crossed at 4.12, looked left, and left. More than some drivers do. Latif.
f=Eaten standing. I will not comment. Latif.
r=I have closed two windows. Please close yours. Latif.
l=The flag shows wind from the hills. Expect rain before Asar. Latif.
a=I have shown this to the station cat. No delay. Latif.
d=Noted. Well done. Latif.
back=You are late. Welcome. Latif.`),
foong:P(`c=That one has eaten already. Don’t believe the face.
l=I delivered there, with a pole on the shoulder. Nineteen eighty-something.
f=Four dollars in my time. I am not finished with that sentence.
d=And who washed up?|Sit down when you write such things.
back=You I haven’t seen. Eat first.`),
ani:P(`c=He crossed my road this morning like he pays tax.
f=If the egg is running, you run also.
w=I know that wall. Water came up to the second brick.
a=I look at this while the rice is steaming. Eleven minutes I have.
d=Alhamdulillah. Now sleep, dik.|My son should read this. He is asleep.
back=I kept you a packet every day. Okay, two days. Then I ate it.`),
mi:P(`c=he looked at my helmet and said no
l=parked there once for four minutes. RM 30. beautiful place
w=I have leaned on this wall. eight out of ten
r=my shoes are still wet from the last one you posted
d=respect. I did 31 drops and one swim, not on purpose|same but with a flat tyre
back=BRO. I thought you were in KL. nobody comes back from KL`),
vani:P(`c=He walked through my flowers. He chose the expensive ones.
f=I smelled this. Don’t tell me I didn’t.
l=My mother pointed at that and said, home. I was four, I looked at her finger.
a=I looked at this between two knots, kanna.
d=Put your feet up, higher than your head. Tell me after.
back=I had one string ready for you. It dried. I made another one.`),
kugan:P(`c=my flat in KL allows no pets. I have a fern. it died
r=opened the window here. nothing. just a car park being dry
w=this is the exact colour of being ten years old
a=showed my manager. he asked if it’s a render
d=and I moved a button four pixels to the left today
back=refreshed your page on Tuesday. and on the other Tuesday`),
manjit:P(`c=The semicolon of the animal kingdom: rests in the middle.
f=“Eaten” is the participle. “Finished” is the fact.
l=I took thirty-four children there in 1996 and brought back thirty-five.
w=A wall with nothing written on it. What a relief.
d=Past tense, active voice, nobody else blamed. Nine out of ten.
back=“I was away” is a complete sentence. You owe us no other.`),
bal:P(`c=That’s a split step! Look at the feet!
l=Stairs on the left side. Forty-one. Three rounds!
w=Good wall. You can practise four hundred backhands on that wall.
f=Finish the greens and we are friends!
d=THAT is training!|Drink water! Then boast!
back=Match continues! Same score as before!`),
liwen:P(`c=he has the face of a man who sold his shares too early
f=I drew the steam. the steam was the hard part
w=finally a post about my inner life
p=he stands like a question somebody else asked
d=can I have this as a caption. for a skeleton
back=you were a ghost for a while. good outfit`),
fen:P(`c=He came in, looked at everything, bought nothing. A tourist.
f=I sell the biscuit that goes with this. I’m not saying it loud.
l=On a Tuesday you can hear your own shoes there.
r=Leave the shutter half down when it does this. Best hour of the week.
d=You worked and you didn’t buy anything. I like people like you.
back=It was quiet without you. I don’t mean that as a complaint.`),
arif:P(`r=Watch where it runs off the ledge. That ledge did its job since 1920-something.
f=The marble of that table came from Italy as ballast. Some of it. People say.
l=Look above the signboard. Always look above the signboard.
a=I stopped the car for this. Then I drove on. The lorry behind me wrote a different comment.
d=I carried forty tiles upstairs. Thirty-nine are still tiles.
back=The wall asked. I told it: patience.`),
zai:P(`c=That cat moved in with the widow in the corner house. I approve.
f=She uses pandan from my fence. I count the leaves.
r=Eight houses, seven have taken in the washing. I’m waiting.
w=On the other side of this wall lives a man who sings.
a=I was going to say something. Call me instead.
d=And in which shoes?|Good. My niece also works. In a bank. I only mention it.
back=I told everybody you were ill. Now I have to tell them you’re not. So much work.`),
jaya:P(`c=Pulse of the cat: better than mine.
f=I’ll have this at 7 am, that’s my dinner.
r=Two fell off motorbikes before the first thunder. Slow down, please.
w=I looked at the wall for a whole minute. Nobody needed anything. Lovely.
d=Did you drink water? I ask everybody.
back=You look rested. In the writing, I mean.`),
sarina:P(`c=he knows which step is warm
l=from my window you see the back of this
w=there’s a small plant in the crack. I know that one, it’s for coughs
d=I read this twice
back=oh good`),
gerry:P(`c=HE LANDED ON THE TWO AND THE FOUR
f=SOMEBODY IS SCRAPING A WOK IN THREE-FOUR TIME. FIND HIM
w=PUT YOUR EAR ON IT. YES, IN PUBLIC
d=TAKE FIVE. AS THE MAN SAID
back=THE BAND STARTED WITHOUT YOU. WE PLAYED BADLY`),
musa:P(`c=He may stay.
l=I see it from the lorry, at five.
p=He eats slowly. Good.
d=Good. Eat.
back=Your bowl is here.`),
kader:P(`c=Boss, table four is his. We don’t argue.
l=The best light there is my signboard, at 4 am. I don’t charge.
w=Boss… is the wall okay?
d=Come and tell me the long version. Teh tarik, first one free. Second one also, but don’t count.
back=BOSS! Nobody sat at your table! Okay, eleven people sat at your table!`),
dil:P(`c=He has inspected my torch. It is in order. Dil
f=At home we eat this with the hand and look at a mountain. Dil
w=A good wall for a small rest at 3 am. Dil
d=You did well today. I say it also to the lift. Dil
back=I looked up at your window. Light. I was happy. Dil`),
rashid:P(`c=He sits where the milk is. Engineer
l=I have twelve photos of this. My mother has them all on her fridge
w=Behind it, that is my kitchen. You are photographing my kitchen from outside
a=Boss looked over my shoulder. He said hm. That is a lot
d=I made 212 cups. We both sit now
back=I said your order every morning anyway. To nobody. The boss looked at me`),
yuni:P(`c=I can do this cat. Popo says I do it better than the cat
f=Popo took the phone, held it to her nose, and gave it back
w=Popo says she delivered twins behind it. The other side. Not the wall
d=Popo says: “And? You want a medal?” Then she saved you a papaya
back=Popo asked every day. Now she says she never asked`),
lan:P(`l=I WENT IN THERE ON A BICYCLE. IN A STORM. WITH SCISSORS. (Yuni types)
f=TOO SMALL PORTION. (Yuni types)
r=EVERY BABY IN THIS TOWN COMES IN SUCH WEATHER. (Yuni types)
d=WHEN I WAS EIGHTY I ALSO WORKED LIKE THAT. (Yuni types)
back=I AM EIGHTY-FIVE. DON’T DO THAT AGAIN. (Yuni types)`),
hock:P(`c=He crossed in front of me. No signal. Same as everybody
f=I waited there twenty minutes for a passenger. Meter running. Best twenty minutes
w=Turned round at this wall yesterday. Wrong address. Nice wall
l=Tourists say “stop here!” in the middle of the roundabout. For this. I understand them
d=I drove to Lumut and back with a man who said one word. The word was “Lumut”
back=Drove past your road. Slowed down. Then the light was green`),
wani:P(`c=four beats and he sits. drummer
f=wrote half a chorus about this and ate the other half
w=a verse with no chorus. I respect it
d=that’s a song. don’t explain it any more
back=the corner had one gap in the front row. now it hasn’t`),
kelvin:P(`c=He sat on a box worth RM 340. I waited.
f=A dice just rolled under the fridge. Unrelated. I’m not okay.
w=Texture reference. Thank you. Seriously. For the car park scene.
l=I need the number of windows on the left side. For no reason. For a very small reason.
d=I sold one eraser. It was a Tuesday kind of day.
back=I kept your seat at the table. The dice kept rolling ones.`),
muni:P(`c=He listened to the whole frying. Didn’t buy.
l=From there to my van: one hundred and forty steps. I count, my doctor likes it.
w=I parked against this wall for six years. My van misses it.
f=After this, something salty. I know a man.
d=Good hands do something every day. Even yours.
back=I fried too much every evening. Just in case. I ate the case.`),
latha:P(`c=Eleven kilos of trouble in a four-kilo cat.|Ears clean, tail up. No bill.
f=Chicken bones in the bin with a lid, please. I had a long night about a chicken bone.
w=Paw prints, lower left. Medium dog, in a hurry.
d=I held a hamster today. That was the whole case.
back=The three from the box have homes. You missed it. I’m telling you now.`),
fizu:P(`c=He’s sitting on a grating. Smart. Air from below
r=Sixty millimetres since lunch. I’m not saying a number so that you worry. Fifty-eight
w=See the line on it? That’s how high it was. The line is above my knee
f=And the oil? In a tin, yes? Say yes
d=We pulled out a mattress. Single. Now I sleep on my back and think of it
back=The drain by your place is clean. I did it Wednesday. You weren’t there to not notice`),
anchali:P(`c=he ate a CHILLI and looked at me like I am the problem
l=I passed here on the back of a motorbike with thirty eggs. no photo. thirty eggs!!
w=paint it orange!! everything is better orange
d=good!! now eat something that hurts a little
back=YOU!!! I thought it was my prawns!!`)};
MORE.kiew=P(`c=HE HAS GOOD PAPER UNDER HIM. TELL HIM TO MOVE
l=FRONT DOOR FOR YOU, BACK DOOR FOR ME. BACK DOOR IS BETTER
r=COVER THE BOXES. SOMEBODY COVER THE BOXES
d=I WAS UP AT FOUR. CONTINUE
back=I LOOKED IN YOUR BIN. YOU ARE EATING WELL`);
// what the thirty and a few others write on their own: one on most days, each once. [when] = cny, fast, raya, thai (a feast or its season), w0 to w6 (0 is Monday)
export const TOWN=`yoon=I opened a radio from 1971. Inside was a cinema ticket. The film was bad, I remember it.
yoon=The newspaper is thinner. I read the crossword of yesterday to compare.
yoon=[w6] Dim sum. Four baskets. My son said three.
yoon=Somebody has asked for a USB in a 1962 radio. I said there is an E, a B and a U.
latif=[w0] 6.40 to the north: two minutes early. This is also wrong. Latif.
latif=A boy waved to the driver. The driver waved. That is how it begins. Latif.
latif=The bench on platform 1 has been repaired by a person who understands benches. Latif.
latif=[raya] The trains are full of cakes. I counted eleven tins in one coach. Latif.
foong=Somebody returned a plate from 2019. Washed.
foong=Chilli day. Don’t come near.
foong=[cny] New year, new price? No. Same price. Now go and visit your mother.
ani=A man bought one packet and paid for two. The second one was for “whoever comes”. A cat came.
ani=[fast] Kuih from four o’clock. By five there is no kuih. This is not a threat, it is arithmetic.
ani=The black cloud went to Tambun. Sorry, Tambun.
mi=customer wrote “blue gate”. the whole road is blue gates
mi=found a shortcut. it was a wedding. they gave me rice
mi=[fast] delivering food at 5 pm in the fasting month is a sport. I am the sport
mi=knee says rain. app says sun. knee 1, app 0
vani=[thai] Four hundred limes, nine metres of marigold. My fingers are orange until March.
vani=A small boy bought one flower for his teacher and wanted a receipt.
vani=[w4] Friday garlands are longer. I don’t know why. Friday people have more to ask for.
kugan=meeting could have been an email. email could have been a hill
kugan=[w4] seat 14A. if you’re in 14A, I will be very polite and you will feel terrible
kugan=my mother sent a photo of a jackfruit with no words. I’m coming home
manjit=A shop on Hugh Low Street sells “antic furniture”. I imagine it dancing.
manjit=One pupil from 1988 came for lunch at the kitchen. He is a judge. He asked permission to get more dal.
manjit=“Please do not disturb the fish’s.” I had a pen with me. The fish are now fine.
bal=[w5] Eleven under-tens, one ball boy, zero balls found. Shuttles! We play with shuttles!
bal=Restrung nine rackets. My thumbs have left the team.
bal=[cny] Holiday training: carry your aunty’s oranges. Both arms!
liwen=a man asked for “sweet but not sweet, salty but not salty”. I gave him an empty box. he tipped
liwen=episode twelve: the ghost learns to use the escalator
liwen=today the hills had a cloud exactly where a hat goes
fen=Somebody asked if the lane is “still authentic”. I said, until five.
fen=[cny] Everyone wants a tin of biscuits in a red bag. I have tins. I have bags. I have no hands.
fen=Sold a cup with a crack to a man who wanted the crack.
arif=We took down a ceiling. Above it was a better ceiling.
arif=Nobody should be this happy about a hinge.
arif=Client: can it look old but new? Me: that’s called looking after it.
zai=[raya] The tailor says “ready tomorrow”. I am the tailor. God forgive me.
zai=Three people asked me not to tell. So I’m only telling you that there is something.
zai=The new neighbour hangs shirts by colour. Something happened to that man.
jaya=A man brought us nurses forty curry puffs. Discharged with honours.
jaya=Quietest night since June. I’m not writing this until I’m in the car. I’m in the car.
sarina=learned to find a vein today. the vein was very nice about it
sarina=grandmother sent leaves by bus. the driver watered them
gerry=TUNED A PIANO IN A SCHOOL. FOUND A SANDWICH. THE F SHARP IS BETTER NOW
gerry=[w5] IF YOU HEAR A TRUMPET NEAR THE LAKE IT IS NOT ME. I WISH IT WERE
musa=Closed Friday noon, open after.
musa=[raya] Beef is finished. Come and sit anyway.
kader=[fast] Open for sahur! Four in the morning, boss, full house, nobody speaks!
kader=A student paid his bill from 2021. With interest. The interest was a cake.
kader=One television is football, one is cooking. At table six they cheered for an onion.
dil=Tonight 2.10: one owl, one resident without key. Both are home. Dil
dil=A child in block A has drawn me with a cape. It is on the guard house now. Dil
rashid=A lady said thank you and looked at me when she said it. Full stop. Good day.
rashid=Learned a new order today: “kopi o kosong peng kaw”. That is five words and no milk
yuni=Popo has fired me twice today. Record is four
yuni=[cny] Popo gave the postman an ang pow. The postman was born in her hands. In 1981
lan=THE NEW DOCTOR IS TWELVE YEARS OLD. HE IS GOOD. (Yuni types)
hock=Airport, 5 am. Passenger cried until Simpang Pulai, then asked for the radio. I gave him the good station
hock=Red light at the hospital: 94 seconds. I know every tree there by now
wani=played for nine people. one of them was the bin man. he knew the second verse
wani=[raya] going home to Meru. the bus is full and somebody has brought a goat-sized cake
kelvin=A grown man bought a tiny car and said it’s for his son. The son is me in this story. I saw his face.
kelvin=Sorted 2,000 cards. Found the one I was looking for in 2009.
muni=[w3] New flavour: garlic. The van next to me has moved.
muni=A girl from our street came to help. She shook the pan once. ONCE. I said nothing and went outside.
latha=[cny] Fireworks: put the dog in the bathroom, radio on, sit beside him. You also need it.
latha=Weighed a tortoise. He is older than the clinic, the building and me.
fizu=[fast] We break fast on the bridge today. Come and look at the water with us. Bring dates
fizu=Someone put a net over the drain on our road by himself. I don’t know who. I love you
anchali=a man said my tomyam is “not spicy”. he is still sitting there. he can’t speak
anchali=[w2] wednesday special: whatever my son didn’t finish peeling!!
kiew=SOMEBODY LEFT A FAN BESIDE THE BIN WITH A NOTE “WORKS”. IT WORKS. GOOD PERSON
kiew=[cny] SO MANY BOXES. SO MANY. HAPPY NEW YEAR
gran=The fish man showed me how to write here. Is it on?
gran=I have cooked. This is not a message for one special person.
gran=Somebody has eaten the last papaya. I know who. It was me.`.split('\n').map(l=>{const m=/^(\w+)=(?:\[(\w+)\] )?(.*)$/.exec(l);return{id:m[1],on:m[2]||'',x:m[3]}});
// strangers
export const O2=P(`c=I showed him to my cat. Now there’s a problem at home|Is he for rent|He’s going to a meeting and the meeting is about you|I work in a bank and this is the only good number today: 1 cat|my toddler said “uncle” to this|tell him he’s doing fine|There were two of them at that corner last year. Good to see one|he’s not lost, he’s in management|four legs and a pension|screenshot, printed, on the fridge in Taiping
cr=dry paws, wet world|somebody build him a small porch please|he checked the forecast and we didn’t
f=ordered delivery after this. it’s not the same. it’s never the same|how much? just asking. how much?|My wife came back from work and I’m eating rice with this open in front of me|I can hear the plate|no lime?? NO LIME?|in Auckland they do it with cream. pray for me|I’m a vegetarian and I had to sit down|two hours’ drive. I’m putting on my shoes|That blue on the plate. My aunt had that plate. We all had that plate|what time do they run out|my dentist follows me, so: disgusting, never eat this|same table as my first date. she had seconds, I married her
s=Is that the one that was next to the locksmith?|do they still give you the small bowl of soup without asking|She served my father. Same ladle, I think|cash only I hope. some things should be cash only|Queue starts where?|please say it’s open during school holidays
r=I turned the sound up and my plants looked happier|Drove home in this. Wipers on three, prayers on five|the smell after it. that’s all. that’s my comment|ten minutes later: sun, and everybody pretends|Slippers in the hand, trousers up, that’s how you know a local|cancelled badminton. so we went to eat, same people|who else stood under the wrong tree today
l=We got our wedding photos there. The marriage was short, the photos are great|that’s where I learned to reverse|I pointed it out to my kids on the map. They said “it’s small”. It’s not small|there used to be a man selling balloons on that corner, blue shirt. anybody?|I pass it at 8.10 with my head full. Thanks for looking for me|Second visit, first time I looked up|My late dad painted the railings. Green then|It was on the biscuit tin at my grandparents’|saw it from the plane once. I told the stranger next to me. He was from Penang, he said nothing|You can see the exact place where I dropped an ice cream in 1987
p=what a walk. I want that walk|nice, but did you ask him?|he looks like the uncle who taught me to ride a bike. it can’t be. can it|This is why I sit outside|the shirt!! where is the shirt from|you can tell she has somewhere better to be|his slippers don’t match and neither does my life|half of my town in one picture and I only know the dog
w=is there something behind it|I had a bad day and then: wall. thank you|zoomed in. it’s wall all the way|bold|my contractor charges for this look|I’d like to order one in blue|There’s a face in it, upper right. Now nobody can unsee it|okay but which wall. asking as a collector|this got more likes than my graduation
a=saw it, liked it, burned the onions|I don’t know you but good evening|sending this to somebody who won’t answer|you post like a person. keep it|my bus was late and this helped|I’ll never go there and now I’ve been|saved for a Monday
d=you too? okay. good. me too|finally someone who says it without a picture|I read this in the lift. fourth floor. nice floor to finish on|no photo and I still saw it|sit down. shoes off. that’s the whole advice|My mother writes like this on the calendar|okay but what did you EAT|congratulations on a normal day, they’re rare|same. except I also lost an umbrella|liked it, then I did the dishes. you did that
back=who’s this. oh! OH|we kept your place warm. it’s a car seat now, long story|I noticed on day four. I want you to know that|you missed one drama and two storms, both small|good. the app was mostly curtains
v=I’m comment number eight hundred and I just want to say hi|my boss sent me this. MY BOSS|on the bus three people had it on, not together|someone translate the uncle please|this was in my group for old classmates and nobody has fought since
bad=he cooks alone, you know that, right?|same food, other day, I was happy|you could have told them instead of us|I read “cold” and I thought, was there a power cut? there was, no?|okay noted. still going
honest=going on a Wednesday then. on foot|this is the first post that told me when NOT to go|I’ll bring exact change|people who talk like this get my trust and my parking spot
ad=“refreshing”. blink twice if you’re okay|my nephew wants one now. I’m sending you my nephew|and the cat? was the cat also paid?|I scrolled so fast I hurt my thumb
true=I nearly ordered it. thank you, my floor also says thank you|the honesty is free and it’s the expensive kind|sending this to my sister, she collects bad ideas
cold=somebody said there’s a longer one. is there?|I’m not angry, I’m just going to look at cats for a while|my grandfather looks like him. that’s all
sad=I made tea for two just now, by mistake. have the other one|same sky here, if it helps. grey|no advice. just: read it
sour=nobody asked|this used to be a nice town for people without phones|you people film everything and see nothing|ok and?|I did this in 2016, better|everything looks good when you don’t live there|filter|get a hobby. oh wait
photo=who took this one? nice hands|the edge of a thumb, lower left. I like the thumb`);
// a live evening has its own talk
export const LIVE=P(`c=he walked out. he has seen enough|what’s his name. he looks like a Kevin|slower, slower, don’t scare him|CLOSER|my dog is barking at my phone now
f=steam!! STEAM|ask what’s in the pot|now I’m at the fridge. it’s a sad fridge|what’s the uncle’s secret|somebody go and buy me one, I’ll pay you Friday
l=stop. there. my old school bus stopped there|is that new paint?|a bit to the left, there was a barber|I’m watching with my mum, she’s correcting you|it’s 4 pm here and grey. more please
p=that aunty has noticed you|everybody walks so slowly. I forgot that|he’s going to look at the camera in three, two|hello to the man with the plastic bag
w=what are we looking at|I’m not complaining, it’s peaceful|is it frozen or is it Ipoh|cooking with this on. carry on
first=signal okay, sound okay, hair no|am I the only one here? then I’ll whisper|put the light on. oh. that’s the sun|good evening from a car park in Shah Alam
crew=there are more people behind you than in my family|the small one is making a face. don’t turn round|do they know what they’re waiting for
fast=I’m going to be sick on a good sofa|stand still, the town won’t run away|was that a road? did you cross a ROAD`);
export const SHORT=['hello','wah','where is this','haha','hi from Klang','so nice','louder','again','yes yes'];
// with something out of what you showed before. {old} the one before, {now} this one, {road} the road. Each once; it needs what stands in front: a = again the same, o = another one before, g = days of silence before it, m = many on one day, h = late at night, r = the road again
export const MIND=[
 ['a','yoon','I have seen this one. Is my telephone repeating?'],['a','fen','Again {now}. It hasn’t changed. I sell postcards with that idea.'],['a','mi','bro you were here already. are you okay. is it a job'],['a','mr_tambun','Same thing, new day. At least you’re loyal.'],['a','liwen','part two!! the plot: it is still there'],['a','third_floor_no_lift','The same place. Good. I had only finished the left half.'],['a','kugan','the reboot is better than the original'],
 ['o','arif','First {old}, now {now}. You walk like a surveyor.'],['o','aunty_in_klang','Yesterday {old}, today {now}. When do you do your washing?'],['o','manjit','From {old} to {now} without a transition. See me.'],['o','bean.sprout.88','I made a list. {old}, tick. {now}, tick. I need a second page'],['o','hock','{old} to {now}: twelve ringgit, fifteen with stories'],['o','sleepy_in_simee','I looked at {old} until I slept. now {now}. thank you, better than sheep'],['o','jaya','I liked {old} more. I’m saying it kindly. I’m off at seven.'],
 ['g','latecomer_lee','You were quiet for some days. I only noticed today, sorry, I’m like this.'],['g','ani','So long nothing! I asked at the clinic.'],['g','aunty_in_klang','Alive! Good. Don’t explain. Eat.'],['g','bal','Long time-out! Back on court!'],['g','two_lights_less','I kept checking. then I stopped. then I checked'],
 ['m','fen','Third one today. My thumb is on piece rate.'],['m','zai','So many today. Did somebody leave you?'],['m','third_floor_no_lift','You’re walking too fast for me today. I’ll keep the rest for the evening.'],['m','mr_tambun','Give the phone a rest. It’s warm, I can tell from here.'],['m','manjit','An edition is not improved by its length.'],
 ['h','sleepy_in_simee','up too? the town is ours. mostly mine'],['h','dil','I saw your light, and then I saw this. Good night. Dil'],['h','jaya','Go to bed. This is a medical comment.'],['h','kader','Come down, boss! Kitchen is hot, chairs are cold!'],
 ['r','hock','{road} again. You should pay road tax there'],['r','fizu','{road}. Good road. Good fall, two per cent'],['r','left_in_1998','{road}. I still give that as my address when I’m tired.'],['r','rashid','You are on {road} and you didn’t wave']];
// what you did today, in your own words. key -> [tone, words]; only what is true today is offered. The names of the keys come from js/more/memo.js
export const DID={
 worked:[['plain','Worked today. My feet know it.'],['joke','Paid for a day. The day got the better deal.'],['warm','Finished work, and the light was still there.'],['plain','Clocked out. Forgot what I was going to do with the evening.'],['sad','Long shift. Nobody’s fault.']],
 walked:[['plain','Walked today, all the way, no reason.'],['warm','You see more at walking speed. I counted four people I know.'],['joke','Walked so far that the shoes want to talk.'],['plain','Took the long way. It was longer than I remembered.']],
 drove:[['plain','Drove around with the window down.'],['joke','Found a parking space today. That’s the post.'],['warm','Drove towards the hills until the radio got better.']],
 wet:[['joke','Got rained on. Properly. Socks included.'],['plain','Rain. No umbrella. My own fault.'],['warm','Stood under somebody’s awning for half an hour. Nobody minded.']],
 late:[['plain','Slept too late, woke up too early.'],['joke','Was up till four. Ask me nothing about it.'],['warm','At three in the morning the town hums. I’m serious.']],
 home:[['warm','Ate at home. Second plate, not asked, given.'],['plain','Cooked. It was food.']],
 kopi:[['plain','Kopi, a table, half a newspaper that wasn’t mine.'],['warm','Somebody moved a bag so that I could sit. Good morning.']],
 mamak:[['plain','Supper. It was meant to be one roti.'],['joke','Two televisions, one roti, no idea who won.']],
 cafe:[['plain','Sat in a café and looked busy.'],['joke','The coffee had a drawing on it. I drank the drawing.']],
 stall:[['plain','Ate at a stall. Plastic stool, real food.'],['warm','She remembered what I had last time. I didn’t.']],
 rest:[['plain','Ate out today. With a tablecloth.']],
 bought:[['joke','Bought something today. I had a reason in the shop.'],['plain','Came home with one thing more than I went out with.']],
 with:[['warm','Wasn’t alone today. That was the good part.'],['plain','Sat with somebody. We solved nothing.'],['joke','We agreed on everything except who pays.']],
 deed:[['plain','Helped somebody today. It took four minutes.'],['warm','Somebody said thank you as if I had done something big. I hadn’t.'],['joke','Did a good thing and then told everybody. So now it’s even.']],
 rain:[['warm','It’s raining and I’ve got nowhere to be.'],['plain','Rain again. The gutter is doing the talking.']],
 day:[['plain','Nothing to report. It was nice.'],['warm','Quiet day. I’m keeping it.'],['sad','One of those days. It’s nearly over.'],['joke','Today I had a plan. Anyway.'],['plain','Heard three languages in one queue and understood the sighing.'],['warm','The hills were there this morning. I checked.'],['joke','Looked for my phone for ten minutes with the light of my phone.'],['sad','Rang somebody. They were busy. It’s all right.']]};
// what people who pass say about you when Lorong knows your face
export const PASS=['“That’s {k}.”','“Isn’t that {k}?” “Taller on the phone.”','“Ask for a picture.” “YOU ask.”','“I know that face. From the bank?” “From the phone.”','“Walk normally. Walk normally!”','“My sister follows that one.” “Where to?”','“So that’s {k}.” “Carries the shopping like everybody.”','“Say something!” “What?” “Say you like the hills!”','“No camera today.” “Maybe a day off.”','“In real life there’s no music.”'],
 PASSCOLD=['That’s the one who laughed at the old man.','“Is it?” “It is. Same shoes.”','Don’t look. Look now.','“I saw it eleven times.” “The long one also?” “There’s a long one?”','Somebody turns his chair the other way.'];
// words under a picture that you can choose. group -> [tone,words]; {n} what it is, {N} the same with a capital, {rd} the road. What you have used once is not offered again; at the end only place and hour are left (always true)
export const CAPS={
 stall:[['praise','{N}. I have no words, only a second plate.'],['praise','I walked here for this. I’d walk again.'],['praise','She asked if it was enough. It was, and I still had more.'],['plain','{N}, {rd}. That is all you need to know.'],['plain','{N}, today.'],['bad','Waited, paid, and it was cold. Not again.'],['bad','Not my day here. Or not theirs.'],['bad','Too much salt, too little hello.'],['joke','I came for a photo and I left with sauce on my shirt.'],['joke','I said “a little chilli”. We have different dictionaries.'],['joke','One for me, one for the picture. I ate both.'],['honest','Good, and slow, because it’s one person. Bring time.'],['honest','Nice place. Please bring the plate back to the counter, nobody else does it.']],
 known:[['honest','It is good. It is also one person and two hands. Come late, or on a weekday, and bring the plate back.'],['honest','Still good. Still two hands. If you see a line, go for a walk first.'],['praise','Worth every minute of the queue.'],['plain','{N}, with everybody.'],['joke','I would like to apologise to the first person in this line. It was me.']],
 beast:[['warm','Somebody owns this street, and it is not us.'],['warm','We looked at each other. I looked away first.'],['warm','I sat down too. We had nothing planned.'],['warm','Same place as yesterday. One of us is reliable.'],['joke','Landlord. Rent is due in fish.'],['joke','Asked for directions. Was ignored.'],['joke','Head of security, off duty.'],['joke','He has read my messages and he isn’t impressed.'],['sad','Does anybody know where this one sleeps?'],['sad','No collar. Good manners.'],['plain','Met on {rd}.']],
 wetbeast:[['warm','Warm bonnet, cold rain. Somebody has made a decision.'],['warm','We waited for the rain together. Different sides of the pillar.'],['joke','Checked the weather by looking at him.']],
 food:[['praise','Eat this once and you will be rude about all the others.'],['praise','I stopped talking. That’s my review.'],['praise','Whoever cooked this has a grandmother.'],['plain','{N}, with a view.'],['plain','Lunch: {n}.'],['joke','Dinner. My phone ate first.'],['joke','This picture was taken at great personal sacrifice. It got cold.'],['joke','I ordered the small one. This is the small one.'],['bad','It looks better than it tastes.'],['bad','Two bites and a glass of water.'],['warm','A table, a fan, {n}.'],['warm','Tastes the way a school holiday was.'],['sad','Table for one. The other chair holds my bag.']],
 place:[['warm','I had to go away to see this.'],['warm','I’ve passed it a thousand times. Today I stopped.'],['warm','Nobody was in a hurry here, so I wasn’t.'],['joke','They said get a view. I got a view.'],['joke','Been here longer than the parking meter. Looks better, too.'],['joke','I held the phone straight. The rest was done by other people.'],['sad','Everybody I want to show this to lives somewhere else.'],['sad','Somebody once waited for me here.'],['plain','{N}, {rd}.'],['plain','{N}, from where I stood.']],
 people:[['warm','The town is mostly this.'],['warm','I like how they stand when they think nobody is looking. Now I’ve looked.'],['joke','Nobody here knows they are in a film.'],['joke','Four opinions, one umbrella.'],['bad','And then people ask why I walk on the other side.'],['plain','{rd}, just now.'],['plain','Some of us were here today.'],['sad','Everybody was going somewhere.']],
 other:[['warm','Nothing happened here today. It was nice.'],['warm','I liked the colour. That’s the whole story.'],['joke','Looking at this so that you don’t have to.'],['joke','My best side is behind this.'],['joke','I meant to photograph something else.'],['sad','Quiet.'],['sad','I walked until I didn’t think about it.'],['plain','Here.'],['plain','{N}, {rd}.']]};
// answers that come more than once in a life
export const SAY={
 take:['Thank you. That was quick.','Gone. Thank you. I can comb my hair in peace now.','I looked, it isn’t there any more. Kind of you.','Thank you. I was ready for a fight and now I have nothing to do.'],
 blur:['Now I am a cloud. Okay. A cloud is okay.','My mother still knows me by the slippers. But okay.','Better. I look mysterious.'],
 pub:['Public street. Okay. My face is not a street.','I see. Then I know now who you are.','The street is public. I was only on it.'],
 adno:['Okay dear! The next creator already said yes!','No problem dear! We will ask again under another name!','Dear, you are the first this week. We are a little bit impressed.','Okay. (The three hearts are gone from the message.)'],
 pay:['Thank you for your time. We mean that, it was your time.','It is a little less than last week, or a little more. We don’t explain.','Buy yourself something. Then film it.','That is about one coffee for each evening.','Your best hour was the one in which you slept.','We round down.','A cat earned more.','Please don’t compare. (The others got more.)','Same time next Monday.'],
 down:['That is me in your film. I was only buying vegetables. Can you take it out?','You put me on the phone. I didn’t comb my hair. Please.','I’m the one behind, in the green shirt. I told my wife I was at work.','My daughter found me on your page. I’d like her to find me at home. Can you take it away?','I’m not cross. I just don’t want to be somewhere I didn’t go. Please take me out.','It’s a nice film. I’m not nice in it. Can you?'],
 again:['It is still there. My sister in Penang has seen it. She asks why I’m so thin.','Still there. The boy at the petrol station said my name today. I had never told him.','I asked you once. This is the second time, there isn’t a third.'],
 wants:['Excuse me. You put a film on Lorong. I’m in it. Behind, on the left. I was having a bad day.','You’re the one with the phone. I’m in your film for two seconds. They’re my two seconds.','Sorry to stop you. My boss follows you. On that day I was ill, if you understand.']};
