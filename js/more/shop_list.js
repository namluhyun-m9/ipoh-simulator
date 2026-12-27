// Pintu: what can be bought. All shops and names are invented; prices in RM as in Ipoh today.
// thing: n name, rm, by shop, from ipoh|kl|far, at where it goes in the room (f floor, t table, w wall, h hanger, r rug), m model (js/more/shop_things.js), x line of the shop, v what buyers write, can: what it can do later
export const GOODS={
 lamp:{n:'Reading lamp, brass neck',rm:35,by:'Bright Side Lights',from:'ipoh',at:'t',m:'lamp',x:'Warm light. Neck bends. So do we.',v:'Bright enough to see the dust.',can:'light'},
 fan:{n:'Standing fan, 3 speeds',rm:69,by:'Angin House',from:'kl',at:'f',m:'fan',x:'Speed 1: polite. Speed 3: papers fly.',v:'Sounds like a small plane. A kind one.',can:'fan'},
 fairy:{n:'Fairy lights, 5 m',rm:18,by:'Bright Side Lights',from:'far',at:'w',m:'fairy',x:'Fifty small bulbs.',v:'One bulb is dead. I named him Kevin.',can:'light'},
 chair:{n:'Rattan chair, natural',rm:128,by:'Old Weave',from:'kl',at:'f',m:'chair',x:'Handmade. See picture for size.',v:'Please read the size. I did not read the size.',can:'sit'},
 stool:{n:'Plastic stool, kopitiam red',rm:12,by:'Kinta Plastics',from:'ipoh',at:'f',m:'stool',x:'The real one.',v:'Uncle sat on it and approved.'},
 rug:{n:'Woven rug, 1.6 m',rm:58,by:'Old Weave',from:'kl',at:'r',m:'rug',x:'Soft on Monday feet.',v:'The cat took it. It was never mine.'},
 plant:{n:'Monstera in a clay pot',rm:32,by:'Tambun Green',from:'ipoh',at:'f',m:'plant',x:'Water on Sunday. Talk any day.',v:'Came with a snail. The snail is fine.'},
 cactus:{n:'Small cactus',rm:9,by:'Tambun Green',from:'ipoh',at:'t',m:'cactus',x:'Forgives you.',v:'Still alive. More than I can say of the others.'},
 teddy:{n:'Bear, 30 cm',rm:39,by:'Soft Corner',from:'kl',at:'t',m:'g:teddy:1.2:a9743f',x:'He listens.',v:'For my niece. My niece is thirty-four.'},
 speaker:{n:'Small speaker, loud heart',rm:59,by:'Volt & Sons',from:'kl',at:'t',m:'g:speaker:1.15:3b4a5e',x:'Eight hours on one charge.',v:'My neighbour also likes my songs now.',can:'music'},
 cooker:{n:'Rice cooker, 1 litre',rm:79,by:'Volt & Sons',from:'kl',at:'t',m:'g:ricecooker:1:e9e6dc',x:'One button. It knows.',v:'Better than my husband at rice.'},
 kettle:{n:'Kettle, 1.7 litres',rm:42,by:'Volt & Sons',from:'ipoh',at:'t',m:'g:kettle:1',x:'Boils in four minutes.',v:'Whistles a little out of tune.'},
 micro:{n:'Microwave, white',rm:219,by:'Volt & Sons',from:'kl',at:'t',m:'g:microwave:1',x:'The plate goes round.',v:'It beeps five times. We heard you the first time.'},
 mirror:{n:'Long mirror, oak frame',rm:55,by:'Old Weave',from:'kl',at:'w',m:'mirror',x:'Honest.',v:'Too honest.'},
 clock:{n:'Wall clock',rm:25,by:'Kinta Plastics',from:'ipoh',at:'w',m:'clock',x:'Ticks.',v:'It does tick.'},
 poster:{n:'Poster: the hills of Ipoh',rm:15,by:'Kertas Studio',from:'ipoh',at:'w',m:'poster',x:'Printed in Old Town, thick paper.',v:'My son in Perth cried. He says no.'},
 guitar:{n:'Guitar, first steps',rm:149,by:'Six Strings',from:'kl',at:'f',m:'guitar',x:'With a book of three chords.',v:'I know two chords. It is enough.',can:'strum'},
 mic:{n:'Karaoke microphone',rm:45,by:'Six Strings',from:'far',at:'t',m:'mic',x:'With echo.',v:'The echo is the best singer in the house.',can:'sing'},
 novels:{n:'Old novels, box of 5',rm:20,by:'Second Reading',from:'ipoh',at:'t',m:'g:books:1',x:'We choose. You read.',v:'One had a love letter in it, from 1983.'},
 phones:{n:'Headphones',rm:89,by:'Volt & Sons',from:'kl',at:'t',m:'g:headphones:1:2b2d32',x:'The world, off.',v:'Missed three calls from my mother. Five stars.'},
 racket:{n:'Mosquito racket',rm:18,by:'Kinta Plastics',from:'ipoh',at:'t',m:'racket',x:'Tak!',v:'The most fun you can have at 7 pm.',can:'zap'},
 tools:{n:'Toolbox, 32 pieces',rm:48,by:'Kinta Plastics',from:'ipoh',at:'f',m:'g:toolbox:1:b0392a',x:'Everything but the plan.',v:'31 pieces. I counted twice.'},
 ball:{n:'Football',rm:35,by:'Padang Sport',from:'ipoh',at:'f',m:'g:ball:1',x:'Pump not included.',v:'Now I need friends.'},
 robot:{n:'Tin robot',rm:39,by:'Soft Corner',from:'far',at:'t',m:'g:robot:1.2',x:'Collectors only.',v:'It is a toy. I am forty. Leave me.'},
 case:{n:'Suitcase, cabin size',rm:119,by:'Padang Sport',from:'kl',at:'f',m:'g:suitcase:1',x:'Four wheels, one lock.',v:'For going away. Also for coming back.'},
 towels:{n:'Towels, set of 2',rm:28,by:'Soft Corner',from:'kl',at:'t',m:'g:towels:1:3f6f68',x:'Thick.',v:'They dry. What do you want me to say.'},
 tee:{n:'T-shirt “Ipoh 2027”',rm:29,by:'Baju Lab',from:'ipoh',at:'h',m:'g:tee:1:2f7f86',x:'Cotton. The year is right on the front.',v:'Shrinks one size. Like my will.',can:'wear',fit:{f:'f_c7',m:'m_c2',top:0x2f7f86}},
 shirt:{n:'Linen shirt, sand',rm:55,by:'Baju Lab',from:'kl',at:'h',m:'g:shirt:1:d9c39a',x:'For the heat.',v:'Wore it to a wedding. Not mine.',can:'wear',fit:{f:'f_c5',m:'m_i3',top:0xd9c39a}},
 batik:{n:'Batik shirt, sea blue',rm:78,by:'Baju Lab',from:'kl',at:'h',m:'g:shirt:1:34506e',x:'Thursdays, weddings, Sundays.',v:'My boss asked where from. I said Penang.',can:'wear',fit:{f:'f_c5',m:'m_i4',top:0x34506e,dots:0xe3c46a,kind:4}},
 hood:{n:'Jacket for cold cinemas',rm:69,by:'Baju Lab',from:'kl',at:'h',m:'g:shirt:1:6a4a94',x:'You know which hall.',v:'Finally I saw the end of a film.',can:'wear',fit:{f:'f_i3',m:'m_i1',top:0x6a4a94}},
 // big things: a lorry brings them, the two men of js/more/furn_visit.js ask where; from then on they are furniture. m: 'fu:' and the id in js/more/furn_list.js
 desk:{n:'Desk, oak look',rm:219,by:'Meja Direct',from:'lorry',at:'f',m:'fu:desk',x:'1.10 m. Measure your wall. Then measure again.',v:'Good desk. I now know exactly what I am not doing.'},
 swivel:{n:'Swivel chair',rm:169,by:'Meja Direct',from:'lorry',at:'f',m:'fu:swivel',x:'Up, down, round.',v:'My daughter spun for an hour. Then me.'},
 bookcase:{n:'Bookshelf, white',rm:129,by:'Meja Direct',from:'lorry',at:'f',m:'fu:bookcase',x:'Screw it to the wall.',v:'Nine screws left over. I sleep in the other room.'},
 springs:{n:'Spring mattress, single',rm:329,by:'Meja Direct',from:'lorry',at:'f',m:'fu:springs',x:'It comes flat, not rolled.',v:'First night: ten hours. I missed a wedding.'},
 // small things that wait beside the till on a sale night
 socks:{n:'Socks, 3 pairs',rm:6,by:'Kinta Plastics',from:'ipoh',at:'t',m:'socks',x:'One will vanish. That is why three.',v:'Now two and a half.',small:1},
 ties:{n:'Cable ties, 20',rm:3.9,by:'Kinta Plastics',from:'ipoh',at:'t',m:'ties',x:'For cables, and for life.',v:'Everything in my house is tied now.',small:1},
 mug:{n:'Mug',rm:8,by:'Soft Corner',from:'ipoh',at:'t',m:'g:mug:1:f2efe6',x:'Holds kopi.',v:'Holds kopi.',small:1},
 duck:{n:'Rubber duck',rm:5,by:'Soft Corner',from:'far',at:'t',m:'duck',x:'Floats. Judges.',v:'He knows.',small:1}};
