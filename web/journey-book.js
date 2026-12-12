/* Curated sequence. A step references the original photo record, including its rights. */
window.JourneyBook=(()=>{
  function plate(city,id,n=0){
    if(city==='erhai')return id==='night'?DALI_NIGHT_PHOTOS[n]:DALI_GALLERIES[id][n];
    const catalog=city==='kunming'?KUNMING_DATA:city==='lijiang'?LIJIANG_DATA:FIELD_STATIONS[city];
    const p=catalog.places.find(p=>p.id===id);
    return p.photo||p.photos[n];
  }
  const step=(city,id,title,body,options={})=>{
    const target=city==='erhai'?'#erhai?scene='+id:'#'+city+(id?'?spot='+id:'');
    return {title,body,target,...options,photo:options.photo??plate(city,id,options.frame)};
  };
  const film=JOURNEY_PHOTOS, photo=plate, sky=[6,12,18,21];
  const books={
    rail:{city:'建水',tag:'WINDOW SEAT',line:'从双龙桥出发，经乡会桥，去团山。',cover:photo('jianshui','xianghuiqiao'),steps:[
      step('jianshui','shuanglong','从桥下的水面出发','水面离石拱很近，抬头才看得见桥阁的飞檐。回到站台，循着两根细窄的铁轨，去看下一座桥。',{
        focus:'50% 37%',via:[film.tracks,film.arches]
      }),
      step('jianshui','xianghuiqiao','一扇窗，接着一扇窗','车窗沿站台排开，越往远处，间隔越窄。上车坐一会儿。等这排窗子走到尽头，团山的瓦屋就到了。',{
        focus:'48% 52%',via:[film.carriage,film.fields,film.roofs]
      }),
      step('jianshui','tuanshan','在村口下车','从高处看，屋顶密密地挨在一起。走到北寨门前，才发现一条巷子从门洞里穿过去。剩下的路，步行吧。',{focus:'50% 42%'})
    ]},
    coffee:{city:'普洱',tag:'FROM CHERRY TO CUP',line:'摘下一颗红果，追到手冲壶落下的最后一滴水。',cover:film.cherry,steps:[
      step('puer','coffee','先摘一颗红果','叶子底下，红果贴着枝条。试着点一下果子，看看平常拿来磨粉的那一部分，藏在果实的哪里。',{photo:film.cherry,focus:'50% 57.5%',stamp:'枝头 · 鲜果'}),
      step('puer','coffee','红果里藏着浅色的种子','以水洗处理为例，去掉外面的皮和果肉，再除去黏在种子上的果胶。洗净、干燥、脱壳，才有了桌上这一盘生豆。',{photo:film.beans,stamp:'水洗 · 生豆'}),
      step('puer','coffee','从浅褐到深棕','轻轻拨动刻度，选一种喜欢的烘焙程度。',{photo:film.roast,stamp:'烘焙 · 豆色'}),
      step('puer','coffee','把水注进粉床','25 克粉，88 °C 的水。先用 50 毫升润湿咖啡粉，稍等片刻，再分两次注水。',{photo:film.pour,stamp:'手冲 · 三段注水'})
    ]},
    river:{city:'景洪',tag:'ALONG THE LANCANG',line:'从清晨的院落，走到江边第一盏灯亮。',cover:film.dusk,steps:[
      step('jinghong','village','院子里，树先醒来','西双版纳傣族园。阳光从树冠的缝隙里落到地上，屋檐下还留着一整片阴凉。把时间往前拨，去看看另一片树荫。',{photo:film.garden,stamp:'清晨 · 西双版纳傣族园',target:'#jinghong'}),
      step('jinghong','manting','一座桥，两片树荫','走进曼听御花园，先看到廊桥，随后才发现水里还有一座。桥脚的倒影碎了一点，水面起风了。',{stamp:'午间 · 曼听御花园'}),
      step('jinghong','riverside','桥上亮起第一串灯','太阳落到山后，天空还没全黑。桥上的一串灯连成细线，落到澜沧江里，却成了一段一段的。',{photo:film.dusk,stamp:'薄暮 · 澜沧江'}),
      step('jinghong','market','江风吹进夜市','从星光夜市往对岸望，灯影在水面上拖得很长。转过身，摊位上的小碗已经摆好了。',{photo:photo('jinghong','riverside'),detail:photo('jinghong','market'),stamp:'入夜 · 星光夜市'})
    ]},
    earth:{city:'腾冲',tag:'BELOW THE SURFACE',line:'从火山口的树林，走到热海的泉池。',cover:photo('tengchong','volcano'),steps:[
      step('tengchong','volcano','山顶藏着一片森林','树冠沿着坡面向下，一直铺到火山口深处。把目光从整座山收回来，下一张只看一块石头。',{stamp:'地表 · 火山口'}),
      step('tengchong','volcano','一块岩石的纹理','在腾冲火山地质博物馆里，可以凑近看火山岩的纹理。放到山体的尺度，雨水会沿着相通的裂隙向下渗。',{photo:film.rock,stamp:'下渗 · 火山岩标本'}),
      step('tengchong','rehai','水沿着岩面流下来','热海的山坡上，水从树丛间流出来。顺着剖面里的线往回看，能看到地下水在深处受热，再沿裂隙向上。',{photo:film.cascade,stamp:'受热 · 热海'}),
      step('tengchong','rehai','地底的热回到眼前','池面一刻也不安静。看着一团团蒸汽散开，下面的水又翻了起来。到这里，地下水重新遇见了天光。',{photo:film.pool,stamp:'出露 · 热海泉池'})
    ]},
    seasons:{city:'昆明',tag:'FOUR SEASONS',line:'春日花街、盛夏花市、秋日湖岸、冬日翠湖。',cover:photo('kunming','jacaranda',1),steps:[
      step('kunming','jacaranda','巴士从花下穿过','教场中路的蓝花楹开了。花枝从道路两边探出来，巴士那么高，到了树下，也只占了画面的一小块。',{frame:1,stamp:'四月 · 教场中路',focus:'51% 44%'}),
      step('kunming','dounan','花从枝头来到手边','七月的斗南花市。从楼上向下看，一排排摊位之间，正好留出几条让人捧着花走过的路。',{photo:film.market,stamp:'七月 · 斗南花市',focus:'50% 62%'}),
      step('kunming',null,'岸上的树红了','隔着湖水望过去，岸边一排树，一簇金黄，一簇赭红，间或还留着几抹绿。小船沿岸驶过，在水面上留下一道细细的白线。',{photo:film.autumn,stamp:'秋日 · 昆明湖岸',focus:'50% 78%'}),
      step('kunming','cuihu','冬天，湖面留白','树梢让出更多天空，翠湖的水面也显得宽了。把视线放在湖面的小白点上，等它们一齐飞起来。',{frame:1,stamp:'二月 · 翠湖',focus:'50% 57%'})
    ]},
    light:{city:'光与时间',tag:'CHASING LIGHT',line:'一道光，从雪脊落到湖心。',cover:photo('meili','first-light'),steps:[
      step('meili','first-light','天亮，从一座山开始','山谷仍是冷蓝，雪峰已经接住第一束光。看过金色的山尖，再去腾冲找水中的天空。',{target:'#meili?view=dawn&from=stories',stamp:'黎明 · 梅里'}),
      step('tengchong','wetland','湖面收下了晚霞','低下头，天空在草洲之间又亮了一遍。天边只剩一点暖色时，小镇的灯快亮了。',{stamp:'黄昏 · 腾冲'}),
      step('lijiang','shuhe','把灯火折进水里','先看窗，再看水里那扇窗。倒影一晃，街上的人声仿佛也远了。下一站，湖面上只剩星点。',{frame:1,stamp:'入夜 · 丽江',target:'#lijiang?spot=shuhe&view=shuhe-night&step=4'}),
      step('erhai','night','最后一盏，在洱海','光从山顶走到水面，散成了渔灯。点开渔灯夜游，转动地图，找一处愿意停留的岸边。',{frame:1,target:'#erhai?view=night',stamp:'夜深 · 大理'})
    ]},
    hands:{city:'手与材料',tag:'MADE BY HAND',line:'布、泥、竹，每一种材料都有不同的手势。',cover:photo('jinghong','clay'),steps:[
      step('erhai','zhoucheng','一道线，留下一片白','线把白布扎紧，蓝色留在外面。拆花时，一点点白色重新露出来。下一站去看泥土怎样留住手的痕迹。',{frame:3,stamp:'大理 · 周城',fallback:photo('erhai','zhoucheng')}),
      step('jianshui','zitao','一间作坊的尺度','在碗窑村，先看器物之间的空隙，想象工匠怎样从中走过。再把视线收近，落到转动的泥坯上。',{stamp:'建水 · 碗窑村'}),
      step('jinghong','clay','手掌贴着泥壁','手指守在罐口的内外两侧，决定器壁的厚薄。下一件器物也从边沿看起，材料换成了竹。',{stamp:'景洪 · 曼掌村'}),
      step('jinghong','weave','在交错处收口','顺着一条篾片看进去，它一会儿在上，一会儿藏到另一条下面。把手松开，器物仍然留着编织时的力。',{stamp:'景洪 · 曼掌村'})
    ]},
    taste:{city:'云南日常',tag:'A TASTE OF YUNNAN',line:'从枝头到茶席，最后走进建水的街边作坊。',cover:photo('jianshui','tofu'),steps:[
      step('puer','coffee','一口咖啡的来处','杯中的香气，起初挂在枝头。点开手冲篇亲手试一次，或沿着叶片走进另一片林子。',{target:'#stories?story=coffee',stamp:'普洱 · 咖啡果实参考',photo:film.cherry}),
      step('puer','forest-flower','从茶林里的一朵花开始','镜头停在一朵浅色小花上。顺着枝条退后，才看见林下的深绿。从这里，去看茶叶在桌上的另一种样子。',{stamp:'普洱 · 景迈山'}),
      step('kunming','tea-coffee','把茶叶收进掌心','一枚小茶沱，把叶片压成圆弧。泡上一杯，再到建水找一点佐茶的吃食。',{frame:1,stamp:'昆明 · 茶席'}),
      step('jianshui','tofu','作坊的门开向街上','从原料到餐桌，中间还隔着一间作坊。站在门口看看，豆腐是怎样从街巷的日常里走出来的。',{stamp:'建水 · 秀英豆腐坊'})
    ]}
  };
  const notes=[
    ['大山包的冬候鸟','昭通的高原湿地，是黑颈鹤越冬的地方。想象远处一条低低的水线，几只鹤慢慢走过，一片草甸便有了尺度。','https://lcj.yn.gov.cn/html/2026/zdlyxxgkqt_0525/76591.html'],
    ['罗平的金色田垄','油菜花开时，从远处看罗平，田块铺成一片金黄。把视线移到田与田的交界，小路和树篱又把颜色分成许多小块。','https://www.qj.gov.cn/html/2026/xqdt2_0228/276037.html'],
    ['普者黑的水巷','丘北的普者黑，岩溶湖泊彼此相邻。沿岸线一路看去，水面时而开阔，时而收窄，像一条穿过村庄的巷子。','https://lcj.yn.gov.cn/special/2025/0813/6961.html'],
    ['抚仙湖的蓝','从澄江望向抚仙湖，先看近岸的石头，再把目光放到远山。岸边还看得清水下的纹路，到湖心只剩蓝。','https://www.yncj.gov.cn/cjxzfxxgk/szhjxxgk8147/20250606/1605716.html'],
    ['元谋的土林','水流在松散的地层上切出沟壑，留下形态各异的土柱。试着想象阳光从一侧移向另一侧，那些沟壑会怎样加深、变浅。','https://www.yncxym.gov.cn/info/2333/42874.htm'],
    ['凤庆的一盏滇红','把一撮凤庆红茶放在白纸上，金毫从深色的条索间露出来。等茶汤入杯，山坡上的叶子又换了一次颜色。','https://nync.yn.gov.cn/html/2026/zhoushilianbo-new_0415/1425590.html'],
    ['芒市的树与塔','在芒市看树包塔，从塔尖往下找，树根与砖石交织。树在生长，塔也在场，时间在这里留下两种纹理。','https://www.ynxc.gov.cn/html/2025/whxdfocus_0416/3022933.html'],
    ['两山之间，一条江','高黎贡山和碧罗雪山之间，怒江奔流而下。在省图上找一找这片狭长的地域，想象站在谷底朝上望去，天空会剩多宽。','https://www.eco.gov.cn/news_info/40495.html']
  ];
  books.notes={city:'云南十六州市',tag:'FIELD LETTERS',line:'在省图上，找到另八片山水。',steps:notes.map(([title,body,reference],i)=>({title,body,reference,target:'#'+NOTE_REGIONS[i],stamp:JOURNEY_STEPS.notes[i],region:NOTE_REGIONS[i]}))};
  for(const [id,b] of Object.entries(books)){
    b.id=id;b.name=JOURNEY_NAMES[id];
    b.steps.forEach((s,i)=>{s.label=JOURNEY_STEPS[id][i];s.stamp??=b.city+' · '+s.label;});
  }
  const riverStep=hour=>hour<9?0:hour<16?1:hour<19.5?2:3;
  const earthStep=depth=>depth<16?0:depth<57?1:depth<89?2:3;
  const depths=[0,46,85,100];
  const pourTargets=[50,200,350];
  const roastName=level=>level<34?'浅烘':level<68?'中烘':'深烘';
  return {books,sky,depths,riverStep,earthStep,pourTargets,roastName};
})();

