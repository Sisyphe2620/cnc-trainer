/* ================= 渲染: 面板 / 屏幕 ================= */
function btn(id,en,zh,cls,extra){return `<button class="key ${cls||''}" data-id="${id}" ${extra||''}><b>${en}</b><small>${zh}</small></button>`}
const isMill=()=>S&&S.type==='mill';
function buildPanel(){
  const m=S&&S.type==='mill';
  $('#rowModes').innerHTML=[['AUTO','自动'],['EDIT','编辑'],['MDI','手动输入'],['JOG','点动'],['HANDLE','手轮'],['REF','回零']].map(([e,z])=>btn('m-'+e,e,z,'')).join('');
  if(m){
    $('#rowAxis').style.gridTemplateColumns='1fr 1fr 1fr 1.5fr 1.5fr';
    $('#rowAxis').innerHTML=btn('ax-X','X','左右')+btn('ax-Y','Y','前后')+btn('ax-Z','Z','上下')+btn('jog-','JOG −','负方向','hold',' ')+btn('jog+','JOG +','正方向','hold',' ');
    $('#rowRun').style.gridTemplateColumns='1fr 1fr 1fr 1fr';
    $('#rowRun').innerHTML=btn('sp-cw','SP CW','主轴正转')+btn('sp-stop','SP STOP','主轴停')+btn('sbk','SBK','单段','','data-x="prog"')+btn('dry','DRY','空运行','','data-x="prog"');
  }else{
    $('#rowAxis').style.gridTemplateColumns='1fr 1fr 1.5fr 1.5fr 1fr 1fr';
    $('#rowAxis').innerHTML=btn('ax-X','X','径向')+btn('ax-Z','Z','轴向')+btn('jog-','JOG −','负方向','hold',' ')+btn('jog+','JOG +','正方向','hold',' ')+btn('sp-cw','SP CW','主轴正转')+btn('sp-stop','SP STOP','主轴停');
    $('#rowRun').style.gridTemplateColumns='1fr 1fr';
    $('#rowRun').innerHTML=btn('sbk','SBK','单段','','data-x="prog"')+btn('dry','DRY','空运行','','data-x="prog"');
  }
  $('#rowStep').innerHTML=btn('st-1','×1','0.001')+btn('st-10','×10','0.01')+btn('st-100','×100','0.1');
  $('#rowNudge').innerHTML=btn('wheel-','◀','−1格')+btn('wheel+','▶','+1格');
  $('#rowOvr').innerHTML=btn('ovr-','−','慢')+'<div class="v" id="ovrV">100%</div>'+btn('ovr+','+','快');
  $('#rowSys').innerHTML=btn('power','POWER','通电')+btn('reset','RESET','复位')+btn('pos','POS','位置')+btn('offset','OFFSET','刀补')+btn('prog','PROG','程序')+btn('cycle','CYCLE START','循环启动','go')+btn('hold','FEED HOLD','进给保持','stp');
  const keys=['7','8','9','DEL','4','5','6','X','1','2','3','Z','0','DOT','NEG','MEAS'];
  if(m) keys.push('Y');
  $('#kgrid').innerHTML=keys.map(k=>{
    const lab=k==='DOT'?'.':k==='NEG'?'-':k;
    if(k==='MEAS') return btn('k-MEAS','MEASURE','测量','go');
    if(k==='DEL') return btn('k-DEL','DEL','删除','stp');
    return `<button class="key" data-id="k-${k}"><b style="font-size:16px">${lab}</b></button>`;
  }).join('');
  let tk='';for(let i=0;i<24;i++){const a=i*15*Math.PI/180;tk+=`<line x1="${60+44*Math.sin(a)}" y1="${60-44*Math.cos(a)}" x2="${60+(i%2?47:50)*Math.sin(a)}" y2="${60-(i%2?47:50)*Math.cos(a)}"/>`}
  $('#ticks').innerHTML=tk;
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function progLines(text,cur){
  const lines=text.split(/\r?\n/);
  if(lines.length===1&&!lines[0]) return '<div style="color:#2c5b42">(空)Empty</div>';
  const start=clamp((cur>=0?cur:0)-3,0,Math.max(0,lines.length-8));
  return lines.slice(start,start+8).map((l,i)=>{const n=start+i;return `<div class="pl ${n===cur?'cur':''}"><i>${String(n+1).padStart(2,'0')}</i>${esc(l)||'&nbsp;'}</div>`}).join('')+(lines.length>start+8?'<div class="pl">…</div>':'');
}
let lastScr='';
function renderScreen(){
  let h='';
  if(!S.power) h='<div class="off">屏幕关闭 Screen off<br><small>先按 POWER 通电</small></div>';
  else if(!S.booted) h='<div class="boot">TRAINING CNC SYSTEM<br>LOADING ...</div>';
  else{
    const md=S.mode||'----', m=S.type==='mill';
    const alm=S.alarm?`<span class="alm">ALM ${esc(S.alarm.text)}</span>`:(S.msg||'&nbsp;');
    const tnum=m?'T0'+S.tool:'T01';
    if(S.page==='pos'){
      const row=(a)=>`<tr><td>${a.toUpperCase()}</td><td>${pad(f3(S[a+'m']-S.off[a]),10)}</td><td>${pad(f3(S[a+'m']),10)}</td></tr>`;
      const axs=AXN[S.type];
      h=`<div class="hdr"><span>POS 位置 · ${md}${S.run&&S.run.on?' · RUN':''}</span><span>${tnum} ${S.spindle?'S'+S.rpm+' ↻':'S0'}</span></div>
      <table><tr><th></th><th>ABSOLUTE 绝对</th><th>MACHINE 机床</th></tr>${axs.map(row).join('')}</table>
      <div class="row"><span>OVR ${S.ovr}% · INC ×${S.step}${S.sbk?' · SBK':''}${S.dry?' · DRY':''}</span><span>HOME${axs.map(a=>`<i class="lamp ${S.homed[a]?'on':''}"></i>${a.toUpperCase()}`).join('')}</span></div>
      <div class="msg">${alm}</div>`;
    }else if(S.page==='offset'){
      const axs=AXN[S.type];
      h=`<div class="hdr"><span>OFFSET 刀补 · ${m?'G54 WORK':'GEOMETRY'}</span><span>${tnum}</span></div>
      <table><tr><th>${m?'G54':'NO.'}</th>${axs.map(a=>`<th>${a.toUpperCase()}</th>`).join('')}</tr><tr><td>${m?'':'G01'}</td>${axs.map(a=>`<td>${pad(f3(S.off[a]),10)}</td>`).join('')}</tr></table>
      <div class="row" style="font-size:13px;color:#d7ffe6">INPUT&gt; ${S.input||''}<span style="animation:bl 1s steps(2) infinite">_</span></div>
      <div class="msg">${alm}</div>`;
    }else{ // prog
      const isMdi=S.mode==='MDI', text=isMdi?S.mdi:S.prog;
      const cur=S.run&&S.run.on||S.run&&S.run.hold?S.run.cur:-1;
      const st=S.run&&S.run.on?(S.run.hold?'HOLD':'RUN'):(S.runDone?'END':'STOP');
      h=`<div class="hdr"><span>${isMdi?'MDI 手动输入':'PROGRAM 程序'} · ${md}</span><span>${st}</span></div>
      <div class="plist">${progLines(text,cur)}</div>
      <div class="row"><span>${S.mode==='EDIT'||isMdi?`<span class="sbtn" data-id="prog-edit">✎ ${isMdi?'输入指令':'编辑程序'}</span>`:'EDIT 模式下才能改程序'}</span><span>${S.run&&S.run.on?'N'+((S.run.cur||0)+1):''}</span></div>
      <div class="msg">${alm}</div>`;
    }
  }
  if(h!==lastScr){$('#screen').innerHTML=h;lastScr=h}
}
function updateUI(){
  renderScreen();
  const m=S.type==='mill';
  $$('#rowModes .key').forEach(k=>k.classList.toggle('on',S.mode===k.dataset.id.slice(2)));
  $$('#rowAxis .key,#rowRun .key').forEach(k=>{const i=k.dataset.id; if(i.startsWith('ax-'))k.classList.toggle('on',S.axis===i.slice(3)); if(i==='sp-cw')k.classList.toggle('on',S.spindle); if(i==='sp-stop')k.classList.toggle('on',!S.spindle&&S.power); if(i==='sbk')k.classList.toggle('on',S.sbk); if(i==='dry')k.classList.toggle('on',S.dry)});
  $$('#rowStep .key').forEach(k=>k.classList.toggle('on',S.step===+k.dataset.id.slice(3)));
  $('#ovrV').textContent=S.ovr+'%';
  $('[data-id="power"]').classList.toggle('on',S.power);
  $('[data-id="offset"]').classList.toggle('on',S.page==='offset'&&S.power);
  $('[data-id="pos"]').classList.toggle('on',S.page==='pos'&&S.power&&S.booted);
  $('[data-id="prog"]').classList.toggle('on',S.page==='prog'&&S.power&&S.booted);
  $('#estop').classList.toggle('in',S.estop);
  $('#keypad').style.display=(S.page==='offset'&&S.power&&S.booted)?'block':'none';
  $('#caliperBtn').style.display=LV&&LV.key==='lathe-3'?'block':'none';
  $('#dialRot').setAttribute('transform','rotate('+S.wheelAngle.toFixed(1)+' 60 60)');
  const dis=!(S.power&&S.booted);
  $$('#panel .key').forEach(k=>{const i=k.dataset.id;k.classList.toggle('dis',dis&&i!=='power')});
  const showProg=!!(LV&&LV.prog);
  $$('#rowRun .key[data-x="prog"]').forEach(k=>k.style.display=showProg?'':'none');
  $('#rowRun').style.display=(m||showProg)?'grid':'none';
  $('[data-id="prog"]').style.display=showProg?'':'none';
  $('[data-id="cycle"]').style.display=showProg?'':'none';
  $('[data-id="hold"]').style.display=showProg?'':'none';
  $('[data-id="m-AUTO"]').style.display=showProg?'':'none';
  $('[data-id="m-EDIT"]').style.display=showProg?'':'none';
  $('[data-id="m-MDI"]').style.display=showProg?'':'none';
  $('#machBtn').textContent=m?'🔧 铣床':'🔧 车床';
  if(LV){
    if(LV.steps){
      const total=LV.steps.length;
      const doneN=G.mode==='guide'?Math.min(G.idx,total):LV.steps.filter(s=>s._done).length;
      $('#prog').textContent=(G.mode==='guide'?'跟我学 ':'自己练 ')+doneN+'/'+total;
    }
  } else $('#prog').textContent='';
}

/* ================= 程序编辑器 / MDI 输入 ================= */
function openEditor(){
  const mdi=S.mode==='MDI';
  if(S.mode!=='EDIT'&&!mdi){toast('先选 EDIT(编辑)模式');return}
  const cur=mdi?S.mdi:S.prog;
  const sample=LV?(LV.sampleFn?LV.sampleFn():(LV.sample||'')):'';
  modal(`<h2>${mdi?'MDI 输入指令':'✎ 编辑程序'}</h2>
   <p class="sub">${mdi?'MDI 里写一两句马上执行,不会存档。写完点「确定」,再按 AUTO/MDI 模式下的 CYCLE START。':'每个动作一行。字母后面直接跟数字,例如 G01 X30.0 F100。点「载入范例」会放入本课的示范程序。'}</p>
   <textarea id="edTa" spellcheck="false" autocapitalize="characters" autocomplete="off" autocorrect="off">${esc(cur)}</textarea>
   <div class="btnrow">${sample&&!mdi?'<button class="btn sec" id="edLoad">载入范例</button>':''}<button class="btn sec" id="edClr">清空</button></div>
   <div class="btnrow"><button class="btn sec" id="edCancel">取消</button><button class="btn" id="edOk">${mdi?'确定':'保存程序'}</button></div>`);
  const ta=$('#edTa');
  if($('#edLoad')) $('#edLoad').onclick=()=>{ta.value=sample;sndClick()};
  $('#edClr').onclick=()=>{ta.value='';sndClick()};
  $('#edCancel').onclick=closeModal;
  $('#edOk').onclick=()=>{
    const v=ta.value.toUpperCase().replace(/[ \t]+$/gm,'');
    if(mdi) S.mdi=v; else {S.prog=v;S.progSaved=true;S.runDone=false}
    S.page='prog';closeModal();sndOk();toast(mdi?'已输入':'程序已保存 ✔',1400);
  };
}

/* ================= 题目/菜单/模式 ================= */
function setMode(m){
  G.mode=m;G.hint=false;G.hideSt=null;goalSig='';
  $$('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  if(!LV||!LV.steps) return;
  if(m==='guide'){
    let i=LV.steps.findIndex(s=>s.t==='do'&&!s._done); if(i<0) i=LV.steps.length-1;
    G.idx=Math.max(0,i);
    lastCoachSig='';enterStep();
  }else{ coach.style.display='none';lastCoachSig=''; if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){} toast('自己练:看顶部的目标清单,自己想办法达成。卡住了点「💡 提示」',3000) }
  $('#hintBtn').style.opacity=m==='free'?1:.5;
}
function rebuildFor(type){
  if(!S||S.type!==type||!$('#rowAxis').children.length) {}
}
function startLevel(key,mode){
  const L=COURSE_BY_KEY[key]; if(!L) return;
  if(L.kind==='theory'){ showTheory(key); return; }
  const type=L.machine;
  LV=L;LEVEL=key;S=freshState(type);S.type=type;
  buildPanel();
  barCache.pv=-1;viewSig='';mhCache.hv=-1;
  LV.steps.forEach(s=>{delete s._done});
  if(L.init) L.init();
  camSetFor(type);
  G={mode:mode,idx:0,okSince:0,hint:false,stepKey:'',lastSpeak:''};
  $('#ttl').innerHTML=LV.title+'<small>'+LV.en+'</small>';
  $$('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  $('#bar').style.display='flex';
  closeModal();lastScr='';lastCoachSig='';
  window.scrollTo(0,0);
  if(mode==='guide'){enterStep()}else{coach.style.display='none';
    modal(`<h2>${LV.title}</h2><p>${LV.goal}</p><p class="sub">自己练:没有提示。卡住了点上方「💡 提示」就会有气泡指给你看。</p><div class="btnrow"><button class="btn" id="mGo">开始</button></div>`);$('#mGo').onclick=closeModal}
}
function showVocab(tab){
  tab=tab==='c'?'c':'v';
  const keys=Object.keys(V); const n=keys.filter(k=>seen[k]).length;
  const tabs=`<div class="vtabs"><button class="${tab==='v'?'on':''}" data-vtab="v">词汇</button><button class="${tab==='c'?'on':''}" data-vtab="c">G / M 代码</button></div>`;
  let body;
  if(tab==='v'){
    const rows=keys.map(k=>`<div class="vrow ${seen[k]?'new':''}"><div class="e"><b>${V[k][0]}</b><i>${V[k][2]}</i></div><div class="z">${V[k][1]}</div><button data-vsay="${k}">🔊</button></div>`).join('');
    body=`<p class="sub">已学 ${n}/${keys.length}(绿点 = 学过)。点喇叭听英文发音。</p>${rows}`;
  }else{
    const fl=[['all','全部'],['fav','★ 常用'],['G','G'],['M','M'],['A','字母'],['车','车床'],['铣','铣床']];
    body=`<p class="sub">点每行右边的 ○ 打勾,标成常用,会高亮显示。「可练」= 本软件的模拟机床支持,能直接在程序里练。</p>
      <input id="codeQ" class="csearch" placeholder="搜索代码或中文,如 G01、主轴" value="${esc(codeQ).replace(/"/g,'&quot;')}">
      <div class="cfil">${fl.map(f=>`<button class="${codeFilter===f[0]?'on':''}" data-cfil="${f[0]}">${f[1]}</button>`).join('')}</div>
      <div id="codeList">${codeRowsHtml()}</div>`;
  }
  modal(`<h2>📖 词汇本</h2>${tabs}${body}<div class="btnrow"><button class="btn" id="mClose">关闭</button></div>`);
  $('#mClose').onclick=()=>{closeModal(); if(!LV) showMenu(); else {lastCoachSig=''}};
  const qi=$('#codeQ'); if(qi) qi.oninput=()=>{codeQ=qi.value;$('#codeList').innerHTML=codeRowsHtml()};
}

/* ================= 主循环 ================= */
let lastT=performance.now();
function frame(now){
  if(!window.__manual){
    const dt=Math.min(.05,(now-lastT)/1000);lastT=now;T=now/1000;
    tick(dt);
    requestAnimationFrame(frame);
  }
}
function tick(dt){
  if(S){
    sim(dt);checkSteps();if(!window.__nodraw)drawView();updateUI();renderGoals();
    if(LV&&LV.steps&&(G.mode==='guide'||G.hint)){renderCoach(false);updateHighlights();placeCoach()}else updateHighlights();
  }
}
