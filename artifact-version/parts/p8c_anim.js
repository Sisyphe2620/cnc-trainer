/* ===== 小动画:为什么 X 是"直径"(从车床尾座方向看过去的端面图) ===== */
const WPD=40;               // 本课工件直径 mm
let animTimer=null;
function stopAnim(){ if(animTimer){clearInterval(animTimer);animTimer=null} }
function showXDia(){
  stopAnim();
  const CX=160,CY=165,K=5;   // 5 像素 = 1 毫米
  modal(`<h2>📐 X 为什么是"直径"?</h2>
  <p class="sub">想象你站在车床尾部,顺着主轴方向看过去:圆是工件的<b>端面</b>,圆心就是 X = 0。拖动下面的滑块,让刀尖上下移动。</p>
  <svg id="xdSvg" viewBox="0 0 320 285" style="width:100%;background:#0d1520;border-radius:12px">
    <circle cx="${CX}" cy="${CY}" r="${WPD/2*K}" fill="#8fa5bb" stroke="#dbe7f3" stroke-width="2"/>
    <text x="${CX}" y="${CY+42}" text-anchor="middle" font-size="12" fill="#10202f" font-weight="700">工件 Ø${WPD}</text>
    <circle id="xdRing" cx="${CX}" cy="${CY}" r="105" fill="none" stroke="#6fb0ff" stroke-width="2" stroke-dasharray="5 4"/>
    <line x1="${CX}" y1="${CY}" x2="${CX}" y2="14" stroke="#4a5b70" stroke-width="1" stroke-dasharray="3 3"/>
    <line id="xdGap" x1="${CX+26}" y1="0" x2="${CX+26}" y2="0" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>
    <line id="xdR" x1="${CX-28}" y1="${CY}" x2="${CX-28}" y2="0" stroke="#ffb020" stroke-width="3"/>
    <path id="xdTool" d="" fill="#ffd54a" stroke="#fff" stroke-width="1"/>
    <circle cx="${CX}" cy="${CY}" r="3" fill="#fff"/>
    <text x="${CX+6}" y="${CY+16}" font-size="10" fill="#cfe">圆心 = X0</text>
    <text id="xdLR" x="${CX-34}" y="0" text-anchor="end" font-size="11" fill="#ffb020" font-weight="700"></text>
    <text id="xdLG" x="${CX+34}" y="0" font-size="11" fill="#ff8a8a" font-weight="700"></text>
    <text x="306" y="22" text-anchor="end" font-size="10.5" fill="#6fb0ff">蓝色虚线圆的直径 = X</text>
  </svg>
  <div style="margin:8px 0"><input id="xdRange" type="range" min="0" max="30" step="0.5" value="21" style="width:100%;height:36px"></div>
  <div class="btnrow" style="flex-wrap:wrap;gap:6px">
    <button class="btn sec" data-xdp="20">刀尖刚碰到工件</button><button class="btn sec" data-xdp="21">高出 1 毫米</button><button class="btn sec" data-xdp="25">高出 5 毫米</button><button class="btn sec" id="xdPlay">▶ 自动演示</button></div>
  <div id="xdTx" style="margin:10px 0;line-height:1.7;font-size:15px"></div>
  <p class="sub">车床图纸标的是<b>直径</b>,所以机床也直接用直径报数。刀往里走 1 毫米,工件的直径就少 2 毫米,所以 <b>X 永远是刀尖到中心距离的 2 倍</b>。</p>
  <div class="btnrow"><button class="btn" id="mClose">关闭</button></div>`);
  const rng=$('#xdRange');
  function draw(){
    const r=+rng.value, y=CY-r*K;
    $('#xdRing').setAttribute('r',Math.max(r*K,0.5));
    $('#xdR').setAttribute('y2',y);
    $('#xdLR').setAttribute('y',(CY+y)/2+4);$('#xdLR').textContent='r = '+r.toFixed(1)+' mm';
    $('#xdTool').setAttribute('d',`M${CX} ${y} L${CX-9} ${y-22} L${CX+9} ${y-22} Z`);
    const gap=r-WPD/2, g=$('#xdGap');
    if(gap>0.01){ g.setAttribute('y1',CY-WPD/2*K);g.setAttribute('y2',y);$('#xdLG').setAttribute('y',(CY-WPD/2*K+y)/2+4);$('#xdLG').textContent='离工件 '+gap.toFixed(1)+' mm' }
    else { g.setAttribute('y1',0);g.setAttribute('y2',0);$('#xdLG').textContent=gap<-0.01?'刀尖已扎进工件 '+(-gap).toFixed(1)+' mm!':'' }
    const X=2*r;
    $('#xdTx').innerHTML=`① 刀尖离圆心(中心线)<b style="color:#ffb020">${r.toFixed(1)} 毫米</b><br>② 机床报数 X = 2 × ${r.toFixed(1)} = <b style="color:#6fb0ff;font-size:20px">${X.toFixed(1)}</b><br>③ 刀尖离工件表面 = ${r.toFixed(1)} − ${WPD/2} = <b style="color:${gap<0?'#ff6b6b':'#8ff0b5'}">${gap.toFixed(1)} 毫米</b>${gap>=0?`(也就是 X − ${WPD} 再除以 2)`:''}`;
  }
  rng.oninput=()=>{stopAnim();draw()};
  document.querySelectorAll('[data-xdp]').forEach(b=>b.onclick=()=>{stopAnim();rng.value=b.dataset.xdp;draw()});
  $('#xdPlay').onclick=()=>{
    if(animTimer){stopAnim();$('#xdPlay').textContent='▶ 自动演示';return}
    $('#xdPlay').textContent='⏸ 暂停'; let dir=-1; rng.value=Math.max(+rng.value,26);
    animTimer=setInterval(()=>{ let v=+rng.value+dir*0.25; if(v<=18){v=18;dir=1} if(v>=28){v=28;dir=-1} rng.value=v; draw() },60);
  };
  $('#mClose').onclick=()=>{stopAnim();closeModal(); if(!LV) showMenu(); else {lastCoachSig=''}};
  draw();
}
