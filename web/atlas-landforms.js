/* Four local field studies: calibrated photography, honest simulation labels, and locked anchors. */
(() => {
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const citation = (label, url) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const creditLine = (label, photo) => `<div><strong>${esc(label)}</strong> · ${MediaCredits.credit(photo)}</div>`;
  const byId = station => Object.fromEntries(station.places.map(p => [p.id, p]));
  const shotLabel = photo => photo.shotDate ? '摄于 ' + photo.shotDate : '拍摄日期未注明';

  /* -----------------------------------------------------------------------
   * 文山：远近对照（双实拍左右分界滑杆，标明两端地点与拍摄日期）
   * ----------------------------------------------------------------------- */
  function lakeViews(station) {
    const map = byId(station);
    const near = map['lotus-water'] || station.places[2];
    const far = map['qinglongshan'] || station.places[0];
    return {
      mode: 'diptych',
      title: '水边的两种尺度', tag: 'PUZHEHEI  /  NEAR AND FAR',
      hint: '左右拖动分界线，在青龙山远景与荷塘近景之间换个距离；拖至两端可看完整单图。', start: 1,
      caption: `远近对照 · 左：${far.name}（${shotLabel(far.photo)}） / 右：${near.name}（${shotLabel(near.photo)}）`,
      sources: [[far.name, far.source], [near.name, near.source]],
      credits: `<details class="lf-credit"><summary>两幅影像的署名与许可</summary>${creditLine(far.name, far.photo)}${creditLine(near.name, near.photo)}</details>`,
      entries: [
        ['远望', '湖岸的曲线', '从青龙山望出去，雾把远山一层层推开。沿着山脚寻找湖水，它时而绕过峰林，时而贴近村庄。'],
        ['对照', '从一座山，到一片叶', '沿左图的湖岸看过去，再把目光移向右图的荷叶。水一样弯弯绕绕，藏身的缝隙却变小了。'],
        ['近看', '绿叶间的留白', '一张荷叶挡住另一张，粉白花瓣从绿里探出头来。放低视线，试试还能找到多少水面。']
      ],
      plate: `<div class="lf-diptych">
        <img src="${esc(near.photo.src)}" alt="${esc(near.photo.caption)}" loading="lazy" decoding="async">
        <img src="${esc(far.photo.src)}" alt="${esc(far.photo.caption)}" loading="lazy" decoding="async">
        <span class="lf-side-tag lf-side-left" aria-hidden="true">远 · ${esc(far.name)}</span>
        <span class="lf-side-tag lf-side-right" aria-hidden="true">近 · ${esc(near.name)}</span>
        <span aria-hidden="true" class="lf-join"><b>‹　›</b></span>
        <input type="range" aria-label="青龙山远景所占宽度" min="0" max="100" value="50">
      </div>`
    };
  }

  /* -----------------------------------------------------------------------
   * 曲靖：拨开雾，先看见哪块田？（单张罗平峰丛原片 + 近田/远山分层晨雾模拟）
   * ----------------------------------------------------------------------- */
  function canolaStudy(station) {
    const map = byId(station);
    const peaks = map['luoping-peaks'] || station.places[1];
    return {
      mode: 'mist',
      spot: peaks,
      title: '拨雾看峰田', tag: 'LUOPING  /  MIST & KARST FIELDS',
      hint: '拖动滑杆或点选四档，在罗平峰丛原片上拨开晨雾；拉到尽头露出完整原图。', start: 2,
      caption: `晨雾模拟 · 底图为罗平峰丛实拍（${shotLabel(peaks.photo)}），田埂与山体保持原位`,
      sources: [
        ['罗平花讯', 'https://www.qj.gov.cn/html/2025/xqdt2_0306/272190.html'],
        ['油菜的生育期', 'https://nyt.hubei.gov.cn/bmdt/yw/ywdt/sycbgs/201910/t20191029_111270.shtml']
      ],
      credits: `<details class="lf-credit"><summary>底图实拍署名与拍摄日期</summary>${creditLine(peaks.name + '（' + shotLabel(peaks.photo) + '）', peaks.photo)}</details>`,
      entries: [
        ['浓雾', '远山先退进白雾', '清晨的雾压在喀斯特盆地里，只隐约透出近处几条田埂。此时先记住地面的色块走向。', '罗平油菜花期通常在二至三月；此处照片实拍于 ' + (peaks.photo.shotDate || '春季') + '，雾层为模拟效果。'],
        ['露田', '黄绿田块先亮出来', '雾气从低处散开，前景黄绿相间的油菜田一块块浮现。红土与花田之间的田埂把盆地划出清晰网格。', '多依河与九龙瀑布群的实景请分别回到对应章节查看。'],
        ['见峰', '深青孤峰浮出田面', '中景与远景的喀斯特孤峰逐一显出锥形轮廓，像停在金色海面上的岛屿，明暗层次开始拉开。', '拖动滑杆继续向右，可完全收起模拟雾层。'],
        ['原片', '雾尽，峰田一览无余', '模拟雾层全部退去，露出未经遮挡的罗平峰丛原片。从近处田垄一路望到天际雾山，画面保持原位。', '底图：' + peaks.name + ' · ' + peaks.photo.author + '（' + shotLabel(peaks.photo) + '）']
      ],
      plate: `<div class="lf-mist-stage" style="--lf-clear:0.67">
        <img src="${esc(peaks.photo.src)}" alt="${esc(peaks.photo.caption)}" decoding="async">
        <div class="lf-mist-far" aria-hidden="true"></div>
        <div class="lf-mist-near" aria-hidden="true"></div>
        <span class="lf-plate-badge" aria-hidden="true"></span>
        <span class="lf-plate-place" aria-hidden="true">罗平峰丛 · ${esc(shotLabel(peaks.photo))}</span>
      </div>`
    };
  }

  /* -----------------------------------------------------------------------
   * 楚雄：细看土林纹理（照片与归一化锚点共用同一 1280:714 无裁切变换层，文字标签在独立层）
   * ----------------------------------------------------------------------- */
  function earthStudy(station) {
    const map = byId(station);
    const wumao = map['wumao-forest'] || station.places[0];
    // Normalized coordinates on the 1280x714 original photo of Wumao Earth Forest
    const points = [
      { x: 34.5, y: 49.0, label: '水平沉积层理', zoom: 1.00 },
      { x: 41.5, y: 46.0, label: '坡面竖向冲沟', zoom: 1.32 },
      { x: 61.5, y: 34.0, label: '斜阳深切脊壁', zoom: 1.50 },
      { x: 68.5, y: 20.0, label: '柱顶铁质硬层', zoom: 1.62 }
    ];
    return {
      mode: 'earth',
      spot: wumao,
      points,
      title: '细看土林纹理', tag: 'YUANMOU  /  EARTH PILLARS',
      hint: '拖动滑杆或点选四处观察点，在元谋物茂土林原片上往返全景与局部纹理。', start: 0,
      caption: `元谋物茂土林实拍（${shotLabel(wumao.photo)}）· 单幅斜阳照局部纹理观察，非多时段实拍`,
      sources: [
        ['元谋盆地冲沟研究', 'https://www.sciengine.com/doi/pdf/538F8434B8804F48979AB9F2CB3B78B7'],
        ['土柱与铁质层', 'https://www.xakpw.com/single/19339']
      ],
      credits: `<details class="lf-credit"><summary>实拍影像的署名与许可</summary>${creditLine(wumao.name + '（' + shotLabel(wumao.photo) + '）', wumao.photo)}</details>`,
      entries: [
        ['全景', '先看横向沉积色带', '回到完整原幅看元谋物茂土林。河湖沉积留下的粗细砂砾与黏土，在受光岩壁上铺出一道道横向明暗色带。', '拖动滑杆向右侧推近，观察点始终锁定原图同一位置。'],
        ['冲沟', '顺着竖向沟槽往下看', '放大中左坡面，可以看见雨水沿松散砂土切出的细密竖沟。沟槽之间原本相连的土壁，正被水流一道道分开。', '土林漫长的演化年代需要地质剖面另作说明，此处仅观察现存地表纹理。'],
        ['脊壁', '斜阳拉出明暗深影', '镜头推向中右高崖。低角度夕阳打在迎光面上，把每一条深沟与狭窄土脊的凹凸层次照得清清楚楚。', '可在起点、中点与终点之间往返对照同一道沟槽。'],
        ['顶盖', '抬头找柱顶的红褐硬层', '细看土林最上方偏红褐色的厚重顶帽。较坚硬的铁质胶结层能减缓雨水直冲，替下方松软砂土撑出一把“伞”。', '物茂土林以外，浪巴铺土林与楚雄彝绣影像待后续补片。']
      ],
      plate: `<div class="lf-earth-stage">
        <div class="lf-earth-camera">
          <img class="lf-earth-img" src="${esc(wumao.photo.src)}" alt="${esc(wumao.photo.caption)}" decoding="async">
          ${points.map((pt, i) => `<span class="lf-anchor" data-lf-anchor="${i}" style="left:${pt.x}%;top:${pt.y}%" aria-hidden="true"></span>`).join('')}
        </div>
        <div class="lf-earth-overlay" aria-hidden="true">
          <span class="lf-leader-line"></span>
          <span class="lf-callout-box"></span>
        </div>
        <span class="lf-plate-badge" aria-hidden="true"></span>
      </div>`
    };
  }

  /* -----------------------------------------------------------------------
   * 昭通：黑颈鹤越冬月历（行为月份与照片实拍日期严格分列，物种参考图实名标注）
   * ----------------------------------------------------------------------- */
  function craneStudy(station) {
    const map = byId(station);
    const species = station.speciesPhoto;
    const frames = [
      {
        photo: map['jigongshan'].photo, place: map['jigongshan'].name,
        pos: '50% 45%', obsBadge: '11 月观察｜乌蒙深谷抵境',
        metaBadge: `地点实拍 · ${map['jigongshan'].name} · ${shotLabel(map['jigongshan'].photo)}`
      },
      {
        photo: map['black-necked-crane'].photo, place: map['black-necked-crane'].name,
        pos: '50% 56%', obsBadge: '12 月观察｜草甸集群觅食',
        metaBadge: `地点实拍 · ${map['black-necked-crane'].name} · ${shotLabel(map['black-necked-crane'].photo)}`
      },
      {
        photo: species || map['black-necked-crane'].photo, place: '黑颈鹤（Grus nigricollis）物种参考图',
        pos: '62% 38%', obsBadge: '1 月观察｜看颈部羽色与红冠',
        metaBadge: species ? `物种参考图 · ${shotLabel(species)} · ${species.author}` : `地点实拍 · ${shotLabel(map['black-necked-crane'].photo)}`
      },
      {
        photo: species || map['dahaizi'].photo, place: '黑颈鹤（Grus nigricollis）物种参考图',
        pos: '56% 46%', obsBadge: '2 月观察｜昂首警觉与低头觅食',
        metaBadge: species ? `物种参考图 · ${shotLabel(species)} · ${species.author}` : `地点实拍 · ${shotLabel(map['dahaizi'].photo)}`
      },
      {
        photo: map['dahaizi'].photo, place: map['dahaizi'].name,
        pos: '50% 35%', obsBadge: '3 月观察｜大海子水湾准备北归',
        metaBadge: `地点实拍 · ${map['dahaizi'].name} · ${shotLabel(map['dahaizi'].photo)}`
      }
    ];
    const uniquePhotos = [];
    const seen = new Set();
    for (const f of frames) {
      if (!seen.has(f.photo.src)) { seen.add(f.photo.src); uniquePhotos.push(f); }
    }
    return {
      mode: 'frames',
      frames,
      title: '黑颈鹤越冬月历', tag: 'DASHANBAO  /  WINTERING CRANES',
      hint: '选一个月份读高原湿地行为笔记；下方单独列出每幅影像的实际拍摄日期与来源。', start: 1,
      caption: '越冬行为月历与摄影日期分列 · 抵达和离开日期每年随气候变化',
      sources: [
        ['迁徙记录', 'https://www.forestry.gov.cn/c/www/dzwzbh/507705.jhtml'],
        ['大山包湿地', 'https://lcj.yn.gov.cn/special/2025/0725/6905.html'],
        ['观鸟礼仪', 'https://yllhj.beijing.gov.cn/ztxx/anz/anzxd/202604/t20260416_4584764.shtml']
      ],
      credits: `<details class="lf-credit"><summary>所涉实拍影像的署名与拍摄日期</summary>${uniquePhotos.map(f => creditLine(f.place + '（' + shotLabel(f.photo) + '）', f.photo)).join('')}</details>`,
      entries: [
        ['11 月', '飞来', '从十月下旬起，黑颈鹤越过乌蒙山深谷陆续抵达大山包。日光照进鸡公山两壁之间的深谷，高原草甸迎来远道而来的越冬鹤群。', '只在开放区域远观，别跟着落地的鹤群走进草甸。'],
        ['12 月', '低头觅食', '十二月的跳墩河水库草甸已经枯黄，越冬水鸟与鹤群散在开阔草坡上觅食。草甸、浅水湾和田地，都是它们冬季生活的场所。', '隔着一段距离用望远镜观察，别用食物把它们引来。'],
        ['1 月', '辨认黑颈与红冠', '高寒冬季草木稀疏，近距离观察黑颈鹤（物种参考图）：墨黑长颈与尾羽映衬洁白身躯，头顶露出一小点暗红，在冬色里格外醒目。', '收起闪光灯和无人机，给休息中的鸟留一片安静。'],
        ['2 月', '一只低头，一只守望', '冬季尾声常见双鹤结伴活动——一只低头啄食草根，另一只始终昂首警戒，留意远处有没有另一声清越的鹤鸣回应。', '听自然的声音，别播放鸟鸣录音招引它们。'],
        ['3 月', '北归', '三月的大海子水湾湛蓝开阔，越冬黑颈鹤在浅滩聚集并分批起飞，沿着高原航线返回北方繁殖地。', '目送它们起飞，别靠近、驱赶或追拍。']
      ]
    };
  }

  function buildFramesPlate(frames) {
    return `<div class="lf-stage">
      ${frames.map((f, i) => `<figure class="lf-frame" data-lf-frame="${i}">
        <img src="${esc(f.photo.src)}" alt="${esc(f.photo.caption)}" style="object-position:${f.pos}" loading="lazy" decoding="async">
      </figure>`).join('')}
      <div class="lf-stage-scrim" aria-hidden="true"></div>
      <span class="lf-plate-badge" aria-hidden="true"></span>
    </div>
    <p class="lf-photo-caption" aria-live="polite"></p>`;
  }

  window.mountLandforms = (host, page, station, signal) => {
    const builder = {
      wenshan: lakeViews,
      qujing: canolaStudy,
      chuxiong: earthStudy,
      zhaotong: craneStudy
    }[page];
    if (!builder) return;
    const data = builder(station);
    const lake = data.mode === 'diptych';
    const earth = data.mode === 'earth';
    const mist = data.mode === 'mist';
    const hasSlider = earth || mist;
    const plateMarkup = data.plate || buildFramesPlate(data.frames);
    const { title, hint, entries } = data;

    host.innerHTML = `<section class="lf-study lf-${page}" aria-labelledby="lf-${page}-title">
      <header><div><small>${data.tag}</small><h2 id="lf-${page}-title">${title}</h2></div><p>${hint}</p></header>
      <div class="lf-spread">
        <div class="lf-plate">${plateMarkup}</div>
        <div class="lf-editor">
          ${hasSlider ? `<input type="range" min="0" max="100" value="${Math.round(data.start / (entries.length - 1) * 100)}" aria-label="${mist ? '拨开晨雾比例' : '土林局部放大进度'}">` : ''}
          <div class="lf-buttons" role="group" aria-label="${title}">
            ${entries.map(([name]) => `<button type="button">${name}</button>`).join('')}
          </div>
          <div class="lf-copy" aria-live="polite" aria-atomic="true">
            <small class="lf-count"></small>
            <h3></h3><p></p><p class="lf-tip" hidden></p>
          </div>
        </div>
      </div>
      <footer><span>${data.caption}</span><span>${data.sources.map(([label, url]) => citation(label, url)).join('')}</span></footer>
      ${data.credits || ''}
    </section>`;

    const find = q => host.querySelector(q);
    const buttons = Array.from(host.querySelectorAll('.lf-buttons button'));
    const input = find('input'), plate = find('.lf-plate');
    let current = -1;

    function updateEarthCamera(fraction, index) {
      const pts = data.points;
      const seg = fraction * (pts.length - 1);
      const lo = Math.min(pts.length - 1, Math.floor(seg));
      const hi = Math.min(pts.length - 1, lo + 1);
      const localT = seg - lo;
      const lerp = (a, b) => a + (b - a) * localT;
      const fx = lerp(pts[lo].x, pts[hi].x);
      const fy = lerp(pts[lo].y, pts[hi].y);
      const scale = lerp(pts[lo].zoom, pts[hi].zoom);

      // Compute bounded translation in container % so the image always fills the frame
      const rawTx = 50 - fx * scale;
      const rawTy = 50 - fy * scale;
      const tx = Math.max(100 - 100 * scale, Math.min(0, rawTx));
      const ty = Math.max(100 - 100 * scale, Math.min(0, rawTy));

      const camera = find('.lf-earth-camera');
      camera.style.transform = `translate(${tx.toFixed(3)}%, ${ty.toFixed(3)}%) scale(${scale.toFixed(4)})`;

      // Highlight active anchor inside the shared camera layer
      const anchors = host.querySelectorAll('.lf-anchor');
      anchors.forEach((a, i) => a.classList.toggle('is-active', i === index));

      // Place independent label box + pixel-exact leader line linked to the transformed anchor
      const pt = pts[index];
      const vx = pt.x * scale + tx;
      const vy = pt.y * scale + ty;
      const box = find('.lf-callout-box');
      const line = find('.lf-leader-line');
      const stageRect = find('.lf-earth-stage').getBoundingClientRect();
      const sw = stageRect.width || 720;
      const sh = stageRect.height || (sw * 714 / 1280);
      const labelLeft = vx > 58 ? Math.max(8, vx - 26) : Math.min(72, vx + 10);
      const labelTop = vy > 66 ? Math.max(12, vy - 18) : Math.min(76, vy + 14);
      box.textContent = pt.label;
      box.style.left = labelLeft.toFixed(2) + '%';
      box.style.top = labelTop.toFixed(2) + '%';

      const dxPx = ((labelLeft - vx) / 100) * sw;
      const dyPx = ((labelTop - vy) / 100) * sh;
      const distPx = Math.hypot(dxPx, dyPx);
      const angle = Math.atan2(dyPx, dxPx) * (180 / Math.PI);
      line.style.left = vx.toFixed(2) + '%';
      line.style.top = vy.toFixed(2) + '%';
      line.style.width = distPx.toFixed(1) + 'px';
      line.style.transform = `rotate(${angle.toFixed(2)}deg)`;

      find('.lf-plate-badge').textContent = `实拍局部观察 · ${pt.label}（${scale.toFixed(2)}×）`;
    }

    function update(index, fraction = index / (entries.length - 1)) {
      if (lake) {
        const pct = Math.round(fraction * 100);
        plate.style.setProperty('--lf-share', pct + '%');
        find('.lf-join').hidden = pct === 100 || pct === 0;
        find('.lf-side-left').hidden = pct === 0;
        find('.lf-side-right').hidden = pct === 100;
        input.value = pct;
        input.setAttribute('aria-valuetext', `远望 ${pct}%，近看 ${100 - pct}%`);
      } else if (mist) {
        const pct = Math.round(fraction * 100);
        const stage = find('.lf-mist-stage');
        stage.style.setProperty('--lf-clear', fraction.toFixed(4));
        find('.lf-plate-badge').textContent = pct === 100 ? '雾尽 · 露出罗平峰丛原片' : `晨雾模拟 · 能见度 ${pct}%`;
        input.value = pct;
        input.setAttribute('aria-valuetext', `${entries[index][0]}，晨雾模拟能见度 ${pct}%`);
      } else if (earth) {
        const pct = Math.round(fraction * 100);
        updateEarthCamera(fraction, index);
        input.value = pct;
        input.setAttribute('aria-valuetext', entries[index][0] + '，局部观察 ' + pct + '%');
      } else if (current !== index) {
        const f = data.frames[index];
        host.querySelectorAll('.lf-frame').forEach((el, i) => {
          el.classList.toggle('is-active', i === index);
          el.setAttribute('aria-hidden', String(i !== index));
        });
        find('.lf-plate-badge').textContent = f.obsBadge;
        find('.lf-photo-caption').textContent = f.metaBadge;
      }
      if (current === index) return;
      current = index;
      const [label, heading, copy, tip] = entries[index];
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
      find('.lf-count').textContent = `0${index + 1}　/　0${entries.length}　　 ${label}`;
      find('h3').textContent = heading;
      find('.lf-copy p').textContent = copy;
      find('.lf-tip').hidden = !tip;
      if (tip) find('.lf-tip').textContent = tip;
    }

    const choose = i => update(i, lake ? 1 - i / 2 : i / (entries.length - 1));
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => choose(index), { signal });
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const n = buttons.length;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : (index + (event.key === 'ArrowLeft' ? -1 : 1) + n) % n;
        buttons[next].focus({ preventScroll: true }); choose(next);
      }, { signal });
    });
    input?.addEventListener('input', () => {
      const t = Number(input.value) / 100;
      const nearest = Math.round(t * (entries.length - 1));
      const nextIdx = lake ? (t === 1 ? 0 : t === 0 ? 2 : 1)
        : mist && t < 1 ? Math.min(nearest, entries.length - 2) : nearest;
      update(nextIdx, t);
    }, { signal });
    if (earth) {
      window.addEventListener('resize', () => {
        if (current >= 0) updateEarthCamera(Number(input.value) / 100, current);
      }, { passive: true, signal });
    }
    choose(data.start);
  };
})();
