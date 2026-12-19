window.FIELD_GUIDE = {
  "puer": {
    "name": "普洱",
    "region": "puer",
    "label": "普洱",
    "theme": "茶山、驿道与森林"
  },
  "jianshui": {
    "name": "建水",
    "region": "honghe",
    "label": "红河州",
    "theme": "古城与米轨"
  },
  "jinghong": {
    "name": "景洪",
    "region": "xishuangbanna",
    "label": "西双版纳",
    "theme": "曼听、江岸与傣寨"
  },
  "tengchong": {
    "name": "腾冲",
    "region": "baoshan",
    "label": "保山",
    "theme": "火山、热海与和顺"
  },
  "meili": {
    "name": "梅里雪山",
    "region": "diqing",
    "label": "迪庆州",
    "theme": "隔谷望群峰"
  }
};

// Atlas order is independent of the permanent letter and bookmark identifiers.
window.ATLAS_VOLUMES={
  nujiang:['怒江','九','峡谷与村落','沿峡谷看高低','north','山河','入谷'],
  yuxi:['玉溪','十','抚仙湖与古海','潜入抚仙湖','north','湖海','溯源'],
  wenshan:['文山','十一','峰林与荷塘','水边的两种尺度','landforms','峰林','水巷'],
  qujing:['曲靖','十二','罗平与花田','拨雾看峰田','landforms','金色','峰丛'],
  chuxiong:['楚雄','十三','土林与古镇','细看土林纹理','landforms','土林','岁月'],
  zhaotong:['昭通','十四','湿地与候鸟','黑颈鹤越冬月历','landforms','乌蒙','鹤影'],
  dehong:['德宏','十五','佛塔与边城','芒市观察镜','south','芒市','塔影'],
  lincang:['临沧','十六','滇红与佤山','一叶滇红','south','茶山','佤乡']
};
for(const [region,[name,volume,theme,experience,module,line1,line2]] of Object.entries(window.ATLAS_VOLUMES)){
  window.FIELD_GUIDE[region]={name,region,label:name,theme,volume,experience,module,vtitle:line1+'<br>'+line2};
}
// Unified lookup across primary chapters (places) and extended readings (relatedPlaces).
window.stationPlaces=station=>[...(station?.places||[]),...(station?.relatedPlaces||[])];
window.findStationPlace=(station,id)=>window.stationPlaces(station).find(place=>place.id===id);
// Keep the image on the cover independent of the reading order.
window.atlasCover=station=>{
  if(station?.coverPhoto)return {id:station.cover||station.places[0].id,name:station.name,photo:station.coverPhoto};
  return window.findStationPlace(station,station?.cover)||station.places[0];
};
window.ATLAS_GROUPS=[
  ['滇中',['kunming','yuxi','chuxiong']],
  ['滇西北',['erhai','lijiang','meili','nujiang']],
  ['滇西南',['tengchong','dehong','lincang','puer','jinghong']],
  ['滇东与东南',['zhaotong','qujing','wenshan','jianshui']]
];

// These keys, not the translated names, form the public URLs and bookmark IDs.
window.JOURNEY_NAMES={rail:'开往旧时光的米轨列车',coffee:'一杯咖啡的旅程',river:'澜沧江的一天',earth:'火山之下',seasons:'春城四季',light:'追光',hands:'一双手的云南',taste:'云南的味道',notes:'八方地理短笺'};
window.JOURNEY_STEPS={
  rail:['双龙桥','乡会桥站','团山村'],coffee:['摘果','取豆','烘焙','手冲'],
  river:['傣族园','曼听御花园','澜沧江岸','星光夜市'],earth:['火山口','火山岩','热源','热泉'],
  seasons:['春 · 花街','夏 · 斗南','秋 · 湖岸','冬 · 翠湖'],
  light:['梅里','北海湿地','束河','洱海'],hands:['白族扎染','建水紫陶','慢轮制陶','竹编'],
  taste:['咖啡果','景迈茶林','昆明茶席','建水豆腐'],notes:['昭通','曲靖','文山','玉溪','楚雄','临沧','德宏','怒江']
};
window.JOURNEY_COUNTS=Object.fromEntries(Object.entries(window.JOURNEY_STEPS).map(([k,v])=>[k,v.length]));
window.NOTE_REGIONS=['zhaotong','qujing','wenshan','yuxi','chuxiong','lincang','dehong','nujiang'];

// Keep bookmarks for the standalone sunrise and the reader in the same shelf.
window.journeyBookmark = key => {
  if(key==='meili/dawn')return {href:'#meili?view=dawn',name:'梅里雪山 · 等一场日照金山'};
  const match=/^([a-z]+)\/(0|[1-9]\d*)$/.exec(key);
  if(!match)return null;
  const [,story,part]=match,step=Number(part);
  if(!Object.hasOwn(JOURNEY_COUNTS,story)||step>=JOURNEY_COUNTS[story])return null;
  return {href:DaliViews.format({page:'stories',story,step}),name:JOURNEY_NAMES[story]+' · '+JOURNEY_STEPS[story][step]};
};
