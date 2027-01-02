// The Chinese version. The game thinks in English everywhere (names, saves, tests on words); only what reaches the screen is turned into Chinese, by lang/zh.json {English: Chinese}.
// tools/langwrap.cjs marks every sentence that is put together while a release is built: $t`..${x}..`, $c([..],..) for a + b, $r for .replace('{x}',..), $j for .join(..). So the finished English sentence remembers its parts, and each part is turned by itself.
// This file is loaded before the game (index.html). In English it does nothing.
const G=globalThis,KEY='ipoh-lang';
const pick=()=>{const q=/[?&]lang=(zh|en)/.exec(location.search)?.[1];if(q){try{localStorage.setItem(KEY,q)}catch{}return q}try{const s=localStorage.getItem(KEY);if(s)return s}catch{}return/^zh/i.test((navigator.languages||[navigator.language])[0]||'')?'zh':'en'};
export const lang=pick(),on=lang=='zh';G.LANG=lang;
export const setLang=l=>{try{localStorage.setItem(KEY,l)}catch{}};G.setLang=setLang;
// a sentence as a number (tools/zhpack.cjs uses this very line)
export const num=(s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b&255)*4294967296+(a>>>0)});
let D=null, // English -> Chinese, '' (stays English) or undefined
  H=new Map(),F=new Map();const reg=new Map(),cache=new Map(),CAP=50000,miss=G.__miss=new Set();
