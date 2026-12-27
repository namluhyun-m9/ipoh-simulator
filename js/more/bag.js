// The bag: a panel with everything that is yours, with a picture of each thing. Take out, eat, wear, give, put down, throw away. Things that are worn are shown on the body and stay after a reload.
import * as T from 'three';
import * as PP from '../people.js';
import {thing,make,shot} from './things.js';
import {wearPiece,pieceOf} from './tryon.js';
let A=null,K=null;const V=(...a)=>new T.Vector3(...a),{PI,hypot,max}=Math,q1=new T.Quaternion(),q2=new T.Quaternion(),ONE=V(1,1,1),Y_=V(0,1,0);
const items=()=>A.S.more.bag.items,esc=t=>A.esc(t);

// ---------- worn things ----------
// where it sits: writes the matrix from the bones after the body has moved
const ON={
  eyes(P,q,w){const N=P.N,h=N.Bip01_Head;h.updateWorldMatrix(true,true);const a=N.Bip01_LEyeBlinkTop,b=N.Bip01_REyeBlinkTop,p=a&&b?V().setFromMatrixPosition(a.matrixWorld).add(V().setFromMatrixPosition(b.matrixWorld)).multiplyScalar(.5):V().setFromMatrixPosition(h.matrixWorld).add(V(0,.09,.1).applyQuaternion(q)),up=V().setFromMatrixColumn(h.matrixWorld,0).normalize(),f=V().setFromMatrixColumn(h.matrixWorld,1).normalize(),fw=V(0,0,1).applyQuaternion(q);if(f.dot(fw)<0)f.negate();if(Math.abs(f.dot(fw))<.4){f.copy(fw);up.set(0,1,0)}const x=V().crossVectors(up,f).normalize();q1.setFromRotationMatrix(new T.Matrix4().makeBasis(x,V().crossVectors(f,x),f));p.addScaledVector(f,.016).addScaledVector(up,-.028);return[p,q1]},
  wrist(P,q){const e=P.N.Bip01_L_Forearm,h=P.N.Bip01_L_Hand;h.updateWorldMatrix(true,false);const a=V().setFromMatrixPosition(e.matrixWorld),b=V().setFromMatrixPosition(h.matrixWorld),x=b.clone().sub(a).normalize(),up=V().setFromMatrixColumn(h.matrixWorld,1).normalize().negate();up.addScaledVector(x,-up.dot(x)).normalize();q1.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,V().crossVectors(x,up)));return[b.addScaledVector(x,-.035).addScaledVector(up,-.0275),q1]},
  back(P,q){const s=P.N.Bip01_Spine2;s.updateWorldMatrix(true,false);const c=P.N.Bip01_Neck;const p=V().setFromMatrixPosition(c.matrixWorld);p.add(V(0,-.5,-.17).applyQuaternion(q));q1.copy(q).multiply(q2.setFromAxisAngle(Y_,PI));return[p,q1]},
  side(P,q){const u=P.N.Bip01_R_UpperArm;const p=V().setFromMatrixPosition(u.matrixWorld).add(V(.035,-.29,-.02).applyQuaternion(q));q1.copy(q).multiply(q2.setFromAxisAngle(Y_,-PI/2));return[p,q1]},
  neck(P,q){const p=V().setFromMatrixPosition(P.N.Bip01_Neck.matrixWorld).add(V(0,-.02,.03).applyQuaternion(q));q1.copy(q).multiply(q2.setFromEuler(new T.Euler(1.35,0,0)));return[p.add(V(0,.02,.02).applyQuaternion(q)),q1]}};
function strapOn(it){const h=K.me(),s=K.spec(it),o=make(s,1),g=K.shell(o),at=ON[s.o.on];if(s.o.on=='back')for(const e of[1,-1]){const m=o.children[0]?.material,c=new T.CatmullRomCurve3([[.075,.41,.0],[.09,.49,-.09],[.1,.47,-.21],[.115,.34,-.3],[.14,.18,-.29],[.15,.08,-.1]].map(p=>V(p[0]*e,p[1],p[2]))),t=new T.Mesh(new T.TubeGeometry(c,26,.011,6),new T.MeshStandardMaterial({color:s.o.c2??0x2a4566,roughness:.85}));t.scale.set(1,1,1);t.castShadow=true;o.add(t)}
  h.W.push({it,g,on:s.o.on,at(P,q,w){const[p,r]=at(P,q,w);w.g.matrixWorld.compose(p,r,ONE);for(const c of w.g.children)c.updateMatrixWorld(true)}});h.P.root.add(g);A.post?.prepare?.(g)}
