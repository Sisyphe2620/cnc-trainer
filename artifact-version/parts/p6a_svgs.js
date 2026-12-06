/* ================= 教学小图 (SVG) ================= */
const SV_STYLE='font-family="system-ui,sans-serif" font-size="11"';
const svgWrap=(inner,h)=>`<svg viewBox="0 0 300 ${h||150}" width="100%" ${SV_STYLE}>${inner}</svg>`;
const arrow=(x1,y1,x2,y2,c,lbl,lx,ly)=>{const a=Math.atan2(y2-y1,x2-x1),h=7;return `<g stroke="${c}" fill="${c}" stroke-width="2"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polygon stroke="none" points="${x2},${y2} ${x2-h*Math.cos(a-.4)},${y2-h*Math.sin(a-.4)} ${x2-h*Math.cos(a+.4)},${y2-h*Math.sin(a+.4)}"/><text x="${lx}" y="${ly}" stroke="none" font-weight="700">${lbl}</text></g>`};
const SVG={
 latheAxes:()=>svgWrap(`
  <rect x="8" y="30" width="50" height="90" rx="4" fill="#3a4656"/><text x="12" y="76" fill="#cfe">卡盘</text><text x="12" y="90" fill="#9ab" font-size="9">Chuck</text>
  <rect x="58" y="55" width="150" height="40" fill="#9fb2c6"/><text x="90" y="79" fill="#123" font-weight="700">工件(转)</text>
  <polygon points="214,52 250,40 250,30 214,44" fill="#f1c40f"/><rect x="250" y="20" width="40" height="30" fill="#4a7aa8"/><text x="236" y="16" fill="#ffd44d">刀(不转)</text>
  <line x1="8" y1="75" x2="292" y2="75" stroke="#ffb020" stroke-dasharray="6 3 2 3"/><text x="170" y="112" fill="#ffb020">旋转中心线</text>
  ${arrow(120,138,200,138,'#6aa8ff','Z → 长度方向',204,142)}${arrow(270,100,270,55,'#6fe39a','X 直径',216,126)}`),
 millAxes:()=>svgWrap(`
  <polygon points="40,110 190,110 250,70 100,70" fill="#3a4656" stroke="#6f819a"/><text x="95" y="96" fill="#cfe">工作台 / 虎钳</text>
  <polygon points="110,66 170,66 190,52 130,52" fill="#9fb2c6"/><text x="125" y="63" fill="#123" font-size="9">工件</text>
  <rect x="136" y="10" width="14" height="38" fill="#f1c40f"/><rect x="128" y="2" width="30" height="12" fill="#4a7aa8"/><text x="162" y="26" fill="#ffd44d">刀转(铣刀)</text>
  ${arrow(60,132,140,132,'#6aa8ff','X 左右',146,136)}${arrow(255,110,282,84,'#ff9b6a','Y 前后',262,124)}${arrow(22,100,22,42,'#6fe39a','Z 上下',6,36)}`),
 g0g1:()=>svgWrap(`
  <circle cx="40" cy="110" r="5" fill="#ffb020"/><text x="30" y="128" fill="#ffb020">起点</text>
  <circle cx="250" cy="40" r="5" fill="#3ddc84"/><text x="232" y="32" fill="#3ddc84">终点</text>
  <line x1="40" y1="110" x2="250" y2="40" stroke="#ff7a7a" stroke-width="3" stroke-dasharray="10 6"/><text x="70" y="62" fill="#ff7a7a">G00 最快冲过去(不管路径、不切削)</text>
  <path d="M40 110 L40 140 L250 140 L250 40" stroke="#6aa8ff" stroke-width="3" fill="none" opacity=".0"/>
  <line x1="40" y1="118" x2="250" y2="48" stroke="#6aa8ff" stroke-width="3"/><text x="100" y="125" fill="#6aa8ff" transform="rotate(-18 100 125)">G01 按指定速度 F 走直线(切削)</text>`),
 absInc:()=>svgWrap(`
  <line x1="30" y1="120" x2="280" y2="120" stroke="#6f819a"/><line x1="30" y1="120" x2="30" y2="15" stroke="#6f819a"/>
  <circle cx="30" cy="120" r="4" fill="#ffb020"/><text x="34" y="134" fill="#ffb020">原点 0,0</text>
  <circle cx="110" cy="80" r="4" fill="#3ddc84"/><text x="116" y="76" fill="#3ddc84">A (20,10)</text>
  <circle cx="210" cy="40" r="4" fill="#6aa8ff"/><text x="216" y="36" fill="#6aa8ff">B (45,20)</text>
  <line x1="110" y1="80" x2="210" y2="40" stroke="#fff" stroke-dasharray="4 3"/>
  <text x="40" y="22" fill="#cfe">G90 绝对:B 写 X45 Y20(离原点多远)</text><text x="40" y="36" fill="#cfe">G91 增量:A→B 写 X25 Y10(从这里再走多远)</text>`),
 stepShaft:()=>svgWrap(`
  <rect x="10" y="30" width="40" height="80" fill="#3a4656"/><text x="14" y="74" fill="#cfe" font-size="10">卡盘</text>
  <path d="M50 40 H110 V50 H160 V60 H250 V90 H160 V100 H110 V110 H50 Z" fill="#9fb2c6" stroke="#fff"/>
  <line x1="40" y1="75" x2="270" y2="75" stroke="#ffb020" stroke-dasharray="6 3 2 3"/>
  <text x="120" y="130" fill="#cfe">Ø40 → Ø34 → Ø30 台阶轴 Stepped shaft</text><text x="225" y="55" fill="#ffd44d" font-size="10">Z0 端面</text>`),
 depth:()=>svgWrap(`
  <rect x="30" y="70" width="230" height="45" fill="#9fb2c6"/><text x="110" y="100" fill="#123" font-weight="700">毛坯 Stock</text>
  <rect x="30" y="58" width="230" height="12" fill="#ff9b6a" opacity=".5"/><text x="150" y="68" fill="#fff" font-size="10">这层被切掉</text>
  <polygon points="130,58 150,58 140,70" fill="#f1c40f"/><line x1="140" y1="30" x2="140" y2="58" stroke="#f1c40f" stroke-width="6"/>
  ${arrow(60,20,110,20,'#6fe39a','走刀 Feed F →',60,15)}
  <line x1="268" y1="58" x2="268" y2="70" stroke="#ffd44d" stroke-width="2"/><text x="236" y="52" fill="#ffd44d" font-size="10">切深 ap</text>
  <path d="M175 30 a14 14 0 1 1 0.1 0" stroke="#6aa8ff" fill="none" stroke-width="2"/><text x="195" y="34" fill="#6aa8ff" font-size="10">转速 S</text>`),
 vise:()=>svgWrap(`
  <rect x="20" y="105" width="260" height="18" fill="#3a4656"/><text x="26" y="118" fill="#cfe" font-size="10">工作台 Table</text>
  <rect x="50" y="78" width="50" height="27" fill="#5a6b80"/><rect x="200" y="78" width="50" height="27" fill="#5a6b80"/><text x="54" y="95" fill="#cfe" font-size="10">钳口</text><text x="204" y="95" fill="#cfe" font-size="10">钳口</text>
  <rect x="100" y="64" width="100" height="41" fill="#9fb2c6"/><text x="124" y="90" fill="#123" font-weight="700">工件 60×60×20</text>
  <line x1="100" y1="50" x2="100" y2="64" stroke="#ffb020" stroke-width="2"/><circle cx="100" cy="50" r="4" fill="#ffb020"/><text x="40" y="46" fill="#ffb020">G54 零点: 上表面左前角</text>
  <text x="108" y="140" fill="#9ab" font-size="10">钳口比工件顶面低 8 mm:刀不要碰它</text>`),
 tool:()=>svgWrap(`
  <rect x="30" y="20" width="14" height="70" fill="#f1c40f"/><text x="22" y="108" fill="#cfe" font-size="10">立铣刀</text><text x="20" y="120" fill="#9ab" font-size="9">End mill</text>
  <rect x="130" y="20" width="10" height="70" fill="#7ab6e8"/><polygon points="130,90 140,90 135,102" fill="#7ab6e8"/><text x="118" y="116" fill="#cfe" font-size="10">钻头 Drill</text>
  <polygon points="220,70 250,70 262,40 232,40" fill="#f1c40f"/><text x="206" y="90" fill="#cfe" font-size="10">车刀刀片</text><text x="206" y="102" fill="#9ab" font-size="9">Insert</text>
  <text x="14" y="12" fill="#ffd44d" font-size="10">平底:能铣侧面、也能插铣</text><text x="116" y="12" fill="#ffd44d" font-size="10">尖头:只能往下钻</text>`)
};
