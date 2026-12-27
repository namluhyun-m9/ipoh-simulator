// What she says when no scene asks for it: in the shop, on a slow walk, at her bed. Plain data, imports nothing.
// A line is a text, or [when(c), text]; c = {h hour, rain, d day, w day of the week 0-6 (0 = Monday), has, back: she got up again, stick}. js/heard.js sees to it that none comes twice within three weeks.
export const TALK=[
 'You’re standing there like a customer. Family stands behind the counter. Come here.',
 'This coffee pot is older than your mother. But it complains less, haha.',
 'A customer asked me for almond milk today. I looked at him, and gave him normal milk.',
 'I don’t have to look to find the sugar. I’ve done this for so many years.',
 'I’ve made coffee for three generations of one family. From the grandfather to the grandson.',
 'The stool by the wall shakes. Don’t fix it. I give it to people who sit too long.',
 'Just stand where I can see you. You don’t have to talk.',
 'You have flour on your face. No? Then you’re just pale. Get some sun.',
 'That man at the back has been on the same newspaper page since nine. I think he only comes for the fan.',
 'I wash every cup twice, before and after. For customers it must be clean.',
 [c=>c.h<10,'The early customers rush to work. They want it strong and quick. The later ones want to sit. Learn to see which is which.'],
 [c=>c.h>=14&&c.h<17,'From three to four nobody comes. That’s when I rest. You can sit with me.'],
 [c=>c.h>=17,'Now I put the chairs up, one by one. Then the customers know I’m closing.'],
 [c=>c.rain,'Good, rain. Now I don’t have to wash the front.'],
 [c=>c.w>4,'On weekends the people from KL come. They take so many photos that their coffee gets cold.'],
 [c=>c.has('late_n')>3,'You come home so late these days. What is there to do outside at that hour?'],
 [c=>c.stick,'My stick? I put it over there. I’m walking well today, I don’t need it.'],
 [c=>c.has('eat_alone_n')>5,'I know you eat alone a lot. I see it in the sink, always only one plate. Come and eat with me.']];
// after the last days of March, when she sits in front of the counter
export const BACK=[
 'The doctor told me to sit, so I sit. But I have to watch other people make the coffee, all wrong. That’s the hard part.',
 'He put in three spoons of sugar. I wasn’t looking. I heard it.',
 'I was in hospital for ten days and somebody moved the sugar. I asked who. Nobody will say.',
 'This stick is very useful. I can reach the bell, the fan and your knee without standing up, haha.',
 'I eat only a little now, but many times a day. The doctor said so.',
 'Since I was ill, everybody talks so loudly to me. My heart was sick, not my ears!',
 'Your mother calls at eight. At ten to eight I comb my hair. Yes, for a phone call.',
 'I’m not working. I’m only sitting and watching. Watching is important too.',
 'What day is it today? Don’t look at the calendar. Look at me and tell me.',
 'He carries things and I tell him where to put them. Very nice. I feel like a queen, haha.',
 [c=>c.rain,'It’s raining. When I was ill I could only lie in bed and hear it. Now I can sit here and see it.'],
 [c=>c.h<9,'I came downstairs before the bread man today, by myself. Fourteen steps! I wrote it on the wall.']];
