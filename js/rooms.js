// Which room stands behind a door: one table, read by the place's name first and by the map's type second.
// [room, words in the name (Malay, English, Chinese), map types]. The first line that fits wins, so narrow words stand above wide ones.
const T=[
 ['worship',/masjid|surau|mosque|temple|\bkuil|tokong|\btong$|洞$|\bchurch|gereja|chapel|cathedral|gurdwara|vihara|(?<!tadika )methodist|礼堂|gospel|庙|廟|[宫宮寺祠]|krematorium|coffin|casket|funeral|pengebumian|kubur|memorial park|殡|棺|教会|教會|教堂|佛堂|观音|觀音/,/worship|religious/],
 ['clinic',/k[lt]inik|clinic|dental|dentist|pergigian|hospital(?!ity)|ultrasound|dialysis|physio|fisio|\bdr\.? |surgery|x-?ray|makmal|诊所|診所|医务所|醫務所|医院|醫院|牙科/,/hospital|clinic|dental|surgery|care_fac|diagnost|medic|health|emergency_(dep|or)|reproductive|laborator/],
 ['classroom',/perpustakaan|\blibrary|sekolah|school|tadika|taska|tuisyen|tuition|academy|akademi|kolej|college|universit|learning|kindergarten|educare|day ?care|(child|kids?) ?care|\bsm[jk]k?\b|^sk\b|\bsj?k ?\(|pusat minda|montessori|补习|補習|幼儿园|幼兒園|学校|學校|安亲|小学|中学/,/school|education|learning|college|universit|campus|tutor|library/],
 ['optician',/optic|optik|optom|\bspecs|spectacle|eye ?wear|glasses|cermin mata|kaca mata|眼[镜鏡睛]/,/optic|vision/],
 ['salon',/salon|saloon|salun|barber|gunting|\bhair|hairdo|rambut(?!an)|\bnails?\b|manicure|beaut(y|é)(?! suppl)|kecantikan|\bspa\b|lash|make ?up|slimming|facial|aesthetic|massage|(\b|_)urut(\b|_)|reflexolog|理[发髮]|美容|[发髮][廊型艺藝]|美[发髮甲睫]|按摩|养生馆/,/salon|barber|personal_or_beauty|wellness|tattoo/],
 ['laundry',/\bdobi|laundr|洗衣/,/laundry/],
 ['jewel',/jewel|kedai emas|goldsmith|\bgold (shop|&)|diamond|permata|pajak gadai|ar-?rahnu|swarovski|\bjade\b|watch|jam tangan|kedai jam|珠[宝寶]|(?<!五)金[铺鋪行饰飾]|当[店铺]|當[店鋪]|[钟鐘]表|白玉/,/gold|jewel|pawn/],
 ['tea',/tea merchant|tea trad|tea shop|hing tea|purple cane|\bteh\b.*(kedai|perniagaan)|茶[行庄莊叶葉]/,/tea_(merchant|shop|house)/],
 ['pharmacy',/farmasi|pharmac|medical hall|dispens|\bubat|\bherb|\bjamu|medicine|medical suppl|apothec|sinseh|\btcm\b|药|藥|中医|中醫|保健|参茸|參茸/,/pharmac|chinese_medicine|complementary/],
 ['bakery',/baker|\broti (?!canai|john)|\bbread|\bcakes?\b|\bkek\b|pastr|patisser|confection|donut|doughnut|croissant|\btarts?\b|egg roll|面[包飽]|麵包|蛋糕|西[饼餅]|糕/,/bakery/],
 ['florist',/flori?st|flora|flower|\bbunga\b|bouquet|blossom|nurser(y|i)|semaian|landscap|orchid|bonsai|花[店屋坊艺藝]|[鲜鮮]花/,/florist/],
 ['biscuit',/biscuit|biskut|cookie|heong ?pia|hiong ?pia|\bgifts?\b(?!.*(flor|flow))|souvenir|hadiah|cenderahati|cenderamata|cendera|ole-?ole|\bsnack|kacang pu|peanut|groundnut|cand(y|ies)|chocolate|dried meat|kerepek|keropok|kuih|肉[干乾]|香[饼餅]|[饼餅][家干乾]|花生|[礼禮]品|土[产產]|特[产產]|hallmark|joss|incense|神料|纸料/,/biscuit|snack|souvenir|dried_meat|gift|craft_shop|joss|incense|prayer|trophies/],
 ['pets',/\bpets?\b|petshop|ipetz|aquari|aquatic|\baqua\b|haiwan|kucing|宠物|寵物|水族/,/\bpet|_pet|animal|aquarium/],
 ['toys',/\btoys?\b|mainan|\bhobby|plamo|collectib|balloon|belon|\brc\b|figur|comic|玩具/,/toy|hobby|arcade|gaming/],
 ['shoes',/kasut|\bshoes?\b|footwear|sandal|slipper|sneaker|leather|luggage|handbag|\bbags?\b|\bbeg\b|bata\b|鞋|皮[包具]/,/shoe/],
 ['sports',/\bsports? (?!toto|centre|club|bar)|sukan|\bgolf (?!club|cours|resort)|badminton|\bbikes?\b|bicycle|basikal|\bcycl(e|ing)|fishing|pancing|tackle|outdoor|camping|脚车/,/sporting_goods/],
 ['carpets',/carpet|karpet|permaidani|地毯/,/x^/],
 ['fabric',/silk|sutera|textile|tekstil|sarees?|kedai kain|fabric|\bkain\b|batik|songket|embroider|sulaman|布[行庄莊店]|绸|綢|pulicat/,/textile|fabric/],
 ['clothes',/buti[kq]|boutique|fashion|fesyen|tailor|jahit|\bbaju|pakaian|cloth(ing|es|\b)|apparel|tudung|hijab|muslimah|bridal|pengantin|wedding|kebaya|\bwear\b|menswear|uniform|\bjeans?\b|couture|garment|\bdress|lingerie|t-?shirts?\b|\bjersey|\bbundle|attire|服[装裝饰]|[时時][装裝]|裁[缝縫]|婚[纱紗]|成衣/,/fashion|cloth|bridal|tailor|uniform/],
 ['furniture',/furnitur|perabot|perabut|mattress|tilam|sofa|rattan|rotan|bedding|curtain|langsir|家[具私]|[传傳]家|床|kitchen cabinet|kabinet|cabinet|interior|\bdecor|sweetdream|goodnite/,/furnitur|furnish|bedding/],
 ['books',/book|\bbuku|stationer|alat tulis|\bpustaka|popular\b|magazine|书[局店]|書[局店]|文[具房]/,/book|stationer|office_supp/],
 ['workshop',/tyre|tayar|\btires?\b|motorcycle|motosikal|\bmotors?\b|\bauto(?!count|mation)|\bcars?\b(?! park)|stesen minyak|petrol|car ?wash|kereta|bengkel|garage|\bbatter(y|i)|spare ?part|exhaust|aksesori kereta|4x4|轮胎|輪胎|汽[车車修]|摩[托哆]/,/automotive|vehicle|auto_|_dealer|petrol|gas_station|fueling|workshop|tyre|car_|motor/],
 ['hardware',/hardware|\bbesi\b|\bpaints?\b|kedai cat\b|\btools?\b|perkakas|machiner|\bbolt|timber|\bkayu|\bsteel|alumin|\bglass\b|locks?mith|\bkunci|plumb|\bpaip|\bpipe|\btiles?\b|jubin|lighting|\blamp|sanitary|cement|simen|diy\b|d\.i\.y|building material|bahan binaan|五金|油漆|钢铁|玻璃|灯/,/hardware|tool_shop|building_or|home_service|door_shop|safe_shop|lighting|glass_and|canvas/],
 ['electric',/ele[ck]tri[ck]|appliance|air ?-?cond|aircond|\baudio|\bradio\b|piano|music (?!bar)|muzik|guitar|电[器业]|電[器業]|冷气|冷氣/,/electronics|music_shop|musical|electric_util/],
 ['phones',/phone|\bmobiles?\b|u ?mobile|\brealme|\boppo\b|\bvivo\b|xiaomi|infinix|hotlink|\bhp world|telefon|bimbit|tele(kom|co)|\bvap[eoru]|telecommunic|gadget|comput|komputer|laptop|camera|kamera|digital|\bcyber|i\.?t\.? (centre|solution|repair)|softw|\btech\b|手[机機]|电[脑腦讯訊话]|電[腦訊話]|通[讯訊]/,/phone|telecom|technical_service|technology/],
 ['bank',/\bbank\b(?! rakyat holdings)|maybank|\bcimb\b|\brhb\b|\batm\b|money chang|pengurup|remit|western union|\bbsn\b|[银銀]行|[兑兌][换換]|kewangan/,/^bank|_bank|\batm$|money_/],
 ['karaoke',/karaoke|\bktv\b|\bk ?room\b|\bkarok\b|\bk ?box\b|^enco\b/,/x^/],
 ['bar',/\bbars?\b(?!ber)|\bpub\b|karaoke|\bktv\b|\bwines?\b|liquor|whisky|\bbeers?\b|night ?club|taproom|cocktail|lounge|speakeasy|酒吧/,/^bar$|lounge|nightlife|karaoke|dance_club|music_venue|(?<!non_)alcoholic_beverage|comedy|casino/],
 ['fruit',/fruit|buah|durian|pomelo|limau bali|水果|果[栏欄]|榴[莲槤蓮]|柚/,/fruit|pomelo/],
 ['cafe',/kopi ?tiam|kedai kopi|\bkopi\b|coffee ?shop|white coffee|\bwarung|roti canai|mamak|gerai|medan selera|food ?court|food cent|hawker|茶[室餐]|咖啡店|茶店|小食[中档]|白咖啡/,/kopitiam|food_court|stall/],
 ['coffee',/caf[eé]\b|\bkafe\b|minuman|coffee|espresso|roaster|\bboba|bubble tea|tealive|chagee|chatime|\btea\b|dessert|ice ?cream|gelato|茶[姬饮]|奶茶|皇茶|咖啡|甜品|smoothie|juice/,/^cafe$|coffee|(?<!and_)beverage|dessert|juice/],
 ['restaurant',/resto|restaurant|\bfoods? (?!indust|trad|sdn|suppl|distrib)|\bnasi\b|\bme+\b|\blaksa|satay|tom ?yam|\bmakan|seafood|\bgrill|steak|western|sushi|ramen|pizza|burger|chicken|roasted|\bayam|\bikan|catering|katering|bistro|dim sum|noodle|kitchen|dapur|curry|\bkari|porridge|tau ?fu|bak kut|[饭飯]|[炒河]粉|酒[家楼樓]|食[堂馆坊]|餐|小炒|海鲜|海鮮|鸡|雞|粥|火[锅鍋]|肉骨茶|[面麵]$/,/restaurant|eatery|food_truck|fast_food|food_and_drink|food_service|roast|curry_mee|chicken|supper/],
 ['home',/home ?-?stay|guest ?house|apartment|pangsapuri|residenc|condo|rumah (pangsa|tumpangan)|\bvilla\b|kondominium|kuarters|民宿|jagaan|nursing home|old folks|warga emas|老人院|care cent(re|er)$/,/homestay|private_lodging|condominium|serviced_flats/],
 ['lobby',/hotel|\binn\b|resort|hostel|\blodge\b|suites?\b|motel|酒店|旅[店社馆舘]|pawagam/,/hotel|lodging|resort|\binn$|bed_and|(train|bus|railway)_station|airport|movie|theat|event_venue|public_transit|(?<!agri)cultural/],
 ['gym',/\bgym|fitness|yoga|pilates|gimnasium|crossfit|muay|taekwondo|karate|snooker|futsal/,/gym|fitness|(?<!tran)sport|golf|stadium|recreation(al)?_(center|facil)|swimming|skate/],
 ['grocery',/runcit|sundry|\bmini ?mar|\w*mart\b|gro(cer|sir)|\bpasar|serban|supermarket|superstore|hypermarket|eleven|speedmart|frozen|daging|\bmeat\b|sayur|vegetable|\brice\b|\bberas|provision|seafood trad|杂货|雜貨|米粮|米糧|超市|海味|蔬菜|菜市|肉店/,/convenience|grocery|supermarket|hypermarket|market|mall|department|warehouse_club|food_and_beverage|food_shop|wholesal|discount|specialty_store|superstore|household|tableware|second_hand|organic|vegetarian_food/],
 ['farm',/\bfarms?\b|ladang|\bkebun|plantation/,/farm|agricult/],
 ['factory',/industr|manufact|factory|kilang|plastic|packaging|工[厂廠]/,/manufact|factory|supplier|distribut|warehouse$|industrial|storage/],
 ['beauty',/cosmetic|kosmetik|perfum|minyak wangi|beauty suppl|化妆品/,/care_and_beauty|cosmetic/],
 ['studio',/galler(y|i)|galeri|muzium|museum|photo|gambar|\bstudio|\bart\b|照相|摄影|画/,/studio|gallery|\bart|_art|museum|photo|attraction|sculpture|amusement/],
 ['home',/^(taman|tmn|kampung|kampong|kg|persiaran|lorong|jalan(?! jalan)|jln|bandar|pekan|desa|lebuh|medan)\b/,/x^/],
 ['office',/nombor ekor|insur|\boffice|pesuruhjaya|travel|pelancong|agenc[yi]|agensi|peguam|advocat|law firm|solicitor|consult|perunding|hartanah|propert(y|ies)|jabatan|pejabat|kurier|courier|\bpos\b|account|\baudit|architect|akitek|juru(tera|kur)|engineer|developer|holdings|persatuan|pertubuhan|koperasi|association|printing|percetakan|\bcetak|\bbalai|polis|\bdewan|jawatankuasa|委员会|majlis|会馆|會館|公会|公會|律[师師]|保[险險]|旅游/,/office|financ|professional|government|attorney|real_estate|b2b|service|civic|corporate|insurance|police|organization|agent|courier|lawyer|hall$|association|party|community|estate|public_|transportation|military|civil/],
 ['lobby',/x^/,/\bpark\b|_park|lake|mountain|trail|river|historic|garden|nature|waterfall|bridge|island/]];
// these stay what the map says they are, whatever else the name says; beside them, the rooms a name may still choose
const EAT='cafe coffee restaurant bar bakery tea biscuit fruit grocery karaoke'.split(' '),FIRM='worship clinic classroom lobby gym home bank farm office salon'.split(' '),
  KEEP={worship:['worship'],clinic:[...FIRM,'optician','pharmacy'],classroom:FIRM,lobby:[...FIRM,'studio'],gym:['worship','clinic','lobby','home'],home:FIRM,bank:['bank','office'],workshop:['workshop'],pets:['pets'],cafe:EAT,coffee:EAT,restaurant:EAT,bar:EAT,salon:[...FIRM,'beauty','pharmacy']};
const GAME=/^(cafe|restaurant|factory|clinic|classroom|office|workshop|farm|studio|home|worship|lobby|gym|shop)$/;
export function roomOf(type,name=''){
  const c=(type||'').toLowerCase().replace(/ /g,'_'),n=(name||'').toLowerCase().replace(/’/g,"'"),t=T.find(r=>r[2].test(c))?.[0],w=T.find(r=>r[1].test(n))?.[0];
  const k=/real_estate|government|police|civic|community_|political|court|housing_or/.test(c)?FIRM:KEEP[t];
  if(!w)return t||(GAME.test(c)&&c!='shop'?c:'grocery');return t&&k&&!k.includes(w)?t:w}
