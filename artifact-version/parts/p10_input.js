/* ================= 手轮拖动 ================= */
(function(){
  const dial=$('#dial'); let st=null;
  const ang=e=>{const r=dial.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
  dial.addEventListener('pointerdown',e=>{
    if(!gate('wheel')) return;
    if(needPower()) return;
    st={a:ang(e),acc:0};try{dial.setPointerCapture(e.pointerId)}catch(_){}
    if(!ctxAudio) beep(1,.01,'sine',0);
    e.preventDefault();
  });
  dial.addEventListener('pointermove',e=>{
    if(!st) return;
    let a=ang(e), d=a-st.a; if(d>180)d-=360; if(d<-180)d+=360; st.a=a;
    S.wheelAngle+=d; st.acc+=d;
    let guard=0;
    while(st.acc>=DETENT&&guard++<40){st.acc-=DETENT;pulse(1)}
    while(st.acc<=-DETENT&&guard++<40){st.acc+=DETENT;pulse(-1)}
  });
  const end=()=>{st=null};
  dial.addEventListener('pointerup',end);dial.addEventListener('pointercancel',end);
})();

/* ================= 事件委托 ================= */
let active=null, pending=null;
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-id]'); if(!b) return;
  const id=b.dataset.id; if(id==='wheel') return;
  if(!ctxAudio){try{ctxAudio=new (window.AudioContext||window.webkitAudioContext)()}catch(_){}}
  if(!gate(id)){e.preventDefault();return}
  if(id==='jog+'||id==='jog-'){active=id;startHold(id);return}
  pending={id:id,el:b};
});
window.addEventListener('pointerup',e=>{
  if(active){endHold();active=null}
  if(pending){
    const p=pending;pending=null;
    const under=document.elementFromPoint(e.clientX,e.clientY);
    if(under&&(under===p.el||p.el.contains(under))) press(p.id);
  }
});
window.addEventListener('pointercancel',()=>{ if(active){endHold();active=null} pending=null; });
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-term]'); if(c){const k=c.dataset.term;$('#cTerm').textContent=V[k][1]+'  '+V[k][2];sayEn(V[k][0].replace(/\(.*?\)/g,''));return}
  const s=e.target.closest('[data-sayv]'); if(s){const k=s.dataset.sayv;sayEn(V[k][0].replace(/\(.*?\)/g,''));return}
  const tb=e.target.closest('[data-vtab]'); if(tb){showVocab(tb.dataset.vtab);return}
  const cf=e.target.closest('[data-cfil]'); if(cf){codeFilter=cf.dataset.cfil;showVocab('c');return}
  const fv=e.target.closest('[data-cfav]'); if(fv){const k=fv.dataset.cfav; if(codeFav.has(k))codeFav.delete(k);else codeFav.add(k); saveCodeFav(); const row=fv.closest('.crow'); if(codeFilter==='fav'){$('#codeList').innerHTML=codeRowsHtml()}else{const on=codeFav.has(k);row.classList.toggle('fav',on);fv.classList.toggle('on',on);fv.textContent=on?'✔':'○'} return}
  const vt=e.target.closest('[data-vsay]'); if(vt){const k=vt.dataset.vsay;sayEn(V[k][0].replace(/\(.*?\)/g,''));return}
});
$('#cNext').onclick=()=>{ sndClick(); G.idx++; enterStep(); };
$('#cSpeak').onclick=()=>{
  const st=G.mode==='guide'?activeStep():freeStep(); if(!st) return;
  const plain=stepText(st).replace(/<[^>]+>/g,'');
  const q=[[plain,'zh-CN',1]]; (st.terms||[]).slice(0,3).forEach(k=>{if(V[k])q.push([V[k][0].replace(/\(.*?\)/g,''),'en-US',.8])});
  const w=voiceOn;voiceOn=true;speakQueue(q);voiceOn=w;
};
$('#cPause').onclick=()=>{
  if(!('speechSynthesis' in window)) return;
  const ss=speechSynthesis;
  try{
    if(ss.paused){ss.resume();pauseUi(false)}
    else if(ss.speaking||ss.pending){ss.pause();pauseUi(true)}
    else toast('现在没有在朗读。点「🔊 听讲解」开始',1600);
  }catch(e){}
};
$('#cFree').onclick=()=>setMode('free');
$('#hintBtn').onclick=()=>{ if(G.mode==='guide'){ if(G.hideSt){G.hideSt=null;lastCoachSig='';renderCoach(true)} else toast('「跟我学」模式一直有提示。想自己试,切到「自己练」'); return } if(G.hint&&!G.hideSt){G.hint=false;lastCoachSig='';renderCoach(true);return} G.hideSt=null;G.hint=true; lastCoachSig=''; renderCoach(true); };
$('#cClose').onclick=()=>{ if(G.mode==='guide'){G.hideSt=activeStep()} else {G.hint=false} lastCoachSig='';renderCoach(true);updateHighlights(); if(G.mode==='guide') toast('提示已收起,点右上「💡 提示」可再打开',1800) };
$$('.seg button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#voiceBtn').onclick=()=>{voiceOn=!voiceOn;$('#voiceBtn').textContent=voiceOn?'🔊':'🔇';$('#voiceBtn').classList.toggle('dim',!voiceOn);if(!voiceOn&&window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){};toast(voiceOn?'语音讲解:开':'语音讲解:关')};
$('#menuBtn').onclick=showMenu;
$('#vocabBtn').onclick=showVocab;
window.addEventListener('resize',()=>{resizeCv();placeCoach()});
window.addEventListener('scroll',placeCoach,{passive:true});
if(!('speechSynthesis' in window)){$('#voiceBtn').style.display='none'}


$('#cOk').onclick=confirmStep;
$('#gTog').onclick=()=>{goalOpen=!goalOpen;goalSig='';renderGoals()};

$('#cAnim').onclick=showXDia;
