// What people write on Lorong. The thirty named people keep their own voice (js/more/persons.js); everybody else is a stranger with an invented name. Plain text only.
// keys: c animals · f food and stalls · r rain · l places, hills, sky · p people · w nothing much · a anything · m "that is me in your picture" · t their own posts
const P=t=>Object.fromEntries(t.trim().split('\n').map(l=>{const i=l.indexOf('=');return[l.slice(0,i).trim(),l.slice(i+1).split('|').map(s=>s.trim())]})),V={
yoon:P(`c=Good morning. Is this the cat from the radio shop? It has a different face today.|The animal is sitting on the engine side. It understands machines.
f=You boil the egg six minutes, then you wait. Loong.|In my time we ate it first. The photograph came later, when somebody died.
r=The rain is louder than the picture. How do I turn it up?|Good morning.
l=The clock in this picture is two minutes late. I know that clock.|I have mended something in that building. I will not say what.
p=Who is this? Tell him to stand straight.
w=This wall was painted in 1983. Badly. By my brother-in-law.
a=Good morning. How do I make this bigger?|I pressed the heart by accident. It can stay.
m=This is my back. I know the shirt. Why is everybody looking at my back?
t=Good morning.|Good morning. Rose is from the internet. The thorns were mine.|Test. Is this going to everybody or only to Latif?`),
latif:P(`c=The animal is well behaved. Latif.
f=It is a good dish when it comes on time. Latif.
r=Rain began at the state mosque six minutes earlier. Latif.
l=The 8.30 is not in this picture because it was already gone. Latif.|A fine building. Please hold the camera level. Latif.
p=He should have been told that he is in a photograph. Latif.
a=Received at 9.14. Thank you. Latif.
m=I am in this picture, on the left. I was on time. Latif.
t=The 8.30 was at 8.31. I have written it down. Latif.|One orchid has opened. I was there. Latif.`),
foong:P(`c=The black one is not mine. She only knows my timetable.|Don’t feed her noodles. She has told everybody she is starving. She is not starving.
f=The plate is dirty at the side. Wipe first, then photo.|That one is too much sauce. Whoever made it is hiding something.
r=When it rains nobody comes, and then everybody comes.
p=So thin. Who is feeding this one?
a=I am working. What is this.
m=Next time say first. I would have put on the other apron.
t=Sold out. Go home.|Gas man said ten minutes.`),
ani:P(`c=Aiyo, so wet. Bring him to the back, there is fish.|My stall also has one. He pays with his face.
f=Now I’m hungry and I am the one who is selling food.|Sambal must be dark, dik. This one is shy.
r=Watch the drain, not the sky. The drain tells you first.
l=I pass this every day and I never look up. Thank you, dik.
p=Kind face. Give the person a packet from me.
m=That is my hand! Everybody in my family knows that hand.
t=Today thirty packets. Tomorrow thirty also. Don’t ask for thirty-one.|Banana leaf went up again. The rice doesn’t know yet.`),
mi:P(`c=bro that cat has better parking than me|I know this cat. Back door of the clinic. Boss level
f=I delivered this today, four times, and ate none
r=I was IN this. No filter. Not even a raincoat
l=two lights less if you go behind it. just saying
p=he tips well. RESPECT
a=bro|bro, seen from a red light. good one
m=why is my bike more famous than me
t=If you order to the fourth floor, come down to the second. We meet like adults|One mirror. Still a mirror`),
vani:P(`c=Small one, big eyes. He wants jasmine water, not milk, kanna.
f=Eat it, kanna. Don’t photograph it till it is cold.
r=My flowers are dancing and I am running.
l=I tied the garland for that door. Look at the left side. Left is better.
p=She needs flowers. Tell her to pass by.
m=You could have told me, I had a pen in my hair.
t=The jasmine came at five. I came at four.|A groom forgot his own garland. I didn’t say anything. My face said it.`),
kugan:P(`c=works fine on my machine (the cat, not the machine)
f=I’m in KL eating a sandwich out of plastic. Why would you post this
r=It rains here too, but nobody I know stands in it
l=Coach 4, right side, that’s when I put the laptop away|this is my wallpaper now. work laptop. nobody asks
p=I went to school with that shirt
a=saw this in a meeting. laughed. was not muted
t=Friday train. Again. Seat by the hills.|“Hybrid” means homesick in two places`),
manjit:P(`c=“Its” raining, or “it’s” raining? The cat is perfect. The caption is not.
f=Delicious. One “c” in “delicious”, two in “success”.
r=A comma after “rain”, please. Otherwise very moving.
l=The signboard behind you says “Welcome’s”. I shall write to them.
p=I taught that boy. He still slouches.
a=Eight out of ten. See me about the full stop.
m=I appear to be eating in this picture. I was correcting a menu.
t=“Fresh’s Fish.” I sat down for a moment.|Onions: twenty kilograms. Volunteers: four. Verbs: plenty.`),
bal:P(`c=Quick feet. Reserve team!
f=Carbohydrates. Good. Now ten push-ups.
r=Indoor sport for a reason, my friends!
l=Two laps around it, then you may take the picture!
p=Bend the knees! Always bend the knees!
a=STRONG POST!|Good rally in the comments!
m=My good side! Both are!
t=Sunday 8 am. Bring knees.|Lost to a nine-year-old. She has a gift. I have a knee.`),
liwen:P(`c=drew him. he has five legs in mine. he deserves them
f=the noodles look like they know something
r=sad wet city, 10 out of 10
l=hills looking annoyed again. valid
p=can I use this person. just the outline. just the sadness
a=this is episode eleven
m=omg my back has a posture
t=somebody asked if the popcorn feels pain|hills today: disappointed in us but in a parent way`),
fen:P(`c=He is NOT mine. His birthday is on the 14th, that is all I know.
f=Everything in front of my shop is my business. This looks good. I hate it.
r=Rain in the lane, nobody there. Paradise. Please don’t tell people.
l=More people will come and lean on my shutter. Wonderful.
p=That one asked the price of nine things and bought a magnet.
a=Hashtag please buy something also.
m=You filmed me sweeping. I charge for sweeping.
t=To the couple with the drone: it is on my roof.|Tuesday. Rain. Heaven.`),
arif:P(`c=The step under that cat is original, 1911. The cat is later.
f=Look at the TILES under the plate though
r=This is how you find out about a roof.
l=Third window from the left was moved in the sixties. You can see it once you know. Sorry. Now you know.
p=He’s leaning on lime plaster. Please ask him to stop. Gently.
w=No, no, this is a GOOD wall. Look at the lower part. That’s shell lime.|Four people have liked this wall. I’m two of them.
m=I was listening to it. The wall. It’s a job.
t=Found a newspaper from 1957 under the stairs. The weather was hot.|Four millimetres. Still four.`),
zai:P(`c=That cat has seen things. Ask it who parks at number nine.
f=I know who cooked this and I know why she is sad. I say nothing.
r=Whose washing is that on the left? Tell her. Quick.
l=A person I know was behind that building on Thursday. That is all.
p=Look at the hem. Machine. Poor thing.
a=I have shown this to eleven people.
m=Is that me? I look like my sister. Take it down. No, leave it.
t=Somebody has a new curtain. Somebody else paid.|I heard it from the wall. The wall heard it from Latif.`),
jaya:P(`c=Showed this to a man who is waiting for a bone picture. He smiled. Thank you.
f=I had two biscuits today. This is cruel.
r=Everybody slow down please. I would like a quiet night. Oh no, I said it.
l=I see this from the ambulance ramp. It’s nicer when nobody’s shouting.
p=Drink water, all of you.
a=Seen at 4 am. Good company.
t=My son drew me with two heads. He says one is for work.`),
sarina:P(`c=He looks like he listens
f=my grandmother says not enough lime
r=I like it when you can hear it
l=I walked past here today. it was the best minute
p=nice
a=nice.|(I liked this three days ago, I was only shy)`),
gerry:P(`c=THAT CAT CAN KEEP TIME, MY DEAR
f=THE POT IN THE BACK IS AN E FLAT
r=LISTEN TO THE GUTTER. BRUSHES ON A SNARE
l=I PLAYED THERE IN 1979. THEY HAVE FORGOTTEN. I HAVE NOT
p=GOOD FACE. BAD COLLAR
a=HOW DO I TURN OFF THE CAPITALS. NEVER MIND|ENCORE
m=AT LAST SOMEBODY FILMED MY GOOD EAR
t=FRIDAY. THE CORNER. BRING ONE FRIEND WHO CAN’T CLAP`),
musa:P(`f=The dough needed ten minutes more.|Good hands.
a=Hm. Good.
r=The broth is patient. Come in.
t=The broth is good today.`),
kader:P(`c=Boss, this cat owes me three fish. It’s in the book.
f=Boss, come at 2 am, same plate, better conversation.
r=Full house! Rain is my business partner!
l=From table nine you can see it. Table nine is free, boss.
p=Regular. Two eggs. Doesn’t want his wife to know.
a=Boss!|Sharing this to both televisions.
m=Boss! You got my belly! Put me again tomorrow!
t=Found: one wedding ring, one tooth. Not the same owner.|Both televisions working. History.`),
dil:P(`c=She sits by my gate from two to four. Good evening. Dil
l=The moon will be on that hill at eleven. If you want it. Dil
r=The roof of block B is singing. Good evening. Dil
p=That man says my name correctly. Dil
a=Good evening. I look at this one every hour. Dil`),
rashid:P(`c=Boss, he had milk, no sugar, on my bill
f=Hm. Hm. HM!
r=Kopi weather. Kopi weather. Everybody come|I sang the whole order and nobody heard. Rain won
l=I see it from the counter. Between two orders. Every day
p=Teh halia, less sweet. I know him by the order
m=I look like my uncle. My uncle is very happy about this
t=Two minutes and nine. New record. Haji Latif has signed it.`),
yuni:P(`c=Popo says the cat should stand up straight
f=Popo wants to know who taught you to hold chopsticks
r=I did the thunder’s voice. Popo jumped. Worth it
l=Popo says a baby was born behind that window in 1962. A loud one
p=I can do his walk already
a=Popo pressed the heart. With her nose. Long story
t=Popo has a new helmet. For the wheelchair. She asked for flames`),
lan:P(`c=THAT CAT IS PREGNANT. I KNOW ABOUT THESE THINGS. (Yuni types)
p=I DELIVERED HIM. HE WAS UGLY THEN ALSO. (Yuni types)
a=WHO TOOK THIS. SIT UP STRAIGHT. (Yuni types)
m=I LOOK EXPENSIVE. SEND ME TEN. (Yuni types)
t=TWO PAPAYAS. I GAVE ONE TO THE GUARD. DON’T READ MEANING INTO IT. (Yuni types)`),
hock:P(`c=I drove one like this to the airport. Different story
f=I know a better one. I’m not saying where. Okay it’s behind the petrol station
r=Rain, double fare. Joke. For you triple. Joke
l=Everybody takes this side. The back side is better. Nobody asks a driver
p=Passenger. Front seat. Good man
a=Saw it at a red light. Then it was green. Sorry to the bus
m=I was not sleeping. I was resting the meter
t=Three passengers named Lim. No joke. That’s the joke`),
wani:P(`c=kinta, minta… cat is just “at” with a hat
f=now there’s a song called “extra chilli” and it’s your fault
r=recorded this off my phone. it’s the intro now
l=second verse, right there, bottom left
p=that’s what a chorus looks like
a=saw this between two flat whites. okay. okay!
m=did you get the high note. no? good
t=new one tonight. the corner. stand further back in case it’s bad`),
kelvin:P(`c=Limited edition cat. Only one was ever made. Think about it.
f=My lunch is a biscuit shaped like a dinosaur. I have regrets.
r=Nobody in the shop. Rain bonus. Come and lose to me
l=I have this in 1:150. The real one is less accurate
p=He still owes me a rematch
a=Pinned this next to the till.
t=Tiny umbrella finished. It opens. I’m fine. I’m FINE`),
muni:P(`c=He sits by my van and eats nothing. A critic.
f=Can you hear the crunch? No? Then film again, closer.
r=Rain and nuts. God has a system.
l=I stood on that corner when it was a cinema.
p=First handful free for this one.
m=My left hand is on the internet! The right one did the work!
t=New batch. Onion. I ate the evidence.`),
latha:P(`c=That’s a clipped ear. Somebody looked after this one. Tell them thank you.|Under-weight, over-confident. Will be fine. I’d look at the left eye.
f=No onions to the dog, please. I saw the dog.
r=If you know where that one sleeps, a box and a towel. That’s all it takes.
l=There’s a dog in the lower right corner. There’s always a dog.
a=I’m only here for the animals, but fine, it’s nice.
t=Box at the gate. Three this time. All ears.`),
fizu:P(`f=Where does he pour the oil. I ask as a friend
r=THAT DRAIN. Left side. One plastic bag. I’m coming|Not to worry you. To inform you.
l=Nice building. Terrible gutter
p=He’s standing on my favourite manhole
a=I looked at the drain. The drain is okay. Good post
t=We found a chair in the river. One chair. It looked peaceful.`),
anchali:P(`c=brave cat!! tell him prawns at the back door
f=IS IT SPICY. be honest. on your life
r=rain makes people hungry and honest. I love rain
p=this one cried at table four. good crying!!
a=I laughed so loud the wok looked at me
m=THAT’S ME!!! with the big spoon!!! I’m sending it to my mother
t=three people cried tonight. tuesday I’m off, cry at home`)};
V.kiew=P(`c=I KNOW HIM. HE SLEEPS ON MY GOOD BOXES
f=DON’T THROW THE BOX AWAY
r=WET CARDBOARD IS WORTH NOTHING. NOTHING
w=BEHIND THIS WALL THERE IS A VERY GOOD CHAIR
a=WHO THREW THAT BOTTLE. FIVE SEN
m=THAT IS MY TROLLEY. FULL. WRITE THAT IT WAS FULL
t=19 SEN TODAY. PRICE OF CARDBOARD IS A CRIME`);
export const VOICE=V;
export const HANDLES=['bean.sprout.88','kinta_kid','nasi.first','mr_tambun','not_your_uncle','latecomer_lee','ex_ipoh_in_perth','aunty_in_klang','two_lights_less','mango_tree_mdm','hor.funny','sleepy_in_simee','left_in_1998','third_floor_no_lift'];
const O=P(`c=I have watched this nine times and I have a report to write|sound on. SOUND ON|whose is he and can he be mine
cr=He chose the WARM one. Genius|the way he looks at the rain like it owes him money|sent this to my ex. We are talking again. About the cat
f=where is this. WHERE IS THIS|I live far away and this is an attack|my mother says hers is better. my mother can’t cook
s=Is it open on Monday? Is there parking? Is it spicy? Hello?|going tomorrow with six friends|people will ruin this place now. I’ll be there at nine
r=you can smell this video|that’s our rain. nobody else’s rain sounds like that
l=I left in 1998 and my knees know this street|Zoom in, my grandfather had a shop there
p=that uncle has more style than my whole office|did they say yes to being filmed?
w=…it’s a wall|okay|I like it. I don’t know why. It’s a wall.
v=why is everybody in the office quiet. oh. this|came from the family group. all of it came from the family group
bad=I went there last week, it was fine??|finally somebody says it|one bad day and you put it on the internet. shame
honest=THIS is how you post about a small stall|okay I’ll bring my own plate back
ad=how much did they pay you|I bought two. It tastes like a bathroom|unfollowed. no, wait, the cat. followed again
true=you turned down money to say that? okay. okay.|the only honest thing on this app today
cold=I saw the other clip. Explain|and you laughed at an old man?
sad=take a day off. the hills will wait`);
export const OTHERS=O;
// which drawer a picture belongs to
export const drawer=o=>{const k=o.sub.k;return/cat|dog|bird/.test(k)?'c':/food|stall/.test(k)?'f':o.sky.includes('rain')?'r':/landmark|hill/.test(k)||/sun/.test(o.sky.join())?'l':/person|crowd|show|me/.test(k)?'p':/wall|car|shop/.test(k)?'w':'a'};
// ---------- comments under a post: who, when, what. dice(k) 0..1 is fixed for the post. people = [{id,n,tr,likes}], before = the post before this one ----------
export function comments(o,{dice,people,before,cold}){const n=o.V<8?Math.min(1,o.V):Math.min(8,1+Math.floor(Math.log2(1+o.V/22))),dr=drawer(o),L=[],inside=o.tags.filter(t=>t.rec),used=new Set(),when=(k,a,b)=>{let t=o.at+a+dice('w'+k)*(b-a);const h=t/60%24;if(h>0.5&&h<6.3)t+=(6.4-h)*60+dice('z'+k)*50;return Math.round(t)},one=(v,k)=>v[Math.floor(dice('l'+k)*v.length)%v.length];
  // somebody finds himself in the picture, and says so in his own way
  for(const t of inside){const r=people.find(p=>p.id==t.rec),v=V[t.rec];if(!r||used.has(r.id)||t.s<.12)continue;used.add(r.id);const shy=(r.tr?.shy??30)>=55,cross=!t.back&&shy||(r.tr?.temper??30)>55&&dice('x'+r.id)<.6,me=v?.m?one(v.m,'m'+r.id):t.back?'This is my back.':'That is me.';L.push({at:when('m'+r.id,50,420),id:r.id,n:r.n,x:cross&&!/down/.test(me)?me+' Next time ask.':me,me:1,ok:cross?-1:1})}
  const pool=people.map(p=>[(p.tr?.talk??50)/100*(.4+dice('p'+p.id))*(V[p.id]?.[dr]?1.5:.8)*(/cat|animal|stray/.test((p.likes||[]).join())&&dr=='c'?1.4:1),p]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]);
  for(let i=0;L.length<n&&i<n+3;i++){const k='c'+i;if(dice('s'+k)<(o.V>900?.5:.28)){const q=cold?'cold':o.ad=='praise'?'ad':o.ad?'true':o.tone=='bad'?'bad':o.tone=='honest'?'honest':o.tone=='sad'?'sad':o.V>2500&&dice('v'+k)<.4?'v':dr=='c'&&o.sky.includes('rain')?'cr':o.sub.k=='stall'?'s':dr;const x=one(O[q]||O.l,k);if(!L.some(c=>c.x==x))L.push({at:when(k,12,840),n:HANDLES[Math.floor(dice('h'+k)*HANDLES.length)],x});continue}
    const p=pool.find(p=>!used.has(p.id)&&V[p.id]&&(V[p.id][dr]||V[p.id].a));if(!p)break;used.add(p.id);let d=dr,wrong=0;
    // Uncle Loong answers under the wrong post: his words belong to the one before
    if(p.id=='yoon'&&before&&dice('yo')<.7&&drawer(before)!=dr&&V.yoon[drawer(before)]){d=drawer(before);wrong=1}const v=V[p.id][d]||V[p.id].a;L.push({at:when(k,25,900),id:p.id,n:p.n,x:one(v,k),...(wrong&&{wrong:1})})}
  // two people have no account of their own but never miss a post
  if(dice('gran')<.3)L.push({at:when('g',90,800),id:'gran',n:'Gran',x:one(['Very nice. Who is holding the umbrella for you?','I showed the fish man. He asked if you have eaten.','Is this the moving kind? I pressed and it moved.','You were there and you didn’t come in?'],'g')});
  return L.sort((a,b)=>a.at-b.at)}
