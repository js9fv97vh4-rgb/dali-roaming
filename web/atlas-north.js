/* Two scales of geography. The landscape and the water column are explanatory drawings. */
(() => {
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const rand=i=>Math.abs(Math.sin((i+21)*134.862)*8924)%1;
  const mountains=[
    ['4,969','独龙江乡 · 最高处','高过云的一线山脊','据《北京日报》报道，独龙江乡最高处海拔约 4,969 米。顺着山脊看，浅色的线切开天空，线的两边，水会流向不同的山谷。','北京日报 · 独龙江乡','https://xinwen.bjd.com.cn/content/s6796dcf0e4b068c68f0f0f25.html'],
    ['3,800','高黎贡山 · 南磨王山垭口','马帮要从哪里翻山','山脊向下凹了一块。通往独龙江的旧驿道就从这样的垭口穿过。马帮从东哨房翻过山，天黑前还得找到下一处宿营地。','人民网 · 马帮驿道','https://yn.people.com.cn/n2/2025/0411/c378439-41192850.html'],
    ['1,800','福贡 · 老姆登','房屋落在半山腰','换到怒江东岸，碧罗雪山伸出一段缓坡。屋顶沿坡铺开，村子上面是山脊，下面是江谷。站在这里，视线已经能平着越过屋顶了。','云南宣传网 · 老姆登','https://www.ynxc.gov.cn/uploadfile/s61/2024/0419/20240419094859727.pdf#page=4'],
    ['1,700','丙中洛 · 怒江第一湾江面','沿江水转半个身','再往北看丙中洛。江水遇到山脚，转过一个大弯。把视线留在弯道内侧，水流围出了一片可以落脚的土地。','云南省体育局 · 怒江第一湾','https://tyj.yn.gov.cn/tyzx/qzty/202301/t20230109_3415202.html']
  ];
  function ridge(seed,base,height,ink){
    function level(x){
      return base+height*(Math.sin(x/114+seed)*.61+Math.cos(x/47+seed*2)*.22+Math.sin(x/21+seed*8)*.12+Math.cos(x/7)*.04+rand(x+seed)*.07);
    }
    const edge=repeat(241,i=>i*4+','+level(i*4).toFixed(1)+' ');
    const hatching=repeat(105,i=>{
      const x=i*9,y=level(x)+8,len=rand(seed*230+i)*124;
      return `M${x} ${y}q-5 ${len*.3} -${len*.55} ${len}`;
    });
    return `<polygon points="0,710 ${edge} 960,710" fill="${ink}"/><path d="${hatching}" stroke="#172d31" fill="none" stroke-opacity=".14" stroke-width="1.1"/>`;
  }
  const forest=(start,slope,base,count)=>repeat(count,i=>{
    const x=start+rand(i+base)*290,y=base+slope*(x-start)+rand(i)*84;
    return `<use href="#an-pine" transform="translate(${x} ${y}) scale(${.36+rand(i+1)*.9})" opacity="${.48+rand(i+2)*.5}"/>`;
  });
  function mountainscape(){
    return `<svg viewBox="0 0 960 640" role="img" aria-label="从高山、垭口、村庄到江湾的四幅山水示意图">
      <defs>
        <linearGradient id="an-sky" x2="0" y2="1"><stop stop-color="#809caa"/><stop offset=".49" stop-color="#f6e7cd"/><stop offset="1" stop-color="#91aca8"/></linearGradient>
        <linearGradient id="an-mist" x2="0" y2="1"><stop stop-color="#ebeee4" stop-opacity="0"/><stop offset=".62" stop-color="#ebeee4" stop-opacity=".78"/><stop offset="1" stop-color="#ebeee4" stop-opacity="0"/></linearGradient>
        <path id="an-pine" d="M0 0v-54M0-52l-6 18 4-2-9 15 6-2-9 14 14-4 13 4-9-15 6 2-8-15 4 2Z" fill="#193c37" stroke="#193c37"/>
        <pattern id="an-grain" width="112" height="100" patternUnits="userSpaceOnUse"><path d="${repeat(470,i=>'M'+rand(i)*112+' '+rand(3*i+52)*100+'l1 1')}" stroke="#14251d" opacity=".13"/></pattern>
      </defs>
      <rect width="960" height="640" fill="url(#an-sky)"/><circle cx="752" cy="120" r="52" fill="#fff0c9"/>
      ${ridge(4,230,114,'#a8b6b6')}${ridge(10,265,113,'#81989d')}
      <rect y="165" width="960" height="220" fill="url(#an-mist)"/>
      <g class="an-layer">
        <path fill="#475d69" d="M0 390L160 282 252 317 328 221 368 236 473 98 492 137 519 116 549 185 592 197 640 277 693 258 762 327 960 293V660H0Z"/>
        <path fill="#ecede4" d="M257 315L328 221 368 236 473 98 492 137 519 116 549 185 592 197 640 277 575 228 594 267 529 211 514 170 506 231 483 173 409 275 436 204 354 291 324 255Z"/>
        <path fill="#b8c8ce" d="M473 98L492 137 519 116 549 185 592 197 640 277 563 217 514 170 506 231Z"/>
        ${ridge(6,420,104,'#37545a')}<rect y="280" width="960" height="278" fill="url(#an-mist)"/>${ridge(2,568,97,'#203e43')}
      </g>
      <g class="an-layer">
        <path d="M0 70 Q226 144 418 355L484 383 570 337Q800 230 960 68V650H0Z" fill="#405554"/>
        ${ridge(4,490,105,'#294640')}
        <path d="M478 376Q352 432 529 469T412 540T521 670" stroke="#c2aa80" stroke-width="8" fill="none"/>
        ${forest(0,.38,300,80)}${forest(687,-.55,467,100)}
        <rect y="245" width="960" height="176" fill="url(#an-mist)"/>
      </g>
      <g class="an-layer">
        ${ridge(1,306,144,'#567877')}<rect y="242" width="960" height="204" fill="url(#an-mist)"/>
        <path d="M0 572Q250 520 427 385T960 232V660H0Z" fill="#818b54"/>
        ${repeat(18,i=>`<path d="M0 ${566+i*20}Q250 ${504+i*25} 440 ${399+i*17}T995 ${235+i*15}" fill="none" stroke="#dccb8c" stroke-width="4" opacity=".56"/>`)}
        ${forest(685,-.34,331,84)}
        ${repeat(26,i=>{const x=299+rand(i)*415;return `<g transform="translate(${x} ${565-x*.37+rand(i+90)*110}) scale(${.7+rand(i+4)*.7})"><path fill="#ede0c6" d="M0 0h38v22H0Z"/><path fill="#b49a79" d="M38 0l13-1v18l-13 5Z"/><path fill="#423633" d="M-6 1L8-12H45L55 0Z"/><path fill="#55504a" d="M6 6h6v7H6ZM20 6h8v16h-8Z"/></g>`})}
        ${forest(-14,.45,504,65)}
      </g>
      <g class="an-layer">
        ${ridge(4,274,188,'#42645c')}
        <path d="M0 460C288 370 560 204 849 313S796 686 255 573Z" fill="#929861"/>
        <path d="M-30 387C382 435 501 195 805 302S757 657 447 530S266 550 420 702" fill="none" stroke="#ceb98c" stroke-width="64"/>
        <path d="M-30 387C382 435 501 195 805 302S757 657 447 530S266 550 420 702" fill="none" stroke="#78b2ab" stroke-width="44"/>
        ${repeat(11,i=>`<path d="M434 ${424+i*3}l${192+i*4} -93" opacity=".44" stroke="#fbdfa3" stroke-width="3"/>`)}
        ${forest(-2,.43,425,100)}${forest(800,-.74,607,74)}
      </g>
      <rect width="960" height="640" fill="url(#an-grain)"/>
    </svg>`;
  }
  function canyon(host,signal){
    host.innerHTML=`<section class="an-section an-canyon">
      <header><small>NUJIANG　/　04 ELEVATIONS</small><h2>从山脊，读到江心</h2>
      <p>向下滚动，或点选海拔。四幅山水分别描画怒江州的不同地点，按高度排列。</p></header>
      <div class="an-scroll">
        <div class="an-anchor">
          <div class="an-illustration">${mountainscape()}<span class="an-alt"></span><span class="an-kind">山水示意</span></div>
          <nav aria-label="按海拔定位">${mountains.map(([n],i)=>`<button type="button" data-alt="${i}">${n} m</button>`).join('')}</nav>
        </div>
        <div class="an-transcript">${mountains.map(([n,place,title,body,credit,href],i)=>`<article>
          <small>0${i+1}　/　${place}</small><h3>${title}</h3><p>${body}</p>
          <a target="_blank" rel="noopener noreferrer" href="${href}">约 ${n} 米　·　${credit} ↗</a></article>`).join('')}</div>
      </div></section>`;
    const get=q=>host.querySelector(q),all=q=>[...host.querySelectorAll(q)];
    const layers=all('.an-layer'),buttons=all('button'),articles=all('article'),anchor=get('.an-anchor');
    let at=-1,pending;
    function select(i){
      if(i===at)return;
      at=i;
      get('.an-alt').textContent=mountains[i][0]+' m';
      layers.forEach((layer,j)=>{
        layer.classList.toggle('an-show',i===j);
        articles[j].classList.toggle('an-show',i===j);
        buttons[j].setAttribute('aria-pressed',String(i===j));
      });
    }
    const stacked=()=>getComputedStyle(anchor).position==='sticky'&&anchor.offsetWidth>=get('.an-scroll').offsetWidth*.9;
    function line(){
      return stacked()?
        parseFloat(getComputedStyle(anchor).top)+anchor.offsetHeight+72:innerHeight*.52;
    }
    function track(){
      pending=null;
      const rect=host.getBoundingClientRect();if(rect.top>=innerHeight||rect.bottom<=0)return;
      const y=line();
      const i=articles.findIndex(el=>el.getBoundingClientRect().bottom>y);
      select(i<0?articles.length-1:i);
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(track);}
    buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
      select(i);
      const rect=articles[i].getBoundingClientRect();
      window.scrollBy({top:rect.top+(stacked()?60:rect.height*.5)-line(),behavior:'instant'});
    },{signal}));
    window.addEventListener('scroll',schedule,{passive:true,signal});window.addEventListener('resize',schedule,{signal});
    signal.addEventListener('abort',()=>cancelAnimationFrame(pending));select(0);schedule();
  }
  function lakeDrawing(){
    const rock=(side)=>repeat(18,i=>{
      const x=side?810-i*9:i*9,y=195+rand(i+side)*65+i*12;
      return `<path d="M${x} ${y}l-56 73-17 177 91 55 47-220Z" fill="${i%2?'#143d49':'#0c3042'}" opacity=".55"/>`;
    });
    return `<svg viewBox="0 0 800 540" role="img" aria-label="抚仙湖水深示意图，横线对应当前深度">
    <defs>
      <linearGradient id="an-depth" x2="0" y2="1"><stop stop-color="#40bfce"/><stop offset=".46" stop-color="#117189"/><stop offset="1" stop-color="#07253a"/></linearGradient>
      <linearGradient id="an-light" x2="0" y2="1"><stop stop-color="#ffffdc" stop-opacity=".48"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="800" height="540" fill="#c8e5df"/>
    <g transform="translate(0 -68) scale(1 .5)">${ridge(4,255,89,'#90b6ba')}${ridge(8,310,96,'#436d79')}</g>
    <rect y="108" width="800" height="432" fill="url(#an-depth)"/>
    ${repeat(38,i=>`<path d="M${rand(i)*800} 109l-${rand(92+i)*260} ${100+rand(84+i)*290}  ${70+rand(i)*100} 0Z" fill="url(#an-light)" opacity=".28"/>`)}
    ${repeat(179,i=>`<path d="M${rand(i)*800} ${108+rand(i+172)**3*84}h${rand(i+810)*52}" stroke="#e6f9ef" opacity="${rand(i)*.75}"/>`)}
    ${rock(0)}${rock(1)}
    ${repeat(192,i=>`<circle cx="${rand(i)*800}" cy="${rand(i+901)*399+122}" r="${1+rand(i)}" fill="#fcfcdf" opacity="${rand(i)*.35}"/>`)}
    <path d="M0 321Q200 478 340 492T800 352V540H0" fill="#0a2431"/>
    <rect x="617" y="85" width="171" height="435" rx="6" fill="#092d3e" opacity=".52"/>
    <path d="M633 108V493" stroke="#edffff" opacity=".65"/>
    ${[0,25,50,75,100,125,158.9].map(n=>`<g transform="translate(633 ${109+n*2.41})"><path d="M0 0h19" stroke="white"/><text x="26" y="9" font-size="27" fill="white">${n} m</text></g>`).join('')}
    <g class="an-probe"><path d="M0 0H632" stroke="#fff1bd" stroke-dasharray="6 5" stroke-width="2"/><circle cx="633" r="8" fill="#fff1bc" stroke="#366365" stroke-width="2"/></g>
    </svg>`;
  }
  function fossils(){
    return `<svg viewBox="0 0 800 540" role="img" aria-label="寒武纪海洋与节肢动物艺术示意">
      <defs><radialGradient id="an-shale"><stop stop-color="#b98757"/><stop offset="1" stop-color="#694437"/></radialGradient></defs>
      <rect width="800" height="540" fill="url(#an-shale)"/>
      ${repeat(600,i=>`<path d="M${rand(i)*832-75} ${rand(i+12)*590}l${rand(i+41)*130} -24" stroke="${i%4?'#fac78c':'#37201a'}" opacity=".14"/>`)}
      <g transform="translate(353 304) rotate(-25)" stroke="#493028" stroke-width="3" fill="#bd8b58">
        ${repeat(14,i=>`<g transform="translate(${204-28*i} 0) scale(${.44+.048*i})">
          <path d="M-14 0Q-5-79 57-138Q39-55 25 0Q39 55 57 138Q-5 79-14 0Z"/>
          <path d="M-4-9L28-88M-4 9L28 88" stroke="#e4ba7b"/>
          <ellipse rx="25" ry="39" fill="#96613d"/></g>`)}
        <path d="M-145-125Q-315 0-145 125Q-183 27-145-125Z"/>
        <path d="M-211-17Q-343-116-262-191M-211 17Q-343 116-262 191M203 0L320 0" fill="none" stroke-width="5"/>
        <circle cx="-212" cy="30" r="11" fill="#5f3a28"/><circle cx="-212" cy="-30" r="11" fill="#5f3a28"/>
      </g></svg>`;
  }
  function lake(host,signal){
    host.innerHTML=`<section class="an-section an-lake">
      <header><small>YUXI　/　DEPTH &amp; TIME</small><h2>湖水有多深，海洋有多远</h2><p>先用一把尺量今天的抚仙湖，再到岸上的帽天山，换一把以年计的尺。</p></header>
      <div class="an-board"><div class="an-illustration">
        <div class="an-water">${lakeDrawing()}</div><div class="an-fossil" hidden>${fossils()}</div>
        <span class="an-kind">水深示意</span>
      </div>
      <div class="an-desk">
        <nav aria-label="选择地点和年代"><button type="button" aria-pressed="true">今天 · 抚仙湖</button><button type="button" aria-pressed="false">寒武纪 · 帽天山</button></nav>
        <div class="an-dive">
          <output>0 m</output>
          <label>拖动测深尺<input type="range" aria-label="水深（米）" min="0" max="158.9" step=".1" value="0"></label>
          <div class="an-stops"><button type="button">水面</button><button type="button">平均水深</button><button type="button">最深处</button></div>
          <p>全湖平均水深 95.2 米，最深处 158.9 米。图中标尺表示深度，湖床轮廓为示意。</p>
          <a href="https://www.yncj.gov.cn/cjxzfxxgk/jsxxcjxzfhcxjsj/20180807/938697.html" target="_blank" rel="noopener noreferrer">澄江市政府 · 湖泊数据 ↗</a>
        </div>
        <div class="an-past" hidden>
          <strong>约 5.18 亿年前</strong>
          <p>今天的帽天山，曾被海水覆盖。泥沙埋住了海里的动物，连柔软的身体也留下了印迹。沿着图里的身体数一数，能看出几节？</p>
          <p>澄江动物群化石出自陆地上的岩层。图中画的是远古海洋生物的想象形态。</p>
          <a href="https://www.yncj.gov.cn/cjxzfxxgk/zxgkxx8224/20241108/1566715.html" target="_blank" rel="noopener noreferrer">澄江市政府 · 化石地资料 ↗</a>
        </div>
      </div></div>
      <div class="an-more">再看一座湖　<a href="#erhai">大理 · 洱海 ↗</a><a href="#lijiang?spot=lugu">丽江 · 泸沽湖 ↗</a></div>
    </section>`;
    const get=q=>host.querySelector(q),range=get('input');
    function depth(){
      const d=Number(range.value);
      get('output').textContent=d.toFixed(1)+' m';
      range.setAttribute('aria-valuetext',d+' 米');
      get('.an-probe').setAttribute('transform','translate(0 '+(109+d*2.41)+')');
    }
    range.addEventListener('input',depth,{signal});
    host.querySelectorAll('.an-stops button').forEach((b,i)=>b.addEventListener('click',()=>{
      range.value=[0,95.2,158.9][i];depth();
    },{signal}));
    const buttons=host.querySelectorAll('nav button');
    buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{
      get('.an-dive').hidden=get('.an-water').hidden=!!i;
      get('.an-past').hidden=get('.an-fossil').hidden=!i;
      get('.an-kind').textContent=i?'古生物 · 艺术示意':'水深示意';
      buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    },{signal}));
    depth();
  }
  window.mountNorth=(host,page,station,signal)=>(page==='nujiang'?canyon:lake)(host,signal);
})();
