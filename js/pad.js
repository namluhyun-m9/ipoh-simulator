// A game controller (Gamepad API). js/main.js loads this file when the browser reports one; nobody else pays for it.
// The game goes on listening to its keys: a button of the pad sends the key that stands on the screen. What can be clicked gets a gold frame that moves with the cross or the stick.
// Left stick walk or steer · right stick look · A use, choose · B back, jump, handbrake · X the other thing on offer · Y car · LB phone · LT Do (in the car: brake) · RB run · RT run (in the car: go) · View map · Menu settings
import {TOUCH,NATIVE,hands} from './lite.js';import {calm} from './comfort.js';import {map as M3} from './map3d.js';
const {hypot,abs,min,max,sign,atan2}=Math,D=document,B=D.body.classList,$=i=>D.getElementById(i);
// ---------- buttons and their names ----------
// the standard order of the browser: the place on the pad counts, not the letter on it
const ORDER=['A','B','X','Y','LB','RB','LT','RT','V','M','L3','R3','U','D','L','R'];
const NAMES={x:{V:'View',M:'Menu'},p:{A:'✕',B:'○',X:'□',Y:'△',LB:'L1',RB:'R1',LT:'L2',RT:'R2',V:'Create',M:'Options'},n:{LB:'L',RB:'R',LT:'ZL',RT:'ZR',V:'−',M:'+'}};
export const kindOf=id=>/054c|dual ?(sense|shock)|playstation/i.test(id)?'p':/057e|nintendo|joy-?con|switch pro/i.test(id)?'n':'x';
export const orderOf=k=>k=='n'?['B','A','Y','X',...ORDER.slice(4)]:ORDER; // on a Nintendo pad the letter A sits on the right, and people there say yes with A
let kind='x';const word=b=>NAMES[kind][b]||b;
// a stick at rest is never quite at zero; behind the dead ring it starts softly
export function stick(x,y,dead=.17){const l=hypot(x,y);if(!(l>dead))return[0,0];const k=min(1,(l-dead)/(.95-dead))/l;return[x*k,y*k]}
// ---------- which button stands for which key ----------
export const codeOf=t=>/^[A-Z]$/.test(t)?$c(["Key",0],t):/^\d$/.test(t)?$c(["Digit",0],t):({Esc:'Escape','←':'ArrowLeft','→':'ArrowRight','↑':'ArrowUp','↓':'ArrowDown'})[t]||t;
const MOVES={W:'L↑',A:'L←',S:'L↓',D:'L→',WASD:'L','←':'R←','→':'R→','↑':'R↑','↓':'R↓'};
// L = what stands on the screen: [{t: letter, near: a thing on offer here, menu: one of the three buttons below}], where = play, car, game. Gives {letter: button}
export function assign(L,where){const o={},has=t=>L.some(k=>k.t==t),free=new Set(['A','X','Y']),give=(t,b)=>{if(has(t)&&!o[t]){o[t]=b;free.delete(b)}},next=()=>['X','Y','A'].find(b=>free.has(b));
  if(where=='game'&&['D','F','J','K'].every(has))return{D:'L',F:'R',J:'X',K:'B',Esc:'M'}; // four strings, as they lie under two thumbs
  if(where=='car'){give('W','RT');give('S','LT')}for(const t in MOVES)give(t,MOVES[t]);give('Esc','B');give('Shift','RB');give('M','V');give('P','LB');
  if(where!='game')give('Space','B');if(where!='car')give('Q','LT');give('E','A');if(where!='game')give('F','Y');
  for(const t of['Space','Enter'])if(has(t)&&!o[t])give(t,free.has('A')?'A':next());if(where!='game'){free.delete('A');if(where=='play')free.delete('Y')}
  for(const k of[...L].sort((a,b)=>(b.near?1:0)-(a.near?1:0)))if(!o[k.t]&&!k.menu&&!/^\d$/.test(k.t)){const b=next();if(b)give(k.t,b)}return o}
