/* Native links share one visible target: name, caption and arrow all navigate together. */
window.provinceDestinationLink = (id, position, mobileY=position[1], destination) => {
  const dali=id==='dali',name=({dali:'大理',lijiang:'丽江',kunming:'昆明'})[id] || destination.label,href=destination?.href || (dali?'#erhai':'#'+id);
  return `<a id="${id}-star" class="province-destination atlas-outside-label" data-destination="${id}" style="--label-x:${position[0]}px;--label-y:${position[1]}px;--mobile-y:${mobileY}px" href="${href}" transform="translate(${position[0]} ${position[1]})" aria-label="进入${destination?.name || name}漫游">
    <title>${name} · 点击进入漫游</title>
    <rect class="destination-target" x="-80" y="-30" width="160" height="60" rx="3"/>
    <rect class="scroll-plaque" x="-59" y="-23" width="118" height="46" pointer-events="none"/><text class="destination-name" text-anchor="middle" dominant-baseline="central">${name}</text>
  </a>`;
};
/* Local, attributed prefecture geometry. No external map service is needed at runtime. */
window.createProvinceAtlas = (geometry, data) => {
  const host = document.getElementById('province-map');
  const directory = document.getElementById('prefecture-directory');
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const regions = data.regions;
  const destinations={kunming:{href:'#kunming',name:'昆明',copy:'走进花街、湖岸与茶咖日常。'},dali:{href:'#erhai',name:'大理洱海',copy:'走进苍山洱海与白族村落。'},lijiang:{href:'#lijiang',name:'丽江',copy:'走进三座古镇、玉龙雪山与高原湖泊。'}};
  for(const [route,station] of Object.entries(window.FIELD_GUIDE || {})){
    destinations[station.region]={href:'#'+route,name:station.name,label:station.label,copy:station.theme};
  }
  const outline = geometry.regions.map(r => `<path d="${r.path}"/>`).join('');
  const palette = ['#ddd6b8','#d9d0b6','#cbd4be','#e6d9bc','#c9d5c7','#e2ddc8'];
  const columns=[['diqing','lijiang','nujiang','dali','baoshan','dehong','lincang','puer'],['zhaotong','kunming','chuxiong','qujing','yuxi','wenshan','honghe','xishuangbanna']];
  const labels=columns.flatMap((ids,side)=>ids.map((id,index)=>({region:regions.find(r=>r.id===id),side,x:side?750:-36,y:53+index*79,mobileY:54+index*119})));
  function leader(label,mobile=false){
    const {region:r,side,x}=label,y=mobile?label.mobileY:label.y;
    const [tx,ty]=[r.label[0],r.label[1]+(mobile?151:0)];
    const start=x+(side?-54:54),bend=side?660:50;
    return `M${start} ${y}C${bend} ${y+(side?8:-8)} ${tx+(side?42:-42)} ${ty-12} ${tx} ${ty}`;
  }
  host.classList.add('province-atlas');
  host.innerHTML = `<svg viewBox="-112 0 940 665" role="group" tabindex="0" aria-describedby="province-map-help" aria-label="云南16个州、市分区地图；点区域预览，点地名进入漫游">
    ${PaperAtlas.defs('province-paper')}<defs>
      <pattern id="prefecture-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#738c8b" stroke-opacity=".1"/></pattern>
      <clipPath id="prefecture-clip">${outline}</clipPath>
      <marker id="province-pen-arrow" viewBox="0 0 9 8" refX="8" refY="4" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1Q5 3 8 4Q5 5 1 7" fill="none" stroke="#71502f" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></marker>

    </defs>
    <path class="paper-neatline" d="M32 55V28h30m566 0h30v27M32 585v27h30m566 0h30v-27" aria-hidden="true"/>
    <g class="province-artwork">
    <g class="province-shadow" transform="translate(0 7)" aria-hidden="true">${outline}</g>
    <g class="prefecture-base" aria-hidden="true">${outline}</g>
    <g clip-path="url(#prefecture-clip)">${regions.map((r,i) => {
      return `<g class="prefecture-region" data-prefecture="${r.id}" role="button" aria-pressed="false" tabindex="-1" aria-label="预览${escape(r.name)}"><title>${escape(r.name)}</title><path class="prefecture-area" d="${r.path}" fill="${palette[i%palette.length]}" fill-rule="evenodd"/></g>`;
    }).join('')}</g>
    <g class="province-paper-scenery" aria-hidden="true" pointer-events="none" clip-path="url(#prefecture-clip)">
      <image class="atlas-painting" href="assets/shanshui/province-scroll.webp" x="60.6794" y="60.7707" width="598.6412" height="571.1405" preserveAspectRatio="none"/>
    </g>
    <g class="province-boundaries" aria-hidden="true" pointer-events="none" clip-path="url(#prefecture-clip)">${regions.map(r=>`<path data-wash="${r.id}" d="${r.path}"/>`).join('')}</g>
    ${PaperAtlas.art('province-paper','compass',486,14,54,70)}
    </g>
    <g class="province-points" aria-hidden="true" pointer-events="none">${regions.map(r=>`<circle cx="${r.label[0]}" cy="${r.label[1]}" r="${destinations[r.id]?4.5:2}" fill="${destinations[r.id]?'#b54f32':'#a1a1aa'}" stroke="#ffffff" stroke-width="1.4"/>`).join('')}</g>
    <g class="province-leaders" aria-hidden="true" pointer-events="none">${labels.map(label=>`<g class="province-leader ${destinations[label.region.id]?'is-open':''}" data-leader="${label.region.id}"><path class="desktop-leader" d="${leader(label)}" marker-end="url(#province-pen-arrow)"/><path class="mobile-leader" d="${leader(label,true)}" marker-end="url(#province-pen-arrow)"/></g>`).join('')}</g>
    ${labels.map(({region:r,x,y,mobileY})=>window.provinceDestinationLink(r.id,[x,y],mobileY,destinations[r.id])).join('')}
  </svg>`;
  directory.innerHTML=regions.map(r=>`<a href="${destinations[r.id].href}" data-destination="${r.id}"><span>${escape(r.short)}</span><small>进入${escape(destinations[r.id].name)} ↗</small></a>`).join('');
  const cards=document.querySelector('.atlas-cards');
  for(const id of Object.keys(ATLAS_VOLUMES)){
    const station=FIELD_STATIONS[id],photo=atlasCover(station).photo;
    const {volume,name,theme}=FIELD_GUIDE[id];
    cards.insertAdjacentHTML('beforeend',`<a class="atlas-card" href="#${id}">
      <div class="atlas-card-media"><img src="${escape(photo.thumb)}" alt="${escape(photo.caption)}" loading="lazy" decoding="async"><span>卷${volume}${photo.mediaType==='ai'?' · AI 演绎':''}</span></div>
      <div class="atlas-card-body"><strong>${name}</strong><small>${escape(theme)}</small><i>进入漫游 ↗</i></div></a>`);
  }
  const filters=document.querySelector('.volume-filters');
  const groups=[['全部',Object.values(destinations).map(d=>d.href.slice(1))],...ATLAS_GROUPS];
  filters.innerHTML=groups.map(([label,ids],i)=>`<button type="button" data-group="${i}" aria-pressed="${i===0}">${label} <small>${ids.length}</small></button>`).join('');
  filters.addEventListener('click',event=>{
    const button=event.target.closest('[data-group]');
    if(!button)return;
    filters.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    const ids=groups[button.dataset.group][1];
    for(const card of cards.children)card.hidden=!ids.includes(card.hash.slice(1));
  });

  function select(id) {
    document.getElementById("province-selection").hidden=false;
    const region = regions.find(r => r.id===id);
    if(!region) return;
    for(const button of document.querySelectorAll('[data-prefecture]')) {
      const selected = button.dataset.prefecture===id;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    document.querySelectorAll('[data-leader]').forEach(line=>line.classList.toggle('is-selected',line.dataset.leader===id));
    mark(id,'is-selected');
    const destination=destinations[id];
    document.getElementById('province-map-help').textContent=region.name+' · 预览';
    const thumb=document.getElementById('province-thumb');
    const cover=cards.querySelector('a[href="'+destination.href+'"] img');
    thumb.src=cover.src;thumb.alt=cover.alt;
    const craft=crafts[id];
    craftSource.hidden=!craft;
    if(craft){craftSource.href=craft.url;craftSource.innerHTML=`<img src="assets/atlas-art/${craft.art}.webp" alt="" width="66" height="44" loading="lazy"><span>${craft.name} · 非遗资料 ↗</span>`;}
    document.getElementById('province-selection-name').textContent=region.name;
    document.getElementById('province-selection-status').textContent='影像漫游';
    document.getElementById('province-selection-copy').textContent=destination.copy;
    const enter=document.getElementById('province-enter');
    enter.href=destination.href;enter.textContent='进入'+destination.name+' ↗';
    enter.setAttribute('aria-label','进入'+destination.name+'漫游');
    document.getElementById('province-reset').hidden=false;
    const panel=document.getElementById('province-selection');
    panel.classList.remove('is-unopened');
    const bounds=panel.getBoundingClientRect();
    if(bounds.bottom>innerHeight||bounds.top<100)panel.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function mark(id,state) {
    for(const el of host.querySelectorAll('[data-wash],[data-destination]'))
      el.classList.toggle(state,(el.dataset.wash||el.dataset.destination)===id);
  }
  function highlight(id) {
    mark(id,'is-hovered');
    document.querySelectorAll('[data-leader]').forEach(line=>line.classList.toggle('is-hovered',line.dataset.leader===id));
    for(const button of document.querySelectorAll('[data-prefecture]')) button.classList.toggle('is-hovered',button.dataset.prefecture===id);
  }
  for(const element of [host,directory]) {
    element.addEventListener('click',event => {const target=event.target.closest('[data-prefecture]');if(target&&!target.dataset.destination)select(target.dataset.prefecture);});
    element.addEventListener('pointerover',event => {const target=event.target.closest('[data-prefecture],[data-destination]');highlight(target?.dataset.prefecture||target?.dataset.destination||null);});
    element.addEventListener('pointerleave',()=>highlight(null));
    element.addEventListener('focusin',event => {const target=event.target.closest('[data-prefecture],[data-destination]');highlight(target?.dataset.prefecture||target?.dataset.destination||null);});
    element.addEventListener('focusout',()=>highlight(null));
  }
  document.getElementById('province-reset').addEventListener('click',()=>{
    document.getElementById('province-selection').hidden=true;
    document.querySelectorAll('[data-prefecture].is-selected,[data-leader].is-selected').forEach(el=>{el.classList.remove('is-selected');if(el.hasAttribute('aria-pressed'))el.setAttribute('aria-pressed','false');});
    mark(null,'is-selected');
    host.querySelector('svg').focus({preventScroll:true});
    document.getElementById('province-map-help').textContent='放大后可拖动地图';
  });
  host.addEventListener('keydown',e=>{const b=e.target.closest('[role="button"]');if(b&&['Enter',' '].includes(e.key)){e.preventDefault();select(b.dataset.prefecture);}});
  const craftSource=document.getElementById('province-craft-source');
  const crafts={dali:{name:'白族扎染技艺',art:'indigo',url:'https://www.ihchina.cn/project_details/14304.html'},xishuangbanna:{name:'傣族慢轮制陶技艺',art:'pottery',url:'https://www.ynich.cn/item/149.html'}};
  host.addEventListener('error',event=>{if(event.target.matches?.('image.atlas-painting'))event.target.style.display='none';},true);

  window.enableProvinceViewport(host);

};
