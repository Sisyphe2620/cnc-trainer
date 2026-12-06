/* ================= 关卡定义 ================= */
const A=(...a)=>a;
const KEYS=['k-X','k-Z','k-0','k-1','k-2','k-3','k-4','k-5','k-6','k-7','k-8','k-9','k-DOT','k-NEG','k-DEL'];
const typeTarget=(want)=>()=>{
  const i=S.input;
  if(want.startsWith(i)&&i.length<want.length){const c=want[i.length];return [c==='.'?'k-DOT':c==='-'?'k-NEG':'k-'+c]}
  return ['k-DEL'];
};
const tipH=()=>(xp()-WPD)/2;
const tipTxt=()=>{const h=tipH();return '现在刀尖'+(h>=0?'高出工件上沿 '+h.toFixed(1)+' 毫米':'已经比工件上沿低 '+(-h).toFixed(1)+' 毫米')+'(机床 X = '+f3(S.xm)+')'};
const LEVELS_OLD=[
 null,
 { id:1,title:'第1关 · 开机回零',en:'Power On & Reference Return',
   intro:'学会安全开机:通电 → 松急停 → 复位 → 回零。',
   goal:'开机,松开急停,清除报警,再让 X、Z 两个轴都回零。',
   done:()=>S.homed.x&&S.homed.z&&ready(),
   learn:['power','estop','reset','ref','axis','mode'],
   steps:[
   {t:'info',target:A('view'),text:'欢迎!先认识这台车床:左边的<b>卡盘</b>夹着一根圆钢棒(工件),右边是<b>刀架</b>和车刀。车床有两个轴:<b>Z</b>沿着工件长度左右走,<b>X</b>上下走,管的是直径。',why:'车床原理:工件高速旋转,刀不转,刀沿 X、Z 两个方向走,把多余的金属一层层切掉,得到圆形的零件(轴、销、螺丝等)。',terms:['chuck','workpiece','tool','xaxis','zaxis']},
   {t:'info',target:A('panel'),text:'下面是控制面板。上排选<b>工作模式</b>,中间控制轴和主轴,右边的红色大按钮是<b>急停</b>。别担心,我会一步步指给你看。',why:'真正的机床面板按键更多,但核心就是这些:选模式、选轴、给方向、开主轴、急停。',terms:['mode','spindle','estop']},
   {t:'do',target:A('power'),text:'先给机床通电。按亮着的 <b>POWER</b> 键。',why:'机床和电脑一样要先开机。注意:红色急停现在还是按下的,所以开机后屏幕会报警,这是正常的。',terms:['power'],check:()=>S.power&&S.booted},
   {t:'do',target:A('estop'),text:'屏幕出现 <b>EMG</b> 报警(急停)。点一下红色 <b>E-STOP</b> 把它松开(真机上是旋转或拔起)。',why:'急停是最重要的安全按钮:出危险时立刻拍下它,所有动作马上停止。开工前要确认它是松开的。',terms:['estop','alarm'],check:()=>!S.estop},
   {t:'do',target:A('reset'),text:'急停松开了,但报警还在。按 <b>RESET</b> 清除报警。',why:'复位(RESET)会清除报警、停止当前动作。报警没消除,机床不会动。',terms:['reset'],check:()=>ready()},
   {t:'do',target:A('m-REF'),text:'选择 <b>REF</b> 模式(回参考点,也叫回零)。',why:'每次开机后,机床并不知道刀架在哪。“回零”就是让每个轴走到一个固定的参考点,机床才有“尺子的起点”。不回零,后面的坐标都不可信。',terms:['ref','mode'],check:()=>S.mode==='REF'},
   {t:'do',target:A('ax-X'),text:'先选 <b>X</b> 轴。车床回零的习惯:先回 X,再回 Z。',why:'先让刀架在 X 方向退到最远(离开工件),再动 Z,刀就不会撞到卡盘或工件。',terms:['xaxis'],check:()=>S.axis==='X'},
   {t:'do',target:A('jog+'),text:'点一下 <b>+</b> 键,X 轴会自动走到参考点。等屏幕上 X 的回零灯亮起。',why:'REF 模式下,往 + 方向走就是往参考点走。到了以后,屏幕上的 HOME 灯会亮。',terms:['ref'],check:()=>S.homed.x,allow:A('jog+','jog-')},
   {t:'do',target:A('ax-Z'),text:'再选 <b>Z</b> 轴。',why:'Z 轴是沿着主轴方向、管长度的轴。',terms:['zaxis'],check:()=>S.axis==='Z'},
   {t:'do',target:A('jog+'),text:'再点一下 <b>+</b> 键,让 Z 轴也回零。',why:'两个轴都回零后,机床就知道自己的位置了。',terms:[],check:()=>S.homed.z,allow:A('jog+','jog-')}
   ]},
 { id:2,title:'第2关 · 手动移动',en:'Jog & Handwheel',
   intro:'用点动(JOG)快速走,用手轮(Handwheel)精确走。',
   goal:'JOG 把刀移到工件前上方(X 130~140,Z 330~336),再用手轮把 Z 精确移到 326.500。',
   done:()=>S.l2.jog&&S.l2.wheel,
   learn:['jog','handwheel','increment','override','machinecoord'],
   steps:[
   {t:'info',target:A('screen'),text:'上一关你让机床回零了。看屏幕:<b>MACHINE</b> 一列是机床坐标。刀架一动,X 和 Z 的数字就跟着变。',why:'机床坐标就是“从机床自己的零点算起”的位置。回零之后,这个数才可靠。',terms:['machinecoord','abscoord']},
   {t:'do',target:A('m-JOG'),text:'选 <b>JOG</b> 模式(点动)。按住方向键轴就走,松手就停。',why:'JOG 适合大范围、快速地把刀移到大概位置。',terms:['jog','mode'],check:()=>S.mode==='JOG'},
   {t:'do',target:A('ovr-'),text:'把 <b>Feed Override</b> 调到 <b>50%</b> 或更低。每按一下 −10%。',why:'倍率就是速度旋钮。靠近工件时一定要慢,出状况你才来得及反应。新手一律先调慢。',terms:['override'],check:()=>S.ovr<=50,allow:A('ovr-','ovr+')},
   {t:'do',target:A('ax-X'),text:'选 <b>X</b> 轴。',why:'',terms:['xaxis'],check:()=>S.axis==='X'},
   {t:'do',target:A('jog-'),text:'按住 <b>−</b> 键让刀往下(X 变小),<b>在 X 到 130~140 之间松手</b>。',why:'这时刀尖还在工件的上方,很安全。X 如果小于 123,刀尖就会低过工件表面,再动 Z 会撞!',terms:['jog'],check:()=>S.xm>=130&&S.xm<=140&&!S.jog,allow:A('jog-','jog+'),
     dyn:()=>S.xm<130?'X 太小了('+f3(S.xm)+'),按住 + 往回退一点':(S.xm>140?'X 还大('+f3(S.xm)+'),继续按住 −':'现在松手!')},
   {t:'do',target:A('ax-Z'),text:'选 <b>Z</b> 轴。',why:'',terms:['zaxis'],check:()=>S.axis==='Z'},
   {t:'do',target:A('jog-'),text:'按住 <b>−</b> 键让刀往左(Z 变小),<b>在 Z 到 330~336 之间松手</b>。',why:'这时刀尖离工件端面大约 10 毫米,正好准备下一步精细操作。',terms:[],check:()=>S.zm>=330&&S.zm<=336&&!S.jog,allow:A('jog-','jog+'),
     dyn:()=>S.zm<330?'Z 太小了('+f3(S.zm)+'),按住 + 往回退':(S.zm>336?'Z 还大('+f3(S.zm)+'),继续按住 −':'现在松手!')},
   {t:'do',target:A('m-HANDLE'),text:'选 <b>HANDLE</b> 模式(手轮)。手轮用来<b>精细</b>移动:转一格,走一小步。',why:'手轮速度由你的手决定,最安全最精确。对刀、碰工件都靠它。',terms:['handwheel','mode'],check:()=>S.mode==='HANDLE'},
   {t:'do',target:A('st-100'),text:'<b>Increment</b> 选 <b>×100</b>:手轮每转一格,走 <b>0.1 毫米</b>。',why:'×1 = 0.001mm,×10 = 0.01mm,×100 = 0.1mm。先用大档走近,快到位再换小档,和用卷尺量东西是一个道理。',terms:['increment'],check:()=>S.step===100},
   {t:'do',target:A('wheel','wheel-','wheel+'),text:'在圆盘上<b>画圈</b>(或点 ◀ ▶),让 <b>Z 走到 326~328</b>。顺时针是 +,逆时针是 −。',why:'每转过一个刻度,机床走一个增量。圈越多,走得越远。',terms:['handwheel'],check:()=>S.mode==='HANDLE'&&S.axis==='Z'&&S.zm>=326&&S.zm<=328,allow:A('wheel','wheel-','wheel+','ax-Z','st-1','st-10','st-100'),
     dyn:()=>'现在 Z = '+f3(S.zm)+(S.zm>328?'(往逆时针转)':(S.zm<326?'(往顺时针转)':'')) },
   {t:'do',target:A('st-10'),text:'换成 <b>×10</b>:每格 0.01 毫米,要开始精细了。',why:'快到目标时换小档,避免一下走过头。',terms:['increment'],check:()=>S.step===10},
   {t:'do',target:A('wheel','wheel-','wheel+'),text:'继续转手轮,让 Z 正好等于 <b>326.500</b>(误差 ±0.005)。',why:'加工零件时,0.01 毫米的误差都可能让零件报废。会用手轮精确走位,是操作员的基本功。',terms:['handwheel'],check:()=>S.mode==='HANDLE'&&Math.abs(S.zm-326.5)<=0.005,allow:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),
     dyn:()=>'现在 Z = '+f3(S.zm)+',还差 '+f3(S.zm-326.5)}
   ]},
 { id:3,title:'第3关 · 对刀',en:'Tool Touch-Off',
   intro:'告诉机床:工件端面在哪(Z0)、工件有多粗(X)。',
   goal:'分别完成 Z 轴对刀(车端面,输入 Z0 测量)和 X 轴对刀(车一小段外圆,用卡尺量直径,输入 X 值测量)。',
   done:()=>S.offOK.x&&S.offOK.z,
   learn:['touchoff','workzero','offset','measure','facing','turning','caliper'],
   steps:[
   {t:'info',target:A('view'),text:'机床只知道<b>刀架</b>在机床里的位置,不知道<b>刀尖离工件有多远</b>。<b>对刀</b>就是告诉它:工件端面在哪(Z0),工件有多粗(X)。',why:'每把刀装上去长短都不一样,所以每次换刀、换料都要对刀。对不准,加工出来的零件尺寸就是错的。',terms:['touchoff','workzero','offset']},
   {t:'info',target:A('view'),text:'刀尖已经帮你移到工件前面了。看画面左上角的<b>放大小窗口</b>:能看清刀尖和工件的缝隙。刀碰到转动的工件时会飞出<b>切屑</b>。',why:'真实操作里你靠眼睛、听声音和切屑判断刀有没有碰到工件。',terms:[]},
   {t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'选 <b>HANDLE</b> 模式,再选 <b>Z</b> 轴。',why:'靠近工件必须用手轮,慢而精确。',terms:['handwheel','zaxis'],check:()=>S.mode==='HANDLE'&&S.axis==='Z'},
   {t:'do',target:A('sp-cw'),text:'按 <b>SPINDLE CW</b>,让主轴正转。',why:'没转的工件,刀一碰就崩。对刀要让刀轻轻“车”一下,才能得到准确位置。',terms:['spindle','cw'],check:()=>S.spindle},
   {t:'do',target:A('wheel','wheel-','wheel+'),ids:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),text:'转手轮往<b>工件端面</b>靠近(逆时针 = Z−)。靠近时换小档。<b>看到切屑飞出就停</b>。',why:'这一刀叫<b>车端面</b>。刀尖轻轻切掉一点点,让端面变平整,刀尖位置就刚好等于端面位置。',terms:['facing'],check:()=>S.contact&&S.spindle,
     dyn:()=>{ if(S.contact) return '✔ 碰到端面了!'; const g=zp()-S.faceZ; return g>3?'还有点远,用 ×100 靠近':(g>0.5?'很近了!换 ×10 档慢慢来':'只差一点点…继续慢慢转'); }},
   {t:'do',target:()=>[S.mode!=='JOG'&&'m-JOG',S.axis!=='X'&&'ax-X'].filter(Boolean),ids:A('m-JOG','ax-X'),text:'接下来<b>Z 不能动</b>,只让 X 退出来。选 <b>JOG</b> 模式,再选 <b>X</b> 轴。',why:'刀尖现在刚好在端面位置。只要 Z 不动,这个位置就保留着。',terms:['jog','xaxis'],check:()=>S.mode==='JOG'&&S.axis==='X'},
   {t:'do',target:A('jog+'),text:'按住 <b>+</b>,让刀尖往上退,<b>退到高出工件上沿 1~15 毫米</b>就松手(看左上角小窗口),<b>别退太远</b>。',why:'沿着端面向外退刀,端面会被刮得很平。退太远后面还得再走回来,费时间。',terms:[],anim:1,check:()=>xp()>=42&&xp()<=70&&!S.jog,allow:A('jog+','jog-'),
     dyn:()=>{const h=tipH();return tipTxt()+(h<1?',继续按住 +':(h>15?',退太远了,按 − 回来一点':',现在松手'))}},
   {t:'do',target:A('sp-stop'),text:'按 <b>SPINDLE STOP</b> 停主轴。',why:'记录数据、测量工件前,主轴必须先停,这是安全规定。',terms:['spstop'],check:()=>!S.spindle},
   {t:'do',target:A('offset'),text:'按 <b>OFFSET</b> 键,进入刀补页面。',why:'刀补页面是用来存“刀尖相对工件的位置”的地方。',terms:['offset'],check:()=>S.page==='offset'},
   {t:'do',target:typeTarget('Z0'),ids:KEYS,text:'用数字键输入 <b>Z0</b>(先按 Z,再按 0)。',why:'“Z0”的意思是:刀尖此刻的位置,就是工件 Z 方向的零点(端面)。',terms:['workzero'],check:()=>S.input==='Z0'},
   {t:'do',target:A('k-MEAS'),ids:KEYS.concat('k-MEAS'),text:'按 <b>MEASURE</b>。机床把“刀尖此刻的位置”记成 Z 的零点。',why:'MEASURE 会自动算出偏置值并存起来,比自己手算快,也不容易错。',terms:['measure'],check:()=>S.offOK.z},
   {t:'do',target:A('pos'),text:'按 <b>POS</b> 回到位置页面。看,<b>ABS 的 Z 变成 0.000</b> 了!',why:'现在 Z 的绝对坐标就是“离工件端面的距离”,后面编程、加工都靠它。',terms:['pos','abscoord'],check:()=>S.page==='pos'},
   {t:'do',target:A('sp-cw'),text:'Z 对完了。再对 X:先让主轴<b>正转</b>。',why:'X 对刀也要车一刀,所以主轴要转起来。',terms:['cw'],check:()=>S.spindle},
   {t:'do',target:()=>[S.mode!=='HANDLE'&&'m-HANDLE',S.axis!=='Z'&&'ax-Z'].filter(Boolean),ids:A('m-HANDLE','ax-Z'),text:'选 <b>HANDLE</b> 模式和 <b>Z</b> 轴。',why:'',terms:[],check:()=>S.mode==='HANDLE'&&S.axis==='Z'},
   {t:'do',target:A('wheel','wheel-','wheel+'),ids:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),text:'转手轮让 Z 往外(+),<b>让屏幕 ABS 的 Z 在 1.5 到 4.5 之间</b>,把刀移到端面前方。',why:'刀必须先在工件外面,再往里吃刀。注意:这时屏幕上的 Z 已经是“离端面的距离”了。',terms:[],check:()=>{const z=S.zm-S.off.z;return z>=1.5&&z<=4.5},
     dyn:()=>'现在 ABS Z = '+f3(S.zm-S.off.z)},
   {t:'do',target:()=>[S.mode!=='JOG'&&'m-JOG',S.axis!=='X'&&'ax-X'].filter(Boolean),ids:A('m-JOG','ax-X'),text:'选 <b>JOG</b> 模式和 <b>X</b> 轴,先让刀快速靠近工件上沿。',why:'大距离用 JOG,小距离用手轮。',terms:[],check:()=>S.mode==='JOG'&&S.axis==='X'},
   {t:'do',target:A('jog-'),text:'按住 <b>−</b>,让刀尖往下靠近工件,<b>停在高出工件上沿 1~5 毫米</b>时松手(看左上角小窗口里的缝隙)。',why:'刀尖要停在工件外面、离表面只有一点点的地方,也就是“快碰到了但还没碰”。后面再用手轮慢慢靠上去。',terms:[],anim:1,check:()=>xp()>=42&&xp()<=50&&!S.jog,allow:A('jog-','jog+'),
     dyn:()=>{const h=tipH();return tipTxt()+(h<1?',太低了,按 + 往回退':(h>5?',还高,继续按住 −':',现在松手'))}},
   {t:'do',target:A('m-HANDLE'),text:'换回 <b>HANDLE</b> 手轮模式。',why:'最后的接近一定用手轮。',terms:[],check:()=>S.mode==='HANDLE'},
   {t:'do',target:A('wheel','wheel-','wheel+'),ids:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),text:'手轮让 X 往里(−)。看小窗口:让<b>刀尖比工件的亮边再低一点点</b>(约 0.2mm)就停。',why:'这样刀往工件里走时,就会车掉薄薄一层,车出一小段干净的外圆,用来量直径。',terms:['turning'],check:()=>xp()>=39.4&&xp()<=39.9&&S.axis==='X'&&S.mode==='HANDLE',allow:A('wheel','wheel-','wheel+','st-1','st-10','st-100','ax-X'),
     dyn:()=>xp()>39.9?tipTxt()+',还没低过工件上沿,继续往里':(xp()<39.4?tipTxt()+',太深了,往外退一点':'✔ 位置合适') },
   {t:'do',target:A('ax-Z'),text:'选 <b>Z</b> 轴。',why:'',terms:[],check:()=>S.axis==='Z'},
   {t:'do',target:A('wheel','wheel-','wheel+'),ids:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),text:'手轮让 Z 往里(−)走 <b>3 毫米以上</b>,车出一小段外圆。',why:'这一刀叫<b>车外圆</b>(Turning)。车出来的这段直径,就等于此刻刀尖的 X 位置。',terms:['turning'],check:()=>S.turned>=30,
     dyn:()=>'已车 '+(S.turned*RES).toFixed(1)+' mm'},
   {t:'do',target:A('wheel','wheel-','wheel+'),ids:A('wheel','wheel-','wheel+','st-1','st-10','st-100'),text:'<b>只退 Z</b>(顺时针 +),让刀离开工件端面(ABS Z 大于 1)。<b>X 千万别动!</b>',why:'X 一动,刀尖就不在刚才那个直径上了,量出来的数就对不上。',terms:[],check:()=>(S.zm-S.off.z)>1&&S.xCut!==null&&Math.abs(S.xm-S.xCut)<0.002,
     dyn:()=>'ABS Z = '+f3(S.zm-S.off.z)},
   {t:'do',target:A('sp-stop'),text:'按 <b>SPINDLE STOP</b> 停主轴。',why:'量工件前必须停转。',terms:['spstop'],check:()=>!S.spindle},
   {t:'do',target:A('caliper'),text:'按画面右下角的 <b>卡尺</b>,量一下刚车出来的外圆<b>直径</b>。',why:'游标卡尺能量到 0.02 毫米。这个读数就是工件此刻真实的直径。',terms:['caliper','diameter'],check:()=>S.measured!==null},
   {t:'do',target:A('offset'),text:'按 <b>OFFSET</b> 进入刀补页面。',why:'',terms:['offset'],check:()=>S.page==='offset'},
   {t:'do',target:()=>typeTarget('X'+(S.measured||'0'))(),ids:KEYS,text:()=> '输入 <b>X'+(S.measured||'')+'</b>:先按 X,再依次按卡尺读数。',why:'X 对刀要输入“刚才测出来的直径”,机床才知道刀尖现在对应工件多大。',terms:['diameter'],check:()=>S.input==='X'+S.measured},
   {t:'do',target:A('k-MEAS'),ids:KEYS.concat('k-MEAS'),text:'按 <b>MEASURE</b>,完成 X 对刀。',why:'机床会算:X 偏置 = 当前机床 X − 你输入的直径。',terms:['measure'],check:()=>S.offOK.x}
   ]}
];

