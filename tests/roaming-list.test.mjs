import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,access} from 'node:fs/promises';
import vm from 'node:vm';
const sources=['field-guide','field-data','kunming-data','lijiang-data','places','view-routes','travel-saved','travel-journal','roaming-list'];
const files=await Promise.all(sources.map(name=>readFile('web/'+name+'.js','utf8')));
function client(initial={}){
  const values=new Map(Object.entries(initial));
  const events=new EventTarget();
  const c=vm.createContext({URLSearchParams,URL,Event,CustomEvent,
    addEventListener:events.addEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events),
    location:new URL('https://example.org/demo/web/index.html#stories'),
    localStorage:{getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)}});
  c.window=c;
  files.forEach((source,i)=>vm.runInContext(source,c,{filename:sources[i]}));
  c.places={erhai:()=>c.DALI_PLACES,kunming:()=>c.KUNMING_DATA.places,lijiang:()=>c.LIJIANG_DATA.places};
  for(const [k,v] of Object.entries(c.FIELD_STATIONS))c.places[k]=()=>c.stationPlaces(v);
  return c;
}
test('Meili keeps the stories return route only for the dedicated sunrise view',()=>{
  const {DaliViews:v}=client();
  for(const hash of ['#meili?view=dawn','#meili?view=dawn&from=stories']){
    const view=v.parse(hash+'&saved=1');
    assert.equal(v.format(view),hash);
    assert.equal(v.format(v.parent(view)),hash.endsWith('stories')?'#stories':'#yunnan');
  }
  assert.equal(v.format(v.parse('#meili?view=dawn&from=other')),'#meili?view=dawn');
  assert.equal(v.format(v.parse('#meili?view=dawn&from=stories&spot=feilai')),'#meili?spot=feilai');
});
test('reading progress deduplicates stories, counts 8 letters separately and ignores corrupt history',()=>{
  const c=client({'yunnan-journal-v1':'["bad","notes/9","notes/5","notes/5"]'});
  const j=c.TravelJournal;
  assert.equal(j.progress().read.size,1);
  for(const key of Object.keys(c.JOURNEY_NAMES)){
    for(let n=0;n<c.JOURNEY_COUNTS[key];n++)j.mark(key==='notes'?'notes/'+n:key);
  }
  assert.equal(j.progress().read.size,16);
  c.location.hash='#meili?view=dawn';c.dispatchEvent(new Event('destinationchange'));
  assert.equal(j.progress().total,17);
  assert.equal(j.progress().read.size,17);
  assert.equal(j.progress().notes.read,8);
  c.TravelSaved.toggle('stories','river/2');c.TravelSaved.toggle('stories','notes/4');
  assert.equal(j.progress().notes.marked,1);assert(j.progress().marked.has('river'));
  c.TravelSaved.toggle('stories','river/2');
  assert(!j.progress().marked.has('river'));assert(j.progress().read.has('river'));
  const restored=client({'yunnan-journal-v1':c.localStorage.getItem('yunnan-journal-v1')});
  assert.equal(restored.TravelJournal.progress().read.size,17);
  const blocked=client();blocked.localStorage.setItem=()=>{throw Error('storage blocked');};
  blocked.TravelJournal.mark('river');assert(blocked.TravelJournal.progress().read.has('river'));
});
test('all 136 possible personal entries round-trip without writing a recipient’s bookmarks',()=>{
  const c=client(),list=c.RoamingList,saved=c.TravelSaved;
  for(const [k,get] of Object.entries(c.places))for(const p of get())saved.toggle(k,p.id);
  for(const [k,n] of Object.entries(c.JOURNEY_COUNTS))for(let i=0;i<n;i++)saved.toggle('stories',k+'/'+i);
  saved.toggle('stories','meili/dawn');
  const items=list.collect(saved.get,c.places,{}),encoded=list.encode(items);
  assert.equal(items.length,136);assert(encoded.length<2000);
  const receiver=client(),ids=receiver.RoamingList.decode(encoded);
  const received=receiver.RoamingList.collect(city=>ids.get(city),receiver.places,{});
  assert.equal(list.encode(received),encoded);
  for(const id of [...Object.keys(c.places),'stories'])assert.equal(receiver.TravelSaved.get(id).size,0);
  assert.equal(list.link(items),'https://example.org/demo/web/share/list/#stories?list='+encoded);
});
test('legacy bookmarks and new extended spots coexist and round-trip in both simple and grouped encodings',()=>{
  const c=client(),list=c.RoamingList,saved=c.TravelSaved;
  const legacyRaw='nujiang.dulongjiang~chuxiong.yi-heritage~dehong.silver-pagoda';
  const decodedLegacy=list.decode(legacyRaw);
  const legacyItems=list.collect(city=>decodedLegacy.get(city),c.places,{});
  assert.deepEqual(Array.from(legacyItems,i=>i.name),['独龙江藤桥','彝乡合舞','勐焕银塔']);

  const groupedRaw='!nujiang:dulongjiang,gongshan-canyon~chuxiong:yi-heritage,xingxiu-bridge~dehong:silver-pagoda,puti-temple';
  const bothIds=list.decode(groupedRaw);
  const bothItems=list.collect(city=>bothIds.get(city),c.places,{});
  assert.deepEqual(Array.from(bothItems,i=>i.name),['独龙江藤桥','怒江贡山峡谷','彝乡合舞','禄丰星宿桥','勐焕银塔','芒市菩提寺']);

  // Coexist in personal storage and delete one without disturbing its pair
  saved.toggle('dehong','silver-pagoda');
  saved.toggle('dehong','puti-temple');
  assert.equal(saved.get('dehong').size,2);
  saved.toggle('dehong','silver-pagoda');
  assert.deepEqual(Array.from(saved.get('dehong')),['puti-temple']);
});
test('shared URLs never render unchecked labels or links and omit private UI state',()=>{
  const {RoamingList:list,places,location}=client();
  const ids=list.decode('jianshui.tofu~jianshui.tofu~kunming.nonexistent~stories.rail/7~stories.rail/0~__proto__.bad~javascript:bogus~<svg>');
  const items=list.collect(city=>ids.get(city),places,{});
  assert.equal(list.encode(items),'jianshui.tofu~stories.rail/0');
  assert.equal(list.decode('x'.repeat(4097)).size,0);
  location.hash='#stories?story=river&step=2&saved=1';
  assert.equal(list.link(),'https://example.org/demo/web/share/river/#stories?story=river&step=2');
  location.hash='#meili?view=dawn&from=stories&saved=1';
  assert.equal(list.link(),'https://example.org/demo/web/share/dawn/#meili?view=dawn&from=stories');
});
test('each static share page has crawler-visible metadata, a local cover and a fixed same-site redirect',async()=>{
  const {DaliViews,RoamingList}=client();
  const dirs=(await readdir('web/share',{withFileTypes:true})).filter(d=>d.isDirectory());
  assert.equal(dirs.length,133);
  const silverHtml=await readFile('web/share/dehong-silver-pagoda/index.html','utf8');
  assert.match(silverHtml,/勐焕银塔/);
  assert.match(silverHtml,/silver-pagoda\.webp/);
  const putiHtml=await readFile('web/share/dehong-puti-temple/index.html','utf8');
  assert.match(putiHtml,/芒市菩提寺/);
  assert.match(putiHtml,/puti-temple\.webp/);
  for(const {name} of dirs){
    const html=await readFile('web/share/'+name+'/index.html','utf8');
    for(const key of ['title','description','url','image'])assert.match(html,new RegExp('property="og:'+key+'" content="[^"]+"'));
    const image=new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.equal(image.protocol,'https:');await access('web/'+image.pathname.slice(image.pathname.indexOf('assets/')));
    const script=html.match(/<script>(.*?)<\/script>/)[1];
    let url;
    const location={hash:'',replace:value=>{url=value;}};
    vm.runInNewContext(script,{location});
    assert(url.startsWith('../../index.html#'));
    if(name!=='list')assert.equal(RoamingList.slug(DaliViews.parse(url.slice(url.indexOf('#')))),name);
    location.hash='#stories?story=rail&step=2';vm.runInNewContext(script,{location});
    assert.equal(url,'../../index.html'+location.hash);
  }
});
