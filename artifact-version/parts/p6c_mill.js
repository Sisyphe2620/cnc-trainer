/* ================= 铣床课程 ================= */
const KEYSM=KEYS.concat('k-Y');
const WH=A('wheel','wheel-','wheel+','st-1','st-10','st-100');
const mp=()=>({x:ph('x'),y:ph('y'),z:ph('z')});
const needTgt=(...pairs)=>()=>pairs.filter(([cond,id])=>cond()).map(p=>p[1]);

theory({key:'mill-1',machine:'mill',title:'第1课 · 认识三轴铣床(理论)',en:'Meet the 3-Axis Mill',
 intro:'铣床和车床最大的不同:这次是刀在转,工件不动。',
 learn:['mill','endmill','yaxis','vise','workholding'],
 cards:[
  {h:'刀转、工件不转',t:'车床:<b>工件转、刀不转</b>(做圆的东西)。<br>铣床:<b>刀转、工件不转</b>(做方的、有平面和槽的东西)。<br>工件夹在<b>虎钳</b>里固定在工作台上,旋转的<b>立铣刀</b>一层层把多余的材料铣掉。',svg:'millAxes',terms:['mill','vise','endmill']},
  {h:'三个轴',t:'<b>X</b> 左右,<b>Y</b> 前后,<b>Z</b> 上下。三个轴可以同时走,所以叫“三轴”。<br>规矩:Z 往<b>上</b>是正,往下是负。工件上表面通常是 Z0,铣进去就是负数,如 Z-3。',terms:['xaxis','yaxis','zaxis']},
  {h:'车床 vs 铣床:对比',t:'• 零件形状:圆 vs 方/槽/孔<br>• 轴数:2 vs 3<br>• 程序:都是 G 代码,<b>G00/G01、F、S、M03 完全一样</b><br>• 铣床新增:Y 轴、G90/G91 切换、G54 零点、钻孔循环 G81<br>所以你学车床的 G 代码知识,铣床可以直接用。'},
  {h:'铣床的主要危险',t:'• 刀具高速旋转,切屑飞溅:戴护目镜<br>• <b>撞虎钳、撞工作台</b>最常见<br>• 开机先回零,<b>先回 Z(抬到最高)</b>再回 X、Y<br>• 移动 X、Y 时,Z 先抬高到安全位置',terms:['crash','ppe']}
 ],
 quiz:[
  {q:'铣床和车床的根本区别?',o:['铣床没有 G 代码','铣床是刀转、工件不转','铣床不需要回零'],a:1,why:'铣床是刀转,工件夹在虎钳里不动。'},
  {q:'铣床里 Z 轴往上是?',o:['正方向','负方向'],a:0,why:'Z 往上为正,往下进材料为负。'},
  {q:'开机回零时铣床一般先回哪个轴?',o:['X','Y','Z'],a:2,why:'先把 Z 抬到最高,再动 X、Y,不容易撞到工件和虎钳。'}
 ]});

/* --- 2 开机回零 --- */
reg({key:'mill-2',machine:'mill',kind:'sim',title:'第2课 · 开机回零(铣床)',en:'Power On & Homing (Mill)',
 intro:'和车床一样:通电 → 松急停 → 复位 → 回零。但铣床先回 Z。',
 goal:'开机,松急停,复位,并让 Z、X、Y 三个轴都回零(Z 最先)。',
 done:()=>S.homed.x&&S.homed.y&&S.homed.z&&ready(),learn:['power','estop','reset','ref','axis','yaxis'],
 init(){},
 steps:[
  {t:'info',target:A('view'),text:'这是一台三轴立式铣床:上面是旋转的<b>主轴和立铣刀</b>,下面是<b>虎钳</b>夹着方块工件。左上角的小窗口是<b>俯视图</b>,能看到刀在工件上的位置。',why:'铣床三个轴:X 左右,Y 前后,Z 上下。',terms:['mill','vise','endmill','yaxis']},
  {t:'do',target:A('power'),text:'给机床通电:按 <b>POWER</b>。',why:'和车床一样。开机后会因为急停按着而报警,正常。',terms:['power'],check:()=>S.power&&S.booted},
  {t:'do',target:A('estop'),text:'松开红色 <b>E-STOP</b>。',why:'确认安全之后才能松开急停。',terms:['estop','alarm'],check:()=>!S.estop},
  {t:'do',target:A('reset'),text:'按 <b>RESET</b> 清除报警。',why:'',terms:['reset'],check:()=>ready()},
  {t:'do',target:A('m-REF'),text:'选 <b>REF</b>(回参考点)模式。',why:'开机后机床不知道自己在哪,必须回零。',terms:['ref','mode'],check:()=>S.mode==='REF'},
  {t:'do',target:A('ax-Z'),text:'先选 <b>Z</b> 轴。<b>铣床回零,先回 Z!</b>',why:'先把刀抬到最高,再动 X、Y,刀就不会刮到工件或虎钳。',terms:['zaxis'],check:()=>S.axis==='Z'},
  {t:'do',target:A('jog+'),text:'点一下 <b>+</b>,Z 自动抬升到参考点。',why:'REF 模式下按 + 是往参考点走。',terms:['ref'],check:()=>S.homed.z,allow:A('jog+','jog-')},
  {t:'do',target:A('ax-X'),text:'选 <b>X</b> 轴。',why:'',terms:['xaxis'],check:()=>S.axis==='X'},
  {t:'do',target:A('jog+'),text:'点 <b>+</b>,X 回零。',why:'',terms:[],check:()=>S.homed.x,allow:A('jog+','jog-')},
  {t:'do',target:A('ax-Y'),text:'选 <b>Y</b> 轴。',why:'',terms:['yaxis'],check:()=>S.axis==='Y'},
  {t:'do',target:A('jog+'),text:'点 <b>+</b>,Y 回零。三个轴都回零,铣床就知道自己的位置了。',why:'',terms:[],check:()=>S.homed.y,allow:A('jog+','jog-')}
 ]});

