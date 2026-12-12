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
