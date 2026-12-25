// The look of each shop in the mall: floor, walls, ceiling, lamps, furniture colour, wall band, words and the show behind the glass.
// Shops of one kind share their shelves (js/mallfit/*); what is here makes them different from each other. Signs are words only.
// The lamps stand where they always stood and send the same light, so the baked light stays right.
import {poly,S,box,slab,face,ball,at,tilt,lathe,quad4,hash} from './mallkit.js';
const {PI,min,max,floor,round,abs,sin,cos}=Math;
// one line per shop: [names, {fl floor kind, fc floor colour, wc wall, ws wall style, cc ceiling, ce ceiling style, lp lamp, fix furniture, wd wood, tr band over the shelves, tx words on it, say words, win show behind the glass, ac second colour}]
// fl: tile wood carpet marble terrazzo concrete check · ws: plain slat tile brick wood panel stripe lattice half · ce: grid plain open slat raft beam · lp: panel line round globe cone spot
const L=[
 // clothes
 [/^voir/i,{fl:'marble',fc:0xe6e1d8,wc:0xf2efe9,ws:'panel',ce:'raft',lp:'round',fix:0xf5f2ec,wd:0x3a3330,tr:0x1f1e1e,tx:0xf4efe4,say:['NEW IN','WOMEN','MEN'],win:'arch',ac:0xc9a36a}],
 [/giordano/i,{fl:'wood',fc:0xc9ae88,wc:0xeceef0,ws:'half',ce:'grid',lp:'line',fix:0xf4f5f6,wd:0xb98f5e,tr:0x1c2c5a,tx:0xffffff,say:['LELAKI','WANITA','ASAS'],win:'frames',ac:0x1c2c5a}],
 [/^hla/i,{fl:'marble',fc:0x8d8984,wc:0x3d3b3c,ws:'panel',cc:0x2c2b2c,ce:'beam',lp:'spot',fix:0x4a4543,wd:0x5a3a26,tr:0x2a2828,tx:0xd8b67a,say:['MEN','SUIT','BUSINESS'],win:'frames',ac:0xd8b67a}],
 [/young hearts/i,{fl:'tile',fc:0xf3dfe0,wc:0xf8d9de,ws:'stripe',ce:'raft',lp:'globe',fix:0xfff6f4,wd:0xe9b8b0,tr:0xe58ea0,tx:0xffffff,say:['PAKAIAN TIDUR','SET','PROMO'],win:'discs',ac:0xf2a9b8}],
 [/edwin|levi/i,{fl:'concrete',fc:0x8b8782,wc:0xa9674a,ws:'brick',cc:0x232325,ce:'open',lp:'cone',fix:0x5a4636,wd:0x7a5434,tr:0x26282c,tx:0xf0e6d2,say:['DENIM','SLIM','STRAIGHT'],win:'cubes',ac:0xb0302a}],
 [/little beads/i,{fl:'wood',fc:0xd8bd94,wc:0xf5e9d2,ws:'plain',ce:'slat',lp:'globe',fix:0xf3e6cf,wd:0xb8834e,tr:0x6f9a94,tx:0xfff8ea,say:['MANIK','BUATAN TANGAN','KIT'],win:'leaf',ac:0xe0a458}],
 [/sorella/i,{fl:'wood',fc:0xb8926a,wc:0xf3ece6,ws:'panel',ce:'plain',lp:'round',fix:0xfaf5f0,wd:0x9a6e4c,tr:0x5b2a45,tx:0xf6dfe6,say:['BRA','SELESA','FIT'],win:'arch',ac:0xb0607e}],
 [/^drum/i,{fl:'concrete',fc:0x77756f,wc:0xd9d6cf,ws:'plain',cc:0x33332f,ce:'open',lp:'spot',fix:0x37352f,wd:0x8a6a44,tr:0x4d5a43,tx:0xf0ead8,say:['STREET','UTILITY','BASICS'],win:'cubes',ac:0xd97a2e}],
 [/dolly/i,{fl:'check',fc:0xf0e8e6,wc:0xead8ea,ws:'panel',ce:'raft',lp:'globe',fix:0xfbf4f8,wd:0xc9a1a8,tr:0xb79ac8,tx:0xffffff,say:['ACCESSORIES','LACE','GIFT SET'],win:'discs',ac:0xe9a8c4}],
 [/de beads/i,{fl:'terrazzo',fc:0xe6dccb,wc:0x1f4c4a,ws:'plain',ce:'plain',lp:'cone',fix:0xe9dcc2,wd:0x8a5e36,tr:0x1f4c4a,tx:0xe9c27a,say:['BATIK','MANIK','PERSALINAN'],win:'leaf',ac:0xe9c27a}],
 [/karyna/i,{fl:'marble',fc:0xe9ddcf,wc:0xf0e3d6,ws:'panel',ce:'raft',lp:'globe',fix:0xf6ecdf,wd:0xb98d5e,tr:0xb27d5c,tx:0xfff4e6,say:['KURUNG','KEBAYA','TUDUNG'],win:'arch',ac:0xd0a070}],
 [/^yfs/i,{fl:'concrete',fc:0xa6a19a,wc:0xd6d2ca,ws:'plain',cc:0xdedad2,ce:'beam',lp:'line',fix:0xcac4b8,wd:0xa9845a,tr:0x2b2b2b,tx:0xf4f1ea,say:['CONCEPT','NEW','LOCAL'],win:'frames',ac:0xe0b23a}],
 [/uniqlo/i,{fl:'wood',fc:0xd6b98e,wc:0xf5f5f3,ws:'plain',ce:'plain',lp:'line',fix:0xfafaf8,wd:0xd9bd92,tr:0xf5f5f3,tx:0xc8102e,say:['WOMEN','MEN','KIDS','BABY'],win:'plinth',ac:0xc8102e}],
 [/^dees/i,{fl:'wood',fc:0xa77f58,wc:0xe6dccb,ws:'wood',ce:'slat',lp:'round',fix:0xe9dfcf,wd:0x94683f,tr:0x7b8a6a,tx:0xfbf6e8,say:['LINEN','COTTON','CASUAL'],win:'leaf',ac:0x7b8a6a}],
 [/felancy/i,{fl:'carpet',fc:0xb9a0aa,wc:0xf4e4e8,ws:'stripe',ce:'raft',lp:'round',fix:0xfdf6f6,wd:0xc79aa4,tr:0xc8486e,tx:0xffffff,say:['LINGERIE','2 UNTUK RM69','SAIZ PENUH'],win:'frames',ac:0xc8486e}],
 [/energized/i,{fl:'concrete',fc:0x5c5d60,wc:0x2a2c31,ws:'lattice',cc:0x222326,ce:'open',lp:'line',fix:0x34363b,wd:0x4a4c50,tr:0xd7e02c,tx:0x1b1c1e,say:['ACTIVE','UNDERWEAR','SPORT'],win:'cubes',ac:0xd7e02c}],
 [/pierre cardin/i,{fl:'marble',fc:0xdcd3c8,wc:0xe9e1d6,ws:'panel',ce:'beam',lp:'round',fix:0xf3ede4,wd:0x5a3d2c,tr:0x26344e,tx:0xe9d9b8,say:['LINGERIE','CLASSIC'],win:'arch',ac:0x26344e}],
 [/hanzo/i,{fl:'wood',fc:0x5e4632,wc:0x27282b,ws:'slat',cc:0x1f2022,ce:'slat',lp:'spot',fix:0x35322f,wd:0x6a4a30,tr:0x8a2f2a,tx:0xf4e8d8,say:['JACKET','URBAN','TOKYO CUT'],win:'cubes',ac:0x8a2f2a}],
 [/etrend/i,{fl:'tile',fc:0xd9d9d6,wc:0xdfe6e8,ws:'stripe',ce:'grid',lp:'panel',fix:0xf2f4f4,wd:0x9a8a70,tr:0x2f7f8a,tx:0xffffff,say:['MEN','ONLINE PRICE','NEW'],win:'frames',ac:0x2f7f8a}],
 [/f\.o\.s/i,{fl:'tile',fc:0xcfcabf,wc:0xf4f1ea,ws:'plain',ce:'grid',lp:'line',fix:0xf6f6f2,wd:0xb08a58,tr:0xe0402c,tx:0xffffff,say:['KANAK-KANAK','LELAKI','WANITA','RUMAH'],win:'sale',ac:0xf4c430}],
 [/^dor$/i,{fl:'marble',fc:0x4b4846,wc:0xeae6df,ws:'panel',cc:0xf2efe9,ce:'beam',lp:'globe',fix:0xf1ece4,wd:0x2f2b29,tr:0x8f7a5a,tx:0xfdf7ea,say:['DRESS','EVENING'],win:'arch',ac:0x8f7a5a}],
 [/swaganz/i,{fl:'carpet',fc:0x8f867a,wc:0xefe4d2,ws:'panel',ce:'raft',lp:'cone',fix:0xf6ecdc,wd:0xa67c4e,tr:0x2f5a4c,tx:0xf0dcae,say:['JUBAH','TUDUNG','RAYA'],win:'arch',ac:0xc9a35c}],
 [/missha/i,{fl:'tile',fc:0xefe6dd,wc:0xf6e6dc,ws:'half',ce:'plain',lp:'round',fix:0xfcf4ee,wd:0xc89a72,tr:0xd08a72,tx:0xffffff,say:['MUSLIMAH','BASIC','PASTEL'],win:'leaf',ac:0xd08a72}],
 [/no deal/i,{fl:'concrete',fc:0x9a958c,wc:0xf2c12e,ws:'stripe',cc:0x3a3a3a,ce:'open',lp:'line',fix:0xe4e4e0,wd:0xa07a4a,tr:0x1d1d1d,tx:0xf2c12e,say:['RM 10','RM 15','LAST PIECE'],win:'sale',ac:0xd0242c}],
 [/^tnt/i,{fl:'tile',fc:0xbdb7ad,wc:0xe9e6e0,ws:'brick',ce:'open',cc:0x4a4a4c,lp:'cone',fix:0xe9e6e0,wd:0x7d5a3a,tr:0xc23a2a,tx:0xffffff,say:['SELECT','BUNDLE','VINTAGE'],win:'sale',ac:0x2a3a5a}],
 [/colegacy/i,{fl:'wood',fc:0xcdb594,wc:0xe9e2d6,ws:'half',ce:'slat',lp:'cone',fix:0xf2ebdf,wd:0xa88054,tr:0x5d6f62,tx:0xf8f2e2,say:['MODEST','DAILY','FAMILY'],win:'leaf',ac:0xc98a5a}],
 // shoes
 [/hush pup/i,{fl:'wood',fc:0x9c744c,wc:0xeadfcb,ws:'wood',ce:'plain',lp:'round',fix:0xf2e9d8,wd:0x8e6238,tr:0x4a3524,tx:0xf2dfb6,say:['COMFORT','LEATHER','CASUAL'],win:'plinth',ac:0x7a8a4a}],
 [/skechers/i,{fl:'carpet',fc:0x6c7078,wc:0xf0f2f5,ws:'half',ce:'grid',lp:'panel',fix:0xf6f8fa,wd:0x9a9ea4,tr:0x1c3a7a,tx:0xffffff,say:['WALKING','KIDS','SLIP ON','WORK'],win:'plinth',ac:0x3f8ad0}],
 [/converse/i,{fl:'concrete',fc:0x7a766f,wc:0xe9e5dc,ws:'brick',cc:0x202022,ce:'open',lp:'cone',fix:0x2a2a2c,wd:0x8a6442,tr:0x1c1c1e,tx:0xf4f2ec,say:['CANVAS','CLASSIC','CUSTOM'],win:'cubes',ac:0xc8242e}],
 [/^vans/i,{fl:'check',fc:0xeceae4,wc:0x1e1e20,ws:'plain',cc:0x1c1c1e,ce:'open',lp:'spot',fix:0x2c2c2e,wd:0x8d683f,tr:0xb8242c,tx:0xffffff,say:['SKATE','CLASSICS','SURF'],win:'cubes',ac:0xb8242c}],
 [/vincci/i,{fl:'marble',fc:0xe9e4dc,wc:0xf4ece4,ws:'panel',ce:'raft',lp:'globe',fix:0xfbf6f0,wd:0xc9a17a,tr:0xd9b8a4,tx:0x4a2c28,say:['HEELS','SANDAL','BAG'],win:'plinth',ac:0xc98a86}],
 [/^bata/i,{fl:'tile',fc:0xe2ddd4,wc:0xf4f2ee,ws:'plain',ce:'grid',lp:'line',fix:0xfaf8f4,wd:0xb58a5c,tr:0xc8202a,tx:0xffffff,say:['LELAKI','WANITA','SEKOLAH','SUKAN'],win:'plinth',ac:0xc8202a}],
 [/^opera/i,{fl:'carpet',fc:0x7d3a44,wc:0xefe3d3,ws:'stripe',ce:'beam',lp:'globe',fix:0xf7efe3,wd:0x8a5a3a,tr:0x6a1f2c,tx:0xf2dcae,say:['LADIES','EVENING'],win:'arch',ac:0xc9a35c}],
 [/two percent/i,{fl:'terrazzo',fc:0xded8cc,wc:0xd8e2dc,ws:'half',ce:'plain',lp:'round',fix:0xf4f6f2,wd:0xbf9668,tr:0x5f8a7a,tx:0xffffff,say:['FLATS','NEW','RM 59'],win:'discs',ac:0xe0a070}],
 [/red modani/i,{fl:'tile',fc:0xd6cfc6,wc:0xf0ebe4,ws:'plain',ce:'raft',lp:'round',fix:0xf6f1ea,wd:0x7d4a34,tr:0xa8202a,tx:0xffffff,say:['KASUT','BEG','JUALAN'],win:'sale',ac:0xa8202a}],
 // sports
 [/al-ikhsan/i,{fl:'concrete',fc:0x6a6d72,wc:0x1d4f9e,ws:'lattice',cc:0x24262a,ce:'open',lp:'line',fix:0xe4e7ea,wd:0x9a7a50,tr:0x1d5fb8,tx:0xffffff,say:['BOLA SEPAK','LARI','BADMINTON','JERSI'],win:'cubes',ac:0xf2d020}],
 [/adidas/i,{fl:'concrete',fc:0xb4b0a8,wc:0xf0efec,ws:'plain',cc:0x2a2a2c,ce:'open',lp:'line',fix:0xf0efec,wd:0xc09a68,tr:0x18181a,tx:0xffffff,say:['RUNNING','ORIGINALS','FOOTBALL'],win:'cubes',ac:0x2f6fc0}],
 [/puma/i,{fl:'wood',fc:0xb08a5c,wc:0xe9e6e2,ws:'half',cc:0x2c2a2a,ce:'beam',lp:'spot',fix:0xf2efea,wd:0xa87e4e,tr:0xa01a24,tx:0xffffff,say:['MOTORSPORT','RUN','TEAM'],win:'frames',ac:0xa01a24}],
 [/^nike/i,{fl:'wood',fc:0xc8a272,wc:0x232325,ws:'wood',cc:0x1c1c1e,ce:'open',lp:'spot',fix:0x2f2f31,wd:0xb98c58,tr:0xe2541b,tx:0xffffff,say:['BASKETBALL','RUNNING','TRAINING'],win:'cubes',ac:0xe2541b}],
 [/^anta/i,{fl:'tile',fc:0xc6c8cb,wc:0xf4f5f6,ws:'stripe',ce:'raft',lp:'line',fix:0xf6f7f8,wd:0x9a9ea4,tr:0xc8202c,tx:0xffffff,say:['RUNNING','LIFESTYLE'],win:'frames',ac:0xc8202c}],
 [/jd sports/i,{fl:'concrete',fc:0x55565a,wc:0x2b2c2f,ws:'tile',cc:0x18181a,ce:'open',lp:'line',fix:0x2e2f33,wd:0x54565a,tr:0xf4d21c,tx:0x161618,say:['SNEAKERS','NEW DROP','WOMEN'],win:'cubes',ac:0xf4d21c}],
 [/johnson/i,{fl:'carpet',fc:0x4c5056,wc:0xdadcde,ws:'half',ce:'grid',lp:'panel',fix:0xe4e6e8,wd:0x6a6e74,tr:0xb8241f,tx:0xffffff,say:['TREADMILL','GYM RUMAH','ANSURAN 0%'],win:'none',ac:0xb8241f}],
 // jewels and watches
 [/lazo/i,{fl:'carpet',fc:0x3a3f5a,wc:0x262a40,ws:'panel',cc:0xeae6de,ce:'raft',lp:'round',fix:0x3a3f58,wd:0x4a3a34,tr:0x20243a,tx:0xe9e4d4,win:'none',ac:0xcfd6e6}],
 [/city chain|city time/i,{fl:'marble',fc:0xd4ccc0,wc:0xe9e2d4,ws:'wood',ce:'beam',lp:'round',fix:0xf2ece0,wd:0x6a4428,tr:0x7a1f24,tx:0xf4dfae,win:'none',ac:0x7a1f24}],
 [/pandora/i,{fl:'wood',fc:0xd8c2a4,wc:0xf4dcd8,ws:'panel',ce:'raft',lp:'globe',fix:0xfff8f6,wd:0xe0c0b0,tr:0xf0cfca,tx:0x5a3a3c,win:'none',ac:0xe8b4ae}],
 [/diamond & pl/i,{fl:'marble',fc:0xefece6,wc:0xf2f0ea,ws:'panel',ce:'raft',lp:'round',fix:0xfafafa,wd:0x55504c,tr:0xc7c9cc,tx:0x33363c,win:'none',ac:0x9fb4c8}],
 [/tomei/i,{fl:'marble',fc:0xe3d3bb,wc:0x6a1228,ws:'panel',cc:0xf4e6cc,ce:'raft',lp:'globe',fix:0x7a1a30,wd:0x5a2a1e,tr:0x5a0f24,tx:0xf0d49a,win:'none',ac:0xe0b45a}],
 [/sk jewel/i,{fl:'marble',fc:0xf0e6e0,wc:0xf4e6e8,ws:'stripe',ce:'plain',lp:'round',fix:0xfff8f8,wd:0xc09a88,tr:0xc0405e,tx:0xffffff,win:'none',ac:0xc0405e}],
 [/elegant/i,{fl:'carpet',fc:0x4a4038,wc:0x3c2f26,ws:'wood',cc:0xe9dfce,ce:'beam',lp:'round',fix:0x5a4434,wd:0x5c3c24,tr:0x2c221b,tx:0xe2c284,win:'none',ac:0xe2c284}],
 [/g-shock/i,{fl:'concrete',fc:0x5a5a5c,wc:0x1e1f22,ws:'lattice',cc:0x18181a,ce:'open',lp:'line',fix:0x2b2c30,wd:0x3a3b3f,tr:0x141416,tx:0xf0b81c,win:'cubes',ac:0xf0b81c}],
 [/pl white/i,{fl:'marble',fc:0xe6e8ea,wc:0xdde4ea,ws:'panel',ce:'raft',lp:'round',fix:0xf4f8fb,wd:0x6a7480,tr:0x3f5a78,tx:0xf4f8fb,win:'none',ac:0xb8c8d8}],
 [/wah chan/i,{fl:'marble',fc:0xead7b4,wc:0xb01c20,ws:'panel',cc:0xfaeed0,ce:'raft',lp:'globe',fix:0xb8282a,wd:0x7a2a1c,tr:0xa0161c,tx:0xffe08a,win:'none',ac:0xffd060}],
 [/watatime/i,{fl:'wood',fc:0x7a5a3e,wc:0xd9d4ca,ws:'half',cc:0x2c2a28,ce:'open',lp:'cone',fix:0xeae4d8,wd:0x7d5836,tr:0x2f3a3e,tx:0xf0e8d6,win:'none',ac:0xd08a3a}],
 [/dzi/i,{fl:'wood',fc:0x6a3c26,wc:0xe4cfa4,ws:'wood',cc:0x6a2018,ce:'beam',lp:'globe',fix:0xead2a0,wd:0x6a2f1e,tr:0x7a1c16,tx:0xf4cf74,win:'none',ac:0xd9a33c}],
 // glasses
 [/o\.w\.l/i,{fl:'wood',fc:0xb58e60,wc:0x24473e,ws:'wood',ce:'slat',lp:'globe',fix:0xf0e6d4,wd:0x8a6038,tr:0x24473e,tx:0xf4e6c4,win:'leaf',ac:0xe0a040}],
 [/^mog/i,{fl:'terrazzo',fc:0xe0dcd4,wc:0xf4d44c,ws:'plain',ce:'plain',lp:'line',fix:0xfbfaf6,wd:0xd0a874,tr:0xf0c92e,tx:0x222222,win:'discs',ac:0x2a2a2a}],
 [/focus point/i,{fl:'tile',fc:0xe4e8ec,wc:0xeef3f8,ws:'stripe',ce:'grid',lp:'line',fix:0xfafcff,wd:0x8aa0b4,tr:0x1f5aa8,tx:0xffffff,win:'frames',ac:0xe8641c}],
 [/optical gall/i,{fl:'carpet',fc:0x4a5560,wc:0xe9e6e0,ws:'panel',ce:'beam',lp:'round',fix:0xf0ede6,wd:0x4a3a30,tr:0x343c46,tx:0xf0e8d6,win:'frames',ac:0x9a7a4a}],
 [/illusion/i,{fl:'tile',fc:0x3a3a40,wc:0xc8b8e0,ws:'half',cc:0x2a2832,ce:'open',lp:'cone',fix:0xf0ecf8,wd:0x6a5a80,tr:0x5a3a8a,tx:0xffffff,win:'discs',ac:0x6ad0d8}],
 // beauty
 [/body shop/i,{fl:'wood',fc:0xc4a47a,wc:0x1c4a34,ws:'wood',ce:'slat',lp:'cone',fix:0xf3eddc,wd:0xa67b4c,tr:0x1c4a34,tx:0xf4efdc,say:['BODY BUTTER','REFILL','GIFTS'],win:'gift',ac:0x7fa64a}],
 [/bath & body/i,{fl:'check',fc:0xf2f0ec,wc:0xf6f4f0,ws:'panel',ce:'beam',lp:'globe',fix:0xfcfbf8,wd:0xc4a078,tr:0x2f5f9a,tx:0xffffff,say:['CANDLES','FRAGRANCE','HAND SOAP'],win:'gift',ac:0x2f5f9a}],
 [/^sasa/i,{fl:'tile',fc:0xf6e6ec,wc:0xf6a8c4,ws:'stripe',ce:'raft',lp:'line',fix:0xfff8fb,wd:0xd890ac,tr:0xe84a8a,tx:0xffffff,say:['SKIN','MAKE UP','WANGIAN'],win:'discs',ac:0xe84a8a}],
 [/top secret|secret nail/i,{fl:'marble',fc:0x3c3a3e,wc:0x2e2a30,ws:'panel',cc:0x26242a,ce:'raft',lp:'globe',fix:0x3a343c,wd:0x4a3a40,tr:0x1f1c22,tx:0xe8b8a0,win:'arch',ac:0xe8b8a0}],
 [/shins/i,{fl:'wood',fc:0xe0c8a4,wc:0xf0efe9,ws:'plain',ce:'slat',lp:'round',fix:0xf8f6f0,wd:0xc8a070,tr:0xdfe6d8,tx:0x3a4a34,win:'leaf',ac:0x8aa878}],
 [/kiehl/i,{fl:'terrazzo',fc:0xd8d4cc,wc:0xf4f2ec,ws:'tile',ce:'beam',lp:'cone',fix:0xf4f0e6,wd:0x7a5230,tr:0x1c1c1c,tx:0xffffff,say:['APOTHECARY','SKINCARE','SINCE 1851'],win:'gift',ac:0xb02a24}],
 [/carnival/i,{fl:'tile',fc:0xe8d8f0,wc:0xe0c4f0,ws:'stripe',ce:'raft',lp:'globe',fix:0xfbf2ff,wd:0xc09ad0,tr:0x9a4ac0,tx:0xffffff,win:'discs',ac:0xf0a030}],
 [/marina/i,{fl:'marble',fc:0xdfe8ea,wc:0xd8eaec,ws:'half',ce:'plain',lp:'round',fix:0xf6fbfc,wd:0x7fa4a8,tr:0x3f8a94,tx:0xffffff,win:'leaf',ac:0x3f8a94}],
 [/ogawa/i,{fl:'carpet',fc:0x9a8a78,wc:0xe6dccc,ws:'panel',ce:'raft',lp:'round',fix:0xf2eadc,wd:0x7a5638,tr:0x5a3a2a,tx:0xf4e2c0,win:'none',ac:0xb08a4a}],
 [/gintell/i,{fl:'carpet',fc:0x5a5c62,wc:0xf0f0f0,ws:'half',ce:'beam',lp:'line',fix:0xf4f4f4,wd:0x54565c,tr:0xd0202c,tx:0xffffff,win:'none',ac:0xd0202c}],
 [/arokaya/i,{fl:'wood',fc:0xa87a4c,wc:0xefe2c8,ws:'slat',ce:'slat',lp:'cone',fix:0xf4e8d0,wd:0x94643a,tr:0x5f7a4a,tx:0xfaf2dc,win:'leaf',ac:0x5f7a4a}],
 [/super color/i,{fl:'check',fc:0xf0f0ee,wc:0x7ad0d8,ws:'stripe',ce:'grid',lp:'panel',fix:0xfafcfc,wd:0xd0b48a,tr:0xf0902a,tx:0xffffff,win:'discs',ac:0xf05a8a}],
 [/face wash/i,{fl:'tile',fc:0xeaf2f0,wc:0xf8e6cc,ws:'tile',ce:'plain',lp:'globe',fix:0xfffaf2,wd:0xe0b888,tr:0xf2b26a,tx:0x5a3a24,win:'discs',ac:0x7ac0b8}],
 // chemists
 [/watsons/i,{fl:'tile',fc:0xeef0ee,wc:0xe6f4f2,ws:'half',ce:'grid',lp:'line',fix:0xfafcfb,wd:0x9ac8c4,tr:0x00a09a,tx:0xffffff,say:['KESIHATAN','KULIT','RAMBUT','BAYI'],win:'gift',ac:0x7ac043}],
 [/caring/i,{fl:'tile',fc:0xf0eee8,wc:0xf0f6fb,ws:'plain',ce:'grid',lp:'panel',fix:0xfafcff,wd:0xa8c0d4,tr:0x1c6ab0,tx:0xffffff,win:'none',ac:0xe0301c}],
 [/guardian/i,{fl:'wood',fc:0xd8c09a,wc:0xfaf0e6,ws:'stripe',ce:'raft',lp:'line',fix:0xfdfaf6,wd:0xd0a878,tr:0xf06a1c,tx:0xffffff,win:'gift',ac:0x2a4a9a}],
 // home, books, toys
 [/montigo/i,{fl:'terrazzo',fc:0xd4d0c8,wc:0xe6e2da,ws:'plain',ce:'plain',lp:'round',fix:0xf6f3ee,wd:0xc09468,tr:0x2b3a42,tx:0xf4efe4,win:'plinth',ac:0xe08a5a}],
 [/my home one/i,{fl:'wood',fc:0xa8825a,wc:0xe4d8c4,ws:'half',ce:'beam',lp:'cone',fix:0xf0e6d6,wd:0x8a6038,tr:0x7a5a3c,tx:0xf8ecd2,win:'leaf',ac:0x5a7a8a}],
 [/mr\.d\.i\.y/i,{fl:'tile',fc:0xdad6cc,wc:0xf6d01c,ws:'plain',ce:'grid',lp:'line',fix:0xf6f6f2,wd:0xb08a58,tr:0xf6c81c,tx:0x1a1a1a,win:'none',ac:0xd0202a}],
 [/miniso/i,{fl:'wood',fc:0xdcc49c,wc:0xf6f4f0,ws:'plain',ce:'raft',lp:'round',fix:0xfcfaf6,wd:0xdcb888,tr:0xd0202a,tx:0xffffff,say:['PLUSH','BLIND BOX','BEAUTY','TRAVEL'],win:'gift',ac:0xf0a8b0}],
 [/cuckoo/i,{fl:'marble',fc:0xe4e4e4,wc:0xf4f4f4,ws:'half',ce:'raft',lp:'line',fix:0xfafafa,wd:0xb0956e,tr:0xc82a30,tx:0xffffff,win:'none',ac:0xc82a30}],
 [/coway/i,{fl:'wood',fc:0xd0b48c,wc:0xe4f0f6,ws:'panel',ce:'plain',lp:'round',fix:0xf8fbfd,wd:0xbf9a68,tr:0x2a9ad0,tx:0xffffff,win:'none',ac:0x2a9ad0}],
 [/goodnight/i,{fl:'carpet',fc:0x6a7488,wc:0x2f3a56,ws:'panel',ce:'raft',lp:'globe',fix:0xeae6de,wd:0x7a5a40,tr:0x26304a,tx:0xf4e2b8,win:'none',ac:0xe0b860}],
 [/popular/i,{fl:'tile',fc:0xe4ddd0,wc:0xf6f2ea,ws:'plain',ce:'grid',lp:'line',fix:0xf2e8d8,wd:0xc89c64,tr:0xe0202a,tx:0xffffff,say:['BUKU SEKOLAH','NOVEL','ALAT TULIS','KANAK-KANAK','\u66f8'],win:'gift',ac:0xf4c430}],
 [/century/i,{fl:'wood',fc:0x8a6544,wc:0xe9dfca,ws:'wood',ce:'plain',lp:'cone',fix:0xe6d6b8,wd:0x7a5230,tr:0x2f4a3a,tx:0xf2e2b4,say:['NOVEL','AGAMA','SEJARAH','KOMIK'],win:'leaf',ac:0xb8562c}],
 [/mr\.toy/i,{fl:'check',fc:0xf4f2ee,wc:0xa51f52,ws:'stripe',cc:0x1d3f63,ce:'raft',lp:'globe',fix:0xfaf6f0,wd:0x3f9ac8,tr:0xa51f52,tx:0xf6e02a,say:['KERETA','BLOK','BONEKA','TEDDY','PERMAINAN'],win:'none',ac:0x1d3f63}],
 [/green party/i,{fl:'wood',fc:0xd8bc92,wc:0xeef4e6,ws:'half',ce:'slat',lp:'cone',fix:0xfaf8f0,wd:0xc09058,tr:0x6aa84a,tx:0xffffff,say:['PENCIL','STICKER','CRAFT'],win:'discs',ac:0xf0a0b0}],
 [/color rubber/i,{fl:'tile',fc:0xf2eee6,wc:0xfbe6a8,ws:'stripe',ce:'open',cc:0xf4f0e6,lp:'globe',fix:0xfffaf0,wd:0xf0a860,tr:0x2f8ac0,tx:0xffffff,say:['LOOM','WARNA','KIT'],win:'discs',ac:0xf05a5a}],
 [/box hunt/i,{fl:'concrete',fc:0x8a8a90,wc:0x3a2a6a,ws:'lattice',cc:0x201c30,ce:'open',lp:'line',fix:0xeae6f6,wd:0x5a4a8a,tr:0xf06a2a,tx:0xffffff,say:['BLIND BOX','FIGURE','LIMITED'],win:'cubes',ac:0x5ae0d0}],
 // things with a plug
 [/senq/i,{fl:'tile',fc:0xe0dcd6,wc:0xf4f0ea,ws:'half',ce:'grid',lp:'panel',fix:0xf8f6f2,wd:0x9a8468,tr:0xe05a1c,tx:0xffffff,ac:0xe05a1c}],
 [/lg sub/i,{fl:'wood',fc:0xc4a67e,wc:0xefe9e4,ws:'panel',ce:'raft',lp:'line',fix:0xf8f4f0,wd:0xb08a62,tr:0xa50034,tx:0xffffff,ac:0xa50034}],
 [/y2 cam/i,{fl:'carpet',fc:0x3c4048,wc:0x2a2d33,ws:'lattice',cc:0x1e2024,ce:'open',lp:'spot',fix:0x3a3d44,wd:0x4a4e56,tr:0x1c1e22,tx:0xf0b83a,ac:0xf0b83a}],
 [/itworld/i,{fl:'tile',fc:0xced6dc,wc:0xdfeaf4,ws:'half',ce:'grid',lp:'line',fix:0xf6fafd,wd:0x7a92a8,tr:0x1a4a8a,tx:0xffffff,ac:0x3aa0e0}],
 [/bmstar/i,{fl:'carpet',fc:0x4a5a70,wc:0xe6e6ea,ws:'stripe',ce:'beam',lp:'panel',fix:0xf2f2f6,wd:0x6a7080,tr:0x3a2f7a,tx:0xffffff,ac:0x7a6ae0}],
 [/pc image|pc care/i,{fl:'tile',fc:0xb8bcc0,wc:0x26303a,ws:'lattice',cc:0x20262c,ce:'open',lp:'line',fix:0xdfe4e8,wd:0x5a646e,tr:0x1a8a5a,tx:0xffffff,ac:0x40e0a0}],
 [/machines/i,{fl:'wood',fc:0xc8a878,wc:0xf6f6f6,ws:'plain',ce:'plain',lp:'panel',fix:0xfafafa,wd:0xd0ac7c,tr:0xf0f0f0,tx:0x333333,ac:0x888888}],
 [/maxis/i,{fl:'wood',fc:0xd0b48a,wc:0x1a8a3a,ws:'half',ce:'raft',lp:'round',fix:0xf6faf4,wd:0xb8945e,tr:0x1a8a3a,tx:0xffffff,ac:0x9ad04a}],
 [/celcom/i,{fl:'tile',fc:0xe2e4ee,wc:0x1c3aa0,ws:'half',ce:'grid',lp:'line',fix:0xf8f9ff,wd:0x8a94c0,tr:0x1c3aa0,tx:0xf6d01c,ac:0xf6d01c}],
 [/u mobile/i,{fl:'concrete',fc:0xb8b4ae,wc:0xe8641c,ws:'stripe',cc:0x343230,ce:'open',lp:'round',fix:0xfaf6f2,wd:0xb8906a,tr:0xe8641c,tx:0xffffff,ac:0x2a2a2a}],
 [/xox/i,{fl:'tile',fc:0xd8d4d8,wc:0xe8302a,ws:'half',ce:'grid',lp:'panel',fix:0xf8f4f4,wd:0x9a8a8a,tr:0x2a2024,tx:0xffffff,ac:0xe8302a}],
 [/huawei/i,{fl:'wood',fc:0xd4bc98,wc:0xf4f2ee,ws:'panel',ce:'raft',lp:'line',fix:0xfcfaf8,wd:0xcaa678,tr:0xf0eeea,tx:0xc8202a,ac:0xc8202a}],
 [/oppo/i,{fl:'terrazzo',fc:0xe2e4e0,wc:0xe6f0ea,ws:'plain',ce:'plain',lp:'round',fix:0xfafcfa,wd:0xb4a07c,tr:0x0c5a3c,tx:0xffffff,ac:0x1a9a5a}],
 [/vivo/i,{fl:'tile',fc:0xdce2f2,wc:0xdfe6fa,ws:'panel',ce:'raft',lp:'line',fix:0xfafbff,wd:0x90a0d0,tr:0x3a5af0,tx:0xffffff,ac:0x3a5af0}],
 [/xiaomi/i,{fl:'wood',fc:0xdcc8a4,wc:0xfafafa,ws:'plain',ce:'plain',lp:'line',fix:0xfcfcfc,wd:0xd8b888,tr:0xf06a1c,tx:0xffffff,ac:0xf06a1c}],
 [/realme/i,{fl:'concrete',fc:0x9a9a98,wc:0xf4c81c,ws:'half',cc:0x2c2c2c,ce:'open',lp:'line',fix:0xf6f4ec,wd:0x8a8478,tr:0xf4c81c,tx:0x1a1a1a,ac:0x1a1a1a}],
 [/samsung/i,{fl:'marble',fc:0xd4d6da,wc:0x20242c,ws:'panel',ce:'raft',lp:'line',fix:0xf4f6f8,wd:0x5a606a,tr:0x101418,tx:0xffffff,ac:0x2f6fe0}],
 [/infinix/i,{fl:'tile',fc:0xbcc4c0,wc:0xd8f0d8,ws:'stripe',ce:'beam',lp:'line',fix:0xf6faf6,wd:0x8aa08a,tr:0x2aa04a,tx:0xffffff,ac:0xb0e020}],
 [/pdc/i,{fl:'tile',fc:0xd6d2ca,wc:0xf0e6d8,ws:'plain',ce:'grid',lp:'panel',fix:0xf4f0e8,wd:0xa88a60,tr:0xd02a2a,tx:0xffe04a,ac:0xffe04a}],
 [/gadget hub/i,{fl:'concrete',fc:0x6a6c74,wc:0x2a2c3a,ws:'lattice',cc:0x1c1e28,ce:'open',lp:'line',fix:0xe0e2ec,wd:0x4a4e60,tr:0x6a3ae0,tx:0xffffff,ac:0x3ae0e0}],
 [/v cell/i,{fl:'tile',fc:0xe4ded4,wc:0xe0eef2,ws:'stripe',ce:'grid',lp:'panel',fix:0xf6fafb,wd:0x8ab0ba,tr:0x1a7a8a,tx:0xffffff,ac:0xf09a2a}],
 [/cases of mine/i,{fl:'check',fc:0xf4eef2,wc:0xf4c8d8,ws:'plain',ce:'raft',lp:'globe',fix:0xfff6fa,wd:0xe0a8bc,tr:0x7a5ac0,tx:0xffffff,ac:0xf0a0c0}],
 // eating and playing, after the photos
 [/^hock kee/i,{fl:'mosaic',fc:0xcfccc4,wc:0xf4e8d2,ws:'plain',cc:0xf7efdf,ce:'tray',lp:'round',fix:0xf6ecd8,wd:0x8a5c38,tr:0xb8713e,tx:0xfff4e0,win:'none',ac:0xb8713e}],
 [/^lam fong/i,{fl:'mosaic',fc:0xd6d2c4,wc:0x2f6b45,ws:'half',ce:'beam',lp:'cone',fix:0xf2ead6,wd:0x5a3a22,tr:0x2f6b45,tx:0xf4e6b8,win:'none',ac:0x2f6b45}],
 [/^shihlin/i,{fl:'tile',fc:0xd8cfc2,wc:0x7b1a22,ws:'tile',cc:0x2a2224,ce:'open',lp:'line',fix:0xf4ece0,wd:0x8a5a34,tr:0x7b1a22,tx:0xffffff,win:'none',ac:0xe0b040}],
 [/^subway/i,{fl:'tile',fc:0xd9d4c8,wc:0x2f7d46,ws:'half',ce:'grid',lp:'panel',fix:0xf6f4ea,wd:0xa87c4a,tr:0x2f7d46,tx:0xf6d63a,win:'none',ac:0xf6c81c}],
 [/^born/i,{fl:'terrazzo',fc:0xe4ddcf,wc:0x4f9a94,ws:'tile',ce:'slat',lp:'globe',fix:0xf8f2e4,wd:0xb98d5e,tr:0x2f3f9a,tx:0xffffff,win:'none',ac:0x2f3f9a}],
 [/^molly fantasy/i,{fl:'soft',fc:0xe8e2d2,wc:0x8fce5a,ws:'stripe',ce:'grid',lp:'panel',fix:0xfaf8f0,wd:0xd8b06a,tr:0x5da532,tx:0xffffff,win:'none',ac:0xf07ab0}],
 [/^k box/i,{fl:'carpet',fc:0x5a2470,wc:0x171822,ws:'panel',cc:0x101118,ce:'beam',lp:'spot',fix:0x24263a,wd:0x3a2a3a,tr:0x101118,tx:0xff4a40,win:'none',ac:0x2a5cff}],
 [/^chateraise/i,{fl:'wood',fc:0xd9bf96,wc:0xf7ede0,ws:'half',ce:'raft',lp:'round',wd:0xb98a5c,tr:0xf2d9c0,tx:0x2a2320,win:'none',ac:0xc0504e}],
 [/^souper/i,{fl:'terrazzo',fc:0xcfc4b2,wc:0x4a1c14,ws:'wood',ce:'slat',lp:'cone',wd:0x7a4a2c,tr:0x4a1c14,tx:0xfff4e0,win:'none',ac:0xd8a24a}],
 [/^black canyon/i,{fl:'wood',fc:0x7a4f30,wc:0xb5653a,ws:'brick',cc:0x2c211a,ce:'beam',lp:'cone',wd:0x5a3822,tr:0x3a2014,tx:0xfff4e0,win:'none',ac:0xe8a050}],
 [/^bananabro/i,{fl:'tile',fc:0xe0dccf,wc:0x3f7a3a,ws:'slat',cc:0x2b2f28,ce:'open',lp:'cone',wd:0x9a6a3c,tr:0x3f7a3a,tx:0xfff4e0,win:'none',ac:0xf0c83a}],
 [/^the chicken rice/i,{fl:'mosaic',fc:0xdcd4c0,wc:0xf0dfb8,ws:'wood',ce:'beam',lp:'globe',wd:0x7a3a22,tr:0xa8202a,tx:0xfff4e0,win:'none',ac:0xb0282a}],
 [/^marrybrown/i,{fl:'tile',fc:0xe8e2d8,wc:0xc8202a,ws:'half',ce:'raft',lp:'round',wd:0xb98a58,tr:0xc8202a,tx:0xfff4e0,win:'none',ac:0xf4b62a}],
 [/^sushi king/i,{fl:'wood',fc:0xc9a878,wc:0xe9dfca,ws:'slat',ce:'slat',lp:'globe',wd:0xb08a5a,tr:0x1a1a1a,tx:0xfff4e0,win:'none',ac:0xc83a30}],
 [/^burger king/i,{fl:'concrete',fc:0x8c857b,wc:0x8a4a2c,ws:'brick',cc:0x2a2522,ce:'open',lp:'line',wd:0x8a5c36,tr:0x5a2a14,tx:0xfff4e0,win:'none',ac:0xe8962a}],
 [/^a&w/i,{fl:'check',fc:0xf2eadc,wc:0xe07a1c,ws:'stripe',ce:'beam',lp:'cone',wd:0x7a4a2a,tr:0xe07a1c,tx:0xfff4e0,win:'none',ac:0x4a200c}],
 [/^baskin/i,{fl:'check',fc:0xfaf2f4,wc:0xf4b8d0,ws:'stripe',ce:'raft',lp:'globe',wd:0xe8b0a0,tr:0xf4b8d0,tx:0x2a2320,win:'none',ac:0x2a3a8a}],
 [/^llao/i,{fl:'tile',fc:0xf4f6ee,wc:0x9ac83a,ws:'half',ce:'plain',lp:'round',wd:0xd0b48a,tr:0x9ac83a,tx:0x2a2320,win:'none',ac:0xe84a7a}],
 [/^koong woh/i,{fl:'marble',fc:0xd0c8b6,wc:0x2f4a38,ws:'wood',ce:'beam',lp:'globe',wd:0x5a3322,tr:0x2f4a38,tx:0xfff4e0,win:'none',ac:0xd8a840}],
 [/^mixue/i,{fl:'tile',fc:0xf4f0ee,wc:0xe0303a,ws:'stripe',ce:'grid',lp:'panel',wd:0xe8c0a8,tr:0xe0303a,tx:0xfff4e0,win:'none',ac:0xe0303a}],
 [/^oiso/i,{fl:'wood',fc:0xa07a50,wc:0x2b2c2e,ws:'tile',cc:0x232326,ce:'open',lp:'cone',wd:0x7a5434,tr:0x2b2c2e,tx:0xfff4e0,win:'none',ac:0xd04a2a}],
 [/^legend of tea/i,{fl:'wood',fc:0x8a6642,wc:0xe6d9be,ws:'slat',ce:'slat',lp:'globe',wd:0x7a5230,tr:0x3f5a3c,tx:0xfff4e0,win:'none',ac:0x8aa04a}],
 [/^penang road/i,{fl:'mosaic',fc:0xd8d6c6,wc:0x2f7a6a,ws:'half',ce:'beam',lp:'globe',wd:0x6a4228,tr:0x2f7a6a,tx:0xfff4e0,win:'none',ac:0x4fa84a}],
 [/^myeongdong/i,{fl:'concrete',fc:0xb0aaa2,wc:0xf2c4cc,ws:'tile',cc:0xe8e4e0,ce:'open',lp:'line',wd:0xc89a70,tr:0xe04a5a,tx:0xfff4e0,win:'none',ac:0xe04a5a}],
 [/^boat noodle/i,{fl:'wood',fc:0x9a7248,wc:0x3a6a72,ws:'wood',ce:'slat',lp:'cone',wd:0x8a5a34,tr:0x3a6a72,tx:0xfff4e0,win:'none',ac:0xe0a03a}],
 [/^ayam penyet/i,{fl:'tile',fc:0xd9cdb8,wc:0xc8862a,ws:'brick',ce:'beam',lp:'cone',wd:0x8a5530,tr:0xa8321c,tx:0xfff4e0,win:'none',ac:0xa8321c}],
 [/^jinjak/i,{fl:'concrete',fc:0xa8a29a,wc:0xf0c42a,ws:'half',cc:0x2e2c2a,ce:'open',lp:'line',wd:0x9a7448,tr:0x1c1c1c,tx:0xfff4e0,win:'none',ac:0xd0302a}],
 [/^zus/i,{fl:'terrazzo',fc:0xd8dce4,wc:0x16307a,ws:'half',ce:'raft',lp:'line',wd:0xc09a6a,tr:0x16307a,tx:0xfff4e0,win:'none',ac:0x3a6ae0}],
 [/^starbucks/i,{fl:'concrete',fc:0x857d72,wc:0x2f4a3e,ws:'wood',cc:0x2a2826,ce:'open',lp:'cone',wd:0x7a5636,tr:0x1f3a30,tx:0xfff4e0,win:'none',ac:0xc89a5a}],
 [/^salon du/i,{fl:'marble',fc:0xdccfc0,wc:0x4a2c22,ws:'panel',cc:0xf0e4d4,ce:'raft',lp:'globe',wd:0x6a4030,tr:0x4a2c22,tx:0xfff4e0,win:'none',ac:0xd0a060}],
 [/^chagee/i,{fl:'marble',fc:0xe4dccc,wc:0x1c2a5a,ws:'panel',ce:'beam',lp:'round',wd:0xa8845a,tr:0x1c2a5a,tx:0xfff4e0,win:'none',ac:0xc8a868}],
 [/^wars sb/i,{fl:'concrete',fc:0x6e6c6a,wc:0x9a4a34,ws:'brick',cc:0x222224,ce:'open',lp:'line',wd:0x5a3a28,tr:0x1c1c1e,tx:0xfff4e0,win:'none',ac:0xb0302a}],
 [/^hair port/i,{fl:'marble',fc:0xe6dfd8,wc:0xd8c0b4,ws:'half',ce:'raft',lp:'globe',wd:0xc0987a,tr:0x6a4a5a,tx:0xfff4e0,win:'none',ac:0xb07a8a}],
 [/^funtasi/i,{fl:'soft',fc:0xe4e0d0,wc:0x3ab0e0,ws:'stripe',cc:0xf4f0e6,ce:'open',lp:'globe',wd:0xe0b070,tr:0x3ab0e0,tx:0xfff4e0,win:'none',ac:0xffc83a}],
 [/^wonder zone/i,{fl:'soft',fc:0x5a4a8a,wc:0x5a1c8a,ws:'lattice',cc:0x1c1830,ce:'open',lp:'line',wd:0x7a5aa0,tr:0x5a1c8a,tx:0xfff4e0,win:'none',ac:0xf0d040}],
 // services
 [/rosemary/i,{fl:'terrazzo',fc:0xdcd6c8,wc:0xe6ecdc,ws:'wood',ce:'slat',lp:'cone',fix:0xf6f2e6,wd:0xa87c4c,tr:0x4f6b48,tx:0xf8f0dc,ac:0xd8788a}],
 [/pahlawan/i,{fl:'marble',fc:0xd6cebc,wc:0x1f4a3a,ws:'panel',ce:'grid',lp:'panel',fix:0xeee6d2,wd:0x6a4428,tr:0x1a3f32,tx:0xf4cc4a,ac:0xf4cc4a}],
 [/travel for/i,{fl:'carpet',fc:0x4a6a8a,wc:0xd8ecf6,ws:'half',ce:'plain',lp:'line',fix:0xf6fafc,wd:0xb8946a,tr:0x1a7ab0,tx:0xffffff,ac:0xf4a020}],
 [/beaulife/i,{fl:'wood',fc:0xd0b894,wc:0xf0eae4,ws:'half',ce:'raft',lp:'round',fix:0xfaf8f4,wd:0xb89a78,tr:0x8a6a8a,tx:0xffffff,ac:0xc0a0c0}],
 [/klinik/i,{fl:'tile',fc:0xe0e8e6,wc:0xe4f2ee,ws:'half',ce:'grid',lp:'panel',fix:0xfafcfc,wd:0xa8b8b0,tr:0x1a8a7a,tx:0xffffff,ac:0xd02a2a}],
 [/ebony/i,{fl:'wood',fc:0x8a5e38,wc:0x7d4a2c,ws:'wood',cc:0x26211d,ce:'beam',lp:'cone',fix:0xd8c4a0,wd:0x6e4426,tr:0x231a14,tx:0xf0c878,ac:0xb8302a}],
 [/hip hop/i,{fl:'wood',fc:0x9a7a54,wc:0x2a2a30,ws:'brick',cc:0x1a1a1e,ce:'open',lp:'spot',fix:0x3a3a42,wd:0x5a4a3a,tr:0xe0308a,tx:0xffffff,ac:0x30e0c0}],
 [/say cheese/i,{fl:'check',fc:0xf4ecd8,wc:0xf8d060,ws:'half',ce:'plain',lp:'globe',fix:0xfff8e6,wd:0xd8a860,tr:0xf0a820,tx:0x3a2a14,ac:0xf06a4a}],
];
// names nobody knows get one of these by their number
const REST={fashion:[17,18,22,25],shoes:[31,32],jewellery:[36,46],home:[62],phones:[88,90],food:[],cafe:[]};
const FLR={tile:S.tile,wood:S.boards,carpet:S.carpet,marble:S.marble,terrazzo:S.terr,mosaic:S.wtile,soft:S.plastic,concrete:S.wall,check:S.tile};
const BIG=/department|supermarket|foodcourt|cinema|bowling|arcade/;
// the look of a shop, or null: then the kind's own look counts alone
export function brand(u){if(u.brand!==undefined)return u.brand;let q=null;if(u&&!u.hall){const big=BIG.test(u.kind);q=L.find(l=>l[0].test(u.n||u.name||''))?.[1]||null;if(!q&&!big&&REST[u.kind]?.length)q=L[REST[u.kind][floor((u.seed||0)*97)%REST[u.kind].length]]?.[1]||null}return u.brand=q}
const lum=c=>((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255,sat=c=>{const a=max(c>>16&255,c>>8&255,c&255),b=min(c>>16&255,c>>8&255,c&255);return a?(a-b)/a:0};
export const scale=(c,k)=>[16,8,0].reduce((s,q)=>s*256+max(0,min(255,round((c>>q&255)*k))),0);
const blend=(a,b,t)=>[16,8,0].reduce((s,q)=>s*256+round((a>>q&255)*(1-t)+(b>>q&255)*t),0);

// floor, walls, ceiling and lamps of one shop. The places of the lamps and what they tell the light maps are those of shell() in js/mall.js
export function shell(q,l,w,d,h,{lamp}={}){const X=w/2,G=FLR[q.fl]||S.tile,cc=q.cc??0xf3f1ec,dark=lum(cc)<.4,A=w*d;
  if(q.fl=='check'){const n=max(2,round(w/1.1)),m=max(2,round(d/1.1)),a=w/n,b=d/m,c2=q.ac!=null&&lum(q.ac)<.3?q.ac:0x2a2a2c;slab(G,q.fc,-X,0,X,d,.004);if(A<200)for(let i=0;i<n;i++)for(let j=i&1;j<m;j+=2)slab(G,c2,-X+i*a,j*b,-X+(i+1)*a,(j+1)*b,.006)}
  else if(q.fl=='soft'){const n=max(3,round(w/1.6)),m=max(3,round(d/1.6)),a=w/n,b=d/m,C=[0xd8443a,0xf4c93a,0xee9638,0x5cb04a];slab(S.carpet,q.fc,-X,0,X,d,.004);for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i*3+j*5)%7<5)slab(G,C[(i+j*3+floor(hash(i,j)*2))%4],-X+i*a+.01,j*b+.01,-X+(i+1)*a-.01,(j+1)*b-.01,.012)}
  else if(q.fl=='mosaic'){slab(G,q.fc,-X,0,X,d,.004);const g=A<260?.62:1.24;let e=0;for(let z=.5;z<d-.3;z+=g/2,e^=1)for(let x=-X+.5+e*g/2;x<X-.3;x+=g)slab(G,e?0x2c2d2e:0x8d8f90,x-.055,z-.055,x+.055,z+.055,.0055)}
  else{slab(G,q.fc,-X,0,X,d,.004);if(q.fl!='carpet'&&A<200&&w>5){const c=blend(q.fc,q.tr??0x6a5a48,.35);for(const s of[-1,1])slab(G,c,s*(X-.62)-.05,.5,s*(X-.62)+.05,d-.5,.006)}}
  // walls
  const wall=(x,z,ry,L,k)=>at(x,0,z,ry,()=>{const ws=q.ws,c=q.wc,M=ws=='slat'?S.slat:ws=='tile'?S.wtile:ws=='brick'?S.brick:ws=='wood'?S.boards:S.matte;face(M,ws=='half'?0xf1efea:c,0,0,0,L,h);
    if(ws=='half')box(S.paint,c,0,0,.012,L,1.15,.024);
    if(ws=='stripe'){const n=max(2,round(L/.7)),c2=blend(c,lum(c)>.55?0xffffff:0x000000,.4);for(let i=0;i<n;i+=2)face(S.matte,c2,(i+.5-n/2)*L/n,0,.008,L/n,h)}
    if(ws=='panel'){const n=max(1,round(L/1.6)),c2=blend(c,lum(c)>.5?0x6a5a48:0xffffff,.16);for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n,W=L/n-.3;for(const[a,b,e,f]of[[0,.35,W,.03],[0,h-.35,W,.03]])box(S.paint,c2,x+a,b,.01,e,f,.02,16|4|8);for(const s of[-1,1])box(S.paint,c2,x+s*W/2,.35,.01,.03,h-.7,.02,16)}}
    if(ws=='lattice'){const n=max(2,round(L/.8)),c2=q.ac!=null?blend(c,q.ac,.25):c;for(let i=1;i<n;i++)box(S.metal,c2,(i-n/2)*L/n,2.3,.02,.03,h-2.35,.04,16|1|2);for(let y=2.45;y<h-.1;y+=.32)box(S.metal,c2,0,y,.02,L,.03,.04,16|4|8)}
    box(S.paint,dark?0x2a2a2c:0x5a5854,0,0,.008,L,.1,.016,16|4)});
  wall(0,d,PI,w,0);wall(X,d/2,-PI/2,d,1);wall(-X,d/2,PI/2,d,2);
  // ceiling
  const ce=q.ce||'grid';if(ce!='tray')slab(ce=='grid'?S.grid:S.matte,cc,-X,0,X,d,h,-1);
  // a big oval let into the ceiling, light hidden in its edge
  else{const n=28,a=w*.36,b=d*.32,cz=d*.42,E=Array.from({length:n},(_,i)=>{const t=i/n*2*PI,p=v=>Math.sign(v)*abs(v)**.62;return[p(cos(t))*a,cz+p(sin(t))*b]}),y=h-.17;slab(S.matte,0xfffaf0,-a,cz-b,a,cz+b,h-.004,-1);poly(S.matte,cc,[[-X,0],[X,0],[X,d],[-X,d]],[E],y,-1);for(let i=0;i<n;i++){const p=E[i],e=E[(i+1)%n];quad4(S.cove,0xffe6b8,[p[0],y,p[1],e[0],y,e[1],e[0],h-.005,e[1],p[0],h-.005,p[1]])}}
  if(ce=='raft'&&w>3.4&&d>3.4){const e=.42,y=h-.13;for(const s of[-1,1]){box(S.matte,0xf7f5f0,s*(X-e/2),y,d/2,e,.13,d,1|2|8);box(S.matte,0xf7f5f0,0,y,s<0?e/2:d-e/2,w-2*e,.13,e,8|16|32)}for(const s of[-1,1])box(S.cove,q.ac!=null&&sat(q.ac)>.3?blend(0xfff0d8,q.ac,.35):0xffe9c8,s*(X-e+.012),y+.05,d/2,.02,.035,d-2*e)}
  if(ce=='slat'){const c=q.wd??0xa67c4c,n=min(46,max(4,round(d/.36)));for(let i=0;i<n;i++)box(S.wood,c,0,h-.13,(i+.5)*d/n,w-.1,.12,.055,8|16|32)}
  if(ce=='beam'){const c=dark?scale(cc,1.35):blend(cc,0x9a8a74,.18),n=max(1,round(w/2.6)),m=max(1,round(d/2.8));for(let i=1;i<n;i++)box(S.matte,c,(i-n/2)*w/n,h-.18,d/2,.16,.18,d,1|2|8);for(let j=1;j<m;j++)box(S.matte,c,0,h-.18,j*d/m,w,.18,.16,8|16|32)}
  if(ce=='open'){const c=dark?scale(cc,1.9):0xcfccc4,r=.17,Z=[];for(const s of w>6?[-1,1]:[1])for(let i=0;i<=1;i++)Z.push(s);const xs=w>6?[-w*.27,w*.27]:[w*.2];for(const x of xs){at(x,h-.24,0,0,()=>tilt(0,0,0,PI/2,0,0,()=>lathe(S.metal,dark?0x8d9195:0xb8bcc0,0,.2,0,[[r,0],[r,d-.4]],8)));for(let z=1.2;z<d-.6;z+=2.4){box(S.metal,0x6c7074,x,h-.43,z,.4,.03,.05,63);for(const s of[-1,1])box(S.metal,0x6c7074,x+s*.19,h-.42,z,.012,.42,.012,51)}}
    for(let z=.9;z<d;z+=2.8)box(S.metal,c,0,h-.07,z,w,.07,.07,8|16|32);box(S.metal,dark?0x55585c:0xa0a4a8,0,h-.13,d/2,.3,.05,d,1|2|8)}
  // lamps
  const lv=max(...l.light),nx=max(1,round(w/2.6)),nz=max(1,round(d/2.8)),big=A>260,y0=h-(ce=='slat'||ce=='open'||ce=='beam'?.16:ce=='tray'?.175:0);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i+.5-nx/2)*w/nx,z=(j+.5)*d/nz,s=(i+j)%2||big?1.16:.58,e=big?.28:.58;fixture(q.lp||'panel',x,y0,z,s,e,lv,q,(i+j)%2);lamp?.(x,z,s,e,lv)}
  return l}
