/* A fixed photograph is lit in place, preserving the real silhouette and texture. */
(() => {
  const duration = 16000;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = (a, b, value) => {
    const t = clamp((value-a)/(b-a));
    return t*t*(3-2*t);
  };
  const mix = (a,b,t) => a+(b-a)*t;

  function prepare(canvas, photo) {
    // This panorama is only 1280 px wide; retain its full detail on larger displays.
    canvas.width = Math.min(photo.naturalWidth, Math.max(640, Math.round(canvas.clientWidth || 1280)));
    canvas.height = Math.round(canvas.width*photo.naturalHeight/photo.naturalWidth);
    const ctx=canvas.getContext('2d', {alpha:false});
    ctx.drawImage(photo,0,0,canvas.width,canvas.height);
    const original=ctx.getImageData(0,0,canvas.width,canvas.height);
    const frame=ctx.createImageData(canvas.width,canvas.height);
    const altitude=new Float32Array(canvas.width*canvas.height);
    const snow=new Float32Array(altitude.length);
    const sky=new Float32Array(altitude.length);
    const pixels=original.data;
    for(let y=0;y<canvas.height;y++){
      for(let x=0;x<canvas.width;x++){
        const i=y*canvas.width+x,j=i*4;
        const r=pixels[j],g=pixels[j+1],b=pixels[j+2];
        const brightness=(r+g+b)/3;
        const nx=x/canvas.width,ny=y/canvas.height;
        // Height in the photograph is an artistic proxy for the sunlit boundary.
        // Minor slope variations prevent a perfectly straight band of light.
        snow[i]=smooth(65,185,brightness)*smooth(-12,13,r-b);
        altitude[i]=ny+.028*(nx-.55)+.014*Math.sin(nx*17)
          +.008*Math.sin(nx*51)-.035*snow[i];
        sky[i]=smooth(11,32,b-r)*smooth(32,92,brightness)*(1-smooth(.55,.65,ny));
        frame.data[j+3]=255;
      }
    }
    return t => {
      const boundary=mix(.265,.685,smooth(.13,.91,t));
      const day=smooth(0,1,t);
      const warmth=smooth(.12,.43,t)*(1-smooth(.61,1,t));
      const rose=smooth(.13,.28,t)*(1-smooth(.29,.46,t));
      const out=frame.data;
      for(let i=0,j=0;i<altitude.length;i++,j+=4){
        const r=pixels[j],g=pixels[j+1],b=pixels[j+2];
        const skyMix=sky[i];
        const light=(1-skyMix)*smooth(boundary+.034,boundary-.025,altitude[i])*smooth(.13,.33,t);
        const snowLight=light*snow[i];
        const ambient=mix(.36,.72,day);
        const skyR=r*mix(.40,.99,day)+rose*10*smooth(.06,.48,altitude[i]);
        const skyG=g*mix(.54,1.04,day);
        const skyB=b*mix(.72,1.03,day);
        const baseR=r*ambient+2;
        const baseG=g*mix(.43,.84,day)+5;
        const baseB=b*mix(.64,.98,day)+11*(1-day);
        const litR=r*mix(.96,1.09,day)+10*warmth*snowLight;
        const litG=g*mix(.94,1.02,day)*(1-.13*warmth-.13*rose);
        const litB=b*mix(.92,1.01,day)*(1-.42*warmth);
        out[j]=mix(mix(baseR,litR,light)+6*warmth*snowLight,skyR,skyMix);
        out[j+1]=mix(mix(baseG,litG,light),skyG,skyMix);
        out[j+2]=mix(mix(baseB,litB,light),skyB,skyMix);
      }
      ctx.putImageData(frame,0,0);
    };
  }

  const moments=[
    [.12,'天色未明','山谷还沉在冷蓝色的阴影里。'],
    [.31,'第一缕晨光','最高处的雪脊先接住光。'],
    [.64,'日照金山','暖光渐次铺展，阴影仍留在谷底。'],
    [.88,'群峰初醒','金色转向柔和的晨白。'],
    [1.01,'晨光满山','山脊明亮起来，远处山谷依旧幽深。']
  ];

  window.mountMeiliDawn = host => {
    const root=host.querySelector('.meili-dawn');
    if(!root)return ()=>{};
    const photo=root.querySelector('img'),canvas=root.querySelector('canvas');
    const play=root.querySelector('[data-dawn-play]'),seek=root.querySelector('input');
    const stage=root.querySelector('[data-dawn-stage]'),description=root.querySelector('[data-dawn-description]');
    const elapsed=root.querySelector('[data-dawn-elapsed]');
    const clock=ms=>'0:'+String(Math.floor(ms/1000)).padStart(2,'0');
    root.querySelector('[data-dawn-duration]').textContent=clock(duration);
    let draw,position=0,animation=0,started=0,lastDraw=0,playing=false,disposed=false;
    function paint(value){
      position=clamp(value);
      draw?.(position);
      seek.value=Math.round(position*1000);
      seek.style.setProperty('--dawn-progress',(position*100)+'%');
      const time=clock(position*duration);
      if(elapsed.textContent!==time)elapsed.textContent=time;
      const [,title,copy]=moments.find(([end])=>position<end);
      if(stage.textContent!==title){
        stage.textContent=title;
        description.textContent=copy;
      }
      seek.setAttribute('aria-valuetext',title+'，'+Math.round(position*100)+'%');
    }
    function pause(){
      playing=false;
      cancelAnimationFrame(animation);
      if(draw)play.textContent=position>=1?'↻ 重播日出':'▶ '+(position>0?'继续日出':'开始日出');
    }
    function tick(now){
      if(disposed||!playing)return;
      if(root.getBoundingClientRect().width===0||document.hidden||document.querySelector('dialog[open]')){pause();return;}
      const value=(now-started)/duration;
      if(now-lastDraw>=42||value>=1){paint(value);lastDraw=now;}
      if(value>=1){pause();return;}
      animation=requestAnimationFrame(tick);
    }
    play.onclick=()=>{
      if(playing){pause();return;}
      if(position>=1)paint(0);
      playing=true;
      started=performance.now()-position*duration;
      lastDraw=0;
      play.textContent='Ⅱ 暂停';
      animation=requestAnimationFrame(tick);
    };
    seek.oninput=()=>{
      pause();
      paint(Number(seek.value)/1000);
      pause();
    };
    root.querySelector('[data-dawn-reset]').onclick=()=>{pause();paint(0);pause();};
    const visibility=()=>{if(document.hidden)pause();};
    document.addEventListener('visibilitychange',visibility);
    const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&playing)pause();});
    observer.observe(root);
    photo.decode().then(()=>{
      if(disposed)return;
      draw=prepare(canvas,photo);
      paint(0);
      root.classList.add('is-ready');
      play.disabled=seek.disabled=root.querySelector('[data-dawn-reset]').disabled=false;
    }).catch(()=>{
      if(!disposed)description.textContent='动画暂时无法加载，可继续查看下方实拍。';
    });
    return ()=>{
      disposed=true;
      pause();
      observer.disconnect();
      document.removeEventListener('visibilitychange',visibility);
    };
  };
})();