const clothes=s=>s.o.top!=null||s.o.bot!=null||s.o.shoe!=null||s.o.tud!=null;
// clothes leave the bag for the wardrobe (js/more/tryon.js) and are put on with their own cut
async function cloth(it,o){const p=pieceOf(it.n,it.colour??o.top??o.shoe??o.tud??o.bot);if(!p){A.toast('You hold it against yourself. It is for somebody else.');return}if(await wearPiece(p)){A.more.lose(it);A.apply({mood:3});K.sack();A.save();A.toast('You have it on. From now on it hangs in your wardrobe.')}}
function wear(it){const h=K.me(),s=K.spec(it),on=s.o.on;for(const d of['R','L'])if(h[d]?.it===it)K.clear(h,d);if(it.at=='wear')return off(it);
  if(on=='arm'){it.at='bag';K.sack();A.toast($c(["Your things go into the ",0,"."],it.n.toLowerCase()));return}
  if(!on&&!clothes(s)){A.toast('You hold it against yourself. It fits.');return}
  if(!on)return cloth(it,s.o);
  for(const o of[...items()])if(o!==it&&o.at=='wear'&&K.spec(o).o.on==on)off(o,1);
  it.at='wear';strapOn(it);K.sack();A.apply({mood:it.worn?0:3});it.worn=1;A.Snd.hit?.('plate',.1);A.save()}
function off(it,q){it.at='bag';const h=K.me(),i=h.W.findIndex(w=>w.it===it);if(i>=0){h.W[i].g.removeFromParent();h.W.splice(i,1)}K.sack();if(!q)A.save()}

// ---------- people near you ----------
const someone=()=>{const p=A.P.root.position;let b=null,m=2.7;const L=[...(A.inside?A.inside.people||[]:A.peds||[]),...A.extras];for(const q of L){if(!q?.root||q.plan?.child||q.root===A.P.root||!q.N||q.root.visible===false)continue;const o=q.root.position,d=hypot(o.x-p.x,o.z-p.z);if(Math.abs(o.y-p.y)<1&&d<m){m=d;b=q}}return b};
const THANKS={food:['Eh, for me? You already ate?','Wah, thank you. I was pretending not to look at it.','Next time I belanja, okay?'],drink:['Ngam! Just nice, this heat.','Thank you, thank you. You are a good person.','For me? Then you what you drink?'],gift:['Aiyo, why so nice today?','So pretty. You really give me?','I will keep it. Really.'],thing:['For me? What did I do?','Okay… thank you. I think.','You sure ah? Cannot take back, you know.'],used:['You are giving me your rubbish?','Bin is over there, boss.']};
async function give(it,p){close();const s=K.spec(it),k=it.rub||it.left<.99?'used':/^(food|dish|stock)$/.test(s.cls)?'food':s.cls=='drink'?'drink':s.cls=='gift'||s.cls=='wear'?'gift':'thing';const who=p.who||null;if(!await A.more.give(p,it))return;const L=THANKS[k],line=L[(give.n=(give.n||0)+1)%L.length];A.busy=true;A.open_();try{await A.say(typeof who=='string'&&A.CAST?.[who]?A.CAST[who].n(A.S):A.inside?'Person next to you':'A passer-by','“'+line+'”',false,p)}finally{A.close_();A.busy=false}A.apply(k=='used'?{social:-3,mood:-3}:{social:7,mood:k=='gift'?8:5,...(who&&A.S.rel&&who in A.S.rel&&{[who]:4})});A.more.each?.('given',it,p)}

