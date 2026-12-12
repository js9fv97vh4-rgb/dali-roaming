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
});
