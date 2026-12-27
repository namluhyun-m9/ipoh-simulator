// What Radio Hujung says. Melor reads, Dollah at the desk only knocks: '~k' once is yes, '~kk' twice is no. No sound of her voice: her words run along the dial.
// An item is a list of lines (84 letters at most, one dial full). '~' lines are sounds: ~k ~kk ~ding ~p<seconds> ~hit:<name of js/audio.js> ~four. [[lines],[lines]] = parts told on different evenings.
export const OPEN=[
 ['~ding','Good evening. Radio Hujung, 108.5. Turn until it stops, then a bit more.','I’m Melor. Dollah is at the desk. Dollah?','~k'],
 ['~ding','Good evening. This is the end of the dial, and it is evening here too.','Dollah has switched on the red lamp. That’s all the budget.','~k'],
 ['~ding','Good evening from upstairs, Jalan Bandar Timah. The window is open.','If you hear a motorbike, that’s not the radio. That’s a motorbike.'],
 ['~ding','Good evening. We’re on. Dollah, are we on?','~p1','~k','We’re on.'],
 ['~ding','Good evening. For nineteen years I called lost children at a supermarket.','So if I tell you to come to the counter, please don’t be offended.']];
export const CLOSE=[
 ['That’s all for tonight. The stairs are dark, so we go down together.','Dollah, lamp.','~k'],
 ['We’re closing. If you’re still driving, drive home.','If you’re already home, turn us off. Dollah would like you to do it gently.','~k'],
 ['That was the evening. Whatever you lost today will still be here tomorrow.','Good night, Ipoh. Good night, everybody who isn’t in Ipoh.','~k']];
// ---------- lost and found: the heart of the station ----------
export const LOST=[
 [['Found by the market: one left slipper, size nine.','If you have walked home on one foot, please come to the counter.']],
 [['Found in a coffee shop: a set of teeth, in a cup.','The cup belongs to the shop. Please bring back the cup.']],
 [['Found: a bunch of keys. The tag says NOT THESE.']],
 [['Lost: the middle of a story. He told it at the market this morning.','There was a goat in it. If you heard the end, please ring him. He didn’t.']],
 [['Lost in Canning Garden: a green budgie. It says “close the gate”.','If somebody says it to you and you don’t own a gate, that’s him.']],
 [['Found in a library book, page 112: a wedding photograph.','They look happy. The book was due back in 1983.']],
 [['Found: one umbrella. Black.','We have forty-six of these. Please describe the handle, and your feelings.']],
 [['Lost near the bypass, after lunch: a lorry driver’s appetite.','No reward. His wife only wants to know where he ate.']],
 [['Found at the station: a suitcase with nothing in it.','Somebody was very sad, or going shopping.']],
 [['Lost: the lid of a blue pot. The pot isn’t well.']],
 [['Found: a school tie, still knotted. The label says 2004.','Last exam, last day, over the head and gone. We know. We all did.']],
 [['Found in a taxi: one durian.','The driver asks the owner to hurry.'],['The durian has been collected. The owner was the driver’s wife.','He says he should have known the smell. She has written down that he said so.']],
 [['Found: a shopping list. Eggs, soap, say sorry, onions.','If it’s yours: did you?'],['About the shopping list. Eggs, soap, say sorry, onions.','She came up for it. All four are done, she says. The onions took longest.']],
 [['Found beside a karaoke machine: one hearing aid.','We understand.']],
 [['Found on a bus: a fish in a bag. Alive, and very calm.','It’s in our washbasin. It seems to like the news.'],['The fish has been fetched, by a boy with a jar.','The basin looks empty now. Dollah washed his hands at the tap downstairs all week.']],
 [['Lost: a song. He has four notes of it. His mother used to hum them.','Dollah will play the four notes.','~four','If you know the rest, please ring.'],['The four notes. We’ve had sixty calls.','Everybody knows the rest. Everybody sings something else.'],['A lady of ninety rang about the four notes.','She says it isn’t a song. It’s how you call the ducks in.','~four','He has gone out to buy a duck.']],
 [['Lost in the multi-storey car park: one white car.','It’s there. It’s one of the white ones.']],
 [['Found: a birthday card, stamped, never posted. It’s for a Mr Lim.','We’ve told four hundred Mr Lims happy birthday. It can’t hurt.']],
 [['Lost: ten years’ worth of keys to a shop that has closed.','He doesn’t need them. He just doesn’t like not knowing.']],
 [['Found on the river path: one running shoe, one sandal.','Two people, we hope.']]];