// ---------- the frame ----------
// from box c into direction (dx,dy): the nearest box that way; what lies in the same row or column wins
export function step(c,L,dx,dy){let best=-1,m=1e9;const cx=(c.left+c.right)/2,cy=(c.top+c.bottom)/2;L.forEach((r,i)=>{const x=(r.left+r.right)/2-cx,y=(r.top+r.bottom)/2-cy;if(x*dx+y*dy<4)return;
  const gap=(a0,a1,b0,b1)=>max(0,b0-a1,a0-b1),al=dx?gap(c.left,c.right,r.left,r.right):gap(c.top,c.bottom,r.top,r.bottom),ac=dx?gap(c.top,c.bottom,r.top,r.bottom):gap(c.left,c.right,r.left,r.right);
  if(dx&&ac>0&&al<=0)return;const s=al+ac*3+(dx?abs(y):abs(x))*.25+(x*dx+y*dy)*.12;if(s<m){m=s;best=i}});return best}
const CSS=`#padframe{position:fixed;z-index:9990;pointer-events:none;border:3px solid #ffd08a;border-radius:14px;box-shadow:0 0 0 2px rgba(20,17,28,.8),0 0 18px 2px rgba(255,195,120,.55),inset 0 0 0 1px rgba(20,17,28,.6);transition:left .09s,top .09s,width .09s,height .09s}.still #padframe{transition:none}#padframe[hidden],body:not(.pad) #padframe,body:not(.pad) #padcross{display:none}
#padframe::after{content:attr(data-p);position:absolute;right:-11px;top:-13px;min-width:24px;height:24px;box-sizing:border-box;padding:0 6px;border-radius:12px;background:#ffd08a;color:#1c1826;font:600 14px/24px var(--ui);text-align:center}#padframe.w::after{content:''; display:none}
body.pad kbd[data-p]{font-size:0!important;display:inline-block}body.pad kbd[data-p]::after{content:attr(data-p);font-size:14px;font-weight:600}body.pad kbd[data-p=""]{display:none}body.pad #touch{display:none}
#padcross{position:fixed;z-index:15;width:34px;height:34px;margin:-17px 0 0 -17px;border:3px solid #ffd08a;border-radius:50%;box-shadow:0 0 0 2px rgba(20,17,28,.7),inset 0 0 0 2px rgba(20,17,28,.5);pointer-events:none}#padcross::after{content:'';position:absolute;left:11px;top:11px;width:6px;height:6px;border-radius:50%;background:#ffd08a}#padcross[hidden]{display:none}
#padkeys{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9980;width:min(660px,calc(100vw - 20px));display:grid;gap:8px;padding:14px;border-radius:18px;background:#2b2638;border:1px solid var(--line);box-shadow:0 30px 70px rgba(16,13,24,.8)}#padkeys output{min-height:40px;font-size:20px;padding:6px 12px;border-radius:10px;background:rgba(16,13,24,.6);overflow-wrap:anywhere}#padkeys div{display:grid;grid-template-columns:repeat(10,1fr);gap:6px}#padkeys button{padding:0;min-height:42px}#padkeys .w{grid-column:span 2}`;
const HIT='button,a[href],input,textarea,select,summary,[role=button],#prompt span';
const scroller=e=>{for(let p=e?.parentElement;p&&p!==D.body;p=p.parentElement)if(p.scrollHeight>p.clientHeight+4&&/auto|scroll/.test(getComputedStyle(p).overflowY))return p;return null};
// can it be chosen now? Seen, not switched off, and nothing lies on it; what is only scrolled away counts too
function ok(e){if(!e?.isConnected||e.disabled||e.type=='hidden'||e.type=='file')return false;const r=e.getBoundingClientRect();if(r.width<5||r.height<5||e.checkVisibility&&!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))return false;
  const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,s=scroller(e);if(s){const q=s.getBoundingClientRect();if(y<q.top||y>q.bottom||y<0||y>innerHeight)return q.bottom>0&&q.top<innerHeight}if(x<0||y<0||x>innerWidth||y>innerHeight)return false;const h=D.elementFromPoint(x,y);return!!h&&(e.contains(h)||!!h.closest('label')?.contains(e))}