// ---------- the feed of the others: true to the hour and to where they are. now(p) gives {n,do,busy} ----------
export function town(day,h,{dice,people,now,env,stalls=[]}){const L=[];for(let d=day;d>day-2&&d>0;d--)for(const p of people){const v=V[p.id]?.t;if(!v||dice('tp'+p.id+d)>.24)continue;const at=d*1440+(6.6+dice('th'+p.id+d)*15)*60;if(at>day*1440+h*60)continue;L.push({at,id:p.id,n:p.n,x:v[Math.floor(dice('tl'+p.id+(d>>1))*v.length)],rose:p.id=='yoon'})}
  for(const s of stalls)L.push(s);const had=new Set();return L.sort((a,b)=>b.at-a.at).filter(o=>!had.has(o.n+o.x)&&had.add(o.n+o.x)).slice(0,14)}
// ---------- captions the player can choose: [tone,text] ----------
export function captions(o,st){const s=o.sub,k=s.k,rain=o.sky.includes('rain'),name=s.n,rd=o.road||'Ipoh',L=[];const add=(t,x)=>L.push([t,x[0].toUpperCase()+x.slice(1)]);
  if(k=='stall'){if(o.known){add('honest','It is good. It is also one person and two hands. Come late, or on a weekday, and bring the plate back.');add('praise','Worth every minute of the queue.')}else{add('praise',`${name}. I have no words, only a second plate.`);add('plain',`${name}, ${rd}. That is all you need to know.`)}add('bad','Waited, paid, and it was cold. Not again.');add('joke','I came for a photo and I left with sauce on my shirt.')}
  else if(/cat|dog/.test(k)){add('warm',rain?`${/car/.test(o.on||'')?'Warm bonnet, cold rain':'Raining'}. ${name[0].toUpperCase()+name.slice(1)} has made a decision.`:'Somebody owns this street, and it is not us.');add('joke','Landlord. Rent is due in fish.');add('plain',rd+', today.');add('sad','Does anybody know where this one sleeps?')}
  else if(k=='food'){add('praise','Eat this once and you will be rude about all the others.');add('plain',`${name}, with a view.`);add('joke','Dinner. My phone ate first.');add('bad','It looks better than it tastes.')}
  else if(/landmark|hill/.test(k)||/sun/.test(o.sky.join())){add('warm',rain?'It looks better wet.':'I had to go away to see this.');add('plain',`${name}, ${rd}.`);add('joke','They said get a view. I got a view.');add('sad','Everybody I want to show this to lives somewhere else.')}
  else if(/person|crowd|show/.test(k)){add('warm','The town is mostly this.');add('plain',rd+', just now.');add('joke','Nobody here knows they are in a film.');add('bad','And then people ask why I walk on the other side.')}
  else{add('plain',k=='wall'?'A wall.':name+'.');add('warm','Nothing happened here today. It was nice.');add('joke','Day 9 of looking at this so that you don’t have to.');add('sad',rain?'Rain.':'Quiet.')}return L}
