/* ---------- Foods the phone knows by itself: no AI, no internet ----------
   name | other names | kcal, protein, carbs, fat per 100 g as eaten | the usual unit | grams of one unit
   Typical home-cooked values from standard Indian and USDA food tables, rounded. Restaurant food runs higher in oil. */
const FOOD_LIST=`Roti|chapati,chapathi,chapatti,phulka,fulka,wheat roti|260|8.6|50|2.5|piece|38
Paratha|plain paratha,parantha|320|7|46|12|piece|80
Aloo paratha|potato paratha|240|5.5|35|8.5|piece|120
Paneer paratha||270|9.5|31|12|piece|120
Parotta|kerala parotta,malabar parotta,barotta,porotta|330|7|46|13|piece|80
Puri|poori|350|7|45|16|piece|25
Naan|tandoori naan|290|9|50|6|piece|90
Butter naan|garlic naan|320|8.5|49|10|piece|100
Kulcha||290|8.5|50|6|piece|90
Bhatura|bhature|340|7.5|46|14|piece|80
Ragi mudde|ragi ball,mudde,ragi sangati|110|2.3|24|0.4|piece|200
Ragi roti|ragi rotti|250|6|45|5|piece|70
Akki roti|akki rotti,rice roti|245|4.5|40|7.5|piece|100
Jowar roti|jolada rotti,jolada roti,bhakri,bajra roti|240|7|49|1.8|piece|60
Bread|white bread,toast,bread slice,sandwich bread|265|9|49|3.2|slice|28
Brown bread|wheat bread,whole wheat bread,multigrain bread|250|11|43|3.7|slice|30
Pav|bun,bread roll|280|8.5|51|4.5|piece|40
Rice|white rice,plain rice,steamed rice,cooked rice,basmati rice,sona masoori rice,anna,chawal|130|2.7|28|0.3|bowl|180
Brown rice|red rice|123|2.7|25.6|1|bowl|180
Jeera rice|ghee rice|160|3|28|4|bowl|180
Lemon rice|chitranna|175|3.3|28|5.5|bowl|200
Curd rice|mosaranna,thayir sadam,dahi rice|110|3.2|16|3.6|bowl|200
Tamarind rice|puliyogare,pulihora,puliyodarai|185|3.5|30|5.7|bowl|200
Tomato rice|tomato bath|165|3.2|27|5|bowl|200
Vangi bath|vangibath,brinjal rice|165|3.3|26|5.3|bowl|200
Pulao|veg pulao,pulav,vegetable pulao,peas pulao|150|3.3|24|4.5|plate|250
Veg biryani|vegetable biryani,biryani,biriyani|155|3.8|24|4.8|plate|300
Chicken biryani|chicken biriyani|175|9|20|6.5|plate|350
Egg biryani|egg biriyani|165|6.5|21|6|plate|300
Mutton biryani|mutton biriyani|190|9.5|20|8|plate|350
Paneer biryani||185|7|22|7.7|plate|300
Fried rice|veg fried rice,schezwan rice|165|3.8|26|5|plate|250
Egg fried rice||170|5.8|24|5.6|plate|250
Chicken fried rice||175|8.5|22|5.8|plate|250
Bisi bele bath|bisibele bath,bisi bele bhath,sambar rice|130|4.2|19|4|bowl|250
Khichdi|kichdi,khichuri|120|4.2|18|3.3|bowl|250
Pongal|ven pongal,khara pongal|150|4.3|19|6.2|bowl|200
Poha|avalakki,aval,flattened rice|150|3|25|4.2|plate|180
Upma|uppittu,uppit,rava upma,khara bath|135|3.4|20|4.5|plate|200
Idli|idly,rice idli,idlis|137|4.6|28|0.4|piece|40
Rava idli||165|4.8|24|5.5|piece|60
Dosa|plain dosa,dosai,sada dosa|185|4.2|29|5.7|piece|90
Masala dosa||175|3.8|26|6.2|piece|180
Rava dosa||200|4|28|8|piece|110
Set dosa||170|4.3|29|4|piece|65
Neer dosa||140|2.4|27|2.4|piece|45
Uttapam|uttappam,oothappam,onion uttapam|165|4.5|26|4.7|piece|140
Pesarattu|moong dosa,moong dal chilla,besan chilla,chilla,cheela|165|8|22|5|piece|100
Vada|medu vada,uddina vada,urad vada,vadai|290|10|30|14.5|piece|50
Masala vada|dal vada,chana dal vada,paruppu vadai|290|11|31|13.5|piece|40
Appam||120|2.5|23|2|piece|75
Idiyappam|string hoppers,shavige,nool puttu|130|2.3|29|0.4|piece|60
Puttu||150|3|28|2.7|piece|120
Sambar|sambhar,huli|55|2.6|8|1.4|bowl|150
Rasam|saaru,chaaru|25|1|3.6|0.7|bowl|150
Soppu saaru|soppina saaru,massoppu,massoppu saaru,bassaru|60|3.2|7|2.2|bowl|200
Coconut chutney|chutney|190|3.4|8|16|tbsp|20
Green chutney|mint chutney,pudina chutney|60|2|8|2.2|tbsp|15
Dal|plain dal,toor dal,moong dal,dhal,daal,pappu,lentils,lentil curry,masoor dal|90|5|12|2.4|bowl|150
Dal tadka|dal fry,tadka dal|110|5.4|12.5|4.3|bowl|150
Dal makhani|maa ki dal|140|5.6|13|7.3|bowl|150
Chana masala|chole,chickpea curry,channa masala,chana curry,chhole|140|6.2|17|5.2|bowl|150
Rajma|rajma masala,kidney beans,kidney bean curry|120|5.9|15.5|3.8|bowl|150
Boiled chana|chickpeas,kabuli chana,kala chana,chana,boiled chickpeas,sundal|164|8.9|27.4|2.6|bowl|100
Lobia|black eyed peas,alasande,lobia curry|110|5.5|15|3.2|bowl|150
Kadhi|kadhi pakora,majjige huli|75|2.6|6.5|4.3|bowl|180
Sprouts|moong sprouts,mung sprouts,green gram sprouts,sprout salad|30|3|6|0.2|bowl|100
Soya chunks|soy chunks,meal maker,soya,soya nuggets,boiled soya chunks|115|17|11|0.2|bowl|100
Dry soya chunks|raw soya chunks|345|52|33|0.5|bowl|50
Tofu||125|13|3|7|piece|25
Mixed veg|sabzi,sabji,vegetable curry,veg curry,mix veg,palya,poriyal,vegetables,vegetable sabzi|90|2.3|9.5|4.8|bowl|120
Aloo sabzi|aloo curry,potato curry,aloo sabji,potato fry,aloo fry,potato palya,jeera aloo|110|2|15|4.7|bowl|120
Aloo gobi|gobi sabzi,cauliflower curry,gobi|95|2.2|11|4.8|bowl|120
Aloo matar|matar aloo,peas potato curry|100|3|13|4.2|bowl|150
Bhindi|bhindi fry,okra,ladies finger,bendekayi,bhindi masala|100|2.2|8.5|6.3|bowl|120
Baingan bharta|brinjal curry,baingan,eggplant|85|1.7|8|5.2|bowl|120
Cabbage sabzi|cabbage curry,cabbage palya,cabbage poriyal,patta gobi|75|1.8|7|4.4|bowl|120
Beans sabzi|beans palya,beans poriyal,green beans,beans curry|80|2.3|8.5|4.2|bowl|120
Palak sabzi|spinach curry,saag,soppu|70|3|5|4.2|bowl|120
Mushroom masala|mushroom curry|100|3.2|7|6.6|bowl|150
Palak paneer|saag paneer|145|7.5|5|10.7|bowl|150
Paneer butter masala|paneer makhani,shahi paneer,butter paneer|215|8|8|17|bowl|150
Matar paneer|mutter paneer,mattar paneer|150|7|9|9.7|bowl|150
Kadai paneer|paneer curry,paneer masala,paneer sabzi|180|8.5|7|13.2|bowl|150
Paneer bhurji|paneer burji|215|13|5.5|15.7|bowl|120
Paneer tikka|grilled paneer|240|15|6|17.3|piece|30
Paneer|raw paneer,paneer cubes,cottage cheese|290|18.5|4|22|piece|20
Veg kurma|kurma,korma,veg korma,sagu,saagu|115|2.6|10|7.2|bowl|150
Gobi manchurian|veg manchurian,manchurian|200|4.5|21|11|plate|180
Salad|green salad,vegetable salad,kosambari,cucumber salad|25|1.1|4.8|0.2|bowl|100
Raita|boondi raita,onion raita|60|2.7|5.2|3.2|bowl|120
Egg|eggs,boiled egg,boiled eggs,whole egg,anda|155|12.6|1.1|10.6|piece|50
Egg white|egg whites,boiled egg white|52|10.9|0.7|0.2|piece|33
Omelette|omelet,egg omelette,egg omelet,masala omelette,amlet,fried egg,half boil,bullseye|190|12|1.6|15|egg|60
Egg bhurji|scrambled egg,scrambled eggs,anda bhurji,egg burji,egg podimas|175|11.5|3|13|egg|60
Egg curry|anda curry,egg masala|135|8.2|4.5|9.4|bowl|180
Chicken breast|grilled chicken,boiled chicken,chicken,roast chicken|165|31|0|3.6|piece|120
Chicken curry|chicken masala,chicken gravy,chicken sabzi|150|14|4.5|8.5|bowl|180
Butter chicken|chicken makhani|190|12.5|6.5|12.8|bowl|180
Tandoori chicken|chicken leg,grilled chicken leg|175|24|2.5|7.5|piece|100
Chicken tikka|chicken kebab,kebab,chicken kabab|170|23|4|6.8|piece|30
Chicken 65|chicken sixtyfive,chicken fry,fried chicken,chilli chicken,chicken lollipop,kfc|255|21|10|14.5|plate|150
Mutton curry|mutton,mutton masala,lamb curry,mutton gravy|180|15|4|11.5|bowl|180
Fish curry|fish gravy,meen curry|125|13|4|6.3|bowl|180
Fish fry|fried fish,fish|215|20|7|12|piece|90
Prawn curry|prawns,shrimp,prawn masala|120|13.5|4|5.6|bowl|150
Tuna|canned tuna|116|25.5|0|0.8|tin|100
Milk|toned milk,cow milk,full cream milk,buffalo milk,doodh|62|3.2|4.8|3.3|glass|240
Skimmed milk|skim milk,double toned milk|38|3.4|5|0.4|glass|240
Curd|dahi,yogurt,yoghurt,mosaru,plain curd|61|3.5|4.7|3.3|bowl|150
Greek yogurt|greek yoghurt,hung curd|73|10|3.9|1.9|bowl|150
Buttermilk|chaas,chaach,majjige,mor|25|1.3|2.2|1.1|glass|240
Lassi|sweet lassi,mango lassi|85|2.6|13|2.5|glass|250
Cheese|cheese slice,cheese cube|300|18|5|23|slice|20
Butter||717|0.9|0.1|81|tsp|5
Ghee||880|0|0|99.5|tsp|5
Oil|cooking oil,coconut oil,olive oil|884|0|0|100|tsp|5
Tea|chai,milk tea,masala chai|45|1.2|6.5|1.5|cup|150
Coffee|filter coffee,milk coffee,kaapi,cappuccino,latte|48|1.4|6.6|1.7|cup|150
Black coffee|black tea,green tea,americano|2|0.1|0.3|0|cup|200
Coconut water|tender coconut,elaneer,nariyal pani|19|0.7|3.7|0.2|glass|250
Juice|fruit juice,orange juice,mosambi juice,apple juice,fresh juice|45|0.7|10.4|0.2|glass|250
Sugarcane juice||58|0.2|14|0.1|glass|250
Soft drink|coke,coca cola,cola,pepsi,sprite,fanta,thums up,soda|42|0|10.6|0|glass|300
Milkshake|banana shake,mango shake,banana milkshake,fruit shake,badam milk,cold coffee|100|3|15|3.2|glass|250
Horlicks|boost,bournvita,malt drink|85|3.4|12|2.6|glass|240
Beer||43|0.5|3.6|0|glass|330
Samosa||290|5|32|16|piece|80
Pakora|pakoda,bajji,bhajji,bhaji,onion pakoda,mirchi bajji|300|7.5|30|16.7|piece|20
Vada pav|vadapav|285|7|38|11.5|piece|140
Pav bhaji|pavbhaji|150|4|21|5.5|plate|300
Bhel puri|bhel,churmuri,jhal muri|170|4.5|27|5|plate|150
Pani puri|golgappa,puchka,gol gappa|170|3.8|27|5.2|piece|20
Sev puri|dahi puri,papdi chaat,chaat|220|5|29|9.3|plate|150
Dhokla|khaman|160|6.5|24|4.2|piece|40
Kachori||370|7|40|20|piece|60
Momos|veg momos,momo,dumplings|165|5|27|4|piece|25
Chicken momos|chicken momo|180|9|23|5.7|piece|25
Maggi|instant noodles,yippee,ramen|136|3.2|18.5|5.4|packet|230
Noodles|hakka noodles,chowmein,veg noodles|165|4.3|25|5.3|plate|250
Chicken noodles|egg noodles|175|8|22|6|plate|250
Pasta|white sauce pasta,red sauce pasta,macaroni|155|5|24|4.3|plate|250
Pizza|pizza slice,cheese pizza,veg pizza|266|11|33|10|slice|107
Burger|veg burger,aloo tikki burger|230|6.5|30|9.5|piece|150
Chicken burger||245|12|25|11|piece|170
French fries|fries,finger chips|312|3.4|41|15|plate|115
Sandwich|veg sandwich,grilled sandwich,cheese sandwich|215|6.5|31|7.2|piece|130
Chicken sandwich|egg sandwich|225|12|26|8|piece|150
Puff|egg puff,veg puff,patty|320|7|31|19|piece|80
Egg roll|kathi roll,frankie,veg roll,paneer roll|225|8|26|10|piece|170
Chicken roll|chicken shawarma,shawarma,chicken wrap|230|12|23|10|piece|180
Popcorn||480|9|55|25|bowl|25
Murukku|chakli,chakkuli,nippattu|500|8|57|27|piece|15
Mixture|namkeen,chivda,bhujia,sev|520|12|45|33|handful|30
Potato chips|chips,lays,kurkure,banana chips|536|7|53|33|packet|30
Biscuit|marie biscuit,parle g,biscuits,glucose biscuit,good day|460|7|75|15|piece|7
Cream biscuit|cookie,cookies,oreo|490|5.5|68|22|piece|12
Khakhra||420|11|62|14|piece|18
Rusk|toast biscuit|410|10|73|8.5|piece|12
Papad|pappad,appalam,happala|325|20|55|3|piece|12
Roasted chana|bhuna chana,chana roasted,hurigadale|362|20|58|5.5|handful|30
Makhana|fox nuts,phool makhana|398|9|68|10|bowl|20
Puffed rice|murmura,mandakki|390|7|88|0.8|bowl|15
Oats|cooked oats,oatmeal,porridge,oats porridge,masala oats|71|2.5|12|1.5|bowl|250
Dry oats|raw oats,rolled oats|389|16.9|66|6.9|bowl|40
Cornflakes|cereal,corn flakes|370|7.5|84|0.6|bowl|30
Muesli|granola|372|9.5|66|7.7|bowl|50
Peanut butter||598|22|22|51|tbsp|16
Jam||270|0.4|67|0.1|tbsp|20
Honey||304|0.3|76|0|tbsp|21
Sugar||387|0|100|0|tsp|5
Jaggery|gud,bella|383|0.4|95|0.1|tsp|8
Whey protein|protein powder,whey,protein shake,protein scoop|406|80|8|6|scoop|30
Sattu||395|21|63|6.5|scoop|30
Protein bar||370|33|38|9.5|piece|60
Banana|bananas,kela,balehannu|89|1.1|22.8|0.3|piece|100
Apple|apples,seb|52|0.3|13.8|0.2|piece|170
Orange|oranges,mosambi,sweet lime,santra|47|0.9|11.8|0.1|piece|130
Mango|aam|60|0.8|15|0.4|piece|200
Papaya|papita|43|0.5|10.8|0.3|bowl|150
Watermelon|tarbooz|30|0.6|7.6|0.2|bowl|200
Muskmelon|melon|34|0.8|8.2|0.2|bowl|150
Grapes|angoor|69|0.7|18|0.2|bowl|100
Pomegranate|anar|83|1.7|18.7|1.2|bowl|100
Guava|amrood,seebe|68|2.6|14.3|1|piece|120
Pineapple||50|0.5|13|0.1|bowl|150
Chikoo|sapota,sapodilla|83|0.4|20|1.1|piece|100
Strawberry|strawberries,berries|32|0.7|7.7|0.3|bowl|100
Kiwi||61|1.1|14.7|0.5|piece|70
Avocado|butter fruit|160|2|8.5|14.7|piece|150
Dates|khajoor,date|282|2.5|75|0.4|piece|8
Raisins|kishmish|299|3.1|79|0.5|tbsp|10
Mixed fruit|fruit bowl,fruit salad,fruits|60|0.8|14.5|0.3|bowl|150
Almonds|almond,badam|579|21|21.6|50|piece|1.2
Cashews|cashew,kaju|553|18|30|44|piece|1.6
Walnuts|walnut,akhrot|654|15|14|65|piece|4
Pistachios|pista|560|20|28|45|piece|0.7
Peanuts|peanut,groundnut,groundnuts,roasted peanuts,moongphali|567|25.8|16|49|handful|30
Mixed nuts|nuts,dry fruits,trail mix|590|18|24|50|handful|30
Chia seeds|chia|486|17|42|31|tbsp|12
Flax seeds|flaxseed,alsi|534|18|29|42|tbsp|10
Potato|boiled potato,potatoes,aloo|87|1.9|20|0.1|piece|100
Sweet potato|shakarkandi,genasu|86|1.6|20|0.1|piece|130
Sweet corn|corn,boiled corn,bhutta|96|3.4|21|1.5|bowl|100
Cucumber|kheera|15|0.7|3.6|0.1|piece|150
Tomato|tomatoes|18|0.9|3.9|0.2|piece|80
Onion|onions|40|1.1|9.3|0.1|piece|80
Carrot|carrots|41|0.9|9.6|0.2|piece|60
Broccoli||35|2.4|7|0.4|bowl|100
Soup|tomato soup,veg soup,sweet corn soup|45|1.3|7.5|1.1|bowl|200
Chicken soup||50|4.5|4|1.7|bowl|200
Gulab jamun|gulab jamoon,jamun|320|5|48|12|piece|50
Rasgulla|rosogolla|186|4|40|1.2|piece|50
Rasmalai|ras malai|185|6.5|22|8|piece|60
Jalebi|jilebi,jangri|370|3.5|62|12|piece|30
Laddu|ladoo,besan laddu,motichoor laddu,laddoo|450|8|55|22|piece|40
Mysore pak||540|6|50|36|piece|35
Barfi|burfi,kaju katli,kaju barfi,milk cake,peda|430|9|55|20|piece|20
Kheer|payasam,rice kheer,semiya payasam|140|3.6|21|4.6|bowl|150
Gajar halwa|carrot halwa|220|3.8|27|10.8|bowl|100
Halwa|kesari bath,sheera,kesari,sooji halwa,rava kesari|260|2.8|39|10.5|bowl|100
Holige|obbattu,puran poli|300|7|52|7|piece|80
Ice cream|icecream,kulfi|207|3.5|24|11|scoop|65
Chocolate|dairy milk,milk chocolate|535|7.5|59|30|piece|25
Dark chocolate||580|8|46|42|piece|20
Cake|pastry,cake slice|370|5|52|16|slice|80
Doughnut|donut|420|5.5|49|23|piece|60
Pickle|achar,uppinakayi|170|1.5|6|16|tbsp|10
Ketchup|tomato sauce,sauce|110|1.2|26|0.2|tbsp|15
Mayonnaise|mayo|680|1|1|75|tbsp|14
Thali|veg thali,meals,south indian meals,full meals,veg meals|125|3.6|20|3.5|plate|650`.split('\n').map(l=>{const [n,al,k,p,c,f,u,g]=l.split('|');return {n,al:al?al.split(','):[],k:+k,p:+p,c:+c,f:+f,u,g:+g}});