let A,fr,cross,cur=null,box=null,mark='',until=0,guard=0,ctx='',binds={},want=null,scanT=0,padkeys=null,sticky=false;
const talk=()=>!!A.more.MORE.talk?.busy,shown=e=>!!e&&!e.hidden&&e.getClientRects().length>0;
function where(){const m=A.mode;if(padkeys||$('lost'))return'menu';if(m=='cine')return'cine';if(m!='play')return shown($('mk'))?'map':'menu';if(B.contains('ph')&&$('phone'))return'phone';if($('awheel'))return'wheel';if(talk())return'talk';return A.busy?'game':A.car?'car':'play'}
const AUTO=/menu|phone|talk|wheel/,root=()=>padkeys||(ctx=='phone'&&$('phone'))||(ctx=='wheel'&&$('awheel'))||(ctx=='talk'&&$('tk'))||(!$('panel').hidden&&$('panel'))||D;
const all=()=>[...root().querySelectorAll(HIT)].filter(ok);
const isOut=e=>e.matches('.x,.quit,.back,.by,.cm')||/^Esc$/.test(e.querySelector('kbd')?.textContent||'');
function first(L){const q=s=>L.find(e=>e.matches(s));return ctx=='phone'?q('.bd *,.ics *,.qk *')||L[0]:ctx=='talk'?q('.ch [data-i]')||L[0]:ctx=='play'||ctx=='car'?q('#prompt span')||q('#bar button')||L[0]:q('#next')||q('#choices button')||q('.opt[aria-pressed=true]')||q('.go')||q('.opt')||L.find(e=>!isOut(e)&&!e.matches('input,summary,[aria-pressed=false]'))||L.find(e=>!isOut(e))||L[0]}
const nameOf=e=>e.id||[e.dataset.a,e.dataset.i,e.dataset.v,e.dataset.t,e.className].join('|')+(e.textContent||'').slice(0,40),heading=()=>{const r=root();return ctx+(r==D?'':r.id)+(r!==D&&r.querySelector('h2,#who')?.textContent||'')};
function choose(e,scroll){if(e===cur&&!scroll)return;cur=e||null;if(!cur){fr.hidden=true;return}box=cur.getBoundingClientRect();if(scroll)cur.scrollIntoView({block:'nearest',inline:'nearest'});mark=nameOf(cur);fr.head=heading()}
// the chosen button is gone (the page was drawn again): the same one, else the nearest, else the first
function again(){const L=all();if(!L.length)return choose(null);let e=fr.head==heading()?L.find(e=>nameOf(e)==mark):null;if(!e&&box&&fr.head==heading()&&ctx!='menu'){const i=L.map(q=>{const r=q.getBoundingClientRect();return hypot(r.left-box.left,r.top-box.top)}).reduce((b,d,i,a)=>d<a[b]?i:b,0),r=L[i].getBoundingClientRect();if(hypot(r.left-box.left,r.top-box.top)<60)e=L[i]}
  if(!e){e=first(L);guard=performance.now()+320}choose(e,!!scroller(e))}
function draw(){const on=cur&&(AUTO.test(ctx)||performance.now()<until||sticky);if(!on){if(cur&&!AUTO.test(ctx))cur=null;fr.hidden=true;return}const r=cur.getBoundingClientRect();box=r;fr.hidden=false;const s=fr.style,p=4;s.left=$c([0,"px"],r.left-p-3);s.top=$c([0,"px"],r.top-p-3);s.width=$c([0,1,"px"],r.width,2*p);s.height=$c([0,1,"px"],r.height,2*p);s.borderRadius=$c([0,"px"],min(r.height/2+p,(parseFloat(getComputedStyle(cur).borderTopLeftRadius)||8)+p+3));if(fr.dataset.p!=word('A'))fr.dataset.p=word('A')}
function go(dx,dy){until=performance.now()+6000;if(!cur||!ok(cur)){again();return}if(cur.type=='range'&&dx){dx>0?cur.stepUp():cur.stepDown();for(const n of['input','change'])cur.dispatchEvent(new Event(n,{bubbles:true}));return}
  const L=all().filter(e=>e!==cur),i=step(cur.getBoundingClientRect(),L.map(e=>e.getBoundingClientRect()),dx,dy);if(i>=0){choose(L[i],true);A.Snd.tone?.(720,.025,.025)}else if(dy)scrollBy_(dy*140)}
