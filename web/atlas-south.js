/* Southern field studies: honest craft-diagram vs documentary-photo separation (Lincang) & calibrated Mangshi lens (Dehong). */
(() => {
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = i => String(i + 1).padStart(2, '0');
  const allPlaces = station => window.stationPlaces ? window.stationPlaces(station) : station.places;

  /* -----------------------------------------------------------------------
   * 临沧：一叶滇红
   * - 老厂区航拍讲地点，三筒手揉机只配“揉捻”实拍
   * - 萎凋、发酵、干燥用清晰色标与形态示意（标“工序示意”）
   * - 注水开汤保留 .ys-poured，标“茶汤示意 · 待补实拍”
   * ----------------------------------------------------------------------- */
  const steps = [
    {
      name: '萎凋', kind: '工序示意',
      title: '叶梗也会低下头',
      note: '凤庆大叶种鲜叶采回后先摊青萎凋。水分慢慢散去，原本挺直的叶梗软下来，色泽由亮绿微转柔暗，叶片才经得起下一道揉捻。',
      color: '#547443',
      swatches: [['#678c49', '鲜叶采青'], ['#547443', '失水转柔'], ['#486237', '叶梗软化']],
      visual: 'wither',
      metrics: ['含水率约 75% → 62%', '目标：叶脉柔韧不断'],
      caption: '工序示意 · 鲜叶萎凋色阶与失水变化（地点参照：凤庆老茶厂）'
    },
    {
      name: '揉捻', kind: '博物馆实拍',
      title: '平展的叶子卷成条',
      note: '走进凤庆滇红茶博物馆，看冯绍裘当年设计改良的三筒式手揉机。木筒回旋带动叶片收紧成条，部分细胞破裂、茶汁渗出叶面，为接下来的氧化创造条件。',
      color: '#455026',
      visual: 'photo',
      placeId: 'dianhong-museum',
      caption: '实拍 · 凤庆滇红茶博物馆陈列的三筒式手揉机'
    },
    {
      name: '发酵', kind: '工序示意',
      title: '绿色里透出一点红',
      note: '制茶人说的“发酵”，在这里指叶片里的酶促氧化。茶坯静置在温润环境中，青绿逐层转向菜花黄与铜红，花果甜香开始聚拢。',
      color: '#a34e28',
      swatches: [['#566931', '揉捻青坯'], ['#c49d39', '泛菜花黄'], ['#a34e28', '铜红氧化']],
      visual: 'ferment',
      metrics: ['酶促氧化 · 温润静置', '目标：青草气退、铜红初显'],
      caption: '工序示意 · 叶片氧化变色样本（待补同批茶叶连续实拍）'
    },
    {
      name: '干燥', kind: '工序示意',
      title: '茶条收紧，甜香留下',
      note: '烘焙带走多余水分并终止氧化，条索乌润紧结，芽头上的金毫在深褐茶条间显了出来。现在可以注水，看看盏沿那一圈金色示意。',
      color: '#42271d',
      swatches: [['#4d2e20', '初烘定香'], ['#35221a', '紧结乌润'], ['#d39638', '芽头金毫']],
      visual: 'dry',
      metrics: ['烘焙终止氧化 · 含水率 < 6%', '目标：深褐条索映金毫'],
      caption: '工序示意 · 烘焙成茶与金毫色标（地点参照：凤庆茶厂旧址）'
    }
  ];

  function swatchBoard(step, refSpot) {
    return `<div class="ys-schematic ys-schematic-${step.visual}" role="img" aria-label="${esc(step.name)}工序颜色与形态示意">
      <div class="ys-sch-top">
        <span class="ys-sch-badge">${esc(step.kind)}</span>
        <span class="ys-sch-metric">${esc(step.metrics[0])}</span>
      </div>
      <div class="ys-swatches">
        ${step.swatches.map(([hex, label], i) => `<div class="ys-swatch" style="--sw:${hex}">
          <span class="ys-swatch-chip"></span>
          <strong>0${i + 1}</strong>
          <small>${esc(label)}</small>
        </div>`).join('')}
      </div>
      <div class="ys-sch-foot">
        <p>${esc(step.metrics[1])}</p>
        ${refSpot ? `<a class="ys-ref-thumb" href="#lincang?spot=${esc(refSpot.id)}">
          <img src="${esc(refSpot.photo.thumb)}" alt="" decoding="async">
          <span>地点实拍 · ${esc(refSpot.name)} ↗</span>
        </a>` : ''}
      </div>
    </div>`;
  }

  function tea(host, station, signal) {
    const byId = Object.fromEntries(allPlaces(station).map(p => [p.id, p]));
    const factory = byId['fengqing-tea'] || station.places[0];
    const museum = byId['dianhong-museum'] || station.places[1];

    host.innerHTML = `<section class="ys-exhibit ys-tea" aria-labelledby="ys-tea-title">
      <header>
        <div><small>FENGQING　/　DIANHONG</small><h2 id="ys-tea-title">一叶滇红</h2></div>
        <p>轻点四道工序：揉捻看凤庆博物馆实拍手揉机，萎凋、发酵、干燥与开汤以清晰色标示意，区分实拍与图解。</p>
      </header>
      <div class="ys-press">
        <figure class="ys-table">
          <div class="ys-tea-stage">
            <div class="ys-tea-board"></div>
            <div class="ys-infusion" aria-hidden="true">
              <div class="ys-cup-schematic">
                <span class="ys-gold-ring"></span>
              </div>
              <span class="ys-infusion-label">茶汤示意 · 盏心红亮，盏沿一圈金（待补实拍）</span>
            </div>
          </div>
          <figcaption></figcaption>
        </figure>
        <div class="ys-column">
          <div class="ys-steps" role="group" aria-label="选择制茶工序">
            ${steps.map((s, i) => `<button type="button" data-ys-step="${i}" style="--ys-swatch:${s.color}"><span>${number(i)}</span>${s.name}</button>`).join('')}
          </div>
          <div class="ys-description" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
          <button type="button" class="ys-advance"></button>
        </div>
      </div>
      <footer>
        <span class="ys-tea-credit">实拍来源：${esc(factory.name)} · ${MediaCredits.credit(factory.photo)}　|　${esc(museum.name)} · ${MediaCredits.credit(museum.photo)}</span>
        <span class="ys-tea-links"><a href="#lincang?spot=dianhong-museum">看凤庆的三筒手揉机 ↗</a><a href="https://www.ihchina.cn/project_details/14619/" target="_blank" rel="noopener noreferrer">工艺资料 · 中国非遗网 ↗</a></span>
      </footer>
    </section>`;

    const buttons = host.querySelectorAll('[data-ys-step]');
    const advance = host.querySelector('.ys-advance');
    const table = host.querySelector('.ys-table');
    const board = host.querySelector('.ys-tea-board');
    const caption = host.querySelector('figcaption');
    let state = -1;

    function renderBoard(i) {
      const s = steps[i];
      if (s.visual === 'photo') {
        const spot = byId[s.placeId] || museum;
        board.innerHTML = `<div class="ys-tea-photo-wrap">
          <img src="${esc(spot.photo.src)}" alt="${esc(spot.photo.caption)}" decoding="async">
          <span class="ys-sch-badge">博物馆实拍 · ${esc(spot.name)}</span>
        </div>`;
      } else {
        board.innerHTML = swatchBoard(s, i === 0 || i === 3 ? factory : null);
      }
    }

    function setStep(n) {
      const poured = n === 4, i = Math.min(n, 3);
      if (Math.min(state, 3) !== i) renderBoard(i);
      state = n;
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      table.classList.toggle('ys-poured', poured);
      caption.textContent = poured ? '茶汤示意 · 盏沿一圈金（待补同批开汤实拍）' : steps[i].caption;
      host.querySelector('.ys-description h3').textContent = poured ? '盏沿一圈金' : steps[i].title;
      host.querySelector('.ys-description p').textContent = poured
        ? '茶汤在盏心显得深红透亮，到了浅浅的杯沿，光透过去就亮出一圈金色。此幅为茶汤色带示意，凤庆老厂与手揉机实景可在对应步骤与章节查看。'
        : steps[i].note;
      advance.textContent = poured ? '再看一次 ↺' : i === 3 ? '注水开汤 →' : '下一步 · ' + steps[i + 1].name + ' →';
    }

    buttons.forEach((button, i) => button.addEventListener('click', () => setStep(i), { signal }));
    advance.addEventListener('click', () => setStep((state + 1) % 5), { signal });
    setStep(0);
  }

  /* -----------------------------------------------------------------------
   * 德宏：芒市观察镜
   * - 恢复 silver-pagoda（2013 建设中的勐焕银塔）原聚焦与说明
   * - 同时纳入延伸章 puti-temple（芒市菩提寺），保留 2× 放大镜、原幅、键盘与 Esc 退出
   * ----------------------------------------------------------------------- */
  function mangshi(host, station, signal) {
    const places = allPlaces(station);
    const focus = {
      'golden-pagoda': [.27, .63, '看台阶两边。顺着金色的长身往下找，在梯脚，它忽然展开成了一面扇形。'],
      'silver-pagoda': [.49, .32, '2013 年的施工影像。沿塔尖往下看，白色收在高处，下面几层还露着一排排灰色的柱子。'],
      'tree-pagoda': [.53, .58, '从树冠往下，沿着树根最密的地方，找一找砖石的轮廓。'],
      'mangshi-night': [.53, .83, '把镜头移到行人脚下。天光是蓝的，店铺里透出暖黄，两种颜色一起落在路面上。'],
      'puti-temple': [.50, .42, '延伸实拍：看山门中央的“菩提寺”金字匾额与三重起翘屋檐，金柱与汉式重檐在晴空下同框。']
    };
    host.innerHTML = `<section class="ys-exhibit ys-mangshi" aria-labelledby="ys-dh-title">
      <header><div><small>MANGSHI　/　IN DETAIL</small><h2 id="ys-dh-title">芒市观察镜</h2></div>
      <p>切换底片，点一下画面，把细节放大两倍。</p></header>
      <div class="ys-darkroom">
        <div class="ys-mount">
          <button class="ys-camera" type="button" aria-label="在照片上移动放大镜" aria-describedby="ys-lens-tips">
            <img class="ys-original" alt="">
            <span class="ys-glass" hidden><img class="ys-detail" alt=""></span>
          </button>
          <span class="ys-empty" hidden>此幅影像暂时无法加载，请切换底片。</span>
        </div>
        <div class="ys-column">
          <div class="ys-film" role="group" aria-label="切换芒市影像">${places.map(({ name, photo }, i) => `<button type="button" data-ys-step="${i}" aria-label="查看${esc(name)}">
            <img src="${esc(photo.thumb)}" alt="" decoding="async">
            <span>${number(i)}</span></button>`).join('')}</div>
          <div class="ys-detail-copy" aria-live="polite" aria-atomic="true">
            <small class="ys-serial"></small><h3></h3><p></p>
          </div>
          <div>
            <div class="ys-lens-controls"><button class="ys-lens" type="button" aria-pressed="false"></button>
              <a class="ys-plate">看原幅 ↗</a></div>
            <p id="ys-lens-tips">点击局部或用方向键移动镜头，按 Esc 收起。</p>
          </div>
        </div>
      </div>
      <footer><span class="ys-byline"></span><a class="ys-source" target="_blank" rel="noopener noreferrer">地方资料 ↗</a></footer>
    </section>`;
    const q = selector => host.querySelector(selector);
    const buttons = host.querySelectorAll('[data-ys-step]');
    const camera = q('.ys-camera'), glass = q('.ys-glass'), toggle = q('.ys-lens');
    const original = q('.ys-original'), detail = q('.ys-detail');
    let x = .5, y = .5;
    function position(a, b) {
      x = Math.max(0, Math.min(a, 1)); y = Math.max(0, Math.min(b, 1));
      glass.style.setProperty('--ys-x', x * 100 + '%');
      glass.style.setProperty('--ys-y', y * 100 + '%');
    }
    function setLens(open) {
      glass.hidden = !open;
      toggle.setAttribute('aria-pressed', String(open));
      camera.setAttribute('aria-pressed', String(open));
      toggle.textContent = open ? '收起放大镜' : '开启放大镜';
    }
    function move(e) {
      const box = camera.getBoundingClientRect();
      position((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
    }
    function choose(i) {
      const p = places[i];
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      const [cx, cy, hint] = focus[p.id] || [.5, .5, p.look];
      setLens(false); position(cx, cy);
      q('.ys-empty').hidden = true;
      camera.hidden = false; toggle.disabled = false;
      camera.setAttribute('aria-label', p.photo.caption + '，局部放大');
      original.alt = p.photo.caption; original.src = p.photo.src; detail.src = p.photo.src;
      q('.ys-serial').textContent = number(i) + ' / ' + String(places.length).padStart(2, '0') + '　·　' + p.area + (p.photo.shotDate ? ' · ' + p.photo.shotDate : '');
      q('.ys-detail-copy h3').textContent = p.name;
      q('.ys-detail-copy p').textContent = hint;
      q('.ys-plate').href = '#dehong?spot=' + p.id + '&view=plate';
      q('.ys-byline').innerHTML = MediaCredits.credit(p.photo);
      q('.ys-source').href = p.source;
    }
    original.addEventListener('error', () => {
      camera.hidden = true; toggle.disabled = true; q('.ys-empty').hidden = false; setLens(false);
    }, { signal });
    buttons.forEach((b, i) => b.addEventListener('click', () => choose(i), { signal }));
    toggle.addEventListener('click', () => setLens(glass.hidden), { signal });
    camera.addEventListener('click', e => {
      if (e.detail === 0) { setLens(glass.hidden); return; }
      move(e); setLens(true);
    }, { signal });
    camera.addEventListener('pointermove', e => { if (!glass.hidden) move(e); }, { signal });
    const delta = { ArrowLeft: [-.06, 0], ArrowRight: [.06, 0], ArrowUp: [0, -.06], ArrowDown: [0, .06] };
    host.addEventListener('keydown', e => {
      if (e.key === 'Escape') { setLens(false); return; }
      if (![camera, toggle].includes(e.target) || !Object.hasOwn(delta, e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      const [dx, dy] = delta[e.key];
      position(x + dx, y + dy); setLens(true);
    }, { signal });
    choose(0);
  }

  window.mountSouth = (host, page, station, signal) => {
    if (page === 'lincang') tea(host, station, signal);
    if (page === 'dehong') mangshi(host, station, signal);
  };
})();
