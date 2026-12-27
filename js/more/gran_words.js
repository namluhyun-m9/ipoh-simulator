// What she says when no scene asks for it: in the shop, on a slow walk, at her bed. Plain data, imports nothing.
// A line is a text, or [when(c), text]; c = {h hour, rain, d day, w day of the week 0-6 (0 = Monday), has, back: she got up again, stick}. js/heard.js sees to it that none comes twice within three weeks.
export const TALK=[
 'You’re standing like a customer. Customers stand there. Family stands here.',
 'This pot is older than your mother. It complains less.',
 'Somebody asked me for almond milk. I gave him a look, and then I gave him milk.',
 'My hand knows where the sugar is. I let it go alone.',
 'I’ve made coffee for three generations of one family. They all stir the wrong way.',
 'The stool by the wall shakes. Don’t mend it. It’s for people who stay too long.',
 'Stand where I can see you. You don’t have to talk. If something comes, I’ll talk.',
 'You have flour on your face. No? Then it’s only your face. It’s a good face.',
 'That man at the back has been reading the same page since nine. I think he comes for the fan.',
 'I wash the cup before and I wash the cup after. In between it belongs to somebody.',
 [c=>c.h<10,'The first people want it strong and quick. The second ones want to sit. Learn to see which is which.'],
 [c=>c.h>=14&&c.h<17,'Between three and four nobody comes. I keep that hour for myself. You can have half of it.'],
 [c=>c.h>=17,'Now I turn the chairs round, one after the other. People see that and they drink faster.'],
 [c=>c.rain,'Good rain. It washes the front, and I don’t have to.'],
 [c=>c.w>4,'On Saturdays and Sundays the ones from KL come. They take a picture of the cup until it’s cold.'],
 [c=>c.has('late_n')>3,'You come home at an hour that doesn’t have a name.'],
 [c=>c.stick,'The stick? It’s resting. It has had a long day, leaning there.'],
 [c=>c.has('eat_alone_n')>5,'I heard that you eat alone. Who told me? The plate told me.']];
// after the last days of March, when she sits in front of the counter
export const BACK=[
 'The doctor said, sit. So I sit, and he does everything wrong where I can see it.',
 'Three spoons. No, I’m not counting. My ear is counting.',
 'I was away for ten days and the sugar has moved. Nobody admits it.',
 'With this stick I can reach the bell, the fan, and your knee.',
 'I eat small now. Small and often, like a bird with a good pension.',
 'Since I was ill they all talk loudly to me. It was the heart. The ears are fine.',
 'Your mother rings at eight. At ten to eight I comb my hair. Yes, for the phone.',
 'I’m not working. I’m looking. It’s the same, only lower down.',
 'What day is it? No, don’t look at the calendar. Look at me and say it.',
 'He carries, I point. It’s a good system. Kings had it.',
 [c=>c.rain,'Rain. In bed I only heard it. Now I can see who gets wet.'],
 [c=>c.h<9,'I came down before the bread man. Fourteen steps. I wrote it on the wall.']];
// what you can do beside her in the shop: [your button, what comes of it, c => ...]
export const MINUTE=['You dry what she washes. She does the last one again.','She puts a bowl of long beans in front of you. Snap, snap. Nobody says anything for a whole bowl.','A customer comes, pays and goes. She tells you who his mother was.','She shows you how to hold three saucers in one hand. You hold two. She calls that a beginning.','You wipe table four. It was clean. She nods at you all the same.'];
export const BACKMIN=['You turn the fan a little. She turns it back with the stick.','She puts her hand on yours, on top of the stick, as if it were one more handle.','You count the floor tiles together. She says there used to be more.','She has you carry a cup to table two, and looks at your elbow all the way.','For a while you both only listen: spoons, a chair, the bread man’s horn. She moves her foot to it.'];
export const EATEN=['“That’s my question,” she says. But she tells you: porridge, half a salted egg, and what was left of yesterday.','“Twice,” she says. She holds up one finger.','“Standing up,” she says. “Standing up it goes straight down.”','“I’ll eat when you eat.” So you both eat, out of one bowl, at the counter.'];
export const GO=['“Then go,” she says. “Go, and come back. That’s how it works.”','“Take a banana,” she says. There’s already one in your pocket.','“Mind the drain,” she says. She has said it since you were four.'];
// ---------- the walk ----------
export const START=['Slowly. I’m not late for anything.','Two streets, the doctor said. He didn’t say which two.','I’ve locked nothing. If somebody wants coffee, he can sit and look at the pot.'];
export const WALK=[
 'The tiles are different in front of every house. So you always knew whose floor you were falling on.',
 'I lost a slipper in that drain when your mother was five. Only the left one. I kept the right one for a year.',
 'Look up at the windows. Down here they change everything. Up there nobody had the money.',
 'You walk like somebody with a train. Is there a train?',
 'My mother carried me along here on her back. Later I carried yours. Now everybody has wheels.',
 'If there’s a step, say “step”. I can see it myself. But say it.',
 'This is where I stop to look at something. There’s nothing here. It’s for the knee.',
 'Everybody’s in a car. How do they find out anything?',
 'Say good morning to people even if you don’t know them. One day you’ll need a chair.',
 'I never learned to swim. I learned to walk on this side of the road.',
 [c=>c.h<11,'In the morning the shade is on one side, in the evening on the other. Clever people have friends on both.'],
 [c=>c.h<11,'I smell garlic. The onions come later. So that’s a young wife.'],
 [c=>c.h>=17,'At this hour you could hear a radio in every house. The same song, a little bit late from door to door.'],
 [c=>c.h>=17,'The birds come home now, all at once, and they all want the same wire.'],
 [c=>c.back,'In bed I walked along here every night. It was shorter.'],
 [c=>c.back,'The left foot is mine. With the right one I’m still talking.'],
 [c=>c.back,'If I stop, it isn’t the heart. It’s a shop window.'],
 [c=>c.back,'They all look at me like that. Hello, hello. Yes. Still here.']];