const scrollBy_=y=>{const r=root(),s=scroller(cur)||[...(r==D?D.body:r).querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+8&&/auto|scroll/.test(getComputedStyle(e).overflowY))||$('panel');s?.scrollBy?.(0,y)};
// ---------- sending ----------
const at=()=>{const e=D.activeElement;if(ctx=='map')return $('m3')||D.body;if(!e||e===D.body)return D.body;if(/INPUT|TEXTAREA/.test(e.tagName)||e.closest?.('#start')){e.blur();return D.body}return e.isConnected?e:D.body};
const key=(code,on)=>at().dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code=='Escape'||code=='Enter'?code:code=='Space'?' ':code.replace(/^Key|^Digit/,''),bubbles:true,cancelable:true}));
const ptr=(e,n,x,y)=>e.dispatchEvent(new PointerEvent(n,{bubbles:true,cancelable:true,composed:true,pointerId:1,pointerType:'mouse',isPrimary:true,button:0,buttons:n=='pointerdown'?1:0,clientX:x,clientY:y}));
function click(e){if(e.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=submit]):not([type=button]),textarea')){letters(e);return null}if(e.tagName=='SELECT'){e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}));return null}
  const r=e.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;A.Snd.start?.();ptr(e,'pointerdown',x,y);if(e.isConnected)e.click();setTimeout(()=>{scanT=0;if(cur&&!ok(cur)&&AUTO.test(ctx))again()},60);return{x,y}} // let go: see up()
// ---------- letters for a name or a sentence ----------
function letters(inp){padkeys?.remove();const p=padkeys=D.createElement('div'),val=()=>inp.value,put=v=>{inp.value=inp.maxLength>0?v.slice(0,inp.maxLength):v;inp.dispatchEvent(new Event('input',{bubbles:true}));o.textContent=inp.value||' '};p.id='padkeys';p.setAttribute('role','dialog');p.setAttribute('aria-label','Messages');
  p.innerHTML='<output></output><div>'+[...'1234567890qwertyuiopasdfghjkl’zxcvbnm,.?'].map(c=> $t`<button type="button" data-c="${c}">${c}</button>`).join('')+ $t`<button type="button" class="w" data-c="shift">Shift</button><button type="button" class="w" data-c=" ">Space ${word('Y')}</button><button type="button" class="w" data-c="del">Delete ${word('X')}</button><button type="button" class="w" data-c="no">Close ${word('B')}</button><button type="button" class="w go" data-c="ok">Done</button></div>`;
  const o=p.firstChild;o.textContent=val()||' ';let up=!val();const caps=()=>{for(const b of p.querySelectorAll('button'))if(/^[a-z]$/i.test(b.dataset.c))b.textContent=up?b.dataset.c.toUpperCase():b.dataset.c};caps();
  p.end=send=>{p.remove();padkeys=null;ctx='';if(!inp.isConnected)return;if(send){inp.dispatchEvent(new Event('change',{bubbles:true}));if(inp.form&&!inp.closest('#panel'))inp.form.requestSubmit();else if(inp.id=='mq')inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true}))}else ctx=where();cur=ok(inp)?inp:null};
  p.type=c=>{if(!inp.isConnected||c=='no')return p.end(0);if(c=='ok')return p.end(1);if(c=='shift'){up=!up;return caps()}if(c=='del')put(val().slice(0,-1));else{put(val()+(up?c.toUpperCase():c));if(up&&c!=' ')up=false}if(!val())up=true;caps()};p.onclick=e=>{const c=e.target.closest('button')?.dataset.c;if(c)p.type(c)};D.body.append(p);ctx='menu';choose(p.querySelector('[data-c=g]'))}
