/* Four local field studies. Re-create only the illustration when its reading changes. */
(() => {
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const citation=(label,url)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  const path=(d,color,extra='')=>`<path d="${d}" fill="${color}" ${extra}/>`;
  // Fixed grain and marks keep the landscape stable while a visitor explores changes.
  const scatter=(i,n)=>{
    const x=Math.sin((i+42)*356.721)*43758.5453;
    return Math.floor((x-Math.floor(x))*n);
  };
  const scene=(id,label,sky,horizon,body)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(label)}" viewBox="0 0 720 400">
    <defs>
      <linearGradient id="lf-${id}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".6" stop-color="${horizon}"/></linearGradient>
      <pattern id="lf-${id}-grain" width="89" height="89" patternUnits="userSpaceOnUse">
        <path d="${repeat(95,i=>`M${scatter(i,88)} ${scatter(i+500,88)}h1`)}" stroke="#60462a" opacity=".18"/>
      </pattern>
    </defs>
    <rect width="720" height="400" fill="url(#lf-${id})"/>
    ${body}
    <rect width="720" height="400" fill="url(#lf-${id}-grain)"/>
  </svg>`;

  function flowerPlate(i){
    const colors=['#839350','#ccbb37','#f3ca35','#9eaa54'];
    const field=colors[i];
    const sprig=(x,y,scale,rotation,stage)=>{
      const bud=stage===0,fruit=stage===3;
      const flowers=repeat(14,n=>{
        const a=n%2?1:-1,offset=a*(35-n*1.5),h=112-7*n;
        const stem=`M0 ${h+27}q${a*18} -4 ${offset} -27`;
        const closed=bud||n>11||(stage===1&&n>4);
        return `<path d="${stem}" fill="none" stroke="#546237" stroke-width="2.6"/>
          <g transform="translate(${offset} ${h}) rotate(${a*(20+n)})">
            ${fruit&&n<11?'<path d="M0 1Q-7 -17 0 -46Q7 -17 0 1Z" fill="#9ea44b" stroke="#4b5f37"/><path d="M0 -1V-39" stroke="#e1d375"/>'
              :closed?`<ellipse rx="5" ry="9" fill="${n>10?'#c3ba42':'#a3af49'}" stroke="#596339"/>`
              :`<g transform="scale(${1-n*.025})">${repeat(4,k=>`<path transform="rotate(${90*k})" d="M0 2C-3 -2 -14 -14 -6 -19C-1 -22 9 -20 8 -13Q6 -5 0 2" stroke="#c8992e" fill="${k===1?'#ffe876':'#ffdb40'}"/>`)}<circle r="4.7" fill="#b47a1c"/><circle r="2" fill="#fff5af"/></g>`}
          </g>`;
      });
      return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${rotation})">
        <path d="M-6 318Q9 191 0 20" fill="none" stroke="#466246" stroke-width="6"/>
        <path d="M3 182C-25 151 -57 169 -87 130Q-85 180 3 182 M0 214Q64 214 73 154C58 181 26 164 0 214Z" fill="#587149"/>
        ${flowers}</g>`;
    };
    return scene('rape','罗平油菜与峰林物候手绘示意','#99bfbc','#f5e8bc',`
      <circle cx="187" cy="97" r="57" fill="#fff3c8"/>
      ${repeat(3,row=>{
        const base=231+row*12;
        const peaks=repeat(10,j=>{
          const x=j*88-95+row*24,y=base-50-scatter(j+row*8,65)-row*6;
          return `M${x} ${base}c54 -10 38 ${y-base} 79 ${y-base}s20 ${base-y} 98 ${base-y}Z`;
        });
        return path(peaks,['#aabda5','#719989','#3d665c'][row]);
      })}
      <rect x="0" y="230" width="720" height="170" fill="${field}"/>
      ${repeat(9,k=>path(`M-15 ${241+k*12}Q210 ${217+10*k} 431 ${252+k*17}T735 ${240+19*k}v${2+2*k}Q492 ${289+k*14} -15 ${249+k*14}Z`,k%2?'#617349':'#fff1a0',`opacity=".${2+k%3}"`))}
      ${repeat(190,j=>`<circle cx="${scatter(j,720)}" cy="${242+scatter(j+55,157)}" r="${1+j%3}" fill="${['#aeae41','#ffdf46','#fff485','#bfd366'][i]}" opacity=".85"/>`)}
      ${sprig(655,173,.9,9,i)}${sprig(403,150,1.25,-16,i)}${sprig(542,56,1.55,7,i)}
      <path d="M0 373Q165 350 342 400H0Z" fill="#42684c" opacity=".6"/>`);
  }

  // Cut into the same beds, keeping their heights constant. The resistant cap remains in place.
  function earthPlate(t){
    const surface=[[0,114],[89,109],[165,112],[225,113],[285,111],[369,115],[420,109],[478,111],[573,105],[626,109],[720,107]];
    const ravines=[[90,125,39],[225,199,52],[369,154,47],[478,178,49],[626,125,38]];
    const points=[];
    for(const [x,y] of surface){
      const notch=ravines.find(r=>r[0]===x);
      if(!notch){points.push([x,y]);continue;}
      const [,depth,half]=notch;
      const d=t*depth,w=half*(.34+.65*t);
      points.push([x-w,y],[x-w*.75,y+d*.6],[x-w*.3,y+d*.95],[x,y+d],[x+w*.36,y+d*.84],[x+w*.68,y+d*.33],[x+w,y]);
    }
    const profile=points.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L');
    const beds=['#96452b','#e4a168','#dc8f53','#eabd82','#c87c48','#dfa764','#b46543','#e49b61','#bc754e','#974b34'];
    return scene('earth','元谋盆地土层受流水切割的剖面示意','#b5cbca','#f5e6bc',`
      <circle cx="565" cy="66" r="38" fill="#faedcb"/>
      ${path('M0 90L80 77L140 91L185 74L290 90L390 86L480 98L541 79L640 73L720 96V352H0Z','#a7af99')}
      ${path('M0 120Q141 70 320 144T720 95V368H0Z','#898c6f')}
      ${path('M0 161Q198 126 340 183T720 130V395H0Z','#af8054')}
      <clipPath id="lf-soil"><path d="M${profile}V400H0Z"/></clipPath>
      <g clip-path="url(#lf-soil)">
        <rect width="720" height="400" fill="#ba693d"/>
        ${beds.map((color,j)=>path(`M0 ${j?126+(j-1)*32:86}q181 -6 350 0t370 -8v45H0Z`,color)).join('')}
        ${repeat(33,j=>`<path d="M0 ${120+j*9}q145 -10 350 -4t370 -6" fill="none" stroke="#874327" stroke-width="${j%3+1}" opacity=".25"/>`)}
        ${repeat(155,j=>`<ellipse cx="${scatter(j,720)}" cy="${109+scatter(j+55,288)}" rx="${1+j%5}" ry="${1+j%2}" fill="${j%2?'#f7d9a9':'#844326'}" opacity=".47"/>`)}
        ${ravines.map(([x,d,w])=>path(`M${x-w*1.08} 100l${w*.13} ${d*.56} -15 49 14 300H${x+w*.9}V99Z`,'#702c26',`opacity="${t*.41}"`)).join('')}
      </g>
      <path d="M${profile}" stroke="#793c27" stroke-width="3" fill="none"/>
      <g opacity="${Math.sin(t*Math.PI)}" stroke="#2c6a75" stroke-width="3" fill="none">
        ${ravines.map(([x,d])=>`<path d="M${x} 48v${46+d*t}l-7 -10m7 10l7 -10" />`).join('')}
        ${repeat(60,j=>`<path d="M${scatter(j,720)} ${scatter(j+55,78)}l-3 8" opacity=".6" stroke-width="1.5"/>`)}
      </g>`);
  }


  function cranesPlate(month){
    const [sky,bank,lake]=[
      ['#b1cbc6','#ba984e','#8caaa5'],['#acbbcb','#ac8851','#82a1a8'],
      ['#9fbbd0','#eeede1','#90a7b8'],['#ebb998','#b79e65','#9fa99f'],['#aecac0','#9fa858','#7da49f']
    ][month];
    const standing=(x,y,s,flip,feeding)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">
      <ellipse cy="6" rx="71" ry="7" fill="#395355" opacity=".44"/>
      <path d="M-17 -80L-9 -45L-19 3M10 -80L6 -43L18 3" fill="none" stroke="#172930" stroke-width="5"/>
      <path d="M-75 -76Q-37 -128 14 -113Q52 -108 50 -95C35 -52 -8 -60 -38 -66Z" fill="#f4f1df"/>
      <path d="M-76 -66Q-65 -91 -32 -97Q-23 -81 4 -78Q-28 -56 -76 -66" fill="#1b2b36"/>
      <path d="M-61 -86C-27 -120 -6 -109 25 -98Q-11 -83 -61 -86" fill="#ccd0c7"/>
      ${feeding?`<path d="M36 -92Q99 -103 96 -31L92 -21" stroke-width="12" stroke="#18292e" fill="none"/>
        <g transform="translate(95 -24) rotate(100)">`:`<path d="M37 -87C60 -104 57 -122 52 -139S45 -180 56 -182" stroke-width="12" stroke="#18292e" fill="none"/>
        <g transform="translate(57 -182)">`}
        <ellipse rx="13" ry="10" fill="#14252d"/><path d="M-9 -5Q0 -16 10 -5Q0 -6 -9 -5" fill="#be3824"/>
        <path d="M10 0L49 4L10 5Z" fill="#514e44"/><circle cx="5" cy="-2" r="1.6" fill="#fff"/>
      </g>
    </g>`;
    const fly=(x,y,s,flip=false)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">
      <path d="M-10 1Q-31 -70 -86 -72L-63 -57L-83 -62Q-50 -46 -28 5Z" fill="#22323d"/>
      <path d="M-25 0L-114 14M-22 3L-112 19" stroke="#243334" stroke-width="3"/>
      <path d="M-23 2Q3 -21 46 -3Q3 20 -23 2" fill="#f6f3e5"/>
      <path d="M31 -1Q56 -3 86 -5" stroke="#172831" stroke-width="7" fill="none"/>
      <ellipse cx="85" cy="-6" rx="8" ry="6" fill="#192b34"/><path d="M90 -7L116 -3L89 -4Z" fill="#172831"/>
      <path d="M-7 2Q-30 -31 -52 -89L-29 -63L-47 -98L-22 -74L-32 -105Q15 -62 13 -3Z" fill="#253745"/>
      <path d="M-16 3Q-17 -13 -37 -50Q2 -40 21 -7Z" fill="#e2e5dc"/>
      <path d="M80 -10Q86 -16 92 -9" fill="#be3824"/>
    </g>`;
    const birds=[
      fly(245,127,.95,true)+fly(463,114,.62,true)+standing(512,309,.68,true,false),
      standing(208,306,1,false,true)+standing(435,303,.85,true,false)+standing(577,265,.38,true,true),
      standing(335,321,1.22,false,false)+standing(525,276,.56,true,false),
      standing(250,316,.99,false,false)+standing(458,310,.96,true,false)+fly(568,91,.29),
      fly(487,134,1.14)+fly(276,124,.74)+fly(124,158,.41)
    ][month];
    return scene('cranes','大山包草甸和湿地中的黑颈鹤手绘示意',sky,'#f8e4c6',`
      <circle cx="${month<2?580:145}" cy="100" r="56" fill="#fff3cf" opacity=".85"/>
      ${path('M0 163L78 128L129 136L172 131L227 149L323 124L363 139L450 151L584 111L671 141L720 130V244H0Z','#698394','opacity=".43"')}
      ${path('M0 152Q128 128 277 176T720 136V233H0Z','#638080')}
      ${path('M0 162Q101 133 298 202Q487 217 720 153V264H0Z',bank)}
      <rect y="220" width="720" height="180" fill="${lake}"/>
      ${repeat(86,j=>`<path d="M${scatter(j,720)} ${220+scatter(j+77,181)}h${6+scatter(j,52)}" stroke="#fff3dc" stroke-width="${j%3+1}" opacity=".49"/>`)}
      ${path('M0 217Q135 210 259 227L42 233L156 242L0 254ZM720 190L631 205L542 219Q656 223 720 239Z',bank)}
      ${birds}
      ${path('M0 309Q88 323 227 382L352 400H0ZM720 287Q648 308 517 400H720Z',bank)}
      ${repeat(64,j=>{
        const x=scatter(j,190),h=scatter(j+150,69)+22,y=330+x*.43;
        return `<path d="M${j%2?720-x:x} ${y}q3 -${h*.67} -${h*.41} -${h}" fill="none" stroke="${j%3===0?'#957338':'#635b38'}" stroke-width="${j%4+1}"/>`;
      })}
      ${month===2?repeat(74,i=>`<circle cx="${scatter(i,720)}" cy="${scatter(i+48,390)}" r="2.5" fill="#fff" opacity=".75"/>`):''}`);
  }

  const studies={
    qujing:{
      title:'罗平花田物候',tag:'LUOPING  /  FIELD IN BLOOM',hint:'点选四个阶段，细看油菜从花蕾到角果。',start:2,
      art:flowerPlate,caption:'油菜生长示意 · 花期随气温、品种与田块而异',
      sources:[['罗平花讯','https://www.qj.gov.cn/html/2025/xqdt2_0306/272190.html'],['油菜的生育期','https://nyt.hubei.gov.cn/bmdt/yw/ywdt/sycbgs/201910/t20191029_111270.shtml']],
      entries:[
        ['现蕾','绿里藏着花芽','先看花茎的顶端。花蕾挤成一小簇，田里的绿还连成一片，和远处的峰丛几乎分不出界线。'],
        ['初花','第一抹黄','花序下方先有几朵舒展开，顶上仍是小小的花蕾。凑近了看，一朵油菜花的四片花瓣排成十字。'],
        ['盛花','山有了轮廓','远处的田垄一块接一块亮起来，深绿的石峰仿佛浮出了田面。2025 年 3 月初，罗平曾迎来这样的盛花景象。'],
        ['结荚','花落，角果留下','沿花茎往下看，原先开花的位置伸出细长的角果。里面的籽一粒粒长大，田野也渐渐褪去了金黄。']
      ]
    },
    chuxiong:{
      title:'土林怎样长出来',tag:'YUANMOU  /  EARTH PILLARS',hint:'拖动滑杆，看看水带走了哪些土层。',start:2,
      art:earthPlate,caption:'元谋盆地地貌演化示意 · 未按实际比例与年代绘制',
      sources:[['元谋盆地冲沟研究','https://www.sciengine.com/doi/pdf/538F8434B8804F48979AB9F2CB3B78B7'],['土柱与铁质层','https://www.xakpw.com/single/19339']],
      entries:[
        ['沉积','先有一层层的土','河流与湖泊留下粗细不同的砂砾和黏土。看剖面上横向的色带，邻近的几层土，抵抗水流冲刷的本领各有不同。'],
        ['切沟','水往低处走','雨季的水沿着低洼处汇流，带走松散的泥沙。地面上渐渐出现一道道沟，沟之间还连着宽阔的土脊。'],
        ['分割','沟深了，脊窄了','随着冲沟不断加深、拓宽，两侧的坡面也在后退。沿同一条色带从左往右看，可以把分开的土体重新拼起来。'],
        ['成柱','柱顶留下一顶帽子','有些土柱顶部留着坚硬的铁质胶结层，像帽檐一样护住下方的砂土。帽檐也会破裂，今天的土林还会继续改变。']
      ]
    },
    zhaotong:{
      title:'黑颈鹤越冬月历',tag:'DASHANBAO  /  WINTERING CRANES',hint:'选一个月份，读一则大山包湿地笔记。',start:2,
      art:cranesPlate,caption:'湿地生活手绘示意 · 抵达和离开的日期每年不同',
      sources:[['迁徙记录','https://www.forestry.gov.cn/c/www/dzwzbh/507705.jhtml'],['大山包湿地','https://lcj.yn.gov.cn/special/2025/0725/6905.html'],['观鸟礼仪','https://yllhj.beijing.gov.cn/ztxx/anz/anzxd/202604/t20260416_4584764.shtml']],
      entries:[
        ['11 月','飞来','从十月下旬起，黑颈鹤陆续抵达大山包。把目光放远，飞行时伸直的颈和长腿，在天边连成细细的一线。','只在开放区域远观，别跟着落地的鹤群走进草甸。'],
        ['12 月','低头觅食','一只鹤低下头，另一只抬起长颈。草甸、水边和田地，都是它们冬季生活的场所。','隔着一段距离用望远镜观察，别用食物把它们引来。'],
        ['1 月','雪中辨鹤','遇到雪天，浅色的身子几乎融进雪地。找一找黑色的长颈，再看头顶那一小点红。','收起闪光灯和无人机，给休息中的鸟留一片安静。'],
        ['2 月','听一声回应','冬天渐近尾声。留意水边的鹤怎样抬头，听远处有没有另一声鹤鸣传来。','听自然的声音，别播放鸟鸣录音招引它们。'],
        ['3 月','北归','三月起，黑颈鹤分批飞回北方的繁殖地。有的鹤还会多留一阵，草甸上的身影才慢慢稀疏。','目送它们起飞，别靠近、驱赶或追拍。']
      ]
    }
  };


  function lakeViews(station){
    const near=station.places.find(p=>p.id==='lotus-water');
    const far=station.places.find(p=>p.id==='qinglongshan');
    const credit=p=>`<div><strong>${esc(p.name)}</strong> · ${MediaCredits.credit(p.photo)}</div>`;
    return {
      title:'水边的两种尺度',tag:'PUZHEHEI  /  NEAR AND FAR',hint:'左右拖动分界线，在峰林和荷花之间换个距离。',start:1,
      caption:'普者黑双幅实拍 · 不同时间、不同机位',
      sources:[[far.name,far.source],[near.name,near.source]],
      credits:`<details class="lf-credit"><summary>两幅影像的署名与许可</summary>${credit(far)}${credit(near)}</details>`,
      entries:[
        ['远望','湖岸的曲线','从青龙山望出去，雾把远山一层层推开。沿着山脚寻找湖水，它时而绕过峰林，时而贴近村庄。'],
        ['对照','从一座山，到一片叶','沿左图的湖岸看过去，再把目光移向右图的荷叶。水一样弯弯绕绕，藏身的缝隙却变小了。'],
        ['近看','绿叶间的留白','一张荷叶挡住另一张，粉白花瓣从绿里探出头来。放低视线，试试还能找到多少水面。']
      ],
      plate:`<div class="lf-diptych">
        <img src="${esc(near.photo.src)}" alt="${esc(near.photo.caption)}" loading="lazy" decoding="async">
        <img src="${esc(far.photo.src)}" alt="${esc(far.photo.caption)}" loading="lazy" decoding="async">
        <span aria-hidden="true" class="lf-join"><b>‹　›</b></span>
        <input type="range" aria-label="青龙山远景所占宽度" min="0" max="100" value="50">
      </div>`
    };
  }

  window.mountLandforms=(host,page,station,signal)=>{
    const lake=page==='wenshan',earth=page==='chuxiong';
    const data=lake?lakeViews(station):studies[page];
    if(!data)return;
    const {title,hint,entries}=data;
    host.innerHTML=`<section class="lf-study lf-${page}" aria-labelledby="lf-${page}-title">
      <header><div><small>${data.tag}</small><h2 id="lf-${page}-title">${title}</h2></div><p>${hint}</p></header>
      <div class="lf-spread">
        <div class="lf-plate">${data.plate||''}</div>
        <div class="lf-editor">
          ${earth?'<input type="range" min="0" max="100" value="67" aria-label="土林侵蚀过程">':''}
          <div class="lf-buttons" role="group" aria-label="${title}">
            ${entries.map(([name])=>`<button type="button">${name}</button>`).join('')}
          </div>
          <div class="lf-copy" aria-live="polite" aria-atomic="true">
            <small class="lf-count"></small>
            <h3></h3><p></p><p class="lf-tip" hidden></p>
          </div>
        </div>
      </div>
      <footer><span>${data.caption}</span><span>${data.sources.map(([label,url])=>citation(label,url)).join('')}</span></footer>
      ${data.credits||''}
    </section>`;
    const find=q=>host.querySelector(q);
    const buttons=Array.from(host.querySelectorAll('.lf-buttons button'));
    const input=find('input'),plate=find('.lf-plate');
    let current=-1;
    function update(index,fraction=index/(entries.length-1)){
      if(lake){
        const pct=Math.round(fraction*100);
        plate.style.setProperty('--lf-share',pct+'%');
        find('.lf-join').hidden=pct===100||pct===0;
        input.value=pct;
        input.setAttribute('aria-valuetext',`远望 ${pct}%，近看 ${100-pct}%`);
      }else if(earth){
        plate.innerHTML=data.art(fraction);
        input.value=Math.round(fraction*100);
        input.setAttribute('aria-valuetext',entries[index][0]+'，示意进度 '+input.value+'%');
      }else if(current!==index)plate.innerHTML=data.art(index);
      if(current===index)return;
      current=index;
      const [label,heading,copy,tip]=entries[index];
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      find('.lf-count').textContent=`0${index+1}　/　0${entries.length}　　 ${label}`;
      find('h3').textContent=heading;
      find('.lf-copy p').textContent=copy;
      find('.lf-tip').hidden=!tip;
      if(tip)find('.lf-tip').textContent=tip;
    }
    const choose=i=>update(i,lake?1-i/2:i/(entries.length-1));
    buttons.forEach((button,index)=>{
      button.addEventListener('click',()=>choose(index),{signal});
      button.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        const n=buttons.length;
        const next=event.key==='Home'?0:event.key==='End'?n-1:(index+(event.key==='ArrowLeft'?-1:1)+n)%n;
        buttons[next].focus({preventScroll:true});choose(next);
      },{signal});
    });
    input?.addEventListener('input',()=>{
      const t=Number(input.value)/100;
      update(lake?(t===1?0:t===0?2:1):Math.round(t*3),t);
    },{signal});
    choose(data.start);
  };
})();
