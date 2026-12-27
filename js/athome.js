// What people wear in their own house in Ipoh: a singlet and shorts, a blouse and house slippers, pyjamas in the month after a birth. No jeans and boots, no safety vest over the drawing table.
// It also gives the old men of these homes faces of their own: before, one and the same uncle sat in eleven of them.
// Loaded by js/homes.js. {set:{person:fit}}, a fit as js/folk.js tailors it; old 1 = the marks of age on a younger head, bare 1 = slippers. The clothes on the right of || are for phones, which load no further files.
import {LITE} from './lite.js';
const G=[0x6f6c69,0x8a8784,0xa9a6a2,0x57504b],lite=(a,b)=>LITE?b:a;
const old=(head,body,hair,x)=>({l:{id:'m_co'},f:{head,body,hair:G[hair],old:1,bare:1,h:.97,w:1.02,...x}}),one=(head,body,x)=>({l:{id:head},f:{head,body,bare:1,...x}}),SING=lite('m_b2','m_i4');
const HOME={
 hc_wheels:{yoong:old('m_c1','m_c2',0,{top:0x3f5a72,bot:0x3b3a36,fat:.02}),hao:one('m_c4','m_c2',{top:0x34363a,bot:0x5b5242})},
 hc_eggs:{kit:one('m_c4','m_c4',{top:0x8aa886,bot:0x3a4456})},
 hc_doors:{han:one('f_c3','f_c7',{top:0xc9b48a,bot:0x3b3a36,hair:0x22160f,style:'bun'})},
 hc_teacher:{lai:old('m_c3','m_i2',2,{top:0xc3d2da,bot:0x33383f,glass:1})},
 hc_first:{yee:one('f_c7','f_c7',{top:0xdcc9a6,bot:0x4a5568}),hoe:one('m_c2','m_c2',{top:0x4f7a5a,bot:0x2a3038,jean:1,glass:1})},
 hc_tin:{shek:old('m_co',SING,1,{top:0xe4e0d2,bot:0x5b5242,w:.98}),yan:one('f_c1','f_c5',{top:0x7a9a94,bot:0x33304a,kind:0,scale:.7})},
 airwell:{seng:old('m_co2',lite('m_b6','m_i4'),2,{top:0xdfe3dc,bot:0x4a4238,fat:.025})},
 te_tuition:{lau:one('f_c6','f_c5',{top:0x5f7f9a,bot:0x2c3138,skirt:1,glass:1,kind:9}),ah:old('m_c2','m_c4',1,{top:0xb8a888,bot:0x4a4238,fat:.02})},
 te_mahjong:{lucy:one('f_c3','f_c7',{top:0x9c4a5a,bot:0x3a3a40,style:'perm',hair:0x2a1a14})},
 shPhoto:{hew:old('m_c2','m_i3',0,{top:0x6a3a40,bot:0x2c2e34,glass:1,bare:0,shoe:0x2a1c16})},
 shKopi:{choy:old('m_co2',SING,1,{top:0xeeeade,bot:0x3f4650,fat:.02})},
 shBird:{loh:old('m_co',lite('m_b6','m_i4'),2,{top:0x4f7a6a,bot:0x5b5242})},
 ha_baby:{jun:one('m_c1','m_c2',{top:0x7f9aa8,bot:0x5a5f66}),yan:one('f_c2','f_c5',{top:0xc98f96,bot:0xc98f96,dots:0xf0e6d0,kind:0,scale:.6,hair:0x1a1310,style:'bun'})},
 ha_feed:{fatt:old('m_c3','m_c2',0,{top:0xe6e2d6,bot:0x33302c,fat:.028})},
 hb_village:{boon:one('m_c3','m_c4',{top:0xb0705a,bot:0x3a3d40})},
 hb_loft:{faiz:one('m_m1','m_c2',{top:0x2f3338,bot:0x6e6552})},
 hb_porch:{sum:old('m_c1','m_c4',2,{top:0xd8d2c0,bot:0x4a4238,glass:1})},
 hb_lane:{fatt:old('m_co2',SING,0,{top:0xd9d4c4,bot:0x33302c})}};
export const dressed=SETS=>{for(const s in HOME)for(const p in HOME[s]){const q=SETS[s]?.fam?.[p],{l,f}=HOME[s][p];if(q&&typeof q.l!='function')q.l={...q.l,...l,fit:{g:l.id[0],...f}}}};
