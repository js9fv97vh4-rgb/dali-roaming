/* The reader has its own URL. Moving within a story replaces just the current frame. */
(()=>{
  const host=document.getElementById('stories-page');
  const {books,sky,depths,riverStep,earthStep}=JourneyBook;
  const $=q=>host.querySelector(q);
  const num=i=>String(i+1).padStart(2,'0');
  const url=(story,step=0)=>DaliViews.format({page:'stories',story,step});
  const sunrise={name:'等一场日照金山',city:'梅里雪山',cover:FIELD_STATIONS.meili.places.find(p=>p.id==='peaks').photo,tag:'FIRST LIGHT'};
  const titles={coffee:'红果到手冲',river:'清晨到夜市',earth:'探入地层',seasons:'翻动季节',dawn:'拨开山谷云雾'};
  const related={rail:'hands',coffee:'taste',river:'light',earth:'light',seasons:'taste',light:'rail',taste:'coffee',hands:'river',notes:'seasons'};
  function tile(key,i,wide=false){
    const b=key==='dawn'?sunrise:books[key];
    return `<a data-entry="${key}" class="jr-tile ${wide?'jr-wide':''}" href="${key==='dawn'?'#meili?view=dawn&from=stories':url(key)}">
      <img alt="" src="${wide?b.cover.src:b.cover.thumb}" decoding="async" ${wide?'fetchpriority="high"':'loading="lazy"'}>
      <span class="jr-corner">${num(i)}　/　${b.city}</span>${MediaCredits.isAI(b.cover)?'<small class="jr-art">AI 演绎</small>':''}
      <div><small>${b.tag}</small><h2>${key==='rail'?'<span>开往旧时光的</span><span>米轨列车</span>':b.name}</h2><p>${wide||!titles[key]?b.line:titles[key]}</p>${wide?'<b>登上列车　→</b>':''}</div>
      <span class="jr-stamp"></span><span aria-hidden="true" class="jr-arr">↗</span></a>`;
  }
  function home(){
    host.innerHTML=`<div class="jr-issue">
      <header class="jr-mast"><div><small>YUNNAN　/　INTERACTIVE STORIES</small><h1>主题漫游<span class="jr-progress"></span></h1></div>
      <nav aria-label="主题漫游分类"><button data-jump="local">六站体验</button><button data-jump="trail">跨城三篇</button><a href="${url('notes')}">地理短笺 ↗</a></nav></header>
      <section class="jr-local" aria-label="六站体验">${tile('rail',0,true)}
        <div class="jr-rack">${['coffee','river','earth','seasons','dawn'].map((k,i)=>tile(k,i+1)).join('')}</div>
      </section>
      <section class="jr-trail"><div class="jr-sub"><div><small>ACROSS YUNNAN</small><h2>跨城三篇</h2></div><p>沿一道光、一双手，或一缕香气，换一座城。</p></div>
        <div class="jr-three">${['light','hands','taste'].map((k,i)=>tile(k,i)).join('')}</div>
      </section>
      <a class="jr-post" href="${url('notes')}"><small>FIELD LETTERS　/　08　 <span data-notes-status></span></small><strong>八方地理短笺</strong><span>从大山包到怒江，读短笺进地方　↗</span></a>
    </div>`;
    reflect=()=>{
      const {read,marked,total,notes}=TravelJournal.progress();
      $('.jr-progress').textContent='已探索 '+read.size+' / '+total;
      host.querySelectorAll('[data-entry]').forEach(tile=>{
        const id=tile.dataset.entry;
        tile.querySelector('.jr-stamp').textContent=marked.has(id)?'已收藏':read.has(id)?'已阅':'';
      });
      $('[data-notes-status]').textContent='已阅 '+notes.read+' / '+JOURNEY_COUNTS.notes+(notes.marked?'　已收藏 '+notes.marked:'');
    };
    reflect();
    host.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>$('.jr-'+btn.dataset.jump).scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'}));
  }
  function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches;}
  const illustrations={
    coffee:'<button class="jr-cherry" aria-label="采下枝头红果"></button>',
    earth:JourneyArt.geology,
    river:'<div class="jr-evening"></div><button data-stall hidden>走近摊头 →</button>',
    notes:'<div class="jr-atlas"></div>'
  };
  const timeline=(label,min,max,step)=>`<input type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}">`;
  const controls={
    rail:'<div class="jr-transport"><span data-train-status role="status"></span><button data-wheels aria-pressed="false">开启轮声</button><button data-depart class="jr-action"></button></div><progress max="1" value="0" aria-label="两站之间的行车进度"></progress>',
    river:'<div class="jr-track"><output></output>'+timeline('江畔时刻',6,21,.25)+'<button data-water aria-pressed="false">开启江声</button><button data-clock class="jr-action">播放一天</button></div>',
    earth:'<div class="jr-track"><output>地热循环</output>'+timeline('地热循环进度',0,100,1)+'<button data-rock aria-pressed="false">查看剖面</button></div>',
    seasons:'<div class="jr-track"><output></output>'+timeline('昆明四季',0,3,1)+'<button data-wheel>下一季 →</button></div>',
    coffee:'<div class="jr-coffee-controls"></div>'
  };
  const legends={rail:'建水沿线实拍组照 · 多个机位与拍摄日期',coffee:'咖啡工艺实拍 · 非普洱现场记录',river:'景洪实拍组照 · 时刻按故事编排',earth:'腾冲实拍 · 剖面示意不按实际比例',seasons:'昆明实拍组照 · 按四季编排',notes:'州界示意 © OpenStreetMap　·　底图为艺术演绎'};
  const ref={earth:['地热资料 · 保山市人民政府','https://baoshan.gov.cn/info/7792/2345334.htm'],coffee:['普洱咖啡 · 产地资料','https://www.cnipa.gov.cn/module/download/downfile.jsp?classid=0&filename=075501b9768d42e298172f82928e22a8.pdf&showname=4.+%E6%99%AE%E6%B4%B1%E5%92%96%E5%95%A1%E5%9C%B0%E7%90%86%E6%A0%87%E5%BF%97%E4%BA%A7%E5%93%81%E4%BF%9D%E6%8A%A4%E8%A6%81%E6%B1%82.pdf#page=2']};
  let current,session,goTo,reflect;
  function open(book,start){
    let idx=start,actual,request=0,rail,timer=0,playing=false,coffee,imageTimer,observer;
    session=new AbortController();
    const {signal}=session,key=book.id,list=book.steps;
    const routes={rail:'双龙桥　—　乡会桥　—　团山村',coffee:'从咖啡果到手冲壶',earth:'从火山口到热海',river:'从傣族园到澜沧江',seasons:'昆明的春、夏、秋、冬'};
    const art=illustrations[key],field=Object.hasOwn(routes,key),isEssay=['light','hands','taste'].includes(key);
    host.innerHTML=`<article class="jr-reader jr-${key} ${field?'jr-field':''}" data-id="${key}">
      <div class="jr-line"><a href="#stories">← 主题漫游</a><span>${routes[key]||book.city}</span><button data-save>＋ 收藏这一页</button></div>
      <div class="jr-spread">
        <section class="jr-main" aria-label="${book.name}互动区域">
          <div class="jr-stage" data-frame="${start}">
            <div class="jr-visual"><img class="jr-photo" data-photo-managed="true" alt="" referrerpolicy="no-referrer" decoding="async">
              ${typeof art==='function'?art():art||''}
              <span class="jr-label"></span><button class="jr-zoom">看原幅 ⤢</button>
            </div>
          </div>
          <div class="jr-tools">${controls[key]||''}</div>
          <div class="jr-caption"><span>${legends[key]||'跨城影像随笔　·　按主题编排'}</span>
            <details><summary>影像与资料</summary><div class="jr-source"></div></details></div>
        </section>
        <section class="jr-page" aria-label="章节阅读">
          <header><small><span class="jr-header-city">${book.city}</span><span class="jr-header-tag">　/　${book.tag}</span></small><h1>${key==='rail'?'<span>开往旧时光的</span><span>米轨列车</span>':book.name}</h1></header>
          <div class="jr-text" aria-live="polite" aria-atomic="true"></div>
          <div class="jr-readlinks"><a class="jr-deeper"></a><button data-next></button></div>
        </section>
      </div>
      <nav class="jr-strip" aria-label="选择章节">${list.map((s,i)=>`<button data-pick="${i}">${field?`<img alt="" data-photo-managed="true" src="${s.photo.thumb||s.photo.src}" decoding="async" referrerpolicy="no-referrer">`:`<i>${num(i)}</i>`}<span>${s.label}</span></button>`).join('')}</nav>
      <footer class="jr-footer">${key==='notes'?'<a href="#stories">返回主题漫游</a>':'<a href="#yunnan">云南十六州市地图 ↗</a>'}<a href="${url(related[key])}">接着走　·　${books[related[key]].name} →</a></footer>
      <dialog id="journey-zoom" aria-label="完整影像"><button aria-label="关闭完整影像">关闭 ×</button><img alt="" referrerpolicy="no-referrer"><p></p></dialog>
    </article>`;
    const article=$('.jr-reader'),stage=$('.jr-stage'),img=$('.jr-photo'),zoom=$('#journey-zoom');
    const picks=[...host.querySelectorAll('[data-pick]')],range=$('.jr-track input');
    const output=$('.jr-track output');
    function label(){
      const marked=TravelSaved.get('stories').has(key+'/'+idx);
      if(key==='notes'){
        const {read,marked:marks}=TravelJournal.progress();
        picks.forEach((p,i)=>{
          const id='notes/'+i;
          p.querySelector('i').textContent=marks.has(id)?'已收藏':read.has(id)?'已阅':num(i);
        });
      }
      $('[data-save]').setAttribute('aria-pressed',String(marked));
      $('[data-save]').textContent=marked?'已收藏 ✓':'＋ 收藏这一页';
    }
    reflect=label;
    $('[data-save]').onclick=()=>TravelSaved.toggle('stories',key+'/'+idx);
    function updateCredit(p){
      const r=ref[key],s=list[idx];
      $('.jr-source').innerHTML=(p?MediaCredits.credit(p):'州界 © <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Natural Earth 省界')+(r?`<br><a href="${r[1]}" target="_blank" rel="noopener">${r[0]} ↗</a>`:'')+(s.reference?`<br><a href="${s.reference}" target="_blank" rel="noopener">地方资料 ↗</a>`:'');
      if(field&&p){
        const caption=document.createElement('strong');
        caption.textContent=p.caption;
        $('.jr-source').prepend(caption);
      }
    }
    function identify(p,backup=false){
      actual=p;
      const name=key==='rail'?(p.location||list.find(s=>s.photo===p)?.label)+'　/　'+p.shotDate.slice(0,7).replace('-','.'): 
        key==='seasons'?(p.shotDate?.replaceAll('-','.')||p.location):key==='coffee'?'工艺实拍':
        key==='river'&&p===list[3].detail?'夜市摊头':field?list[idx].stamp.split(' · ').at(-1):'';
      $('.jr-label').textContent=(backup?'替代画面 · ':'')+(name||MediaCredits.label(p));
      $('.jr-zoom').hidden=false;
      updateCredit(p);
    }
    function show(p,backup=false){
      const n=++request;
      stage.querySelector('.jr-lamps')?.remove();
      actual=null;$('.jr-zoom').hidden=true;
      clearTimeout(imageTimer);
      stage.classList.remove('failed','ready');
      img.hidden=!p;
      const label=$('.jr-label');label.textContent=p?'载入影像…':'州界示意';
      updateCredit(p);
      if(!p)return;
      if(p.remote&&img.getAttribute('src')!==p.src)img.hidden=true;
      const loader=new Image();loader.referrerPolicy='no-referrer';
      const valid=()=>!signal.aborted&&request===n;
      const fail=()=>{
        if(!valid())return;
        loader.onload=loader.onerror=null;
        if(!backup&&list[idx].fallback)return show(list[idx].fallback,true);
        stage.classList.add('failed');img.hidden=true;stage.querySelector('.jr-previous')?.remove();
        if(key==='light'&&idx===3){
          $('.jr-visual').insertAdjacentHTML('afterbegin',JourneyArt.lamps());
          stage.classList.remove('failed');
          label.textContent='渔灯插画 · 实拍未载入';
        }else label.textContent='影像暂未载入';
        const retry=document.createElement('button');retry.textContent='重新载入';retry.onclick=()=>show(p,backup);
        label.append(retry);
      };
      imageTimer=setTimeout(fail,6500);
      loader.onerror=()=>{if(valid()){clearTimeout(imageTimer);fail();}};
      loader.onload=()=>{
        if(!valid())return;
        clearTimeout(imageTimer);
        stage.querySelector('.jr-previous')?.remove();
        if(!img.hidden&&img.naturalWidth&&img.src!==loader.src&&!reduced()){
          const previous=img.cloneNode();
          previous.alt='';previous.classList.add('jr-previous');
          previous.style.filter=getComputedStyle(img).filter;
          img.after(previous);
          const remove=()=>previous.remove();
          previous.addEventListener('animationend',remove,{once:true});
          previous.addEventListener('animationcancel',remove,{once:true});
        }
        img.style.objectPosition=list[idx].focus||'50% 50%';
        img.src=loader.src;img.alt=p.caption;img.hidden=false;
        identify(p,backup);
        stage.classList.add('ready');
      };
      if(field)loader.fetchPriority='high';
      loader.src=p.src;
    }
    $('.jr-zoom').onclick=()=>{
      if(!actual)return;
      pause();zoom.querySelector('img').src=actual.src;zoom.querySelector('img').alt=actual.caption;
      const note=zoom.querySelector('p');
      note.textContent=actual.caption+'　·　';note.insertAdjacentHTML('beforeend',MediaCredits.credit(actual));
      zoom.showModal();
    };
    zoom.querySelector('button').onclick=()=>zoom.close();
    zoom.onclick=e=>{if(e.target===zoom)zoom.close();};
    function timeOfDay(t){
      output.textContent=String(Math.floor(t)).padStart(2,'0')+':'+String(Math.round(t%1*60)).padStart(2,'0');
      if(!playing)$('[data-clock]').textContent=t===6?'播放一天':t===21?'重看一天':'继续播放';
      range.value=t;range.setAttribute('aria-valuetext',output.textContent);
      // Grade the edges only. The untouched photograph is always available in the viewer.
      const daylight=Math.sin((t-6)/15*Math.PI);
      article.style.setProperty('--twilight',String(.22*(1-daylight)));
      article.style.setProperty('--warmth',String(.12*Math.max(0,1-Math.abs(t-17)/3)));
    }
    function seekHour(t){
      const i=riverStep(t);
      if(i!==idx)select(i,true);
      timeOfDay(t);
    }
    function pause(){
      rail?.pause();
      if(playing){clearInterval(timer);playing=false;$('[data-clock]').textContent=Number(range.value)>=21?'重看一天':'继续播放';}
    }
    function playClock(){
      if(playing)return pause();
      if(+range.value===21)seekHour(6);
      playing=true;$('[data-clock]').textContent='暂停';
      timer=setInterval(()=>{const t=Math.min(+range.value+.25,21);seekHour(t);if(t===21)pause();},370);
    }
    function geology(depth){
      range.value=depth;
      stage.style.setProperty('--depth',String(depth/100));
      const step=list[idx].label;
      output.textContent=step;
      range.setAttribute('aria-valuetext',step+'，循环进度 '+depth+'%');
    }
    function select(i,continuous=false){
      if(!continuous&&playing)pause();
      TravelJournal.mark(key==='notes'?'notes/'+i:key);
      idx=i;const s=list[i];stage.dataset.frame=String(i);
      const nextHash=url(key,i);
      if(location.hash!==nextHash&&!location.hash.includes('saved=')&&!location.hash.includes('view=credits'))history.replaceState(history.state,'',nextHash);
      picks.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)));
      $('.jr-text').innerHTML=`<small>${num(i)}　/　${String(list.length).padStart(2,'0')}　　 ${s.stamp}</small><h2>${s.title}</h2><p>${s.body}</p>`;
      const link=$('.jr-deeper');link.href=s.target;link.textContent=key==='notes'?'深入漫游 '+s.label+' ↗':s.target==='#jinghong'?'走进景洪 ↗':s.target==='#kunming'?'走进昆明 ↗':(s.target.includes('story=coffee')?'试试手冲':s.target.includes('view=dawn')?'看日出模拟':s.target.includes('view=night')?'进入渔灯夜游':s.target.includes('shuhe-night')?'走进束河夜游':'读地方故事')+' ↗';
      $('[data-next]').textContent=i===list.length-1?'回到开篇 ↺':(key==='rail'?'直接到下一站':isEssay?'下一站':'下一页')+' →';
      show(s.photo);label();
      rail?.reset(i);
      coffee?.reset(i);
      if(key==='river'){
        timeOfDay(sky[i]);
        const stall=$('[data-stall]');
        stall.hidden=i!==3;stall.textContent='走近摊头 →';stall.setAttribute('aria-pressed','false');
      }
      if(key==='earth')geology(depths[i]);
      if(key==='seasons'){
        range.value=i;range.setAttribute('aria-valuetext',s.label);output.textContent=s.label;
      }
      if(key==='notes'){
        $('.jr-header-city').textContent=s.label;
        $('.jr-atlas').innerHTML=JourneyArt.chart(s.region);
      }
    }
    goTo=i=>{if(i!==idx)select(i);};
    if(key==='rail')rail=mountRail({stage:$('.jr-main'),index:start,signal,select,reduce:reduced(),steps:list,onFrame:p=>{
      ++request;clearTimeout(imageTimer);
      stage.classList.remove('failed');
      identify(p);img.alt=p.caption;
    }});
    if(key==='coffee')coffee=mountCoffee({stage:$('.jr-main'),signal,select,reduced});
    if(key==='river'){
      const stopWater=mountAmbience($('[data-water]'),'江声',article);
      signal.addEventListener('abort',stopWater);
      $('[data-stall]').onclick=e=>{
        pause();const btn=e.currentTarget,close=btn.getAttribute('aria-pressed')!=='true';
        btn.setAttribute('aria-pressed',String(close));btn.textContent=close?'回看灯火 ←':'走近摊头 →';
        $('.jr-text p').textContent=close?'一排小碗从桌边摆到摊主手边。酸、辣、香、脆，到了这里，江边的夜色也有了味道。':list[3].body;
        show(close?list[3].detail:list[3].photo);
      };
      range.oninput=()=>{pause();seekHour(+range.value);};
      $('[data-clock]').onclick=playClock;
    }
    if(key==='seasons'){
      range.oninput=()=>select(Number(range.value));
      $('[data-wheel]').onclick=()=>select((idx+1)%4);
    }
    if(key==='earth'){
      range.oninput=()=>{
        const value=Number(range.value),i=earthStep(value);
        if(i!==idx)select(i);
        geology(value);
      };
      $('[data-rock]').onclick=e=>{
        const section=stage.classList.toggle('show-section');
        e.currentTarget.setAttribute('aria-pressed',String(section));
        e.currentTarget.textContent=section?'返回实拍':'查看剖面';
      };

    }
    picks.forEach((p,i)=>{
      p.onclick=()=>select(i);
      const thumb=p.querySelector('img');
      if(thumb){
        const hide=()=>{thumb.hidden=true;};
        thumb.addEventListener('error',hide);
        if(thumb.complete&&!thumb.naturalWidth)hide();
      }
    });
    $('[data-next]').onclick=()=>{
      select((idx+1)%list.length);
      const header=document.querySelector('.site-header').getBoundingClientRect();
      if(stage.getBoundingClientRect().top<header.bottom-5){
        stage.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
        picks[idx].focus({preventScroll:true});
      }
    };
    article.addEventListener('keydown',e=>{
      if(zoom.open||e.target.matches('input,summary')||e.altKey||e.ctrlKey||e.metaKey)return;
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();const i=(idx+(e.key==='ArrowLeft'?-1:1)+list.length)%list.length;
      select(i);if(e.target.matches('[data-pick]'))picks[i].focus({preventScroll:true});
    });
    // Stop a timed sequence when an overlay obscures the reader.
    window.addEventListener('destinationchange',()=>{
      const q=new URLSearchParams(location.hash.split('?')[1]);
      if(q.has('saved')||q.get('view')==='credits')pause();
    },{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},{signal});
    observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause();});
    observer.observe(stage);
    signal.addEventListener('abort',()=>{clearTimeout(imageTimer);pause();observer.disconnect();if(zoom.open)zoom.close();});
    select(start);
  }
  function sync(){
    const view=DaliViews.parse(location.hash),on=view.page==='stories',next=on?view.story||'index':null;
    if(current===next){
      if(on&&view.story){
        document.title=books[view.story].name+' · 云南漫游';
        goTo(view.step);
      }
      return;
    }
    session?.abort();session=null;current=next;reflect=null;
    host.replaceChildren();
    if(!on)return;
    if(view.story)open(books[view.story],view.step);else home();
    document.title=(view.story?books[view.story].name:'主题漫游')+' · 云南漫游';
    window.scrollTo({top:0,behavior:'instant'});
    const title=$('h1');title.tabIndex=-1;title.focus({preventScroll:true});
  }
  window.addEventListener('destinationchange',sync);
  window.addEventListener('hashchange',()=>{if(document.body.dataset.page!=='stories'&&current)sync();});
  window.addEventListener('savedchange',()=>reflect?.());
  window.addEventListener('journalchange',()=>reflect?.());
})();