const ring=(r,n=10)=>Array.from({length:n},(_,i)=>[cos(i/n*2*PI)*r,sin(i/n*2*PI)*r]);
const disc=(s,c,x,y,z,r,n=10)=>at(x,0,z,0,()=>{const p=ring(r,n);for(let i=1;i<n-1;i++)geoTri(s,c,p[0],p[i],p[i+1],y)});
const geoTri=(s,c,a,b,d,y)=>quad4(s,c,[a[0],y,a[1],b[0],y,b[1],d[0],y,d[1],d[0],y,d[1]]);
function fixture(t,x,y,z,w,d,lv,q,odd){const c=lv>.6?0xfff6e6:lv>.4?0xf2d9b0:0x8a6a4a,E=lv>.6?S.lamp:S.soft,blk=lum(q.cc??0xf3f1ec)<.4||q.ce=='open'?0x1f2022:0xe9e7e2;
  if(t=='line'){box(S.paint,blk,x,y-.3,z,.1,.07,1.9,1|2|4|16|32);slab(E,c,x-.04,z-.93,x+.04,z+.93,y-.301,-1);for(const s of[-1,1])box(S.metal,0x8d9196,x,y-.24,z+s*.7,.008,.24,.008,51);return}
  if(t=='round'){const r=odd?.34:.26;lathe(S.paint,0xf4f2ee,x,y-.09,z,[[r,0],[r,.09]],12);disc(E,c,x,y-.091,z,r-.02,12);return}
  if(t=='globe'){const n=q.ce=='raft'?.42:.34;for(const s of odd?[-1,0,1]:[0]){const Y=y-n-.1*abs(s);box(S.metal,0xb08a4a,x+s*.36,Y+.1,z+s*.1,.007,y-Y-.1,.007,51);ball(E,c,x+s*.36,Y,z+s*.1,odd?.085:.13,odd?.085:.13,8)}return}
  if(t=='cone'){const r=.19,Y=y-.62,m=q.ac!=null&&sat(q.ac)>.25?q.ac:0x2a2a2c;box(S.metal,0x2a2a2c,x,Y+.2,z,.008,.42,.008,51);lathe(S.gloss,m,x,Y,z,[[r,0],[r*.82,.08],[.045,.18],[.035,.23],[0,.235]],12);disc(E,c,x,Y+.012,z,r-.012,12);return}
  if(t=='spot'){box(S.metal,blk,x,y-.05,z,.035,.035,1.9,63);for(const s of[-1,0,1])at(x,y-.17,z+s*.68,(s+1.4)*1.9+x,()=>{box(S.metal,blk,0,.05,0,.02,.08,.02,51);tilt(0,0,0,.55,0,0,()=>{lathe(S.paint,blk,0,-.09,0,[[.045,0],[.045,.15],[0,.152]],8);disc(E,c,0,-.091,0,.038,8)})});return}
  slab(E,c,x-w/2,z-d/2,x+w/2,z+d/2,y-.012,-1);box(S.paint,0xdedbd4,x,y-.02,z,w+.05,.02,d+.05,1|2|16|32)}

