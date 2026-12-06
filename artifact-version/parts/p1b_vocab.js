Object.assign(V,{
 gcode:['G-code','G代码(程序语言)','/dʒiː koʊd/'],
 mcode:['M-code','M代码(辅助功能)','/em koʊd/'],
 program:['Program','程序','/ˈproʊɡræm/'],
 block:['Block (line)','程序段(一行)','/blɑːk/'],
 g00:['G00 Rapid traverse','快速定位','/ˈræpɪd trəˈvɜːrs/'],
 g01:['G01 Linear feed','直线切削','/ˈlɪniər fiːd/'],
 g02:['G02 / G03 Arc','圆弧(顺/逆)','/ɑːrk/'],
 g90:['G90 Absolute','绝对坐标编程','/ˈæbsəluːt/'],
 g91:['G91 Incremental','增量坐标编程','/ˌɪnkrəˈmentl/'],
 feedrate:['Feed rate (F)','进给速度','/fiːd reɪt/'],
 spindlespeed:['Spindle speed (S)','主轴转速(转/分)','/ˈspɪndl spiːd/'],
 rpm:['RPM','每分钟转数','/ɑːr piː em/'],
 depthcut:['Depth of cut','切削深度(吃刀量)','/depθ əv kʌt/'],
 roughing:['Roughing','粗加工(快速去料)','/ˈrʌfɪŋ/'],
 finishing:['Finishing','精加工(最后一刀保精度)','/ˈfɪnɪʃɪŋ/'],
 chamfer:['Chamfer','倒角(斜边)','/ˈtʃæmfər/'],
 fillet:['Fillet / Radius','圆角','/ˈfɪlɪt/'],
 shoulder:['Shoulder / Step','台阶','/ˈʃoʊldər/'],
 groove:['Groove','槽','/ɡruːv/'],
 cannedcycle:['Canned cycle','固定循环(一条指令做一套动作)','/kænd ˈsaɪkl/'],
 singleblock:['Single Block','单段(一次只走一行)','/ˈsɪŋɡl blɑːk/'],
 dryrun:['Dry Run','空运行(不切削试走)','/draɪ rʌn/'],
 tolerance:['Tolerance','公差','/ˈtɑːlərəns/'],
 datum:['Datum / Work offset G54','工件坐标系 G54','/ˈdeɪtəm/'],
 vise:['Vise','虎钳(夹工件)','/vaɪs/'],
 endmill:['End mill','立铣刀','/end mɪl/'],
 drill:['Drill bit','钻头','/drɪl bɪt/'],
 faceMilling:['Face milling','铣平面','/feɪs ˈmɪlɪŋ/'],
 pocket:['Pocket','型腔(凹坑)','/ˈpɑːkɪt/'],
 slot:['Slot','槽(铣出来的长槽)','/slɑːt/'],
 contour:['Contour / Profile','轮廓','/ˈkɑːntʊr/'],
 stepdown:['Step-down (Z pass)','分层切深','/step daʊn/'],
 safeZ:['Safe height / Clearance plane','安全高度','/seɪf haɪt/'],
 hole:['Drilling cycle G81','钻孔循环','/ˈdrɪlɪŋ/'],
 toollength:['Tool length offset','刀长补偿','/tuːl leŋθ/'],
 cutterComp:['Cutter compensation','刀具半径补偿','/ˈkʌtər ˌkɑːmpenˈseɪʃn/'],
 coolant:['Coolant','切削液(冷却液)','/ˈkuːlənt/'],
 insert:['Insert','刀片(可换刀头)','/ˈɪnsɜːrt/'],
 gauge:['Gauge / Inspect','量具/检验','/ɡeɪdʒ/'],
 workholding:['Workholding','装夹(固定工件)','/ˈwɜːrk hoʊldɪŋ/'],
 ppe:['PPE (safety glasses)','个人防护(护目镜等)','/piː piː iː/'],
 cycleWord:['Cycle time','加工周期','/ˈsaɪkl taɪm/'],
 yaxis:['Y-axis','Y轴(铣床:前后)','/waɪ ˈæksɪs/'],
 prog:['PROG page','程序页面','/prɑːɡ/'],
 mill:['Milling machine','铣床(刀转、工件不转)','/ˈmɪlɪŋ/'],
 lathe:['Lathe','车床(工件转、刀不转)','/leɪð/'],
 syntaxerr:['Syntax error','语法错误(写错格式)','/ˈsɪntæks ˈerər/']
});

