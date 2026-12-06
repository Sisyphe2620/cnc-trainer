/* ================= 引导教练 ================= */
const coach=$('#coach');
function curSteps(){return LV.steps||[]}
function stepTargets(st){const t=typeof st.target==='function'?st.target():st.target;return (t||[]).filter(Boolean)}
function recovery(){
  if(!(S.power&&S.booted)||!S.userAlarm) return null;
  if(S.estop) return {t:'do',target:A('estop'),ids:A('estop','reset'),text:'急停被按下了。点红色 <b>E-STOP</b> 把它松开,再按 <b>RESET</b>。',why:'急停之后必须先确认安全,再松开、复位。',terms:['estop','reset']};
  if(S.alarm) return {t:'do',target:A('reset'),ids:A('reset'),text:'出现报警:<b>'+S.alarm.text+'</b>。先按 <b>RESET</b> 清除报警,再把刀退回安全位置。',why:'报警期间机床不会动。撞刀或超程后,要往<b>相反方向</b>慢慢退出来。',terms:['alarm','reset','crash','overtravel']};
  return null;
}
function activeStep(){
  if(G.mode!=='guide'||!LV) return null;
  const r=recovery(); if(r) return r;
  return curSteps()[G.idx]||null;
}
function freeStep(){ // 自己练模式下,为提示找第一个尚未完成的步骤
  if(!LV) return null;
  const r=recovery(); if(r) return r;
  return curSteps().find(s=>s.t==='do'&&!s._done)||curSteps()[curSteps().length-1];
}
function gate(id){
  if(G.mode!=='guide'||!LV) return true;
  if(id==='estop') return true;
  const st=activeStep(); if(!st) return true;
  if(st.t==='info'){ nudgeCoach('先读完这一步,点「下一步」'); return false; }
  const ids=st.ids||st.allow||stepTargets(st);
  const ok=ids.some(i=>i===id||(i.endsWith('*')&&id.startsWith(i.slice(0,-1))));
  if(!ok){
    if(G.hideSt){G.hideSt=null;lastCoachSig=''}
    const nm=stepTargets(st).slice(0,2).map(i=>{const e=elOf(i);return e?'「'+e.textContent.replace(/\s+/g,' ').trim()+'」':''}).filter(Boolean).join('、');
    nudgeCoach(nm?'现在请按发亮的黄色按钮:'+nm:'现在请先按发亮的黄色按钮');
  }
  return ok;
}
function nudgeCoach(t){ coach.classList.remove('shake');void coach.offsetWidth;coach.classList.add('shake');toast(t,1500);beep(300,.08,'square',.03); }