export const FROM={ipoh:['Ipoh, today or tomorrow',4],kl:['KL, 1 to 2 days',6],far:['far away, 4 to 6 days',3],lorry:['Ipoh, by lorry to your room',60]};
// what came instead. k: how it is wrong, m: another model, sc: size
export const WRONG=[
 {k:'mini',if:g=>'fr'.includes(g.at)||['lamp','guitar','mirror','kettle','cooker','micro'].includes(g.m),sc:.17,n:g=>$c([0,", for a doll’s house"],g.n.split(',')[0]),t:'Twelve centimetres. The picture had no ruler in it.'},
 {k:'year',if:g=>g.at=='h',n:g=>'Shirt “Ipoh 2072”',t:'The year on the front is 2072. You are early.'},
 {k:'ties',m:'tiesbig',sc:1,n:()=>'Cable ties, 1 kg',t:'One kilogram of cable ties. About eight hundred.'},
 {k:'big',if:g=>['teddy','duck','cactus','mug'].some(i=>GOODS[i]===g),sc:3.2,n:g=>$c([0,", giant"],g.n.split(',')[0]),t:'It is as tall as the table. It needs its own chair.'},
 {k:'goat',m:'goat',sc:1,n:()=>'Sign: BEWARE OF GOAT',t:'A metal sign. Somewhere, somebody with a goat has your order.'},
 {k:'shoe',m:'shoe',sc:1,n:()=>'One left shoe',t:'One shoe. Left. Size 47.'}];
