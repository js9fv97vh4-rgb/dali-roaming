/* npm run test:e2e, with Chrome or a Playwright Chromium installation. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');

async function run(){
  let server,browser;
  try{
    let url=process.env.YUNNAN_PREVIEW_URL;
    if(!url){
      const port=process.env.YUNNAN_TEST_PORT||'18766';
      server=spawn(process.execPath,['scripts/serve.mjs','web','--port',port],{stdio:['ignore','pipe','inherit']});
      await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Preview could not start');})]);
      url='http://127.0.0.1:'+port+'/';
    }
    const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    const executablePath=process.env.YUNNAN_CHROME||(fs.existsSync(chrome)?chrome:undefined);
    browser=await chromium.launch({headless:true,executablePath,chromiumSandbox:true});
    const context=await browser.newContext({viewport:{width:375,height:812},hasTouch:true});
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url());});
    const el=selector=>page.locator(selector).first();
    const visible=selector=>el(selector).waitFor({state:'visible'});
    const click=selector=>el(selector).click();
    const shot=async name=>{
      if(process.env.YUNNAN_SCREENSHOTS)await page.screenshot({path:process.env.YUNNAN_SCREENSHOTS+'/'+name+'.png',animations:'disabled'});
    };
    const layout=async name=>{
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const widths=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open]'),d=>d.scrollWidth-d.clientWidth+innerWidth)]);
      assert(Math.max(...widths)<=widths[0]+1,name+' overflow '+widths);
      assert(!await el('#edition-retry').isVisible(),name+' resource error '+errors);
    };
    const visit=async(hash,selector)=>{
      await page.goto(url+hash,{waitUntil:'domcontentloaded'});
      await visible(selector);await layout(hash);
    };
    const sound=async selector=>{
      assert.equal(await el(selector).getAttribute('aria-pressed'),'false');
      await click(selector);await visible(selector+'[aria-pressed=true]');
      await click(selector);await visible(selector+'[aria-pressed=false]');
    };
    await visit('#home','#home-page');
    await visit('#yunnan','#province-map svg');
    await click('[data-page-link=stories]');await visible('.jr-issue');
    assert.equal(await page.locator('.jr-tile').count(),9);
    assert.match(await el('.jr-progress').textContent(),/0 \/ 17/);
    await click('[data-jump=trail]');
    await el('[data-entry=taste]').scrollIntoViewIfNeeded();
    await el('[data-entry=taste] img').evaluate(i=>i.decode());
    await layout('cross-city');
    assert.equal(await el('.site-header').evaluate(h=>getComputedStyle(h).backgroundColor),'rgb(245, 243, 238)');
    await shot('mobile-cards');
    await click('[data-entry=dawn]');
    await visible('.dawn-back');await visible('[data-dawn-play]:enabled');
    assert.match(page.url(),/#meili\?view=dawn&from=stories$/);
    assert.equal(await el('.fx-hero-back').getAttribute('href'),'#stories');
    await layout('dawn');await shot('mobile-dawn');
    await sound('[data-wind]');await click('.dawn-back');
    await visible('.jr-issue');
    assert.equal(await el('[data-entry=dawn] .jr-stamp').textContent(),'已阅');
    await visit('#meili?view=dawn','.meili-dawn');
    assert.equal(await el('.fx-hero-back').getAttribute('href'),'#yunnan');
    assert(!(await el('.dawn-back').isVisible()));
    console.log('375px navigation, card grid and both Meili return paths OK');
    for(const [id,count] of Object.entries({rail:3,coffee:4,river:4,earth:4,seasons:4,light:4,hands:4,taste:4,notes:8})){
      await visit('#stories?story='+id,'.jr-reader[data-id="'+id+'"]');
      if(id==='river')await sound('[data-water]');
      if(id==='rail')await sound('[data-wheels]');
      assert.equal(await page.locator('[data-pick]').count(),count);
      for(let n=1;n<count;n++){
        await click('[data-pick="'+n+'"]');
        await visible('.jr-stage[data-frame="'+n+'"]');
        await layout(id+'/'+n);
      }
      if(id==='taste')await click('[data-save]');
      await click('.jr-line a');await visible('.jr-issue');
    }
    assert.match(await el('.jr-progress').textContent(),/17 \/ 17/);
    assert.equal(await el('[data-entry=taste] .jr-stamp').textContent(),'已收藏');
    await page.reload();await visible('.jr-issue');
    assert.match(await el('.jr-progress').textContent(),/17 \/ 17/);
    console.log('39 frames, 17 persistent stamps, opt-in audio OK');
    for(const id of ['erhai','kunming','lijiang','puer','jinghong','tengchong','meili','jianshui']){
      const selector={erhai:'#lake-map svg',kunming:'.km-pin',lijiang:'#lj-map .paper-spot'}[id]||'#'+id+'-hero-title';
      await visit('#'+id,selector);
      await page.waitForFunction(()=>document.querySelector('.site-nav .dest-menu-toggle.is-active')&&!!document.querySelector('link[data-ready][media=all]'));
      await layout(id);
    }
    await visit('#jianshui?spot=tofu','[data-field-save]');
    await click('[data-field-save]');await click('#saved-button');await visible('#saved-stories .saved-item');
    assert.equal(await page.locator('.saved-item').count(),2);
    await layout('saved');await shot('mobile-saved');
    await click('#share-list');await visible('#share-link');
    const link=await el('#share-link').inputValue();
    assert.match(link,/share\/list\/#stories\?list=jianshui.tofu~stories.taste\/3$/);
    const [download]=await Promise.all([page.waitForEvent('download'),click('#export-list')]);
    assert.equal(download.suggestedFilename(),'我的云南漫游单.png');
    const png=fs.readFileSync(await download.path());
    assert.equal(png.toString('ascii',1,4),'PNG');
    assert(png.readUInt32BE(20)>png.readUInt32BE(16));
    await click('#share-page');
    const spot=await el('#share-link').inputValue();assert.match(spot,/share\/jianshui-tofu\/#jianshui\?spot=tofu$/);
    await click('#saved-stories button');await click('#saved-list button');
    assert.equal(await page.locator('.saved-item').count(),0);
    await click('#saved-close');await el('#saved-dialog').waitFor({state:'hidden'});
    await page.goto(link);await visible('#saved-stories button:enabled');
    assert.equal(await page.locator('.saved-item').count(),2);
    assert(!(await el('#header-saved-badge').isVisible()));
    await click('#saved-stories button');await visible('#saved-stories button:disabled');
    await click('#saved-stories a');await visible('.jr-taste .jr-stage[data-frame="3"]');
    await click('.jr-line a');await visible('.jr-issue');
    await click('#saved-button');await visible('#saved-stories button');
    await click('#saved-stories button');await click('#saved-close');await visible('.jr-issue');
    assert.equal(await el('[data-entry=taste] .jr-stamp').textContent(),'已阅');
    await page.goto(spot);await visible('[data-field-save]');
    await visit('#stories?list=unknown.somewhere','#saved-dialog');
    assert.equal(await page.locator('.saved-item').count(),0);
    assert(await el('#share-list').isDisabled());
    await click('#saved-close');await el('#saved-dialog').waitFor({state:'hidden'});
    await page.setViewportSize({width:1440,height:930});
    await visit('#stories','.jr-issue');await shot('desktop-stories');
    assert.deepEqual(errors,[]);
    console.log('Eight destinations, add/remove, shared list isolation, deep links and PNG OK');
  }finally{await browser?.close();server?.kill();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
