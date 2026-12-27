// Clothes shops: try things on before you buy (the rail in js/wardrobe.js), and everything you buy hangs in your wardrobe and can be worn any day. The pieces themselves: js/closet.js.
import {stock,own,piece,fromName,made,clothesOf} from '../closet.js';
import {dressUp,mend,start,lookOf} from '../wardrobe.js';
let A=null;const KIND={clothes:'fashion',fabric:'fashion',shoes:'shoes',fashion:'fashion',sports:'fashion',department:'fashion',optical:'optical'};
const fitNow=()=>{const L=A.S.look;return L.fit?{...L.fit}:mend({...start(L.g||'f'),head:L.id||start(L.g||'f').head})};
const LAST=['The mirror agrees.','You walk out and look at yourself in every window on the way.','Somebody will ask where you bought it. You will say the price first.'];
// ---------- the fitting room of a shop ----------
export async function shop({n,kind='clothes',tier=1,seed}){if(A.busy||!A.openWear)return false;const S=A.S,f=fitNow(),list=stock(seed||n,f,{kind:KIND[kind]||'fashion',day:S.day,tier});if(!list.length){A.toast('Nothing here in your size today.');return false}
  const out=await A.openWear(false,{n,list,money:S.money,rm:A.rm});if(!out?.bought?.length)return false;const t=Math.round(out.bought.reduce((a,i)=>a+i.rm,0)*100)/100;if(t>S.money)return false;S.closet0??=clothesOf(f);
  for(const i of out.bought){own(S,i);A.more.each('bought',{n:piece(i.id).n,rm:i.rm,kind:'clothes',shop:n,held:1,later:1,closet:1})}A.apply({money:-t,mood:Math.min(12,4+3*out.bought.length)});A.pass(10+5*out.bought.length);A.Snd.good?.();A.toast(out.later?'Paid. It hangs in your wardrobe now: phone, Wardrobe.':LAST[(S.closet.length||0)%3]);A.save();return true}
// ---------- a piece from the bag, a parcel or an old save: on the body with its real cut ----------
export async function wearPiece(i,quiet){const S=A.S,p=piece(i.id),f=fitNow();if(!p||!made(p,f)){if(!quiet)A.toast(p?.s=='all'||p?.s=='head'?'It does not go with what you have on your head. You keep it.':'It is not cut for you. Somebody will be happy with it.');return false}
  S.closet0??=clothesOf(f);own(S,i);S.look=lookOf(dressUp(f,[i]),S.look.e);if(!quiet)await A.dress();return true}
export const pieceOf=(n,c)=>fromName(n,c);
function ask(a){const k=a.k,n=A.inside?.place?.n||A.inside?.name||A.inside?.n||{shoes:'KEDAI KASUT',fabric:'KEDAI KAIN'}[k]||'BUTIK';A.panel('fit', $t`<h2>${k=='shoes'?'Shoes':'Clothes'}</h2><p>Try things on in front of the mirror, or buy something from the counter for somebody else.</p><div class="row"><button class="go" id="ty">Try things on</button><button id="tn">The counter</button></div>`);A.$('ty').onclick=()=>{A.closePanel();shop({n:String(n),kind:k,seed:'s'+(A.inside?.seed??n)})};A.$('tn').onclick=()=>{A.closePanel();pass=1;try{A.act(a)}finally{pass=0}}}
let pass=0;
export default{name:'tryon',
  init(a){A=a;a.more.shopFit=shop;a.more.wearPiece=wearPiece;const S=a.S;
    // an old save: clothes that were worn out of the bag become real clothes in the wardrobe
    const B=S.more?.bag?.items;if(B)for(const it of [...B])if(it.at=='wear'){const c=a.more.hands?.spec?.(it)?.o,i=c&&(c.top!=null||c.bot!=null||c.shoe!=null||c.tud!=null)&&fromName(it.n,c.top??c.shoe??c.tud??c.bot);if(i&&made(piece(i.id),fitNow())){wearPiece(i,1);B.splice(B.indexOf(it),1);this.redo=1}}},
  tick(){if(this.redo&&A.P&&!A.busy){this.redo=0;A.dress()}},
  act(a){if(a.t=='food'&&!a.eat&&!pass&&!A.busy&&(a.k=='clothes'||a.k=='shoes'||a.k=='fabric'||a.fit)){ask(a);return true}return false},
  phone(){return''}};
