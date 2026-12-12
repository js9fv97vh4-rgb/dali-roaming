/* The fragment carries only public catalogue keys. Resolve all labels and URLs locally. */
window.RoamingList=(()=>{
  const cityIds=['erhai','lijiang','kunming',...Object.keys(FIELD_GUIDE)];
  function decode(raw){
    const ids=new Map();
    if(!raw||raw.length>4096)return ids;
    // In large lists only, group identifiers by destination to avoid repeating the city key.
    const tokens=raw.startsWith('!')?raw.slice(1).split('~').flatMap(group=>{
      const [city,ids,extra]=group.split(':');
      if(!ids||extra!==undefined||(!cityIds.includes(city)&&city!=='stories'))return [];
      return ids.split(',').map(id=>city+'.'+id);
    }):raw.split('~');
    for(const token of tokens){
      const match=/^([a-z]+)\.([a-z0-9-]+(?:\/[a-z0-9]+)?)$/.exec(token);
      if(!match)continue;
      const [,city,id]=match;
      if(city==='stories'?!journeyBookmark(id):!cityIds.includes(city))continue;
      if(!ids.has(city))ids.set(city,new Set());
      ids.get(city).add(id);
    }
    return ids;
  }
  function encode(items){
    const simple=items.map(item=>item.city+'.'+item.id).join('~');
    if(simple.length<=1700)return simple;
    const groups=new Map();
    for(const {city,id} of items){
      if(!groups.has(city))groups.set(city,[]);
      groups.get(city).push(id);
    }
    return '!'+[...groups].map(([city,ids])=>city+':'+ids.join(',')).join('~');
  }
  function collect(get,places,names){
    const items=[];
    for(const city of cityIds){
      const ids=get(city);
      if(!ids?.size)continue;
      for(const {id,name} of places[city]()||[]){
        if(ids.has(id))items.push({city,id,name,group:names[city],href:'#'+city+'?'+(city==='erhai'?'scene':'spot')+'='+id});
      }
    }
    for(const id of get('stories')||[]){
      const entry=journeyBookmark(id);
      if(entry)items.push({city:'stories',id,group:'主题漫游',...entry});
    }
    return items;
  }
  function slug(view){
    if(view.dawn)return 'dawn';
    if(view.story==='notes')return 'notes-'+view.step;
    if(view.story)return view.story;
    if(view.scene||view.spot)return view.page+'-'+(view.scene||view.spot);
    return view.page;
  }
  // Social scrapers fetch the HTML before the hash. Preserve the exact frame for readers.
  function link(items){
    const view=DaliViews.parse(location.hash);
    const page=items?'list':slug(view);
    const url=new URL('share/'+page+'/',location.href);
    url.hash=items?'stories?list='+encode(items):DaliViews.format(view);
    return url.href;
  }
  function poster(items,title){
    const canvas=document.createElement('canvas');
    // Small collections use a tall landscape illustration. Longer lists keep every item.
    const top=410+Math.max(0,5-items.length)*108;
    const height=top+items.length*115+146;
    const scale=Math.min(1,8000/height);
    canvas.width=Math.ceil(900*scale);canvas.height=Math.ceil(height*scale);
    const c=canvas.getContext('2d');
    c.scale(scale,scale);
    c.fillStyle='#f8f4ea';c.fillRect(0,0,900,height);
    const text=(str,x,y,size,color,serif=false,width=772)=>{
      c.fillStyle=color;c.font='500 '+size+'px '+(serif?'"Songti SC","Noto Serif CJK SC",serif':'"PingFang SC","Microsoft Yahei",sans-serif');
      c.fillText(str,x,y,width);
    };
    const red='#a43b26',ink='#1e4138';
    c.fillStyle='#edc7a0';c.beginPath();c.arc(709,158,93,0,2*Math.PI);c.fill();
    c.save();c.scale(1,(top-37)/373);
    const ridges=['#bcc7b8','#809c8d','#42695e','#21483f'];
    ridges.forEach((color,i)=>{
      c.beginPath();c.moveTo(0,373);
      for(let x=0;x<=900;x+=2){
        const y=236+i*33+Math.sin(x/88+i*3)*24+Math.cos(x/37+i)*9+Math.sin(x/14+i)*3;
        c.lineTo(x,y);
      }
      c.lineTo(900,373);c.fillStyle=color;c.fill();
    });
    c.restore();
    text('Y U N N A N    /    R O A M I N G',62,73,21,red);
    text(title,58,160,62,ink,true);
    text('旅行手记    ·    '+items.length+' 处收藏',62,top-75,24,'#fff8e8');
    items.forEach((item,i)=>{
      const y=top+115*i;
      text(String(i+1).padStart(2,'0'),62,y+66,31,red);
      text(item.group,145,y+31,22,red);
      text(item.name,145,y+78,35,ink,true,693);
      c.fillStyle='#d6d2c6';c.fillRect(62,y+102,776,1.5);
    });
    text('云南漫游',62,height-68,32,ink,true);
    text('山水  /  城市  /  日常',590,height-68,24,red);
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'));
  }
  async function download(items,title){
    const url=URL.createObjectURL(await poster(items,title));
    const a=document.createElement('a');
    a.download=title+'.png';a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  return {encode,decode,collect,link,slug,download};
})();