// food: n, rm, u (one piece is), d days it keeps in the fridge, cold 1 must be cold, dry 1 cupboard, m model, leaf 1: dear after rain, alt: what the picker takes instead, eat: [makan, energy, mood] raw
export const FOOD={
 kangkung:{n:'Kangkung',rm:2.5,u:'bunch',d:3,cold:1,m:'leaf:3f7a34',leaf:1,alt:'sayur'},sayur:{n:'Sayur manis',rm:2.8,u:'bunch',d:3,cold:1,m:'leaf:2f6a3c',leaf:1,alt:'sawi'},sawi:{n:'Sawi',rm:3,u:'bunch',d:4,cold:1,m:'g:greens',leaf:1,alt:'cabbage'},cabbage:{n:'Cabbage',rm:4.5,u:'head',d:12,cold:1,m:'g:cabbage',alt:'sawi'},
 tauge:{n:'Bean sprouts, Ipoh',rm:1.5,u:'bag',d:2,cold:1,m:'sprouts',alt:'cabbage'},tomato:{n:'Tomatoes',rm:3.5,u:'4',d:7,cold:1,m:'g:tomatoes:.7',leaf:1,alt:'carrot'},carrot:{n:'Carrots',rm:3,u:'3',d:14,cold:1,m:'g:carrots:.7',alt:'potato'},potato:{n:'Potatoes',rm:4,u:'5',d:21,m:'potato',dry:1,alt:'carrot'},
 onion:{n:'Onions and garlic',rm:3.5,u:'net',d:25,m:'onion',dry:1},chilli:{n:'Red chillies',rm:2.5,u:'handful',d:8,cold:1,m:'g:chillies',alt:null},egg:{n:'Eggs',rm:4.5,u:'10',d:18,cold:1,m:'g:eggs',k:5,alt:null},tofu:{n:'Tofu',rm:2.2,u:'2',d:4,cold:1,m:'tofu',alt:'egg'},
 chicken:{n:'Chicken, half',rm:11,u:'half',d:3,cold:1,m:'tray:e8b8a0',alt:'tofu',meat:1},fish:{n:'Ikan kembung',rm:9,u:'3',d:2,cold:1,m:'fish',alt:'prawn',meat:1},prawn:{n:'Prawns',rm:16,u:'300 g',d:2,cold:1,m:'tray:e89a78',alt:'fish',meat:1},
 rice:{n:'Rice, 5 kg',rm:19.9,u:'bag',d:200,dry:1,m:'g:rice:.72',k:10},teow:{n:'Kuey teow, fresh',rm:2.5,u:'pack',d:3,cold:1,m:'g:noodles',alt:'instant'},instant:{n:'Instant noodles',rm:5,u:'5',d:150,dry:1,m:'g:noodles',k:5,alt:'teow'},
 milk:{n:'Fresh milk, 1 l',rm:8.5,u:'bottle',d:6,cold:1,m:'g:milk',eat:[8,6,2],k:4,alt:null},bread:{n:'Bread',rm:3.8,u:'loaf',d:5,dry:1,m:'g:loaf',eat:[10,4,1],k:4,alt:'instant'},kaya:{n:'Kaya, home style',rm:7,u:'jar',d:40,cold:1,m:'g:jar',k:6,alt:null},santan:{n:'Santan',rm:3.5,u:'box',d:10,cold:1,m:'box:f2ede2:4f8a5a',alt:'milk'},
 oil:{n:'Oil, sauce and salt',rm:12,u:'set',d:200,dry:1,m:'g:oil',k:14},banana:{n:'Bananas',rm:4,u:'comb',d:4,dry:1,m:'g:bananas',eat:[9,8,2],k:4,alt:'orange'},orange:{n:'Oranges',rm:7,u:'5',d:16,cold:1,m:'g:oranges:.8',eat:[6,8,3],k:5,alt:'banana'},pomelo:{n:'Pomelo, Tambun',rm:13,u:'1',d:20,cold:1,m:'g:pomelo',eat:[14,10,7],k:2,alt:'orange'},
 durian:{n:'Durian',rm:34,u:'1.5 kg',d:3,cold:1,m:'g:durian',eat:[30,12,14],k:2,alt:null,months:[1,6,7,8,12]},ice:{n:'Ice cream, coconut',rm:12,u:'tub',d:60,cold:1,m:'box:f4efe2:e0b23c',eat:[8,2,10],k:4,alt:null}};
