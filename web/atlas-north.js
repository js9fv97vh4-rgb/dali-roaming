/* Nujiang terrain-layer prototype (V2 Appendix B) and Yuxi lake/fossil study. */
(() => {
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allPlaces = station => window.stationPlaces ? window.stationPlaces(station) : station.places;

  /* -----------------------------------------------------------------------
   * 怒江样稿：四档有序地形观察（江面 / 半山 / 林带 / 山脊）
   * - 取消无依据的精确海拔数字，取消滚屏抢选档
   * - 原生范围控件 + 点选 + 方向键共用唯一状态，拖动时标线连续移动，跨档才换图文
   * - 图片异步解码带递增序号防乱序，加载中不混用上一张图与下一张署名，失败可重试
   * ----------------------------------------------------------------------- */
  function ridgeDiagram() {
    return `<div class="an-diagram" role="img" aria-label="高黎贡山山脊与垭口等高线示意，当前档位尚无实拍照片">
      <svg viewBox="0 0 960 600" aria-hidden="true">
        <defs>
          <linearGradient id="an-diag-sky" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a2c32"/><stop offset="60%" stop-color="#2c4449"/><stop offset="100%" stop-color="#172528"/>
          </linearGradient>
        </defs>
        <rect width="960" height="600" fill="url(#an-diag-sky)"/>
        <g fill="none" stroke="#d8cdb6" stroke-opacity=".22" stroke-width="1.2">
          <path d="M0 490 Q240 430 480 465 T960 440"/>
          <path d="M0 430 Q220 355 470 405 T960 365"/>
          <path d="M0 365 Q230 280 480 345 T960 295"/>
          <path d="M0 300 Q245 200 480 285 T960 225"/>
        </g>
        <path d="M0 245 Q175 145 340 215 Q435 268 485 272 Q540 268 640 205 Q800 120 960 190" fill="none" stroke="#f0d9a3" stroke-width="2.6"/>
        <path d="M485 272 Q465 345 505 415 T470 570" fill="none" stroke="#f0d9a3" stroke-width="2" stroke-dasharray="6 6" opacity=".82"/>
        <circle cx="485" cy="272" r="6" fill="#f0d9a3"/>
        <g fill="#f0e7d4" font-size="14" font-family="sans-serif" letter-spacing="2">
          <text x="110" y="160">高黎贡山脊线（示意）</text>
          <text x="506" y="276" fill="#f7df9f">垭口 · 马帮旧驿道方向</text>
          <text x="690" y="148">雪线与分水岭（示意）</text>
        </g>
      </svg>
      <p class="an-diagram-note">线稿示意 · 高海拔山脊与垭口尚无可靠实拍原图，此处仅标出分水岭与马帮翻山方向</p>
    </div>`;
  }

  function canyon(host, station, signal) {
    const byId = Object.fromEntries(allPlaces(station).map(p => [p.id, p]));
    const tiers = [
      {
        key: 'river', label: '江面', kind: '分地实拍',
        spot: byId['bingzhongluo'] || station.places[0],
        extraSpot: byId['first-bend'],
        place: '贡山 · 丙中洛石门关 / 怒江第一湾',
        title: '看江水绕出的那片田',
        body: '先从谷底的水面看起。石门关两岸峭壁把怒江收成一道窄门，江水穿过之后在第一湾兜出半圆，弯道内侧留下一片可以种田落脚的台地。',
        credit: '云南广电 · 丙中洛资料',
        href: 'https://yngd.yn.gov.cn/html/2024/yyzjyndsh_1028/3004888.html',
        pos: '50% 56%'
      },
      {
        key: 'slope', label: '半山', kind: '分地实拍',
        spot: byId['laomudeng'] || station.places[1],
        place: '福贡 · 匹河老姆登村',
        title: '再往山上找，屋顶从哪里出现',
        body: '离开江岸往上走，碧罗雪山在怒江东岸伸出一块相对平缓的台坡。老姆登村的屋顶顺着坡地一层层错落排开，上面是密林与山脊，下面是深谷。',
        credit: '云南宣传网 · 老姆登',
        href: 'https://www.ynxc.gov.cn/uploadfile/s61/2024/0419/20240419094859727.pdf#page=4',
        pos: '50% 52%'
      },
      {
        key: 'forest', label: '林带', kind: '分地实拍（航拍）',
        spot: byId['gongshan-canyon'] || station.places[0],
        place: '贡山 · 怒江贡山段大峡谷',
        title: '绿林与云带包住 V 形陡坡',
        body: '把视角再抬高到峡谷中上部。高黎贡山与碧罗雪山在两岸陡然收束，茂密林带一直铺向云雾深处，公路与桥梁只占谷底极窄的一线。',
        credit: '维基百科 · 怒江大峡谷',
        href: 'https://zh.wikipedia.org/wiki/%E6%80%92%E6%B1%9F%E5%A4%A7%E5%B3%A1%E8%B0%B7',
        pos: '50% 42%'
      },
      {
        key: 'ridge', label: '山脊', kind: '线稿示意 · 待补实拍',
        spot: null,
        extraSpot: byId['dulongjiang'],
        place: '高黎贡山 · 分水岭与旧驿道',
        title: '翻过凹下去的那道垭口',
        body: '继续向上便是高黎贡山脊线。通往独龙江的旧马帮驿道要借着山脊凹陷的垭口翻越，线的两侧，水分别流向怒江与独龙江两道深谷。',
        credit: '人民网 · 马帮驿道',
        href: 'https://yn.people.com.cn/n2/2025/0411/c378439-41192850.html'
      }
    ];

    host.innerHTML = `<section class="an-section an-canyon" aria-labelledby="an-nj-title">
      <header>
        <small>NUJIANG　/　04 TERRAIN LAYERS</small>
        <h2 id="an-nj-title">从江面望向半山</h2>
        <p>看江水绕出的那片田。再往山上找，屋顶从哪里开始出现？点选四档或拖动下方标线，沿怒江峡谷由低到高切换观察层次。</p>
      </header>
      <div class="an-canyon-layout">
        <div class="an-stage-col">
          <div class="an-illustration an-photo-stage" data-state="loading">
            <div class="an-stage-media"></div>
            <div class="an-stage-placeholder" hidden>
              <span class="an-placeholder-title"></span>
              <small>正在载入实景影像…</small>
            </div>
            <div class="an-stage-error" hidden></div>
            <div class="an-scrim" aria-hidden="true"></div>
            <div class="an-elev-hud" aria-hidden="true">
              <span class="an-tier-tag"></span>
              <span class="an-elev-place"></span>
            </div>
            <span class="an-kind">地形示意 · 各处照片分地拍摄</span>
          </div>

          <div class="an-control-bar">
            <nav aria-label="按地形层次定位">
              ${tiers.map((t, i) => `<button type="button" data-alt="${i}" aria-pressed="${i === 0}">${t.label}</button>`).join('')}
            </nav>
            <div class="an-slider-wrap">
              <label for="an-nj-range">拖动下方的线，或按方向键换一处看</label>
              <div class="an-track-box">
                <span class="an-track-line" aria-hidden="true"><i class="an-track-marker"></i></span>
                <input id="an-nj-range" type="range" min="0" max="300" step="1" value="0" aria-label="峡谷观察层次">
              </div>
              <div class="an-track-ticks" aria-hidden="true">
                ${tiers.map(t => `<span>${t.label}</span>`).join('')}
              </div>
            </div>
          </div>
          <p class="an-photo-byline" aria-live="polite"></p>
        </div>

        <div class="an-read-col">
          <article class="an-active-card" aria-live="polite" aria-atomic="true">
            <small class="an-card-kicker"></small>
            <h3 class="an-card-title"></h3>
            <p class="an-card-body"></p>
            <div class="an-article-links"></div>
          </article>
          <aside class="an-tier-index" aria-label="四档地形摘要">
            <small>地形层次说明 · 不标无实测依据的精确米数</small>
            <ol>
              ${tiers.map((t, i) => `<li data-tier-item="${i}"><strong>0${i + 1} ${t.label}</strong><span>${esc(t.place)} · ${esc(t.kind)}</span></li>`).join('')}
            </ol>
          </aside>
        </div>
      </div>
    </section>`;

    const get = q => host.querySelector(q);
    const all = q => [...host.querySelectorAll(q)];
    const stage = get('.an-photo-stage');
    const mediaHost = get('.an-stage-media');
    const placeholder = get('.an-stage-placeholder');
    const placeholderTitle = get('.an-placeholder-title');
    const errBox = get('.an-stage-error');
    const buttons = all('nav button');
    const range = get('#an-nj-range');
    const marker = get('.an-track-marker');
    const tierItems = all('[data-tier-item]');
    const byline = get('.an-photo-byline');
    const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let currentTier = -1;
    let loadSeq = 0;

    function updateMarker(raw) {
      const pct = Math.max(0, Math.min(100, (raw / 300) * 100));
      marker.style.left = pct.toFixed(2) + '%';
    }

    function renderCopy(tier, idx) {
      get('.an-tier-tag').textContent = `0${idx + 1} · ${tier.label}`;
      get('.an-elev-place').textContent = tier.place;
      get('.an-kind').textContent = tier.spot ? '地形示意 · 各处照片分地拍摄' : '地形示意 · 山脊待补实拍';
      get('.an-card-kicker').textContent = `0${idx + 1} / 0${tiers.length}　·　${tier.place}`;
      get('.an-card-title').textContent = tier.title;
      get('.an-card-body').textContent = tier.body;

      const links = [];
      if (tier.spot) links.push(`<a data-lab-plate href="#nujiang?spot=${esc(tier.spot.id)}&amp;view=plate">看${esc(tier.spot.name)}全幅 ↗</a>`);
      if (tier.extraSpot) links.push(`<a href="#nujiang?spot=${esc(tier.extraSpot.id)}">读${esc(tier.extraSpot.name)} ↗</a>`);
      links.push(`<a target="_blank" rel="noopener noreferrer" href="${esc(tier.href)}">${esc(tier.credit)} ↗</a>`);
      get('.an-article-links').innerHTML = links.join('');

      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === idx)));
      tierItems.forEach((li, j) => li.classList.toggle('is-active', j === idx));
      range.setAttribute('aria-valuetext', `${tier.label} · ${tier.place}`);
    }

    function prefetchNeighbor(idx) {
      for (const n of [idx - 1, idx + 1]) {
        const spot = tiers[n]?.spot;
        if (spot) {
          const warm = new Image();
          warm.src = spot.photo.src;
        }
      }
    }

    function loadMedia(idx) {
      const seq = ++loadSeq;
      const tier = tiers[idx];
      errBox.hidden = true;
      errBox.replaceChildren();

      if (!tier.spot) {
        placeholder.hidden = true;
        stage.dataset.state = 'ready';
        mediaHost.innerHTML = ridgeDiagram();
        byline.textContent = '线稿示意 · 高海拔山脊实拍待补；可点击右侧“读独龙江藤桥”查看相关章节。';
        return;
      }

      const photo = tier.spot.photo;
      // Clear previous photo immediately so an old photo never sits above a new photo's credit.
      mediaHost.replaceChildren();
      placeholderTitle.textContent = tier.spot.name + ' · ' + tier.label;
      placeholder.hidden = false;
      stage.dataset.state = 'loading';
      byline.innerHTML = `${esc(tier.spot.name)}（实拍载入中） · ${MediaCredits.credit(photo)}`;

      const img = document.createElement('img');
      img.className = 'an-stage-img';
      img.alt = photo.caption;
      img.style.objectPosition = tier.pos || '50% 50%';
      img.decoding = 'async';
      img.src = photo.src;

      const commit = () => {
        if (seq !== loadSeq || signal.aborted) return;
        placeholder.hidden = true;
        errBox.hidden = true;
        errBox.replaceChildren();
        stage.dataset.state = 'ready';
        mediaHost.replaceChildren(img);
        if (!reduced()) {
          requestAnimationFrame(() => { if (seq === loadSeq) img.classList.add('is-shown'); });
        } else {
          img.classList.add('is-shown');
        }
        byline.innerHTML = `${esc(tier.spot.name)}（分地实拍） · ${MediaCredits.credit(photo)}`;
        prefetchNeighbor(idx);
      };

      const fail = () => {
        if (seq !== loadSeq || signal.aborted) return;
        placeholder.hidden = true;
        mediaHost.replaceChildren();
        errBox.innerHTML = '<p>这张照片暂时打不开，可先读文字或重试。</p><button type="button" class="an-retry">重新加载照片</button>';
        errBox.querySelector('.an-retry').addEventListener('click', () => loadMedia(idx), { once: true, signal });
        errBox.hidden = false;
        stage.dataset.state = 'error';
        byline.innerHTML = `${esc(tier.spot.name)} · ${MediaCredits.credit(photo)}`;
      };

      if (img.complete && img.naturalWidth > 0) {
        commit();
      } else {
        img.addEventListener('error', fail, { once: true, signal });
        if (typeof img.decode === 'function') {
          img.decode().then(commit, fail);
        } else {
          img.addEventListener('load', commit, { once: true, signal });
        }
      }
    }

    function selectTier(idx, syncRange = true) {
      const clamped = Math.max(0, Math.min(tiers.length - 1, idx));
      if (syncRange) {
        const val = clamped * 100;
        range.value = String(val);
        updateMarker(val);
      }
      if (clamped === currentTier) return;
      currentTier = clamped;
      renderCopy(tiers[clamped], clamped);
      loadMedia(clamped);
    }

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => selectTier(i, true), { signal });
      btn.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? tiers.length - 1 : (i + (e.key === 'ArrowLeft' ? -1 : 1) + tiers.length) % tiers.length;
        buttons[next].focus({ preventScroll: true });
        selectTier(next, true);
      }, { signal });
    });

    range.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const forward = event.key === 'ArrowRight' || event.key === 'ArrowUp';
      selectTier(currentTier + (forward ? 1 : -1));
    }, { signal });

    range.addEventListener('input', () => {
      const raw = Number(range.value);
      updateMarker(raw);
      const nextTier = Math.round(raw / 100);
      if (nextTier !== currentTier) selectTier(nextTier, false);
    }, { signal });

    signal.addEventListener('abort', () => { loadSeq++; });
    selectTier(0, true);
  }

  // Only the vertical scale represents measured lake data. The basin is illustrative.
  const lakeMax = 158.9, lakeMean = 95.2;
  function depthZone(d) {
    if (d === 0) return '水面 · 向下拖动探头';
    if (d === lakeMax) return '比平均水深多 63.7 米';
    const delta = Math.round((d - lakeMean) * 10) / 10;
    return delta === 0 ? '距最深处还有 63.7 米' : `比平均水深${delta > 0 ? '深' : '浅'} ${Math.abs(delta).toFixed(1)} 米`;
  }

  function lakeSection(){
    const ticks = [0, 25, 50, 75, lakeMean, 125, lakeMax];
    return `<div class="an-water">
      <img class="yx-basin" src="assets/shanshui/fuxian-depth.webp" width="1448" height="1086" alt="湖泊剖面示意，水面在群山下方，探头沿测深线垂直下探，直至湖底" draggable="false">
      <div class="yx-column">
        <div class="yx-cable" aria-hidden="true"></div>
        <svg class="yx-float" viewBox="0 0 100 42" aria-hidden="true">
          <path d="M40 31L94 12V39M56 32L70 21" fill="none" stroke="#62432a" stroke-width="2.5"/>
          <path d="M40 30L94 11V39" fill="none" stroke="#ffdb88" stroke-width="1.4"/>
          <circle cx="94" cy="12" r="3" fill="#e9b455" stroke="#563d2c"/>
          <path d="M34 35V3" stroke="#263936" stroke-width="2.5"/>
          <path d="M35 3l19 5-19 5Z" fill="#c13d21" stroke="#7d311d"/>
          <path d="M24 32l4-13h12l4 13" fill="#efac41" stroke="#553d26" stroke-width="1.4"/>
          <path d="M27 25h14" stroke="#fff7d8" stroke-width="4"/>
          <path d="M7 31h54l-7 8H14Z" fill="#b93e21" stroke="#452d22" stroke-width="1.6"/>
          <path d="M10 33h48" stroke="#f4cc7d" stroke-width="2"/>
          <path d="M2 39h64" stroke="#f3f3d9" stroke-width="1.4"/>
        </svg>
        <ol class="an-depth-scale" aria-hidden="true">
          ${ticks.map(n => `<li style="top:${n/lakeMax*100}%" data-meters="${n}">${n} m</li>`).join('')}
        </ol>
        <div class="yx-mean" aria-hidden="true" style="top:${lakeMean/lakeMax*100}%"><span>平均水深</span></div>
        <div class="yx-sensor" aria-hidden="true">
          <div class="yx-light"></div>
          <div class="yx-sounder"></div>
          <span class="an-probe-tag"></span>
        </div>
        <input type="range" id="yx-depth" aria-label="测深探头，向下增加深度" aria-orientation="vertical" aria-describedby="yx-instructions" min="0" max="${lakeMax}" step=".1" value="0">
        <div class="yx-grip" aria-hidden="true"></div>
      </div>
    </div>`;
  }

  function lake(host, station, signal) {
    const views = [
      ['fuxian-lake', '抚仙湖', 47, 33],
      ['luchong', '禄充', 27, 51],
      ['gushan', '孤山岛', 47, 77],
      ['chengjiang', '澄江化石地', 54, 8]
    ].map(([id,label,x,y]) => ({spot:station.places.find(p=>p.id===id),label,x,y}));
    const fossil = views[3].spot;
    const note = DaliViews.format({page:'stories',story:'notes',step:NOTE_REGIONS.indexOf('yuxi')});

    host.innerHTML = `<section class="an-section an-lake" aria-labelledby="an-yx-title">
      <header>
        <div><small>YUXI　/　DEPTH &amp; TIME</small>
        <h2 id="an-yx-title">湖水有多深，古海有多远？</h2></div>
        <p>点选图上的地名，沿湖看三处风景，<br>再去北面的帽天山找一找古海的痕迹。</p>
      </header>
      <div class="an-board">
        <div class="yx-atlas">
          <div class="yx-map" role="group" aria-label="抚仙湖四景方位示意，点选地名切换照片" aria-describedby="yx-legend">
            <img class="yx-shore" src="assets/shanshui/fuxian-lake.webp" width="1254" height="1254" alt="抚仙湖山水示意图，西岸是禄充的村落和渔船，孤山岛在南部水面，澄江化石地在湖北面">
            <span class="yx-inscription" aria-hidden="true">抚仙湖图</span>
            ${views.map(({spot,label,x,y},i)=>`<button type="button" class="yx-pin" data-lake-view="${i}" style="left:${x}%;top:${y}%" aria-label="${esc(spot.name)}" aria-pressed="${i===0}"><span>${label}</span></button>`).join('')}
          </div>
          <div id="yx-legend"><span><b>● 当前所选</b>　○ 可选地点</span>北向上 · AI 绘制示意图</div>
          <div class="yx-caption" aria-live="polite" aria-atomic="true">
            <small></small><h3></h3><p></p>
          </div>
          <div class="yx-actions">
            <a class="yx-read"></a>
            <button type="button" class="yx-save"></button>
            <button type="button" class="yx-see">测湖深 ↓</button>
          </div>
        </div>
        <div class="an-desk" tabindex="-1">
          <nav aria-label="选择地点和年代">
            <button type="button" aria-pressed="true">抚仙湖 · 测水深</button>
            <button type="button" aria-pressed="false">寒武纪 · 帽天山</button>
          </nav>
          <div class="an-illustration an-lake-stage">
            ${lakeSection()}
            <div class="an-fossil" hidden>
              <img class="an-fossil-photo" decoding="async" alt="">
              <div class="an-fossil-light" aria-hidden="true"></div>
              <span class="an-kind">化石实拍 · 斜光模拟</span>
              <div class="an-stage-error" role="status" hidden>
                <p></p><button class="an-retry" type="button">重新加载照片</button>
              </div>
            </div>
          </div>
          <div class="an-dive">
            <div class="yx-reading">
              <div><output for="yx-depth" aria-live="off"></output><span class="an-zone"></span></div>
              <button type="button" class="yx-descend"><span>开始下潜</span></button>
            </div>
            <div class="an-stops" role="group" aria-label="快速选择水深">
              <button type="button">水面 <b>0 m</b></button>
              <button type="button">平均水深 <b>95.2 m</b></button>
              <button type="button">最深处 <b>158.9 m</b></button>
            </div>
            <p id="yx-instructions">在水里点一下，或上下拖动金色探头。也可以用方向键微调。</p>
            <div class="yx-section-note">AI 绘制的全湖示意剖面，水下景物与光照为艺术想象。<a href="${esc(views[0].spot.source)}" target="_blank" rel="noopener noreferrer">湖深数据 ↗</a></div>
            <a class="an-lake-orig" data-lab-plate><img class="an-lake-photo" alt=""><span></span></a>
          </div>
          <div class="an-past" hidden>
            <strong>约 5.18 亿年前</strong>
            <p>今天的帽天山一带曾是浅海。照片里这条细弧，是澄江化石地世界自然遗产博物馆展出的海生蠕虫 <em>Mafangscolex sinensis</em> 留下的轮廓。</p>
            <p>轻触照片或移动指针，借侧光观察节片。也可以聚焦下方按钮，用方向键移动光源。</p>
            <button type="button" class="an-fossil-zoom" aria-pressed="false">放大细看节片</button>
            <div class="an-article-links">
              <a data-lab-plate href="#yuxi?spot=chengjiang&amp;view=plate">看化石全幅 ↗</a>
              <a href="${esc(fossil.source)}" target="_blank" rel="noopener noreferrer">云南省林草局 · 化石地资料 ↗</a>
            </div>
          </div>
          <div class="an-photo-byline"></div>
          <button class="yx-back" type="button">↑ 回到湖畔地图</button>
        </div>
      </div>
      <div class="yx-notes">
        <h3>从湖面到岩层</h3>
        <ol>
          <li><b>今天 · 湖面</b>在禄充找一排顺着岸线转弯的小船，再到孤山岛，看远山与小岛之间的一线水色。</li>
          <li><b>今天 · 展柜</b>把目光移到湖以北的澄江。页岩上一个小小的弯钩，勾出了远古动物的身体。</li>
          <li><b>约 5.18 亿年前 · 浅海</b>那时这里生活着海洋动物。想象这片古海，要看岩层里留下的化石，湖水的深浅给不出答案。</li>
        </ol>
        <a href="${note}">读地理短笺《抚仙湖的蓝》 ↗</a>
      </div>
      <div class="an-more">再看一座湖　<a href="#erhai">大理 · 洱海 ↗</a><a href="#lijiang?spot=lugu">丽江 · 泸沽湖 ↗</a></div>
    </section>`;

    const get = q => host.querySelector(q);
    const pins = [...host.querySelectorAll('.yx-pin')];
    const eras = [...host.querySelectorAll('nav button')];
    const stops = [...host.querySelectorAll('.an-stops button')];
    const levels = [0, lakeMean, lakeMax];
    const water = get('.an-water'), rock = get('.an-fossil');
    const range = get('#yx-depth'), zoom = get('.an-fossil-zoom');
    const save = get('.yx-save'), read = get('.yx-read');
    const retry = get('.an-retry'), overlay = get('.an-stage-error');
    const column = get('.yx-column'), play = get('.yx-descend');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const tag = get('.an-probe-tag'), meter = get('output'), zone = get('.an-zone');
    let frame = 0, pointer = null;
    let selected, lastLake = 0;

    // The drawing and cover are independent from the controls and chapter links.
    function watchImage(img,parent,description){
      const button=document.createElement('button');
      button.className='yx-retry';
      button.type='button';
      button.hidden=true;
      parent.append(button);
      function check(){
        const failed=img.complete && !img.naturalWidth;
        button.hidden=!failed;
        img.style.visibility=failed?'hidden':'';
        if(failed)button.textContent=description+'未载入，点此重试';
      }
      button.addEventListener('click',()=>{
        button.hidden=true;
        img.src=img.getAttribute('src');
      },{signal});
      img.addEventListener('error',check,{signal});
      img.addEventListener('load',check,{signal});
      check();
    }
    const hero=host.parentElement.querySelector('.fx-hero');
    const cover=hero.querySelector('img');
    hero.style.backgroundImage='url("'+views[0].spot.photo.thumb+'")';
    watchImage(cover,hero.querySelector('.fx-hero-actions'),'封面');
    watchImage(get('.yx-shore'),get('#yx-legend'),'示意图');
    watchImage(get('.yx-basin'),get('.an-dive'),'湖泊剖面');
    watchImage(get('.an-lake-photo'),get('.an-dive'),'湖畔实拍');

    function updateSaved(){
      const on = TravelSaved.get('yuxi').has(selected.id);
      save.setAttribute('aria-pressed', String(on));
      save.textContent = on ? '✓ 已收藏' : '＋ 收藏';
      save.setAttribute('aria-label', (on ? '取消收藏' : '收藏') + selected.name);
    }

    // The range changes continuously. Only commit the final value to browser history.
    function remember(){
      const depth = selected === fossil ? undefined : Number(range.value);
      const zoomed = selected === fossil && rock.classList.contains('is-zoomed');
      const state = {page:'yuxi', depth, zoom:zoomed};
      read.href = DaliViews.format({...state,spot:selected.id});
      const hash = DaliViews.format({...state,explore:true,focus:selected.id});
      if(location.hash==='#yuxi')history.pushState(null,'',hash);
      else if(location.hash !== hash)history.replaceState(history.state,'',hash);
    }

    function depth(value){
      range.value = value;
      const d = Number(range.value);
      const words = depthZone(d);
      meter.textContent = tag.textContent = d.toFixed(1) + ' m';
      range.setAttribute('aria-valuetext', d.toFixed(1) + ' 米，' + words);
      water.style.setProperty('--depth', d/lakeMax*100+'%');
      water.classList.toggle('at-surface',d===0);
      zone.textContent = words;
      stops.forEach((b,i)=>b.setAttribute('aria-pressed',String(d===levels[i])));
      if(!frame)play.querySelector('span').textContent = d===lakeMax ? '回到水面' :
        reduced.matches ? '逐段下潜' : d===0 ? '开始下潜' : '继续下潜';
    }

    function pause(){
      cancelAnimationFrame(frame);
      frame = 0;
      play.classList.remove('playing');
      water.classList.remove('playing');
    }

    function setDepth(d){
      pause();
      depth(d);
      remember();
    }

    function toggleDive(){
      const from = Number(range.value);
      if(frame)return setDepth(from);
      if(from===lakeMax)return setDepth(0);
      if(reduced.matches)return setDepth([25,50,75,lakeMean,125,lakeMax].find(n=>n>from));
      const start = performance.now();
      function advance(now){
        const d = from + Math.max(0,now-start)*0.014;
        if(d>=lakeMax)return setDepth(lakeMax);
        depth(d);
        frame = requestAnimationFrame(advance);
      }
      play.classList.add('playing');
      water.classList.add('playing');
      play.querySelector('span').textContent = '暂停下潜';
      frame = requestAnimationFrame(advance);
    }

    // Map client coordinates to the painted water column, excluding sky and sediment.
    function probeAt(e){
      const box = column.getBoundingClientRect();
      const value = (e.clientY-box.top)*lakeMax/box.height;
      const tick = e.target.closest('[data-meters]');
      depth(tick ? Number(tick.dataset.meters) : Math.max(0,Math.min(lakeMax,value)));
    }
    water.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0)return;
      // Keep ordinary vertical page scrolling available on either side of the probe.
      if(e.pointerType==='touch' && !e.target.closest('.yx-grip,.an-depth-scale'))return;
      e.preventDefault();
      pause();
      pointer = e.pointerId;
      range.focus({preventScroll:true});
      water.setPointerCapture(pointer);
      probeAt(e);
    },{signal});
    water.addEventListener('click',e=>{
      if(e.pointerType==='touch' && !e.target.closest('.yx-grip,.an-depth-scale') && e.target!==water){
        pause();probeAt(e);remember();
      }
      range.focus({preventScroll:true});
    },{signal});
    water.addEventListener('pointermove',e=>{
      if(e.pointerId===pointer)probeAt(e);
    },{signal});
    water.addEventListener('lostpointercapture',e=>{
      if(e.pointerId!==pointer)return;
      pointer=null;
      remember();
    },{signal});
    play.addEventListener('click',toggleDive,{signal});
    signal.addEventListener('abort',pause,{once:true});
    function stopDive(){
      if(frame)setDepth(range.value);
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDive();},{signal});
    reduced.addEventListener('change',()=>{stopDive();depth(range.value);},{signal});
    host.addEventListener('click',e=>{
      if(e.target.closest('a'))stopDive();
    },{capture:true,signal});

    function showFossil(){
      const img = get('.an-fossil-photo');
      const {photo} = fossil;
      const ready = () => {
        if(selected.photo !== photo)return;
        overlay.hidden = !!img.naturalWidth;
        retry.hidden = false;
        get('.an-stage-error p').textContent = photo.caption + ' · 照片暂时无法显示';
      };
      img.onload = img.onerror = ready;
      overlay.hidden = false;
      retry.hidden = true;
      get('.an-stage-error p').textContent = '正在载入 · ' + photo.caption;
      img.alt = photo.caption;
      img.src = photo.src;
      if(img.complete)ready();
    }

    function magnify(on){
      rock.classList.toggle('is-zoomed',on);
      zoom.setAttribute('aria-pressed',String(on));
      zoom.textContent = on ? '恢复全幅视野' : '放大细看节片';
    }

    function select(i){
      const spot = views[i].spot;
      const past = spot === fossil;
      if(!past)lastLake = i;
      pins.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      eras.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===Number(past))));
      get('.an-dive').hidden = water.hidden = past;
      get('.an-past').hidden = rock.hidden = !past;
      get('.yx-see').textContent = past ? '看化石 ↓' : '测湖深 ↓';
      if(!past){
        get('.an-lake-orig').href = DaliViews.format({page:'yuxi',spot:spot.id,modal:'plate'});
        get('.an-lake-orig span').textContent = '看' + spot.name + '实拍原幅 ↗';
        const img = get('.an-lake-photo');
        img.alt = spot.photo.caption;
        if(selected!==spot)img.src = spot.photo.thumb;
      }
      get('.yx-caption small').textContent = '0' + (i+1) + '　/　' + spot.area;
      get('.yx-caption h3').textContent = spot.title;
      get('.yx-caption p').textContent = spot.look;
      get('.an-photo-byline').innerHTML = MediaCredits.credit(spot.photo);
      read.textContent = '读' + spot.name + ' ↗';
      if(selected !== spot){
        selected = spot;
        if(past)showFossil();
      }
      updateSaved();
    }

    function sync(view){
      const i = views.findIndex(v=>v.spot.id===view.focus);
      pause();
      magnify(!!view.zoom);
      depth(view.depth || 0);
      select(Math.max(0,i));
      read.href = DaliViews.format({page:'yuxi',spot:selected.id,depth:view.depth,zoom:view.zoom});
    }

    function choose(i){
      pause();depth(range.value);select(i);remember();
    }
    pins.forEach((b,i)=>b.addEventListener('click',()=>choose(i),{signal}));
    eras.forEach((b,i)=>b.addEventListener('click',()=>choose(i?3:lastLake),{signal}));
    range.addEventListener('input',()=>{pause();depth(range.value);},{signal});
    range.addEventListener('change',remember,{signal});
    range.addEventListener('keydown',e=>{
      const delta={ArrowDown:1,ArrowUp:-1,ArrowLeft:-1,ArrowRight:1,PageDown:10,PageUp:-10}[e.key];
      if(!delta)return;
      e.preventDefault();
      setDepth(Number(range.value)+delta*(e.shiftKey?0.1:1));
    },{signal});
    stops.forEach((b,i)=>b.addEventListener('click',()=>setDepth(levels[i]),{signal}));
    const light = e => {
      const box = rock.getBoundingClientRect();
      rock.style.setProperty('--an-lx', (e.clientX-box.left)/box.width*100+'%');
      rock.style.setProperty('--an-ly', (e.clientY-box.top)/box.height*100+'%');
    };
    rock.addEventListener('pointerdown',light,{signal});
    rock.addEventListener('pointermove',light,{signal});
    zoom.addEventListener('keydown',e=>{
      const step={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];
      if(!step)return;
      e.preventDefault();
      ['--an-lx','--an-ly'].forEach((axis,i)=>{
        const value=parseFloat(rock.style.getPropertyValue(axis)||'50%');
        rock.style.setProperty(axis,Math.max(0,Math.min(100,value+step[i]))+'%');
      });
    },{signal});
    zoom.addEventListener('click',()=>{magnify(!rock.classList.contains('is-zoomed'));remember();},{signal});
    retry.addEventListener('click', showFossil,{signal});
    save.addEventListener('click',()=>TravelSaved.toggle('yuxi',selected.id),{signal});
    window.addEventListener('savedchange',e=>{if(e.detail.city==='yuxi')updateSaved();},{signal});
    get('.yx-see').addEventListener('click',()=>{
      get('.an-desk').scrollIntoView({block:'start'});
      get('.an-desk').focus({preventScroll:true});
    },{signal});
    get('.yx-back').addEventListener('click',()=>{
      pins[views.findIndex(v=>v.spot===selected)].focus({preventScroll:true});
      host.scrollIntoView({block:'start'});
    },{signal});
    if(!DaliViews.parse(location.hash).explore)sync({});
    return sync;
  }

  window.mountNorth = (host, page, station, signal) => (page === 'nujiang' ? canyon : lake)(host, station, signal);
})();
