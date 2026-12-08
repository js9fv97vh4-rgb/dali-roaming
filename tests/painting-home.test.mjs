import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('the painting is the default entry; each painted destination resolves to a real place', async () => {
  const scope = vm.createContext({URLSearchParams});
  scope.window = scope;
  for (const file of ['field-guide','field-data','kunming-data','lijiang-data','view-routes']) {
    vm.runInContext(await readFile('web/'+file+'.js','utf8'), scope);
  }
  for (const hash of ['', '#home']) assert.equal(scope.DaliViews.parse(hash).page, 'home');
  assert.equal(scope.DaliViews.parse('#yunnan').page,'yunnan');
  const html = await readFile('web/index.html','utf8');
  const cover = html.split('id="home-page"')[1].split('</section>')[0];
  const scenes = Array.from(cover.matchAll(/class="painting-spot" href="([^"]+)"/g), m=>m[1]);
  const indexLinks = Array.from(cover.split('id="painting-index"')[1].matchAll(/href="([^"]+)"/g), m=>m[1]);
  assert.equal(new Set(scenes).size,9);
  assert.ok(scenes.includes('#erhai?scene=cangshan'));
  assert.deepEqual(indexLinks,scenes);
  for (const hash of scenes) {
    const view = scope.DaliViews.parse(hash);
    assert.equal(view.spot || view.scene,hash.split('=')[1]);
  }
  assert.match(cover,/class="painting-spot painting-garden" href="#yunnan"/);
});