/* --- 3 手动移动 --- */
reg({key:'mill-3',machine:'mill',kind:'sim',title:'第3课 · 手动移动(铣床)',en:'Jog & Handwheel (Mill)',
 intro:'JOG 走大距离,手轮走精确距离。顺序:先 X、Y,最后才下 Z。',
 goal:'JOG 把刀移到工件正上方(机床 X -215~-200,Y -175~-160,Z -130~-115),再用手轮把 Z 精确移到 -120.000。',
 done:()=>S.l2.jog&&S.l2.wheel,learn:['jog','handwheel','increment','override','machinecoord'],
 init(){powerReady();homeAll();S.mode='REF'},
 steps:[
  {t:'info',target:A('screen'),text:'看屏幕:<b>MACHINE</b> 列是机床坐标。回零后三个轴都是 0.000(在最高、最右、最后的参考点)。刀往工件走,数字会变成负数。',why:'参考点在机床行程的一端,所以往工件方向走,坐标是负的。',terms:['machinecoord']},
  {t:'do',target:A('m-JOG'),text:'选 <b>JOG</b> 模式。',why:'',terms:['jog'],check:()=>S.mode==='JOG'},
  {t:'do',target:A('ovr-'),text:'把倍率 <b>OVR</b> 调到 <b>50%</b> 或更低。',why:'靠近工件要慢。',terms:['override'],check:()=>S.ovr<=50,allow:A('ovr-','ovr+')},
  {t:'do',target:A('ax-X'),text:'选 <b>X</b> 轴。',why:'这时 Z 还在最高处,移动 X、Y 最安全。',terms:['xaxis'],check:()=>S.axis==='X'},
  {t:'do',target:A('jog-'),text:'按住 <b>−</b>,让 <b>X 到 -215~-200</b> 之间再松手。',why:'这个位置就是工件正上方附近。',terms:['jog'],check:()=>S.xm>=-215&&S.xm<=-200&&!S.jog,allow:A('jog-','jog+'),dyn:()=>S.xm>-200?'X 还大('+f3(S.xm)+'),继续按住 −':(S.xm<-215?'X 过头了('+f3(S.xm)+'),按住 + 退回':'现在松手!')},
  {t:'do',target:A('ax-Y'),text:'选 <b>Y</b> 轴。',why:'',terms:['yaxis'],check:()=>S.axis==='Y'},
  {t:'do',target:A('jog-'),text:'按住 <b>−</b>,让 <b>Y 到 -175~-160</b> 再松手。',why:'',terms:[],check:()=>S.ym>=-175&&S.ym<=-160&&!S.jog,allow:A('jog-','jog+'),dyn:()=>S.ym>-160?'Y 还大('+f3(S.ym)+'),继续 −':(S.ym<-175?'Y 过头了,按 +':'现在松手!')},
  {t:'do',target:A('ax-Z'),text:'最后才动 Z:选 <b>Z</b> 轴。',why:'先水平对准,再下降。反过来很容易撞。',terms:['zaxis'],check:()=>S.axis==='Z'},
  {t:'do',target:A('jog-'),text:'按住 <b>−</b> 让刀下降,<b>Z 到 -130~-115</b> 再松手。',why:'这时刀尖还在工件上表面的上方(工件上表面约在 Z -148.7)。',terms:[],check:()=>S.zm>=-130&&S.zm<=-115&&!S.jog,allow:A('jog-','jog+'),dyn:()=>S.zm>-115?'Z 还大('+f3(S.zm)+'),继续 −':(S.zm<-130?'太低了,按 + 回来':'现在松手!')},
  {t:'do',target:A('m-HANDLE'),text:'选 <b>HANDLE</b> 手轮模式,准备精细调整 Z。',why:'',terms:['handwheel'],check:()=>S.mode==='HANDLE'},
  {t:'do',target:A('st-100'),text:'增量选 <b>×100</b>(每格 0.1 mm)。',why:'',terms:['increment'],check:()=>S.step===100},
  {t:'do',target:A('wheel','wheel-','wheel+'),ids:WH.concat('ax-Z'),text:'画圈转手轮,让 <b>Z 到 -122~-120</b>。顺时针 + / 逆时针 −。',why:'',terms:['handwheel'],check:()=>S.mode==='HANDLE'&&S.axis==='Z'&&S.zm>=-122&&S.zm<=-120,dyn:()=>'现在 Z = '+f3(S.zm)},
  {t:'do',target:A('st-10'),text:'换 <b>×10</b>。',why:'',terms:['increment'],check:()=>S.step===10},
  {t:'do',target:A('wheel','wheel-','wheel+'),ids:WH,text:'继续转,让 Z 正好是 <b>-120.000</b>(±0.005)。',why:'',terms:[],check:()=>S.mode==='HANDLE'&&Math.abs(S.zm+120)<=0.005,dyn:()=>'现在 Z = '+f3(S.zm)+',差 '+f3(S.zm+120)}
 ]});

theory({key:'mill-4',machine:'mill',title:'第4课 · 工件坐标 G54 与装夹(理论)',en:'Work Offset G54 & Workholding',
 intro:'机床有自己的零点,工件也要有零点。G54 就是它们之间的“翻译”。',
 learn:['datum','workzero','vise','workholding','offset'],
 cards:[
  {h:'为什么要工件零点',t:'机床自己的零点(参考点)在行程尽头,离工件很远。图纸上的尺寸却是“从工件角上算起”。<br>所以要告诉机床:<b>工件的零点在机床坐标的哪里</b>。这个存起来的数就是 <b>G54</b>。',svg:'vise',terms:['datum','workzero']},
  {h:'装夹 Workholding',t:'• 毛坯放进虎钳,<b>露出足够高度</b>让刀能铣到<br>• 工件下面垫平行垫铁,夹紧后用小锤轻敲确认贴实<br>• 本模拟器:钳口比工件上表面低 8 mm,铣到 Z-8 以下要小心撞钳口',terms:['vise','workholding']},
  {h:'常用零点位置',t:'X0 Y0 通常取<b>工件左前角</b>,Z0 取<b>上表面</b>。这样所有尺寸都是正的 X、Y,深度是负的 Z,最不容易搞错。'},
  {h:'怎么找到零点(下一课)',t:'靠“碰”:转动的刀轻轻碰工件的左边、前边、上表面,看到切屑就停,把此刻位置存成 0。注意刀有半径(Ø10 的刀半径 5):碰左边时刀心在 X-5,所以输入 X-5。',terms:['touchoff']}
 ],
 quiz:[
  {q:'G54 存的是?',o:['工件零点相对机床零点的位置','刀具直径','转速'],a:0,why:'G54 是工件坐标系偏置。'},
  {q:'Ø10 立铣刀碰到工件左边时,刀心 X 应该输入?',o:['0','-5','5'],a:1,why:'刀心比边缘靠外一个半径,所以是 -5。'},
  {q:'本机中钳口比工件上表面?',o:['高','低 8 mm','一样高'],a:1,why:'钳口低 8 mm,铣太深可能撞钳口。'}
 ]});