// what you can do beside her in the shop: [your button, what comes of it, c => ...]
export const MINUTE=['She washes the cups and you dry them. She does the last one again, because it isn’t dry enough for her.','She puts a bowl of long beans in front of you and you prepare them together. Nobody talks until the bowl is done. It feels good.','A customer pays and goes. She tells you who his mother was.','She shows you how to carry three saucers in one hand. You manage two. She says that’s good for a beginner.','You wipe table four. It was already clean, but she nods at you, pleased.'];
export const BACKMIN=['You turn the fan a little. She turns it back with her stick.','Your hand is on her stick. She puts her hand on top of yours.','You count the floor tiles together. She says there used to be more.','She asks you to carry a cup to table two. She watches you all the way, in case you spill it.','You both sit and listen to the shop: spoons, chairs, the bread man’s horn. Her foot taps along.'];
export const EATEN=['“I should ask you that,” she says. Then she tells you: porridge, half a salted egg, and some of yesterday’s food.','“Twice,” she says, but she holds up one finger. You know she only ate once.','“Yes, standing up,” she says. “No time to sit.”','“I’ll eat when you eat,” she says. So you share one bowl at the counter.'];
export const GO=['“Go,” she says. “Just remember to come back.”','“Take a banana,” she says. There’s already one in your pocket. She put it there.','“Mind the drain,” she says. She has said that every time since you were four.'];
// ---------- the walk ----------
export const START=['Slowly. I’m not in a hurry.','The doctor said I can walk two streets a day. He didn’t say which two, haha.','I didn’t lock the shop. If somebody wants coffee, he can sit and wait for me.'];
export const WALK=[
 'Every house here has different floor tiles in front. You could tell whose house it was by looking down.',
 'When your mother was five, I lost a slipper in that drain. I kept the other one for a year. I couldn’t throw it away.',
 'Look up at the windows. The shops downstairs always change. Upstairs it’s still like before.',
 'You walk so fast. Do you have a train to catch?',
 'My mother carried me on her back along this road. Later I carried your mother. Now everybody drives.',
 'If there’s a step, tell me. I can see it myself. But I like it when you tell me.',
 'I always stop here for a while. There’s nothing to see. My knee needs a rest.',
 'Everybody sits in a car. How do they know what’s going on in the street?',
 'Say good morning to people, even if you don’t know them. One day you may need their help.',
 'I never learned to swim. So I always walk on the side away from the river.',
 [c=>c.h<11,'In the morning this side has shade, in the evening that side. Make friends on both sides, then you always have a place to sit.'],
 [c=>c.h<11,'I smell garlic frying. They’re cooking early today.'],
 [c=>c.h>=17,'In the old days, at this hour every house had the radio on, all playing the same song. You could hear the whole song just walking down the street.'],
 [c=>c.h>=17,'The birds are coming home. Look, they all fight for the same wire.'],
 [c=>c.back,'When I was in hospital, every night I closed my eyes and walked this street in my mind. It was shorter there, haha.'],
 [c=>c.back,'My left leg is fine. The right one doesn’t listen to me yet.'],
 [c=>c.back,'If I stop, don’t worry, it’s not my heart. I just want to look at the shop window.'],
 [c=>c.back,'They all look at me like that. They thought I wouldn’t come back. Hello, hello! Yes, I’m still here!']];
export const ARM=['Give me your arm. I’m not tired. The stick is tired, haha.','Give me your arm. If somebody takes our photo, it looks nicer.','Come nearer. I can’t hear you from there.'];
export const TURN=['This is far enough. Let’s go back.','Now we turn round. The street looks different on the way back.','That’s enough for today. Tomorrow we go one lamp post further.'];
export const AHEAD=['You’re too fast! I’m not a bus. Wait for me.','You go ahead. I’ll take my time.','You walk so fast, I only see your back.','It’s okay, I’ll stand here and wait. Take your time.'];
export const LOST='I walked back to the shop by myself. Where did you go? Next time stay with me until the end.';
export const HOME=['She sits down on the first stool, takes off one shoe and rubs her foot. “Tomorrow we go again,” she says.','She tells the man at table two that you walk too fast. You can hear that she’s proud of you.','“Two streets!” she says, and makes a mark on the calendar.','She hangs her stick on the counter but keeps holding your arm. “It’s hot,” she says. It isn’t. She just wants you to stay a bit longer.'];
// ---------- at her bed ----------
export const HELLO={
 hosp:['She’s in bed eleven. The nurse put her slippers in order, and she put them back the way she likes.','The curtain is half closed. “Open it,” she says. “It’s so boring here. Even the car park is something to look at.”','She’s tired. She lifts one finger from the blanket to say hello.','She has already talked to everybody in the ward. She says the lady by the door used to drive a lorry.'],
 above:['There are fourteen steps to her room. She counted yours from her bed. “You skipped one,” she says.','Somebody laughs down in the shop. She turns her head to hear who it is.','She’s awake. She lies in bed and looks at the ceiling, bored.','The window is open and she hears the bread man’s horn. “He’s early today,” she says. “Or did I wake up late?”'],
 home:['The window is open. She already knows the sounds of your street. “The neighbour with the noisy gate isn’t home yet,” she says.','She’s awake. “Your ceiling is boring,” she says. “Mine at home has a water stain that looks like a duck.”','Her slippers are under your chair. She has really moved in with you.','“Your neighbour burns the garlic every day,” she says. “Always at the same time. I don’t need a clock.”'],
 up:['She sits on the edge of the bed with her stick next to her, listening to the shop downstairs.','“Six cups since ten,” she says without turning round. “One of them was tea.” She heard it all from up here.','She bends her knee to show you. She goes as far as the doctor allowed, and then a bit more.'],
 nap:['She’s asleep. You sit down with her anyway.','Her eyes are closed. She breathes slowly and quietly.','She’s asleep with her mouth a little open. She’d hate to know that, so you won’t tell her.']};
