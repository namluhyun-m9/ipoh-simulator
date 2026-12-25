// What Lorong leaves behind in the three months. The seeds net_*_n are counted by js/more/net.js: posts, cats, known in the street, sold a word, said the truth about a gift, a storm. Format: js/road.js.
const ill=has=>has('hosp','home','above');
export default [
{id:'nt_gran1',t:'The fish man’s phone',at:'home',h:[8,21],day:[8,66],lane:'gran',who:'gran',when:(S,has)=>has('net_post_n')>=4,
 l:(S,has)=>[['gran','The fish man showed me you. On his phone. This small.'],['*',has('net_cat_n')?'She shows how small, with two fingers. The cat, she says, was smaller.':'She shows how small, with two fingers.'],['gran','He asked if you are famous. I said, the cup is still in the sink.']],
 c:[{t:'Show her on your own phone, slowly.',m:'warm',s:'net_gran',next:'nt_gran2',in:26,fx:{gran:4,mood:6},r:'She watches the whole of it with her face near the glass. Then she looks behind the phone, to see where it goes.'},
  {t:'“What did the fish man say?”',m:'playful',s:'net_gran',next:'nt_gran2',in:26,fx:{mood:4},r:'“That the light was good. Then he gave me the wrong fish.”'},
  {t:'Wash the cup.',m:'quiet',s:'net_cup',fx:{gran:3},r:'She dries it, which she never does. She puts it back in front of you, and pours.'}]},
{id:'nt_gran2',t:'One heart for everybody',at:'home',h:[8,21],day:[36,90],lane:'gran',who:'gran',when:(S,has)=>has('net_gran'),
 l:(S,has)=>ill(has)?[['*','The phone lies on the blanket. She pushes it to you with one finger.'],['gran',has('net_cat_n')?'The one with the cat. Again.':'The one where you walk. Again.'],['*','It’s eleven seconds long. You hold it for her. You hold it nine times.']]
  :[['gran','I pressed the heart. On you. On the next one also, so he isn’t sad.'],['*','She has given a heart to forty-one people, a curtain shop and a photo of a drain.']],
 c:[{t:'Look at it with her once more.',m:'warm',s:'net_grantwo',fx:{gran:4,mood:3},r:(S,has)=>ill(has)?'“That’s our road,” she says, and names the shops from left to right. Two of them are gone. You don’t say which.':'“That drain is behind the market,” she says. “Your grandfather fell into it. Twice.”'},
  {t:'“You don’t have to like everything.”',m:'blunt',r:'“They went out and took a photo,” she says. “It costs me nothing.”'},
  {t:'Film her hands.',when:(S,has)=>has('net_post_n')>=6,m:'quiet',s:'net_hands',fx:{gran:3},r:'She folds the cloth and pretends she doesn’t know. She folds it three times. It was already folded.'}]},
{id:'nt_blue',t:'Two cartons of blue',at:'street',h:[9,20],day:[14,84],lane:'friend',who:'wei',when:(S,has)=>has('net_soldblue_n'),
 l:()=>[['wei','My aunty bought two cartons of the blue thing. Because of you.'],['*','He has one can with him. He puts it on the wall between you, like evidence.']],
 c:[{t:'Open it and drink it. All of it.',m:'playful',s:'net_drank',fx:{wei:4,mood:-3},r:'He watches you to the last mouthful. “Okay,” he says. “Now we’re even. Your teeth are blue.”'},
  {t:'“I needed the money.”',m:'blunt',s:'net_needed',r:'“I know,” says Wei. “So does she. She’s got two cartons.”'},
  {t:'“I’ll buy them back from her.”',m:'warm',s:'net_bought',fx:{wei:7,money:-48},r:'She keeps one can. She says it’s good for the drain, and she writes that under your film.'}]},
{id:'nt_true',t:'Soap, he said',at:'street',h:[9,20],day:[14,84],lane:'friend',who:'devan',when:(S,has)=>has('net_trueblue_n'),
 l:()=>[['devan','You told them it’s bad. They sent you money and you told them it’s bad.'],['devan','My mother has asked me what else you know. She has a list. There’s a rice cooker on it.']],
 c:[{t:'Go through the list with her.',m:'warm',s:'net_list',fx:{devan:6,social:10},r:'It takes until the tea is cold. On four things you say “I don’t know”. Those are the four she underlines.'},
  {t:'“I only drank one can.”',m:'playful',fx:{devan:3,mood:4},r:'“That’s more than most people do before they talk,” he says.'}]},
{id:'nt_known',t:'The one beside you',at:'street',h:[10,21],day:[20,86],lane:'you',who:'aisyah',when:(S,has)=>has('net_known_n'),
 l:(S,has)=>[['aisyah','A girl in the queue asked me if I’m the one who’s sometimes at the edge of your films.'],['aisyah','The elbow, she said. I’m the elbow.'],...(has('net_cold_n')?[['aisyah','She also asked if you’re really like that. I said, like what. She went red.']]:[])],
 c:[{t:'“You can be in the middle.”',m:'warm',s:'net_middle',fx:{aisyah:5,mood:4},r:'“No, no,” she says. “The elbow has privacy.”'},
  {t:'“I can leave you out.”',m:'practical',s:'net_leftout',fx:{aisyah:3},r:'She thinks about it longer than you expected. “Out of the films,” she says. “Not out of the lunch.”'},
  {t:'Put the phone away for today.',m:'quiet',s:'net_away',fx:{aisyah:6,mood:6},r:'It’s an ordinary hour. You couldn’t tell anybody afterwards what was in it.'}]}];
