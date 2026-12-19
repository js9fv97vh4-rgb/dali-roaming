import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import vm from 'node:vm';
const site=new URL(process.env.YUNNAN_WEB_URL||'https://js9fv97vh4-rgb.github.io/dali-roaming/web/');
if(site.protocol!=='https:'||!site.pathname.endsWith('/'))throw Error('Expected an HTTPS site directory');
const scope=vm.createContext({URLSearchParams});
scope.window=scope;
for(const file of ['field-guide','field-data','kunming-data','lijiang-data','gallery-data','places',
  'lantern-data','map-data','prefecture-data','image-credit','view-routes','journey-photos','journey-book','roaming-list']){
  vm.runInContext(await readFile('web/'+file+'.js','utf8'),scope,{filename:file+'.js'});
}
const {JourneyBook:{books},DaliViews,RoamingList,FIELD_STATIONS}=scope;
const pages=new Map();
function add(hash,title,description,src){
  const slug=hash==='#stories?list='?'list':RoamingList.slug(DaliViews.parse(hash));
  if(pages.has(slug)||!/^[a-z0-9-]+$/.test(slug))throw Error('Invalid share page '+slug);
  pages.set(slug,{hash,title:title+' · 云南漫游',description,src});
}
const cover='assets/fanhua-cover.webp';
add('#home','繁花','从一幅花街长卷出发，走遍十六州市，翻开十七篇云南故事。',cover);
add('#yunnan','云南地图','从十六个州市中找到下一站，走入洱海、古城、茶山和雪峰。','assets/atlas-art/mountain.webp');
add('#stories','主题漫游','搭建水米轨，手冲普洱咖啡，沿着澜沧江走过一天。六站体验、三篇跨城随笔、八封地理短笺。',books.rail.cover.src);
add('#stories?list=','云南漫游单','打开这份旅行收藏，一起读故事、逛云南。喜欢的地点和章节可以加入自己的漫游单。',cover);
add('#meili?view=dawn&from=stories','梅里雪山 · 等一场日照金山','在光影模拟里拨开山谷的云雾，再对照同一天的雪峰实拍。','assets/field-notes/peaks.webp');
for(const book of Object.values(books)){
  if(book.id==='notes'){
    book.steps.forEach((step,i)=>add(DaliViews.format({page:'stories',story:'notes',step:i}),step.label+' · '+step.title,step.body,scope.atlasCover(FIELD_STATIONS[step.region]).photo.src));
  }else add('#stories?story='+book.id,book.name,book.line,book.cover.src);
}
const stations={
  erhai:{name:'大理',lead:'沿着洱海走过村庄、古镇与田野，在苍山脚下看湖光。',places:scope.DALI_PLACES},
  lijiang:{name:'丽江',lead:'从古城的石板路出发，走进玉龙雪山与高原湖泊。',places:scope.LIJIANG_DATA.places},
  kunming:{name:'昆明',lead:'从蓝花楹树下走到湖边，看看春城的花市、茶席与老街。',places:scope.KUNMING_DATA.places},
  ...FIELD_STATIONS
};
const heroes={erhai:'assets/shuanglang-blue-lake.webp',lijiang:'assets/ai-20261102/dayan.webp',kunming:books.seasons.cover.src,
  puer:'assets/field-notes/wengji.webp',jianshui:'assets/field-notes/shuanglong.webp',jinghong:books.river.cover.src,
  tengchong:books.earth.cover.src,meili:'assets/field-notes/first-light.webp'};
for(const [id,station] of Object.entries(stations)){
  heroes[id]??=scope.atlasCover(station).photo.src;
  add('#'+id,station.name,station.lead,heroes[id]);
  for(const p of [...station.places,...(station.relatedPlaces||[])]){
    const photos=p.photo?[p.photo]:p.photos||scope.DALI_GALLERIES[p.id]||[];
    const photo=photos.find(p=>p.src.startsWith('assets/'));
    const hash=DaliViews.format({page:id,[id==='erhai'?'scene':'spot']:p.id});
    add(hash,station.name+' · '+p.name,p.body||p.story||p.description||station.lead,photo?.src||heroes[id]);
  }
}
const esc=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function tags(page,url){
  const image=new URL(page.src,site).href;
  const props={'og:type':'website','og:locale':'zh_CN','og:site_name':'云南漫游','og:title':page.title,
    'og:description':page.description,'og:url':url.href,'og:image':image,'og:image:alt':page.title};
  return Object.entries(props).map(([key,value])=>'<meta property="'+key+'" content="'+esc(value)+'">').join('\n  ')+
    '\n  <meta name="twitter:card" content="summary_large_image">';
}
for(const [slug,page] of pages){
  await access('web/'+page.src);
  const dir='share/'+slug+'/';
  await mkdir('web/'+dir,{recursive:true});
  const fallback=JSON.stringify(page.hash);
  const html=[
    '<!doctype html><html lang="zh-CN"><head>',
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>'+esc(page.title)+'</title>',
    '<meta name="description" content="'+esc(page.description)+'">',
    tags(page,new URL(dir,site)),
    '<script>location.replace("../../index.html"+(location.hash||'+fallback+'))</script>',
    '</head><body><a href="../../index.html'+esc(page.hash)+'">'+esc(page.title)+'</a></body></html>'
  ].join('\n  ');
  await writeFile('web/'+dir+'index.html',html+'\n');
}
for(const file of ['index.html','web/index.html']){
  const content=await readFile(file,'utf8');
  const meta='<!-- share metadata -->\n  '+tags(pages.get('home'),site)+'\n  <!-- /share metadata -->';
  await writeFile(file,content.includes('<!-- share metadata -->')?
    content.replace(/<!-- share metadata -->[\s\S]*?<!-- \/share metadata -->/,meta):
    content.replace('  <title>', '  '+meta+'\n  <title>'));
}
console.log('Generated '+pages.size+' social previews');