const keep=(s,n)=>{if(reg.size>CAP){let i=0;for(const k of reg.keys()){reg.delete(k);if(++i>CAP/3)break}}reg.set(s,n);cache.delete(s)};
const KEYS=new WeakMap(),words=/[A-Za-z]{2}/,hasZh=/[\u3400-\u9fff]/;
// ---------- what the marks do ----------
G.$t=(q,...v)=>{let s=q[0];for(let i=0;i<v.length;i++)s+=`${v[i]}`+q[i+1];if(on&&s&&!reg.has(s)){let k=KEYS.get(q);if(!k){k=q[0];for(let i=0;i<v.length;i++)k+=`{${i}}`+q[i+1];KEYS.set(q,k)}keep(s,{k,v:v.map(String)})}return s};
G.$c=(q,...v)=>{let r=typeof q[0]=='number'?v[q[0]]:q[0];for(let i=1;i<q.length;i++)r=r+(typeof q[i]=='number'?v[q[i]]:q[i]);if(on&&typeof r=='string'&&r&&!reg.has(r))keep(r,{q,v:v.map(String)});return r};
G.$r=(b,m,p,x)=>{if(!on||typeof b!='string'||!words.test(b))return b[m](p,x);const L=[];const f=typeof x=='function',r=b[m](p,f?(...a)=>{const o=x(...a);L.push(String(o));return o}:x);if(r!==b&&!reg.has(r))keep(r,{b,m,p,x:f?L:String(x)});return r};
G.$j=(a,s)=>{const r=a.join(s);if(on&&a.length>1&&r&&!reg.has(r)&&words.test(r))keep(r,{j:a.map(x=>x==null?'':String(x)),s:s??','});return r};
// ---------- from English to Chinese ----------
const PU={'.':'。','!':'！','?':'？',',':'，',':':'：',';':'；','…':'……'},ZH=new Map([[', ','，'],[': ','：'],['. ','。'],['! ','！'],['? ','？'],['; ','；'],[' and ','和'],[' or ','或'],['… ','……']]);
const tidy=z=>z.replace(/([\u3400-\u9fff）」”])\s*,\s*(?=[\u3400-\u9fff“「（])/g,'$1，').replace(/([\u3400-\u9fff）])\s*\.(?=\s|$|<)/g,'$1。').replace(/([。！？，、；：…])\s+(?=[\u3400-\u9fff“「（A-Za-z0-9])/g,'$1').replace(/([\u3400-\u9fff]) (?=[\u3400-\u9fff])/g,'$1').replace(/。{2}(?!。)/g,'。').replace(/([！？])。/g,'$1');
// holes inside a tag stay as they are, except in the parts of a tag that people read
const air=z=>z.replace(/([A-Za-z])(?=[\u3400-\u9fff])/g,'$1 ').replace(/([\u3400-\u9fff])(?=[A-Za-z])/g,'$1 ').replace(/([\u3400-\u9fff]) (?=[\u3400-\u9fff])/g,'$1'); // a little room between Chinese and Latin letters
function fill(z,v){if(!z.includes('<'))return air(z.replace(/\{(\d+)\}/g,(m,i)=>i in v?tr(v[i]):m));return z.split(/(<[^>]*>)/).map((p,i)=>i%2?attr(p.replace(/\{(\d+)\}/g,(m,i)=>i in v?v[i]:m)):p.replace(/\{(\d+)\}/g,(m,i)=>i in v?tr(v[i]):m)).join('')}
const attr=t=>t.replace(/(\s(?:aria-label|title|placeholder|alt)=)"([^"]*)"/g,(m,a,s)=>`${a}"${en(tr(de(s)))}"`);
const de=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&'),en=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// dates and hours: the Chinese order is another one
const WD={Mon:'一',Tue:'二',Wed:'三',Thu:'四',Fri:'五',Sat:'六',Sun:'日'},MO='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),DATE=/^(?:(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,? )?(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?: (\d{4}))?$/,HOUR=/^(\d{1,2})(:\d\d)? ?(am|pm)$/;
const when=s=>{if(s.length>28||!/\d/.test(s))return null;let m=DATE.exec(s);if(m)return`${m[4]?m[4]+'年':''}${MO.indexOf(m[3])+1}月${m[2]}日${m[1]?' 星期'+WD[m[1]]:''}`;m=HOUR.exec(s);if(!m)return null;const h=+m[1];return(m[3]=='am'?h==12?'半夜':h<6?'凌晨':h<9?'早上':'上午':h==12?'中午':h<6?'下午':'晚上')+h+(m[2]||'点')};
const known=s=>{const w=when(s);if(w)return w;const n=reg.get(s);if(n){const z=node(n);if(z!=null&&z!==s)return z}const z=D(s);return z===''?s:z??null};
const lit=s=>{if(!words.test(s))return ZH.get(s)??s;return tr(s)};
function node(n){if(n.k!=null){const z=D(n.k);if(z!=null)return z===''?null:fill(z,n.v);if(!n.v.length)return null;if(n.k.includes('<'))return null;const P=n.k.split(/\{(\d+)\}/);return tidy(P.map((p,i)=>i%2?tr(n.v[p]):p&&lit(p)).join(''))}
  if(n.q){n.key??=n.q.map(x=>typeof x=='number'?`{${x}}`:x).join('');const z=D(n.key);if(z!=null&&z!=='')return fill(z,n.v);if(n.key.includes('<'))return null;return tidy(n.q.map(x=>typeof x=='number'?tr(n.v[x]):lit(x)).join(''))}
  if(n.j){const L=n.j.map(tr);return tidy(L.join(ZH.get(n.s)??tr(n.s)))}
  if(n.b!=null){let i=0;const z=tr(n.b);return Array.isArray(n.x)?z[n.m](n.p,m=>tr(n.x[i++]??m)):z[n.m](n.p,()=>tr(n.x))}return null}