function coachStep(){const st=G.mode==='guide'?activeStep():(G.hint?freeStep():null);return (st&&st===G.hideSt)?null:st}
function needOk(st){return !!(st&&st.confirm&&st.t==='do'&&G.mode==='guide'&&!recovery())}
function confirmStep(){
  const st=activeStep(); if(!needOk(st)) return;
  if(st.check()){ $('#cFail').textContent='';sndOk();G.idx++;enterStep(); return }
  let why=S.jog?'方向键还按着,要先松手。':'';
  if(!why&&st.dyn) why=st.dyn();
  if(!why) why='数值还没到目标范围。';
  $('#cFail').textContent='❌ 这次操作不对:'+why;
  nudgeCoach('这次操作不对,再调一调');
  placeCoach();
}
function stepText(st){return typeof st.text==='function'?st.text():st.text}
function enterStep(){
  G.okSince=0;G.hint=false;$('#cFail').textContent='';
  const st=activeStep(); if(!st) return;
  (st.terms||[]).forEach(k=>{seen[k]=true});saveProg();
  G.lastSpeak='';try{pauseUi(false)}catch(e){}
  renderCoach(true);
  if(st.explain&&G.mode==='guide'&&!recovery()){
    const html=st.explain();
    modal(html+`<div class="btnrow"><button class="btn sec" id="exSay">🔊 听讲解</button><button class="btn" id="exOk">我看懂了 ›</button></div>`);
    $('#exSay').onclick=()=>{const w=voiceOn;voiceOn=true;speakQueue([[(st.say?st.say():stepText(st)).replace(/<[^>]+>/g,''),'zh-CN',1]]);voiceOn=w};
    $('#exOk').onclick=()=>{closeModal();if(G.idx===curSteps().indexOf(st)){G.idx++;enterStep()}};
  }
}
let lastCoachSig='';
function renderCoach(force){
  const st=coachStep();
  if(!st||!LV){coach.style.display='none';lastCoachSig='';return}
  const idxTxt=G.mode==='guide'&&!recovery()?`第 ${G.idx+1}/${LV.steps.length} 步`:(recovery()?'⚠ 出了点状况':'提示');
  const txt=stepText(st);
  const sig=idxTxt+txt+(st.t)+(recovery()?'R':'')+(needOk(st)?'C':'');
  if(force||sig!==lastCoachSig){
    lastCoachSig=sig;
    $('#cStep').textContent=idxTxt;
    $('#cText').innerHTML=txt;
    $('#cTerm').textContent='';$('#cChips').innerHTML=(st.terms||[]).map(k=>V[k]?`<button class="chip" data-term="${k}">${V[k][0]} 🔊</button>`:'').join('');
    $('#cWhy').style.display=st.why?'block':'none';$('#cWhy').open=false;$('#cWhyTx').innerHTML=st.why||'';
    $('#cNext').style.display=(st.t==='info'&&G.mode==='guide')?'inline-block':'none';
    $('#cWait').style.display=(st.t==='do')?'inline':'none';$('#cWait').textContent=needOk(st)?'⏳ 调好后点「确定」':'⏳ 等你操作';
    $('#cOk').style.display=needOk(st)?'inline-block':'none';
    $('#cFree').style.display=G.mode==='guide'?'inline':'none';
    $('#cAnim').style.display=st.anim?'inline':'none';
    coach.style.display='block';
    const key=sig;
    if(G.lastSpeak!==key){G.lastSpeak=key;
      const plain=txt.replace(/<[^>]+>/g,'');
      const q=[[plain,'zh-CN',1]];
      (st.terms||[]).slice(0,2).forEach(k=>{if(V[k]) q.push([V[k][0].replace(/\(.*?\)/g,''),'en-US',.8])});
      if(G.mode==='guide') speakQueue(q);
    }
    scrollToTarget(st);
  }
  const d=st.dyn?st.dyn():'';
  const de=$('#cDyn'); if(de.textContent!==d) de.textContent=d;
}
function elOf(id){return $(`[data-id="${id}"]`)||$(`[data-t="${id}"]`)}
function scrollToTarget(st){
  const ids=stepTargets(st);const el=ids.length?elOf(ids[0]):null; if(!el) return;
  if($('#top').contains(el)) return;
  const vh=window.innerHeight;
  const topH=Math.max(0,$('#top').getBoundingClientRect().bottom);
  const r=el.getBoundingClientRect();
  if(r.height>vh*0.6) return;
  let dy=0;
  if(r.top<topH+6) dy=r.top-topH-14;            // 被顶部挡住:只往回滚一点点
  else if(r.bottom>vh-6) dy=r.bottom-vh+14;      // 在屏幕下面看不到:只滚到刚好露出来
  if(Math.abs(dy)>2){
    const max=Math.max(0,document.documentElement.scrollHeight-vh);
    window.scrollTo({top:clamp(scrollY+dy,0,max),behavior:'smooth'});
  }
}
function placeCoach(){
  if(coach.style.display!=='block') return;
  const st=coachStep(); if(!st) return;
  const ids=stepTargets(st); const el=ids.length?elOf(ids[0]):null;
  const vw=innerWidth, vh=innerHeight, bw=coach.offsetWidth, bh=coach.offsetHeight;
  const arrow=$('#arrow');
  if(!el){coach.style.left=(vw-bw)/2+'px';coach.style.top='120px';arrow.style.display='none';return}
  const r=el.getBoundingClientRect(), topH=$('#top').getBoundingClientRect().bottom;
  const big=r.height>150;
  let top, below=true;
  const spaceBelow=vh-r.bottom-12, spaceAbove=r.top-topH-12;
  if(big){
    arrow.style.display='none';
    if(el.dataset.t==='panel') top=r.top-bh-8; else top=r.bottom+10;
  }else{
    arrow.style.display='block';
    if(r.top<vh*0.55&&spaceBelow>=bh) below=true;
    else if(spaceAbove>=bh) below=false;
    else below=spaceBelow>=spaceAbove;
    top=below?r.bottom+14:r.top-bh-14;
  }
  top=clamp(top,topH+4,vh-bh-6);
  const left=clamp(r.left+r.width/2-bw/2,8,vw-bw-8);
  coach.style.left=left+'px';coach.style.top=top+'px';
  if(!big){
    const ax=clamp(r.left+r.width/2-left-8,14,bw-30);
    arrow.style.left=ax+'px';
    if(below){arrow.style.top='-7px';arrow.style.bottom='auto'}else{arrow.style.bottom='-7px';arrow.style.top='auto'}
  }
}
function updateHighlights(){
  $$('.hl').forEach(e=>e.classList.remove('hl'));
  const st=coachStep();
  if(!st||!LV) return;
  stepTargets(st).forEach(id=>{const e=elOf(id);if(e&&e.tagName!=='SECTION'&&!(e.dataset.t==='view'||e.dataset.t==='screen'||e.dataset.t==='panel'))e.classList.add('hl')});
  const ids=stepTargets(st); const first=ids.length?elOf(ids[0]):null;
  if(first&&(first.dataset.t==='view'||first.dataset.t==='screen')) first.classList.add('hl');
}
function checkSteps(){
  if(!LV) return;
  if(G.mode==='free'){ for(const s of LV.steps){ if(s.t!=='do'||s._done) continue; if(s.check&&s.check()) s._done=true; else break; } }
  else LV.steps.forEach(s=>{ if(s.t==='do'&&!s._done&&s.check&&s.check()) s._done=true; });
  // L2 标志
  if(LV.key==='lathe-2'){
    if(S.mode==='JOG'&&S.xm>=130&&S.xm<=140&&S.zm>=330&&S.zm<=336&&!S.jog) S.l2.jog=true;
    if(S.mode==='HANDLE'&&Math.abs(S.zm-326.5)<=0.005) S.l2.wheel=true;
  }
  if(LV.key==='mill-3'){
    if(S.mode==='JOG'&&S.xm>=-215&&S.xm<=-200&&S.ym>=-175&&S.ym<=-160&&S.zm>=-130&&S.zm<=-115&&!S.jog) S.l2.jog=true;
    if(S.mode==='HANDLE'&&Math.abs(S.zm+120)<=0.005) S.l2.wheel=true;
  }
  if(G.mode==='guide'&&!recovery()){
    const st=curSteps()[G.idx];
    if(st&&st.t==='do'){
      if(st.confirm){ G.okSince=0; }
      else if(st.check()){ if(!G.okSince) G.okSince=T; else if(T-G.okSince>0.45){ sndOk(); G.idx++; enterStep(); } }
      else G.okSince=0;
    }
  }
  if(LV.done()){ if(!S.doneAt) S.doneAt=T; else if(T-S.doneAt>0.9&&!S.finished){ S.finished=true; levelDone(); } } else S.doneAt=0;
}
function levelDone(){
  doneLv[LV.key]=true;LV.learn.forEach(k=>{seen[k]=true});saveProg();sndOk();setTimeout(sndOk,350);
  coach.style.display='none';
  const chips=LV.learn.map(k=>V[k]?`<div class="vrow"><div class="e"><b>${V[k][0]}</b><i>${V[k][2]}</i></div><div class="z">${V[k][1]}</div><button data-sayv="${k}">🔊</button></div>`:'').join('');
  const lst=COURSE[LV.machine], ix=lst.findIndex(l=>l.key===LV.key), nx=lst[ix+1], next=!!nx;
  modal(`<h2>🎉 ${LV.title} 完成!</h2>${LV.after?'<p>'+LV.after+'</p>':''}<p class="sub">你学会的英文词(点喇叭听发音):</p>${chips}
   <div class="btnrow">${G.mode==='guide'?'<button class="btn sec" id="mRe">自己再练一遍</button>':'<button class="btn sec" id="mRe">再练一遍</button>'}
   ${next?'<button class="btn" id="mNext">下一课 ›</button>':''}<button class="btn sec" id="mMenu">课程表</button></div>`);
  const kk=LV.key;$('#mRe').onclick=()=>{closeModal();startLevel(kk,'free')};
  if(next) $('#mNext').onclick=()=>{closeModal();startLevel(nx.key,'guide')};
  $('#mMenu').onclick=()=>{closeModal();showMenu()};
}