/* --- 5 对刀 --- */
(function(){
 const W2=WH;
 const seq=[];
 const P=mp;
 seq.push({t:'info',target:A('view'),text:'铣床要对三个数:<b>Z0</b>(上表面)、<b>X0</b>(左边)、<b>Y0</b>(前边)。三个数合起来存成 <b>G54</b>。小窗口的<b>俯视图</b>里,黄点是 X0 Y0。',why:'对刀的原理和车床一样:让转动的刀轻轻碰工件,看到切屑就停,再按 MEASURE 记录。',terms:['touchoff','datum']});
 // Z
 seq.push({t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'<b>先找 Z0</b>:选 <b>HANDLE</b> 模式和 <b>Z</b> 轴。',why:'靠近工件必须用手轮。',terms:['handwheel'],check:()=>S.mode==='HANDLE'&&S.axis==='Z'});
 seq.push({t:'do',target:A('sp-cw'),text:'按 <b>SP CW</b> 让主轴转起来。',why:'不转的刀碰工件会崩。',terms:['spindle','cw'],check:()=>S.spindle});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'转手轮让刀往下(逆时针 −),靠近<b>上表面</b>。快到时换 ×10 或 ×1。<b>看到切屑就停。</b>',why:'这一刀会轻轻铣掉一点点,让上表面变平,刀尖位置就等于上表面。',terms:['faceMilling'],check:()=>S.contact&&S.spindle&&ph('z')<=0.05,dyn:()=>{const g=ph('z');return S.contact&&g<=0.05?'✔ 碰到上表面了!':(g>3?'还有 '+g.toFixed(1)+' mm,用 ×100':(g>0.4?'只剩 '+g.toFixed(2)+' mm,换 ×10':'马上到了,慢慢…'))}});
 seq.push({t:'do',target:A('sp-stop'),text:'按 <b>SP STOP</b> 停主轴。',why:'记录前先停转,安全规定。',terms:['spstop'],check:()=>!S.spindle});
 seq.push({t:'do',target:A('offset'),text:'按 <b>OFFSET</b>。',why:'',terms:['offset'],check:()=>S.page==='offset'});
 seq.push({t:'do',target:typeTarget('Z0'),ids:KEYSM,text:'输入 <b>Z0</b>(按 Z,再按 0)。',why:'意思是:刀尖此刻的位置是工件 Z 零点。',terms:['workzero'],check:()=>S.input==='Z0'});
 seq.push({t:'do',target:A('k-MEAS'),ids:KEYSM.concat('k-MEAS'),text:'按 <b>MEASURE</b>。',why:'机床把此刻 Z 记成零点。',terms:['measure'],check:()=>S.offOK.z});
 seq.push({t:'do',target:A('pos'),text:'按 <b>POS</b>。ABS 的 Z 变成 <b>0.000</b> 了。',why:'',terms:['pos','abscoord'],check:()=>S.page==='pos'});
 // X
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'<b>再找 X0</b>。先把刀抬高:转手轮让 <b>ABS Z 大于 10</b>(顺时针 +)。',why:'要从工件侧面去碰,必须先抬高,绕过工件。',terms:['safeZ'],check:()=>S.axis==='Z'&&S.mode==='HANDLE'&&S.zm-S.off.z>=10,dyn:()=>'ABS Z = '+f3(S.zm-S.off.z)});
 seq.push({t:'do',target:()=>[S.mode!=='JOG'&&'m-JOG',S.axis!=='X'&&'ax-X'].filter(Boolean),ids:A('m-JOG','ax-X'),text:'选 <b>JOG</b> 和 <b>X</b> 轴。',why:'',terms:[],check:()=>S.mode==='JOG'&&S.axis==='X'});
 seq.push({t:'do',target:A('jog-'),text:'按住 <b>−</b>,让刀到工件<b>左边外面</b>。画面里黄点是 X0:<b>刀在黄点左边约 8~15 mm</b>(俯视小窗)时松手。',why:'',terms:[],check:()=>{const x=ph('x');return x>=-16&&x<=-8&&!S.jog},allow:A('jog-','jog+'),dyn:()=>{const x=ph('x');return x>-8?'还没到左边外,继续 −':(x<-16?'太远了,按 +':'现在松手')}});
 seq.push({t:'do',target:A('sp-cw'),text:'主轴 <b>正转</b>。',why:'',terms:['cw'],check:()=>S.spindle});
 seq.push({t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'选 <b>HANDLE</b> 和 <b>Z</b> 轴,准备把刀降到侧面高度。',why:'',terms:[],check:()=>S.mode==='HANDLE'&&S.axis==='Z'});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'转手轮让刀下降:<b>ABS Z 在 -4 ~ -2 之间</b>。',why:'这样刀的侧面正对工件侧壁。刀还在工件外面,没有碰。',terms:[],check:()=>{const z=S.zm-S.off.z;return z>=-4&&z<=-2},dyn:()=>'ABS Z = '+f3(S.zm-S.off.z)});
 seq.push({t:'do',target:A('ax-X'),text:'选 <b>X</b> 轴。',why:'',terms:[],check:()=>S.axis==='X'});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'转手轮让刀往右(+)靠近工件左边。<b>看到切屑就停!</b>',why:'刀刚碰到边时,刀的圆周正好贴着工件边缘。',terms:['touchoff'],check:()=>S.axis==='X'&&ph('x')>=-5.0001&&ph('x')<=-4.7,dyn:()=>{const g=-5-ph('x');return g<-0.3?'已经切进去 '+(-g).toFixed(2)+' mm,退回再来':(g>3?'还有 '+g.toFixed(1)+' mm,用 ×100':(g>0.3?'只剩 '+g.toFixed(2)+' mm,换 ×10':'✔ 就这儿!'))}});
 seq.push({t:'do',target:A('sp-stop'),text:'停主轴。',why:'',terms:['spstop'],check:()=>!S.spindle});
 seq.push({t:'do',target:A('offset'),text:'按 <b>OFFSET</b>。',why:'',terms:[],check:()=>S.page==='offset'});
 seq.push({t:'do',target:typeTarget('X-5'),ids:KEYSM,text:'输入 <b>X-5</b>(X、负号、5)。',why:'刀半径是 5,碰到左边时刀心在边缘外 5 mm,所以刀心的 X 是 -5。',terms:['endmill'],check:()=>S.input==='X-5'});
 seq.push({t:'do',target:A('k-MEAS'),ids:KEYSM.concat('k-MEAS'),text:'按 <b>MEASURE</b>。',why:'',terms:['measure'],check:()=>S.offOK.x});
 // Y
 seq.push({t:'do',target:A('pos'),text:'按 <b>POS</b> 回位置页。',why:'',terms:[],check:()=>S.page==='pos'});
 seq.push({t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'<b>最后找 Y0</b>。选 HANDLE 和 Z 轴,先把刀抬高。',why:'',terms:[],check:()=>S.mode==='HANDLE'&&S.axis==='Z'});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'让 <b>ABS Z 大于 10</b>。',why:'',terms:[],check:()=>S.zm-S.off.z>=10,dyn:()=>'ABS Z = '+f3(S.zm-S.off.z)});
 seq.push({t:'do',target:()=>[S.mode!=='JOG'&&'m-JOG',S.axis!=='X'&&'ax-X'].filter(Boolean),ids:A('m-JOG','ax-X','jog+','jog-'),text:'JOG + X 轴:把刀移到工件中间位置,<b>ABS X 在 20~40</b>。',why:'这时 X 已经对过刀,ABS X 是准确的。',terms:[],check:()=>{const x=S.xm-S.off.x;return S.mode==='JOG'&&S.axis==='X'&&x>=20&&x<=40&&!S.jog},allow:A('jog-','jog+'),dyn:()=>'ABS X = '+f3(S.xm-S.off.x)});
 seq.push({t:'do',target:A('ax-Y'),text:'选 <b>Y</b> 轴。',why:'',terms:['yaxis'],check:()=>S.axis==='Y'});
 seq.push({t:'do',target:A('jog-'),text:'按住 <b>−</b>,让刀到工件<b>前面外面</b>(俯视图里刀在工件下方约 8~15 mm)再松手。',why:'前面 = 靠近操作者,Y 变小。',terms:[],check:()=>{const y=ph('y');return y>=-16&&y<=-8&&!S.jog},allow:A('jog-','jog+'),dyn:()=>{const y=ph('y');return y>-8?'还没到前面,继续 −':(y<-16?'太远了,按 +':'现在松手')}});
 seq.push({t:'do',target:A('sp-cw'),text:'主轴正转。',why:'',terms:[],check:()=>S.spindle});
 seq.push({t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'HANDLE + Z 轴。',why:'',terms:[],check:()=>S.mode==='HANDLE'&&S.axis==='Z'});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'下降到 <b>ABS Z 在 -4 ~ -2</b>。',why:'',terms:[],check:()=>{const z=S.zm-S.off.z;return z>=-4&&z<=-2},dyn:()=>'ABS Z = '+f3(S.zm-S.off.z)});
 seq.push({t:'do',target:A('ax-Y'),text:'选 <b>Y</b> 轴。',why:'',terms:[],check:()=>S.axis==='Y'});
 seq.push({t:'do',target:A('wheel','wheel-','wheel+'),ids:W2,text:'转手轮让刀往后(+Y)靠近工件前面。<b>看到切屑就停!</b>',why:'',terms:[],check:()=>S.axis==='Y'&&ph('y')>=-5.0001&&ph('y')<=-4.7,dyn:()=>{const g=-5-ph('y');return g<-0.3?'切进去 '+(-g).toFixed(2)+' mm,退回再来':(g>3?'还有 '+g.toFixed(1)+' mm,用 ×100':(g>0.3?'只剩 '+g.toFixed(2)+' mm,换 ×10':'✔ 就这儿!'))}});
 seq.push({t:'do',target:A('sp-stop'),text:'停主轴。',why:'',terms:[],check:()=>!S.spindle});
 seq.push({t:'do',target:A('offset'),text:'按 <b>OFFSET</b>。',why:'',terms:[],check:()=>S.page==='offset'});
 seq.push({t:'do',target:typeTarget('Y-5'),ids:KEYSM,text:'输入 <b>Y-5</b>。',why:'道理和 X 一样。',terms:[],check:()=>S.input==='Y-5'});
 seq.push({t:'do',target:A('k-MEAS'),ids:KEYSM.concat('k-MEAS'),text:'按 <b>MEASURE</b>,完成 Y 对刀。三个数都有了,G54 设好!',why:'',terms:['measure','datum'],check:()=>S.offOK.y});
 reg({key:'mill-5',machine:'mill',kind:'sim',title:'第5课 · 对刀:找 X0 Y0 Z0',en:'Work Offset Touch-Off',
  intro:'让转动的刀碰工件的上表面、左边、前边,把工件零点告诉机床。',
  goal:'分别完成 Z、X、Y 三个轴的对刀(碰到出屑再 MEASURE)。',
  after:'你已经会设置 G54 了。以后程序里所有的坐标,都是以工件左前角上表面为原点。',
  done:()=>S.offOK.x&&S.offOK.y&&S.offOK.z,learn:['touchoff','datum','offset','measure','endmill'],
  init(){powerReady();homeAll();const o=OFFS.mill;S.xm=o.x+30;S.ym=o.y+30;S.zm=o.z+7;S.mode='JOG';S.axis='X';S.ovr=30;S.step=100},
  steps:seq});
})();

