import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

test('map paintings resolve locally and SVG references stay unique across simultaneous views',async()=>{
 const scope={window:{}};
 vm.runInNewContext(await readFile('web/paper-map.js','utf8'),scope);
 const {landscape}=scope.window.PaperAtlas;
 const views=[['core'],['lugu'],['chenghai'],['dianchi','kunming'],['dianchi','arrival'],
   ['erhai'],['erhai','panorama'],['erhai','lanterns']];
 const ids=new Set();
 for(const [name,prefix] of views){
   const svg=landscape(name,prefix);
   assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
   const local=new Set();
   for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){
     assert(!ids.has(id),id);
     ids.add(id);local.add(id);
   }
   for(const [,id] of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g))assert(local.has(id),id);
   assert.equal(svg.match(/href="(assets\/[^"]+)"/)[1],`assets/shanshui/${name}-scroll.webp`);
 }
 for(const name of new Set(['province',...views.map(([key])=>key)])){
   const image=await readFile(`web/assets/shanshui/${name}-scroll.webp`);
   assert.equal(image.toString('ascii',8,12),'WEBP',name);
 }
});

// Run the real destination controller against small DOM shells, with no canvas API.
async function atlas({failWater=false,mobile=false}={}){
 const nodes=new Map(),events=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',textContent:'',hidden:true,parentElement:null,
  addEventListener(){},setAttribute(){},focus(){this.focused=true;scope.document.activeElement=this;},
  querySelector:selector=>node(id+' '+selector),showModal(){this.open=true;},scrollIntoView(){this.scrolled=true;},
  append(child){child.parentElement=this;}});return nodes.get(id);};
 const water=JSON.parse(await readFile('web/terrain/lijiang-lakes.json','utf8'));
 const requests=[],store=new Map();
 const scope={URLSearchParams,AbortSignal,setTimeout,clearTimeout,console,
  location:{hash:'#lijiang'},history:{state:null,pushState(state,_,hash){this.state=state;scope.location.hash=hash;},replaceState(state,_,hash){this.pushState(state,_,hash);}},
  localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},
  matchMedia:()=>({matches:mobile,addEventListener(){}}),
  fetch:async url=>{requests.push(url);if(failWater)throw Error('Offline');return{ok:true,json:async()=>water};},
  HashChangeEvent:class {constructor(type){this.type=type;}},
  document:{body:{dataset:{page:'lijiang'},classList:{add(){}}},getElementById:node,querySelector:node,querySelectorAll:()=>[],
   addEventListener:(type,fn)=>events.set('document:'+type,fn)},
  scrollTo(){},addEventListener:(type,fn)=>events.set(type,fn),
  dispatchEvent:event=>events.get(event.type==='hashchange'?'destinationchange':event.type)?.()
 };
 scope.window=scope;vm.createContext(scope);
 for(const name of ['travel-saved','lijiang-data','view-routes','image-credit','paper-map','lijiang'])vm.runInContext(await readFile(`web/${name}.js`,'utf8'),scope);
 // Flush both the fetch and JSON await boundaries.
 await new Promise(resolve=>setTimeout(resolve,0));
 return {node,scope,requests,click(dataset){events.get('document:click')({target:{closest:()=>({dataset,closest:()=>null})}});}};
}

test('paper atlas renders eight core spots and two separate lake insets without a renderer',async()=>{
 const {node,requests}=await atlas();
 assert.deepEqual(requests,['terrain/lijiang-lakes.json']);
 for(const [id,count] of [['core',8],['lugu',1],['chenghai',1]]){
  const svg=node('lj-paper-'+id).innerHTML;
  assert.equal((svg.match(/data-lj-spot=/g)||[]).length,count);
  assert.match(svg,/class="paper-lake"/);assert.match(svg,/fill-rule="evenodd"/);
  assert.doesNotMatch(svg,/NaN|Infinity|<canvas/);
 }
});

test('missing lake geometry leaves map selection, close and return-to-map usable',async()=>{
 const {node,scope,click}=await atlas({failWater:true,mobile:true});
 assert.match(node('lj-paper-note').textContent,/湖岸轮廓暂未加载/);
 assert.equal((node('lj-paper-core').innerHTML.match(/data-lj-spot=/g)||[]).length,8);
 click({ljSpot:'lugu'});assert.equal(scope.location.hash,'#lijiang?spot=lugu');
 assert.equal(node('lj-map-pick').hidden,false);assert.equal(node('lj-map-pick').parentElement.id,'lj-panel-lugu');
 click({ljDismiss:''});assert.equal(node('lj-map-pick').hidden,true);
 click({ljBackMap:''});assert.equal(node('lj-map-pick').hidden,false);assert(node('.paper-spot[data-lj-spot="lugu"]').scrolled);
});

test('desktop selections stay beside their own map and do not scroll automatically',async()=>{
 const {node,click}=await atlas();
 click({ljSpot:'chenghai'});
 assert.equal(node('lj-map-pick').parentElement.id,'lj-panel-chenghai');
 assert.equal(node('lj-map-pick').scrolled,undefined);
 assert.equal(node('lj-panel-chenghai').scrolled,undefined);
 click({ljDismiss:''});assert.equal(node('lj-map-pick').hidden,true);
 click({ljSpot:'shuhe'});
 assert.equal(node('lj-map-pick').parentElement.id,'lj-panel-core');
 assert.equal(node('lj-map-pick').hidden,false);
});

test('photo replacement retains keyboard focus for consecutive arrow navigation',async()=>{
 const {node,scope,click}=await atlas();
 click({ljSpot:'dayan'});click({ljFrame:'1'});
 assert.equal(node('lj-photo-dialog').open,true);
 assert.match(node('lj-photo-content').innerHTML,/dayan-day/);
 scope.document.activeElement={dataset:{ljPhotoStep:'1'}};
 click({ljPhotoStep:'1'});
 assert.equal(scope.location.hash,'#lijiang?spot=dayan&frame=4');
 assert.equal(scope.document.activeElement,node('lj-photo-dialog [data-lj-photo-step="1"]'));
 click({ljPhotoStep:'1'});
 assert.equal(scope.location.hash,'#lijiang?spot=dayan&frame=5');
 assert.notEqual(scope.document.activeElement,scope.document.body);
 click({ljPhotoStep:'-1'});
 assert.equal(scope.location.hash,'#lijiang?spot=dayan&frame=4');
});

// A direct share has no in-site parent history entry. Arrow replacement must not invent one.
test('direct photo shares do not navigate away when closed after an arrow step',async()=>{
 const {scope,click}=await atlas();
 scope.location.hash='#lijiang?spot=dayan&frame=4';scope.history.state=null;
 scope.dispatchEvent({type:'destinationchange'});
 click({ljPhotoStep:'1'});assert.equal(scope.history.state.lijiangPhoto,false);
 click({ljPhotoClose:''});assert.equal(scope.location.hash,'#lijiang?spot=dayan');
});
