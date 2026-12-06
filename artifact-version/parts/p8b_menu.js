/* ================= 理论课播放器 / 课程表 ================= */
let curMachine='lathe'; try{ curMachine=localStorage.getItem('cnc_mach')==='mill'?'mill':'lathe' }catch(e){}
const KIND_ICON={theory:'📖 理论',sim:'🎮 操作',prog:'⌨ 编程'};
function termRows(keys){
  return (keys||[]).filter(k=>V[k]).map(k=>{seen[k]=true;return `<div class="vrow"><div class="e"><b>${V[k][0]}</b><i>${V[k][2]}</i></div><div class="z">${V[k][1]}</div><button data-vsay="${k}">🔊</button></div>`}).join('');
}
let TH=null;
function showTheory(key){
  const L=COURSE_BY_KEY[key];
  if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}
  LV=null;setMachine(L.machine);coach.style.display='none';lastCoachSig='';$('#prog').textContent='';
  $('#ttl').innerHTML=L.title+'<small>'+L.en+'</small>';
  TH={key,L,ci:0,phase:'cards',qi:0,score:0,answered:false};
  renderTheory();
}
function renderTheory(){
  const {L}=TH;
  if(TH.phase==='cards'){
    const c=L.cards[TH.ci], n=L.cards.length;
    saveProg();
    modal(`<div class="sub">${KIND_ICON.theory} · ${TH.ci+1}/${n}</div><h2>${c.h}</h2>${c.svg?SVG[c.svg]():''}<div class="tx">${c.t}</div>
      ${c.terms&&c.terms.length?'<div class="sub" style="margin-top:8px">英文词汇:</div>'+termRows(c.terms):''}
      <div class="btnrow"><button class="btn sec" id="thSay">🔊 听讲解</button></div>
      <div class="btnrow"><button class="btn sec" id="thPrev" ${TH.ci?'':'disabled style="opacity:.4"'}>‹ 上一张</button><button class="btn" id="thNext">${TH.ci<n-1?'下一张 ›':'开始小测验 ✎'}</button></div>
      <div class="btnrow"><button class="btn sec" id="thMenu" style="flex:0 0 auto;font-size:12px;padding:6px 10px">课程表</button></div>`);
    $('#thSay').onclick=()=>{const w=voiceOn;voiceOn=true;speakQueue([[c.h+'。'+c.t.replace(/<[^>]+>/g,' '),'zh-CN',1]]);voiceOn=w};
    $('#thPrev').onclick=()=>{if(TH.ci>0){TH.ci--;renderTheory()}};
    $('#thNext').onclick=()=>{ if(TH.ci<n-1) TH.ci++; else {TH.phase='quiz';TH.qi=0;TH.score=0;TH.answered=false} renderTheory(); };
    $('#thMenu').onclick=()=>{closeModal();showMenu()};
  }else if(TH.phase==='quiz'){
    const q=L.quiz[TH.qi], n=L.quiz.length;
    modal(`<div class="sub">✎ 小测验 · ${TH.qi+1}/${n}</div><h2 style="font-size:16px">${q.q}</h2>
      ${q.o.map((o,i)=>`<button class="opt" data-opt="${i}">${o}</button>`).join('')}<div id="qFb" class="sub" style="min-height:20px"></div>
      <div class="btnrow"><button class="btn" id="qNext" style="display:none">${TH.qi<n-1?'下一题 ›':'看结果'}</button></div>`);
    $$('#ovCard .opt').forEach(b=>b.onclick=()=>{
      if(TH.answered) return; TH.answered=true; const i=+b.dataset.opt, ok=i===q.a;
      if(ok) {TH.score++;sndOk()} else sndBad();
      $$('#ovCard .opt').forEach(x=>{if(+x.dataset.opt===q.a)x.classList.add('ok')}); if(!ok) b.classList.add('no');
      $('#qFb').innerHTML=(ok?'✔ 答对了。':'✘ 再看看。')+q.why;$('#qNext').style.display='inline-block';
    });
    $('#qNext').onclick=()=>{TH.answered=false; if(TH.qi<n-1){TH.qi++} else TH.phase='result'; renderTheory()};
  }else{
    const n=L.quiz.length, pass=TH.score>=Math.ceil(n*0.6);
    if(pass){doneLv[TH.key]=true;(L.learn||[]).forEach(k=>{seen[k]=true});saveProg()}
    const lst=COURSE[L.machine], ix=lst.findIndex(l=>l.key===L.key), nx=lst[ix+1];
    modal(`<h2>${pass?'🎉 这一课完成!':'再看一遍'}</h2><p>答对 ${TH.score}/${n}。${pass?'':'至少要答对大部分才算通过,回去再读一遍卡片吧。'}</p>
      ${pass&&L.learn&&L.learn.length?'<p class="sub">这一课的英文词(点喇叭听发音):</p>'+termRows(L.learn.slice(0,8)):''}
      <div class="btnrow"><button class="btn sec" id="thAgain">${pass?'再看一遍':'重新学习'}</button>${pass&&nx?'<button class="btn" id="thGo">下一课 ›</button>':''}<button class="btn sec" id="thMenu">课程表</button></div>`);
    $('#thAgain').onclick=()=>{TH.phase='cards';TH.ci=0;renderTheory()};
    if($('#thGo')) $('#thGo').onclick=()=>{closeModal();startLevel(nx.key,'guide')};
    $('#thMenu').onclick=()=>{closeModal();showMenu()};
  }
}
function setMachine(type){
  curMachine=type;try{localStorage.setItem('cnc_mach',type)}catch(e){}
  if(!LV||LV.machine!==type){ LV=null; S=freshState(type); buildPanel(); camSetFor(type); lastScr=''; barCache.pv=-1; mhCache.hv=-1; $('#ttl').innerHTML=(type==='mill'?'CNC 铣床入门教练':'CNC 车床入门教练')+'<small>'+(type==='mill'?'CNC Mill Trainer':'CNC Lathe Trainer')+'</small>'; coach.style.display='none'; lastCoachSig=''; }
}
function showMenu(){
  if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}
  coach.style.display='none';lastCoachSig='';
  const lst=COURSE[curMachine], nd=lst.filter(l=>doneLv[l.key]).length;
  const rows=lst.map((L,i)=>{
    const done=doneLv[L.key];
    const btns=L.kind==='theory'?`<button class="btn" data-go="${L.key}" data-md="guide">开始学习</button>`:
      `<button class="btn" data-go="${L.key}" data-md="guide">跟我学</button><button class="btn sec" data-go="${L.key}" data-md="free">自己练</button>`;
    return `<div class="lv"><h3><span class="kd">${KIND_ICON[L.kind]}</span> ${L.title}${done?'<em>✔ 已完成</em>':''}</h3><p>${L.intro}</p><div class="btnrow">${btns}</div></div>`;
  }).join('');
  modal(`<div class="seg big"><button data-mach="lathe" class="${curMachine==='lathe'?'on':''}">🔧 车床 Lathe</button><button data-mach="mill" class="${curMachine==='mill'?'on':''}">🔧 铣床 Mill</button></div>
   <h2 style="margin-top:10px">${curMachine==='mill'?'三轴铣床 课程':'数控车床 课程'}</h2>
   <p class="sub">${curMachine==='mill'?'刀转、工件不动 · 做方形零件、槽、孔':'工件转、刀不转 · 做圆形零件(轴、销)'} · 完成 ${nd}/${lst.length}</p>${rows}
   <p class="sub" style="margin-top:10px">先「跟我学」:气泡会指着要按的键,并说明为什么。学完再「自己练」。📖 理论课有卡片、配图、语音和小测验。</p>
   <div class="btnrow"><button class="btn sec" id="mVoc">📖 词汇本</button><button class="btn sec" id="mVoice">🎙 选择声音</button><button class="btn sec" id="mXd">📐 X 为什么是直径</button>${LV&&LV.steps?'<button class="btn sec" id="mBack">返回当前课</button>':''}</div>`);
  $$('#ovCard [data-go]').forEach(b=>b.onclick=()=>startLevel(b.dataset.go,b.dataset.md));
  $$('#ovCard [data-mach]').forEach(b=>b.onclick=()=>{ if(b.dataset.mach!==curMachine){setMachine(b.dataset.mach)} showMenu(); });
  $('#mVoc').onclick=()=>showVocab(); $('#mXd').onclick=showXDia; $('#mVoice').onclick=showVoicePicker; if($('#mBack')) $('#mBack').onclick=()=>{closeModal();lastCoachSig='';if(G.mode==='guide')enterStep()};
}
$('#machBtn').onclick=()=>{ setMachine(curMachine==='mill'?'lathe':'mill'); showMenu(); };

/* ================= 启动 ================= */
function boot(){
  S=freshState(curMachine);LV=null;
  buildPanel();resizeCv();camSetFor(curMachine);
  $('#ttl').innerHTML=(curMachine==='mill'?'CNC 铣床入门教练':'CNC 车床入门教练')+'<small>'+(curMachine==='mill'?'CNC Mill Trainer':'CNC Lathe Trainer')+'</small>';
  if(!window.__manual) requestAnimationFrame(frame);
  showMenu();
}
