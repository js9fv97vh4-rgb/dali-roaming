import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
test('eight destination atlas keeps regional gateways, individual chapter links and Meili light plates distinct',async()=>{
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