// how a typed caption sounds
export const toneOf=t=>{t=' '+t.toLowerCase()+' ';return/\b(but|please|come (late|early)|not on|weekday|give (her|him|them)|one person|bring|patient|queue is long|sold out)\b/.test(t)&&/\b(good|nice|best|love|worth|kind)\b/.test(t)?'honest':/\b(bad|worst|cold|dirty|rude|terrible|never again|not again|awful|disgusting|overpriced|expensive|slow|boring|hate|ugly)\b/.test(t)?'bad':/\b(best|delicious|sedap|amazing|must try|must eat|so good|love|worth|perfect)\b/.test(t)?'praise':/\b(haha+|lol|joke|funny)\b/.test(t)?'joke':/\b(sad|miss|lonely|tired|alone)\b/.test(t)?'sad':'plain'};
// ---------- the street ----------
export const KNOWN=o=>{const s=o?.sub;if(!s)return'the one with the phone';const r=o.sky.includes('rain');return s.k=='cat'?r?'the one with the cat in the rain':'the one with the cat':s.k=='dog'?'the one with the dog':s.k=='stall'?'the one who told everybody about '+s.n:s.k=='food'?'the one with the '+s.n:/landmark|hill/.test(s.k)?'the one who films '+s.n:s.k=='show'?'the one from '+s.n:s.k=='wall'?'the one with the wall. The WALL':'the one who films people'};
export const OFFERS=[
 {who:'Soda Kinta Biru',n:'Kinta Biru, a blue drink',t:'Hello dear creator! We send you 1 can of KINTA BIRU, a refreshing blue drink. You say it is refreshing. We say RM 180. Easy!',rm:180,taste:'It is blue. It is cold. It tastes exactly like the soap in a petrol station.',said:'It tastes like the soap in a petrol station. The can is a nice blue.',praise:'KINTA BIRU! So refreshing! My new favourite!',after:['Mak Cik Zai','I bought two cartons because you said. My sister washed the floor with it. The floor is very clean.'],back:'The company has seen your video. The company is sad. Ten thousand people have seen it too, and somebody at the company has asked what “soap” means exactly.'},
 {who:'Langsir Lipat Lapan',n:'a curtain shop',t:'We are Langsir Lipat Lapan, curtains, 31 years. The boss’s daughter likes your page. RM 120 if you say our curtains keep out the sun.',rm:120,taste:'You hold the sample against the window. You can read a newspaper through it.',said:'Nice people, thin curtains. For a kitchen, okay. For a night nurse, no.',praise:'The darkest curtains in Ipoh!',after:['Staff Jaya','Bought the curtains you showed. I sleep days, you know. It’s like sleeping in a lantern.'],back:'The daughter wrote: “My father laughed for five minutes. He has ordered thicker cloth.”'},
 {who:'Untung Pantas',n:'a game that is not a game',t:'Fast profit app. RM 500 today, only say “I won”. Small letters we do for you.',rm:500,taste:'You try it with one ringgit. It gives you two. Then it asks for fifty. You know this uncle.',said:'It lets you win once. That is how it eats. Don’t.',praise:'I won! You can too!',after:['Mi','bro. I put in RM 300 because you said. it’s okay. it’s not okay. don’t tell my mum'],back:'The number doesn’t answer any more. Three people wrote that they closed the app in time.'},
 {who:'Rumah Tepi Awan',n:'a house seller',t:'We love your quiet lane! One video: “the last quiet lane in Old Town”, and the address. RM 350.',rm:350,taste:'You stand in the lane. Somebody has hung up shirts. Somebody else is asleep in a chair with the radio on.',said:'It’s a quiet lane. People live in it. That’s why it is quiet. No address.',praise:'The LAST quiet lane in Old Town! Address in the comments!',after:['Fen','Three buses today in the quiet lane. One man wanted to buy my chair. I was on it.'],back:'The seller writes: “We will look for another lane.” You hope he won’t find one.'}];