/* ===== 自己练:目标清单 ===== */
let goalSig='',goalOpen=false;
function renderGoals(){
  const box=$('#goals'); if(!box) return;
  if(!LV||!LV.steps||G.mode!=='free'||LV.kind==='theory'){ box.style.display='none';goalSig='';return }
  const ds=LV.steps.filter(s=>s.t==='do'&&s.goal);
  if(!ds.length){ box.style.display='none';return }
  const ci=ds.findIndex(s=>!s._done), n=ds.filter(s=>s._done).length;
  const sig=ds.map(s=>s._done?1:0).join('')+goalOpen+LV.key;
  if(sig===goalSig) return; goalSig=sig;
  box.style.display='block';
  $('#gCur').innerHTML=ci<0?'🎉 目标全部达成!':'🎯 目标 '+(n+1)+'/'+ds.length+':<b>'+ds[ci].goal+'</b>';
  $('#gTog').textContent=goalOpen?'收起 ▴':'清单 ▾';
  const gl=$('#gList'); gl.style.display=goalOpen?'block':'none';
  gl.innerHTML=ds.map((s,i)=>'<div class="'+(s._done?'d':(i===ci?'c':''))+'">'+(s._done?'✔ ':(i===ci?'▶ ':'○ '))+(i+1)+'. '+s.goal+'</div>').join('');
}
