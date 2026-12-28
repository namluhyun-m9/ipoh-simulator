// THE MAIN STORY AS MISSIONS. Plain data, imports nothing. js/more/quest.js leads through it.
// Key = a node of STORY (js/content.js: a1, b2 ..) or a great moment (js/road/moments.js: call, cup ..). The scene itself stays where it was written; here stands how the player is led to it and what there is to do.
// {ch chapter, t name, why one line that says why it matters, pre:[steps before the scene], post:[steps after it], did: one line when it is finished}. Every text may be a function of (S,has).
// A step: {k, tx what to do now, ..}
//  do    at:[[x,z],..] or a word of PLACE; v the word on the key; who:[ids of CAST or persons.js] stand there; say:[what they answer]; give: a thing handed over; pose, sec
//  go    at, r: be there
//  find  who, at:[three places], wrong:[what people say at the wrong ones]; the scene of this mission is then played where the person is
//  walk  who, to, say:[..] bring somebody somewhere, on foot or in your car
//  shift one shift at your job · eat: eat something, anywhere
export const CH=['','Coming home','Thirty days','Your answer','Friends','Popo','After Popo'];
const near={shop:[517,122]};
const STREET=[[498,150],[540,86],[474.5,188.5]],MARKET=[[988.9,87],[1002,78],[966,84]],LANE=[540,110],CINEMA=[778.6,-46],STATION=[95,34];
// the turning points, shown as such (js/more/quest.js): 2 = the answer decides something later (endings, who is there, where you live), 1 = a great moment, whatever you answer
export const BIG={cup:2,a3:2,a4:2,b2:2,c3:2,d1:2,e2:2,k5:1,stove:1,f1:2,idea:2,paper:2,lost:1,ill:2,who:1,gran_goes:1,af_go:2};
export const LIST={
// ---------- 1 ----------
a1:{ch:1,t:'Meet {gran}',why:'Your grandmother fell in her kitchen, and your parents can’t get leave. So you came home to look after her for three months.',did:'You’re home. {gran} says she doesn’t need help. She does.'},
call:{ch:1,t:'A message from Mum',why:'Your mother wants to know if you can stay until April.',did:'You’re staying until Cheng Beng, on 5 April.'},
cup:{ch:1,t:'Learn to make her coffee',why:'{gran}’s hand is weak now. If you can make the coffee, the shop can stay open.',did:'Three neighbours have tasted your coffee. They’ll be back.',
 post:[{k:'do',tx:'Take a coffee to three neighbours',v:'Give the coffee',at:STREET,who:['manjit','lan','rashid'],give:'White coffee',say:['From your grandmother’s shop? Good. We were worried it would close.','You made this? A little sweet. I’ll drink it every day.','Tell her we’re happy the shop is open again.']}]},
a2:{ch:1,t:'Wei Han’s new café',why:'Wei Han is your best friend from school. He has an idea for your grandmother’s shop.',did:'You and Wei Han are in touch again.'},
job:{ch:1,t:'How much do you want to work?',why:'You need money, but the shop needs you too. Decide how to spend your days.',did:(S,h)=>h('help')?'The shop runs better with two people.':'First pay. You can work again on any day, and it’s up to you.',
 post:(S,has)=>has('help')?[{k:'do',tx:'Help {gran} open the shop: three things',v:['Put out the chairs','Carry the eggs','Wipe the sign'],at:[[512,131],[522,128],[509,126]],sec:2.6,pose:'work'}]:[{k:'shift',tx:'Work your first shift'}]},
table:{ch:1,t:'Lunch in town',why:'You haven’t eaten in town since you came back. Have lunch, and see who’s still here.',pre:[{k:'eat',tx:'Have lunch at any food place, before 4 in the afternoon'}],did:'You know one more person in Ipoh.'},
// ---------- 2 ----------
a3:{ch:2,t:'The woman in the grey skirt',why:'Somebody wants to buy the building that {gran}’s shop is in. Find out what she wants.',did:'You have thirty days to give Carmen an answer.'},
a4:{ch:2,t:'Tell {gran}',why:'The building with her shop in it is being sold. She has to know.',did:'Three friends started this shop together in 1957. Now you know what to do next.'},
b1:{ch:2,t:'Find Pak Din',why:'He is one of the three friends of 1957. He may still have the paper that protects the shop.',did:'Pak Din hid his copy at Gunung Lang.'},
b2:{ch:2,t:'Look for the paper of 1957',why:'Pak Din hid his copy in an old boat shed by the lake.',did:'You have the paper. It has all three signatures.'},
b3:{ch:2,t:'Bring two old friends together',why:'Pak Din and {gran} haven’t spoken for sixty years. He’s outside her shop and doesn’t dare to go in.',did:'They’re talking again.'},
b4:{ch:2,t:'Show Carmen the paper',why:'The paper says that nobody may sell unless all three families agree. Carmen has to see it.',did:'Carmen can’t simply buy the shop now.'},
c1:{ch:2,t:'Plan one evening with Wei Han',why:'If many customers come, Carmen will see that the shop can earn money.',did:'The plan is ready. Now you need tables.',
 post:[{k:'do',tx:'Ask three people on Concubine Lane to lend you tables',v:'Ask for a table',at:[[535.8,98],[528.4,120.6],[548,128]],who:['kiew','rashid','fen'],say:['For {gran}’s coffee? Take two.','Take it. But bring it back in one piece.','Only if I get the first cup.']}]},
c3:{ch:2,t:'Saturday evening',why:'Tonight you show that people still want {gran}’s coffee.',did:'The lane was full, and Carmen saw it.'},
c2:{ch:2,t:'Wei Han has news',why:'A big company from KL wants to buy the name of the shop.',did:'You’ve decided about the shop’s name.'},
c4:{ch:2,t:'Show Carmen your numbers',why:'You have to prove that the shop earns enough to pay the rent and repair the roof.',did:'Carmen has your numbers. She took them seriously.'},
d1:{ch:2,t:'Talk to nurse Aisyah',why:'{gran}’s knee is worse than she says. Aisyah knows the truth.',did:'{gran} needs an operation. You’ll have to run the shop.'},
d3:{ch:2,t:'Pack her hospital bag',why:'She goes to hospital for two nights, and she doesn’t want to.',did:'The bag is ready.'},
d2:{ch:2,t:'Wait during the operation',why:'{gran} is being operated on tonight. Don’t let her wake up alone.',did:'The operation went well.'},
d4:{ch:2,t:'Visit {gran} upstairs',why:'She’s back home, but she has to stay in bed. See how she is.',did:'She’s getting better.'},
e1:{ch:2,t:'Talk to Devan about Singapore',why:'You’re thinking of a job in Singapore. Devan is going there too, and he has worked out the money.',did:'Now you know what you would pay, and what you would give up, if you go to Singapore.'},
e3:{ch:2,t:'Tell {gran} you may leave',why:'She should hear it from you, not from the neighbours.',did:'She knows.'},
e2:{ch:2,t:'Devan leaves at 5:40',why:'Your friend takes the first train. Go and say goodbye, or go with him.',did:'The train has left.'},
e4:{ch:2,t:'Supper with Devan',why:'He’s back for one weekend and wants to eat everything he has missed.',did:'You know what you miss when you’re away.'},
k1:{ch:2,t:'Find the third friend',why:'Three friends started the shop. The third one had a radio shop on Jalan Sultan Yusuf.',did:'He died four years ago. His daughter keeps his shop, and an old radio with one part missing.'},
k2:{ch:2,t:'Ask Pak Din about the radio',why:'The three friends stopped talking because of a radio. Pak Din knows why.',did:'Pak Din took one small part out of the radio, sixty years ago.'},
k3:{ch:2,t:'Get the missing part',why:'Pak Din hid it in the old boat shed at Gunung Lang.',did:'You have the missing part.'},
k4:{ch:2,t:'Repair the radio',why:'If the radio plays again, the quarrel can end.',did:'The radio plays again.'},
k5:{ch:2,t:'Three families at one table',why:'Two old friends, and the daughter of the third. After more than sixty years they sit together tonight.',did:'All three families want to keep the shop.'},
stove:{ch:2,t:'Something is burning',why:'There’s a smell of burning from {gran}’s kitchen. Go there now.',did:'{gran} forgets things. From now on you’ll have to watch the stove.',
 post:[{k:'do',tx:'Close the gas tap behind the shop',v:'Close the gas tap',at:[[507,121]],sec:2.4,pose:'work'}]},
ny:{ch:2,t:'New Year’s Eve dinner',why:'{gran} is cooking for eight people. Her hand hurts, so you do the shopping.',did:'A good dinner. She laughed a lot.',
 pre:[{k:'do',tx:'Buy three things at the market: fish, oranges, red packets',v:['Buy the fish','Buy the oranges','Buy the red packets'],at:MARKET,who:['ani','sarina','kiew'],say:['The biggest one, for your grandmother. Happy New Year!','Sweet ones. Take two more, for luck.','Red packets? Married already? No? Then you’re still getting them.']}]},
// ---------- 3 ----------
g1:{ch:3,t:'The night before your answer',why:'Tomorrow Carmen wants her answer. {gran} can’t sleep.',did:'Tomorrow you decide.'},
f1:{ch:3,t:'Give Carmen your answer',why:'The thirty days are over. You decide what happens to the shop.',did:'You’ve decided what happens to the shop.'},
// ---------- 4 ----------
idea:{ch:4,t:'Marcus wants to open a shop',why:'You know Marcus from school. He wants you as his partner. Can you trust him?',did:(S,h)=>h('no')?'You said no.':'You’ve seen the place. It could work.',
 post:(S,has)=>has('no')?[]:[{k:'do',tx:'Look at the empty shop near Concubine Lane',v:'Look through the window',at:[[549.2,112.9]],sec:2.4}]},
waiter:{ch:4,t:'Watch how Marcus behaves',why:'Before you give him money, find out what kind of person he is.',did:'You know Marcus a little better now.'},
paper:{ch:4,t:'Read the contract',why:'Marcus wants you to sign today. Read it first: is your name in it?',did:'You’ve given Marcus your answer about the contract.'},
shut:{ch:4,t:'Opening day',why:'Today Marcus’s shop should open. Go and see if he kept his word.',did:'Now you know who Marcus is.'},
kl:{ch:4,t:'A job offer from Kuala Lumpur',why:'A company in KL offers you almost double the pay. They need an answer this week.',did:'You’ve given them your answer.'},
raya:{ch:4,t:'Pak Din’s open house',why:'It’s Hari Raya. Pak Din invites everybody for lunch.',did:'You ate too much. Everybody did.',pre:[{k:'do',tx:'Buy a box of biscuits to bring along',v:'Buy biscuits',at:[MARKET[0]],who:['zai'],say:['For an open house? Take the pineapple tarts. Selamat Hari Raya!']}]},
// ---------- 5 ----------
name:{ch:5,t:'{gran} calls you by the wrong name',why:'She’s getting confused. Go and see her.',did:'You know now that she’s ill.'},
sat:{ch:5,t:'Two plans on one Saturday',why:'{gran} has to see the heart doctor. Your friends want to go out. You can’t do both.',did:'You made your choice, and Saturday is over.'},
lost:{ch:5,t:'{gran} is missing',why:'The shop door is open and she isn’t there. She didn’t take her phone. Find her!',did:'She’s safe at home.',
 pre:[{k:'find',who:'gran',tx:'Look for {gran}',at:[[988.9,87],CINEMA,STATION],n:['the market','the old cinema','the railway station'],wrong:['Your grandmother? She was here a while ago. She bought nothing.','An old lady with a small purse? She walked on.']}],
 post:[{k:'walk',who:'gran',tx:'Bring {gran} home',to:near.shop,say:['Did I lock the door?','Your grandfather always came late. Always.','You walk too fast.','I know this road. I’ve walked it for seventy years.']}]},
ill:{ch:5,t:'She can’t get up',why:'Nurse Aisyah is with her. It’s her heart. You have to decide where {gran} should stay.',did:'You’re with her. That’s the most important thing.',
 post:[{k:'go',tx:(S,has)=>has('hosp')?'Go to her at the hospital':has('home')?'Go home. She’s at your place now':'Go to her. She’s in her room above the shop',at:(S,has)=>has('hosp')?'clinic':has('home')?'home':'shop',r:14}]},
who:{ch:5,t:'Sit with {gran}',why:'She’s very weak. The people who love her are coming tonight.',did:'It was a good evening.'},
gran_goes:{ch:5,t:'Goodbye, {gran}',why:'She died early this morning, in her sleep. Your family is at the shop.',did:'The whole street came.',
 post:[{k:'do',tx:'Put out chairs for the people who come',v:'Put out a chair',at:[[512,131],[522,128],[509,137]],sec:2.2,pose:'work'}]},
last:{ch:5,t:'Cheng Beng',why:'The day to visit the graves. Your whole family is here.',did:'Goodbye, {gran}.',pre:[{k:'do',tx:'Put the broom and the flowers in the car',v:['Carry the broom','Carry the flowers'],at:[[512,131],[522,128]],sec:2}]},
// ---------- 6 ----------
af_room:{ch:6,t:'Her room',why:'Your mother can’t do it alone. Help her to clear {gran}’s room.',did:'You kept one thing of hers.'},
af_love:{ch:6,t:'What about the two of you?',why:'The three months are over. You have to talk about what comes next.',did:'You’ve talked about it.'},
af_go:{ch:6,t:'Stay or go?',why:'You’re free to decide now: Ipoh, another city, or another country.',did:'You’ve decided.'},
af_where:{ch:6,t:'Which country?',why:'You want to live abroad. Now choose where.',did:'You know where you’re going.'},
af_bye:{ch:6,t:'A new beginning',why:'Before your new life begins, say goodbye to the people who helped you.',did:'A new chapter begins.',
 pre:[{k:'do',tx:'Say goodbye to three people in Old Town',v:'Say goodbye',at:STREET,who:['yoon','lan','musa'],say:['Ring us sometimes. Old people like that.','Your grandmother talked about you every day. Did you know?','Whatever you do, eat properly.']}]}
};
export const ORDER=Object.keys(LIST);