/* ---- reading what was typed: "2 chapati and dal", "150g curd", "half bowl rice" ---- */
const FD_NUM={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,half:.5,quarter:.25,'½':.5,'¼':.25,'¾':.75,ek:1,do:2,teen:3,char:4,ondu:1,eradu:2};
const FD_UNIT={bowl:150,katori:150,cup:200,glass:250,plate:250,spoon:15,tablespoon:15,tbsp:15,teaspoon:5,tsp:5,scoop:30,handful:30,piece:0,pc:0,pcs:0,slice:0,packet:0,pack:0,serving:0,small:0,medium:0,large:0,big:0,tin:0};
const fdWords=s=>String(s||'').toLowerCase().replace(/[^a-z\u0900-\u0cff0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const fdOne=w=>w.length>4&&/ies$/.test(w)?w.slice(0,-3)+'y':w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w;
const fdKey=s=>fdWords(s).split(' ').map(fdOne).join(' ');
/* how close two words are: one typo is forgiven in words of 5 letters or more */
function fdNear(a,b){if(a===b)return true;if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{if(a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;continue}i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
let fdIdx=null;
const fdIndex=()=>fdIdx||(fdIdx=FOOD_LIST.map(x=>({x,as:[x.n,...x.al],ks:[x.n,...x.al].map(fdKey)})));
/* your own saved foods come first */
const FD_POP=new Set('Roti,Rice,Dal,Egg,Idli,Dosa,Curd,Milk,Banana,Paneer,Tea,Coffee,Chicken curry,Chicken breast,Chicken biryani,Sambar,Omelette,Bread,Mixed veg,Poha,Upma,Oats,Apple,Rajma,Chana masala,Paneer butter masala,Whey protein,Paratha,Aloo paratha,Soya chunks,Peanuts,Almonds'.split(','));
const fdMine=()=>mineList().map(m=>({as:[m.name],x:{n:m.name,k:m.kcal,p:m.p,c:m.c,f:m.f,u:m.g?'serving':'g',g:m.g||100,mine:1},ks:[fdKey(m.name)]}));
function fdFind(q,n=6,live){const k=fdKey(q);if(!k)return [];const Q=k.split(' ');
  const L=[...fdMine(),...fdIndex()].map(({x,as,ks})=>{let s=0,at=0;ks.forEach((t,i)=>{let v=0;const T=t.split(' ');
      if(t===k)v=1;
      else if(live&&t.startsWith(k))v=.9-Math.min(.2,(t.length-k.length)*.004);
      else{const hit=Q.filter((w,j)=>T.some(y=>fdNear(w,y)||live&&j===Q.length-1&&w.length>1&&y.startsWith(w))).length;if(hit===Q.length)v=.5+.45*(Q.length/T.length);else if(hit===T.length&&T.join('').length>3)v=.34+.4*(T.length/Q.length)}
      /* a word that is only close (butter / mutter) loses to the real one */
      if(v&&t!==k)v-=.05*Q.filter(w=>!T.some(y=>y===w||live&&y.startsWith(w))).length;
      v-=i?.01:0;if(v>s){s=v;at=i}});return {x,as:as[at],s:s?s+(x.mine?.1:live&&FD_POP.has(x.n)?.06:0):0}}).filter(o=>o.s>=(live?.4:.62)).sort((a,b)=>b.s-a.s||a.x.n.length-b.x.n.length);
  return L.slice(0,n)}
const fdSplit=t=>String(t||'').replace(/chicken\s+65/gi,'chicken sixtyfive').replace(/([a-z]{3,})\s+(?=\d[\d.\/]*\s*([a-z]+))/gi,(m,w,nx)=>FD_UNIT[String(nx).toLowerCase().replace(/(sses|s)$/,x=>x==='s'?'':'ss')]!=null||/^(g|gm|gms|grams?|ml|kg)$/i.test(nx)||FD_NUM[w.toLowerCase()]!=null?m:w+', ').split(/\s*(?:,|\+|&|\n|;|\band\b|\bwith\b|\bplus\b)\s*/i).map(s=>s.trim()).filter(Boolean);
/* one part of the sentence: how many, which unit, which food */
function fdBit(s){let t=' '+s.toLowerCase().replace(/(\d)\s*\/\s*(\d)/g,(m,a,b)=>+b?String(a/b):m).replace(/(\d)([a-z])/g,'$1 $2').replace(/[½¼¾]/g,m=>` ${m} `)+' ',q=null,g=0,u='',sz=1;
  const gm=t.match(/ (\d+(?:\.\d+)?) (kg|g|gm|gms|gram|grams|ml|l|litre|liter) /);if(gm){g=+gm[1]*(/^(kg|l|litre|liter)$/.test(gm[2])?1000:1);t=t.replace(gm[0],' ')}
  const W=t.trim().split(/\s+/).filter(Boolean),rest=[];
  W.forEach((w,i)=>{const c=w.replace(/[^a-z0-9.½¼¾]/g,''),one=c.length>3?c.replace(/s$/,''):c;
    if(/^\d+(\.\d+)?$/.test(c)){if(q==null)q=+c;else if(q>=1&&+c<1)q+=+c;return}
    if(FD_NUM[c]!=null&&i<4&&(q==null||c==='half'||/[½¼¾]/.test(c))){q=q==null||q===1&&c==='half'?FD_NUM[c]:q+FD_NUM[c];return}
    if(['of','some','the','x','no','nos','full'].includes(c))return;
    if((FD_UNIT[one]!=null||c==='glass')&&!u){const y=c==='glass'?'glass':one;if(y==='small')sz=.7;else if(y==='large'||y==='big')sz=1.35;else if(y!=='medium')u=y;return}
    rest.push(w)});
  return {q,g,u,sz,name:rest.join(' ')}}
/* the whole sentence → foods the phone knows. full = nothing was left over; sure = every name matched exactly */
function fdLocal(text){const out=[],miss=[];let sure=true;
  fdSplit(text).forEach(s=>{const b=fdBit(s);if(!b.name){return}
    let m=fdFind(b.name,1)[0]||/\bmy\b/.test(b.name)&&fdFind(b.name.replace(/\bmy\b/,''),1)[0];
    /* two foods written side by side: "rice dal" */
    if(!m){const w=b.name.split(' ');for(let i=1;i<w.length&&!m;i++){const x=fdFind(w.slice(0,i).join(' '),1)[0],y=fdFind(w.slice(i).join(' '),1)[0];if(x&&y&&x.s>.95&&y.s>.95){const l=fdLocal(w.slice(i).join(' '));add(b,x);out.push(...l.items);return}}miss.push(b.name);return}
    add(b,m)});
  function add(b,m){
    let x=m.x;if(b.g&&/^oats$/i.test(x.n))x=FOOD_LIST.find(y=>y.n==='Dry oats');
    if(m.s<.98)sure=false;
    const one=!b.u||b.u===x.u||!FD_UNIT[b.u]||b.u==='bowl'&&/cup|plate/.test(x.u)?x.g:FD_UNIT[b.u],q=b.q==null?1:b.q,g=b.g||one*q*b.sz;
    out.push({x,q,u:b.g?'g':b.u||x.u,g,n:x===m.x?m.as.replace(/sixtyfive/,'65').replace(/^./,c=>c.toUpperCase()):x.n,k:x.k,p:x.p,c:x.c,f:x.f})}
  const sum=k=>out.reduce((t,o)=>t+o[k]*o.g/100,0);
  return {items:out,miss,full:out.length>0&&!miss.length,sure:sure&&!miss.length,g:Math.round(out.reduce((t,o)=>t+o.g,0)),kcal:Math.round(sum('k')),p:Math.round(sum('p')*10)/10,c:Math.round(sum('c')),f:Math.round(sum('f'))}}
const fdQty=n=>n===.5?'½':n===.25?'¼':n===.75?'¾':n===1.5?'1½':n===2.5?'2½':String(Math.round(n*100)/100);
const fdUnitTxt=(u,q)=>u==='piece'||u==='serving'||u==='egg'||u==='g'?'':u==='tbsp'||u==='tsp'?` ${u}`:` ${u}${q>1&&u!=='glass'?'s':q>1?'es':''}`;
const fdAmt=o=>o.u==='g'?`${Math.round(o.g)} g`:`${fdQty(o.q)}${fdUnitTxt(o.u,o.q)}`;
const fdSay=o=>o.u==='g'?`${Math.round(o.g)} g ${o.n.toLowerCase()}`:o.q===1&&/^(piece|serving|bowl|plate|egg|glass|cup)$/.test(o.u)?o.n:`${fdAmt(o)} ${o.n.toLowerCase()}${/^(piece|egg|serving)$/.test(o.u)&&o.q>1&&!/s$/i.test(o.n)?'s':''}`;
const fdName=R=>{const s=R.items.map(fdSay).join(', ');return s.replace(/^./,c=>c.toUpperCase()).slice(0,60)};