// ---------- the letters on the screen ----------
function scan(){const L=[];for(const k of D.getElementsByTagName('kbd'))if(k.getClientRects().length||k.dataset.p==='')L.push({k,t:k.textContent.trim(),e:k.closest('button,#prompt span'),near:!!k.closest('#prompt'),menu:!!k.closest('#bar')});
  const vis=L.filter(q=>q.k.getClientRects().length||q.k.parentElement?.getClientRects().length),w=ctx=='cine'?'menu':ctx,free=/^(play|car|game)$/.test(w);binds=assign(vis,free?w:'game');if(!free)for(const t in binds)if(!/^(Esc|M|P)$/.test(t)&&/^[ABXY]$/.test(binds[t]))delete binds[t];
  if(!free)binds.Esc='B';if(w=='talk'){const c=vis.find(q=>q.t=='C');if(c)binds.C='X';const i=$('tk')?.querySelector('input');if(i&&/press T$/.test(i.placeholder))i.placeholder='Say it in your own words'}
  for(const q of L){let p=binds[q.t];p=p?word(p):undefined;if(p===undefined)p=!free?q.e?'':undefined:q.e?'✚':undefined;if(q.t=='WASD')p='L';if(!free&&!q.e&&q.t=='E')p=word('A');if(p===undefined){if('p'in q.k.dataset)delete q.k.dataset.p}else if(q.k.dataset.p!==p)q.k.dataset.p=p}}
// hints that are plain sentences go through here (js/main.js and the hand games ask for it); the key is kept, so that A sends the right one
export function say(t){if(!t||!B.contains('pad'))return t;let c='';const s=String(t).replace(/Move the mouse to look around\. Click the picture once if nothing happens\./,'Push the right stick to look around.').replace(/Click what you want, or the arrow keys/,'Choose with the left stick').replace(/Enter writes your name/,()=>(c='Enter',$c([0," writes your name"],word('A'))))
  .replace(/(Move the mouse[^.]*?, or |Click,? or )(?:(hold|press) )?Space\b/i,(_,a,v)=>{c='Space';return$c([0," "],v?v[0].toUpperCase()+v.slice(1):'Press')+word('A')})
  .replace(/\b(press|hold|tap) (Space|Enter|E|F|T|M|P|U|H|Q)\b(?! ?<)/gi,(_,v,k)=>{if(/^(Space|Enter|E)$/.test(k)){c=codeOf(k);return $c([0," ",1],v,word('A'))}const b={F:'Y',M:'V',P:'LB',Q:'LT'}[k];return b?$c([0," ",1],v,word(b)):_});if(c){const i=s.indexOf(word('A'));want={c,frag:s.slice(max(0,i-5),i+1)}}return s}
const letterOf=b=>Object.keys(binds).find(t=>binds[t]==b);
function codeFor(b){if(!/^(play|car|game)$/.test(ctx))return null;const t=letterOf(b);if(b=='A'){if(want&&!D.body.innerText.includes(want.frag))want=null;return ctx=='game'&&want?want.c:t?codeOf(t):'KeyE'}if(t)return codeOf(t);return b=='B'?ctx=='game'||window.__acts?.cam?'Escape':'Space':b=='Y'&&ctx!='game'?'KeyF':null}
// ---------- pressed and let go ----------
const held={};let run=false,shift=false,far=0;
function down(b){A.Snd.start?.();const now=performance.now();if(padkeys&&/^[BXY]$/.test(b)){padkeys.type({B:'no',X:'del',Y:' '}[b]);return}
  if(/^[UDLR]$/.test(b)){const s=letterOf(b);if(ctx=='game'&&s&&/^[DFJK]$/.test(s))return hit(b,codeOf(s));if(ctx=='cine')return;go(b=='L'?-1:b=='R'?1:0,b=='U'?-1:b=='D'?1:0);held[b]={rep:now+380};return}
  if(b=='M')return ctx=='menu'||ctx=='map'?back():hit(b,'Escape');if(ctx=='cine'){if(b=='B')hit(b,'Escape');return}
  if(b=='A'&&cur&&!fr.hidden&&(ctx!='map'||now<until)){if(now<guard)return;const p=click(cur);if(p)held.A={p};return}
  if(ctx=='map'){if(b=='A'){key('Enter',1);key('Enter',0);setTimeout(()=>{const e=D.querySelector('#macts .go')||D.querySelector('#macts button');if(e&&ok(e)){sticky=true;until=1e12;choose(e)}},420)}else if(b=='B'||b=='V')back();return}
  if(ctx=='menu'){if(b=='B')back();return}
  if(b=='V')return hit(b,'KeyM');if(b=='LB')return hit(b,'KeyP');if(b=='B'&&/phone|talk|wheel/.test(ctx))return hit(b,'Escape');
  if(b=='L3'){run=!run;return}if(b=='R3'){far=(far+1)%3;$('view').dispatchEvent(new WheelEvent('wheel',{deltaY:[-700,410,410][far]}));return}
  if(b=='LT'&&ctx!='car'&&ctx!='game'){if(ctx!='talk')hit(b,'KeyQ');return}if(/^[LR]T$|^RB$/.test(b)&&ctx!='game')return;if(b=='X'&&ctx=='talk'&&binds.C)return hit(b,'KeyC');const c=codeFor(b);if(c)hit(b,c)}
