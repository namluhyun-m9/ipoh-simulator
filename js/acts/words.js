// What people say when they see you do something, and what the phone says back. y m o = age, c m i = community; '' = anyone
export const SEE={
  wave:['Oh! Hello, hello.','Do I know you? Never mind. Hello.','Eh, long time no see. Is it you?',['o','Morning, morning. Eaten already?'],['c','Hello ah. Eat already or not?'],['m','Hai! Dari mana?'],['i','Vanakkam! All good?']],
  clap:['What are we clapping for? Never mind, I join.','Wah, who won?',['o','In my time we clapped for the national anthem only.']],
  dance:['Eh, not bad, not bad.','Ipoh got talent, this one.','My knees hurt just looking.',['y','Wait, wait, let me record.'],['o','We danced like this at the Celestial. Better, actually.'],['m','Amboi, sedapnya menari!'],['c','Wah, so happy. Strike 4D ah?'],['i','Super da! Turn, turn!']],
  sing:['I know this song. I think.','Louder. The back cannot hear.','Bathroom singer, promoted to the street.',['o','My late husband sang that one. Also not so well.'],['y','Karaoke is that way, boss.'],['m','Sedap juga suara dia.']],
  photo:['Wait, my hair, my hair.','One more, one more, I closed my eyes.','Send to me also, ya.',['o','Why you take picture of that? It is always there.'],['y','Portrait mode, please.']],
  selfie:['Move a bit, the sign is behind you. Nice.','Everybody say cheese. Say kaya.'],
  exercise:['Wah, so hardworking. I will start tomorrow.','Five more! Don’t look at me, you do.',['o','Good, good. Sweat first, then curry mee.'],['y','What app are you using?']],
  stretch:['Aiyo, I heard that bone from here.','Slept wrong, is it?'],
  squat:['Waiting for bus, ah?','Now that is the correct way to rest.'],
  litter:['Thank you, ah. Not many people do that.','See? Somebody raised this one properly.',['o','Good. My mother would give you a kuih for that.'],['m','Bagus. Semoga murah rezeki.']],
  can:['Goal!','Oi, my car is there, ah.','Harimau Malaya, sign this one up.'],
  cat:['That one owns this street, you know.','She bites only the landlord.','Careful, now you must feed her until you die.'],
  birds:['Now they will tell all their cousins.','My car is parked under that tree. Just saying.'],
  climb:['Careful, careful. Your grandmother knows I saw this.','Oi, that wall is older than you.'],
  noise:['Not here, ah. People are praying.','Softly, please. Just until they finish.'],
  phone:['Ask your grandmother if she needs onions.'],
  look:['Lost something?']};
export const FAR={sit:'You sit. The street goes on without you for a while.',ground:'The ground is warm. Somebody’s radio is on.',lean:'The wall still has the heat of the day in it.',rail:'You put your arms on it, and look.'};
// calls: [who (me = the player), words]; {n} = the name of the player
export const CALLS={
  gran:[[['gran','Hello? Who is this?'],['me','It’s me.'],['gran','I know it is you. I was testing. You ate?'],['me','I ate.'],['gran','You are lying. There is soup. Come.']],
    [['gran','Why you call? Something happened?'],['me','Nothing happened. I just called.'],['gran','Oh.'],['gran','Then talk. The kettle is slow today.'],['me','I walked past the old cinema.'],['gran','Your grandfather proposed there. During the advertisements.']],
    [['me','You need anything from the market?'],['gran','Bean sprouts. Fat ones. And not from the thin man.'],['me','Why not from him?'],['gran','He knows why.']]],
  wei:[[['wei','Eh, {n}! Speak fast, the machine is screaming.'],['me','How is the café?'],['wei','One customer. He is asking for the wifi password.'],['me','So, busy.'],['wei','Very. Come and be number two.']],
    [['me','You awake?'],['wei','I own a café. I am never not awake.'],['wei','Later you come, I made something with pomelo. Be honest. But kind.']]],
  aisyah:[[['aisyah','Hi! I’m between two groups. One is fighting about sunscreen.'],['me','Which side are you on?'],['aisyah','Shade. Always the side of shade.'],['me','See you later?'],['aisyah','If I survive the cave stairs.']],
    [['aisyah','Quick question. Birch clock tower. The dates.'],['me','Built 1909.'],['aisyah','Good. A tourist just told me 1990. Very confident man.']]],
  devan:[[['devan','Boss! I am under a car. Talk to my shoes.'],['me','How is the car?'],['devan','Sad. But I am patient with it.'],['me','You are a doctor.'],['devan','Doctors go home at five.']],
    [['me','Free tonight?'],['devan','Football first. Then satay. Then regret.'],['me','I’ll come for the satay.'],['devan','Wise.']]],
  carmen:[[['carmen','Carmen speaking. Oh, it’s you. Good, I was about to shout at a printer.'],['me','Shout first, I’ll wait.'],['carmen','…'],['carmen','Done. It is printing. Fear works.']]],
  '':[[['me','Hello?'],['*','The number you have dialled is thinking about it.'],['me','Never mind. I’ll try later.']]]};
// a longer look at ordinary things
export const LOOK=[[/kopi|coffee|cafe/,'The menu has been painted over twice. The old prices still show through, like a sigh.'],[/restaurant|food|eatery/,'The plastic chairs have a repair made with wire. It will outlive the restaurant.'],[/hair|salon|barber|beauty/,'The poster shows a haircut from 1996. It can still be ordered.'],[/pharm|clinic|medic|dental/,'A weighing machine by the door. Twenty sen to hear the truth.'],[/bank|finance/,'The guard is reading the back page of the paper. He turns it when you look.'],[/hardware|repair|tool/,'Every screw in the world is in there, in biscuit tins, in an order one man knows.'],[/cloth|textile|tailor|fashion/,'Bolts of cloth up to the ceiling. The best one is always at the very top.'],[/worship|temple|mosque|church/,'Shoes in pairs by the step, all sizes, all pointing home.'],[/school/,'Someone wrote a name on the wall and someone else painted over it, neatly.'],[/./,'The letters on the sign are hand-made. If you look long enough, the third one is a little crooked.']];
export const SKY=['The hills are bluer than you remembered. Or you are further away.','A cloud is sitting on the limestone like a hat.','Five storeys of windows, and one of them has a plant that is doing very well.','A cable, a bird, a second bird. Then nobody.'];