export const MEAL={a:['Help me sit up first. I can’t eat lying down.','Help me up. I’m not going to eat lying down.','Is it hot? You try it first. No, a proper spoon.'],
 b:['Too thin. Okay, give me another spoon.','You hold the spoon like a pencil.','Wait. I haven’t swallowed the last one yet.','That spoon was too big! Do you think I’m your uncle?'],
 up:['I can do it myself. It’s my knee that’s bad, not my hands. Give me the bowl.','You carried it up fourteen steps and it’s still hot? You ran, right?','I eat, you talk. How is it downstairs today?'],
 z:['After a few spoons she stops. “You eat the rest,” she says. She watches until you’ve finished it.','“Who cooked this?” she asks. You did. “Then it’s good,” she says.','She finished it all and shows you the empty bowl. You’re both proud.'],
 no:['“Later,” she says. You cover the bowl with a plate and put it where she can reach it.']};
export const READ=['You read her the price of fish. “Robbers!” she says with her eyes closed.','You read her the weather: rain at four. She nods, as if she knew it already.','You read her a recipe and forget the onion. She waits until you finish. “And the onion?” she asks.','You read her the names of people who died. She knew two of them. “He never gave my chair back,” she says quietly.','You read her the sports page, a whole football match. At the end she asks who won. You’ve just read it.','You read her a letter in the paper. Somebody complains about noise. “Read it louder,” she says.'];
export const HAND=['You hold her hand. It’s warm and very light. After a while she’s the one holding yours.','She turns your hand over and looks at the lines. “You’ll have a long life,” she says.','You sit together under the fan. She hums a little, and you know the song.','Her thumb strokes the back of your hand, slowly, again and again.','She counts your fingers. All ten are there. She did the same on the day you were born.'];
export const STAY=['You sit there under the fan. She says a name in her sleep. It isn’t yours, but she says it kindly.','You put her hand back under the blanket. It comes out again and holds on to your sleeve.','The room is quiet. You hear the clock and her breathing. You become calm too.'];
export const STEPS=['She said ten steps. She walked twelve, because she wanted to reach the window.','At the window she waves to the tailor across the street. He waves back.','Halfway she stops and looks at the floor. “I know every board in this room,” she says. “This is the one that squeaks.”'];
export const NIGHT=['“You don’t have to come if you’re busy,” she says. Then she says, “But come.”','“Go now, before the rain and the traffic,” she says. She’s too shy to say how happy she was.','“Close the door,” she says. “Not all the way. Leave it a bit open.”',[c=>c.h>=19,'“Did you lock the back door?” she asks, nearly asleep. You say yes. Then you go and check, just to be sure.'],[c=>c.h>=19,'“Switch off the light,” she says. “No, leave it on.”'],[c=>c.h>=19,'“Remember to eat…” she says, and falls asleep before she finishes.']];