// need: every part must be there (a|b = one of them). steps in js/more/shop_cook.js: chop crack fry stir pour salt boil. fx: makan, energy, mood; t minutes
export const DISH={
 rice:{n:'Fried rice, the usual',need:['rice','egg','onion'],plus:['chilli','carrot','prawn','sawi'],steps:['chop','crack','fry','stir','salt'],fx:[46,12,9],t:25,c:0xe6cf96},
 teow:{n:'Fried kuey teow with bean sprouts',need:['teow','tauge','egg'],plus:['prawn','chilli'],steps:['crack','fry','stir','salt'],fx:[48,12,11],t:18,c:0xb98a58},
 green:{n:'Greens with chilli, and rice',need:['kangkung|sayur|sawi|cabbage','chilli','rice'],plus:['tofu'],steps:['chop','fry','stir','salt'],fx:[38,14,8],t:20,c:0x3f7a34},
 tomato:{n:'Tomato and egg on rice',need:['tomato','egg','rice'],plus:['onion'],steps:['chop','crack','fry','salt'],fx:[40,12,9],t:20,c:0xd8542a},
 curry:{n:'Chicken curry with potatoes',need:['chicken','potato','santan','onion'],plus:['chilli','bread','rice'],steps:['chop','fry','pour','stir','salt'],fx:[60,16,16],t:55,c:0xc8702a},
 fish:{n:'Fried kembung with rice',need:['fish','rice'],plus:['chilli','kangkung'],steps:['chop','salt','fry'],fx:[46,16,10],t:25,c:0xa87a4a},
 tofu:{n:'Tofu and bean sprouts',need:['tofu','tauge'],plus:['onion','chilli','rice'],steps:['chop','fry','stir'],fx:[32,12,6],t:15,c:0xeadfc0},
 instant:{n:'Instant noodles, dressed up',need:['instant'],plus:['egg','sawi','tauge','prawn'],steps:['pour','boil','crack'],fx:[30,6,6],t:10,c:0xe0b050},
 toast:{n:'Kaya toast, eggs beside',need:['bread','kaya'],plus:['egg'],steps:['fry','crack'],fx:[26,10,8],t:8,c:0xa8743a}};
export const RIDER={faiz:{n:'Faiz',l:{g:'m',e:'m',a:'y',outfit:'tee',variant:2,hair:1},col:0xd05a12,hi:['Hello! Parcel!','Boss! Pintu!'],small:['Forty-one parcels today. You are number seventeen.','My phone says I walked 14 km. The motorcycle did not count.'],wet:'The parcel is dry. I am the bag now.',kind:['Eh, you gave me a drink that day. I remember.','House with the cold drink! I told my wife about you.']},
 lina:{n:'Kak Lina',l:{id:'f_m1',g:'f',e:'m',a:'m',outfit:'kurung',cloth:0x34506e,tud:0x35424d},col:0x2f6f8a,hi:['Hello, parcel!','Pintu! Anybody home?'],small:['No gate! I love a house with no gate.','I know your street by the shoes at the doors.'],wet:'Rain at four. Every day I say I will buy a better coat.',kind:['You again! Last time’s drink saved me.','I came here first today. Don’t tell the others.']},
 raja:{n:'Uncle Raja',l:{g:'m',e:'i',a:'o',outfit:'shirt'},col:0x4a7a3a,hi:['Parcel, my friend!','Hello hello! Somebody’s birthday?'],small:['Twenty-eight years a clerk. Now I ride. My back prefers this.','What is inside? No, don’t say. I like to guess.'],wet:'At my age rain is only water, and water is only late.',kind:['The good house. My wife asked: who gives you drinks? I said, the good house.','I kept your parcel on top, away from the rice cookers.']}};
export const AUNTY={n:'Aunty Poh Choo',l:{id:'f_co',g:'f',e:'c',a:'o',variant:4}},PICK={n:'Shima',at:'Fresh Lane Mart'};