theory({key:'mill-6',machine:'mill',title:'第6课 · 铣床 G 代码基础(理论)',en:'Mill G-code Basics',
 intro:'你在车床学的 G00/G01 都能用。铣床多了 Y,和绝对/增量。',
 learn:['gcode','g00','g01','g90','g91','g02','safeZ'],
 cards:[
  {h:'一样的部分',t:'<code>G00</code> 快速、<code>G01</code> 直线切削、<code>F</code> 进给、<code>S</code> 转速、<code>M03</code> 开主轴、<code>M05</code> 停、<code>M30</code> 结束——和车床一模一样。<br>区别:铣床 X、Y、Z 都是<b>长度</b>(不是直径),进给 F 默认是每分钟多少毫米(mm/min)。',terms:['g00','g01','feedrate']},
  {h:'典型程序头',t:'<code>G21 G90 G54 G17</code><br>G21 毫米 · G90 绝对坐标 · G54 用工件零点 · G17 在 XY 平面加工<br><code>T1 M06</code> 换 1 号刀<br><code>M03 S2000</code> 主轴转 2000',terms:['datum']},
  {h:'G90 与 G91',t:'<b>G90 绝对</b>:坐标是“离工件零点多远”。<br><b>G91 增量</b>:坐标是“从现在的位置再走多远”。<br>同样要走一个 30 mm 的正方形:绝对要写 4 个角的位置;增量只要 X30、Y30、X-30、Y-30。',svg:'absInc',terms:['g90','g91']},
  {h:'安全高度',t:'每次 XY 平移之前,先把 Z 抬到安全高度(比如 Z50)。进入材料前用 G00 停在 Z2(材料上方 2 mm),然后换 G01 以 F 速度下刀。<br>顺序口诀:<b>抬 Z → 移 XY → 降到 Z2 → G01 下刀</b>。',terms:['safeZ']},
  {h:'圆弧 G02 / G03',t:'<b>G02</b> 顺时针,<b>G03</b> 逆时针(从上往下看)。<br>两种写法:<code>G03 X30 Y10 R10</code>(给半径),或 <code>G03 X.. Y.. I-15 J0</code>(I、J 是“圆心相对起点的偏移”)。整圆必须用 I、J。',terms:['g02']}
 ],
 quiz:[
  {q:'G91 表示?',o:['绝对坐标','增量坐标','取消刀补'],a:1,why:'G91 增量,G90 绝对。'},
  {q:'XY 平移前应该?',o:['先把 Z 抬到安全高度','不管 Z','关主轴'],a:0,why:'抬 Z → 移 XY → 降到 Z2 → G01 下刀。'},
  {q:'要铣一个整圆,圆弧指令必须用?',o:['R 半径','I、J 圆心偏移','Z'],a:1,why:'整圆起点和终点重合,R 无法确定圆心。'},
  {q:'铣床默认 F100 的意思?',o:['每分钟走 100 mm','每转走 100 mm','100 秒'],a:0,why:'铣床 F 默认是 mm/min。'}
 ]});

