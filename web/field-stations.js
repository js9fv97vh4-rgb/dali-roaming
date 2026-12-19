/* Unified Ink Expedition (①+④ 水墨大片) editorial system for regional stations. */
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  const url = (page, spot, enlarged=false, light='') => '#'+page+(spot?'?spot='+spot+(light?'&light='+light:'')+(enlarged?'&view=plate':''):'');
  const section = page => document.getElementById(page+'-page');
  const cnNum = ['壹','贰','叁','肆','伍','陆','柒','捌','玖','拾'];

  const sourceNames = {
    'nync.yn.gov.cn':'云南省农业农村厅','dnr.yn.gov.cn':'云南省自然资源厅',
    'www.hh.gov.cn':'红河州人民政府','paper.people.com.cn':'人民日报',
    'www.mct.gov.cn':'文化和旅游部','www.tengchong.gov.cn':'腾冲市人民政府',
    'zhuanti.mct.gov.cn':'文化和旅游部','txpe.yunnan.cn':'云南网',
    'www.ynxc.gov.cn':'云南省旅游资料','www.deqin.gov.cn':'德钦县人民政府','deqin.gov.cn':'德钦县人民政府',
    'zh.wikipedia.org':'维基百科资料','www.forestry.gov.cn':'国家林草局'
  };

  const stationMeta = {
    puer: {
      vol: '卷四 · 思茅 宁洱 澜沧',
      vtitle: '茶山<br>古道',
      seal: '普洱<br>寻茶',
      subtitle: '走进思茅、宁洱与澜沧，在景迈古茶林、咖啡山坡与石板驿道间慢行。',
      lead: 'forest-flower',
      spread: 'nakeli',
      stats: [['伍','漫游章节'],['三片区','思茅 · 宁洱 · 澜沧'],['景迈山','古茶林与村寨']]
    },
    jianshui: {
      vol: '卷五 · 红河州',
      vtitle: '临安<br>米轨',
      seal: '建水<br>紫陶',
      subtitle: '从临安古城沿米轨小火车出发，看双龙石拱、乡会桥站、古井街巷与紫陶烟火。',
      lead: 'xianghuiqiao',
      spread: 'shuanglong',
      stats: [['柒','漫游章节'],['米轨','双龙桥 · 乡会桥 · 团山'],['古城','文庙 · 古井 · 紫陶']]
    },
    jinghong: {
      vol: '卷六 · 西双版纳',
      vtitle: '江岸<br>傣寨',
      seal: '景洪<br>慢轮',
      subtitle: '从澜沧江岸的灯火夜色与曼听庭园，走到曼掌村傣家竹楼下的慢轮制陶。',
      lead: 'riverside',
      spread: 'village',
      stats: [['陆','漫游章节'],['昼夜','曼听庭园 · 澜沧江夜'],['曼掌村','慢轮制陶 · 竹编']]
    },
    tengchong: {
      vol: '卷七 · 保山',
      vtitle: '火山<br>侨乡',
      seal: '腾冲<br>和顺',
      subtitle: '火山岩层、热海泉雾、北海湿地暮色，与沿水展开的和顺古桥、洗衣亭和图书馆。',
      lead: 'wetland',
      spread: 'bridge',
      stats: [['陆','漫游章节'],['地貌','火山 · 热海 · 北海湿地'],['和顺','古桥 · 洗衣亭 · 图书馆']]
    },
    meili: {
      vol: '卷八 · 德钦观山',
      vtitle: '等一场<br>日照金山',
      seal: '德钦<br>观山',
      subtitle: '天色未明，隔着澜沧江河谷，从飞来寺白塔到明永冰川、雨崩深谷与缅茨姆暮色。',
      lead: 'first-light',
      spread: 'feilai',
      stats: [['6740<small>m</small>','卡瓦格博海拔'],['陆','六重观山视角'],['2025.05.10','飞来寺同日晨光实拍']]
    }
  };

  const crossJourneys = [
    { page: 'meili', spot: 'first-light', vol: '卷八 · 德钦', name: '梅里日照金山', img: 'assets/field-notes/first-light-thumb.webp' },
    { page: 'tengchong', spot: 'wetland', vol: '卷七 · 腾冲', name: '北海湿地', img: 'assets/field-notes/wetland-thumb.webp' },
    { page: 'puer', spot: 'forest-flower', vol: '卷四 · 普洱', name: '景迈古茶林', img: 'assets/field-notes/forest-flower-thumb.webp' },
    { page: 'jinghong', spot: 'riverside', vol: '卷六 · 景洪', name: '澜沧江夜色', img: 'assets/field-notes/riverside-thumb.webp' },
    { page: 'jianshui', spot: 'xianghuiqiao', vol: '卷五 · 建水', name: '乡会桥米轨', img: 'assets/field-notes/xianghuiqiao-thumb.webp' }
  ];

  const feature={puer:'coffee',jianshui:'rail',jinghong:'river',tengchong:'earth',meili:'dawn'};
  function featureLink(page,place){
    if(page==='yuxi' && place){
      const {depth,zoom}=DaliViews.parse(location.hash);
      return DaliViews.format({page,explore:true,focus:place,depth,zoom});
    }
    if(FIELD_GUIDE[page].module)return '#'+page+'?view=explore';
    if(page==='meili')return '#meili?view=dawn';
    const chapters={
      jianshui:['shuanglong','xianghuiqiao','tuanshan'],
      jinghong:['village','manting','riverside','market'],
      tengchong:['volcano',null,null,'rehai']
    };
    const step=chapters[page]?.indexOf(place);
    return DaliViews.format({page:'stories',story:feature[page],step});
  }
  const featureName=page=>FIELD_GUIDE[page].experience||(page==='meili'?'等一场日照金山':JOURNEY_NAMES[feature[page]]);
  const dawn = [['blue','蓝调','山谷仍沉在冷蓝阴影里'],['','初照','第一缕暖光落上雪脊'],['sun','明亮','晨光铺满群峰与白塔']];

  function image(photo, small=false) {
    return '<img src="'+escape(small?photo.thumb:photo.src)+'" width="'+photo.width+'" height="'+photo.height+
      '" alt="'+(small?'':escape(photo.caption))+'" decoding="async">';
  }

  function byline(photo) {
    return MediaCredits.isAI(photo)
      ? 'AI生成 · 艺术演绎'
      : '摄影 ' + escape(photo.author) + ' · ' + escape(photo.shotDate || '拍摄日期未注明');
  }

  function plate(station, place, light) {
    if (place.id === 'feilai' && light) return station.lightStudy[light === 'blue' ? 0 : 1];
    return place.photo;
  }

  function chapterStrip(page, station, selected) {
    const items = [
      `<a href="#${page}" class="field-tab ${!selected?'is-active':''}" ${!selected?'aria-current="page"':''}>总览</a>`,
      ...station.places.map(p =>
        `<a href="${url(page, p.id)}" class="field-tab ${p.id===selected?'is-active':''}" ${p.id===selected?'aria-current="page"':''}>${escape(p.name)}</a>`
      )
    ].join('');
    return `<header class="field-topbar">
      <a class="field-back" href="${selected ? '#'+page : '#yunnan'}">← ${selected ? escape(station.name)+'总览' : '云南地图'}</a>
      <nav class="field-tabs" aria-label="${escape(station.name)}章节导航">${items}</nav>
    </header>`;
  }

  function cardMarkup(page, place, idx=0) {
    const isSaved = TravelSaved.get(page).has(place.id);
    const aiTag = MediaCredits.isAI(place.photo) ? '<span class="field-ai-pill">AI 演绎</span>' : '';
    return `<a class="field-card" href="${url(page, place.id)}">
      <div class="field-card-media">${image(place.photo, true)}${aiTag}</div>
      <div class="field-card-body">
        <div class="field-card-head">
          <i class="field-card-num" aria-hidden="true">${cnNum[idx] || String(idx + 1)}</i>
          <div>
            <div class="field-card-meta">
              <small>${escape(place.area)}</small>
              ${isSaved ? '<span class="field-card-saved" aria-label="已收藏">已收藏</span>' : ''}
            </div>
            <h3>${escape(place.name)}</h3>
            <p>${escape(place.title)}</p>
          </div>
        </div>
        <span class="field-card-cta">展开此章 ↗</span>
      </div>
    </a>`;
  }

  function moreJourneysBand(currentPage) {
    const order=Object.keys(ATLAS_VOLUMES),index=order.indexOf(currentPage);
    const onward=order.slice(index+1).concat(order.slice(0,index+1)).filter(id=>id!==currentPage).slice(0,2).map(id=>{
      const p=atlasCover(FIELD_STATIONS[id]),guide=FIELD_GUIDE[id];
      return {page:id,vol:'卷'+guide.volume+' · '+guide.name,name:p.name,img:p.photo.thumb};
    });
    const list = [...onward,...crossJourneys.filter(j => j.page !== currentPage).slice(0,2)];
    return `<section class="fx-strip" aria-label="更多远行目的地">
      <div class="fx-strip-inner">
        <h2>更多远行<span>MORE JOURNEYS</span></h2>
        <div class="fx-strip-row">
          ${list.map(j => `<a class="fx-tile" href="${url(j.page, j.spot)}">
            <img src="${escape(j.img)}" alt="" loading="lazy" decoding="async">
            <div><small>${escape(j.vol)}</small><h3>${escape(j.name)}</h3></div>
          </a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function heroSection(page, station, meta, leadPlace) {
    const tabs = [
      `<a href="#${page}" class="is-active" aria-current="page">总览</a>`,
      ...station.places.map(p => `<a href="${url(page, p.id)}">${escape(p.name)}</a>`)
    ].join('');
    const focus = station.coverFocus;
    const focusStyle = focus ? ` style="--hero-pos-desktop:${escape(focus.desktop)};--hero-pos-mobile:${escape(focus.mobile)}"` : '';
    return `<section class="fx-hero" aria-labelledby="${page}-hero-title"${focusStyle}>
      ${image(leadPlace.photo)}
      <div class="fx-hero-topbar">
        <a class="fx-hero-back" href="#yunnan">← 云南地图</a>
        <nav class="fx-hero-tabs" aria-label="${escape(station.name)}章节导航">${tabs}</nav>
      </div>
      <span class="fx-seal-stamp" aria-hidden="true">${meta.seal}</span>
      <div class="fx-hero-main">
        <h1 id="${page}-hero-title" class="fx-vertical-title">${meta.vtitle}</h1>
        <div class="fx-hero-lede">
          <span class="fx-hero-tag">${escape(meta.vol)}</span>
          <p>${escape(meta.subtitle)}</p>
          <div class="fx-hero-actions">
            <a class="fx-btn fx-btn-primary" href="${featureLink(page)}">${meta.action||featureName(page)} ↗</a>
            ${page==='meili'?'':`<button type="button" class="fx-btn" data-scroll-stage>${meta.contents||'展开全卷'} ↓</button>`}
            ${meta.note?`<a class="fx-btn" href="${meta.note}">读短笺 ↗</a>`:''}
            ${FIELD_GUIDE[page].module?'':`<a class="fx-btn" href="${url(page, leadPlace.id)}">走近${escape(leadPlace.name)} ↗</a>`}
          </div>
        </div>
      </div>
      <aside class="fx-hero-data" aria-label="${escape(station.name)}关键信息">
        ${meta.stats.map(([big, label]) => `<div><b>${big}</b><span>${escape(label)}</span></div>`).join('')}
      </aside>
    </section>`;
  }

  function meiliOverviewMarkup(station) {
    const meta = stationMeta.meili;
    const feilai = station.places.find(p => p.id === 'feilai');
    const peaks = station.places.find(p => p.id === 'peaks');
    const firstLight = station.places.find(p => p.id === 'first-light');
    const deeper = station.places.filter(p => ['mingyong','yubeng','miancimu'].includes(p.id));
    const panorama = peaks.photo;

    return `<div class="fx-expedition">
      ${heroSection('meili', station, meta, firstLight)}

      <div class="field-wrap fx-body">
        <section class="meili-dawn" id="meili-dawn-stage" aria-labelledby="dawn-title">
          <a class="dawn-back" href="#stories" hidden>← 主题漫游</a>
          <div class="dawn-scene">
            ${image(panorama)}
            <canvas role="img" aria-label="梅里雪山群峰由蓝调晨色逐渐照上金色阳光"></canvas>
            <span class="dawn-simulation-label">光影模拟 · 16s</span>
            <h2 id="dawn-title">等一场日照金山</h2>
          </div>
          <div class="dawn-console">
            <div class="dawn-copy" aria-live="polite">
              <strong data-dawn-stage>天色未明</strong>
              <p data-dawn-description>山谷还沉在冷蓝色的阴影里。</p>
            </div>
            <div class="dawn-transport">
              <div class="dawn-buttons">
                <button type="button" data-dawn-play disabled>▶ 开始日出</button>
                <button type="button" data-dawn-gold disabled>直达金山</button>
                <button type="button" data-dawn-reset disabled>回到黎明</button>
                <span class="dawn-time" aria-hidden="true"><span data-dawn-elapsed>0:00</span> / <span data-dawn-duration>0:16</span></span>
              </div>
              <label class="dawn-seek"><span class="dawn-sr">日出进度</span><input type="range" min="0" max="1000" value="0" disabled></label>
              <div class="dawn-timeline"><span>天色未明</span><span>日照金山</span><span>晨光满山</span></div>
            </div>
          </div>
          <div class="dawn-atmosphere">
            <label>山谷云雾 <input type="range" min="0" max="100" value="58" aria-label="山谷云雾浓度" disabled><output>58%</output></label>
            <button type="button" data-wind aria-pressed="false">开启山风</button>
            <button type="button" data-dawn-save>＋ 收藏日出</button>
            <button type="button" data-dawn-compare>对照同日实拍 ↓</button>
          </div>
          <p class="dawn-credit">
            <span>群峰实拍上模拟日照与流云，时间经过压缩。</span>
            <span><a href="${escape(panorama.source)}" target="_blank" rel="noopener noreferrer">原作 ${escape(panorama.author)} · ${escape(panorama.shotDate)} ↗</a> · <a href="${escape(panorama.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escape(panorama.license)}</a> · <a href="https://www.ynxc.gov.cn/uploadfile/s61/2024/0419/20240419095132272.pdf#page=5" target="_blank" rel="noopener noreferrer">景观参考 ↗</a></span>
          </p>
        </section>

        <article class="fx-story" aria-labelledby="meili-feilai-heading">
          <div class="fx-num" aria-hidden="true">壹</div>
          <div class="fx-read">
            <small>CHAPTER 01 · 飞来寺观景台 · 同日晨光对照</small>
            <h2 id="meili-feilai-heading">${escape(feilai.title)}</h2>
            <p class="fx-poem">一排白塔面朝雪山，<br>光线从冷蓝一点点推向雪脊。</p>
            <p>${escape(feilai.body)}</p>
            <div class="fx-light-switch" role="group" aria-label="切换飞来寺同日三帧晨光">
              <button type="button" data-meili-light="split" aria-pressed="true">左右对照</button>
              ${dawn.map(([key, label]) => `<button type="button" data-meili-light="${key}" aria-pressed="false">${label}</button>`).join('')}
            </div>
            <p class="fx-light-note" id="meili-light-note">左右拖动分界线，看晨光越过山脊。两张照片按雪峰对齐，前景略有偏移。</p>
            <div class="fx-story-actions">
              <a class="fx-btn fx-btn-primary" id="meili-feilai-read" href="${url('meili','feilai')}">阅读完整章节 ↗</a>
              <a class="fx-btn fx-btn-dark" id="meili-feilai-plate" href="${url('meili','feilai',true)}">全幅看图 ⤢</a>
            </div>
          </div>
          <figure class="fx-scroll-frame">
            <div class="dawn-split">
              <img src="${station.lightStudy[1].src}" loading="lazy" alt="亮起来的雪山与白塔">
              <img src="${station.lightStudy[0].src}" loading="lazy" alt="蓝调时刻的雪山与白塔">
              <span>蓝调</span><span>明亮</span><i aria-hidden="true">↔</i>
              <input aria-label="调整蓝调实拍占比" type="range" min="0" max="100" value="50">
            </div>
            <a id="meili-feilai-link" hidden class="field-enlarge" href="${url('meili','feilai',true)}" aria-label="放大飞来寺实拍">
              <img id="meili-feilai-img" src="${escape(feilai.photo.src)}" width="${feilai.photo.width}" height="${feilai.photo.height}" alt="${escape(feilai.photo.caption)}" decoding="async">
            </a>
            <figcaption id="meili-feilai-cap">飞来寺 · 2025-05-10 · 瑞丽江的河水 · ${station.lightStudy.map((p,i)=>`<a href="${escape(p.source)}" target="_blank" rel="noopener">${i?'明亮':'蓝调'} ↗</a>`).join(' ')} · <a target="_blank" rel="noopener" href="${station.lightStudy[0].licenseUrl}">CC BY-SA 4.0 · 裁切</a></figcaption>
          </figure>
        </article>

        <div class="fx-brush" aria-hidden="true"></div>

        <section class="fx-dual-section" aria-labelledby="meili-angles-title">
          <div class="fx-section-head">
            <h2>群峰与峰顶<span>PANORAMA &amp; SUMMIT</span></h2>
            <p>横幅全卷与卡瓦格博金顶特写</p>
          </div>
          <div class="fx-dual-grid">
            <a class="fx-angle-card fx-angle-wide" href="${url('meili','peaks')}">
              <div class="fx-angle-media">${image(peaks.photo)}</div>
              <div class="fx-angle-body">
                <i aria-hidden="true">贰</i>
                <div>
                  <small>${escape(peaks.area)} · 横幅全景</small>
                  <h3>${escape(peaks.name)} — ${escape(peaks.title)}</h3>
                  <p>${escape(peaks.body)}</p>
                </div>
                <span class="fx-angle-go">展开全卷 ↗</span>
              </div>
            </a>
            <a class="fx-angle-card fx-angle-peak" href="${url('meili','first-light')}">
              <div class="fx-angle-media">${image(firstLight.photo)}</div>
              <div class="fx-angle-body">
                <i aria-hidden="true">叁</i>
                <div>
                  <small>${escape(firstLight.area)} · 峰尖特写</small>
                  <h3>${escape(firstLight.name)} — ${escape(firstLight.title)}</h3>
                  <p>${escape(firstLight.body)}</p>
                </div>
                <span class="fx-angle-go">走近峰顶 ↗</span>
              </div>
            </a>
          </div>
        </section>

        <div class="fx-brush" aria-hidden="true"></div>

        <section class="field-section" aria-labelledby="meili-deep-title">
          <div class="field-section-head">
            <div>
              <small>GLACIER · VALLEY · DUSK</small>
              <h2 id="meili-deep-title">深入雪山腹地 · 三重不同视角</h2>
            </div>
            <p>冰川舌端、杜鹃深谷与黄昏神女峰 — 均来自开放许可实拍</p>
          </div>
          <div class="field-grid">
            ${deeper.map((p, i) => cardMarkup('meili', p, i + 3)).join('')}
          </div>
        </section>

        <footer class="field-foot">
          <p>${escape(station.geo)}</p>
          <a href="#yunnan">返回云南地图 ↗</a>
        </footer>
      </div>

      ${moreJourneysBand('meili')}
    </div>`;
  }

  function bindOverviewActions(host, page, station) {
    host.querySelector('[data-scroll-stage]')?.addEventListener('click', () => {
      const target = host.querySelector('#meili-dawn-stage, .fx-body');
      target?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start'
      });
    });
    if (page !== 'meili') return;
    host.querySelector('.fx-hero-actions a').onclick=e=>{
      if(DaliViews.parse(location.hash).dawn&&!e.metaKey&&!e.ctrlKey){
        e.preventDefault();host.querySelector('.meili-dawn').scrollIntoView({block:'start'});
      }
    };
    const feilai = station.places.find(p => p.id === 'feilai');
    const buttons = host.querySelectorAll('[data-meili-light]');
    const img = host.querySelector('#meili-feilai-img');
    const cap = host.querySelector('#meili-feilai-cap');
    const note = host.querySelector('#meili-light-note');
    const readLink = host.querySelector('#meili-feilai-read');
    const plateLink = host.querySelector('#meili-feilai-plate');
    const figureLink = host.querySelector('#meili-feilai-link');
    const split = host.querySelector('.dawn-split'), slider = split.querySelector('input');
    const credits = cap.innerHTML, hint = note.textContent;
    slider.oninput = () => {
      split.style.setProperty('--divider',slider.value+'%');
      slider.setAttribute('aria-valuetext','蓝调占比 '+slider.value+'%');
    };
    slider.oninput();
    host.querySelector('[data-dawn-compare]').onclick = () => {
      buttons[0].click();
      split.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      slider.focus({preventScroll:true});
    };
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.meiliLight;
        split.hidden = key !== 'split';
        figureLink.hidden = !split.hidden;
        if(!split.hidden){
          buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
          note.textContent=hint;cap.innerHTML=credits;
          readLink.href=url('meili','feilai');plateLink.href=url('meili','feilai',true);
          return;
        }
        const p = plate(station, feilai, key);
        const [, label, desc] = dawn.find(([k]) => k === key) || dawn[1];
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (img) { img.src = p.src; img.alt = p.caption; }
        if (cap) cap.textContent = p.caption + ' · ' + byline(p);
        if (note) note.textContent = label + ' · ' + desc + '（' + (p.shotDate || '2025-05-10') + ' 实拍）';
        if (readLink) readLink.href = url('meili', 'feilai', false, key);
        if (plateLink) plateLink.href = url('meili', 'feilai', true, key);
        if (figureLink) figureLink.href = url('meili', 'feilai', true, key);
      });
    });
  }

  function overviewMarkup(page, station) {
    if (page === 'meili') return meiliOverviewMarkup(station);
    const guide=FIELD_GUIDE[page];
    if(guide.module){
      const head=atlasCover(station),i=NOTE_REGIONS.indexOf(page);
      const meta={vtitle:guide.vtitle,seal:guide.name+'<br>漫游',subtitle:station.lead,
        vol:'卷'+guide.volume+' · '+guide.name+'　/　'+station.en,
        stats:[['肆','漫游章节'],[guide.name,guide.theme],['短笺',JOURNEY_STEPS.notes[i]+'风物']]};
      if(page==='yuxi'){
        meta.action='打开湖畔地图';
        meta.contents='看四景';
        meta.note=DaliViews.format({page:'stories',story:'notes',step:i});
        meta.stats=[['95.2 米','全湖平均水深'],['158.9 米','全湖最大水深'],['约 5.18 亿年','化石年代']];
      }
      return `<div class="fx-expedition atlas-expedition">
        ${heroSection(page,station,meta,head)}
        <div class="atlas-lab" data-lab="${page}" tabindex="-1"></div>
        <div class="field-wrap fx-body">
          <section class="field-section" aria-labelledby="field-grid-title-${page}">
            <div class="field-section-head">
              <div><small>CHAPTERS　/　${escape(station.en)}</small><h2 id="field-grid-title-${page}">${guide.name}四景</h2></div>
              <a class="atlas-return" href="${DaliViews.format({page:'stories',story:'notes',step:i})}">读${guide.name}地理短笺 ↗</a>
            </div>
            <div class="field-grid" data-count="4">${station.places.map((p,n)=>cardMarkup(page,p,n)).join('')}</div>
          </section>
          <footer class="field-foot"><p>${escape(station.geo)}</p><a href="#yunnan">返回云南地图 ↗</a></footer>
        </div>${moreJourneysBand(page)}</div>`;
    }
    const meta = stationMeta[page] || {
      vol: station.name, vtitle: station.name, seal: station.name, subtitle: station.geo,
      lead: station.places[0].id, stats: [[String(station.places.length), '漫游章节']]
    };
    const leadPlace = station.places.find(p => p.id === meta.lead) || station.places[0];
    const spreadPlace = station.places.find(p => p.id === meta.spread) || leadPlace;
    const spreadIndex = station.places.indexOf(spreadPlace);
    const rest = station.places.filter(p => p.id !== spreadPlace.id);

    return `<div class="fx-expedition">
      ${heroSection(page, station, meta, leadPlace)}

      <div class="field-wrap fx-body">
        <article class="fx-story" aria-labelledby="${page}-lead-heading">
          <div class="fx-num" aria-hidden="true">${cnNum[spreadIndex] || '壹'}</div>
          <div class="fx-read">
            <small>CHAPTER ${String(spreadIndex + 1).padStart(2,'0')} · ${escape(spreadPlace.area)}</small>
            <h2 id="${page}-lead-heading">${escape(spreadPlace.name)} · ${escape(spreadPlace.title)}</h2>
            <p class="fx-poem">${escape(spreadPlace.look)}</p>
            <p>${escape(spreadPlace.body)}</p>
            <div class="fx-story-actions">
              <a class="fx-btn fx-btn-primary" href="${url(page, spreadPlace.id)}">阅读完整章节 ↗</a>
              <a class="fx-btn fx-btn-dark field-enlarge" href="${url(page, spreadPlace.id, true)}">全幅看图 ⤢</a>
            </div>
          </div>
          <figure class="fx-scroll-frame">
            <a class="field-enlarge" href="${url(page, spreadPlace.id, true)}" aria-label="放大${escape(spreadPlace.name)}影像">
              ${image(spreadPlace.photo)}
            </a>
            <span class="fx-paper-stamp" aria-hidden="true">${MediaCredits.isAI(spreadPlace.photo) ? '演绎' : '实拍'}</span>
            <figcaption>${escape(spreadPlace.photo.caption)} · ${byline(spreadPlace.photo)}</figcaption>
          </figure>
        </article>

        <div class="fx-brush" aria-hidden="true"></div>

        <section class="field-section" aria-labelledby="field-grid-title-${page}">
          <div class="field-section-head">
            <div>
              <small>CHAPTERS · ${escape(station.en)}</small>
              <h2 id="field-grid-title-${page}">漫游章节</h2>
            </div>
            <p>共 ${station.places.length} 处风物 · 点击任意装裱画卷进入阅读与全幅看图</p>
          </div>
          <div class="field-grid" data-count="${rest.length}">
            ${rest.map(p => cardMarkup(page, p, station.places.indexOf(p))).join('')}
          </div>
        </section>

        <footer class="field-foot">
          <p>${escape(station.geo)}</p>
          <a href="#yunnan">返回云南地图 ↗</a>
        </footer>
      </div>

      ${moreJourneysBand(page)}
    </div>`;
  }

  let lab, labOpener, syncLab;
  function releaseLab(){lab?.abort();lab=null;labOpener=null;syncLab=null;}
  function paint(page, station, place, light) {
    releaseLab();
    const host = section(page);
    if (!place) {
      host.innerHTML = overviewMarkup(page, station);
      bindOverviewActions(host, page, station);
      const target=host.querySelector('[data-lab]');
      if(target){
        lab=new AbortController();
        const mount={landforms:window.mountLandforms,north:window.mountNorth,south:window.mountSouth}[FIELD_GUIDE[page].module];
        syncLab=mount(target,page,station,lab.signal);
        host.querySelector('.fx-btn-primary').addEventListener('click',e=>{
          if(DaliViews.parse(location.hash).explore&&!e.ctrlKey&&!e.metaKey){
            e.preventDefault();target.scrollIntoView({block:'start'});
          }
        });
      }
      return;
    }

    const photo = plate(station, place, light);
    const index = station.places.findIndex(p => p.id === place.id);
    const isRelated = index < 0;
    const parentSpot = isRelated ? station.places.find(p => p.id === place.parentSpot) || station.places[0] : null;
    const prev = isRelated ? parentSpot : station.places[(index - 1 + station.places.length) % station.places.length];
    const next = isRelated ? null : station.places[(index + 1) % station.places.length];
    const others = isRelated ? station.places : station.places.filter(p => p.id !== place.id);
    const attachedRelated = !isRelated ? (station.relatedPlaces || []).filter(r => r.parentSpot === place.id) : [];

    const legacyBanner = place.legacyNote
      ? `<aside class="field-legacy-note" aria-label="历史链接说明">
          <span>${escape(place.legacyNote.text)}，此处保留原收藏地点。</span>
          <a href="${url(page, place.legacyNote.id)}">查看${escape(place.legacyNote.name)} ↗</a>
        </aside>`
      : '';

    const speciesBlock = page === 'zhaotong' && place.id === 'black-necked-crane' && station.speciesPhoto
      ? `<figure class="field-species-ref">
          <img src="${escape(station.speciesPhoto.src)}" width="${station.speciesPhoto.width}" height="${station.speciesPhoto.height}" alt="${escape(station.speciesPhoto.caption)}" loading="lazy" decoding="async">
          <figcaption><strong>物种参考图 · 摄于 ${escape(station.speciesPhoto.shotDate)}</strong><span>${escape(station.speciesPhoto.caption)} · ${MediaCredits.credit(station.speciesPhoto)}</span></figcaption>
        </figure>`
      : '';

    const relatedSection = attachedRelated.length
      ? `<section class="field-related-band" aria-label="延伸实拍">
          <small>EXTENDED READING · 延伸实拍</small>
          <div class="field-related-list">
            ${attachedRelated.map(r => `<a class="field-related-card" href="${url(page, r.id)}">
              <img src="${escape(r.photo.thumb)}" alt="" loading="lazy" decoding="async">
              <div>
                <small>${escape(r.area)}</small>
                <h3>${escape(r.name)}</h3>
                <p>${escape(r.title)}</p>
                <span>进入独立章节并可另存收藏 ↗</span>
              </div>
            </a>`).join('')}
          </div>
        </section>`
      : '';

    const daylight = place.id === 'feilai'
      ? '<nav class="field-daylight" aria-label="同日晨光对照"><span>同日晨光</span>' +
        dawn.map(([key, name]) =>
          `<a href="${url(page, place.id, false, key)}" ${key===light?'aria-current="true"':''}>${name}</a>`
        ).join('') + '</nav>'
      : '';

    host.innerHTML = `<div class="field-wrap field-article">
      ${chapterStrip(page, station, isRelated ? parentSpot.id : place.id)}
      <a class="chapter-invite" href="${featureLink(page,place.id)}"><span>${station.name} · 互动篇</span><b>${page==='yuxi'?'在湖畔地图上看'+escape(place.name):featureName(page)} ↗</b></a>
      ${legacyBanner}
      <article class="fx-story fx-story-article">
        <div class="fx-num" aria-hidden="true">${isRelated ? '延' : (cnNum[index] || String(index + 1))}</div>
        <div class="fx-read">
          <small>${escape(place.area.startsWith(station.name+' ·')?place.area:station.name+' · '+place.area)} · ${isRelated ? '延伸实拍 · 附于 ' + escape(parentSpot.name) : 'CHAPTER ' + String(index + 1).padStart(2, '0')}</small>
          <h1>${escape(place.name)}</h1>
          <p class="fx-poem">${escape(place.title)}</p>
          <p>${escape(place.body)}</p>
          <blockquote class="field-observe">${escape(place.look)}</blockquote>
          <div class="field-actions">
            <button type="button" data-field-save></button>
            <a class="field-source-link" href="${escape(place.source)}" target="_blank" rel="noopener noreferrer">${sourceNames[new URL(place.source).hostname] || '地方资料'} ↗</a>
          </div>
          <nav class="field-pager" aria-label="${isRelated ? '返回主章' : '相邻章节'}">
            ${isRelated
              ? `<a href="${url(page, parentSpot.id)}"><small>返回所属主章</small><strong>← ${escape(parentSpot.name)}</strong></a>
                 <a href="#${page}"><small>返回本卷</small><strong>${escape(station.name)}总览 →</strong></a>`
              : `<a href="${url(page, prev.id)}"><small>上一章</small><strong>← ${escape(prev.name)}</strong></a>
                 <a href="${url(page, next.id)}"><small>下一章</small><strong>${escape(next.name)} →</strong></a>`}
          </nav>
        </div>
        <figure class="fx-scroll-frame">
          <a href="${url(page, place.id, true, light)}" class="field-enlarge" aria-label="放大影像：${escape(photo.caption)}">
            ${image(photo)}
            <span class="field-enlarge-pill" aria-hidden="true">全幅看图 ⤢</span>
          </a>
          <span class="fx-paper-stamp" aria-hidden="true">${MediaCredits.isAI(photo) ? '演绎' : '实拍'}</span>
          <figcaption>
            <span>${escape(photo.caption)}</span>
            <small>${byline(photo)}</small>
          </figcaption>
          ${daylight}
        </figure>
      </article>
      ${speciesBlock}
      ${relatedSection}
      <div class="fx-brush" aria-hidden="true"></div>
      <section class="field-section" aria-label="继续漫游${escape(station.name)}">
        <div class="field-section-head">
          <div>
            <small>CONTINUE READING</small>
            <h2>继续漫游${escape(station.name)}</h2>
          </div>
        </div>
        <div class="field-grid">
          ${others.map(p => cardMarkup(page, p, station.places.indexOf(p))).join('')}
        </div>
      </section>
      <footer class="field-foot">
        <p>${escape(station.geo)}</p>
        <a href="#yunnan">返回云南地图 ↗</a>
      </footer>
    </div>`;

    host.querySelector('[data-field-save]').onclick = () => TravelSaved.toggle(page, place.id);
    markSaved(page, place.id);
  }

  function markSaved(page, id) {
    const button = section(page).querySelector('[data-field-save]');
    if (!button) return;
    const on = TravelSaved.get(page).has(id);
    const place = window.findStationPlace ? window.findStationPlace(FIELD_STATIONS[page], id) : FIELD_STATIONS[page].places.find(p => p.id === id);
    button.textContent = on ? '✓ 已收藏 · 取消' : '＋ 收藏这一章';
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', button.textContent + ' · ' + (place?.name || id));
  }

  const viewer = document.createElement('dialog');
  viewer.id = 'field-viewer';
  viewer.setAttribute('aria-labelledby', 'field-viewer-title');
  viewer.innerHTML = '<header><h2 id="field-viewer-title"></h2><button type="button" data-close-plate>关闭 ×</button></header><figure><img alt=""><figcaption></figcaption></figure><footer><button type="button" data-step="-1">← 上一幅</button><span></span><button type="button" data-step="1">下一幅 →</button></footer>';
  document.body.append(viewer);

  let activePage = '', activeSpot = '', activeLight = '';
  let unmountDawn = () => {};

  window.addEventListener('hashchange', () => {
    if(lab&&DaliViews.parse(location.hash).page!==activePage){releaseLab();activePage='';}
    if (activePage === 'meili' && DaliViews.parse(location.hash).page !== 'meili') {
      unmountDawn();
      activePage = '';
    }
  });

  function sync() {
    const view = DaliViews.parse(location.hash), station = window.FIELD_STATIONS[view.page];
    if (!station) { releaseLab();unmountDawn(); activePage = ''; activeSpot = ''; if (viewer.open) viewer.close(); return; }
    const place = window.findStationPlace ? window.findStationPlace(station, view.spot) : station.places.find(p => p.id === view.spot);
    const light = view.light || '';
    // Keep the interactive overview mounted beneath its viewer, including during album navigation.
    const labPlate = view.modal === 'plate' && history.state?.fromLab && lab && activePage === view.page;
    const screenSpot = labPlate ? '' : (place?.id || '');
    const changed = activePage !== view.page || activeSpot !== screenSpot || activeLight !== light;
    const restoreLight = changed && document.activeElement?.closest('.field-daylight');
    const fromControl = changed && document.activeElement?.closest('.field-card,.field-tab,.field-back,.field-pager,.field-legacy-note a,.field-related-card,.fx-angle-card,.fx-tile,.fx-hero-tabs a,.fx-hero-actions a,.fx-story-actions a,.atlas-lab a');
    activePage = view.page; activeSpot = screenSpot; activeLight = light;

    if (changed) {
      unmountDawn();
      paint(activePage, station, place, light);
      const tab=section(activePage).querySelector('.field-tab.is-active');
      if(tab){
        const strip=tab.parentElement;
        strip.scrollLeft+=tab.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-tab.offsetWidth)/2;
      }
      if(place&&!view.modal&&!restoreLight)window.scrollTo({top:0,behavior:'instant'});
      unmountDawn = activePage === 'meili' && !place && window.mountMeiliDawn ? mountMeiliDawn(section(activePage)) : () => {};
      if (restoreLight) section(activePage).querySelector('.field-daylight [aria-current]')?.focus({preventScroll:true});
      if (fromControl && !viewer.open) {
        window.scrollTo({top:0, behavior:'instant'});
        const title = section(activePage).querySelector('h1');
        if (title) { title.tabIndex = -1; title.focus({preventScroll:true}); }
      }
    }

    if(view.explore && typeof syncLab==='function')syncLab(view);
    if(view.explore&&!document.querySelector('dialog[open]')&&!location.hash.includes('saved=')){
      const target=section(activePage).querySelector('[data-lab]');
      // Back navigation can dispatch both popstate and hashchange.
      if (target && !target.contains(document.activeElement)) {
        target.scrollIntoView({block:'start',behavior:'instant'});
        target.focus({preventScroll:true});
      }
    }
    if(view.page==='meili'&&!place){
      const host=section('meili'),back=host.querySelector('.fx-hero-back');
      const fromStories=view.dawn&&view.from==='stories';
      back.href=fromStories?'#stories':'#yunnan';
      back.textContent=fromStories?'← 主题漫游':'← 云南地图';
      host.querySelector('.dawn-back').hidden=!fromStories;
    }
    if(view.dawn&&!view.modal&&!document.querySelector('dialog[open]')){
      const stage=section('meili').querySelector('.meili-dawn');
      stage?.scrollIntoView({block:'start',behavior:'instant'});
      stage?.querySelector('[data-dawn-play]')?.focus({preventScroll:true});
    }
    if (view.modal !== 'plate') {
      if (viewer.open) {
        viewer.close();
        const opener = lab ? labOpener : section(activePage).querySelector('.field-enlarge');
        opener?.focus({preventScroll:true});
      }
      return;
    }

    const photo = plate(station, place, light), list = album(), i = list.findIndex(frame => frame.id === place.id && frame.light === light);
    viewer.querySelector('h2').textContent = station.name + ' · ' + place.name;
    const img = viewer.querySelector('img'); img.src = photo.src; img.alt = photo.caption;
    viewer.querySelector('figcaption').innerHTML = escape(photo.caption) + ' · ' + MediaCredits.credit(photo);
    viewer.querySelector('footer span').textContent = (place.id === 'feilai' ? '晨光 · ' + dawn[i][1] + '　' : '') + (i + 1) + ' / ' + list.length;
    if (!viewer.open) viewer.showModal();
  }

  function replace(hash) {
    history.replaceState(history.state, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
  function close() {
    if (history.state?.fieldPlate) history.back();
    else replace(url(activePage, activeSpot, false, activeLight));
  }
  function album() {
    if (activeSpot === 'feilai') return dawn.map(([light]) => ({id:'feilai', light}));
    const list = window.stationPlaces ? window.stationPlaces(FIELD_STATIONS[activePage]) : FIELD_STATIONS[activePage].places;
    return list.filter(p => p.id !== 'feilai').map(p => ({id:p.id, light:''}));
  }
  function step(by) {
    const selected = DaliViews.parse(location.hash);
    const list = album(), i = list.findIndex(frame => frame.id === selected.spot && frame.light === (selected.light || ''));
    const next = list[(i + by + list.length) % list.length];
    replace(url(activePage, next.id, true, next.light));
  }

  document.addEventListener('click', e => {
    const link = e.target.closest('.field-enlarge, [data-lab-plate]');
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    labOpener = link.hasAttribute('data-lab-plate') ? link : null;
    history.pushState({fieldPlate:true, fromLab:!!labOpener}, '', link.hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  viewer.querySelector('[data-close-plate]').onclick = close;
  viewer.addEventListener('cancel', e => { e.preventDefault(); close(); });
  viewer.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(Number(b.dataset.step)));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
  });
  window.addEventListener('savedchange', e => {
    if (activePage && e.detail.city === activePage) {
      if (activeSpot) markSaved(activePage, activeSpot);
      else {
        // Do not replace a live canvas when a bookmark changes in another tab.
        const host=section(activePage);
        for(const card of host.querySelectorAll('.field-card')){
          const id=DaliViews.parse(card.hash).spot, meta=card.querySelector('.field-card-meta');
          meta.querySelector('.field-card-saved')?.remove();
          if(TravelSaved.get(activePage).has(id))meta.insertAdjacentHTML('beforeend','<span class="field-card-saved">已收藏</span>');
        }
      }
    }
  });
  window.addEventListener('destinationchange', sync);
})();
