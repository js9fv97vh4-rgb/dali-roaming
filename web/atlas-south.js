/* The tea station uses an original illustration. The Mangshi lens samples the local photographs. */
(() => {
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = i => String(i + 1).padStart(2, '0');
  const steps = [
    {name:'萎凋',title:'叶梗也会低下头',note:'把凤庆的大叶种鲜叶摊开。水分慢慢散去，原本挺直的叶梗软下来，叶片也就经得起下一道揉捻。',color:'#547443'},
    {name:'揉捻',title:'平展的叶子卷成条',note:'手掌带着叶片回旋，叶身渐渐收紧。揉捻让一部分细胞破裂，茶汁渗到叶面，为接下来的氧化创造条件。',color:'#455026'},
    {name:'发酵',title:'绿色里透出一点红',note:'制茶人说的“发酵”，在这里指叶片里的酶促氧化。摊开一小撮茶，看青绿转向微红，有的还带着菜花黄。',color:'#a34e28'},
    {name:'干燥',title:'茶条收紧，甜香留下',note:'烘焙带走多余水分，芽头上的金毫在深色茶条间显了出来。现在可以注水，看看白瓷盏边缘的那一圈金色。',color:'#42271d'}
  ];
  const leaf = `<g id="ys-leaf">
    <path fill="currentColor" d="M-51 1Q-39-13-29-14L-29-16L-21-16L-22-18L-11-17L-13-19L-2-17L-3-19L7-16L6-18L17-14L16-16L26-11L25-13Q38-7 52-3Q37 2 29 7L30 5L21 11L22 9L12 14L13 12L4 16L5 14L-5 18L-4 16L-16 18L-15 16L-26 16L-25 14Q-41 12-51 1Z"/>
    <path fill="#152c1a" opacity=".26" d="M-51 1Q1 7 52-3Q-12 35-51 1Z"/>
    <g fill="none" stroke="#eee9a6" opacity=".58" stroke-linecap="round">
      <path stroke-width="1.35" d="M-61-1Q-7 7 52-3"/>
      <path stroke-width=".8" d="M-37 2Q-33-6-23-12M-26 3Q-19-9-10-14M-12 3Q-6-9 5-14M1 2Q8-8 17-11M16 1Q20-5 29-8M-32 3Q-24 10-15 14M-19 3Q-10 12 0 13M-5 3Q4 10 14 11M9 2Q16 7 24 7"/>
    </g>
  </g>`;
  // Stable spirals and a fixed palette keep the samples in place when stages are revisited.
  function sample(step) {
    const palettes = [
      ['#345331','#618342','#4e6c39','#869a46','#709351'],
      ['#495226','#6d7139','#3c4827','#2d4324','#758243'],
      ['#a35227','#7e3218','#83502d','#b17c37','#633c25'],
      ['#35231d','#50362a','#251a17','#332520','#bc7a30']
    ];
    const count = [26,124,124,191][step];
    return Array.from({length:count},(_,index)=>{
      const i = count-index, angle = i*2.4, distance = Math.sqrt(i/count)*(step===0?101:103);
      const x = Math.round(distance*Math.sin(angle)), y = Math.round(distance*Math.cos(angle));
      const size = .61+(i*13%11)/26;
      const transform = `translate(${x} ${y}) rotate(${(i*113+i*i*19)%360}) scale(${size.toFixed(2)})`;
      const color = palettes[step][i%5];
      if(step===0)return `<use href="#ys-leaf" transform="${transform}" color="${color}"/>`;
      const bend = (i%5)*4-5;
      const shape = `M-39 6 Q-33 1 -30 1 Q-13 ${-9-bend} 3 -4 C10 0 20 5 37 -5 Q20 11 2 6 Q-14 ${-bend} -39 6Z`;
      return `<g transform="${transform} scale(1 ${step===3 ? .55 : 1})">
        <path d="${shape}" fill="#351703" stroke="#513622" opacity=".54" transform="translate(1 2)"/>
        <path d="${shape}" fill="${color}" stroke="#2c1b0e" stroke-opacity=".3"/>
        <path d="M-34 4 Q-13 ${-6-bend} 1 -1T32 -1" stroke="#f7e8a9" stroke-width="1.5" fill="none" opacity=".48"/>
      </g>`;
    }).join('');
  }

  function teaTable(){
    return `<svg viewBox="0 0 640 384" aria-hidden="true" class="ys-table">
      <defs>
        ${leaf}
        <pattern id="ys-wicker" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <rect width="16" height="16" fill="#af7944"/>
          <path d="M3 0V16M11 0V16" stroke="#d4a86b" stroke-width="6"/>
          <path d="M0 4H8M8 12H16" stroke="#f2cc92" stroke-width="6"/>
          <path d="M0 2H8M8 10H16" stroke="#fff0c2"/>
        </pattern>
        <radialGradient id="ys-rim"><stop stop-color="#f8df9e" stop-opacity=".15" offset=".65"/><stop stop-color="#6c3312" stop-opacity=".7" offset="1"/></radialGradient>
        <linearGradient id="ys-china" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fbfcf3"/><stop offset=".5" stop-color="#e7e6d8"/><stop offset="1" stop-color="#b8c5bd"/></linearGradient>
        <radialGradient id="ys-cup" cx=".69" cy=".62" r=".72"><stop stop-color="#fffef7"/><stop offset=".5" stop-color="#fcfcf0"/><stop offset="1" stop-color="#b8bcae"/></radialGradient>
        <radialGradient id="ys-liquor" cx=".46" cy=".43" r=".6"><stop stop-color="#6a1c06"/><stop offset=".48" stop-color="#992e08"/><stop offset=".81" stop-color="#cc540e"/><stop offset="1" stop-color="#ffbd41"/></radialGradient>
        <filter id="ys-shade" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <g fill="#301602" opacity=".29" filter="url(#ys-shade)">
        <circle cx="203" cy="207" r="168"/><circle cx="502" cy="249" r="107"/>
      </g>
      <g transform="translate(194 192)">
        <circle r="169" fill="#855324"/><circle r="161" fill="url(#ys-wicker)"/>
        <circle r="161" fill="url(#ys-rim)"/>
        <circle r="161" fill="none" stroke="#d59b51" stroke-width="14"/>
        <circle r="161" fill="none" stroke="#8e5a2e" stroke-width="14" stroke-dasharray="2 9"/>
        <circle r="161" fill="none" stroke="#f5d490" stroke-width="12" stroke-dasharray="1 10" stroke-dashoffset="2"/>
        <circle r="154" fill="none" stroke="#efca89" stroke-width="2"/>
        <g data-ys-leaves></g>
      </g>
      <g transform="translate(490 235)">
        <circle r="107" fill="url(#ys-china)" stroke="#e6e2d1" stroke-width="2"/>
        <circle r="100" fill="none" stroke="#9ea79c"/><circle r="96" fill="none" stroke="#b7bcb3"/>
        <circle cx="4" cy="8" r="83" fill="#695038" filter="url(#ys-shade)" opacity=".42"/>
        <circle r="85" fill="url(#ys-cup)" stroke="#fffef7" stroke-width="6"/>
        <circle r="80" fill="none" stroke="#d5d7c8"/>
        <g class="ys-liquor">
          <circle r="73" fill="url(#ys-liquor)" stroke="#fba420" stroke-width="3"/>
          <path d="M-52-38Q-31-70 8-63L7-57Q-32-62-52-38" fill="#ffefd1" opacity=".7"/>
          <path d="M56 27Q45 53 15 61" stroke="#ffd782" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <circle class="ys-ripple" r="69" stroke="#ffe197" fill="none" stroke-width="2"/>
        </g>
      </g>
      <g transform="translate(499 91)">
        <path d="M-99 19Q-20-5 95-27" fill="none" stroke="#686132" stroke-width="4"/>
        <use href="#ys-leaf" color="#385435" transform="translate(-4 -23) rotate(-50) scale(1.1 .9)"/>
        <use href="#ys-leaf" color="#456b42" transform="translate(20 9) rotate(17) scale(1.33 1.15)"/>
        <use href="#ys-leaf" color="#739346" transform="translate(69 -27) rotate(-22) scale(.78 .55)"/>
      </g>
    </svg>`;
  }

  function tea(host,signal){
    host.innerHTML=`<section class="ys-exhibit ys-tea" aria-labelledby="ys-tea-title">
      <header><div><small>FENGQING　/　DIANHONG</small><h2 id="ys-tea-title">一叶滇红</h2></div>
      <p>轻点四道工序，看看叶子怎样变成一盏茶。</p></header>
      <div class="ys-press">
        <figure>${teaTable()}<figcaption>凤庆 · 制茶示意图</figcaption></figure>
        <div class="ys-column">
          <div class="ys-steps" role="group" aria-label="选择制茶工序">
            ${steps.map((s,i)=>`<button type="button" data-ys-step="${i}" style="--ys-swatch:${s.color}"><span>${number(i)}</span>${s.name}</button>`).join('')}
          </div>
          <div class="ys-description" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
          <button type="button" class="ys-advance"></button>
        </div>
      </div>
      <footer><a href="#lincang?spot=dianhong-museum">看凤庆的三筒手揉机 ↗</a><a href="https://www.ihchina.cn/project_details/14619/" target="_blank" rel="noopener noreferrer">工艺资料 · 中国非遗网 ↗</a></footer>
    </section>`;
    const buttons = host.querySelectorAll('[data-ys-step]');
    const advance = host.querySelector('.ys-advance');
    const leaves = host.querySelector('[data-ys-leaves]');
    const table = host.querySelector('.ys-table');
    let state=-1;
    function setStep(n){
      const poured=n===4, i=Math.min(n,3);
      if(Math.min(state,3)!==i)leaves.innerHTML=sample(i);
      state=n;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      table.classList.toggle('ys-poured',poured);
      host.querySelector('.ys-description h3').textContent=poured?'盏沿一圈金':steps[i].title;
      host.querySelector('.ys-description p').textContent=poured?'茶汤在盏心显得深，到了浅浅的杯沿，光透过去，颜色就亮了。回看竹筛里那一把茶，深褐与金黄都还在。':steps[i].note;
      advance.textContent=poured?'再看一次 ↺':i===3?'注水开汤 →':'下一步 · '+steps[i+1].name+' →';
    }
    buttons.forEach((button,i)=>button.addEventListener('click',()=>setStep(i),{signal}));
    advance.addEventListener('click',()=>setStep((state+1)%5),{signal});
    setStep(0);
  }

  // Keep the original photo uncut. Both layers share the exact image bounds so
  // the magnifier remains aligned on portrait and landscape plates after resize.
  function mangshi(host,station,signal) {
    const places=station.places;
    // The 2013 silver pagoda photograph shows the structure during construction.
    const focus={
      'golden-pagoda':[.27,.63,'看台阶两边。顺着金色的长身往下找，在梯脚，它忽然展开成了一面扇形。'],
      'silver-pagoda':[.49,.32,'2013 年的施工影像。沿塔尖往下看，白色收在高处，下面几层还露着一排排灰色的柱子。'],
      'tree-pagoda':[.53,.58,'从树冠往下，沿着树根最密的地方，找一找砖石的轮廓。'],
      'mangshi-night':[.53,.83,'把镜头移到行人脚下。天光是蓝的，店铺里透出暖黄，两种颜色一起落在路面上。']
    };
    host.innerHTML=`<section class="ys-exhibit ys-mangshi" aria-labelledby="ys-dh-title">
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
          <div class="ys-film" role="group" aria-label="切换芒市影像">${places.map(({name,photo},i)=>`<button type="button" data-ys-step="${i}" aria-label="查看${esc(name)}">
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
    const q=selector=>host.querySelector(selector);
    const buttons=host.querySelectorAll('[data-ys-step]');
    const camera=q('.ys-camera'),glass=q('.ys-glass'),toggle=q('.ys-lens');
    const original=q('.ys-original'),detail=q('.ys-detail');
    let x=.5,y=.5;
    function position(a,b){
      x=Math.max(0,Math.min(a,1));y=Math.max(0,Math.min(b,1));
      glass.style.setProperty('--ys-x',x*100+'%');
      glass.style.setProperty('--ys-y',y*100+'%');
    }
    function setLens(open){
      glass.hidden=!open;
      toggle.setAttribute('aria-pressed',String(open));
      camera.setAttribute('aria-pressed',String(open));
      toggle.textContent=open?'收起放大镜':'开启放大镜';
    }
    function move(e){
      const box=camera.getBoundingClientRect();
      position((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
    }
    function choose(i){
      const p=places[i];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      const [cx,cy,hint]=focus[p.id]||[.5,.5,p.look];
      setLens(false);position(cx,cy);
      q('.ys-empty').hidden=true;
      camera.hidden=false;toggle.disabled=false;
      camera.setAttribute('aria-label',p.photo.caption+'，局部放大');
      original.alt=p.photo.caption;original.src=p.photo.src;detail.src=p.photo.src;
      q('.ys-serial').textContent=number(i)+' / '+String(places.length).padStart(2,'0')+'　·　'+p.area;
      q('.ys-detail-copy h3').textContent=p.name;
      q('.ys-detail-copy p').textContent=hint;
      q('.ys-plate').href='#dehong?spot='+p.id+'&view=plate';
      q('.ys-byline').innerHTML=MediaCredits.credit(p.photo);
      q('.ys-source').href=p.source;
    }
    original.addEventListener('error',()=>{
      camera.hidden=true;toggle.disabled=true;q('.ys-empty').hidden=false;setLens(false);
    },{signal});
    buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i),{signal}));
    toggle.addEventListener('click',()=>setLens(glass.hidden),{signal});
    camera.addEventListener('click',e=>{
      if(e.detail===0){setLens(glass.hidden);return;}
      move(e);setLens(true);
    },{signal});
    camera.addEventListener('pointermove',e=>{if(!glass.hidden)move(e);},{signal});
    const delta={ArrowLeft:[-.06,0],ArrowRight:[.06,0],ArrowUp:[0,-.06],ArrowDown:[0,.06]};
    host.addEventListener('keydown',e=>{
      if(e.key==='Escape'){setLens(false);return;}
      if(![camera,toggle].includes(e.target)||!Object.hasOwn(delta,e.key)||e.metaKey||e.ctrlKey||e.altKey)return;
      e.preventDefault();
      const [dx,dy]=delta[e.key];
      position(x+dx,y+dy);setLens(true);
    },{signal});
    choose(0);
  }
  window.mountSouth=(host,page,station,signal)=>{
    if(page==='lincang')tea(host,signal);
    if(page==='dehong')mangshi(host,station,signal);
  };
})();
