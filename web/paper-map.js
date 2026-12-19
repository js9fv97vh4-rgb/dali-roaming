/* Decorative AI-assisted paintings; borders, anchors and labels remain vector geography. */
window.PaperAtlas = {
  // Register the painted shoreline to the map. Stretch only the distant hills
  // at the edges to fill the frame. Coordinates and hits stay in map space.
  landscape(name, prefix=name) {
    // Original size, painted-to-map scale and offset, outer frame in SVG units.
    const [w,h,sx,sy,dx,dy,left=0,top=0,right=w,bottom=h]={
      core:     [560,720,1.06,1.09,-9,2],
      lugu:     [390,300,.935,.98,13,25],
      chenghai: [390,300,1.085,1.09,-15,23.5],
      dianchi:  [800,640,1.005,1.025,8,10],
      erhai:    [1125,750,.98,1.025,-156,47,-260,-30,1060,840]
    }[name];
    function strips(size,scale,offset,start,end,margin){
      const knots=[[0,offset]];
      if(offset>start)knots.splice(0,1,[0,start],[margin,margin*scale+offset]);
      if(size*scale+offset<end)knots.push([size-margin,(size-margin)*scale+offset],[size,end]);
      else knots.push([size,size*scale+offset]);
      return knots.slice(1).map(([b,to],i)=>{
        const [a,from]=knots[i],ratio=(to-from)/(b-a);
        return {from,length:to-from,ratio,shift:from-a*ratio};
      });
    }
    const xs=strips(w,sx,dx,left,right,w*.22);
    const ys=strips(h,sy,dy,top,bottom,h*.1);
    const id='art-'+prefix;
    let layers='',clips='';
    for(const [i,x] of xs.entries())for(const [j,y] of ys.entries()){
      const clip=id+'-'+i+j;
      // Slight overlap prevents hairlines at fractional zoom levels.
      clips+=`<clipPath id="${clip}"><rect x="${x.from}" y="${y.from}" width="${x.length+1}" height="${y.length+1}"/></clipPath>`;
      layers+=`<g clip-path="url(#${clip})"><use href="#${id}" transform="matrix(${x.ratio} 0 0 ${y.ratio} ${x.shift} ${y.shift})"/></g>`;
    }
    return `<g class="scroll-scenery" pointer-events="none" aria-hidden="true"><defs><image id="${id}" class="atlas-painting" href="assets/shanshui/${name}-scroll.webp" width="${w}" height="${h}" preserveAspectRatio="none"/>${clips}</defs>${layers}</g>`;
  },
  defs(prefix) { return `<defs>
    <symbol id="${prefix}-compass" viewBox="0 0 70 90"><circle cx="35" cy="48" r="27" fill="#fff9e9" fill-opacity=".93" stroke="#ae8847" stroke-width="1.5"/><path d="M35 19 42 48 35 77 28 48Z" fill="#153f40" stroke="#153f40" stroke-width="1"/><path d="m35 23 0 25 7 0Z" fill="#eadbb9"/><path d="M8 48h54M35 13v8m0 54v8" stroke="#9b8966" stroke-width=".7"/><text x="35" y="14" text-anchor="middle" fill="#153f40" stroke="#fff9e9" stroke-width="4" paint-order="stroke" font-weight="bold" font-size="16">北</text></symbol>
  </defs>`; },
  destinationEmblem(kind) {
    const landscape=kind==='lijiang'
      ? '<path class="destination-pigment" d="M-15 11-4-11 2-2 8-14 17 11Z"/><path class="destination-ink" d="M-15 11-4-11 2-2 8-14 17 11M-8-3-4-1-1-5M4-6 8-3 11-7M-12 14h25"/>'
      : '<path class="destination-pigment" d="M-16 4-7-8 0 0 7-9 16 4Z"/><path class="destination-ink" d="M-16 4-7-8 0 0 7-9 16 4M-14 9q4-3 9 0t9 0t9 0M-11 14q4-3 9 0t10 0"/><circle class="destination-sun" cx="-10" cy="-12" r="2"/>';
    return `<g class="destination-emblem" aria-hidden="true" pointer-events="none"><circle class="destination-badge-back" r="24"/><circle class="destination-badge-ring" r="20.5"/>${landscape}</g>`;
  },
  art(prefix,kind,x,y,w=100,h=65) {
    if(kind==='compass') return `<use href="#${prefix}-compass" x="${x}" y="${y}" width="${w}" height="${h}" aria-hidden="true" pointer-events="none"/>`;
    const file={mountain:'mountain',town:'village',forest:'forest',woodland:'woodland',water:'lake',indigo:'indigo',pottery:'pottery'}[kind];
    if(!file)return '';
    return `<image class="atlas-painting" href="assets/atlas-art/${file}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" pointer-events="none"/>`;
  }
};
