/* Original vector studies. All positions are illustrative. */
window.JourneyArt=(()=>{
  function geology(){
    // The three path segments trace one circulation cycle, not measured depths.
    const ridge='M0 145L58 131L79 121L114 116L148 100L174 89L200 80L224 72L243 78L258 99L279 108L300 105L316 87L327 70L348 72L362 82L390 95L408 96L445 112L481 120L517 137L550 144L582 160L608 165L634 167L655 159L674 156L707 143L736 139L755 129L800 123';
    const descent='M139 105L218 203L213 217L299 298L325 324';
    const exchange='M325 324Q351 347 397 338T470 320';
    const ascent='M470 320L516 276L513 264L565 226L565 211L634 167';
    return `<svg class="geo-section" viewBox="0 0 800 480" role="img" aria-label="地热循环示意。雨水沿岩石裂隙下渗，地下水受热后上升，在地表形成热泉。图中位置和深度不按实际比例绘制。">
      <defs>
        <pattern id="geo-dots" width="18" height="12" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1" fill="#696150"/><circle cx="13" cy="10" r=".8" fill="#696150"/>
        </pattern>
        <pattern id="geo-hatch" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M-2 2L2 -2M0 12L12 0M10 14L14 10" stroke="#544b3d" stroke-width="1"/>
        </pattern>
        <clipPath id="geo-cut"><path d="${ridge}V480H0Z"/></clipPath>
        <radialGradient id="geo-heat">
          <stop stop-color="#a44622"/><stop offset=".55" stop-color="#ca7144"/><stop offset="1" stop-color="#ca7144" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="geo-water">
          <stop stop-color="#166573"/><stop offset="1" stop-color="#993f21"/>
        </linearGradient>
      </defs>
      <rect width="800" height="480" fill="#f5f1e5"/>
      <g clip-path="url(#geo-cut)">
        <rect width="800" height="480" fill="#d5d9c9"/>
        <path d="M0 178C117 169 198 87 313 120S502 210 608 203S733 170 800 163V480H0Z" fill="#ebe1cd"/>
        <path d="M0 221C85 236 235 136 336 160S490 251 608 235S760 200 800 207V480H0Z" fill="#d3c4ad"/>
        <path d="M0 276C122 284 232 192 354 224S465 292 615 270S757 250 800 264V480H0Z" fill="#e8dcc8"/>
        <path d="M0 346C140 332 233 248 341 278S489 344 643 311S754 302 800 295V480H0Z" fill="#c5b59e"/>
        <path d="M0 412C115 395 217 280 361 328S531 390 700 349Q751 338 800 352V480H0Z" fill="#dcceb6"/>
        <rect width="800" height="480" fill="url(#geo-dots)" opacity=".42"/>
        <path d="M0 346C140 332 233 248 341 278S489 344 643 311S754 302 800 295V480H0Z" fill="url(#geo-hatch)" opacity=".35"/>
        <g fill="none" stroke="#665c4b" stroke-width="1.3" opacity=".54">
          <path d="M0 203C81 189 215 113 311 140S474 230 618 218S747 188 800 189"/>
          <path d="M0 252C143 257 235 167 340 196S492 277 612 255S738 227 800 235"/>
          <path d="M0 298C100 311 252 222 334 246S494 309 641 289S735 277 800 276"/>
          <path d="M0 389C153 365 203 264 355 309S515 378 705 332Q756 323 800 335"/>
        </g>
        <g fill="none" stroke="#796a56" stroke-width="2">
          <path d="M95 112L124 155L150 166L199 242L247 272L260 303L301 337M218 207L267 246L312 254L345 295M194 181L164 136L158 100"/>
          <path d="M600 149L566 180L544 183L515 219L480 241L447 295M647 158L602 205L603 229L561 257L538 295L498 328"/>
        </g>
        <ellipse class="geo-heat" cx="395" cy="473" rx="294" ry="177" fill="url(#geo-heat)"/>
        <path d="M164 480Q258 415 313 424T417 417T521 444L636 480Z" fill="#ad5331"/>
        <path d="M230 480Q278 443 349 452T461 443T567 480" stroke="#f3c492" stroke-width="3" fill="none"/>
      </g>
      <path d="${ridge}" fill="none" stroke="#4b5647" stroke-width="4" stroke-linejoin="round"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M97 69L87 91M126 55L107 98M151 49L132 92M168 63L159 83" stroke="#447a7d" stroke-width="3"/>
        <path d="M598 165Q631 176 655 160" stroke="#226b73" stroke-width="6"/>
        <path d="${descent} ${exchange} ${ascent}" stroke="#f6efe0" stroke-width="15"/>
        <path d="${descent} ${exchange} ${ascent}" stroke="#70695f" stroke-width="3" stroke-dasharray="3 10"/>
        <g class="geo-route" stroke-width="8" stroke-dasharray="1 1">
          <path class="geo-down" d="${descent}" pathLength="1" stroke="#166573"/>
          <path class="geo-warm" d="${exchange}" pathLength="1" stroke="url(#geo-water)"/>
          <path class="geo-up" d="${ascent}" pathLength="1" stroke="#993f21"/>
        </g>
        <path d="M224 255L252 255L250 227" stroke="#166573" stroke-width="7"/>
        <path d="M533 233L558 231L555 256" stroke="#993f21" stroke-width="7"/>
        <path d="M280 56V106M632 119V157" stroke="#46473c" stroke-width="2"/>
      </g>
      <g text-anchor="middle" fill="#333e36">
        <text x="280" y="44">火山口</text>
        <text x="632" y="107">热泉</text>
        <text class="geo-note" x="773" y="36" text-anchor="end">地热循环示意 · 非等比例</text>
        <text x="118" y="242" fill="#104f5c">冷水下渗</text>
        <text x="676" y="279" fill="#8a351a">热水上升</text>
        <text x="394" y="397" fill="#742a14">深部热源</text>
      </g>
    </svg>`;
  }
  // Local substitute when the publisher of the lake photograph is offline.
  function lamps(){
    const lights=Array.from({length:107},(_,i)=>{
      const x=400+360*Math.sin(i*3.27),y=214+(i%10)**2*1.65;
      const bright=i%5===1;
      return `<g opacity="${bright?1:.66}"><circle cx="${x}" cy="${y}" r="${bright?2:1}" fill="#ffebad"/>
        <path d="M${x} ${y+4}v${bright?26:9}" stroke="#fdb756" stroke-width="${bright?3:1}" stroke-dasharray="1 3" opacity=".6"/></g>`;
    }).join('');
    return `<svg class="jr-lamps" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="洱海渔灯插画，远山下点点金色渔灯在暗蓝的水面上摇曳">
      <defs><linearGradient id="lampSky" x2="0" y2="1"><stop stop-color="#14203c"/><stop offset=".43" stop-color="#986f7b"/><stop offset=".45" stop-color="#36445f"/><stop offset="1" stop-color="#061126"/></linearGradient></defs>
      <rect width="800" height="450" fill="url(#lampSky)"/>
      <circle cx="602" cy="91" r="24" fill="#fff1cf"/>
      <path d="M0 121l92-48 68 18 91 47 104-33 117 49 189-30 139-52v136H0Z" fill="#34364b"/>
      <path d="M0 151l83-41 127 43 90 12 165-25 111 29 154-61 70 18v82H0Z" fill="#202a3d"/>
      ${lights}</svg>`;
  }
  function chart(id){
    const prefectures=DALI_PREFECTURES.regions;
    return `<svg class="note-chart" viewBox="48 41 625 615" role="img" aria-label="云南省内位置示意，朱红色为${prefectures.find(r=>r.id===id).name}">
    <defs><clipPath id="note-mask">${DALI_MAP.regions.map(r=>`<path d="${r.path}"/>`).join('')}</clipPath></defs>
    <g clip-path="url(#note-mask)">
    <image href="assets/shanshui/province-scroll.webp" x="60" y="60" width="599" height="572" preserveAspectRatio="none"/>
    ${prefectures.map(r=>`<path d="${r.path}" fill="${r.id===id?'#ad301bdb':'#eee8db20'}" stroke="#fffaf1" stroke-width="1.6"/>`).join('')}</g>
    </svg>`;
  }
  return {geology,chart,lamps};
})();
