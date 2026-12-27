// The red corner of a Chinese home in Ipoh. No two families keep the same one: the goddess of mercy, Lord Kwan, the old earth god, or the forebears under their family name;
// on the floor below, the small house of the lord of the place; in the kitchen, the god of the stove. Before this every home had the same 福, which is a New Year's paper and no altar.
// Loaded by js/homes.js, given to every set as k.shrine. Imports nothing.
// Facts: the floor tablet of Malaysia reads 五方五土龍神 (right) and 唐番地主財神 (left): en.wikipedia.org/wiki/Dizhu_shen. Order in the house, main god above, earth below, forebears beside: en.wikipedia.org/wiki/Shenism_in_Southeast_Asia.
const SER='"Noto Serif CJK SC","Songti SC","Microsoft YaHei",SimSun,serif',{min,PI,cos,sin}=Math;
// words above each other in a column: x the middle, y0 to y1 its height, all in parts of the board
const col=(c,w,h,t,x,y0,y1,q,f)=>{const L=[...t],s=(y1-y0)*h/L.length;c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.font= $t`900 ${min(s*.94,w*q)}px ${SER}`;L.forEach((a,i)=>c.fillText(a,x*w,y0*h+s*(i+.5)))};
// kind: [middle column, right line, left line, words across the top]; the right line is read first
const T={kwun:['南海觀世音菩薩','紫竹林中觀自在','白蓮座上現如來'],kwan:['關聖帝君','志在春秋功在漢','心同日月義同天'],pek:['福德正神','福而有德千家敬','正則為神萬世尊'],stove:['定福灶君','上天言好事','下地降吉祥'],land:['','五方五土龍神','唐番地主財神']};
const fore=n=>[n+'門堂上歷代祖先','祖功宗德流芳遠','子孝孫賢世澤長'];
// the board itself, for sign(): a red ground, a gold edge, the name in the middle, a couplet at the sides if the board is wide enough
const board=(kind,o={})=>(c,w,h)=>{const[m,r,l]=T[kind]||fore(kind),g=c.createLinearGradient(0,0,0,h),G=o.g||'#f0cc6a',e=min(w,h)*.035;g.addColorStop(0,o.a||'#b3241a');g.addColorStop(1,o.b||'#7d1610');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle=G;c.lineWidth=e*.8;c.strokeRect(e,e,w-2*e,h-2*e);c.lineWidth=e*.3;c.strokeRect(e*2.1,e*2.1,w-4.2*e,h-4.2*e);
  if(!m){col(c,w,h,r,.7,.1,.92,.34,G);col(c,w,h,l,.3,.1,.92,.34,G);return}
  const q=h/w,wide=w/h>.62;col(c,w,h,m,.5,.1,.92,wide?.26*min(1.4,q+.3):.6,G);if(wide){for(const s of[.27,.73]){c.fillStyle=G;c.globalAlpha=.5;c.fillRect(w*s,h*.12,e*.3,h*.78);c.globalAlpha=1}col(c,w,h,r,.86,.13,.9,.15,G);col(c,w,h,l,.14,.13,.9,.15,G)}};
export const shrine=k=>{const{at,bx,cy,la,ball,sign}=k,each=(n,f)=>{for(let i=0;i<n;i++)f(i)},joss=(x,y,z,h=.16)=>{la('gloss',0xb8862c,x,y,z,[[0,0],[.034,0],[.044,.03],[.038,.055],[0,.05]],12);each(3,i=>{bx('matte',0x8a2a1e,x-.014+i*.014,y+.05,z,.003,h,.003,0,0);ball('lamp',[3,.9,.3],x-.014+i*.014,y+.052+h,z,.0035)})},lamp=(x,y,z,s=1)=>{la('shine',0xb08a3c,x,y,z,[[0,0],[.02*s,0],[.008*s,.02*s],[.014*s,.045*s],[0,.045*s]],10);ball('lamp',[2.8,.55,.3],x,y+.066*s,z,.017*s,.026*s)},orange=(x,y,z)=>{each(3,i=>ball('gloss',0xe08a24,x+cos(i*2.1)*.03,y+.026,z+sin(i*2.1)*.03,.028));ball('gloss',0xe08a24,x,y+.07,z,.028)};
  return{board,
    // the house of the lord of the place: stands on the floor, looks to +z, back at 0. w wide
    land(w=.44,o={}){const h=w*1.02,d=w*.62,R=o.c||0xa3261b;bx('wood',R,0,0,d/2,w,.03,d,0,0);bx('wood',R,0,.03,.01,w,h*.8,.02,0,0);for(const s of[-1,1]){bx('wood',R,s*(w/2-.012),.03,d/2-.02,.024,h*.78,d-.04,0,0);bx('gloss',0xd2a040,s*(w/2-.012),.03,d-.03,.03,h*.78,.022,0,0)}
      bx('wood',R,0,h*.8+.02,d/2,w+.05,.022,d+.03,0,0);bx('gloss',0xd2a040,0,h*.8+.042,d*.42,w-.02,.022,d*.6,0,0);bx('wood',R,0,h*.8+.064,d*.38,w*.62,.02,d*.4,0,0);bx('gloss',0xd2a040,0,h*.8-.03,d-.03,w-.04,.045,.012,0,0);
      sign(w-.07,h*.7,0,.04+h*.37,.0225,0,board('land'),.5,420);joss(0,.03,d*.62,.1);for(const s of[-1,1])lamp(s*w*.33,.03,d*.5,.9);if(!o.bare){each(3,i=>cy('gloss',0xf1ead9,-.045+i*.045,.03,d*.86,.013,.02,.01,8));orange(w*.3,.03,d*.84)}},
    // the god of the stove: a narrow red paper on the tiles with its own small shelf. The back is the wall
    stove(y=1.7){sign(.17,.34,0,y+.24,.006,0,board('stove'),.35,420);bx('wood',0x8a2a1e,0,y-.02,.055,.24,.018,.11,0,0);joss(0,y-.002,.06,.1);for(const s of[-1,1])cy('gloss',0xf1ead9,s*.075,y-.002,.06,.014,.022,.011,8)},joss,lamp,orange}};