const hit=(b,code)=>{held[b]={code};key(code,1)};
function back(){const x=$('px')||$('mclose');if(x&&ok(x))x.click();else{const q=all().find(e=>e.matches('.back,#bk'));q?q.click():(key('Escape',1),key('Escape',0))}}
function up(b){const h=held[b];if(!h)return;delete held[b];if(h.code)key(h.code,0);if(h.p){const{x,y}=h.p;ptr(D.elementFromPoint(x,y)||D.body,'pointerup',x,y)}}
const ax={};function dig(code,on){if(!!ax[code]==on)return;ax[code]=on;key(code,on)}
const quiet=()=>{for(const c in ax)dig(c,false);A.joy.x=A.joy.y=0};
function letGo(){for(const b in held)up(b);quiet();run=false;if(shift){A.keys.ShiftLeft=false;shift=false}}
// ---------- on and off ----------
const active=()=>B.contains('pad');
function wake(id){kind=kindOf(id);if(active())return;B.add('pad');if(TOUCH&&!NATIVE){hands(false);B.remove('touch')}dispatchEvent(new Event('hands'));D.exitPointerLock?.();scanT=0;let k;try{k=localStorage.getItem('ipoh-pad')}catch{}if(!k&&A.mode=='play'){A.toast( $t`Controller: left stick to walk, right stick to look, ${word('A')} to use things.`);try{localStorage.setItem('ipoh-pad','1')}catch{}}}
function sleep(){if(!active())return;letGo();B.remove('pad');cur=null;fr.hidden=cross.hidden=true;padkeys?.end(0);dispatchEvent(new Event('hands'))}
// ---------- every picture ----------
let last=0,idx=-1,was={},rest={},nav=0,v0=0,cT=0;const pref={get inv(){return S_('inv')},get sp(){return S_('sp')??1}},S_=k=>{try{return JSON.parse(localStorage.getItem('ipoh-padset')||'{}')[k]}catch{return}};let inv=!!pref.inv,sp=pref.sp;
const used=(g,i)=>{const r=rest[i]??=g.axes.map(a=>a);return g.buttons.some(b=>b.pressed||b.value>.4)||g.axes.slice(0,4).some((a,n)=>abs(a)>.45&&abs(a-r[n])>.3)};
function frame(now){requestAnimationFrame(frame);const dt=min(.05,(now-last)/1e3);last=now;let G=[];try{G=[...navigator.getGamepads()].filter(g=>g&&g.connected&&g.buttons.length>9&&g.axes.length>1)}catch{return}
  let g=G.find(g=>g.index==idx);for(const q of G)if(q!==g&&used(q,q.index)){if(g)letGo();g=q;idx=q.index;was={}}if(!g){if(idx>=0){idx=-1;sleep();if(A.mode=='play')A.toast('The controller is gone. Keyboard and mouse work.')}return}
  if(!active()){if(!used(g,idx))return;wake(g.id)}
  const c=where();if(c!=ctx){const o=ctx;ctx=c;letGo();sticky=false;if(o)guard=now+180;if(!AUTO.test(c))until=0;cur=null;scanT=0}
  // sticks
  const[lx,ly]=stick(g.axes[0],g.axes[1]),[rx,ry]=stick(g.axes[2]||0,g.axes[3]||0),v=i=>g.buttons[i]?.value??0,lt=v(6),rt=v(7),far_=hypot(lx,ly);
  const N=orderOf(kindOf(g.id));for(let i=0;i<16;i++){const b=N[i],p=!!g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5);if(p&&!was[b]){was[b]=1;down(b)}else if(!p&&was[b]){was[b]=0;up(b)}else if(p&&held[b]?.rep&&now>held[b].rep){held[b].rep=now+120;go(b=='L'?-1:b=='R'?1:0,b=='U'?-1:b=='D'?1:0)}}
  if(c=='play'||c=='phone'||c=='talk'){A.joy.x=lx;A.joy.y=ly;if(far_>.5&&c=='play')until=0;if(far_<.1)run=false;const s=!!(was.RB||was.RT||run)&&far_>.1;if(s)A.keys.ShiftLeft=true;else if(shift)A.keys.ShiftLeft=false;shift=s}
  else if(c=='car'){const t=x=>sign(x)*min(1,abs(x)>0?.2+.8*abs(x):0);A.joy.x=t(lx);A.joy.y=t(lt-rt);const s=!!was.RB;if(s)A.keys.ShiftLeft=true;else if(shift)A.keys.ShiftLeft=false;shift=s}
  else if(c=='game'){const L=Object.keys(binds),wasd=binds.WASD||'WASD'.split('').some(t=>binds[t]),arr=L.some(t=>/[←→↑↓]/.test(t)),T=(q,on)=>dig(q,ax[q]?on>.35:on>.5),K=(a,b,x,y)=>{T(a[0],-x);T(a[1],x);T(b[0],-y);T(b[1],y)};if(wasd||!arr)K(['KeyA','KeyD'],['KeyW','KeyS'],lx,ly);if(arr)K(['ArrowLeft','ArrowRight'],['ArrowUp','ArrowDown'],wasd?rx:lx||rx,wasd?ry:ly||ry)}
  else if(c=='map'){if(far_>.3){sticky=false;until=0;cur=null}const T=(q,on)=>dig(q,on>.35);T('ArrowLeft',-lx);T('ArrowRight',lx);T('ArrowUp',-ly);T('ArrowDown',ly);T('KeyQ',-rx);T('KeyE',rx);T('KeyR',-ry);T('KeyF',ry);T('Minus',lt);T('Equal',rt)}
  else if(c=='wheel'&&far_>.5){let b=null,m=.6;for(const e of $('awheel').querySelectorAll('.r')){const r=e.getBoundingClientRect(),x=(r.left+r.right)/2-innerWidth/2,y=(r.top+r.bottom)/2-innerHeight/2,k=(x*lx+y*ly)/(hypot(x,y)*far_||1);if(k>m){m=k;b=e}}if(b)choose(b)}
  else if(c=='menu'){const big=max(abs(lx),abs(ly))>.6;if(!big)nav=0;else if(!nav||now>nav){const f=!nav;nav=now+(f?380:130);abs(lx)>abs(ly)?go(sign(lx),0):go(0,sign(ly))}}
  // looking round, or reading on
  if(/play|car|talk|game/.test(c)&&A.mode=='play'){const k=l=>l*abs(l)**.8,x=k(rx)*930*sp*dt,y=k(ry)*640*sp*dt*(inv?-1:1);if(x||y){const q=window.__acts?.cam;if(q){q.dr=[0,0];dispatchEvent(new PointerEvent('pointermove',{clientX:x/1.6,clientY:y/1.6,pointerType:'mouse'}));q.dr=null}else A.look(x,y)}}else if(ry&&/menu|phone/.test(c))scrollBy_(ry*1000*dt);
  // a knock is felt in the hands
  const V=A.car?.v||0;if(A.car&&!calm&&abs(v0)-abs(V)>2.2)try{g.vibrationActuator?.playEffect('dual-rumble',{duration:160,strongMagnitude:min(1,abs(v0-V)/9),weakMagnitude:.3})?.catch?.(()=>{})}catch{}v0=V;
  if(now>scanT){scanT=now+180;scan();if(AUTO.test(ctx)&&(!cur||!ok(cur)))again();else if(ctx=='game'){const L=want||letterOf('A')?[]:all().filter(e=>!isOut(e));if(L.length){sticky=true;if(!cur||!ok(cur))again()}else sticky=false}else if(cur&&!ok(cur))cur=null;pages();
    cross.hidden=ctx!='map'||!$('m3');if(!cross.hidden)try{const n=M3.state().now;cross.style.left=$c([0,1,"px"],innerWidth/2,n.px||0);cross.style.top=$c([0,1,"px"],innerHeight/2,n.py||0)}catch{cross.hidden=true}}
  draw()}
