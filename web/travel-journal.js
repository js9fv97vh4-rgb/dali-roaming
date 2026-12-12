/* One stamp per experience, essay or individual letter. Reading never adds a bookmark. */
(() => {
  const storageKey='yunnan-journal-v1';
  const letters=JOURNEY_STEPS.notes.map((_,i)=>'notes/'+i);
  const entries=new Set(['dawn',...Object.keys(JOURNEY_NAMES).filter(k=>k!=='notes'),...letters]);
  let read=new Set();
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(storageKey)||'[]');
      read=new Set(Array.isArray(data)?data.filter(id=>entries.has(id)):[]);
    }catch{}
  }
  restore();
  function mark(id){
    if(!entries.has(id)||read.has(id))return;
    read.add(id);
    try{localStorage.setItem(storageKey,JSON.stringify([...read]));}catch{}
  }
  function progress(){
    const marked=new Set();
    for(const key of TravelSaved.get('stories')){
      if(!journeyBookmark(key))continue;
      marked.add(key==='meili/dawn'?'dawn':key.startsWith('notes/')?key:key.split('/')[0]);
    }
    const count=set=>letters.filter(id=>set.has(id)).length;
    return {read:new Set(read),marked,total:entries.size,notes:{read:count(read),marked:count(marked)}};
  }
  window.addEventListener('storage',e=>{
    if(e.key!==null&&e.key!==storageKey)return;
    restore();window.dispatchEvent(new Event('journalchange'));
  });
  window.addEventListener('destinationchange',()=>{
    if(DaliViews.parse(location.hash).dawn)mark('dawn');
  });
  window.TravelJournal={mark,progress};
})();