function html(s){return s.split(/(<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<!--[\s\S]*?-->|<[^>]*>)/).map((p,i)=>i%2?(p[1]=='s'&&/^<s(tyle|cript|vg)/.test(p)?p:attr(p)):words.test(p)?/&\w+;|&#/.test(p)?en(tr(de(p))):tr(p):p).join('')}
// a sentence nobody remembers: try it without the space and the stop at its end, with a small first letter, without what follows a comma, in parts
function guess(s){const dd=/^(Day \d+), ((?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ [A-Z][a-z]{2})(?:, (.+))?$/.exec(s);if(dd)return dd.slice(1).filter(Boolean).map((x,i)=>tr(i==2?x[0].toUpperCase()+x.slice(1):x)).join('，'); // the line with the date at the top
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);if(m[1]||m[3]){const z=tr(m[2]);return z===m[2]?null:m[1]+z+m[3]}
  let z;const l=s[0]>='A'&&s[0]<='Z'?s[0].toLowerCase()+s.slice(1):s[0].toUpperCase()+s.slice(1);if((z=known(l))!=null&&z!==l)return z;
  const p=/^([\s\S]+?)(…|[.!?,:;])$/.exec(s);if(p&&(z=known(p[1]))!=null&&z!==p[1])return z+PU[p[2]];
  if(!/[.!?…]$/.test(s))for(const q of'.!?')if((z=known(s+q))!=null&&z!==s+q)return z.replace(/[。！？]$/,'');
  const qu=/^“([\s\S]+)”$/.exec(s);if(qu&&(z=tr(qu[1]))!==qu[1])return`“${z}”`;if((z=H.get(s)??HN?.(s)))return z;
  for(const[re,sep]of[[/(\n+)/,0],[/( · | \| | \/ | – )/,0],[/((?<=[.!?…”])\s+)(?=[A-Z“\d])/,1],[/(: )/,0],[/(, )/,2]]){const L=s.split(re);if(L.length<3)continue;let hit=0,un=0;const o=L.map((x,i)=>{if(i%2)return sep==1?'':ZH.get(x)??x;const y=known(x)??(sep==2?H.get(x)??HN?.(x):tr(x))??x;if(y!==x)hit++;else if(words.test(x))un++;return y});if(hit&&(sep!=2||!un))return tidy(o.join(''))}
  // a sentence with gaps that was put together where no mark is
  const w=/^[A-Za-z“’]+/.exec(s)?.[0];for(const[re,k]of F.get(w)||[]){const m=re.exec(s);if(m){const v=m.slice(1);const g=[...k.matchAll(/\{(\d+)\}/g)].map(q=>q[1]),o={};g.forEach((i,j)=>o[i]=v[j]);return fill(D(k),o)}}
  return null}
export function tr(s){if(!on||!D||typeof s!='string'||!words.test(s))return s;let z=cache.get(s);if(z!==undefined)return z;const seen=s;cache.set(s,s);z=known(s);
  if(z==null){if(/<\/?[a-z][^>]*>|<!--/i.test(s))z=html(s);else if((z=guess(s))==null){z=s;if(/[a-z]{2}/.test(s)&&miss.size<6000&&!hasZh.test(s))miss.add(s)}}
  if(z!==seen&&!z.includes('<'))z=z.replace(/([\u3400-\u9fff]) (?=[\u3400-\u9fff])/g,(m,c)=>c=='日'?m:c); // a hole filled with Chinese needs no space before it
  if(cache.size>CAP)cache.clear();cache.set(seen,z);if(z!==seen&&z.length<200&&!z.includes('<')){if(back.size>CAP)back.clear();back.set(z,seen)}return z}
const back=new Map(); // Chinese on the screen -> the English it stands for: what the game reads back from its buttons
G.tr=tr;
// ---------- the way to the screen ----------
function hook(){const of=(o,k)=>Object.getOwnPropertyDescriptor(o,k),NO=n=>{const t=n.nodeName;return t=='STYLE'||t=='SCRIPT'||n.parentNode?.nodeName=='STYLE'};
  const text=(o,k)=>{const d=of(o,k);if(!d?.set)return;Object.defineProperty(o,k,{...d,set(v){if(typeof v!='string'||NO(this))return d.set.call(this,v);const z=tr(v);if(z!==v){this.__e=v;this.__z=z}else if(this.__e)this.__e=this.__z=null;d.set.call(this,z)},get(){const v=d.get.call(this);return this.__e&&this.__z===v?this.__e:back.get(v)??v}})};
  text(Node.prototype,'textContent');text(HTMLElement.prototype,'innerText');text(CharacterData.prototype,'data');text(Node.prototype,'nodeValue');text(Document.prototype,'title');
  for(const[o,k]of[[HTMLElement.prototype,'title'],[HTMLInputElement.prototype,'placeholder'],[HTMLTextAreaElement.prototype,'placeholder'],[Element.prototype,'ariaLabel'],[HTMLImageElement.prototype,'alt']])text(o,k);
  for(const o of[Element.prototype,ShadowRoot.prototype]){const d=of(o,'innerHTML');if(d)Object.defineProperty(o,'innerHTML',{...d,set(v){d.set.call(this,typeof v=='string'&&!NO(this)?tr(v):v)}})}
  const ins=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(p,h){return ins.call(this,p,tr(h))};
  for(const o of[Element.prototype,DocumentFragment.prototype])for(const k of['append','prepend','replaceChildren']){const f=o[k];o[k]=function(...a){return f.apply(this,a.map(x=>typeof x=='string'&&!NO(this)?tr(x):x))}}
  for(const k of['before','after','replaceWith']){const f=Element.prototype[k];Element.prototype[k]=function(...a){return f.apply(this,a.map(x=>typeof x=='string'?tr(x):x))}}
  const cn=Document.prototype.createTextNode;Document.prototype.createTextNode=function(s){return cn.call(this,tr(s))};
  const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){return sa.call(this,k,typeof v=='string'&&/^(aria-label|title|placeholder|alt)$/.test(k)?tr(v):v)};
  // painted words: only whole sentences that are known; signs and names stay as they are painted
  const C=[CanvasRenderingContext2D.prototype,G.OffscreenCanvasRenderingContext2D?.prototype].filter(Boolean),paint=s=>typeof s=='string'&&/[a-z]{2}/.test(s)&&D?known(s)??s:s;for(const o of C)for(const k of['fillText','strokeText','measureText']){const f=o[k];o[k]=function(s,...a){return f.call(this,paint(s),...a)}}}
// the words that stand in the page itself
function page(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);for(const n of L)if(words.test(n.data)&&!/^(STYLE|SCRIPT)$/.test(n.parentNode?.nodeName))n.data=n.data;for(const e of root.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))for(const k of['aria-label','title','placeholder','alt'])if(e.hasAttribute(k))e.setAttribute(k,e.getAttribute(k))}
let HN=null; // the beginnings of sentences, when they came as numbers
const hole=k=>{const w=/^[A-Za-z“’]{2,}/.exec(k)?.[0];if(w&&/\{\d+\}/.test(k)&&!k.includes('<')){let L=F.get(w);if(!L)F.set(w,L=[]);let re=null;L.push([{exec:s=>(re??=new RegExp('^'+k.split(/\{\d+\}/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('([\\s\\S]+?)')+'$')).exec(s)},k])}};
const clean=()=>{H.clear();F.clear();cache.clear();HN=null},longest=()=>{for(const L of F.values())L.sort((a,b)=>b[1].length-a[1].length)};
/** lang/zh.json: {English: Chinese} */
export const use=d=>{const o=Object.assign(Object.create(null),d);D=k=>o[k];clean();for(const k in o){const z=o[k];if(!z)continue;const i=k.indexOf(',');if(i>2&&i<40&&!k.includes('{')){const h=k.slice(0,i),j=z.search(/[，,]/);if(!(h in o)&&!H.has(h)&&j>0)H.set(h,z.slice(0,j))}hole(k)}longest()};
/** lang/zh.bin, unzipped: the same without the English (tools/zhpack.cjs) */
export const useBin=b=>{const v=new DataView(b),n=v.getUint32(0,true),T=new TextDecoder(),h=JSON.parse(T.decode(new Uint8Array(b,4,n))),at=o=>v.getUint8(o+4)*4294967296+v.getUint32(o,true);let o=4+n;const e=o+h.n*5+h.h*9,Z=JSON.parse(T.decode(new Uint8Array(b,e))),M=new Map(),B=new Map();for(let i=0;i<h.n;i++,o+=5)M.set(at(o),i);for(let i=0;i<h.h;i++,o+=9)B.set(at(o),v.getUint32(o+5,true));
  D=k=>Z[M.get(num(k))];clean();HN=k=>{const i=B.get(num(k));if(i===undefined)return;const z=Z[i];return z.slice(0,z.search(/[，,]/))};for(const[,k]of h.gaps)hole(k);longest()};
if(on&&typeof document!='undefined'){document.documentElement.lang='zh-Hans';const url=new URL('../lang/zh.json',import.meta.url),json=r=>r.json().then(d=>(use(d),1)),d=await (G.zhFile||fetch(url)).then(async r=>{if(!/\.bin/.test(r.url))return json(r);if(!r.ok)return json(await fetch(url));useBin(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());return 1}).catch(()=>fetch(url).then(json)).catch(e=>(console.warn('lang',e.message),null));if(d){hook();document.title=document.title;page(document.body)}}
