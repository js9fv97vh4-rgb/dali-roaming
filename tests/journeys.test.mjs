import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';

const scope=vm.createContext({URLSearchParams});
scope.window=scope;
for(const file of ['field-guide','field-data','kunming-data','lijiang-data','gallery-data',
  'lantern-data','map-data','prefecture-data','image-credit','view-routes','journey-photos','journey-book','journey-art']){
  vm.runInContext(await readFile('web/'+file+'.js','utf8'),scope,{filename:file+'.js'});
}
const {DaliViews:views,JourneyBook:reader,JourneyArt:art,JOURNEY_COUNTS:counts,journeyBookmark}=scope;
const {books}=reader;
const steps=Object.values(books).flatMap(book=>book.steps);

test('every story and all 39 pages round-trip, even when the bookmark shelf is open',()=>{
  assert.equal(steps.length,39);
  assert.deepEqual(Object.keys(books).sort(),Object.keys(counts).sort());
  for(const [story,b] of Object.entries(books)){
    assert.equal(b.id,story);
    assert.equal(b.steps.length,counts[story]);
    for(const [step,s] of b.steps.entries()){
      const link=views.format({page:'stories',story,step});
      const view=views.parse(link+'&saved=1');
      assert.equal(view.story,story);assert.equal(view.step,step);assert.equal(views.format(view),link);
      const bookmark=journeyBookmark(story+'/'+step);
      assert.equal(bookmark.href,link);assert.ok(bookmark.name.includes(s.label));
      assert.ok(s.title&&s.body&&s.stamp&&s.label);
      assert.equal(views.format(views.parse(s.target)),s.target);
    }
  }
});

test('untrusted story keys and out-of-range steps have safe destinations',()=>{
  for(const id of ['__proto__','toString','constructor','nonexistent','dawn']){
    assert.equal(views.format(views.parse('#stories?story='+id)),'#stories');
  }
  for(const step of ['-1','3','1.6','NaN','Infinity','abc']){
    assert.equal(views.parse('#stories?story=rail&step='+step).step,0);
  }
  for(const key of ['coffee/1/1','rail/01','rail/-1','notes/8','__proto__/0','coffee','meili/0']){
    assert.equal(journeyBookmark(key),null);
  }
});

test('sunrise can be bookmarked separately and never replaces the Feilai gallery',()=>{
  const hash=journeyBookmark('meili/dawn').href;
  assert.equal(hash,'#meili?view=dawn');
  assert.equal(views.format(views.parse(hash)),hash);
  assert.ok(!views.parse('#meili?spot=feilai&view=dawn').dawn);
  assert.ok(!views.parse('#puer?view=dawn').dawn);
  const [blue,sun]=scope.FIELD_STATIONS.meili.lightStudy;
  assert.equal(blue.shotDate,sun.shotDate);assert.notEqual(blue.src,sun.src);
  assert.equal(blue.width*sun.height,sun.width*blue.height);
});