export const BLUE=[['The blue umbrella is still here. A lady’s. One crooked rib.','She hung it on the nail by our door in 1998 and went out into the rain without it.','I read this every week. It’s nobody’s fault.'],
 ['And the blue umbrella. Crooked rib, 1998, on its nail.','Dollah oils the spring. I didn’t ask him to.','~k'],
 ['The blue umbrella: still here. So are we.']];
export const BLUEOUT=['It’s raining, and somebody down there is wet.','Dollah has put the blue umbrella in the basket, under our window.','It has been dry since 1998. Take it. It can come back when it likes.'];
export const BLUEGONE=['The blue umbrella has gone out. The nail looks strange.','Dollah, are you all right?','~p2','~k'];
export const BLUELADY=[['From a lady in Wellington, New Zealand. She doesn’t give a name.','That blue umbrella. Is one of the ribs crooked?','~k','It is, madam.'],
 ['The lady in Wellington says it was raining and she had been crying.','She was flying in the morning. So she went without it. That was 1998.'],
 ['The lady in Wellington says she didn’t forget it.','She thought: if I leave one thing there, I have to go back for it.','She’d like to know who has it now. The basket is down, if you want to tell her.']];
export const BLUEEND={back:['The blue umbrella is on its nail again. It’s a bit wet. Good.','We told the lady in Wellington. She has bought a ticket.','One way? I asked. She said, ask Dollah to oil the spring.','~k'],
 keep:['The lady in Wellington knows now who has her umbrella.','She says keep it, but it has to get wet. That’s the only rule.','She’ll come for the nail, she says. Somebody has to hang something on it.']};
// ---------- greetings from people who live away ----------
export const AWAY=[
 ['From Faizal in Perth to his mother in Gunung Rapat.','The parcel came. It was forty packets of instant noodles.','He says Perth also has noodles. He says please send more.'],
 [[5,6,7,8,9],'From Kavitha in Dubai to her brother.','It’s forty-one degrees and there’s no rain at four.','At four she looks out of the window anyway.'],
 ['From Jun Kit in Singapore to whoever has his badminton racket.','Keep it. He has joined a gym now. He went once.'],
 ['From Mei Fong in Melbourne to her uncle’s table.','She found a place that sells Ipoh white coffee. She drank it.','She isn’t angry. She would just like to talk to them.'],
 [[10,11,12,1,2,3],'From Hafiz in London to his grandmother in Manjoi.','He is wearing the jumper.','And the other jumper, on top.'],
 [[12,1,2],'From Prema in Toronto to her father.','It’s minus nine and the car won’t start.','He asks, through us: did you turn the key?'],
 ['From Wei Jie in Kuala Lumpur to his parents.','Kuala Lumpur is two hours away.','He knows. He knows.'],
 ['From Azlina in Auckland to her sister in Tambun.','She told them at work that our hills have temples inside.','They asked how we got the hills on top.'],
 ['From Raymond in Taipei to his old street.','He dreamt of the ice ball man. In the dream it was still twenty sen.','He woke up looking for coins.'],
 ['From Ganesh in Doha to his wife in Silibin. Forty-three days.','She says forty-two. Dollah has counted.','~kk','It’s forty-two, Ganesh.'],
 ['From Ying in Shanghai to her grandmother. She’s eating properly.','Her grandmother has sent back one word. The word is “photo”.'],
 ['From Adam in Manchester to his brother.','It has drizzled since Tuesday. No thunder, nothing.','He would like one real rain, please, with a beginning and an end.'],
 ['From Li Shan in Penang, to Ipoh in general.','The food there is very good.','She’s sorry. She had to tell somebody.'],
 ['From Dev in Sydney to his cousin. He has bought a chilli plant.','It has a name. It’s not doing well.'],
 ['From Nadia in Berlin: how do you carry a stone mortar on a plane?','We asked three aunties. All three said hand luggage.'],
 ['From Chee Meng, on a ship. He can’t say where. There’s only water.','He can’t hear this, so it’s really for his mother. He’s fine, auntie.'],
 ['From Rohani, on holiday in Johor, to her son in Ipoh.','It’s always the children who go away. This time she did.','She’s having a lovely time. There’s rice in the fridge.'],
 ['From Ivan in Vancouver to the man who drove the Tambun bus.','He’s sorry about the window. It’s been sixteen years. It was him.'],
 ['From Thila in Johannesburg to her aunt. She wore the sari to the office.','Four people asked where they could buy one.','She told them the shop. She told them the plane as well.'],
 ['From Sook Yee in Hong Kong to the noodle man on her old road.','She doesn’t know his name. Nobody does.','He’ll know. Extra bean sprouts, no spring onion, always running.'],
 [[12,1,2],'From Zul in Osaka to his best friend. He has seen snow.','It’s the inside of the freezer, and nobody shouts at you to close it.'],
 ['From an engineer in Rotterdam. He doesn’t want his name read.','He listens at his desk. It isn’t lunchtime there yet.','He opens his food when I say good evening.'],
 ['From two sisters, one in Leeds and one in Ipoh. They watch the same film.','They press play together, on the telephone. One, two, three.','The one in Leeds is always four seconds ahead. She tells.'],
 ['From nobody in particular, in Seoul.','She just wanted to hear somebody say “Jalan Sultan Idris Shah”.','Jalan Sultan Idris Shah.']];
