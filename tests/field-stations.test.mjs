import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
test('the original atlas keeps regional gateways, individual chapter links and Meili light plates distinct',async()=>{
  const scope={URLSearchParams};scope.window=scope;vm.createContext(scope);
  for(const file of ['field-guide','field-data','view-routes'])vm.runInContext(await fs.readFile('web/'+file+'.js','utf8'),scope);
  const areas={puer:'puer',jianshui:'honghe',jinghong:'xishuangbanna',tengchong:'baoshan',meili:'diqing'};
  for(const [id,region] of Object.entries(areas)){
    assert.equal(scope.FIELD_GUIDE[id].region,region);
    const places=scope.FIELD_STATIONS[id].places;
    assert.equal(places.length, {puer:5,jianshui:7,jinghong:6,tengchong:6,meili:6}[id]);
    assert.equal(new Set(places.map(p=>p.id)).size,places.length);
    for(const p of places){
      for(const suffix of ['','&view=plate','&view=credits']){
        const hash='#'+id+'?spot='+p.id+suffix;
        assert.equal(scope.DaliViews.format(scope.DaliViews.parse(hash)),hash);
      }
    }
  }
  const dawn='#meili?spot=feilai&light=blue&view=plate';
  assert.equal(scope.DaliViews.format(scope.DaliViews.parse(dawn)),dawn);
  assert.equal(scope.DaliViews.parse('#jianshui?spot=well&light=blue').light,undefined);
});