test('eight field letters complement the eight atlas destinations without gaps or duplicates',()=>{
  const regions=new Set(['kunming','lijiang','dali',...Object.values(scope.FIELD_GUIDE).map(s=>s.region)]);
  for(const s of books.notes.steps){
    assert.ok(!regions.has(s.region));regions.add(s.region);
    const area=scope.DALI_PREFECTURES.regions.find(r=>r.id===s.region);
    assert.ok(area.name.includes(s.label));
    assert.ok(art.chart(s.region).includes(area.name));
    assert.match(s.reference,/^https:\/\//);
  }
  assert.equal(regions.size,16);
});

test('all plates, including fallbacks and night-market details, have local files or declared remote rights',async()=>{
  const manifest=JSON.parse(await readFile('asset-sources.json','utf8'));
  const local=new Set(manifest.photos.map(p=>p.src));
  const remote=new Set(manifest.remoteReferences.map(p=>p.src));
  const images=new Set([...Object.values(books).map(b=>b.cover),...steps.flatMap(s=>[s.photo,s.fallback,s.detail,...s.via||[]])].filter(Boolean));
  for(const p of images){
    assert.ok(p.caption);assert.doesNotMatch(scope.MediaCredits.credit(p),/undefined/);
    if(p.remote){
      assert.ok(remote.has(p.src));assert.equal(p.redistributed,false);
    }else{
      assert.ok(local.has(p.src),p.src);
      for(const path of [p.src,p.thumb].filter(Boolean))await access('web/'+path);
    }
  }
  assert.notEqual(books.river.steps[3].detail.src,books.river.steps[3].photo.src);
});

test('the autumn bookmark opens the Kunming lakeshore without assigning a publication date to the shot',()=>{
  const [spring,summer,autumn,winter]=books.seasons.steps;
  assert.deepEqual([spring,summer,winter].map(s=>s.photo.shotDate.slice(5,7)),['04','07','02']);
  assert.equal(autumn.photo,scope.JOURNEY_PHOTOS.autumn);
  assert.equal(autumn.target,'#kunming');
  assert.equal(autumn.label,'秋 · 湖岸');
  assert.equal(journeyBookmark('seasons/2').href,'#stories?story=seasons&step=2');
  assert.ok(journeyBookmark('seasons/2').name.endsWith(autumn.label));
  assert.equal(autumn.photo.shotDate,undefined);
  assert.match(scope.MediaCredits.credit(autumn.photo),/Ivan Xu.*未注明拍摄日期/);
  assert.doesNotMatch(autumn.title+autumn.body+autumn.stamp,/南站|列车|站台/);
});

test('river clock and depth sliders agree with all preset scenes and never run backwards',()=>{
  for(const [presets,step,a,b,inc] of [[reader.sky,reader.riverStep,6,21,.25],[reader.depths,reader.earthStep,0,100,1]]){
    assert.deepEqual(Array.from(presets,step),[0,1,2,3]);
    let previous=0;
    for(let v=a;v<=b;v+=inc){
      const i=step(v);assert.ok(i>=previous&&i<=3);previous=i;
    }
  }
});

test('pour sequence and roast level selection match the interactive recipe',()=>{
  const targets=Array.from(reader.pourTargets);
  assert.deepEqual(targets.map((t,i)=>t-(targets[i-1]||0)),[50,150,150]);
  assert.equal(targets.at(-1)/25,14);
  assert.deepEqual([0,33,34,67,68,100].map(reader.roastName),['浅烘','浅烘','中烘','中烘','深烘','深烘']);
});

test('illustrations are deterministic and each local reference resolves to exactly one SVG definition',()=>{
  for(const render of [art.geology,art.lamps,()=>art.chart('nujiang')]){
    const svg=render();assert.equal(svg,render());assert.doesNotMatch(svg,/undefined|NaN/);
    const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(id),id);
  }
});

test('five main journeys only use locally available photography, including both train legs',()=>{
  const used=new Set();
  for(const key of ['rail','coffee','river','earth','seasons']){
    const story=books[key];
    const views=story.steps.flatMap(s=>[s.photo,...s.via||[],s.detail].filter(Boolean));
    assert.equal(new Set(views.map(p=>p.src)).size,views.length,key);
    for(const p of [story.cover,...views]){
      assert.equal(p.mediaType,'photo',p.src);assert.ok(!p.remote);
      assert.ok(p.author&&p.source&&p.license,p.src);
      if(p===scope.JOURNEY_PHOTOS.autumn)assert.ok(p.date&&p.publishedAt);
      else assert.ok(p.shotDate,p.src);
      used.add(p.src);
    }
  }
  for(const p of Object.values(scope.JOURNEY_PHOTOS))assert.ok(used.has(p.src),p.src);
});

async function trainFixture({reduce=false,missing=false}={}){
  let now=0,pending;
  const still={style:{}},play={},live={},meter={},sound={},shots=new Set(),frames=[],stops=[];
  const parts={
    '.jr-photo':still,'.jr-visual':{append:n=>shots.add(n)},
    '[data-depart]':play,'[data-wheels]':sound,'[data-train-status]':live,progress:meter
  };
  const stage={querySelector:k=>parts[k],classList:{toggle(){}},closest:()=>null};
  const browser={
    document:{querySelector:()=>null},
    performance:{now:()=>now},JOURNEY_STEPS:scope.JOURNEY_STEPS,JOURNEY_PHOTOS:scope.JOURNEY_PHOTOS,
    Image:class{
      style={};dataset={};
      set src(value){this.source=value;if(!missing||!value.includes('tracks'))this.onload();}
      get src(){return this.source;}
      remove(){shots.delete(this);}
    },
    requestAnimationFrame:fn=>{pending=fn;return 1;},cancelAnimationFrame:()=>{pending=null;}
  };
  browser.window=browser;
  vm.runInNewContext(await readFile('web/journey-rail.js','utf8'),browser);
  const control=new AbortController();
  const train=browser.mountRail({stage,signal:control.signal,index:0,reduce,steps:books.rail.steps,
    onFrame:p=>frames.push(p.src),select:i=>{stops.push(i);train.reset(i);}});
  train.pause();
  assert.equal(meter.value,0);
  train.reset(0);
  const advance=(n=1)=>{for(let tick=0;pending&&tick<n;tick++){now+=80;const f=pending;pending=null;f(now);}};
  return {advance,play,live,frames,meter,stops,control,shots,sound,active:()=>!!pending,skip:()=>{now+=60000;}};
}