export const CHAIN={
 drawer:[['From Siew Ling in Melbourne to her father in Pasir Pinji.','Please switch on your phone.'],
  ['Siew Ling’s father came up our stairs today, to answer in person.','He says the phone is on. It’s in the drawer.'],
  ['Siew Ling asks which drawer.','Her father says she knows which drawer.'],
  ['Siew Ling has landed. She opened the drawer.','One phone, switched on. Under it, every phone card she ever bought him.','None of them scratched. He was saving them, he says.'],
  ['No message from Siew Ling tonight. She’s at home.','You can hear them from the street. Dollah passed on the motorbike.','~k']],
 curry:[['From Arvind in Dublin to his mother in Buntong.','The fish curry. How much tamarind?','She says: enough.'],
  ['Arvind would like a number.','His mother says: until it looks right.','He says it looks like the river.'],
  ['Arvind has sent the radio a photograph of his pot.','We’re a radio.','Dollah looked at it for a long time.','~kk'],
  ['Arvind’s mother has written it all down at last. Two pages.','Page one is how to choose the fish. Page two is about his hair.'],
  ['From Arvind: it looks right.','He cooked for six. One of them was from Kampar, and she had to go outside.','It was the chilli, she said. She had three plates.']],
 seat:[['From Mr Toh, who has moved to Adelaide to live with his son.','To the table by the fan: don’t give my seat away.'],
  ['The table by the fan has answered. Nobody has given it away.','They’ve put the newspaper on it. He may go on from page three.'],
  ['Mr Toh asks what the newspaper says.','The table read it to us on the telephone. All of it.','I have made it shorter. Rain.'],
  ['Mr Toh’s son writes this time. His father doesn’t say much over there.','He has bought a small fan, and put a chair beside it.'],
  ['If you pass the table by the fan: there’s a man with a suitcase under his knees.','The son came too. They found him a stool.','It’s two weeks, he says. It’s a big suitcase.']]};