test('all 16 destinations are reachable exactly once and 8 interactive volumes carry 32 documented chapters',async()=>{
  const c=vm.createContext({URLSearchParams});c.window=c;
  for(const file of ['field-guide','field-data','view-routes','prefecture-data']){
    vm.runInContext(await fs.readFile('web/'+file+'.js','utf8'),c);
  }
  const routes=c.ATLAS_GROUPS.flatMap(([,ids])=>ids);
  assert.equal(routes.length,16);assert.equal(new Set(routes).size,16);
  const regions=new Set(routes.map(id=>c.FIELD_GUIDE[id]?.region||({erhai:'dali'})[id]||id));
  assert.deepEqual(regions,new Set(c.DALI_PREFECTURES.regions.map(r=>r.id)));
  assert.equal(c.NOTE_REGIONS.length,8);
  const manifest=JSON.parse(await fs.readFile('asset-sources.json','utf8'));
  const notices=await fs.readFile('THIRD_PARTY_NOTICES.md','utf8');
  const photos=new Map(manifest.photos.map(p=>[p.src,p]));
  const seen=new Set();
  for(const id of c.NOTE_REGIONS){
    const station=c.FIELD_STATIONS[id];
    assert.equal(station.name,c.FIELD_GUIDE[id].name);
    assert.equal(station.places.length,4);
    assert.equal(new Set(station.places.map(p=>p.id)).size,4);
    const module=c.FIELD_GUIDE[id].module;
    for(const ext of ['css','js'])await fs.access('web/atlas-'+module+'.'+ext);
    const explore='#'+id+'?view=explore';
    assert.equal(c.DaliViews.format(c.DaliViews.parse(explore)),explore);
    assert.equal(c.DaliViews.format(c.DaliViews.parse('#'+id+'?spot=invalid')),'#'+id);
    for(const p of station.places){
      assert.ok(p.title&&p.body&&p.area&&p.look&&p.photo.caption);
      assert.match(p.source,/^https:\/\//);
      for(const suffix of ['','&view=plate','&view=credits']){
        const hash='#'+id+'?spot='+p.id+suffix;
        assert.equal(c.DaliViews.format(c.DaliViews.parse(hash)),hash);
      }
      const photo=p.photo;
      assert.equal(photo.mediaType,'photo');assert(photo.author&&photo.license&&photo.source);
      assert.equal(photos.get(photo.src).source,photo.source);
      assert.equal(photos.get(photo.src).license,photo.license);
      assert(notices.includes(photo.source),photo.source);
      for(const path of [photo.src,photo.thumb]){
        const webp=await fs.readFile('web/'+path);
        assert.equal(webp.toString('ascii',8,12),'WEBP');
      }
      seen.add(photo.src);
    }
  }
  assert.equal(seen.size,32);

  // V2 P0 regression: restored legacy chapter identities + independent extended readings
  const legacyChecks = [
    ['nujiang', 'dulongjiang', '独龙江藤桥', 'B.the_cane_bridge.jpg', 'gongshan-canyon', '怒江贡山峡谷'],
    ['chuxiong', 'yi-heritage', '彝乡合舞', '%E6%A5%9A%E9%9B%84%E6%B0%91%E6%97%8F%E8%88%9E', 'xingxiu-bridge', '禄丰星宿桥'],
    ['dehong', 'silver-pagoda', '勐焕银塔', '%E8%8A%92%E5%B8%82%E5%8B%90%E7%84%95%E5%A4%A7%E9%93%B6%E5%A1%94.jpg', 'puti-temple', '芒市菩提寺']
  ];
  for (const [city, oldId, oldName, oldSrcPart, newId, newName] of legacyChecks) {
    const st = c.FIELD_STATIONS[city];
    const oldPlace = st.places.find(p => p.id === oldId);
    assert.equal(oldPlace.name, oldName);
    assert(oldPlace.photo.source.includes(oldSrcPart), oldPlace.photo.source);
    assert.equal(oldPlace.legacyNote?.id, newId);
    const ext = (st.relatedPlaces || []).find(p => p.id === newId);
    assert(ext, `missing related place ${city}.${newId}`);
    assert.equal(ext.name, newName);
    assert.equal(ext.parentSpot, oldId);
    for (const suffix of ['', '&view=plate', '&view=credits']) {
      const hash = '#' + city + '?spot=' + newId + suffix;
      assert.equal(c.DaliViews.format(c.DaliViews.parse(hash)), hash);
    }
    assert.equal(photos.get(ext.photo.src).source, ext.photo.source);
    assert(notices.includes(ext.photo.source), ext.photo.source);
    for (const pth of [ext.photo.src, ext.photo.thumb]) {
      const webp = await fs.readFile('web/' + pth);
      assert.equal(webp.toString('ascii', 8, 12), 'WEBP');
    }
  }
  const zt = c.FIELD_STATIONS.zhaotong;
  assert.equal(zt.places.find(p => p.id === 'black-necked-crane').name, '跳墩河黑颈鹤');
  assert(zt.speciesPhoto && photos.get(zt.speciesPhoto.src).source === zt.speciesPhoto.source);
  assert(notices.includes(zt.speciesPhoto.source));
});

test('Yuxi map and article preserve the selected view and reject unrelated parameters',async()=>{
  const c=vm.createContext({URLSearchParams});c.window=c;
  for(const file of ['field-guide','field-data','view-routes']){
    vm.runInContext(await fs.readFile('web/'+file+'.js','utf8'),c);
  }
  const roundTrip=hash=>c.DaliViews.format(c.DaliViews.parse(hash));
  for(const hash of ['#yuxi?view=explore&focus=luchong&depth=95.2','#yuxi?spot=gushan&depth=158.9',
    '#yuxi?view=explore&focus=chengjiang&zoom=1','#yuxi?spot=chengjiang&zoom=1']){
    assert.equal(roundTrip(hash),hash);
  }
  assert.equal(roundTrip('#yuxi?view=explore&focus=invalid&depth=159&zoom=1'),'#yuxi?view=explore');
  assert.equal(roundTrip('#yuxi?spot=chengjiang&depth=12'),'#yuxi?spot=chengjiang');
  assert.equal(roundTrip('#yuxi?spot=gushan&depth=-1&zoom=1'),'#yuxi?spot=gushan');
  assert.equal(roundTrip('#nujiang?view=explore&focus=luchong&depth=20'),'#nujiang?view=explore');
});