/* ===== G / M 代码速查(词汇本第二页) ===== */
const CODES=[
 ['G00','Rapid traverse','快速定位:全速空走到目标点,不切削。只能在材料外面用','G00 X100 Z50','通'],
 ['G01','Linear interpolation','直线切削:按 F 的速度走直线,真正"切"就靠它','G01 X30 Z-25 F0.15','通'],
 ['G02','Circular arc CW','顺时针圆弧(R=半径,或用 I/J/K 给圆心)','G02 X30 Z-10 R5','通'],
 ['G03','Circular arc CCW','逆时针圆弧','G03 X30 Z-10 R5','通'],
 ['G04','Dwell','暂停:原地停一会儿(P 单位毫秒)','G04 P1000','通'],
 ['G17','XY plane','选 XY 平面(铣床默认,画圆弧用)','G17','铣'],
 ['G18','ZX plane','选 ZX 平面(车床默认)','G18','车'],
 ['G19','YZ plane','选 YZ 平面','G19','铣'],
 ['G20','Inch input','英寸单位','G20','通'],
 ['G21','Metric input','公制(毫米)单位,常放在程序开头','G21','通'],
 ['G28','Reference return','回参考点(经过中间点后回零)','G28 U0 W0','通'],
 ['G40','Cancel cutter comp','取消刀尖/刀具半径补偿','G40','通'],
 ['G41','Cutter comp left','刀具半径补偿(刀在轮廓左边)','G41 D01','铣'],
 ['G42','Cutter comp right','刀具半径补偿(刀在轮廓右边)','G42 D01','铣'],
 ['G43','Tool length comp +','刀长补偿(用刀的长度偏置)','G43 H01 Z50','铣'],
 ['G49','Cancel length comp','取消刀长补偿','G49','铣'],
 ['G54','Work offset 1','工件坐标系 1(对刀时存的零点)。G54~G59 共 6 个','G54','通'],
 ['G55','Work offset 2','工件坐标系 2(G55~G59 同理)','G55','通'],
 ['G70','Finishing cycle','车床精车循环(配合 G71 使用)','G70 P10 Q20','车'],
 ['G71','Rough turning cycle','车床外圆粗车复合循环(自动分层去料)','G71 U2 R1','车'],
 ['G76','Threading cycle','车床螺纹复合循环','G76 ...','车'],
 ['G80','Cancel canned cycle','取消固定循环(钻孔后要用)','G80','铣'],
 ['G81','Drilling cycle','钻孔循环:下到 Z 深度再快速退回','G81 X20 Y20 Z-10 R2 F80','铣'],
 ['G83','Peck drilling','啄式钻深孔(钻一点退出来排屑)','G83 X20 Y20 Z-30 Q3 R2 F80','铣'],
 ['G84','Tapping cycle','攻丝(攻螺纹)循环','G84 ...','铣'],
 ['G90','Absolute / Canned turning','铣床:绝对坐标。车床:外圆固定循环(一条代码车一刀)','铣 G90 / 车 G90 X36 Z-20 F0.15','通'],
 ['G91','Incremental','铣床:增量坐标(每个数是"再走多远")','G91 G01 X10','铣'],
 ['G92','Set coordinate / Thread','设定坐标系;车床里也用作螺纹循环','G92 X0 Y0','通'],
 ['G94','Feed per minute','每分钟进给(mm/min)','G94','通'],
 ['G95','Feed per revolution','每转进给(mm/转)','G95','铣'],
 ['G96','Constant surface speed','恒线速度(车床):直径变小,转速自动加快','G96 S150','车'],
 ['G97','Constant RPM','取消恒线速,直接指定转速 S','G97 S800','车'],
 ['G98','Feed per minute / Return initial','车床:每分钟进给。铣床循环里:退回初始平面','G98','通'],
 ['G99','Feed per rev / Return R-plane','车床:每转进给(最常用)。铣床循环里:退回 R 平面','G99 F0.15','通'],
 ['M00','Program stop','程序停止,按循环启动继续','M00','通'],
 ['M01','Optional stop','选择停止(面板上开了"选停"才停)','M01','通'],
 ['M02','Program end','程序结束','M02','通'],
 ['M03','Spindle CW','主轴正转(先给 S 转速)','S800 M03','通'],
 ['M04','Spindle CCW','主轴反转','S800 M04','通'],
 ['M05','Spindle stop','主轴停止','M05','通'],
 ['M06','Tool change','换刀(铣床常见:T01 M06)','T01 M06','铣'],
 ['M08','Coolant on','切削液开','M08','通'],
 ['M09','Coolant off','切削液关','M09','通'],
 ['M30','Program end & rewind','程序结束并回到开头(最常用的结束)','M30','通'],
 ['M98','Call subprogram','调用子程序','M98 P1001','通'],
 ['M99','Subprogram return','子程序返回','M99','通'],
 ['T','Tool','刀号:T0101 = 1 号刀 + 1 号刀补(车床)','T0101','通'],
 ['S','Spindle speed','主轴转速(转/分)','S800','通'],
 ['F','Feed','进给速度(G99 时 mm/转,G98 时 mm/分)','F0.15','通'],
 ['X Y Z','Axis target','目标位置。车床 X 写直径;铣床 Z 往下为负','X30.0 Z-25.0','通'],
 ['U W','Incremental X/Z','车床的增量写法:U=X 方向再走多远,W=Z 方向','U-2 W-5','车'],
 ['R','Radius','圆弧半径;固定循环里的 R 平面','R5','通'],
 ['I J K','Arc center','圆弧圆心相对起点的偏移','I-5 J0','通'],
 ['P','Dwell / Param','暂停时间,或子程序号','P1000','通'],
 ['N','Line number','程序行号(可有可无)','N10','通'],
 ['O','Program number','程序号,放在程序最前面','O0001','通']
];
const CODE_SIM=new Set('G00 G01 G02 G03 G04 G17 G18 G19 G21 G40 G43 G49 G54 G55 G80 G81 G90 G91 G94 G95 G98 G99 M02 M03 M04 M05 M06 M08 M09 M30 T S F'.split(' '));
let codeFav=new Set();try{codeFav=new Set(JSON.parse(localStorage.getItem('cnc_codes')||'[]'))}catch(e){}
function saveCodeFav(){try{localStorage.setItem('cnc_codes',JSON.stringify([...codeFav]))}catch(e){}}
let codeFilter='all',codeQ='';
function codeKind(c){return c[0][0]==='G'?'G':(c[0][0]==='M'?'M':'A')}
function codeRowsHtml(){
  const q=codeQ.trim().toLowerCase();
  const list=CODES.filter(c=>{
    if(codeFilter==='fav'&&!codeFav.has(c[0])) return false;
    if(codeFilter==='G'||codeFilter==='M'||codeFilter==='A'){ if(codeKind(c)!==codeFilter) return false }
    if(codeFilter==='车'&&c[4]==='铣') return false;
    if(codeFilter==='铣'&&c[4]==='车') return false;
    if(q&&!(c.join(' ').toLowerCase().includes(q))) return false;
    return true;
  });
  if(!list.length) return '<p class="sub">'+(codeFilter==='fav'?'还没有打勾的。点每行右边的 ○ 把常用的标出来。':'没有匹配的。')+'</p>';
  return list.map(c=>{const on=codeFav.has(c[0]);
    return `<div class="crow ${on?'fav':''}"><div class="cc"><b>${c[0]}</b>${CODE_SIM.has(c[0])?'<em>可练</em>':''}<small>${c[4]==='通'?'车/铣':c[4]+'床'}</small></div><div class="cm"><div class="ce">${c[1]}</div><div>${c[2]}</div><code>${esc(c[3])}</code></div><button class="ck ${on?'on':''}" data-cfav="${c[0]}" aria-label="常用">${on?'✔':'○'}</button></div>`}).join('');
}