test('the train pauses without losing the shot, reaches both stops, and releases its animation',async()=>{
  const {play,advance,active,meter,skip,live,frames,stops,shots,control}=await trainFixture();
  play.onclick();advance(48);play.onclick();
  const progress=meter.value;assert.ok(progress>0);assert.ok(!active());
  assert.equal(frames.at(-1),scope.JOURNEY_PHOTOS.tracks.src);
  skip();play.onclick();advance();assert.ok(meter.value-progress<.02);
  for(let target=1;target<=2;target++){
    if(target===2)play.onclick();
    advance(250);
    assert.equal(stops.at(-1),target);
    assert.match(live.textContent,/停靠/);assert.ok(!active());
  }
  const [a,b,c]=books.rail.steps;
  assert.deepEqual(frames,[...a.via,b.photo,...b.via,c.photo].map(p=>p.src));
  play.onclick();assert.deepEqual(stops,[1,2,0]);
  play.onclick();advance();control.abort();
  assert.equal(shots.size,0);assert.ok(!active());
});

test('a missing shot is skipped, and reduced motion goes directly to the next stop without loading the film',async()=>{
  const train=await trainFixture({missing:true});
  train.play.onclick();train.advance(260);
  assert.deepEqual(train.stops,[1]);
  assert.ok(!train.frames.includes(scope.JOURNEY_PHOTOS.tracks.src));
  const direct=await trainFixture({reduce:true});
  direct.play.onclick();direct.play.onclick();direct.play.onclick();
  assert.deepEqual(direct.stops,[1,2,0]);assert.ok(!direct.active());assert.equal(direct.shots.size,0);
});

test('coffee retains completed pours only, keeps the roast choice and can start another cup',async()=>{
  let pending,fast=false;
  const copy={},button={setAttribute(){},removeAttribute(){}},meter={},output={},input={setAttribute(){}};
  const controls={output,input,progress:meter,'[data-pour]':button,'[data-forward]':{}};
  const slot={querySelector:k=>controls[k],contains:()=>false};
  const cherry=new EventTarget(),controller=new AbortController();
  const stage={
    closest:()=>({querySelector:()=>copy}),
    querySelector:k=>k==='.jr-cherry'?cherry:slot,
    style:{setProperty(){}}
  };
  const browser={
    window:{},JourneyBook:reader,document:{},performance:{now:()=>0},
    requestAnimationFrame:fn=>{pending=fn;return 1;},cancelAnimationFrame:()=>{pending=null;}
  };
  vm.runInNewContext(await readFile('web/journey-coffee.js','utf8'),browser);
  const coffee=browser.window.mountCoffee({
    stage,signal:controller.signal,select:i=>coffee.reset(i),reduced:()=>fast
  });
  coffee.reset(0);
  cherry.dispatchEvent(new Event('click'));
  assert.match(slot.innerHTML,/开始烘焙/);
  controls['[data-forward]'].onclick();
  input.value=0;input.oninput();
  assert.equal(output.textContent,'浅烘');
  controls['[data-forward]'].onclick();
  button.onclick();pending(1350);
  assert.equal(meter.value,50);
  button.onclick();pending(675);
  assert.equal(meter.value,125);
  coffee.reset(1);coffee.reset(3);
  assert.equal(pending,null);assert.equal(meter.value,50);
  fast=true;
  for(const ml of [200,350,0]){
    button.onclick();assert.equal(meter.value,ml);
    if(ml===350)assert.match(copy.textContent,/浅烘.*350/);
  }
  fast=false;button.onclick();controller.abort();assert.equal(pending,null);
});
