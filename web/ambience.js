/* Locally synthesized soundscapes. Create the graph only during a deliberate tap. */
window.mountAmbience=(button,label,scene)=>{
  const Audio=window.AudioContext||window.webkitAudioContext;
  const controller=new AbortController(),opts={signal:controller.signal};
  let ctx;
  const wind=label==='山风';
  button.title='合成环境音 · '+label;
  function stop(){
    const old=ctx;
    ctx=null;
    old?.close().catch(()=>{});
    button.setAttribute('aria-pressed','false');
    button.textContent='开启'+label;
  }
  function compose(audio){
    const buffer=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const output=audio.createGain();
    output.gain.value=0;output.gain.linearRampToValueAtTime(1,audio.currentTime+.55);
    output.connect(audio.destination);
    function layer(frequency,q,volume,rate){
      const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
      src.buffer=buffer;src.loop=true;
      filter.type='bandpass';filter.Q.value=q;filter.frequency.value=frequency;
      gain.gain.value=volume;
      const swell=audio.createOscillator(),depth=audio.createGain();
      swell.frequency.value=rate;depth.gain.value=volume*.43;
      swell.connect(depth).connect(gain.gain);swell.start();
      src.connect(filter).connect(gain).connect(output);src.start(0,Math.random()*4);
    }
    if(wind){layer(255,1.1,.42,.093);layer(580,3,.16,.17);}
    else{layer(480,.55,.21,.21);layer(1750,.9,.085,.38);layer(3650,2,.036,1.6);}
  }
  button.addEventListener('click',async()=>{
    if(ctx)return stop();
    try{
      const audio=ctx=new Audio();
      compose(audio);
      await audio.resume();
      if(audio!==ctx)return;
      button.setAttribute('aria-pressed','true');
      button.textContent='关闭'+label;
    }catch{stop();button.textContent='声音暂不可用';}
  },opts);
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&ctx)stop();});
  observer.observe(scene);
  window.addEventListener('pagehide',stop,opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();},opts);
  document.addEventListener('focusin',event=>{if(ctx&&event.target.closest('dialog'))stop();},opts);
  return ()=>{controller.abort();observer.disconnect();stop();};
};