/* --- 7 铣平面 --- */
progLesson({key:'mill-7',machine:'mill',title:'第7课 · 第一刀:铣平面',en:'First Program: Face Milling',
 intro:'用 Ø10 立铣刀把工件上表面铣平,铣掉 1 mm。',
 goal:'把整块工件的上表面铣掉 1 mm(深度 Z-1),整个面均匀。',
 intro2:'第一个铣床程序:来回扫过整个上表面。每一道比刀的直径窄一点(8 mm),保证没有漏掉的地方。',
 terms:['faceMilling','safeZ','stepdown'],learn:['faceMilling','safeZ','endmill'],
 say:'先抬到安全高度,移到工件左前方,下刀到负一,然后一行一行来回扫过去,最后抬刀停主轴。',
 code:[['O0107 (FACE MILL)','程序名'],['G21 G90 G54 G17','公制、绝对坐标、工件零点 G54、XY 平面'],['T1 M06','换 1 号刀(Ø10 立铣刀)'],['M03 S2000','主轴正转 2000 转'],['G00 Z50','先抬到安全高度'],['G00 X-8 Y4','快速到工件左前方外面'],['G00 Z2','下到工件上方 2 mm'],['G01 Z-1 F200','下刀,铣深 1 mm'],['G01 X68 F300','向右扫过整个工件'],['G01 Y12','向后移 8 mm(刀直径 10,重叠 2 mm)'],['G01 X-8','向左扫回'],['G01 Y20','再向后 8'],['G01 X68','向右'],['G01 Y28','后移'],['G01 X-8','向左'],['G01 Y36','后移'],['G01 X68','向右'],['G01 Y44','后移'],['G01 X-8','向左'],['G01 Y52','后移'],['G01 X68','向右'],['G01 Y58','最后一道'],['G01 X-8','向左'],['G00 Z50','抬刀到安全高度'],['M05','主轴停'],['M30','结束']],
 note:'左上角俯视图里能看到刀一道道扫过去,铣过的地方颜色变深。',
 done:()=>{ if(!ranOK()) return false; let ok=0,bad=0; for(let i=0;i<MILL.nx*MILL.ny;i++){const h=S.hf[i]; if(near(h,-1,0.05)) ok++; else bad++;} return bad<=MILL.nx*MILL.ny*0.01; }});

