var e=t=>Object.fromEntries(t.trim().split(`
`).map(o=>{let a=o.indexOf("=");return[o.slice(0,a).trim(),o.slice(a+1).split("|").map(n=>n.trim())]})),i={yoon:e(`c=I showed this to my own cat. He walked away.
f=The bowl has a small chip. Still a good bowl.
l=In 1974 a pigeon stood in the middle of the road there. All the cars had to stop.|I once walked past there carrying a gearbox. Nobody asked me why.
a=My granddaughter says I must write \u201Cnice\u201D. Nice.|Where does the picture go when I close it?
d=Good. Now have a rest.|I also did something today. I found my small screwdriver.
back=Where have you been? I haven\u2019t seen you for a long time.`),latif:e(`c=It crossed the road at 4.12 and looked left and right first. Better than some drivers. Latif.
f=You ate this standing up, right? Please sit down to eat. Latif.
r=I have closed my windows. Please close yours. Latif.
l=The flag shows the wind is from the hills. It will rain before Asar. Latif.
a=I have shown this to the station cat. Latif.
d=Noted. Well done. Latif.
back=You are late. But welcome back. Latif.`),foong:e(`c=He already ate. Don\u2019t believe that hungry face.
l=I made deliveries there in the eighties, carrying everything on a pole.
f=Four dollars in my time. Now look at the price.
d=And who washed the dishes?|You did a lot. Sit down and rest.
back=I haven\u2019t seen you for so long. Eat first, then talk.`),ani:e(`c=This morning he crossed my road so slowly, all the cars waited for him.
f=The egg is running. Eat fast!
w=I know that wall. During the flood the water came up to the second brick.
a=I look at this while the rice is steaming. I have eleven minutes.
d=Alhamdulillah. Now go to sleep, dik.|My son should read this. He is still asleep.
back=I kept you a packet every day. Okay, for two days. Then I ate it myself.`),mi:e(`c=I wanted to play with him. he looked at me and walked away
l=parked there for four minutes and got a RM 30 fine. beautiful place though
w=I leaned on this wall to rest once. very comfortable
r=my shoes are still wet from the last rain
d=respect. I did 31 deliveries today and fell in the water once|same, but I also had a flat tyre
back=BRO! I thought you moved to KL and weren\u2019t coming back`),vani:e(`c=He walked on my flowers. The expensive ones.
f=I can almost smell this.
l=When I was four, my mother pointed there and told me, that is home.
a=I look at this while I make garlands, kanna.
d=Lie down and put your feet up high. Tomorrow they won\u2019t hurt.
back=I kept a garland for you but you didn\u2019t come, so it dried up. I\u2019ll make a new one.`),kugan:e(`c=no pets in my flat in KL. I bought a plant instead. it died
r=I opened my window to look. no rain here in KL
w=my primary school was this colour
a=showed my manager. he thought it was made on a computer
d=all I did today was move a button four pixels
back=I checked your page every Tuesday for something new`),manjit:e(`c=He sits there like a comma. I have to stop.
f=Did you finish it? Don\u2019t waste food.
l=In 1996 I took thirty-four children there. I came back with thirty-five. One was not mine.
w=At last, a wall with no spelling mistakes.
d=Clear, no mistakes, and you didn\u2019t blame anybody. Nine out of ten.
back=You\u2019re back, that\u2019s enough. No need to explain.`),bal:e(`c=Look at his feet! That\u2019s how you move in badminton!
l=Stairs on the left side! Forty-one steps! Run them three times!
w=Good wall! You can practise four hundred backhands on it!
f=Finish your vegetables!
d=THAT is exercise!|Drink water first, then post!
back=You\u2019re back! Training tomorrow!`),liwen:e(`c=he looks like a man who just lost a lot of money
f=I tried to draw the steam. so difficult
w=this wall looks as bored as me
p=he looks like he forgot where he was going
d=can I use this sentence in my comic?
back=you were gone so long, I thought you turned into a ghost`),fen:e(`c=He came into my shop, looked at everything and bought nothing. Same as the tourists.
f=My biscuits go very well with this. But please don\u2019t all come at once.
l=Go on a Tuesday. There is nobody there.
r=Rain like this, I pull the shutter half down. No customers. So peaceful.
d=You worked, and you didn\u2019t waste money. Good.
back=It was quiet without you. But it\u2019s okay that you\u2019re back.`),arif:e(`r=See how the ledge keeps the water off the wall. It\u2019s a hundred years old and still works.
f=Look at the table! That marble came from Italy by ship. So people say.
l=Look above the signboard. The best part of an old building is upstairs.
a=I stopped my car to look at this. The lorry behind me was not happy.
d=I carried forty tiles upstairs today. I broke one.
back=Haven\u2019t seen you for a while. We finished repairing one more old house.`),zai:e(`c=That cat now lives with the widow in the corner house. Good, she has company.
f=She cooks this with pandan leaves from my fence. I know.
r=Eight houses. Seven have taken in the washing. One hasn\u2019t!
w=The man who lives behind this wall sings every night.
a=I have something to tell you, but not here. Call me.
d=And what shoes did you wear?|Good. My niece also works, in a bank. She\u2019s not married. I\u2019m just telling you.
back=I told everybody you were ill. Now I have to tell them all that you\u2019re not.`),jaya:e(`c=This cat looks healthier than me.
f=I\u2019ll eat this at 7 am after work. That\u2019s my dinner.
r=It just started raining and two people already fell off their motorbikes. Please ride slowly.
w=I looked at this wall for one minute and nobody called me. So nice.
d=Did you drink water? I ask everybody.
back=You sound well rested.`),sarina:e(`c=he knows which step is warm
l=I can see the back of this from my window
w=the small plant in the crack is good for coughs. my grandmother taught me
d=I read this twice
back=you\u2019re back. I\u2019m glad`),gerry:e(`c=HE LANDED RIGHT ON THE BEAT
f=SOMEBODY IS FRYING AT THE BACK. IT SOUNDS LIKE DRUMS
w=PUT YOUR EAR ON IT AND LISTEN. YES, IN PUBLIC
d=WELL DONE. NOW REST FIVE MINUTES
back=WE PLAYED WITHOUT YOU. WE PLAYED BADLY`),musa:e(`c=He can stay.
l=I see it at five in the morning, from my lorry.
p=He eats slowly. Good.
d=Good. Come and eat.
back=I kept your bowl for you.`),kader:e(`c=Boss, table four is his. Nobody dares to sit there.
l=At 4 am my signboard is the brightest thing here. Come and take a picture, free of charge.
w=Boss\u2026 why a wall? Are you okay?
d=Come and tell me the whole story. First teh tarik is free. Second one also.
back=BOSS! I kept your table for you, nobody sat there! Okay, eleven people sat there!`),dil:e(`c=He came to smell my torch, then he went away. Dil
f=At home we eat this with our hands and we can see the snow mountains. Dil
w=At 3 am I lean on this wall and rest a bit. Dil
d=You did well today. Dil
back=I saw the light in your window again. I was happy. Dil`),rashid:e(`c=He sits right where the milk is. Clever
l=I sent my mother twelve photos of this. She put them all on her fridge
w=My kitchen is right behind this wall
a=Boss looked at it too. He said \u201Chm\u201D. From him that\u2019s a big compliment
d=I made 212 cups today. Now we can both sit down
back=I still shouted your order every morning when you were away. Boss thought I was crazy`),yuni:e(`c=I can walk like this cat. Popo says I do it better than the cat
f=Popo took the phone to smell it. No smell, so she gave it back
w=Popo says she delivered twins in the house behind this wall
d=Popo says: \u201CSo? You want a medal?\u201D But she kept a papaya for you
back=Popo asked about you every day. Now she says she never asked`),lan:e(`l=I WENT IN THERE TO DELIVER A BABY. ON A BICYCLE, IN A STORM, WITH MY SCISSORS. (Yuni types)
f=THE PORTION IS TOO SMALL. (Yuni types)
r=BABIES ALWAYS COME IN THIS WEATHER. (Yuni types)
d=AT EIGHTY I STILL WORKED LIKE THAT. (Yuni types)
back=I AM EIGHTY-FIVE. DON\u2019T SCARE ME LIKE THAT AGAIN. (Yuni types)`),hock:e(`c=He walked right in front of my car. Same as the drivers here
f=I waited twenty minutes there for a passenger, so I ate this. Worth it
w=I took a wrong turn yesterday and turned round at this wall
l=Tourists see this and ask me to stop in the middle of the roundabout. I understand them
d=Drove a man to Lumut and back today. He said only one word: \u201CLumut\u201D
back=I passed your road yesterday and drove slowly to see if you were there`),wani:e(`c=four steps and he sits down. good rhythm
f=I started a song about this, then I got hungry and went to eat
w=simple picture. I like it
d=you could make a song out of this. really
back=I looked for you in the front row every time I sang. good that you\u2019re back`),kelvin:e(`c=He sat on a toy box worth RM 340. I didn\u2019t dare to chase him. I waited.
f=I was looking at this and my dice rolled under the fridge. Now I can\u2019t get it out.
w=Good wall. I\u2019ll use this for my car park model. Thank you!
l=How many windows are there on the left side? I\u2019m building a model of it.
d=I sold one eraser today. That\u2019s all.
back=I kept your seat at our game table.`),muni:e(`c=He sat and watched me fry everything. Then he bought nothing.
l=From there to my van is one hundred and forty steps. My doctor tells me to walk more.
w=I parked my van beside this wall for six years.
f=After this, come and buy some peanuts from me.
d=Good work today. Continue tomorrow.
back=I fried extra for you every evening. You didn\u2019t come, so I ate it myself.`),latha:e(`c=Only four kilos, but so naughty.|Clean ears, tail up. Very healthy. No charge.
f=Please put chicken bones in a bin with a lid. Last night a dog swallowed one and I worked until midnight.
w=Paw prints in the lower left corner. A medium dog, running fast.
d=I had one patient today. A hamster.
back=The three from the box all found homes! You were away, so I\u2019m telling you now.`),fizu:e(`c=He sits on the drain cover because cool air comes up. Smart
r=Sixty millimetres since lunch. Don\u2019t worry yet, the drains are okay
w=See the line on the wall? The flood came up to there. Higher than my knee
f=Please put the used oil in a tin, not in the drain
d=We pulled a mattress out of the drain today. A single
back=I cleaned the drain beside your place on Wednesday`),anchali:e(`c=he ate my CHILLI and then looked at me like it was my fault
l=I passed here on a motorbike with thirty eggs in my hands. so no photo
w=paint it orange!! orange is the best
d=good!! now come and eat something spicy to celebrate
back=YOU\u2019RE BACK!!! I thought you didn\u2019t like my prawns!!`)};i.kiew=e(`c=HE IS SITTING ON GOOD CARDBOARD. TELL HIM TO MOVE
l=YOU ALL USE THE FRONT DOOR. I USE THE BACK DOOR. MORE BOXES THERE
r=IT\u2019S RAINING. SOMEBODY PLEASE COVER MY BOXES
d=I GOT UP AT FOUR TODAY. YOU KEEP GOING TOO
back=I LOOKED IN YOUR BIN. YOU ARE EATING WELL`);var s=`yoon=I repaired a radio from 1971 and found a cinema ticket inside. It was a bad film. I still remember.
yoon=The newspaper gets thinner every year.
yoon=[w6] Dim sum today, four baskets. My son said three is enough. He was wrong.
yoon=Somebody wants a USB port in his 1962 radio. I told him, in 1962 there was no USB.
latif=[w0] The 6.40 to the north was two minutes early. Early is also not on time. Latif.
latif=A boy waved to the train driver and the driver waved back. That is how I started to love trains. Latif.
latif=Somebody repaired the bench on platform 1. Good work. Latif.
latif=[raya] Everybody on the train has Raya cookies. I counted eleven tins in one coach. Latif.
foong=Somebody borrowed my plate in 2019. Today it came back. Washed.
foong=I\u2019m cooking chilli today. It hurts the eyes. Don\u2019t come near.
foong=[cny] New year, new price? No. Same price. Now go and visit your mother.
ani=A man bought one packet and paid for two. The second was for the next person who came. The next one was a cat.
ani=[fast] Kuih from four o\u2019clock. By five it\u2019s all sold out. Please come early.
ani=The black cloud went to Tambun. Sorry, Tambun.
mi=customer wrote \u201Cblue gate\u201D. every gate on that road is blue
mi=I found a shortcut and ended up in a wedding. they gave me rice
mi=[fast] delivering food at 5 pm in the fasting month is like running a race
mi=the app said no rain. my knee said rain. it rained
vani=[thai] Four hundred limes and nine metres of marigold. My fingers will be orange until March.
vani=A small boy bought one flower for his teacher and asked for a receipt.
vani=[w4] On Fridays I make longer garlands. More people go to the temple.
kugan=that whole meeting today could have been an email
kugan=[w4] on the train home. who is in my seat, 14A? I will ask you very politely to move
kugan=my mother sent me a photo of a jackfruit. no words. okay, I\u2019m coming home
manjit=A shop on Hugh Low Street sells \u201Cantic furniture\u201D. They mean \u201Cantique\u201D.
manjit=A boy I taught in 1988 came to eat at our kitchen. He is a judge now. He still asked me if he can have more dal.
manjit=A sign said \u201CPlease do not disturb the fish\u2019s\u201D. I had a pen with me, so I corrected it.
bal=[w5] Eleven children in training today. One kept asking where the ball is. Shuttle! We play with a shuttle!
bal=I put new strings on nine rackets today. My fingers are finished.
bal=[cny] Holiday training: carry your aunty\u2019s oranges! Both arms!
liwen=a man wanted popcorn that is \u201Csweet but not sweet, salty but not salty\u201D. I gave him an empty box. he gave me a tip
liwen=my comic, episode twelve: the ghost learns to use the escalator
liwen=there was a cloud right on top of the hill today. it looked like a hat
fen=Somebody asked if this lane is \u201Cstill authentic\u201D. I said yes, until we close at five.
fen=[cny] Everybody wants biscuits in a red bag. I have biscuits and I have bags. I only have two hands.
fen=A man wanted to buy the cup with a crack in it. So I sold it to him.
arif=We took down an old ceiling. There was a more beautiful one above it.
arif=I repaired an old door hinge today and I was happy the whole day.
arif=Client: can it look old but also new? Me: yes, just look after it well.
zai=[raya] I told the customer her dress is \u201Cready tomorrow\u201D. I haven\u2019t started. God forgive me.
zai=Three people told me not to tell. So I won\u2019t. But something happened.
zai=The new neighbour hangs his washing by colour. Strange man.
jaya=A patient went home today and brought us nurses forty curry puffs. Best patient ever.
jaya=Tonight was very quiet at work. I didn\u2019t dare say it inside. I\u2019m in the car now.
sarina=learned to take blood today. I found the vein the first time
sarina=my grandmother sent me herbs by bus. the driver watered them for her
gerry=I TUNED A SCHOOL PIANO TODAY. THERE WAS A SANDWICH INSIDE. IT SOUNDS MUCH BETTER NOW
gerry=[w5] IF YOU HEAR A TRUMPET NEAR THE LAKE, IT\u2019S NOT ME. HE PLAYS BETTER
musa=Closed Friday noon, open again after that.
musa=[raya] Beef is finished. Come and sit anyway.
kader=[fast] We are open for sahur! Four in the morning, boss, full house, and nobody is talking!
kader=A student came to pay his bill from 2021. He also gave me a cake.
kader=One television shows football, the other one cooking. Table six was clapping for the cooking.
dil=Tonight at 2.10: one owl, and one resident who forgot his key. Both are home now. Dil
dil=A child in block A drew me with a cape, like Superman. I put it up in the guard house. Dil
rashid=A lady said thank you today, and she looked at me when she said it. I was so happy
rashid=I learned a new order today: \u201Ckopi o kosong peng kaw\u201D. Strong black coffee with ice, no sugar
yuni=Popo fired me twice today. Her record is four times in one day
yuni=[cny] Popo gave the postman an ang pow. She delivered him herself, in 1981
lan=THE NEW DOCTOR LOOKS TWELVE YEARS OLD. BUT HE IS GOOD. (Yuni types)
hock=Airport run, 5 am. The passenger cried until Simpang Pulai, then he asked for the radio. I let him choose the station
hock=The red light at the hospital takes 94 seconds. I counted all the trees there
wani=I sang for nine people tonight. one was the man who collects the rubbish. he sang along
wani=[raya] going home to Meru. the bus is full and somebody brought a huge cake
kelvin=A grown man bought a toy car and said it\u2019s for his son. I think it\u2019s for himself.
kelvin=I sorted 2,000 cards today. I found the one I lost in 2009!
muni=[w3] New flavour: garlic. The van next to me moved away at once.
muni=A girl from our street came to help me fry peanuts. She was so good at it. I had to go outside for a minute.
latha=[cny] When there are fireworks, put the dog in the bathroom, turn on the radio and sit with him.
latha=I weighed a tortoise today. He is older than me.
fizu=[fast] We break fast on the bridge today. Everybody come. Bring dates
fizu=Somebody put a net over the drain on our road, with his own money. I don\u2019t know who. Thank you!
anchali=a man said my tomyam is \u201Cnot spicy\u201D. he is still sitting there. he can\u2019t speak
anchali=[w2] wednesday special: all the prawns my son didn\u2019t finish peeling, cheap cheap!!
kiew=SOMEBODY LEFT A FAN BESIDE THE BIN WITH A NOTE, \u201CSTILL WORKS\u201D. IT REALLY WORKS. GOOD PERSON
kiew=[cny] SO MANY BOXES. SO MANY. HAPPY NEW YEAR
gran=The fish man showed me how to write here. Is it working?
gran=I have cooked. I\u2019m not calling anybody. Whoever is hungry can come.
gran=Somebody has eaten the last papaya. I know who. It was me.`.split(`
`).map(t=>{let o=/^(\w+)=(?:\[(\w+)\] )?(.*)$/.exec(t);return{id:o[1],on:o[2]||"",x:o[3]}}),h=e(`c=I showed him to my cat. Now my cat is angry|Can I borrow him for a few days?|He walks like he\u2019s late for a meeting|I work in a bank and this is the only good thing today|my baby looked at him and said \u201Cuncle\u201D|tell him he\u2019s doing great|There were two of them at that corner last year. Good that this one is still there|he\u2019s not lost, he\u2019s on patrol|he looks retired. so lucky|printed it, it\u2019s on my fridge in Taiping now
cr=so much rain and his paws are dry|somebody please build him a small roof|he found shelter and we forgot our umbrellas
f=ordered delivery after this. it was not the same|how much? just asking|My wife came home and saw me eating plain rice while I looked at this|now I\u2019m hungry|no lime?? how can you have NO LIME?|I\u2019m in Auckland. here they put cream in it. help me|I\u2019m a vegetarian and even I\u2019m hungry now|It\u2019s two hours\u2019 drive. I\u2019m going now|My aunt had that plate with the blue edge. Everybody had that plate|what time do they sell out?|my dentist follows me, so: this is terrible, never eat it|we sat at this table on our first date. she ate two plates, so I married her
s=Is that the one next to the locksmith?|do they still give you a small bowl of soup?|My father bought from her too. She\u2019s still there!|is it cash only?|Where does the queue start?|please say it\u2019s open during the school holidays
r=I played this loud for my plants. I think they grew|Just drove home in this. I couldn\u2019t see the road. So scary|I love the smell after rain|in ten minutes the sun will be out. that\u2019s Ipoh|Slippers in the hand, trousers rolled up. That\u2019s how you know a local|rain, so no badminton. we all went to eat instead|who else stood under the wrong tree today and got wet?
l=We took our wedding photos there. We\u2019re divorced now, but the photos are still nice|that\u2019s where I learned to reverse the car|I showed my kids on the map. They said \u201Cit\u2019s so small\u201D. It\u2019s not small!|there was a man selling balloons on that corner, in a blue shirt. does anybody remember him?|I pass it every day at 8.10 and never have time to look. Thanks for showing me|Second visit, but the first time I looked up|My late dad painted those railings. They were green then|My grandparents had a biscuit tin with this picture on it|saw it from the plane once and told the man next to me. He\u2019s from Penang, he didn\u2019t care|I dropped my ice cream right there in 1987
p=what a cool walk. I want to walk like that|nice, but did you ask him?|he looks like the uncle who taught me to ride a bicycle. is it him?|This is why I like to sit outside. You can watch people|nice shirt!! where can I buy it?|she looks like she\u2019s in a hurry|his slippers don\u2019t match, haha. I did that once too|so many people in this picture and I only know the dog
w=is there something behind it?|I had a bad day. this wall made me feel better. thank you|zoomed in. it\u2019s really just a wall|brave, posting a wall|people pay a contractor a lot of money for this look|do you have it in blue? I want one|There\u2019s a face in the upper right corner! Do you all see it?|where is this wall? I collect wall pictures|this wall got more likes than my graduation photo
a=I was looking at this and burned my onions|I don\u2019t know you but good evening|sending this to somebody. he probably won\u2019t answer|I like how you write. don\u2019t stop|my bus was late. good thing I had this to read|I\u2019ve never been there, but now I feel like I have|saving this for Monday
d=you too? okay. me too|finally somebody who writes and doesn\u2019t post a photo|I read this in the lift and finished just at the fourth floor|no photo but I can imagine it|sit down, shoes off, rest|My mother writes like this too, on the calendar|okay but what did you EAT?|a normal day with no problems. congratulations|same here, and I also lost an umbrella|I read this and then I washed the dishes. thanks to you
back=who\u2019s this? oh! it\u2019s YOU!|you\u2019re back! we were waiting for you|I noticed on the fourth day that you were gone|you missed one quarrel and two storms. nothing big|good that you\u2019re back. without you there were only curtain ads
v=I\u2019m comment number eight hundred. I just want to say hi|my boss sent me this. MY BOSS!|three people on my bus were watching this. they didn\u2019t know each other|can somebody translate what the uncle says?|somebody posted this in my old classmates\u2019 group. for once nobody is fighting
bad=he cooks alone, you know that, right?|I went on another day and it was good|you could have told them. no need to put it on the internet|cold? maybe there was a power cut that day?|okay. I\u2019m still going
honest=then I\u2019ll go on a Wednesday. on foot|first time somebody tells me when NOT to go|I\u2019ll bring exact change|I trust people who talk like this
ad=\u201Crefreshing\u201D? did somebody force you to say that?|now my nephew wants one. thanks a lot|and the cat? did they pay the cat too?|I scrolled past this very fast
true=I nearly bought it. thank you|telling the truth is free. thank you for doing it|sending this to my sister. she always buys this kind of thing
cold=somebody said there\u2019s a longer video. is it true?|I\u2019m not angry. I\u2019m just going to look at cats for a while|he looks like my grandfather. it made me sad
sad=I just made two cups of tea by mistake. one is for you|it\u2019s grey here too. you\u2019re not alone|I have no advice, but I read what you wrote
sour=nobody asked you|this town was nicer before everybody had a phone|you people film everything but you never really look|so what?|I did this in 2016, and better|of course everything looks nice when you don\u2019t live there|that\u2019s a filter|get a hobby. oh wait, this is your hobby
photo=who took this one? very steady hands|I can see a thumb in the corner, lower left. haha, cute`),r=e(`c=he walked out. he\u2019s bored of us|what\u2019s his name?|slower, slower, don\u2019t scare him|GO CLOSER|my dog is barking at my phone now
f=I see steam! it\u2019s still hot!|ask what\u2019s in the pot|I just opened my fridge. nothing inside|ask the uncle for his secret|somebody buy me one, I\u2019ll pay you back on Friday
l=stop. right there. my school bus used to stop there|is that new paint?|a bit to the left, there was a barber there|I\u2019m watching with my mum. she says you\u2019re wrong|it\u2019s 4 pm here and grey. show us more please
p=that aunty has seen you|everybody walks so slowly. I forgot that about Ipoh|he\u2019s going to look at the camera in three, two, one|say hi to the man with the plastic bag
w=what are we looking at?|it\u2019s okay, it\u2019s very peaceful|is the video stuck, or is Ipoh just this slow?|I\u2019m cooking while I watch. carry on
first=picture okay, sound okay, hair not okay haha|am I the only one here? then I\u2019ll be quiet|put the light on. oh, that\u2019s the sun|good evening from a car park in Shah Alam
crew=so many people behind you. more than in my family|the small one is making a face behind you. don\u2019t turn round|do they know what they\u2019re waiting for?
fast=stop shaking, I\u2019m going to be sick|stand still and film slowly|did you just cross a ROAD? please look where you\u2019re going`),d=["hello","wah","where is this?","haha","hi from Klang","so nice","louder","again","yes yes"],l=[["a","yoon","I have seen this one before. Is my phone broken?"],["a","fen","{now} again? It looks the same. Never mind, my postcards are also all the same."],["a","mi","bro you were here already. do you work here?"],["a","mr_tambun","Same place again. At least you\u2019re loyal."],["a","liwen","part two!! the story: it\u2019s still there, haha"],["a","third_floor_no_lift","This place again. Good. Last time I didn\u2019t finish looking."],["a","kugan","this one is better than the first one"],["o","arif","Last time {old}, now {now}. You walk a lot."],["o","aunty_in_klang","Yesterday {old}, today {now}. When do you wash your clothes?"],["o","manjit","First {old}, then suddenly {now}. In an essay I would mark that."],["o","bean.sprout.88","I made a list. {old}, tick. {now}, tick. I want to go to all of them"],["o","hock","{old} to {now}: twelve ringgit. With stories, fifteen"],["o","sleepy_in_simee","last night I looked at {old} until I fell asleep. tonight {now}. thank you, better than counting sheep"],["o","jaya","I liked {old} more. Don\u2019t be angry, I just finished my night shift."],["g","latecomer_lee","You were quiet for some days. I only noticed today, sorry."],["g","ani","So long, no news! I even asked at the clinic about you."],["g","aunty_in_klang","You\u2019re okay! Good. No need to explain. Go and eat."],["g","bal","Long break! Now back to training!"],["g","two_lights_less","I kept checking for your new posts. then I stopped. then I checked again"],["m","fen","The third one today. My thumb is tired from pressing like."],["m","zai","So many today. Did somebody break up with you?"],["m","third_floor_no_lift","You post too fast for me today. I\u2019ll look at the rest tonight."],["m","mr_tambun","Put the phone down for a while. It must be very hot already."],["m","manjit","More posts doesn\u2019t mean better posts."],["h","sleepy_in_simee","you\u2019re awake too? feels like it\u2019s only the two of us in the whole of Ipoh"],["h","dil","I saw your light on, and then I saw this post. Sleep soon. Good night. Dil"],["h","jaya","Go to bed. I say this as a nurse."],["h","kader","Can\u2019t sleep? Come down, boss! My shop is open and the food is hot!"],["r","hock","{road} again. You should pay the road tax there"],["r","fizu","{road} is a good road. The water runs off well when it rains"],["r","left_in_1998","{road}. When I\u2019m tired, I still write that as my address."],["r","rashid","You were on {road} and you didn\u2019t wave at me"]],y={worked:[["plain","Worked today. My feet hurt."],["joke","Worked the whole day. Not much money, but very tired."],["warm","Finished work and it\u2019s still light outside. So nice."],["plain","Finished work. I forgot what I wanted to do tonight."],["sad","Long day at work. So tired. Nobody\u2019s fault."]],walked:[["plain","Walked everywhere today. No reason, I just wanted to."],["warm","You see more when you walk. I met four people I know."],["joke","Walked so much today that my shoes are falling apart."],["plain","Took the long way home. It was longer than I remembered."]],drove:[["plain","Drove around today with the window down."],["joke","I found a parking space today! That\u2019s the whole post."],["warm","Drove towards the hills and the radio played a song I like."]],wet:[["joke","Got caught in the rain today. Everything is wet, even my socks."],["plain","It rained and I had no umbrella. My own fault."],["warm","Stood in front of somebody\u2019s shop for half an hour because of the rain. Nobody minded."]],late:[["plain","Slept too late, woke up too early."],["joke","Didn\u2019t sleep until four. Don\u2019t ask me why."],["warm","At three in the morning Ipoh is so quiet, you can hear every small sound."]],home:[["warm","Ate at home today. I didn\u2019t ask for a second plate, but I got one."],["plain","I cooked today. It was okay to eat."]],kopi:[["plain","Had kopi and read a newspaper somebody left on the table."],["warm","The kopitiam was full. Somebody moved a bag so that I could sit. Good morning."]],mamak:[["plain","Supper. I only wanted one roti. I had more."],["joke","Two televisions with two matches at the mamak. I don\u2019t know who won."]],cafe:[["plain","Sat in a caf\xE9 and pretended to be busy."],["joke","My coffee had a drawing on it. So pretty. I drank it anyway."]],stall:[["plain","Ate at a stall today. Plastic stool, very good food."],["warm","The stall aunty remembered what I ordered last time. I didn\u2019t."]],rest:[["plain","Ate at a restaurant today. A real one, with a tablecloth."]],bought:[["joke","Bought something today. In the shop I was sure I needed it."],["plain","I didn\u2019t plan to buy anything. I bought something."]],with:[["warm","Somebody kept me company today. It was nice."],["plain","Sat and talked with a friend. We didn\u2019t solve anything, but it was good."],["joke","My friend and I agreed on everything today. Then we fought over who pays the bill."]],deed:[["plain","Helped somebody today. It only took four minutes."],["warm","Somebody thanked me so much today. It was only a small thing."],["joke","I did a good thing today and now I\u2019m telling everybody, haha."]],rain:[["warm","It\u2019s raining and I don\u2019t have to go anywhere. So nice."],["plain","Rain again. I\u2019m listening to the water in the gutter."]],day:[["plain","Nothing special happened today. It was nice."],["warm","A quiet day today. I like it."],["sad","Today was a bad day. At least it\u2019s almost over."],["joke","I had a plan for today. Never mind."],["plain","I heard three languages in one queue today. Everybody was complaining about the same thing."],["warm","The hills looked beautiful this morning."],["joke","I looked for my phone for ten minutes. I was using the light of my phone."],["sad","I called somebody today. They were busy. It\u2019s okay."]]},m=["\u201CThat\u2019s {k}.\u201D","\u201CIsn\u2019t that {k}?\u201D \u201CLooks taller on the phone.\u201D","\u201CAsk for a picture.\u201D \u201CYOU ask.\u201D","\u201CI know that face. From the bank?\u201D \u201CNo, from the phone.\u201D","\u201CAct normal. Just walk normally!\u201D","\u201CMy sister follows that person.\u201D \u201CFollows where?\u201D \u201COn the phone lah!\u201D","\u201CSo {k} also carries the shopping.\u201D \u201COf course. Same as us.\u201D","\u201CSay something!\u201D \u201CSay what?\u201D \u201CSay you like the hills too!\u201D","\u201CNot filming today.\u201D \u201CMaybe it\u2019s a day off.\u201D","\u201CIn real life there\u2019s no background music, haha.\u201D"],w=["That\u2019s the one who laughed at the old man.","\u201CIs that the one?\u201D \u201CYes. Same shoes.\u201D","Don\u2019t look. Okay, now look.","\u201CI watched that video eleven times.\u201D \u201CThe long one also?\u201D \u201CThere\u2019s a long one?\u201D","Somebody sees you and turns his chair the other way."],u={stall:[["praise","{N}. So good, I ordered a second plate."],["praise","I walked here just to eat this. I\u2019d do it again."],["praise","She asked if it was enough. It was, but she gave me more anyway."],["plain","{N}, {rd}. Just go and eat."],["plain","{N}, today."],["bad","I waited long, I paid, and the food was cold. Not coming back."],["bad","It wasn\u2019t good today. Maybe I came at a bad time."],["bad","Too salty, and not friendly."],["joke","I came to take a photo and got sauce on my shirt."],["joke","I asked for \u201Ca little chilli\u201D. It was not a little."],["joke","I ordered two. One for me, one for the picture. I ate both."],["honest","It\u2019s good, but slow, because one person does everything. Don\u2019t come in a hurry."],["honest","Nice place. Please bring your plate back to the counter. They are very busy."]],known:[["honest","It\u2019s good. But one person does everything there. Please come late or on a weekday, and bring your plate back."],["honest","Still good, and still only one person cooking. If the queue is long, go for a walk first."],["praise","Worth the long queue."],["plain","{N}, together with everybody."],["joke","Sorry about the long queue, everybody. It\u2019s because of my video."]],beast:[["warm","This street belongs to him, not to us."],["warm","We stared at each other. I lost."],["warm","I sat down too. We both had nothing to do."],["warm","Same place as yesterday. He is here every day."],["joke","This is my landlord. I pay the rent in fish."],["joke","I asked him for directions. He ignored me."],["joke","The head of security, on his break."],["joke","He looked at my phone and walked away."],["sad","Does anybody know where this one sleeps at night?"],["sad","No collar, but so well behaved. I think nobody owns him."],["plain","I met him on {rd}."]],wetbeast:[["warm","It\u2019s raining, so he sleeps on a warm car bonnet. Clever."],["warm","We waited together for the rain to stop."],["joke","He is wet. So that\u2019s how I know it\u2019s raining."]],food:[["praise","After this one, you won\u2019t want any other."],["praise","So good, I stopped talking."],["praise","Tastes like grandmother\u2019s cooking."],["plain","{N}, with a nice view."],["plain","Lunch: {n}."],["joke","Dinner. The phone eats first."],["joke","I took so long with this picture, the food got cold."],["joke","I ordered the small one. This is small?"],["bad","It looks better than it tastes."],["bad","I ate two bites and stopped."],["warm","A table, a fan and {n}. That\u2019s all I need."],["warm","Tastes like the school holidays when I was small."],["sad","Eating alone. My bag has the other chair."]],place:[["warm","I had to leave Ipoh to see how beautiful this is."],["warm","I\u2019ve passed this a thousand times. Today I stopped to look."],["warm","Nobody here is in a hurry. So I\u2019m not either."],["joke","They told me to go out and see the view. So here it is."],["joke","Older than the parking meter, and better looking."],["joke","I only held the phone. The place did the rest."],["sad","The people I want to show this to don\u2019t live here any more."],["sad","Somebody used to wait for me here."],["plain","{N}, {rd}."],["plain","{N}, from where I stood."]],people:[["warm","These people are Ipoh."],["warm","I like how people look when they don\u2019t see the camera."],["joke","Nobody here knows I\u2019m filming."],["joke","Four people, one umbrella, four different opinions."],["bad","This is why I walk on the other side."],["plain","{rd}, just now."],["plain","The people who were here today."],["sad","Everybody had somewhere to go. I didn\u2019t."]],other:[["warm","Nothing special happened here today. It was nice."],["warm","I liked the colour. That\u2019s all."],["joke","I looked at it so you don\u2019t have to. It\u2019s nothing."],["joke","I look better than this. Believe me."],["joke","I wanted to take a picture of something else."],["sad","Quiet here."],["sad","I walked until I stopped thinking about it."],["plain","Here."],["plain","{N}, {rd}."]]},c={take:["Thank you. That was fast.","It\u2019s gone. Thank you. Now I can relax.","I checked, it isn\u2019t there any more. That\u2019s kind of you.","Thank you. I thought I would have to fight with you about it."],blur:["Now my face is a cloud. Okay, a cloud is fine.","My mother still knows it\u2019s me because of the slippers. But okay.","That\u2019s better. I look mysterious."],pub:["The street is public. My face is not.","I see. Now I know what kind of person you are.","Yes, it\u2019s a public street. But I was only walking there. I didn\u2019t ask to be filmed."],adno:["Okay dear! Another creator already said yes!","No problem dear! We will ask you again under another name!","Dear, you are the first this week to say no. We are a bit impressed.","Okay. (They deleted the three hearts from their message.)"],pay:["Thank you for all the time you spent here.","It may be more than last week, or less. We don\u2019t tell you why.","Buy yourself something nice. Then film it for us.","That is about one coffee for each evening you worked.","Most people watched you while you were asleep.","We always round down.","A cat earned more than you.","Please don\u2019t compare with others. (The others got more.)","The next money comes on Monday."],down:["The person in your video is me. I was only buying vegetables. Can you take it out?","You put me on the internet and I didn\u2019t even comb my hair. Please take it down.","The man behind in the green shirt is me. I told my wife I was at work. Please help me.","My daughter saw me on your page. I don\u2019t like that. Can you take it down?","I\u2019m not angry. I just don\u2019t want to be on the internet. Please take me out.","It\u2019s a nice video, but I look bad in it. Can you take it down?"],again:["The video is still there. Even my sister in Penang has seen it. She asks why I\u2019m so thin.","It\u2019s still there. Today the boy at the petrol station called me by my name. I never told him my name.","I asked you once. This is the second time. I won\u2019t ask a third time."],wants:["Excuse me. I\u2019m in the video you put on Lorong. Behind, on the left. I was having a very bad day.","You\u2019re the one who makes videos, right? I\u2019m in one for two seconds. I don\u2019t want people to see me.","Sorry to disturb you. My boss follows you. On that day I told him I was sick. You understand."]};export{i as a,s as b,h as c,r as d,d as e,l as f,y as g,m as h,w as i,u as j,c as k};