// furniture in the colours of the house: near-white and plain wood take the brand's own; dark things, goods and pictures stay
export function tint(b,q){const M=new Map(),fix=q.fix,dark=fix!=null&&lum(fix)<.5,f=(m,c)=>{if(typeof c!='number')return c;const k=m+c;let r=M.get(k);if(r!==undefined)return r;r=c;const a=lum(c),s=sat(c);if(m=='wood'&&q.wd!=null)r=scale(q.wd,max(.7,min(1.45,(a||.4)/.55)));else if((m=='satin'||m=='matte')&&fix!=null&&a>.74&&s<.17)r=scale(fix,max(.82,min(1.04,a/.9)));M.set(k,r);return r};
  return{...b,box:(m,c,...a)=>b.box(m,f(m,c),...a),geo:(m,c,...a)=>b.geo(m,f(m,c),...a),cyl:(m,c,...a)=>b.cyl(m,f(m,c),...a),sign:(t,bg,fg,...a)=>b.sign(t,bg,bg==null&&dark&&(fg??0)!=null&&lum(fg??0xffffff)<.35?0xf4f0e6:fg,...a)}}

// ---------- the show behind the glass: a back panel half the height, stands at different heights, things that hang, small lamps ----------
const GIFT=[0xb0252c,0xe8dcc4,0x2f5f48,0xc79a4a,0x33405e];
const box2=(m,c,x,y,z,w,h,d,ry)=>at(x,y,z,ry||0,()=>box(m,c,0,0,0,w,h,d,63));
const parcel=(x,y,z,s,i,ry)=>{const c=GIFT[i%5],r=GIFT[(i+1)%5];at(x,y,z,ry,()=>{box(S.paint,c,0,0,0,s,s*.72,s);box(S.gloss,r,0,.001,0,s*.16,s*.725,s*1.012);box(S.gloss,r,0,.001,0,s*1.012,s*.725,s*.16);for(const a of[-.6,.6])box2(S.gloss,r,a*s*.16,s*.72,0,s*.2,s*.07,s*.09,a)})};
export function windows(u,q,d1){if(!q||q.win=='none'||!q.win||u.w<4)return;const w=u.w,[d0,d1_]=u.door,ac=q.ac??0xb0302a,base=u.h0||2.8;
  for(const s of[-1,1]){const a=s<0?-w/2+.34:d1_+.14,c=s<0?d0-.14:w/2-.34,L=c-a;if(L<.95)continue;const v=floor(hash(u.seed*31,s+3)*97);at((a+c)/2,0,.62,PI,()=>{const Z=-.36,W=min(L*.92,3.4),T=q.win,top=base-.12;
    // back panel: never the full width, so one still looks into the shop beside it
    if(T=='arch'){const r=min(.62,L*.36),H=1.45;box(S.matte,ac,0,.02,Z,2*r,H,.05,63);const n=14;for(let i=0;i<n;i++){const p=i/n*PI,e=(i+1)/n*PI;quad4(S.matte,ac,[0,H+.02,Z+.026,cos(p)*r,H+.02+sin(p)*r,Z+.026,cos(e)*r,H+.02+sin(e)*r,Z+.026,cos(e)*r,H+.02+sin(e)*r,Z+.026]);if(d1)quad4(S.cove,0xffe9c8,[cos(p)*r,H+.02+sin(p)*r,Z+.03,cos(p)*(r+.03),H+.02+sin(p)*(r+.03),Z+.03,cos(e)*(r+.03),H+.02+sin(e)*(r+.03),Z+.03,cos(e)*r,H+.02+sin(e)*r,Z+.03])}}
    else if(T=='frames'){const n=max(1,min(3,floor(L/.8)));for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n,ww=min(.72,L/n-.12),hh=1.5+.35*((i+v)%2),y=.35+.18*((i+v)%2);for(const e of[-1,1])box(S.paint,ac,x+e*ww/2,y,Z+.04*i,.05,hh,.05,63);for(const e of[0,1])box(S.paint,ac,x,y+e*hh,Z+.04*i,ww+.05,.05,.05,63)}}
    else if(T=='discs'){const n=max(2,min(6,round(L/.45)));for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n,r=.13+.11*hash(i,v),y=top-.25-.75*hash(v,i),col=[ac,q.tr,0xffffff,q.wc][(i+v)%4]??ac;at(x,y,Z+.12*(i%3),(hash(i,v+2)-.5)*.9,()=>{const N=d1?18:10;for(let k=0;k<N;k++){const p=k/N*2*PI,e=(k+1)/N*2*PI;quad4(S.paint,col,[0,0,.004,cos(p)*r,sin(p)*r,.004,cos(e)*r,sin(e)*r,.004,cos(e)*r,sin(e)*r,.004]);quad4(S.paint,col,[0,0,-.004,cos(e)*r,sin(e)*r,-.004,cos(p)*r,sin(p)*r,-.004,cos(p)*r,sin(p)*r,-.004])}box(S.metal,0xc8c8c8,0,r,0,.004,top+.1-y-r,.004,51)})}}
    else if(T=='cubes'){const n=max(2,min(5,round(L/.5)));for(let i=0;i<n;i++){const e=.34+.1*((i*7+v)%3)/2,x=(i+.5-n/2)*L/n,H=1+((i*5+v)%3);for(let k=0;k<H;k++)if(k<2||d1){const y=.12+k*(e+.012);box(S.paint,(i+k+v)%4==0?ac:lum(q.fix??0xffffff)<.5?0x3a3b3f:0xe9e6df,x,y,Z,e,e,.3,1|2|4|16);if((i+k+v)%4)box(S.matte,0x1a1a1c,x,y+.03,Z+.151,e-.06,e-.06,.002,16)}}}
    else if(T=='leaf'){const n=max(2,min(6,round(L/.5)));for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n+.1*(hash(i,v)-.5),len=.5+.6*hash(v,i);box(S.cloth,0x5a6a44,x,top-len,Z,.012,len,.012,51);const m=d1?7:4;for(let k=0;k<m;k++){const y=top-len+k*len/m,e=k%2?1:-1,g=[0x5f7f4a,0x7f9a5a,0x4a6a40][(k+i)%3];const q=(a,b,c)=>[x+e*a,y+b,Z+c];for(const f of[1,0]){const l=[q(0,0,0),q(.05,-.045,.03),q(.105,-.06,.035),q(.15,-.045,.02)],r=[q(0,0,0),q(.04,.03,.0),q(.095,.02,.01),q(.15,-.045,.02)];for(let v_=0;v_<3;v_++){const A=[...l[v_],...l[v_+1],...r[v_+1],...r[v_]];if(v_==0){A.splice(9,3,...q(0,.004,0))}else if(v_==2)A.splice(6,3,...q(.15,-.041,.02));quad4(S.cloth,g,f^(e<0)?A:[...A.slice(9),...A.slice(6,9),...A.slice(3,6),...A.slice(0,3)])}}}}}
    else if(T=='sale'){const n=max(1,min(3,round(L/1)));for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n,y=top-.95-.18*((i+v)%2);box(S.paint,i%2?ac:0xd0242c,x,y,Z,.5,.85,.012,63);for(const e of[-1,1])box(S.metal,0xb8bcc0,x+e*.2,y+.85,Z,.004,.4,.004,51)}}
    else if(T=='plinth'){const n=max(2,min(5,round(L/.55)));for(let i=0;i<n;i++){const x=(i+.5-n/2)*L/n,H=.9+.5*((i*3+v)%3);box(S.paint,(i+v)%3==1?ac:scale(q.fix??0xf4f0e8,.94),x,0,Z,L/n-.1,H,.1,63)}}
    // parcels: it is the end of the year; every window has some, a gift window has a hill of them
    {const n=T=='gift'?min(9,max(3,round(L*3))):d1?2:1;for(let i=0;i<n;i++){const s_=T=='gift'?.2+.16*hash(i,v+5):.17+.08*hash(i,v+5),row=T=='gift'?floor(i/3):0,x=T=='gift'?((i%3)-1)*min(.42,L*.27)+row*.08:(i?1:-1)*(L/2-.16),y=.12+(row?row*.26:0);parcel(x,y,T=='gift'?Z+.1+.1*(i%2):.26,s_,i+v,hash(v,i+9)*1.4)}}
    if(d1){const n=max(1,round(L/.75));box(S.metal,0x2a2b2e,0,top+.02,.2,L-.1,.03,.03,63);for(let i=0;i<n;i++)tilt((i+.5-n/2)*L/n,top-.04,.18,-.5,0,0,()=>{lathe(S.metal,0x2a2b2e,0,-.03,0,[[.032,0],[.032,.1],[0,.102]],7);disc(S.lamp,0xfff2dc,0,-.031,0,.026,7)})}
  })}}