export const ARM=['Give me your arm. No, not because of me. The stick is tired.','Your arm. It’s for the photograph, if somebody takes one.','Come nearer. From there I can’t hear you.'];
export const TURN=['Here is far enough. The way back is shorter, it knows us.','Now we turn round. The street looks different from behind.','That’s it for today. Tomorrow one lamp-post more.'];
export const AHEAD=['I’m not a bus. Buses have to be on time.','Go on. Tomorrow I’ll tell you what you missed.','There he goes, the back I know.','I’m looking at the wall. It’s a good wall. Take your time.'];
export const LOST='I’m back in the shop. It was a nice street. You missed the last part.';
export const HOME=['She sits down on the first stool and takes off one shoe. “Again tomorrow,” she says, to the shoe.','She tells the man at table two that you walk too fast. She sounds proud.','“Two streets,” she says to the calendar, and makes a small stroke on it.','She hangs the stick over the edge of the counter and keeps your arm a little longer. “Hot,” she says. It isn’t very hot.'];
// ---------- at her bed ----------
export const HELLO={
 hosp:['Bed eleven. A nurse has put her slippers side by side. She has put them back the way she likes them.','The curtain is half shut. “Open it,” she says. “I’m missing the car park.”','She lifts one finger from the blanket. For her that’s waving.','She has found out what everybody on this ward used to work as. The lady by the door drove a lorry.'],
 above:['Fourteen steps. She has counted them from up here. “You jumped one,” she says.','Down in the shop somebody laughs. She turns her head to hear who it is.','She’s awake, and looks at the ceiling as if it were on television.','The window is open. “The bread man is early,” she says. “Or I’m late.”'],
 home:['The window is open. She knows your street by now. “The loud gate isn’t home yet,” she says.','She’s awake. “Your ceiling is boring,” she says. “Mine has a stain like a duck.”','Her slippers stand under your chair. She has moved in, down to the slippers.','“Your neighbour burns the garlic,” she says. “Every day at the same time. You can set a clock by it.”'],
 up:['She sits on the edge of the bed with the stick in reach, and listens to the shop through the floor.','“Sixth cup since ten,” she says, without turning round. “And one of them was tea.”','She bends the knee for you, as far as the doctor said, and then one finger further.'],
 nap:['She’s asleep. You sit down all the same.','Her eyes are shut. Her breath goes up, waits a little, and comes down again.','She’s asleep, with her mouth a little open. She’d hate that. You don’t tell her.']};
export const MEAL={a:['Sit me up first. I’m not a bottle.','Up. I don’t eat lying down. I’m not a Roman.','Is it hot? You try it first. No, properly.'],
 b:['Too thin. Again.','You hold it like a pencil.','Wait. I’m still talking to the last one.','That was a big one. Who do you think I am, your uncle?'],
 up:['I have hands. It’s the knee. Give me the bowl.','You carried that up fourteen steps and it’s still hot? You ran.','I’ll eat, you talk. What’s going on downstairs?'],
 z:['After the last spoon she shuts her mouth like a purse. “The rest is yours,” she says. She watches until you’ve eaten it.','“Who made that?” she asks. You did. “Then it’s good,” she says.','She looks into the bowl, and shows you the bottom of it, and you’re both rather proud.'],
 no:['“Later,” she says. You put the bowl where she can reach it, with a plate on top.']};
export const READ=['You read her the price of fish. “Thief,” she says, with her eyes shut.','You read her the weather. Rain at four. She nods, like somebody who has arranged it.','You read her a recipe and forget the onion. She waits until the end. “And the onion?” she says.','You read her the names of the dead. She knows two. “He still has a chair of mine,” she says.','You read her the back page, a whole football match. At the end she asks who cooked.','You read her a letter to the editor about noise. “Read that louder,” she says.'];
export const HAND=['Her hand is warm, and very light. After a while it’s holding yours, and not the other way round.','She turns your hand over and looks at the lines. “Long,” she says. She doesn’t say which one.','You sit. The fan turns. She hums three notes, and you know which song it is.','Her thumb goes to and fro over your knuckles, the way she wipes a table.','She counts your fingers. All there. She’s been doing that since the first day.'];
export const STAY=['You sit. The fan turns. Once she says a name, not yours, in a friendly way.','You put her hand back under the blanket. It comes out again, and looks for something, and finds your sleeve.','A clock, a motorbike, her breath. You notice that you’re breathing at the same time.'];
export const STEPS=['Ten steps, she said. It’s twelve. The last two were for the window.','At the window she waves at the tailor. He waves back with a sleeve.','Halfway she stops and looks at the floor. “I know every one of these boards,” she says. “This one talks.”'];
export const NIGHT=['“Come or don’t come,” she says. “But come.”','“Go now,” she says. “Before the rain. Before the traffic. Before I say something nice.”','“Shut the door,” she says. “Not all the way.”',[c=>c.h>=19,'“Did you lock the back door?” she asks, already nearly asleep. You say yes. Then you go and look.'],[c=>c.h>=19,'“Put out the light,” she says. “No. Leave it.”'],[c=>c.h>=19,'“Eat something,” she says. It’s half a word by the end.']];
