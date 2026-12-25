var a=e=>Object.fromEntries(e.trim().split(`
`).map(t=>{let l=t.indexOf("=");return[t.slice(0,l).trim(),t.slice(l+1).split("|").map(r=>r.trim())]})),c={yoon:a(`c=Good morning. Is this the cat from the radio shop? It has a different face today.|The animal is sitting on the engine side. It understands machines.
f=You boil the egg six minutes, then you wait. Loong.|In my time we ate it first. The photograph came later, when somebody died.
r=The rain is louder than the picture. How do I turn it up?|Good morning.
l=The clock in this picture is two minutes late. I know that clock.|I have mended something in that building. I will not say what.
p=Who is this? Tell him to stand straight.
w=This wall was painted in 1983. Badly. By my brother-in-law.
a=Good morning. How do I make this bigger?|I pressed the heart by accident. It can stay.
m=This is my back. I know the shirt. Why is everybody looking at my back?
t=Good morning.|Good morning. Rose is from the internet. The thorns were mine.|Test. Is this going to everybody or only to Latif?`),latif:a(`c=The animal is well behaved. Latif.
f=It is a good dish when it comes on time. Latif.
r=Rain began at the state mosque six minutes earlier. Latif.
l=The 8.30 is not in this picture because it was already gone. Latif.|A fine building. Please hold the camera level. Latif.
p=He should have been told that he is in a photograph. Latif.
a=Received at 9.14. Thank you. Latif.
m=I am in this picture, on the left. I was on time. Latif.
t=The 8.30 was at 8.31. I have written it down. Latif.|One orchid has opened. I was there. Latif.`),foong:a(`c=The black one is not mine. She only knows my timetable.|Don\u2019t feed her noodles. She has told everybody she is starving. She is not starving.
f=The plate is dirty at the side. Wipe first, then photo.|That one is too much sauce. Whoever made it is hiding something.
r=When it rains nobody comes, and then everybody comes.
p=So thin. Who is feeding this one?
a=I am working. What is this.
m=Next time say first. I would have put on the other apron.
t=Sold out. Go home.|Gas man said ten minutes.`),ani:a(`c=Aiyo, so wet. Bring him to the back, there is fish.|My stall also has one. He pays with his face.
f=Now I\u2019m hungry and I am the one who is selling food.|Sambal must be dark, dik. This one is shy.
r=Watch the drain, not the sky. The drain tells you first.
l=I pass this every day and I never look up. Thank you, dik.
p=Kind face. Give the person a packet from me.
m=That is my hand! Everybody in my family knows that hand.
t=Today thirty packets. Tomorrow thirty also. Don\u2019t ask for thirty-one.|Banana leaf went up again. The rice doesn\u2019t know yet.`),mi:a(`c=bro that cat has better parking than me|I know this cat. Back door of the clinic. Boss level
f=I delivered this today, four times, and ate none
r=I was IN this. No filter. Not even a raincoat
l=two lights less if you go behind it. just saying
p=he tips well. RESPECT
a=bro|bro, seen from a red light. good one
m=why is my bike more famous than me
t=If you order to the fourth floor, come down to the second. We meet like adults|One mirror. Still a mirror`),vani:a(`c=Small one, big eyes. He wants jasmine water, not milk, kanna.
f=Eat it, kanna. Don\u2019t photograph it till it is cold.
r=My flowers are dancing and I am running.
l=I tied the garland for that door. Look at the left side. Left is better.
p=She needs flowers. Tell her to pass by.
m=You could have told me, I had a pen in my hair.
t=The jasmine came at five. I came at four.|A groom forgot his own garland. I didn\u2019t say anything. My face said it.`),kugan:a(`c=works fine on my machine (the cat, not the machine)
f=I\u2019m in KL eating a sandwich out of plastic. Why would you post this
r=It rains here too, but nobody I know stands in it
l=Coach 4, right side, that\u2019s when I put the laptop away|this is my wallpaper now. work laptop. nobody asks
p=I went to school with that shirt
a=saw this in a meeting. laughed. was not muted
t=Friday train. Again. Seat by the hills.|\u201CHybrid\u201D means homesick in two places`),manjit:a(`c=\u201CIts\u201D raining, or \u201Cit\u2019s\u201D raining? The cat is perfect. The caption is not.
f=Delicious. One \u201Cc\u201D in \u201Cdelicious\u201D, two in \u201Csuccess\u201D.
r=A comma after \u201Crain\u201D, please. Otherwise very moving.
l=The signboard behind you says \u201CWelcome\u2019s\u201D. I shall write to them.
p=I taught that boy. He still slouches.
a=Eight out of ten. See me about the full stop.
m=I appear to be eating in this picture. I was correcting a menu.
t=\u201CFresh\u2019s Fish.\u201D I sat down for a moment.|Onions: twenty kilograms. Volunteers: four. Verbs: plenty.`),bal:a(`c=Quick feet. Reserve team!
f=Carbohydrates. Good. Now ten push-ups.
r=Indoor sport for a reason, my friends!
l=Two laps around it, then you may take the picture!
p=Bend the knees! Always bend the knees!
a=STRONG POST!|Good rally in the comments!
m=My good side! Both are!
t=Sunday 8 am. Bring knees.|Lost to a nine-year-old. She has a gift. I have a knee.`),liwen:a(`c=drew him. he has five legs in mine. he deserves them
f=the noodles look like they know something
r=sad wet city, 10 out of 10
l=hills looking annoyed again. valid
p=can I use this person. just the outline. just the sadness
a=this is episode eleven
m=omg my back has a posture
t=somebody asked if the popcorn feels pain|hills today: disappointed in us but in a parent way`),fen:a(`c=He is NOT mine. His birthday is on the 14th, that is all I know.
f=Everything in front of my shop is my business. This looks good. I hate it.
r=Rain in the lane, nobody there. Paradise. Please don\u2019t tell people.
l=More people will come and lean on my shutter. Wonderful.
p=That one asked the price of nine things and bought a magnet.
a=Hashtag please buy something also.
m=You filmed me sweeping. I charge for sweeping.
t=To the couple with the drone: it is on my roof.|Tuesday. Rain. Heaven.`),arif:a(`c=The step under that cat is original, 1911. The cat is later.
f=Look at the TILES under the plate though
r=This is how you find out about a roof.
l=Third window from the left was moved in the sixties. You can see it once you know. Sorry. Now you know.
p=He\u2019s leaning on lime plaster. Please ask him to stop. Gently.
w=No, no, this is a GOOD wall. Look at the lower part. That\u2019s shell lime.|Four people have liked this wall. I\u2019m two of them.
m=I was listening to it. The wall. It\u2019s a job.
t=Found a newspaper from 1957 under the stairs. The weather was hot.|Four millimetres. Still four.`),zai:a(`c=That cat has seen things. Ask it who parks at number nine.
f=I know who cooked this and I know why she is sad. I say nothing.
r=Whose washing is that on the left? Tell her. Quick.
l=A person I know was behind that building on Thursday. That is all.
p=Look at the hem. Machine. Poor thing.
a=I have shown this to eleven people.
m=Is that me? I look like my sister. Take it down. No, leave it.
t=Somebody has a new curtain. Somebody else paid.|I heard it from the wall. The wall heard it from Latif.`),jaya:a(`c=Showed this to a man who is waiting for a bone picture. He smiled. Thank you.
f=I had two biscuits today. This is cruel.
r=Everybody slow down please. I would like a quiet night. Oh no, I said it.
l=I see this from the ambulance ramp. It\u2019s nicer when nobody\u2019s shouting.
p=Drink water, all of you.
a=Seen at 4 am. Good company.
t=My son drew me with two heads. He says one is for work.`),sarina:a(`c=He looks like he listens
f=my grandmother says not enough lime
r=I like it when you can hear it
l=I walked past here today. it was the best minute
p=nice
a=nice.|(I liked this three days ago, I was only shy)`),gerry:a(`c=THAT CAT CAN KEEP TIME, MY DEAR
f=THE POT IN THE BACK IS AN E FLAT
r=LISTEN TO THE GUTTER. BRUSHES ON A SNARE
l=I PLAYED THERE IN 1979. THEY HAVE FORGOTTEN. I HAVE NOT
p=GOOD FACE. BAD COLLAR
a=HOW DO I TURN OFF THE CAPITALS. NEVER MIND|ENCORE
m=AT LAST SOMEBODY FILMED MY GOOD EAR
t=FRIDAY. THE CORNER. BRING ONE FRIEND WHO CAN\u2019T CLAP`),musa:a(`f=The dough needed ten minutes more.|Good hands.
a=Hm. Good.
r=The broth is patient. Come in.
t=The broth is good today.`),kader:a(`c=Boss, this cat owes me three fish. It\u2019s in the book.
f=Boss, come at 2 am, same plate, better conversation.
r=Full house! Rain is my business partner!
l=From table nine you can see it. Table nine is free, boss.
p=Regular. Two eggs. Doesn\u2019t want his wife to know.
a=Boss!|Sharing this to both televisions.
m=Boss! You got my belly! Put me again tomorrow!
t=Found: one wedding ring, one tooth. Not the same owner.|Both televisions working. History.`),dil:a(`c=She sits by my gate from two to four. Good evening. Dil
l=The moon will be on that hill at eleven. If you want it. Dil
r=The roof of block B is singing. Good evening. Dil
p=That man says my name correctly. Dil
a=Good evening. I look at this one every hour. Dil`),rashid:a(`c=Boss, he had milk, no sugar, on my bill
f=Hm. Hm. HM!
r=Kopi weather. Kopi weather. Everybody come|I sang the whole order and nobody heard. Rain won
l=I see it from the counter. Between two orders. Every day
p=Teh halia, less sweet. I know him by the order
m=I look like my uncle. My uncle is very happy about this
t=Two minutes and nine. New record. Haji Latif has signed it.`),yuni:a(`c=Popo says the cat should stand up straight
f=Popo wants to know who taught you to hold chopsticks
r=I did the thunder\u2019s voice. Popo jumped. Worth it
l=Popo says a baby was born behind that window in 1962. A loud one
p=I can do his walk already
a=Popo pressed the heart. With her nose. Long story
t=Popo has a new helmet. For the wheelchair. She asked for flames`),lan:a(`c=THAT CAT IS PREGNANT. I KNOW ABOUT THESE THINGS. (Yuni types)
p=I DELIVERED HIM. HE WAS UGLY THEN ALSO. (Yuni types)
a=WHO TOOK THIS. SIT UP STRAIGHT. (Yuni types)
m=I LOOK EXPENSIVE. SEND ME TEN. (Yuni types)
t=TWO PAPAYAS. I GAVE ONE TO THE GUARD. DON\u2019T READ MEANING INTO IT. (Yuni types)`),hock:a(`c=I drove one like this to the airport. Different story
f=I know a better one. I\u2019m not saying where. Okay it\u2019s behind the petrol station
r=Rain, double fare. Joke. For you triple. Joke
l=Everybody takes this side. The back side is better. Nobody asks a driver
p=Passenger. Front seat. Good man
a=Saw it at a red light. Then it was green. Sorry to the bus
m=I was not sleeping. I was resting the meter
t=Three passengers named Lim. No joke. That\u2019s the joke`),wani:a(`c=kinta, minta\u2026 cat is just \u201Cat\u201D with a hat
f=now there\u2019s a song called \u201Cextra chilli\u201D and it\u2019s your fault
r=recorded this off my phone. it\u2019s the intro now
l=second verse, right there, bottom left
p=that\u2019s what a chorus looks like
a=saw this between two flat whites. okay. okay!
m=did you get the high note. no? good
t=new one tonight. the corner. stand further back in case it\u2019s bad`),kelvin:a(`c=Limited edition cat. Only one was ever made. Think about it.
f=My lunch is a biscuit shaped like a dinosaur. I have regrets.
r=Nobody in the shop. Rain bonus. Come and lose to me
l=I have this in 1:150. The real one is less accurate
p=He still owes me a rematch
a=Pinned this next to the till.
t=Tiny umbrella finished. It opens. I\u2019m fine. I\u2019m FINE`),muni:a(`c=He sits by my van and eats nothing. A critic.
f=Can you hear the crunch? No? Then film again, closer.
r=Rain and nuts. God has a system.
l=I stood on that corner when it was a cinema.
p=First handful free for this one.
m=My left hand is on the internet! The right one did the work!
t=New batch. Onion. I ate the evidence.`),latha:a(`c=That\u2019s a clipped ear. Somebody looked after this one. Tell them thank you.|Under-weight, over-confident. Will be fine. I\u2019d look at the left eye.
f=No onions to the dog, please. I saw the dog.
r=If you know where that one sleeps, a box and a towel. That\u2019s all it takes.
l=There\u2019s a dog in the lower right corner. There\u2019s always a dog.
a=I\u2019m only here for the animals, but fine, it\u2019s nice.
t=Box at the gate. Three this time. All ears.`),fizu:a(`f=Where does he pour the oil. I ask as a friend
r=THAT DRAIN. Left side. One plastic bag. I\u2019m coming|Not to worry you. To inform you.
l=Nice building. Terrible gutter
p=He\u2019s standing on my favourite manhole
a=I looked at the drain. The drain is okay. Good post
t=We found a chair in the river. One chair. It looked peaceful.`),anchali:a(`c=brave cat!! tell him prawns at the back door
f=IS IT SPICY. be honest. on your life
r=rain makes people hungry and honest. I love rain
p=this one cried at table four. good crying!!
a=I laughed so loud the wok looked at me
m=THAT\u2019S ME!!! with the big spoon!!! I\u2019m sending it to my mother
t=three people cried tonight. tuesday I\u2019m off, cry at home`)};c.kiew=a(`c=I KNOW HIM. HE SLEEPS ON MY GOOD BOXES
f=DON\u2019T THROW THE BOX AWAY
r=WET CARDBOARD IS WORTH NOTHING. NOTHING
w=BEHIND THIS WALL THERE IS A VERY GOOD CHAIR
a=WHO THREW THAT BOTTLE. FIVE SEN
m=THAT IS MY TROLLEY. FULL. WRITE THAT IT WAS FULL
t=19 SEN TODAY. PRICE OF CARDBOARD IS A CRIME`);var A=c,O=["bean.sprout.88","kinta_kid","nasi.first","mr_tambun","not_your_uncle","latecomer_lee","ex_ipoh_in_perth","aunty_in_klang","two_lights_less","mango_tree_mdm","hor.funny","sleepy_in_simee","left_in_1998","third_floor_no_lift"],v=a(`c=I have watched this nine times and I have a report to write|sound on. SOUND ON|whose is he and can he be mine
cr=He chose the WARM one. Genius|the way he looks at the rain like it owes him money|sent this to my ex. We are talking again. About the cat
f=where is this. WHERE IS THIS|I live far away and this is an attack|my mother says hers is better. my mother can\u2019t cook
s=Is it open on Monday? Is there parking? Is it spicy? Hello?|going tomorrow with six friends|people will ruin this place now. I\u2019ll be there at nine
r=you can smell this video|that\u2019s our rain. nobody else\u2019s rain sounds like that
l=I left in 1998 and my knees know this street|Zoom in, my grandfather had a shop there
p=that uncle has more style than my whole office|did they say yes to being filmed?
w=\u2026it\u2019s a wall|okay|I like it. I don\u2019t know why. It\u2019s a wall.
v=why is everybody in the office quiet. oh. this|came from the family group. all of it came from the family group
bad=I went there last week, it was fine??|finally somebody says it|one bad day and you put it on the internet. shame
honest=THIS is how you post about a small stall|okay I\u2019ll bring my own plate back
ad=how much did they pay you|I bought two. It tastes like a bathroom|unfollowed. no, wait, the cat. followed again
true=you turned down money to say that? okay. okay.|the only honest thing on this app today
cold=I saw the other clip. Explain|and you laughed at an old man?
sad=take a day off. the hills will wait`),N=v,T=e=>{let t=e.sub.k;return/cat|dog|bird/.test(t)?"c":/food|stall/.test(t)?"f":e.sky.includes("rain")?"r":/landmark|hill/.test(t)||/sun/.test(e.sky.join())?"l":/person|crowd|show|me/.test(t)?"p":/wall|car|shop/.test(t)?"w":"a"};function H(e,{dice:t,people:l,before:r,cold:k}){let y=e.V<8?Math.min(1,e.V):Math.min(8,1+Math.floor(Math.log2(1+e.V/22))),d=T(e),m=[],o=e.tags.filter(i=>i.rec),s=new Set,h=(i,n,u)=>{let f=e.at+n+t("w"+i)*(u-n),w=f/60%24;return w>.5&&w<6.3&&(f+=(6.4-w)*60+t("z"+i)*50),Math.round(f)},p=(i,n)=>i[Math.floor(t("l"+n)*i.length)%i.length];for(let i of o){let n=l.find(g=>g.id==i.rec),u=c[i.rec];if(!n||s.has(n.id)||i.s<.12)continue;s.add(n.id);let f=(n.tr?.shy??30)>=55,w=!i.back&&f||(n.tr?.temper??30)>55&&t("x"+n.id)<.6,I=u?.m?p(u.m,"m"+n.id):i.back?"This is my back.":"That is me.";m.push({at:h("m"+n.id,50,420),id:n.id,n:n.n,x:w&&!/down/.test(I)?I+" Next time ask.":I,me:1,ok:w?-1:1})}let b=l.map(i=>[(i.tr?.talk??50)/100*(.4+t("p"+i.id))*(c[i.id]?.[d]?1.5:.8)*(/cat|animal|stray/.test((i.likes||[]).join())&&d=="c"?1.4:1),i]).sort((i,n)=>n[0]-i[0]).map(i=>i[1]);for(let i=0;m.length<y&&i<y+3;i++){let n="c"+i;if(t("s"+n)<(e.V>900?.5:.28)){let g=k?"cold":e.ad=="praise"?"ad":e.ad?"true":e.tone=="bad"?"bad":e.tone=="honest"?"honest":e.tone=="sad"?"sad":e.V>2500&&t("v"+n)<.4?"v":d=="c"&&e.sky.includes("rain")?"cr":e.sub.k=="stall"?"s":d,E=p(v[g]||v.l,n);m.some(S=>S.x==E)||m.push({at:h(n,12,840),n:O[Math.floor(t("h"+n)*O.length)],x:E});continue}let u=b.find(g=>!s.has(g.id)&&c[g.id]&&(c[g.id][d]||c[g.id].a));if(!u)break;s.add(u.id);let f=d,w=0;u.id=="yoon"&&r&&t("yo")<.7&&T(r)!=d&&c.yoon[T(r)]&&(f=T(r),w=1);let I=c[u.id][f]||c[u.id].a;m.push({at:h(n,25,900),id:u.id,n:u.n,x:p(I,n),...w&&{wrong:1}})}return t("gran")<.3&&m.push({at:h("g",90,800),id:"gran",n:"Gran",x:p(["Very nice. Who is holding the umbrella for you?","I showed the fish man. He asked if you have eaten.","Is this the moving kind? I pressed and it moved.","You were there and you didn\u2019t come in?"],"g")}),m.sort((i,n)=>i.at-n.at)}function R(e,t,{dice:l,people:r,now:k,env:y,stalls:d=[]}){let m=[];for(let s=e;s>e-2&&s>0;s--)for(let h of r){let p=c[h.id]?.t;if(!p||l("tp"+h.id+s)>.24)continue;let b=s*1440+(6.6+l("th"+h.id+s)*15)*60;b>e*1440+t*60||m.push({at:b,id:h.id,n:h.n,x:p[Math.floor(l("tl"+h.id+(s>>1))*p.length)],rose:h.id=="yoon"})}for(let s of d)m.push(s);let o=new Set;return m.sort((s,h)=>h.at-s.at).filter(s=>!o.has(s.n+s.x)&&o.add(s.n+s.x)).slice(0,14)}function L(e,t){let l=e.sub,r=l.k,k=e.sky.includes("rain"),y=l.n,d=e.road||"Ipoh",m=[],o=(s,h)=>m.push([s,h[0].toUpperCase()+h.slice(1)]);return r=="stall"?(e.known?(o("honest","It is good. It is also one person and two hands. Come late, or on a weekday, and bring the plate back."),o("praise","Worth every minute of the queue.")):(o("praise",`${y}. I have no words, only a second plate.`),o("plain",`${y}, ${d}. That is all you need to know.`)),o("bad","Waited, paid, and it was cold. Not again."),o("joke","I came for a photo and I left with sauce on my shirt.")):/cat|dog/.test(r)?(o("warm",k?`${/car/.test(e.on||"")?"Warm bonnet, cold rain":"Raining"}. ${y[0].toUpperCase()+y.slice(1)} has made a decision.`:"Somebody owns this street, and it is not us."),o("joke","Landlord. Rent is due in fish."),o("plain",d+", today."),o("sad","Does anybody know where this one sleeps?")):r=="food"?(o("praise","Eat this once and you will be rude about all the others."),o("plain",`${y}, with a view.`),o("joke","Dinner. My phone ate first."),o("bad","It looks better than it tastes.")):/landmark|hill/.test(r)||/sun/.test(e.sky.join())?(o("warm",k?"It looks better wet.":"I had to go away to see this."),o("plain",`${y}, ${d}.`),o("joke","They said get a view. I got a view."),o("sad","Everybody I want to show this to lives somewhere else.")):/person|crowd|show/.test(r)?(o("warm","The town is mostly this."),o("plain",d+", just now."),o("joke","Nobody here knows they are in a film."),o("bad","And then people ask why I walk on the other side.")):(o("plain",r=="wall"?"A wall.":y+"."),o("warm","Nothing happened here today. It was nice."),o("joke","Day 9 of looking at this so that you don\u2019t have to."),o("sad",k?"Rain.":"Quiet.")),m}var W=e=>(e=" "+e.toLowerCase()+" ",/\b(but|please|come (late|early)|not on|weekday|give (her|him|them)|one person|bring|patient|queue is long|sold out)\b/.test(e)&&/\b(good|nice|best|love|worth|kind)\b/.test(e)?"honest":/\b(bad|worst|cold|dirty|rude|terrible|never again|not again|awful|disgusting|overpriced|expensive|slow|boring|hate|ugly)\b/.test(e)?"bad":/\b(best|delicious|sedap|amazing|must try|must eat|so good|love|worth|perfect)\b/.test(e)?"praise":/\b(haha+|lol|joke|funny)\b/.test(e)?"joke":/\b(sad|miss|lonely|tired|alone)\b/.test(e)?"sad":"plain"),D=e=>{let t=e?.sub;if(!t)return"the one with the phone";let l=e.sky.includes("rain");return t.k=="cat"?l?"the one with the cat in the rain":"the one with the cat":t.k=="dog"?"the one with the dog":t.k=="stall"?"the one who told everybody about "+t.n:t.k=="food"?"the one with the "+t.n:/landmark|hill/.test(t.k)?"the one who films "+t.n:t.k=="show"?"the one from "+t.n:t.k=="wall"?"the one with the wall. The WALL":"the one who films people"},M=[{who:"Soda Kinta Biru",n:"Kinta Biru, a blue drink",t:"Hello dear creator! We send you 1 can of KINTA BIRU, a refreshing blue drink. You say it is refreshing. We say RM 180. Easy!",rm:180,taste:"It is blue. It is cold. It tastes exactly like the soap in a petrol station.",said:"It tastes like the soap in a petrol station. The can is a nice blue.",praise:"KINTA BIRU! So refreshing! My new favourite!",after:["Mak Cik Zai","I bought two cartons because you said. My sister washed the floor with it. The floor is very clean."],back:"The company has seen your video. The company is sad. Ten thousand people have seen it too, and somebody at the company has asked what \u201Csoap\u201D means exactly."},{who:"Langsir Lipat Lapan",n:"a curtain shop",t:"We are Langsir Lipat Lapan, curtains, 31 years. The boss\u2019s daughter likes your page. RM 120 if you say our curtains keep out the sun.",rm:120,taste:"You hold the sample against the window. You can read a newspaper through it.",said:"Nice people, thin curtains. For a kitchen, okay. For a night nurse, no.",praise:"The darkest curtains in Ipoh!",after:["Staff Jaya","Bought the curtains you showed. I sleep days, you know. It\u2019s like sleeping in a lantern."],back:"The daughter wrote: \u201CMy father laughed for five minutes. He has ordered thicker cloth.\u201D"},{who:"Untung Pantas",n:"a game that is not a game",t:"Fast profit app. RM 500 today, only say \u201CI won\u201D. Small letters we do for you.",rm:500,taste:"You try it with one ringgit. It gives you two. Then it asks for fifty. You know this uncle.",said:"It lets you win once. That is how it eats. Don\u2019t.",praise:"I won! You can too!",after:["Mi","bro. I put in RM 300 because you said. it\u2019s okay. it\u2019s not okay. don\u2019t tell my mum"],back:"The number doesn\u2019t answer any more. Three people wrote that they closed the app in time."},{who:"Rumah Tepi Awan",n:"a house seller",t:"We love your quiet lane! One video: \u201Cthe last quiet lane in Old Town\u201D, and the address. RM 350.",rm:350,taste:"You stand in the lane. Somebody has hung up shirts. Somebody else is asleep in a chair with the radio on.",said:"It\u2019s a quiet lane. People live in it. That\u2019s why it is quiet. No address.",praise:"The LAST quiet lane in Old Town! Address in the comments!",after:["Fen","Three buses today in the quiet lane. One man wanted to buy my chair. I was on it."],back:"The seller writes: \u201CWe will look for another lane.\u201D You hope he won\u2019t find one."}];export{A as a,O as b,N as c,T as d,H as e,R as f,L as g,W as h,D as i,M as j};