// ---------- the cat on the market scale: {w} today's weight, {d} the change ----------
export const CAT={first:['Now the market. There’s a cat that sleeps on the vegetable scale.','Nobody can move her, so they’ve started writing it down.','Today she weighs {w} kilos. Her name is Kilo. It wasn’t a long meeting.'],
 up:[['Kilo, the market cat: {w} kilos. Up {d}.','Fish is down.'],['Kilo stands at {w}. That’s {d} more than yesterday.','The cabbage man weighs his cabbages by hand now. He says they feel right.'],['The market cat: {w} kilos, up {d}.','People come from Kampar to look. They buy one lime, to be polite.'],['Kilo: {w}. Up {d}.','The queue for the cat is longer than the queue for the fish.','The fish man has asked us not to say that.']],
 same:[['Kilo, the market cat: {w} kilos. No change.','The market is calm.'],['The cat on the scale: {w}, same as yesterday.','She has had her photograph taken two hundred times. Not one with her eyes open.']],
 down:[['Kilo, the market cat, is down {d}. She’s at {w}.','Three people have rung. She’s fine. It rained and nobody dropped anything.']],
 born:['News from the market. Kilo is down to {w} kilos.','It wasn’t the fish. It’s four kittens, in the tray under the long beans.','They’re called Setengah, Suku, Kati and Tahil. The scale was free.','~k'],
 kit:[['The kittens at the market. Kati is the heaviest. Tahil is the smallest.','Those of you who are old enough: yes, we know. We thought it was funny too.'],['Suku has gone home with the fish man.','He’d like it known that he doesn’t like cats.'],['Kilo is back on the scale. {w} kilos.','She let Tahil sit there for one minute first. The needle didn’t move.']],
 seen:['Somebody went to the market to read the scale. {w} kilos, as we said.','You’re welcome to check. That’s what a scale is for.']};
// ---------- the roads: general ones; r: only in rain, w: weekend, d: weekday before 19.00, n: after 20.30 ----------
export const ROAD=[
 [0,'The one-way streets in Old Town are still one way.','Thank you for the calls.'],
 [0,'There’s a parking space in front of the bank.','~p2','It’s gone.'],
 [0,'No accidents so far. Two arguments.'],
 [0,'A lorry of cabbages has come down from the highlands.','It has gone round the roundabout twice. It isn’t lost. He likes the view.'],
 [0,'The traffic light at the end of a small road in Silibin is working.','It works for nobody, all night long. If you pass, please stop for it.'],
 ['r','The roads are wet, and everybody is driving politely.','It never lasts. Enjoy it.'],
 ['r','If your wipers only spread the water, so do everybody’s.','Follow the lights in front. They’re following somebody too.'],
 ['r','There’s a puddle by the market that looks shallow.','It has looked shallow to five people.'],
 ['w','Weekend. Half the number plates in Old Town start with W and V.','They’re looking for parking, and then for lunch. Be kind. They drove two hours.'],
 ['w','A family from Kuala Lumpur has asked a policeman where the queue begins.','He asked, for what? They said, any.'],
 ['d','Everybody is going home at the same time, so nobody is.','If you’re listening in the jam: seat back a little. There. Better.'],
 ['d','The school buses are finished, the offices are out.','Whoever let the motorbike in just now, that was nice. We heard about it.'],
 ['n','The roads are empty. The dogs are using the middle.'],
 ['n','It’s late. The lights on Jalan Sultan Idris Shah have turned green for nobody.','One after the other, all the way down. If you’re there, go. Slowly.']];
export const ADS=[
 ['For sale: a treadmill. Used as a clothes rack, so the belt is like new.'],
 ['Wanted: a chess partner. Any standard. Must not hum.'],
 ['For sale: a wardrobe. Bring four men. It went in before the wall did.'],
 ['Wanted: somebody who can read a doctor’s handwriting.','It’s the doctor who’s asking.'],
 ['To let: a room upstairs, Old Town. Quiet.','There’s a radio station next door, but it’s mostly quiet too.'],
 ['For sale: a piano. Reason for selling: daughter.','Reason for keeping it until now: also daughter.'],
 ['For sale: one motorcycle helmet. One careful owner, one careless cat.'],
 ['Parking lessons, by a man who watches from his balcony.','He doesn’t drive. He has seen everything.'],
 ['A box of cassettes, RM 5. Some are songs. One is a baby laughing, in 1991.','That one isn’t for sale. He’s asking us to help him find which one it is.'],
 ['Wanted: a second person for a see-saw. Adult. Evenings.'],
 ['A barber on Jalan Sultan Yusuf has taught his bird to say “next”.','Sales are up. Nobody dares to sit and read the paper.'],
 ['Free, to a good home: one very loud clock.','Reason: it’s right.']];