// ---------- the panel ----------
const css=`.bagl{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.bagl>div{display:grid;grid-template-columns:76px 1fr;gap:2px 12px;align-items:center;padding:8px 12px 10px 8px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(155deg,rgba(74,66,92,.72),rgba(44,39,58,.78))}.bagl>div.on{border-color:var(--gold);background:linear-gradient(155deg,rgba(112,98,124,.82),rgba(74,64,88,.84))}.bagl canvas{width:76px;height:76px;grid-row:1/3}.bagl b{align-self:end;font-size:15.5px;line-height:1.25}.bagl small{align-self:start;opacity:.85}.bagl .row{grid-column:1/-1;gap:6px;margin-top:4px}.bagl .row button{padding:4px 11px;min-height:38px;font-size:14px;font-weight:450}.bagh{margin:14px 0 6px;font-size:15px;font-weight:600;opacity:.9}@media(max-width:560px){.bagl{grid-template-columns:1fr}}`;
const close=()=>A.closePanel(),later=f=>{close();f()};
function acts(it){const h=K.me(),s=K.spec(it),side=['R','L'].find(d=>h[d]?.it===it),L=[],home=A.inside?.kind=='home';
  if(it.at=='wear'){L.push(['Take off',()=>{off(it);open()}]);return L}
  if(it.rub){L.push(K.nearBin(2.4)?['Throw it in the bin',()=>later(()=>{if(!side){K.make_room(h,'R');K.put(h,'R',it);K.sack()}A.more.hands.toBin(h.R?.it===it?h.R:h.L)})]:['Look for a bin',()=>later(()=>A.toast('Bins stand at the food counters and along the main streets.'))]);if(side)L.push(['Into the bag',()=>{K.stash(h,side);open()}]);return L}
  if(s.sips)L.push([s.cls=='drink'?'Drink':'Eat',()=>later(async()=>{if(!side){const d=K.sideFor(it);K.make_room(h,d);K.put(h,d,it);K.sack();await A.wait(320)}A.more.bite()})]);
  else if(s.cls=='wear')L.push(['Wear',()=>{if(wear(it)?.then)A.closePanel();else open()}]);
  {const u=A.more.useRow?.(it);if(u)L.push([u[0],()=>later(u[1])])}
  if(/^cigarettes/i.test(it.n))L.push(['Light one',()=>later(()=>A.more.smoke?.())]);
  if(side)L.push(['Into the bag',()=>{K.stash(h,side);A.save();open()}]);else L.push(['Take out',()=>later(()=>{const d=K.sideFor(it);K.make_room(h,d);K.put(h,d,it);K.sack();A.save()})]);
  const p=someone();if(p)L.push(['Give',()=>give(it,p)]);
  if(home&&it.at!='home'&&!side)L.push(['Leave here',()=>{it.at='home';K.sack();A.save();open()}]);else if(it.at!='home')L.push(['Put down',()=>later(async()=>{if(!side){const d=K.sideFor(it);K.make_room(h,d);K.put(h,d,it);K.sack();await A.wait(320)}K.putDown(['R','L'].find(d=>h[d]?.it===it))})]);
  L.push(['Throw away',()=>sure(it)]);return L}
function sure(it){A.panel('bag', $t`<h2>Throw it away?</h2><p>${esc(it.n)} goes into the rubbish for good.</p><div class="row"><button class="go" id="by">Throw away</button><button id="bn">Keep it</button></div>`);A.$('by').onclick=()=>{A.more.lose(it);A.save();open()};A.$('bn').onclick=open}
const state=it=>{const s=K.spec(it),h=K.me(),side=['R','L'].find(d=>h[d]?.it===it),w=side?(side=='R'?'Right hand':'Left hand'):it.at=='wear'?'On you':it.at=='down'?'Put down nearby':it.at=='home'?'At home':'In the bag',n=s.sips&&!it.rub?Math.ceil(it.left*s.sips-.01):0;return w+(n?$c([", ",0,1,2," left"],n,s.cls=='drink'?' sip':' bite',n>1?'s':''):it.rub?', empty':it.rm?$c([", ",0],A.rm(it.rm)):'')};
function open(){if(A.mode!='play'&&A.mode!='panel')return;const home=A.inside?.kind=='home',L=items().filter(i=>i.at!='home'||home),rank=i=>({R:0,L:1,hand:1,wear:2,bag:3,down:4,home:5})[i.at]??3;L.sort((a,b)=>rank(a)-rank(b));const loose=home&&items().some(i=>i.at=='bag'&&!i.rub);
  A.panel('bag', $t`<h2>Your things</h2>${L.length? $t`<div class="bagl">${L.map((it,i)=> $t`<div class="${/^[RL]$/.test(it.at)?'on':''}"><canvas width="152" height="152" id="bc${i}" aria-hidden="true"></canvas><b>${esc(K.nameOf(it))}</b><small>${esc(state(it))}</small><div class="row">${acts(it).map((a,j)=> $t`<button id="ba${i}_${j}">${esc(a[0])}</button>`).join('')}</div></div>`).join('')}</div>`:'<p>Two empty hands and some coins. Buy something at a counter and it will be in your hand.</p>'}${loose?'<div class="row"><button class="go" id="bput">Put the shopping away</button></div>':''}`,{wide:1});
  L.forEach((it,i)=>{shot(K.spec(it),it.left,A.$($c(["bc",0],i)));acts(it).forEach((a,j)=>{A.$( $t`ba${i}_${j}`).onclick=a[1]})});if(loose)A.$('bput').onclick=()=>{for(const i of items())if(i.at=='bag'&&!i.rub)i.at='home';K.sack();A.save();close();A.toast('Everything in its place. The bag is folded for next time.')}}
export default{name:'bag',init(a){A=a;K=a.more.hands;if(!K)return;a.more.openBag=open;a.more.wear=wear;const s=document.createElement('style');s.textContent=css;document.head.append(s)},
  tick(){if(!K||!A.P)return;if(this.P!==A.P){this.P=A.P;const h=K.me();for(const it of items())if(it.at=='wear'){const o=K.spec(it).o;if(o.on&&!h.W.some(w=>w.it===it))strapOn(it)}}},
  key(c){if(c=='KeyB'&&K&&!A.busy){open();return true}}};
