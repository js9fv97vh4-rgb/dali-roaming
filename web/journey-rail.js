/* Each leg is a short photographic essay. Only decoded photographs enter the cut. */
window.mountRail=({stage,signal,select,index,reduce,steps,onFrame})=>{
  const visual=stage.querySelector('.jr-visual'),still=stage.querySelector('.jr-photo');
  const play=stage.querySelector('[data-depart]'),sound=stage.querySelector('[data-wheels]');
  const live=stage.querySelector('[data-train-status]'),meter=stage.querySelector('progress');
  const stops=JOURNEY_STEPS.rail;
  let at=index,elapsed=0,last=0,raf=0,running=false,audio,noise,beat=-1;
  let shots=[],visible,duration=0;

  // Slow push along the vanishing point, sideways drift over the roofs, then settle.
  function frame(t){
    let front=shots[0];
    for(const [i,shot] of shots.entries()){
      const {node,photo}=shot;
      if(!shot.ready)continue;
      const pos=t*shots.length-i;
      const mix=Math.max(0,Math.min(1,pos/.29+.5));
      const u=Math.max(0,Math.min(1,(pos+(i ? .15 : 0))/(i===0||i===shots.length-1?1.15:1.3)));
      if(i)node.style.opacity=String(mix*mix*(3-2*mix));
      if(mix>=.5)front=shot;
      const lastShot=i===shots.length-1;
      const scale=lastShot?1+.09*(1-u)**2:1+.135*u;
      if(photo===JOURNEY_PHOTOS.arches||photo===JOURNEY_PHOTOS.roofs){
        node.style.transform='translateX('+(4.8-9.6*u)+'%) scale(1.12)';
      }else{
        node.style.transform='scale('+scale+')';
      }
    }
    if(front!==visible){
      visible=front;
      onFrame(front.photo);
    }
  }
  function clack(speed){
    if(!audio||sound.getAttribute('aria-pressed')!=='true'||speed<.12)return;
    const tick=Math.floor(beat);
    const s=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();
    s.buffer=noise;filter.type='lowpass';filter.frequency.value=tick%2?510:820;
    const now=audio.currentTime;
    gain.gain.setValueAtTime(.2*speed,now);gain.gain.exponentialRampToValueAtTime(.0003,now+.096);
    s.connect(filter).connect(gain).connect(audio.destination);s.start(now);
  }
  function ui(){
    stage.classList.toggle('rolling',running);
    play.textContent=running?'暂停列车':elapsed?'继续行驶':at===steps.length-1?'重乘一程':'发车去'+stops[at+1]+' →';
    live.textContent=elapsed?(running?'行驶中':'已暂停')+' · 开往'+stops[at+1]:'停靠 · '+stops[at];
    meter.value=duration?elapsed/duration:0;
  }
  function pause(){
    running=false;
    cancelAnimationFrame(raf);
    ui();
  }
  function clear(){
    for(const shot of shots.slice(1))shot.node.remove();
    still.style.transform='';
    shots=[];
  }
  function reset(i){
    clear();
    at=i;elapsed=0;beat=0;
    const {photo,via=[]}=steps[i];
    duration=3200*(via.length+2);
    visible={photo,node:still,ready:true};
    shots=[visible];
    pause();
    if(reduce||!steps[i+1])return;
    const next=steps[i+1];
    for(const p of [...via,next.photo]){
      const node=new Image();
      node.alt='';node.className='jr-shot';node.dataset.photoManaged='true';
      node.fetchPriority='low';
      node.style.objectPosition=p===next.photo?next.focus:'50% 50%';
      const shot={node,photo:p,ready:false};
      // Preload the next leg only. A missing cut leaves the last good frame in view.
      node.onload=()=>{shot.ready=true;};
      node.src=p.src;
      visual.append(node);
      shots.push(shot);
    }
  }
  function tick(now){
    if(!running)return;
    if(document.hidden||stage.closest('[hidden]')||document.querySelector('dialog[open]')){pause();return;}
    const dt=Math.max(0,Math.min(85,now-last));
    last=now;elapsed=Math.min(duration,elapsed+dt);
    const t=elapsed/duration,speed=Math.sin(t*Math.PI);
    const prior=beat;beat+=dt*speed/205;
    if(Math.floor(beat)>Math.floor(prior))clack(speed);
    frame(t);
    meter.value=t;
    if(t>=1){
      // Hand off the decoded arrival to the still layer before removing the reel.
      const target=shots.at(-1);
      if(target.ready){
        still.src=target.node.src;
        still.style.objectPosition=steps[at+1].focus;
      }
      select(at+1);
      return;
    }
    raf=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(running)return pause();
    if(at===steps.length-1||reduce)return select((at+1)%steps.length);
    const header=document.querySelector('.site-header');
    if(header&&visual.getBoundingClientRect().top<header.getBoundingClientRect().bottom){
      visual.parentElement.scrollIntoView({block:'start',behavior:'smooth'});
    }
    running=true;last=performance.now();elapsed=elapsed||1;
    ui();raf=requestAnimationFrame(tick);
  };
  sound.hidden=reduce;
  sound.onclick=async()=>{
    if(!window.AudioContext){sound.textContent='此设备不支持音效';return;}
    try{
      if(!audio){
        audio=new AudioContext();noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.11),audio.sampleRate);
        const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      const on=sound.getAttribute('aria-pressed')!=='true';
      if(on)await audio.resume();else await audio.suspend();
      sound.setAttribute('aria-pressed',String(on));sound.textContent=on?'关闭轮声':'开启轮声';
    }catch{sound.textContent='轮声暂不可用';}
  };
  signal.addEventListener('abort',()=>{pause();clear();audio?.close();});
  return {reset,pause};
};
