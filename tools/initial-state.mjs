// Resolve the saved filter before the first paint. The same attributes are
// updated by site.js when a learner changes level; content stays visible if JS
// or storage is unavailable.
export function installInitialState(doc) {
  const anchors={};
  for(const node of doc.querySelectorAll('[id]')) {
    const level=node.closest('[data-level]')?.dataset.level;
    if(level)anchors[node.id]=level;
  }
  const script=doc.createElement('script');script.dataset.initialState='';
  script.textContent=`(()=>{const levels=['all','beginner','intermediate','professional'];const anchors=${JSON.stringify(anchors).replace(/</g,'\\u003c')};let saved,anchor;try{saved=localStorage.getItem('lessons:level:v1');}catch{}try{anchor=anchors[decodeURIComponent(location.hash.slice(1))];}catch{}const requested=new URLSearchParams(location.search).get('level');const fixed=document.documentElement.dataset.lessonLevel;document.documentElement.dataset.learningLevel=fixed||anchor||(levels.includes(requested)?requested:levels.includes(saved)?saved:'all');})();`;
  doc.head.append(script);
}
