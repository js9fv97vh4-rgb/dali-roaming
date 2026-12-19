/* Load each destination on first use. All resources are local classic scripts. */
(() => {
  const $ = id => document.getElementById(id);
  const version = new URL(document.currentScript.src).search;
  const loaded = new Map();
  const readyCities=new Set();
  const pendingGroups = new Map();
  const places = {erhai:() => window.DALI_PLACES, lijiang:() => window.LIJIANG_DATA?.places, kunming:() => window.KUNMING_DATA?.places};
  const names = {erhai:'大理', lijiang:'丽江', kunming:'昆明'};
  const cityStyles = {
    stories:['journeys','journey-coffee','journey-geology'],
    erhai:['upgrade','heritage','map3d','immersion','roaming','atlas-theme'],
    lijiang:['lijiang','paper-map','atlas-theme'], kunming:['atlas-theme','kunming']
  };
  for(const [id,station] of Object.entries(window.FIELD_GUIDE)){
    names[id]=station.name;
    places[id]=()=>{
      // showSaved uses an absent catalogue to trigger the first field-data load.
      const data=window.FIELD_STATIONS?.[id];
      return data && (window.stationPlaces ? window.stationPlaces(data) : data.places);
    };
    cityStyles[id]=['field-stations'];
    if(station.module){
      cityStyles[id].push('atlas-'+station.module);
      const section=document.createElement('section');
      section.id=id+'-page';section.hidden=true;section.className='field-page';
      section.setAttribute('aria-label',station.name+'漫游');
      $('meili-page').before(section);
    }
  }
  const titles={erhai:'大理',jianshui:'红河 · 建水',jinghong:'版纳 · 景洪',meili:'迪庆 · 梅里',tengchong:'保山 · 腾冲'};
  const hints={erhai:'苍山洱海',lijiang:'古镇与雪山',kunming:'花街与湖岸',jinghong:'江岸与傣寨',puer:'茶山与古道'};
  $('dest-menu-panel').querySelector('.dest-menu-grid').innerHTML=ATLAS_GROUPS.map(([label,ids])=>
    `<section><h3>${label} <span>0${ids.length}</span></h3>${ids.map(id=>
      `<a href="#${id}" data-dest-link="${id}"><strong>${titles[id]||names[id]}</strong><small>${hints[id]||FIELD_GUIDE[id].theme}</small></a>`).join('')}</section>`
  ).join('');
  const styleOrder = ['upgrade','heritage','map3d','immersion','landing','roaming','lijiang','paper-map','atlas-theme','kunming','field-stations','atlas-north','atlas-landforms','atlas-south','journeys','journey-coffee','journey-geology'];
  function resource(name,css=false) {
    const file = name + (css ? '.css' : '.js') + version;
    if(loaded.has(file)) return loaded.get(file);
    const promise = new Promise((resolve,reject) => {
      const el = document.createElement(css?'link':'script');
      if(css){el.rel='stylesheet';el.href=file;el.dataset.cityStyle=name;}
      else {el.src=file;el.async=false;}
      el.onload=()=>{
        if(css){el.dataset.ready='';el.media=cityStyles[currentPage()]?.includes(name)?'all':'not all';}
        resolve();
      };
      el.onerror=()=>{loaded.delete(file);el.remove();reject(new Error(file));};
      if(css){
        const after=[...document.querySelectorAll('[data-city-style]')].find(node=>styleOrder.indexOf(node.dataset.cityStyle)>styleOrder.indexOf(name));
        (after || $('edition-style')).before(el);
      }else document.head.append(el);
    });
    loaded.set(file,promise);return promise;
  }
  function group(key,names) {
    if(!pendingGroups.has(key))pendingGroups.set(key,Promise.all(names.map(name=>resource(name))).catch(error=>{pendingGroups.delete(key);throw error;}));
    return pendingGroups.get(key);
  }
  const home=async()=>{
    await group('atlas',['field-data','map-data','prefecture-data','paper-map','province-viewport','province-atlas']);
    if(!$('province-map').firstElementChild)window.createProvinceAtlas(window.DALI_MAP,window.DALI_PREFECTURES);
  };
  async function city(page) {
    const styles=Promise.all(cityStyles[page].map(name=>resource(name,true)));
    if(page==='stories'){
      await group('story-data',['ambience','field-data','image-credit','kunming-data','lijiang-data','gallery-data','lantern-data','map-data','prefecture-data','journey-photos','journey-book','journey-art','journey-rail','journey-coffee']);
      await resource('journeys');
    }else if(Object.hasOwn(window.FIELD_GUIDE,page)){
      await group('field-journal',['field-data','image-credit','field-stations']);
      const module=FIELD_GUIDE[page].module;
      if(module)await resource('atlas-'+module);
      if(page==='meili')await group('sunrise',['ambience','meili-dawn']);
    }else if(page==='erhai'){
      await group('lake-data',['paper-map','map-data','places','journey-core','gallery-data','photo-loader','lantern-data','town-story','image-credit','roaming-data','roaming','atlas-loading']);
      await resource('app');
    }else{
      await Promise.all([styles,group(page+'-data',[page+'-data','image-credit','paper-map','photo-loader'])]);
      await resource(page);
      if(page==='lijiang')await resource('lijiang-walk');
    }
    await styles;readyCities.add(page);
  }
  function currentPage(){
    const base=location.hash.slice(1).split('?')[0];
    if(base==='stories')return base;
    if(!base || base==='home')return 'home';
    return base.startsWith('erhai')||base==='tour-collection'?'erhai':Object.hasOwn(names,base)?base:'yunnan';
  }
  // Keep the selection visible until the full preview comes into view.
  let dismissReceipt = () => {};
  window.showMapReceipt = (pin, map, action, name, shot) => {
    dismissReceipt();
    if(!map || !action || !pin)return;
    const box=document.createElement('aside');
    box.className='map-receipt';box.hidden=true;box.setAttribute('aria-label','地图选点');
    const image=document.createElement('img');image.alt='';image.src=shot.thumb||shot.src;
    image.addEventListener('error',()=>image.hidden=true,{once:true});
    const read=document.createElement('button');read.type='button';read.className='receipt-read';
    const title=document.createElement('strong');title.textContent=name;
    const detail=document.createElement('span');detail.textContent=shot.mediaType==='ai'?'AI生成 · 艺术演绎 ↗':'走近影像 ↗';
    read.setAttribute('aria-label','走近'+name+'的影像');read.append(image,title,detail);
    const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','收起选点提示');
    box.append(read,close);document.body.append(box);
    const controller=new AbortController(), options={passive:true,signal:controller.signal};
    let frame=0;
    function update(){
      frame=0;const p=pin.getBoundingClientRect(),r=map.getBoundingClientRect(),a=action.getBoundingClientRect();
      const top=document.querySelector('.site-header').getBoundingClientRect().bottom;
      const safe=Math.max(0,top)+8,h=innerHeight;
      box.hidden=!pin.isConnected||map.closest('[hidden]')!==null||!!document.querySelector('dialog[open]')||
        r.bottom<safe+48||r.top>h-48||(a.height>0&&a.top>=safe&&a.bottom<=h);
      box.classList.toggle('at-top',p.bottom>h-96);box.style.setProperty('--receipt-top',safe+'px');
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update);}
    dismissReceipt=()=>{controller.abort();cancelAnimationFrame(frame);box.remove();dismissReceipt=()=>{};};
    read.onclick=()=>{dismissReceipt();action.click();};
    close.onclick=()=>{dismissReceipt();pin.focus({preventScroll:true});};
    window.addEventListener('scroll',schedule,{...options,capture:true});
    window.addEventListener('resize',schedule,options);
    window.addEventListener('hashchange',()=>dismissReceipt(),{once:true,signal:controller.signal});
    document.addEventListener('click',e=>{if(!box.contains(e.target)&&!pin.contains(e.target))dismissReceipt();},{capture:true,signal:controller.signal});
    schedule();
  };

  let serial=0;
  async function navigate(){
    const token=++serial,page=currentPage();
    const changed=document.body.dataset.page!==page;
    if(changed&&document.body.dataset.page==='erhai')window.leaveLakeView?.();
    for(const link of document.querySelectorAll('[data-city-style][data-ready]')){
      link.media=cityStyles[page]?.includes(link.dataset.cityStyle)?'all':'not all';
    }
    document.body.dataset.page=page;
    for(const id of ['home','yunnan','stories',...Object.keys(names)])$(id+'-page').hidden=id!==page;
    document.querySelectorAll('[data-page-link]').forEach(a=>{const current=a.dataset.pageLink===page;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    const destToggle=$('dest-menu-toggle'),destLabel=$('dest-menu-label');
    if(destToggle&&destLabel){
      const inCity=Object.hasOwn(names,page);
      destLabel.textContent=inCity?names[page]:'十六州市';
      destToggle.classList.toggle('is-active',inCity);
      document.querySelectorAll('[data-dest-link]').forEach(a=>{
        const current=a.dataset.destLink===page;
        a.classList.toggle('active',current);
        if(current)a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      });
    }
    setDestMenu(false);
    document.title=(page==='home'?'繁花':page==='stories'?'主题漫游':names[page]||'云南地图')+' · 云南漫游';
    const query=new URLSearchParams(location.hash.split('?')[1]);
    const credits=query.get('view')==='credits',savedOpen=query.get('saved')==='1'||(page==='stories'&&query.has('list'));
    const v=DaliViews.parse(location.hash);
    for(const d of document.querySelectorAll('dialog[open]')){
      if(d.id==='field-viewer'){if(changed)d.close();continue;}
      if(d.id==='saved-dialog'){if(!savedOpen)d.close();continue;}
      if( (d.id==='credits-dialog'&&!credits) || (page!=='lijiang'||v.modal!=='lijiang-photo')&&d.id==='lj-photo-dialog' || (page!=='lijiang'||v.modal!=='lijiang-walk')&&d.id==='lj-walk-dialog' || (page!=='kunming'||v.modal!=='kunming-photo')&&d.id==='km-photo-dialog' || page!=='erhai'&&!['credits-dialog','lj-photo-dialog','lj-walk-dialog','km-photo-dialog'].includes(d.id))d.close();
    }
    if(changed)window.scrollTo({top:0,behavior:'instant'});
    try {
      if(page==='home')window.showPaintingHome();
      else if(page==='yunnan')await home();else if(!readyCities.has(page))await city(page);
      if(credits){await group('credit-data',['places','gallery-data','lantern-data','lijiang-data','kunming-data','field-data','journey-photos','image-credit']);await resource('credits');}
      if(token!==serial)return;
      if(page==='erhai')window.syncDaliView?.();
      else{
        const parsed=DaliViews.parse(location.hash);
        if(parsed.imageUpdated){history.replaceState(history.state,'',DaliViews.format(parsed));notify('这张图片已更新，已返回对应景点。');}
        window.dispatchEvent(new Event('destinationchange'));
      }
      if(credits){window.showMediaCredits();if(!$('credits-dialog').open)$('credits-dialog').showModal();}
      if(savedOpen)await showSaved(page==='stories'?query.get('list'):null,token);
      document.body.classList.toggle('dialog-open',!!document.querySelector('dialog[open]'));
      $('edition-retry').hidden=true;
    }catch(error){if(token===serial){$('edition-retry').hidden=false;console.error('页面资源载入失败',error);}}
  }
  function notify(message){const el=$('edition-status');el.textContent=message;el.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.hidden=true,3500);}
  const destMenuToggle=$('dest-menu-toggle'),destMenuPanel=$('dest-menu-panel');
  function setDestMenu(open,restoreFocus=false){
    if(!destMenuToggle||!destMenuPanel)return;
    destMenuPanel.hidden=!open;
    if(open){
      destMenuPanel.style.setProperty('--dest-offset','0px');
      const box=destMenuPanel.getBoundingClientRect();
      destMenuPanel.style.setProperty('--dest-offset',Math.min(innerWidth-box.right-12,Math.max(0,12-box.left))+'px');
      destMenuPanel.scrollTop=0;
    }
    destMenuToggle.setAttribute('aria-expanded',String(open));
    if(!open&&restoreFocus)destMenuToggle.focus({preventScroll:true});
  }
  window.addEventListener('resize',()=>{if(!destMenuPanel.hidden)setDestMenu(true);});
  destMenuToggle?.addEventListener('click',()=>setDestMenu(destMenuPanel.hidden));
  destMenuPanel?.addEventListener('click',e=>{if(e.target.closest('a'))setDestMenu(false);});
  document.addEventListener('pointerdown',e=>{if(destMenuPanel&&!destMenuPanel.hidden&&!e.target.closest('.dest-menu'))setDestMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&destMenuPanel&&!destMenuPanel.hidden)setDestMenu(false,true);});
  $('edition-retry').onclick=navigate;
  $('credits-button').onclick=()=>{const url=new URL(location.href);const [base,query='']=location.hash.split('?');const p=new URLSearchParams(query);p.set('view','credits');url.hash=(base||'#yunnan')+'?'+p;history.pushState({creditsFrom:location.hash||'#yunnan'},'',url);navigate();};
  function closeCredits(e){e.preventDefault();if(history.state?.creditsFrom){history.back();return;}const url=new URL(location.href);const [base,q]=url.hash.split('?');const p=new URLSearchParams(q);p.delete('view');url.hash=base+(p.size?'?'+p:'');history.replaceState(null,'',url);navigate();}
  $('credits-dialog').addEventListener('cancel',closeCredits);
  $('credits-dialog').querySelector('[data-close]').addEventListener('click',closeCredits);
  document.querySelector('.skip-link').onclick=e=>{e.preventDefault();$('main').tabIndex=-1;$('main').focus();};
  const {get:saved,toggle}=TravelSaved;
  function updateSavedBadge(){
    const badge=$('header-saved-badge');
    if(!badge)return;
    const total=Object.keys(places).reduce((sum,city)=>sum+saved(city).size,[...saved('stories')].filter(journeyBookmark).length);
    badge.textContent=String(total);
    badge.hidden=total===0;
  }
  updateSavedBadge();
  window.addEventListener('savedchange',e=>{
    updateSavedBadge();
    if(!e.detail.persistent)notify('本次收藏已更新，浏览器暂时无法保存。');
    if($('saved-dialog').open)fillSaved();
  });
  let shared=null,items=[];
  const feedback=$('list-feedback'),shareLink=$('share-link');
  function fillSaved(){
    const list=$('saved-list'),shelf=$('saved-stories');
    list.replaceChildren();shelf.replaceChildren();
    items=RoamingList.collect(shared?city=>shared.get(city):saved,places,names);
    $('share-list').disabled=$('export-list').disabled=!items.length;
    shareLink.hidden=true;
    feedback.textContent=shared?'这是对方分享的漫游单。点「收藏」才会加入你的漫游单。':'';
    if(!items.length){
      list.textContent=shared?'没有找到可打开的条目，请检查链接是否完整。':'在景点详情或主题漫游里点「收藏」，下次就能从这里接着走。';
      return;
    }
    let last;
    for(const {city,id,group,name,href} of items){
      const parent=city==='stories'?shelf:list;
      if(city!==last){
        const h=document.createElement('h3');h.textContent=group;parent.append(h);last=city;
      }
      const row=document.createElement('div'),link=document.createElement('a'),b=document.createElement('button');
      row.className='saved-item';link.href=href;link.textContent=name+' ↗';
      link.onclick=()=>{
        $('saved-dialog').close();
        if(city==='lijiang'||city==='kunming')requestAnimationFrame(()=>{
          const active=DaliViews.parse(location.hash),story=$(city==='lijiang'?'lj-story':'km-story');
          if(active.spot===id&&story&&!story.hidden){story.scrollIntoView({block:'start'});story.querySelector('[tabindex="-1"]')?.focus({preventScroll:true});}
        });
      };
      b.disabled=!!shared&&saved(city).has(id);
      b.textContent=shared?(b.disabled?'已收藏':'收藏'):'移除';
      b.setAttribute('aria-label',b.textContent+name);
      b.onclick=()=>{
        if(!shared||!saved(city).has(id))toggle(city,id);
        (parent.querySelector('button:enabled')||$('saved-close')).focus({preventScroll:true});
      };
      row.append(link,b);parent.append(row);
    }
  }
  async function showSaved(raw,token){
    shared=raw===null?null:RoamingList.decode(raw);
    $('saved-title').textContent=shared?'分享的云南漫游单':'我的云南漫游单';
    $('share-page').hidden=!!shared;
    $('share-list').disabled=$('export-list').disabled=true;
    shareLink.hidden=true;feedback.textContent='';$('saved-stories').replaceChildren();
    $('saved-list').textContent='正在读取收藏…';
    if(!$('saved-dialog').open){$('saved-dialog').showModal();$('saved-dialog').scrollTop=0;}
    try{
      await Promise.all(Object.keys(places).filter(city=>(shared?shared.has(city):saved(city).size)&&!places[city]())
        .map(city=>resource(window.FIELD_GUIDE[city]?'field-data':city==='erhai'?'places':city+'-data')));
      if(token===serial)fillSaved();
    }catch{if(token===serial)$('saved-list').textContent='收藏暂时无法读取，请关闭后重试。';}
  }
  async function copyLink(list){
    const url=RoamingList.link(list);
    shareLink.value=url;shareLink.hidden=false;
    const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname)?'本机预览链接，仅限这台设备打开。':'';
    try{
      await navigator.clipboard.writeText(url);
      feedback.textContent='链接已复制。'+local;
    }catch{
      feedback.textContent='请选中并复制下方链接。'+local;
      shareLink.focus();shareLink.select();
    }
  }
  shareLink.onclick=()=>shareLink.select();
  $('share-list').onclick=()=>copyLink(items);
  $('share-page').onclick=()=>copyLink();
  $('export-list').onclick=async()=>{
    try{await RoamingList.download(items,$('saved-title').textContent);feedback.textContent='已生成 PNG 长图。';}
    catch{feedback.textContent='导出失败，请重试或复制分享链接。';}
  };
  document.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');},true);
  // Only single-finger horizontal swipes change a frame. Pinch and vertical scroll stay native.
  const galleries={'lj-photo-dialog':'[data-lj-photo-step]','km-photo-dialog':'[data-km-step]','photo-dialog':'[data-photo-step]'};
  for(const [id,selector] of Object.entries(galleries)){
    let start=null;const dialog=$(id);
    dialog.addEventListener('touchstart',event=>{start=event.touches.length===1?[event.touches[0].clientX,event.touches[0].clientY]:null;},{passive:true});
    dialog.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    dialog.addEventListener('touchend',event=>{
      if(!start||event.touches.length)return;
      const dx=event.changedTouches[0].clientX-start[0],dy=event.changedTouches[0].clientY-start[1];start=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)dialog.querySelector(selector.replace(']', '="'+(dx<0?'1':'-1')+'"]'))?.click();
    },{passive:true});
  }
  function closeSaved(event){
    event?.preventDefault();
    if(history.state?.savedOverlay){history.back();return;}
    const [base,query='']=location.hash.split('?'),params=new URLSearchParams(query);
    params.delete('saved');params.delete('list');history.replaceState(history.state,'',base+(params.size?'?'+params:''));navigate();
  }
  $('saved-button').onclick=()=>{
    const [base,query='']=(location.hash||'#yunnan').split('?'),params=new URLSearchParams(query);
    if(params.get('saved')==='1')return;
    params.set('saved','1');history.pushState({...history.state,savedOverlay:true},'',base+'?'+params);navigate();
  };
  $('saved-close').onclick=closeSaved;
  $('saved-dialog').addEventListener('cancel',closeSaved);
  $('saved-dialog').addEventListener('click',e=>{
    if(e.target!==e.currentTarget)return;
    const b=e.currentTarget.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSaved(e);
  });
  window.addEventListener('hashchange',navigate);
  window.addEventListener('popstate',navigate);
  navigate();
})();