// ---------- days of the year ----------
export const FEAST={
 cny:{soon:['New Year is coming. The oranges are here, and so is everybody’s auntie.','If she asks when you’re getting married, ask how she makes her kaya. It takes an hour.'],day:['Happy New Year. The town is full of people who don’t live here any more.','Look at them. They’re all standing in kitchens.'],after:['The oranges are going round. We got ours back from the person we gave them to.']},
 raya:{soon:['Raya is nearly here. The road from Kuala Lumpur is one long red light.','They’re all inside it, with biscuits on their knees. Leave the porch light on.'],day:['Selamat Hari Raya. If a door is open today, it’s open for you.','Dollah has done nine houses. He can’t knock. He’s lying down.'],after:['There is still rendang. There is always still rendang.']},
 vesak:{day:['Vesak Day. There are candles tonight, and somebody is giving out free water.','Drive slowly. The lights on the road are people.']},
 merdeka:{soon:['The flags are going up. One man in First Garden has put up nine.','His neighbour has bought ten.'],day:['The thirty-first of August. My mother stood on the padang that year, on a box.','She said she couldn’t see a thing. She said it was wonderful.']},
 midautumn:{soon:['Lantern night soon. The paper ones, please, with a candle.','Yes, it will catch fire. That’s how you learn to run.'],day:['Look up tonight, if the cloud lets you.','Everybody you know who lives away has the same one.']},
 deepavali:{soon:['Little India is so bright tonight that Dollah read a newspaper at the crossroads.','Go for the murukku. Stay for the traffic.','~k'],day:['Happy Deepavali. The lamps are out on the steps.','Go round slowly. Somebody drew that floor on her knees since four this morning.']},
 christmas:{soon:['Christmas soon. There’s cotton wool on a plastic tree at the mall.','It’s thirty-one degrees. The cotton wool is doing its best.'],day:['Merry Christmas. The old church on the hill side is full to the steps.','They sing with the doors open. You don’t have to go in. The steps are also church.']}};