/* --- 8 铣槽 --- */
progLesson({key:'mill-8',machine:'mill',title:'第8课 · 铣直槽',en:'Milling a Slot',
 intro:'槽的宽度 = 刀的直径。刀沿一条线走,就铣出一条槽。',
 goal:'在工件中间铣一条宽 10 mm、深 3 mm、从 X10 到 X50 的直槽(位置 Y30)。',
 intro2:'这一课铣一条槽。注意:刀要先垂直下到槽的起点(下刀),再沿线走,最后抬刀。',
 terms:['slot','safeZ'],learn:['slot','feedrate'],
 say:'先快速移到槽起点上方,用慢速下刀到负三,再向右铣到槽终点,最后抬刀。',
 code:[['O0108 (SLOT)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换 1 号刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X10 Y30','到槽起点上方'],['G00 Z2','下到上方 2 mm'],['G01 Z-3 F80','下刀,慢一点(F80)'],['G01 X50 F200','沿 X 铣槽'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','结束']],
 done:()=>ranOK()&&near(hfH(30,30),-3,0.05)&&near(hfH(15,30),-3,0.05)&&near(hfH(45,30),-3,0.05)&&near(hfH(30,15),0,0.05)&&near(hfH(30,45),0,0.05)});

theory({key:'mill-9',machine:'mill',title:'第9课 · 转速、进给、切深(铣削)',en:'Speeds, Feeds & Depth (Milling)',
 intro:'铣削里这三个数怎么配?刀会崩吗?',
 learn:['spindlespeed','feedrate','depthcut','stepdown','roughing','coolant'],
 cards:[
  {h:'三个数回顾',t:'<b>S</b> 转速,<b>F</b> 每分钟走多少毫米,<b>切深</b>(Z 方向一刀吃多深)。铣削还多一个<b>切宽</b>(刀每趟吃进材料多宽,即步距)。',svg:'depth',terms:['spindlespeed','feedrate','depthcut']},
  {h:'一次别吃太深',t:'Ø10 的立铣刀,铣钢时一刀深度常常只有 1~2 mm,铝可以深一些。<b>深槽要分层铣</b>:Z-3、Z-6、Z-9… 每层一刀,称为 <b>Step-down</b>。<br>本机限制:一次进刀超过 6 mm 会崩刀。',terms:['stepdown']},
  {h:'下刀要慢',t:'立铣刀往下扎(插铣)和横着铣不一样,底刃受力大。所以<b>下刀 F 比走刀 F 小</b>(如 F80 下刀、F200 走刀)。',terms:['feedrate']},
  {h:'刀具别撞虎钳',t:'铣到工件边上时,刀杆和钳口只差几毫米。深度超过钳口高度(本机 Z-8)而又靠近钳口,就会撞上。要提前算好:刀心位置 ± 半径。',terms:['vise','crash']}
 ],
 quiz:[
  {q:'要铣 9 mm 深的槽,应该?',o:['一刀 Z-9','分 3 层,每层 3 mm','主轴停了铣'],a:1,why:'深槽分层,每层吃得浅,刀不会崩。'},
  {q:'下刀(Z 方向扎下去)的 F 通常?',o:['比走刀更大','比走刀更小','无所谓'],a:1,why:'插铣时受力大,要慢。'},
  {q:'本机中刀超过哪个深度并靠近钳口会撞钳口?',o:['Z-2','Z-8','Z-20'],a:1,why:'钳口比上表面低 8 mm。'}
 ]});

/* --- 10 型腔 --- */
progLesson({key:'mill-10',machine:'mill',title:'第10课 · 铣矩形凹坑(型腔)',en:'Milling a Pocket',
 intro:'用来回扫的路径,铣出一块凹下去的矩形。',
 goal:'在工件中间铣一个 20×20 mm、深 3 mm 的方形凹坑(X20~40,Y20~40)。',
 intro2:'凹坑(Pocket)就是把一块区域整个铣掉。刀比凹坑小,所以要来回走几趟。',
 terms:['pocket','stepdown'],learn:['pocket','stepdown'],
 say:'刀心只需要在二十五到三十五之间走,因为刀的半径五毫米会向外扩出去,正好铣出二十乘二十的凹坑。',
 code:[['O0110 (POCKET)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X25 Y25','到凹坑一角的刀心位置'],['G00 Z2','下到上方 2 mm'],['G01 Z-3 F80','慢速下刀'],['G01 X35 F200','第一道 →'],['G01 Y30','后移 5'],['G01 X25','第二道 ←'],['G01 Y35','后移 5'],['G01 X35','第三道 →'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','结束']],
 note:'刀心走 X25~35、Y25~35,刀半径 5,所以铣出的凹坑是 X20~40、Y20~40。',
 done:()=>ranOK()&&near(hfH(30,30),-3,0.05)&&near(hfH(23,23),-3,0.05)&&near(hfH(37,37),-3,0.05)&&near(hfH(15,30),0,0.05)&&near(hfH(45,30),0,0.05)});

/* --- 11 外轮廓 --- */
progLesson({key:'mill-11',machine:'mill',title:'第11课 · 铣外轮廓(凸台)',en:'Contour Milling',
 intro:'绕着方块外面走一圈,留下中间的凸台。',
 goal:'铣出一个 40×40 的方形凸台(X10~50,Y10~50),四周铣低 4 mm。',
 intro2:'这是轮廓铣削(Contour)。刀沿着要保留的形状的外面走一圈。刀心路径要比轮廓外移一个刀半径(5 mm)。',
 terms:['contour','stepdown'],learn:['contour','safeZ'],
 say:'刀心沿着 X5 到 X55 的方框走一圈,刀的半径五毫米刚好贴着凸台的边,凸台就是 X10 到 X50。',
 code:[['O0111 (CONTOUR)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X5 Y5','到方框左前角(刀心)'],['G00 Z2','下到上方 2 mm'],['G01 Z-4 F80','下刀 4 mm'],['G01 Y55 F150','沿左边向后'],['G01 X55','沿后边向右'],['G01 Y5','沿右边向前'],['G01 X5','沿前边向左,回到起点'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','结束']],
 note:'手动算“刀心路径 = 轮廓 + 刀半径”很麻烦,真实机床有刀具半径补偿(G41/G42),后面理论课会讲。',
 done:()=>ranOK()&&near(hfH(30,30),0,0.05)&&near(hfH(5,30),-4,0.05)&&near(hfH(55,30),-4,0.05)&&near(hfH(30,5),-4,0.05)&&near(hfH(30,55),-4,0.05)});

/* --- 12 圆弧 --- */
progLesson({key:'mill-12',machine:'mill',title:'第12课 · 圆弧:铣圆环槽',en:'Arcs: Circular Groove',
 intro:'G02/G03 让刀走圆弧,I、J 给出圆心位置。',
 goal:'在工件中心(30,30)铣一个半径 15 mm 的圆环形槽,深 2 mm(槽宽 10)。',
 intro2:'这一课练圆弧指令 G03(逆时针)。圆心位置用 I、J 告诉机床:它们是“圆心相对于起点”的偏移。',
 terms:['g02','slot'],learn:['g02','slot'],
 say:'从圆右边的点出发,圆心在起点左边十五毫米,所以 I 等于负十五,J 等于零。终点还是起点,走完就是一个整圆。',
 code:[['O0112 (CIRCLE GROOVE)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X45 Y30','到圆的最右点(圆心 30,30 半径 15)'],['G00 Z2','下到上方'],['G01 Z-2 F80','下刀 2 mm'],['G03 X45 Y30 I-15 J0 F150','逆时针整圆:圆心在起点左边 15 mm'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','结束']],
 note:'如果改成 G02,圆就是顺时针走。想一想:铣出来的槽一样吗?(一样,只是方向相反。)',
 done:()=>ranOK()&&near(hfH(45,30),-2,0.05)&&near(hfH(30,45),-2,0.05)&&near(hfH(15,30),-2,0.05)&&near(hfH(30,15),-2,0.05)&&near(hfH(30,30),0,0.05)});

/* --- 13 钻孔 --- */
progLesson({key:'mill-13',machine:'mill',title:'第13课 · 钻孔 G81',en:'Drilling Cycle G81',
 intro:'换成钻头,一条 G81 钻出一个孔。',
 goal:'用 Ø6 钻头在 (15,15)、(45,15)、(45,45)、(15,45) 四处各钻一个 10 mm 深的孔。',
 intro2:'钻孔也是固定循环:G81 一行就包括“快速到位 → 下钻 → 退出”。后面的孔只写位置就行。别忘了先换 T2 钻头。',
 terms:['drill','hole','cannedcycle'],learn:['drill','hole','cannedcycle'],
 say:'换二号钻头,G81 给出孔的位置、孔底深度、还有参考平面 R。后面只写下一个孔的 X、Y。最后 G80 取消循环。',
 code:[['O0113 (DRILL)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T2 M06','换 2 号刀(Ø6 钻头)'],['M03 S1500','主轴转 1500'],['G00 Z50','安全高度'],['G81 X15 Y15 Z-10 R2 F80','钻孔循环:在(15,15)钻到 Z-10,R2 是参考平面,F80'],['X45','下一个孔 (45,15)'],['Y45','下一个孔 (45,45)'],['X15','下一个孔 (15,45)'],['G80','取消钻孔循环'],['G00 Z50','抬到安全高度'],['M05','主轴停'],['M30','结束']],
 note:'钻头只能上下动,不能横向铣。切换孔的位置时,G81 会自动先抬起来再横移。',
 done:()=>ranOK()&&near(hfH(15,15),-10,0.1)&&near(hfH(45,15),-10,0.1)&&near(hfH(45,45),-10,0.1)&&near(hfH(15,45),-10,0.1)&&near(hfH(30,30),0,0.05)});

theory({key:'mill-14',machine:'mill',title:'第14课 · 刀补:长度与半径(理论)',en:'Tool Length & Cutter Compensation',
 intro:'换了刀、刀磨小了怎么办?不用改程序,改刀补。',
 learn:['toollength','cutterComp','offset','tolerance'],
 cards:[
  {h:'为什么需要刀补',t:'每把刀的<b>长度</b>不同,<b>直径</b>也会变(磨损)。如果每次都改程序里的坐标,太麻烦,还容易出错。<br>所以机床提供“刀补”:程序不变,把刀的差别存在刀补表里。',terms:['offset']},
  {h:'刀长补偿 G43',t:'两把刀装上去,刀尖在主轴下面的位置不一样。换刀以后,机床靠<b>刀长补偿</b>(G43 H01…)把每把刀的刀尖调到同一个 Z0。<br>本模拟器简化:换刀以后零点不变。真实机床上每把刀都要单独对刀长。',terms:['toollength']},
  {h:'刀具半径补偿 G41/G42',t:'前面我们手动算“刀心路径 = 轮廓外移 5 mm”。真实机床用 <b>G41(刀在轮廓左边)</b>或 <b>G42(右边)</b>,程序直接写轮廓尺寸,机床自动偏移半径。<br>好处:刀磨小了,只改补偿值,轮廓尺寸就还能保证。本模拟器不执行 G41/G42,会报警提醒你。',terms:['cutterComp']},
  {h:'精加工与公差',t:'最后一刀留 0.2~0.5 mm,量一下尺寸,发现偏了就微调刀补,再走一刀。这样即使刀具磨损,也能把尺寸“拉回公差”。',terms:['tolerance','finishing']}
 ],
 quiz:[
  {q:'刀具直径磨小了,最合理的做法是?',o:['重写整个程序','改刀具半径补偿值','换更大的机床'],a:1,why:'刀补就是为了这种情况。'},
  {q:'G43 的作用是?',o:['刀长补偿','主轴停','圆弧'],a:0,why:'G43 H.. 启用刀长补偿。'},
  {q:'本模拟器遇到 G41/G42 会怎样?',o:['正常执行','报警提示不支持,需手算刀心路径','自动关机'],a:1,why:'简化起见不执行半径补偿。'}
 ]});

/* --- 15 试运行 --- */
progLesson({key:'mill-15',machine:'mill',title:'第15课 · 试运行:单段、空运行',en:'Safe Trial Run (Mill)',
 intro:'铣床新程序第一次运行:空运行 + 单段 + 慢速倍率。',
 goal:'用「单段 SBK」把铣槽程序一行一行走,至少暂停 3 次,最后铣出槽。',
 intro2:'铣床撞车的代价更大。第一次运行任何新程序,先单段、慢速倍率。真机上还会抬高 Z 的零点做“空运行”。',
 terms:['singleblock','dryrun','hold'],learn:['singleblock','dryrun','hold','override'],
 say:'打开单段,倍率调低,每按一次循环启动,机床走一行就停。',
 code:[['O0115 (TRIAL)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X10 Y30','到槽起点上方'],['G00 Z2','下到上方 2 mm'],['G01 Z-2 F80','下刀'],['G01 X50 F200','铣槽'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','结束']],
 pre:[
  {t:'do',target:A('sbk'),ids:A('sbk','ovr-','ovr+','dry','cycle','hold'),text:'打开 <b>SBK</b> 单段。',why:'一行一行检查机床动作,正确了再往下走。',terms:['singleblock'],check:()=>S.sbk},
  {t:'do',target:A('ovr-'),ids:A('ovr-','ovr+','sbk','dry','cycle','hold'),text:'倍率 <b>OVR</b> 调到 <b>50%</b> 或更低。',why:'',terms:['override'],check:()=>S.ovr<=50}
 ],
 runText:'按 <b>CYCLE START</b>。每走一行就停,再按继续。<b>至少暂停 3 次</b>,也可以中途关掉 SBK 让它走完。',
 done:()=>ranOK()&&S.sbkStops>=3&&near(hfH(30,30),-2,0.05)});

/* --- 16 增量编程 --- */
progLesson({key:'mill-16',machine:'mill',title:'第16课 · G91 增量编程',en:'Incremental Programming',
 intro:'用 G91 铣一个方框槽:只写“再走多远”。',
 goal:'用 G91 增量方式,铣一个 30×30 的方框形槽(刀心路径 (15,15)→(45,15)→(45,45)→(15,45)→回到起点),深 2 mm。',
 intro2:'前面都是 G90 绝对坐标。G91 是“从现在位置再走多远”,适合重复的图形。',
 terms:['g91','g90','slot'],learn:['g91','g90','slot'],
 say:'先用 G90 到起点,再切换 G91,方框每条边只写走多长,最后切回 G90 抬刀。',
 code:[['O0116 (G91 SQUARE)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X15 Y15','绝对位置:方框左前角(刀心)'],['G00 Z2','下到上方 2 mm'],['G01 Z-2 F80','下刀'],['G91','切换到增量坐标'],['G01 X30 F200','向右再走 30'],['G01 Y30','向后再走 30'],['G01 X-30','向左再走 30'],['G01 Y-30','向前再走 30,回到起点'],['G90','切回绝对坐标'],['G00 Z50','抬刀(绝对)'],['M05','主轴停'],['M30','结束']],
 note:'小心:G91 以后 Z50 就变成“再向上 50”。所以抬刀前必须先写 G90 切回来。',
 done:()=>ranOK()&&near(hfH(30,15),-2,0.05)&&near(hfH(45,30),-2,0.05)&&near(hfH(30,45),-2,0.05)&&near(hfH(15,30),-2,0.05)&&near(hfH(30,30),0,0.05)});

/* --- 17 排错 --- */
progLesson({key:'mill-17',machine:'mill',title:'第17课 · 排错:语法错误与撞刀',en:'Debugging (Mill)',
 intro:'铣床程序写错,有的会报警,有的会直接撞刀。',
 goal:'这个槽程序有 2 处错误(一个格式错误、一个忘了开主轴)。运行、看报警/撞刀提示、改好,铣出 3 mm 深的槽。',
 intro2:'一类错误是“格式错”,机床会直接报警指出第几行。另一类是逻辑错,比如忘了开主轴——机床不报警,但刀一碰工件就“崩”。',
 terms:['alarm','syntaxerr','crash'],learn:['alarm','syntaxerr','crash','reset'],
 sampleFn:()=>(S.alarmN||0)===0?LV.bug1:((S.alarmN||0)===1?LV.bug2:LV.fixed),
 say:'这个程序有两处错误。先运行,看看机床怎么提醒你。每次出问题都按 RESET,回到 EDIT 改一改,载入范例会给你下一版。',
 code:[['O0117 (DEBUG)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','换刀'],['G00 Z50','安全高度'],['G00 X-8 Y30','到工件左边外面'],['G00 Z2','下到上方 2 mm'],['G01 Z-3 F80','下刀'],['G01 X68 F2OO','← 错误 1:F2OO 里的字母 O 不是数字 0'],['G00 Z50','抬刀'],['M05','主轴停'],['M30','← 错误 2:前面忘了 M03 S2000(开主轴)']],
 pre:[],
 runText:'按 <b>CYCLE START</b>,看机床怎么提醒你。出了问题就按 <b>RESET</b>,回 EDIT 改(「载入范例」会给下一版),直到成功铣出槽。',
 done:()=>ranOK()&&(S.alarmN||0)>=2&&near(hfH(30,30),-3,0.05)});
(function(){const L=COURSE_BY_KEY['mill-17'];
 const base=L.code.map(r=>r[0]).filter(l=>!l.startsWith('M30'));
 base.push('M30');
 const lines=base.map(l=>l.replace(/F2OO/,'F2OO'));
 L.bug1=lines.join('\n');
 L.bug2=lines.map(l=>l.replace('F2OO','F200')).join('\n');
 L.fixed=lines.map(l=>l.replace('F2OO','F200')).flatMap(l=>l==='G00 Z50'&&false?[l]:[l]).join('\n').replace('G00 Z50\nG00 X-8','M03 S2000\nG00 Z50\nG00 X-8');
 L.sample='';})();

/* --- 18 综合 --- */
progLesson({key:'mill-18',machine:'mill',title:'第18课 · 综合:带凹坑和四个孔的板',en:'Final Project: Plate',
 intro:'铣床毕业设计:换两把刀,先铣凹坑,再钻孔。',
 goal:'完成:中间 20×20×3 的凹坑(X20~40,Y20~40),以及四个角各一个 Ø6×10 的孔 (8,8)、(52,8)、(52,52)、(8,52)。',
 intro2:'把前面学的串起来:T1 立铣刀铣凹坑,然后换 T2 钻头钻四个孔。注意换刀前要 M05 停主轴。',
 terms:['pocket','drill','hole'],learn:['pocket','drill','hole','cannedcycle'],
 say:'先用一号刀铣凹坑,停主轴,换二号钻头,再用 G81 钻四个孔。',
 code:[['O0118 (PLATE)','程序名'],['G21 G90 G54 G17','公制、绝对、G54、XY 平面'],['T1 M06','1 号刀:立铣刀'],['M03 S2000','主轴转'],['G00 Z50','安全高度'],['G00 X25 Y25','凹坑起点(刀心)'],['G00 Z2','下到上方'],['G01 Z-3 F80','下刀'],['G01 X35 F200','第一道'],['G01 Y30','后移'],['G01 X25','第二道'],['G01 Y35','后移'],['G01 X35','第三道'],['G00 Z50','抬刀'],['M05','换刀前先停主轴'],['T2 M06','换 2 号刀:Ø6 钻头'],['M03 S1500','主轴转'],['G81 X8 Y8 Z-10 R2 F80','钻第一个孔'],['X52','第二个孔'],['Y52','第三个孔'],['X8','第四个孔'],['G80','取消钻孔循环'],['G00 Z50','抬高'],['M05','主轴停'],['M30','结束']],
 done:()=>ranOK()&&near(hfH(30,30),-3,0.05)&&near(hfH(8,8),-10,0.1)&&near(hfH(52,8),-10,0.1)&&near(hfH(52,52),-10,0.1)&&near(hfH(8,52),-10,0.1)&&near(hfH(30,10),0,0.05)});