// ---------- the pages "What now?" and "Settings" speak of the pad ----------
function pages(){if(A.mode!='panel')return;const k=$('panel').querySelector('.keys:not([data-p])');if(k){k.dataset.p=1;const w=word;k.innerHTML=[['Walk, run',$c(["Left stick, ",0],w('RB'))],['Look around, camera','Right stick, press it'],['Talk, enter, use',w('A')],['The other thing on offer',w('X')],['Choose on the screen',$c(["Cross, then ",0],w('A'))],['Drive, get out',w('Y')],['Go, brake, handbrake',$j([w('RT'),w('LT'),w('B')],', ')],['Sit, wave, dance, take a photo',w('LT')],['Phone, map',$c([0,", ",1],w('LB'),w('V'))],['Settings',w('M')]].map(([a,b])=> $t`<div><b>${a}</b><span>${b}</span></div>`).join('')}
  const s=$('panel').querySelector('.sets:not([data-p])');if(s){s.dataset.p=1;const e=D.createElement('section');e.innerHTML= $t`<h3>Controller</h3><div class="r"><span>Turn the look upside down<small>Stick up looks down.</small></span><button class="sw" role="switch" aria-label="Turn the look upside down" aria-checked="${inv}"><i></i></button></div><div class="r w"><span>Speed of looking</span><input type="range" min=".4" max="2" step=".2" value="${sp}" aria-label="Speed of looking"></div>`;s.append(e);const put=()=>{try{localStorage.setItem('ipoh-padset',JSON.stringify({inv,sp}))}catch{}};e.querySelector('button').onclick=q=>{inv=!inv;q.currentTarget.setAttribute('aria-checked',inv);put()};e.querySelector('input').oninput=q=>{sp=+q.target.value;put()}}}
export function start(a){if(A)return;A=a;const s=D.createElement('style');s.textContent=CSS;D.head.append(s);fr=D.createElement('div');fr.id='padframe';fr.hidden=true;fr.setAttribute('aria-hidden','true');cross=D.createElement('div');cross.id='padcross';cross.hidden=true;D.body.append(fr,cross);globalThis.padSay=say;
  // a key or the mouse takes the hints back
  let m=0;addEventListener('keydown',e=>e.isTrusted&&sleep(),true);addEventListener('pointerdown',e=>e.isTrusted&&sleep(),true);addEventListener('pointermove',e=>{if(e.isTrusted&&active()&&(m+=abs(e.movementX)+abs(e.movementY))>50){m=0;sleep()}},true);setInterval(()=>m=0,1500);
  // new letters get their button before they are painted
  new MutationObserver(L=>{if(!active())return;for(const r of L)for(const n of r.addedNodes)if(n.nodeType==1&&(n.tagName=='KBD'||n.getElementsByTagName('kbd').length))return scan()}).observe(D.body,{childList:true,subtree:true});requestAnimationFrame(frame)}