// ---------- tonight's sound: [recording, answer, two wrong ones] ----------
export const QUIZ=[['wok','A wok, and somebody in a hurry',['A bicycle falling down','A shutter']],['stool','A stool, dragged by somebody who won’t lift it',['A cow','A bus door']],['pour','Coffee poured from high up',['Rain in a pipe','A bath']],['koel','The koel bird, at five in the morning',['A kettle','My neighbour’s alarm']],['gecko','A cicak behind the calendar',['A knock at the door','A lighter']],['till','An old till with a drawer',['A bicycle bell','A lift']],['coin','Coins on a marble table',['Keys','Rain on zinc']],['spoon','A spoon in a glass of teh',['A bell','A gate']]];
export const QUIZOUT=['Now, tonight’s sound. Once only. Dollah.','~p1','~hit','What was it? You can put your answer in the basket under our window.'];
// ---------- notes that the player sends up ----------
export const NOTES={gran:['I’ll be home for dinner.','The kopi was good this morning. I forgot to say.','Switch on your phone.'],wei:['Are you awake? I’m also awake.','You were right about the café. Don’t frame this.','Eat something that isn’t toast.'],far:['The hills are still here.','It rained at four again.','Come home and eat.'],any:['If you’re eating alone tonight: same here.','You’ll be fine. I also didn’t think so.','Whoever fixed the bench by the river: thank you.']};
export const HAND=['The handwriting is in a hurry.','It’s written on the back of a receipt. Noodles, two.','Dollah holds it up to the lamp. It’s nicely folded.','There’s a coffee ring on it. We don’t mind.'];
export const FARBACK={'The hills are still here.':['“Which one? Describe it.”','We described it. It took both of us.','Then nothing came for a long time. Then: “Thank you.”'],'It rained at four again.':['“What did it smell like?”','Dollah says: road, and curry leaf, and somebody’s washing.','They’ve asked him to say it again. He can’t. He knocks.','~k'],'Come home and eat.':['“February.”','That’s the whole message. Somebody should buy a chair.']};
export const GRANBACK=['About the note for {to}. She rang us.','She says she heard. She says the whole street heard.','She says good.'],WEIBACK=['About the note for {to}. There’s an answer.','“Who is this.” And then, a minute later: “I know who this is.”'];
export const ANYBACK=['You remember the note to nobody in particular.','Six people rang to say it was for them.','We told all six they were right.'];
export const COFFEE=['~hit:cup','A white coffee has come up in the basket. Thank you, somebody.','Dollah, that one is for both of','~p1','~k','Never mind.'];
export const RING=[['Somebody is ringing our bell.','Dollah has looked. It’s somebody he likes the look of.','~k'],['There’s somebody under the window. Hello, somebody.','Wave. I can’t see you. Dollah says you’re waving.','~k']];
// ---------- what the player did, if anybody saw ----------
export const DID={
 crash:['On {road}, {when}, a car met something that wasn’t moving.','The something is well.'],
 fast:['Somebody went along {road} at {v} kilometres an hour, {when}.','The washing on both sides is dry now. The aunties have a description.'],
 took:['A car has gone from {road}. The owner was drinking his tea.','If you have it, please bring it to the counter. No questions. Some looks.'],
 left:['Would the owner of the red car on {road} please go and look at it.','Nothing’s wrong with it. It just looks left.'],
 shift:['There’s somebody new at {at}. {n} so far.','People have written in. They’re mostly nice. One is about the tea.'],
 wet:['Somebody walked through all that rain {when}, with nothing on their head.','We saw it from the window. We have forty-six umbrellas up here.'],
 eat:['Somebody has ordered {dish} three times now.','The cook noticed. She didn’t say anything. Look at the plate next time.'],
 late:['Dollah drives home late. {when} there was somebody walking on {road}.','He flashed his lights. That’s hello.','~k']};
export const TALKED=['This came up in the basket, in nobody’s handwriting.'];
// ---------- people who listen ----------
export const RE={weather:['Dollah’s arm. Better than the phone.','I just hung it out. I just hung it out!','She said that yesterday also.'],road:['That was me. The parking space.','True. True.','Which roundabout?'],cat:['That cat eats better than my son.','I had five ringgit on it.','She’s sitting on my cabbages, that one.','Weigh me also. No, don’t.'],away:['My daughter also like that.','Shh. Shh. Listen.','He’ll come back. They come back when it’s hot there.','Ask him if he’s eating.'],lost:['That’s my umbrella.','Teeth! In my cup!','Check your pocket. Check.','Who loses that? How?'],ads:['How much?','Don’t look at me. We’ve got one at home.'],did:['Young people.','I know who. I’m not saying.','Wah.'],note:['Who wrote that? Not me. Why are you looking at me?','Very nice. Too nice.'],quiz:['Easy. That’s my knee.','I know it! Don’t tell. I know it.'],feast:['Already? I haven’t cleaned anything.','Every year she says this. Every year I like it.'],blue:['Every week, this umbrella.','I remember that night. It really rained.'],open:['Turn it up a bit.','Eh. It’s six already?'],taxi:['I had a passenger like that.','She’s very strict. I like it.','My wife says I only turn left when the radio tells me.','You from here? You’ve got a listening face.','I don’t like music in the car. This isn’t music.']};

// ---------- more of all this ----------
import * as M2 from './radio_more.js';
OPEN.push(...M2.OPEN2);CLOSE.push(...M2.CLOSE2);LOST.push(...M2.LOST2);BLUE.push(...M2.BLUE2);AWAY.push(...M2.AWAY2);ROAD.push(...M2.ROAD2);ADS.push(...M2.ADS2);for(const k in M2.CAT2)CAT[k].push(...M2.CAT2[k]);for(const k in RE)RE[k].push(...M2.RE2.any.map(s=>/^“[^“]*”$/.test(s)?s.slice(1,-1):s));
export const SMALL=M2.QUOTE,SKY=M2.SKY;
