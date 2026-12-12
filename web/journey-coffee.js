/* Coffee controls share the reader's photograph, caption and pop-out viewer. */
window.mountCoffee=({stage,signal,select,reduced})=>{
  const {pourTargets,roastName}=JourneyBook;
  const total=pourTargets.at(-1);
  const slot=stage.querySelector('.jr-coffee-controls');
  const cherry=stage.querySelector('.jr-cherry');
  const reader=stage.closest('.jr-reader');
  let roast=50,water=0,frame=0;

  // The quantity is committed only after a complete pour. An interrupted pass
  // can be repeated when returning from another chapter.
  function stop(){
    cancelAnimationFrame(frame);
    frame=0;
  }
  signal.addEventListener('abort',stop,{once:true});
  cherry.addEventListener('click',()=>select(1),{signal});

  function roastStudy(copy){
    const slider=slot.querySelector('input'),label=slot.querySelector('output');
    const tasting={
      浅烘:'豆色偏浅，先从一口咖啡里找果酸和花香。',
      中烘:'颜色接近栗棕，留意果酸和甜感怎样交叠。',
      深烘:'豆色转深，试着分辨烘烤香和舌根留下的苦味。'
    };
    slider.value=roast;
    slider.oninput=()=>{
      roast=Number(slider.value);
      stage.style.setProperty('--roast-light',String(1.27-roast*.0059));
      stage.style.setProperty('--roast-warmth',String(.4-roast*.004));
      const name=roastName(roast);
      if(label.textContent===name)return;
      slider.setAttribute('aria-valuetext',name);
      label.textContent=name;
      copy.textContent=tasting[name]+' 拖动刻度，比较同一张照片的豆色模拟。实际风味还取决于产地、处理和冲煮。';
    };
    slider.oninput();
  }

  function pourStudy(copy){
    const initial=copy.textContent;
    const button=slot.querySelector('[data-pour]'),amount=slot.querySelector('output');
    const meter=slot.querySelector('progress');
    function measure(ml){
      amount.textContent=ml+' / '+total+' ml';
      meter.value=ml;
    }
    function settle(){
      const next=pourTargets.find(t=>t>water);
      measure(water);
      button.removeAttribute('aria-disabled');
      button.textContent=water===total?'再冲一杯':!water?'闷蒸 '+next+' ml':
        (water===pourTargets[0]?'二段':'三段')+' +'+(next-water)+' ml';
      copy.textContent=water===total?'三段注水完成。25 克'+roastName(roast)+'咖啡粉，注水 '+total+' 毫升，粉水比 1∶14。等最后几滴落下，轻轻摇匀。':
        water===pourTargets[1]?'水量到了 '+water+' 毫升。最后一次，沿粉床中心绕小圈，注到 '+total+' 毫升。':
        water?'先让咖啡粉吸水、排气。等鼓起的粉层慢慢落下来，再开始第二段注水。':initial;
    }
    settle();
    button.onclick=()=>{
      if(frame)return;
      if(water===total){water=0;settle();return;}
      const next=pourTargets.find(t=>t>water);
      if(reduced()){water=next;settle();return;}
      button.setAttribute('aria-disabled','true');
      const start=performance.now();
      function pour(now){
        const t=Math.min(1,Math.max(0,(now-start)/1350));
        measure(Math.round(water+(next-water)*t));
        if(t<1){frame=requestAnimationFrame(pour);return;}
        frame=0;water=next;settle();
      }
      frame=requestAnimationFrame(pour);
    };
  }

  function reset(i){
    stop();
    const restore=slot.contains(document.activeElement)||document.activeElement===cherry;
    const copy=reader.querySelector('.jr-text p');
    slot.innerHTML=[
      '<span>点一下枝头的红果</span><button class="jr-action" data-forward>采下红果 →</button>',
      '<span>水洗处理 · 生豆</span><button class="jr-action" data-forward>开始烘焙 →</button>',
      '<output aria-live="off"></output><input type="range" min="0" max="100" aria-label="烘焙深浅"><button class="jr-action" data-forward>研磨手冲 →</button>',
      '<span>25 g　88 °C</span><output aria-live="off"></output><button class="jr-action" data-pour></button>'+
      '<progress aria-label="累计注水量（毫升）" max="'+total+'"></progress>'
    ][i];
    if(i<3)slot.querySelector('[data-forward]').onclick=()=>select(i+1);
    if(i===2)roastStudy(copy);
    if(i===3)pourStudy(copy);
    if(restore)slot.querySelector('input,button').focus({preventScroll:true});
  }
  return {reset};
};
