// Haas 实操课程。在 mill.html 主脚本之前加载，共用它的全局状态 s、面板和三维画面。
// 位置单位是微米。每一步：why 中文讲解，say 英文语音，goal 自己练的目标，
// check() 点「确定」时判断（空字符串 = 通过），tip() 返回 [下一个键, 说明]。
const COURSE=(()=>{
const FILES={45:'SLOT  T3 D10 END MILL',54:'SLOT  T1 D10 END MILL',55:'FACE  T3 D40 FACE MILL',56:'DRILL T2 D6',57:'SLOT-OLD  DO NOT USE'};
const axes='XYZ',TIP=5000,WOBBLE=500,TOL=20,CRUSH=1000;
const LEN={mill:125380,drill:140200,finder:125380,dial:125380,broken:112000};
const picks=[['drill','麻花钻 Ø6','Drill'],['mill','立铣刀 Ø10','End mill'],['finder','分中棒 Ø10','Edge finder']];
const label=t=>(picks.find(p=>p[0]===t)||[])[1]||'空的';
const row=(g=target())=>s.work[g],off=a=>row()[a]-origin(target())[a],near=(v,t=0,e=TOL)=>Math.abs(v-t)<=e;
const touching=a=>s.face===a&&s.gap<=0&&s.gap>=-TOL;
const side=a=>a?'前边':'左边',gname=()=>'G'+target();
const H=()=>origin(target())[2]+tl();
const setTool=t=>{s.tool=t;s.tl=t==='mill'&&s.newLen||LEN[t]||125380;s.probe=t==='finder'};
function touchCheck(a){
 if(s.tool!=='finder')return '主轴里没有分中棒，先回去装上。';
 if(s.rpm<=0)return '分中棒没有转。不转就看不到晃动，也就看不出碰没碰到边。';
 if(s.face!==a)return '还没到工件'+side(a)+'。先点「快速到'+side(a)+'」。';
 if(s.gap>WOBBLE)return '还没碰到工件，测头还在自由晃动。继续靠近。';
 if(s.gap>0)return '已经碰到了，晃动在变小，但还没有「突然跳开」。换成每格 0.01 mm 再慢慢靠。';
 if(s.gap<-TOL)return '过头了。测头跳开以后你又往里走了。先退回去，再慢慢靠一次。';
 return ''
}
function offsetCheck(a){
 const d=off(a),name=axes[a],g=gname();
 if(target()===55&&row(54).some((v,i)=>v!==origin(54)[i]&&i<2))return 'G54 被改动了。这一课要写在 G55，点「重做本步」再来。';
 if(groups.some(x=>x!==54&&x!==target()&&s.work[x].some(Boolean)))return '有数值写到别的行了。只能写在 '+g+' 这一行，点「重做本步」再来。';
 if(row()[2])return g+' 的 Z 栏也被写了数。Z 要保持 0，把光标移到 Z 栏，输入 0 按 F1。';
 if(near(d))return '';
 if(!row()[a])return g+' 的 '+name+' 栏还是 0，还没有记录。';
 if(near(d,-TIP))return name+' 只记了分中棒中心的位置，还差半径。中心离边 5 mm，要加上去。';
 if(near(d,-2*TIP))return '半径减反了。工件的边在 '+name+' 正方向，应该加 5，不是减 5。';
 if(near(d,TIP))return '半径加了两次，多了 5 mm。';
 return name+' 的数值不对。分中棒要正好停在跳开的位置，再按 PART ZERO SET。'
}
// ---------- 提示：根据现在的状态给出下一个键 ----------
function type(str,why,done){
 if(s.buf===str)return done;
 return str.startsWith(s.buf)?[str[s.buf.length],'输入 '+str+' · '+why]:['CAN','输错了，删掉最后一位']
}
function mdi(cmd,why){
 if(s.mode!=='MDI'||s.page!=='PROG')return ['MDI','进入手动输入模式'];
 if(s.mdi===cmd)return ['START','执行 '+cmd];
 return type(cmd,why,['INSERT','把 '+cmd+' 放进去'])
}
function touch(a){
 const plus=axes[a]+'+',minus=axes[a]+'−';
 if(s.tool!=='finder')return s.pick==='finder'?['TOOL RELEASE','装上分中棒']:['PICK2','先装上分中棒'];
 if(s.rpm<=0)return mdi('S600M03','先让分中棒转起来');
 if(s.face!==a||s.gap>2000)return [faces[a],'快速到'+side(a)+'，停在离边 2 mm 的地方'];
 if(s.mode!=='HANDLE')return ['HANDLE','进入手轮模式，这样才能一点一点走'];
 if(s.gap<-TOL)return s.inc===10?[minus,'过头了，先退回去']:['INC10','过头了，先换成每格 0.01 mm'];
 if(s.gap>100&&s.inc!==100)return ['INC100','每格 0.1 mm，先走快一点'];
 if(s.gap>100)return [plus,'按住 '+plus+' 或转手轮靠近，看晃动变小'];
 if(s.inc!==10)return ['INC10','晃动变小了，换成每格 0.01 mm'];
 return [plus,'一下一下点，等它突然跳开']
}
function toCell(page,r,c){
 const work=page==='WORK',cr=work?s.r:s.t,cc=work?s.c:s.w;
 if(!['WORK','TOOL'].includes(s.page))return ['OFFSET','打开偏置表'];
 if(s.tabFocus)return s.page===page?['↓','进入表格']:work?['→','选 Work，工件偏置']:['←','选 Tool，刀具偏置'];
 if(s.page!==page)return ['OFFSET','回到标签栏'];
 if(cr!==r)return [cr<r?'↓':'↑','移到 '+(work?'G'+groups[r]:'T'+(r+1)+' (H0'+(r+1)+')')+' 这一行'];
 if(cc!==c)return [cc<c?'→':'←','光标移到 '+(work?axes[c]:c?'Wear 磨损':'Length 长度')+' 栏']
}
function setZero(a){
 const r=groups.indexOf(target()),d=off(a);
 if(row()[2])return toCell('WORK',r,2)||type('0','Z 栏改回 0',['F1','覆盖成 0']);
 if(near(d,-TIP))return toCell('WORK',r,a)||type('5','分中棒的半径',['ENTER','加到原来的数上']);
 if(!touching(a))return touch(a);
 if(s.buf)return ['CAN','先清空输入'];
 return toCell('WORK',r,a)||['ZERO','记下现在主轴中心的位置']
}
function raise(){
 return s.mode!=='HANDLE'?['HANDLE','进入手轮模式']:s.inc!==1000?['INC1000','每格 1 mm，抬得快一点']:['Z+','按住 Z+，抬到顶面以上 20 mm']
}
const load=(t,i)=>s.rpm?['STOP','先停主轴']:local()[2]<20000?raise():s.pick!==t?['PICK'+i,'选'+picks[i][1]]:['TOOL RELEASE','按住主轴头正面的红色按钮，刀柄推到底再松手'];
function paperTip(){
 if(s.rpm)return ['STOP','先停主轴'];
 if(s.face!==2||s.gap>5000||s.gap<0)return ['@top','快速到工件上方 5 mm'];
 if(s.mode!=='HANDLE')return ['HANDLE','进入手轮模式'];
 if(s.gap<40)return s.inc!==10?['INC10','换成每格 0.01 mm']:['Z+','压太紧了，抬一点'];
 if(s.gap>100)return s.inc!==100?['INC100','每格 0.1 mm']:['Z−','按住 Z− 往下，靠近那张纸'];
 return s.inc!==10?['INC10','快到了，换成每格 0.01 mm']:['Z−','一下一下点，到纸有点涩']
}
// ---------- 偏置表里按 ORIGIN：弹出清零菜单，选好以后还要按 Y 确认 ----------
const CLEAR=['Clear Cell','Clear Column','Clear Row','Clear All'];
function clearPop(){
 return !s.clr?'':'<div class="nxPop"><b>'+(s.clr.ask?CLEAR[s.clr.r]+' · Zero? (Y/N)':'ORIGIN')+'</b>'+CLEAR.map((v,i)=>'<div class="'+(i===s.clr.r?'cur':'')+'">'+v+'</div>').join('')+'</div>'
}
function clearKey(k){
 if(!['TOOL','WORK'].includes(s.page)||s.line){s.clr=null;return false}
 if(!s.clr){
  if(k!=='ORIGIN')return false;
  if(s.tabFocus)fail('按 ↓ 进入表格再写入');else{s.clr={r:0,ask:false};s.buf=''}
  return true
 }
 const {r,ask}=s.clr;
 if(!ask&&(k==='↑'||k==='↓'))s.clr.r=clamp(r+(k==='↓'?1:-1),0,3);
 else if(!ask&&k==='ENTER')s.clr.ask=true;
 else if(ask&&k==='Y'){
  const work=s.page==='WORK',rows=work?groups.map(g=>s.work[g]):s.tools,at=work?s.r:s.t,col=work?s.c:s.w;
  rows.forEach((v,i)=>v.forEach((_,j)=>{if((r===1||r===3||i===at)&&(r===2||r===3||j===col))v[j]=0}));
  stop();s.clr=null;notice='已清零 · '+CLEAR[r]
 }
 else if(k==='CAN'||ask&&k==='N')s.clr=null;
 else if(/^([A-Z0-9.↑↓←→-]|F\d|ENTER|ORIGIN)$/.test(k))fail(ask?'按 Y 确认清零，按 N 取消':'先用 ↑ ↓ 选好，按 ENTER；不清了就按 CANCEL');
 else{s.clr=null;return false}
 return true
}
// 改刀长有两条路：F1 直接覆盖；或者 ORIGIN 清零，再输入数字按 ENTER。走到哪条就提示哪条。
function lengthTip(){
 if(s.clr&&s.page==='TOOL')return s.clr.ask?['Y','确认清零']:s.clr.r?['↑','移到 Clear Cell，只清这一格']:['ENTER','选 Clear Cell，只清这一格'];
 return toCell('TOOL',0,0)||type('-174.62','程序单上的刀长',s.tools[0][0]?['F1','覆盖成这个数。想练另一种，就按 CANCEL 删掉数字，再按 ORIGIN']:['ENTER','现在是 0，加上去正好就是这个数'])
}
// ---------- U 盘导入（哈斯的 LIST PROGRAM 设备管理器）----------
const STICK=['O1045.nc','O1054.mcam','O1054.nc','SETUP.pdf'];
const usbTabs=()=>['Memory','User Data',...(s.usb.in?['USB']:[]),'Net Share'];
const usbFiles=()=>({Memory:s.usb.mem,'User Data':s.usb.data,USB:STICK})[s.usb.tab]||[];
const usbId=f=>/\.nc$/.test(f)?+f.slice(3,5):0;
function usbTab(t){
 const u=s.usb,tabs=usbTabs();
 if(t==='USB'&&!u.in)return ['@usb','插上 U 盘'];
 if(s.page!=='DIR')return ['DIR','打开程序列表'];
 if(u.tab!==t)return u.list?['↑','回到最上面那一排']:[tabs.indexOf(t)>tabs.indexOf(u.tab)?'→':'←','移到 '+t];
 if(!u.list)return ['↓','进入文件列表']
}
function usbFile(){
 const d=usbFiles().indexOf('O1054.nc')-s.usb.r;
 if(d)return [d>0?'↓':'↑','移到 O1054.nc']
}
function usbPage(name){
 const u=s.usb,tabs=usbTabs(),files=usbFiles();
 return NGC.bar(tabs,tabs.indexOf(u.tab),!u.list)+'<div class="nxDir">Current Directory: '+u.tab+'/</div>'+NGC.cells(['','O #','Comment','File Name','Size'],
  files.map(f=>{const id=usbId(f);return [id&&s.program===id&&u.src===u.tab?'*':'',id?name(id):'',id?'('+FILES[id].replace(/  +/g,' ')+')':'',f,id?blocks(id).join('\n').length+' B':f.endsWith('pdf')?'212 KB':'1.8 MB']}),u.list?u.r:-1)+
  (u.pop===null?'':'<div class="nxPop"><b>Copy '+files[u.r]+' To</b>'+['Memory','User Data'].map((v,i)=>'<div class="'+(i===u.pop?'cur':'')+'">'+v+'/</div>').join('')+'</div>')
}
function usbKey(k){
 const u=s.usb;
 if(k==='START'){fail('这一课只练导入，不用启动');return true}
 if(k==='DIR'){Object.assign(u,{tab:'Memory',list:false,r:0,pop:null});s.page='DIR';s.buf='';return true}
 if(s.page!=='DIR'||!['↑','↓','←','→','F2','ENTER','SELECT','CAN'].includes(k)){if(s.page==='DIR'&&!k.startsWith('@'))u.pop=null;return false}
 const files=usbFiles(),f=files[u.r];
 if(u.pop!==null){
  if(k==='↑'||k==='↓')u.pop=+(k==='↓');
  else if(k==='CAN')u.pop=null;
  else if(k==='ENTER'){
   const to=u.pop?u.data:u.mem;
   if(!u.pop&&!usbId(f)){fail('这个文件不能复制到 Memory，只有 .nc 程序可以');u.pop=null;return true}
   if(!to.includes(f)){to.push(f);to.sort()}
   u.pop=null;notice=f+' 已复制到 '+(to===u.mem?'Memory':'User Data')
  }
  return true
 }
 if(!u.list){
  const tabs=usbTabs(),i=tabs.indexOf(u.tab);
  if(k==='←'||k==='→')u.tab=tabs[clamp(i+(k==='→'?1:-1),0,tabs.length-1)];
  else if(k==='↓'){if(files.length){u.list=true;u.r=0}else fail('这一栏是空的')}
  else if(k!=='↑'&&k!=='CAN')fail('先按 ↓ 进入文件列表');
  return true
 }
 if(k==='↑'){if(u.r)u.r--;else u.list=false}
 else if(k==='↓')u.r=Math.min(u.r+1,files.length-1);
 else if(k==='←'||k==='→')fail('先按 ↑ 回到最上面那一排，再左右移动');
 else if(k==='F2')u.pop=0;
 else if(k==='ENTER')notice='只复制一个文件，不用勾选。光标停在上面，直接按 F2';
 else if(k==='SELECT'){
  if(!usbId(f))fail('这不是程序文件，不能选中');
  else{s.program=usbId(f);u.src=u.tab;s.page='PROG';stop();notice=f+' 已选中'}
 }
 return true
}
function plug(){
 const u=s.usb;u.in=!u.in;u.pop=null;
 if(!u.in){
  if(u.tab==='USB')Object.assign(u,{tab:'Memory',list:false,r:0});
  if(u.src==='USB'){s.program=null;u.src=''}
 }
 notice=u.in?'U 盘插好了':'U 盘拔出来了'
}
function selectProgram(){
 if(s.program!==54){
  if(s.page!=='DIR')return ['DIR','打开程序列表'];
  if(s.file)return ['↑','移到 O1054'];
  return ['SELECT','选中这个程序']
 }
}
function ready(sbk){
 const p=selectProgram();if(p)return p;
 if(s.buf)return ['CAN','清空输入'];
 if(!s.mem)return ['MEM','进入自动运行模式'];
 if(s.page!=='PROG')return ['PROG','看程序画面'];
 if(sbk&&!s.sbk&&!s.line)return ['SBK','打开单段，按一次走一段'];
 if(sbk&&s.rapid>25)return ['R25','快移调到 25%']
}
const go=sbk=>s.path.length?['','正在走，手放在 FEED HOLD 旁边看着']:ready(sbk)||['START',s.line?'走下一段 · '+(blocks(54)[s.line]||''):'从程序头启动'];

// ---------- 可复用的步骤 ----------
// 选择题。opts：[文字, 错在哪]，正确的那项第二个值为空。
const quiz=(zh,en,why,say,ask,opts,goal)=>({zh,en,why,say,ask,opts,quiz:true,goal:goal||ask,
 check(){return s.q===null?'先选一个答案。':this.opts[s.q][1]},tip(){const i=this.opts.findIndex(o=>!o[1]);return ['@q'+i,'选「'+this.opts[i][0]+'」']}});
// 内容跟着这次的数值变：每次显示时重新算，不能再用 ... 展开。
const live=(st,g)=>{for(const k in g)Object.defineProperty(st,k,{get:g[k],enumerable:true});return st};
// 排顺序。items 按正确顺序写，show 是显示顺序。
const sort=(zh,en,why,say,items,show,goal)=>({zh,en,why,say,items,show,goal,
 check:()=>{const bad=s.seq.findIndex((v,i)=>v!==i);return bad>=0?'第 '+(bad+1)+' 个不对。「'+items[s.seq[bad]]+'」之前，应该先「'+items[bad]+'」。点「重新排」再来。':s.seq.length<items.length?'还没排完。':''},
 tip:()=>s.seq.some((v,i)=>v!==i)?['@clr','重新排']:['@s'+s.seq.length,items[s.seq.length]]});
const edgeStep=(a,extra={})=>({zh:'碰'+side(a)+'，看它跳开',en:a?'Touch the front edge':'Touch the left edge',goal:'分中棒刚好碰到工件'+side(a)+'：晃动停下，突然跳开',axis:a,check:()=>touchCheck(a),tip:()=>touch(a),...extra});
const zeroStep=(a,extra={})=>({zh:'记下 '+axes[a]+'，再加半径 5',en:'Set '+axes[a]+' zero and add the radius',axis:a,radius:1,
 goal:'零点表的 '+axes[a]+' 栏等于工件'+side(a)+'的位置，Z 栏保持 0',check:()=>offsetCheck(a)||(a&&!near(off(0))?'X 栏被改动了，点「重做本步」再来。':''),tip:()=>setZero(a),...extra});
const liftStep={zh:'抬高，停主轴',en:'Raise Z and stop the spindle',goal:'Z 高出工件顶面 20 mm 以上，主轴停止',
 why:'找完边先离开工件，再停转。分中棒现在还在工件旁边，比顶面低，这时横着走会撞弯它。',
 say:'Raise Z well above the part, then stop the spindle. The edge finder is still below the top of the part, so do not move sideways yet.',
 check:()=>local()[2]<20000?'还不够高。继续按住 Z+，要高出工件顶面 20 毫米以上。':s.rpm?'主轴还在转，按 STOP 停下来。':'',
 tip:()=>local()[2]<20000?raise():['STOP','停止主轴']};
const verifyStep=()=>({zh:'检查：走到 X0 Y0',en:'Verify: move to X0 Y0',goal:'主轴中心停在工件左前角正上方，屏幕显示 X0 Y0',
 why:'不要只相信屏幕上的数字。让机床自己走到 X0 Y0，你用眼睛看：主轴中心是不是正对着工件左前角。对上了，说明零点找对了。G00 是快速移动，所以前面必须先抬高。',
 say:'Do not trust the numbers alone. Send the machine to X zero, Y zero, and look. The spindle center should be right above the front left corner of the part. G zero zero is a rapid move, so Z must be high.',
 check:()=>local()[2]<5000?'Z 太低了，先抬高。':offsetCheck(0)||offsetCheck(1)||(s.active!==target()?'现在用的不是 '+gname()+'。在 MDI 里输入 '+gname()+' 执行一次。':Math.abs(absi(0))>1||Math.abs(absi(1))>1?'还没走到 X0 Y0。用 MDI 输入 G00X0Y0，按 INSERT，再按 CYCLE START。':''),
 tip:()=>s.active!==target()?mdi(gname(),'使用 '+gname()+' 零点'):mdi('G00X0Y0','快速移动到零点')});
const loadStep=(t,i,extra)=>({zh:'装上'+picks[i][1],en:'Load the '+picks[i][2].toLowerCase(),tray:1,goal:'主轴里装的是'+picks[i][1],
 check:()=>s.tool===t?'':'主轴里现在是「'+label(s.tool)+'」。选'+picks[i][1]+'，再按 TOOL RELEASE。',tip:()=>load(t,i),...extra});
const paperStep=(n,extra)=>({zh:'T'+n+' 往下碰纸',en:'Touch the paper with T'+n,paper:1,goal:'T'+n+' 的刀尖压到纸有点涩，但还抽得动',
 why:'把一张纸放在工件上，刀慢慢往下，一边走一边抽纸。纸随便动，是还没碰到；有点涩但还抽得动，就是正好；抽不动，是压太紧了。主轴一定要停着做。',
 say:'Put a sheet of paper on the part. Lower the tool slowly and keep moving the paper. When it drags a little but still slides, stop. The spindle must be off.',
 check:()=>s.tn!==n||!s.tool?'主轴里不是 T'+n+'。':s.rpm?'主轴在转，绝对不能把手伸过去。先按 STOP。':s.face!==2?'刀还没在工件上方。先点「快速到工件上方」。':s.gap>90?'纸还能随便动，刀还没碰到。再往下一点。':s.gap<40?'压太紧了，纸抽不动。往上抬一点。':'',tip:paperTip,...extra});
const measureStep=(n,extra)=>({zh:'记下 T'+n+' 的刀长',en:'Record tool length H0'+n,goal:'刀具表 H0'+n+' 的长度栏记下了刚才的位置',
 why:'光标要放在 T'+n+' 那一行的 Length 栏，再按 TOOL OFFSET MEASURE，机床就把现在的 Z 位置记成这把刀的长度。放错行，下一次用刀就会撞，所以按之前先看一眼行号。',
 say:'Put the cursor on tool '+n+', length column. Then press TOOL OFFSET MEASURE. The machine stores the current Z position as the length of this tool. Always check the row before you press.',
 check:()=>s.tools.some((v,i)=>i>=(s.rackMax||1)&&v[0])?'写到别的刀号那一行了。点「重做本步」再来。':!s.tools[n-1][0]?'H0'+n+' 还是 0，还没有记录。':!near(s.tools[n-1][0],H()+65,30)?'H0'+n+' 的数值不对。刀要停在纸有点涩的位置再记。':'',
 tip:()=>near(s.gap,65,25)&&s.face===2?s.buf?['CAN','清空输入']:toCell('TOOL',n-1,0)||['TOOL OFFSET MEASURE','记下这把刀的长度']:paperTip(),...extra});
const runStep=(extra)=>({zh:'运行到 M30',en:'Run the program to M30',goal:'程序从头走到 M30',
 check:()=>s.path.length||s.line?'程序还没走完，继续到 M30。':s.ran?'':'程序还没有运行。',tip:()=>go(true),enter(){s.ran=false},...extra});
const gauge=(extra)=>({zh:'量槽深',en:'Measure the slot depth',gauge:1,goal:'量出槽的实际深度',check:()=>s.meas===null?'还没有量。点「用深度尺量」。':'',tip:()=>['@meas','用深度尺量槽深'],enter(){s.meas=null},...extra});
const err=()=>s.tools[0][0]+s.tools[0][1]+row()[2]-H();
const wearStep=(want,extra)=>({zh:'改磨损值',en:'Adjust the wear offset',goal:'T1 的 Wear 栏改对，长度栏不动',
 check:()=>{const w=want(),v=s.tools[0][1];return s.tools.slice(1).some(t=>t[1])?'写到别的刀号去了。点「重做本步」再来。':v===w?'':v===s.wear0?'磨损栏还没有改。':v-s.wear0===-(w-s.wear0)?'方向反了，这样槽会更浅。槽要更深，刀要往下走，所以是负数。':'数值不对。应该在原来的基础上再加 '+fmt(w-s.wear0)+'。'},
 tip:()=>toCell('TOOL',0,1)||type(String((want()-s.tools[0][1])/1000),'毫米',['ENTER','加到原来的磨损上']),enter(){s.wear0=s.tools[0][1]},...extra});

const at=(x,y,z)=>{s.p=origin(target()).map((v,i)=>v+[x*1000,y*1000,z*1000+tl()][i]);s.rel=s.p.slice()};
const zeroed=()=>{const o=origin(54);s.work[54]=[o[0],o[1],0]};
const inMem=()=>{s.program=54;s.mode='MEM';s.mem=true;s.main='POS';s.page='PROG'};
// ---------- 课程 ----------
const slotRun={why:'第一刀最危险，所以用单段：按一次 CYCLE START 只走一段。每段走完看一眼：刀离工件还有多远，下一段要去哪，心里有数了再按。',
 say:'The first cut is the riskiest. In single block, each press of CYCLE START runs only one line. After each line, check where the tool is and where it goes next.'};
// 量首件：跟我学固定浅 0.05；自己练每次开始换一个数（0.03 到 0.15），和上一次不同。
const D=()=>s?.diff||50,mm=v=>(v/1000).toFixed(2),spoken=v=>mm(v).replace('.',' point ').replace(/\d/g,d=>['zero','one','two','three','four','five','six','seven','eight','nine'][d]+' ').replace(/ +/g,' ').trim();
let lastDiff=50;
const setDiff=d=>{s.diff=d;s.tools[0]=[-174620+d,0];s.depth=3000-d};
const wearOpts=()=>{
 const d=D(),o=[['+'+mm(d),'正数会让刀抬高，槽会更浅。'],['-'+mm(d),''],s.rot===undefined?['-3.00','差的只有 0.05，加 -3.00 刀会多扎 3 毫米。']:['-'+mm(d+100),'算错了。再减一遍：3.00 减 '+mm(3000-d)+'。']],r=s.rot||0;
 return [...o.slice(r),...o.slice(0,r)]
};
const LESSONS=[
{id:'start',name:'开机、回零、热机',en:'Start Up',brief:'上班第一件事：检查机器、开机、回零、热机。',
 zh:'机床停了一晚上，不能一开机就干活。要先看一圈有没有问题，再通电、回零，然后空转热机。这一套每天都要做，顺序不能乱。',
 say:'A machine that sat all night is not ready to cut. First walk around and check it. Then power on, home the axes, and warm up the spindle. You will do this every day, in the same order.',
 sum:['先看，再开机。','回零是让机床找到自己的原点。','冷机精度不稳，要先热机。'],
 init(){s.off=true;s.emergency=true;setTool('mill');s.rack={1:'mill'}},
 steps:[
 {zh:'开机前看一圈',en:'Walk-around check',goal:'五个地方都检查过，发现的问题已经处理',
  why:'通电之前，先用眼睛看。台面上忘了一把扳手，轴一动就会撞上去。润滑油没了，导轨会磨坏。每一项都点一下，前三项会出现示意图，看看正常和不正常有什么区别。有问题的要处理掉。',
  say:'Look before you power on. A wrench left on the table can cause a crash as soon as an axis moves. Check each item, and fix anything that is wrong.',
  list:[['气压表','压力正常'],['润滑油','油位在刻度线以上'],['冷却液','液位正常'],['工作台面','上面有一把扳手！','扳手已经收走'],['防护门','开关正常']],
  // 英文：[名称, 第一次点开的状态, 处理后的状态]
  listEn:[['Air pressure gauge','Pressure is normal'],['Way lube oil','Oil level is above the line'],['Coolant','Coolant level is normal'],['Machine table','There is a wrench on it!','The wrench is put away'],['Safety door','Opens and closes normally']],
  check:()=>s.seen.filter(Boolean).length<5?'还有没检查的地方。':s.seen[3]<2?'工作台上还有一把扳手，再点一下把它拿走。':'',
  tip:()=>{const i=[0,1,2,3,4].find(j=>!s.seen[j]);return i!==undefined?['@i'+i,'检查这一项']:['@i3','把扳手拿走']}},
 {zh:'通电',en:'Power on',goal:'控制系统已经通电',why:'按绿色的 POWER ON。屏幕亮了以后，最下面会出现红色报警：107 EMERGENCY OFF（急停）和 102 SERVOS OFF（伺服断电）。这是正常的，因为红色的急停按钮还按着。',
  say:'Press the green POWER ON button. A red alarm appears at the bottom of the screen: 107, emergency off, and 102, servos off. That is normal, because the red button is still pressed in.',check:()=>s.off?'屏幕还没有亮。按左边绿色的 POWER ON。':'',tip:()=>['ON','通电']},
 {zh:'松急停，清报警',en:'Release E-stop and reset',goal:'急停已经松开，没有报警',why:'确认没有人把手伸在机床里，再松开急停。松开以后，屏幕下面的红色报警 107 还在，要按 RESET 清掉，红条才会消失。真机上有时要多按一两次。',
  say:'Make sure nobody is reaching into the machine. Release the emergency stop. Alarm 107 stays on the screen until you press RESET. On a real machine, you may need to press it more than once.',check:()=>s.emergency?'急停还按着。':s.alarm?'报警还在，按 RESET。':'',tip:()=>s.emergency?['E-STOP','松开急停']:['RESET','清除报警']},
 {zh:'回零',en:'Home the axes',home:1,goal:'X、Y、Z 三个轴都回到机床原点',why:'哈斯开机后按 POWER UP，机床会自己先抬 Z，再走 X 和 Y，回到原点。先抬 Z 是为了不撞到台面上的东西。回零之后，它才知道自己在哪。',
  say:'On a Haas, press POWER UP. The machine raises Z first, then moves X and Y to the home position. Z goes first so nothing gets hit. After homing, the machine knows where it is.',check:()=>s.path.length?'还在走，等它停下来。':s.p.some(Boolean)?'三个轴还没有回到原点。按 POWER UP。':'',tip:()=>['POWER UP','三个轴自动回零']},
 {zh:'热机',en:'Warm up the spindle',goal:'主轴低速空转过 10 分钟，然后停下',wait:1,why:'冷的主轴直接高速转，轴承容易坏，做出来的尺寸也会慢慢变。所以先低速空转十来分钟。具体时间和转速，以车间规定和机床手册为准，很多机床里有现成的热机程序。输入的时候看屏幕：打的字先出现在左下角的 Input 栏，按 INSERT 才进到左边的 MDI 窗口，再按 CYCLE START 才会执行。',
  say:'Running a cold spindle at high speed can damage the bearings, and part sizes will drift. Run it slowly for about ten minutes first. Follow your shop rules and the machine manual for the exact time and speed. Watch the screen as you type. The text first appears in the Input bar at the bottom left. Press INSERT to move it into the M D I window, then press CYCLE START to run it.',
  check:()=>!s.warm?'还没有热机。先让主轴用 S500M03 转起来，再点「快进 10 分钟」。':s.rpm?'热机完成了，把主轴停下来。':'',tip:()=>s.warm?['STOP','停主轴']:s.rpm>0&&s.rpm<=1000?['@wait','快进 10 分钟']:s.rpm?['STOP','转速不合适，先停']:mdi('S500M03','500 转，正转')}
 ]},
{id:'clamp',name:'装夹和百分表找正',en:'Workholding',brief:'选垫铁、夹紧工件，用百分表把虎钳找正。',
 zh:'工件夹不稳，切的时候会飞出去。虎钳没装正，做出来的边就是斜的。这一课学怎么夹，怎么用百分表把虎钳摆正。',
 say:'A loose part can fly out of the vise. A crooked vise makes crooked parts. In this lesson you will clamp the part and square the vise with a dial indicator.',
 sum:['夹住的够多，露出的够切。','先轻夹，敲实，再夹紧。','表针走一遍基本不动，才算正。'],
 init(){setTool('');s.tilt=70;s.dz=0},
 steps:[
 {zh:'虎钳找正',en:'Square the vise with an indicator',goal:'百分表沿钳口走 60 mm 以上，读数变化不超过 0.01 mm',dial:1,
  why:'把百分表吸在主轴上，表头碰着固定钳口，先把表盘归零，然后只动 X 轴，沿着钳口走一遍。表针在动，就说明钳口是歪的。歪了就轻轻敲一下虎钳，重新归零，再走一遍，直到走完一遍，表针变化不超过 0.01 毫米（不同厂家要求不同，以实际要求为准）。',
  say:'Mount the indicator on the spindle, touch the fixed jaw, and set the dial to zero. Then move only the X axis along the jaw. If the needle moves, the vise is not square. Tap the vise lightly, zero the dial, and sweep again until the needle changes by no more than zero point zero one millimeters over the full sweep. Requirements differ from shop to shop, so follow the actual requirement.',
  enter(){setTool('dial');at(-5,51,1);s.span=null;s.dialed=false},
  check:()=>!s.span||s.span[1]-s.span[0]<60000?'敲完以后还没有完整走一遍。沿 X 走 60 mm 以上才看得出来。':Math.abs(s.tilt)>10?'两头差得还太多，虎钳没有正。再轻轻敲一下，再走一遍。':'',
  tip:()=>{const far=s.span&&s.span[1]-s.span[0]>=60000;return far&&Math.abs(s.tilt)>10?[s.tilt>0?'@cw':'@ccw','两头差了 '+fmt(Math.abs(s.tilt))+'，往回敲']:s.mode!=='HANDLE'?['HANDLE','进入手轮模式']:s.inc!==1000?['INC1000','每格 1 mm']:!s.dialed?['@dz','先把表盘归零，再开始走']:[s.dir<0?'X−':'X+','按住，沿钳口走一遍，看表针']}},
 {...quiz('选垫铁','Choose the parallels','钳口深 40 毫米，工件厚 20 毫米。垫铁垫在下面，决定工件露出来多少。露太少，刀会切到钳口；夹太少，工件会飞。这次要铣 3 毫米深的槽。',
  'The vise jaws are forty millimeters deep, and the part is twenty millimeters thick. The parallels set how much of the part sticks out. Too little, and the tool hits the jaws. Too much, and the grip is weak.','用多高的垫铁？',
  [['20 mm：工件和钳口一样平','工件一点都没露出来，刀容易切到钳口。'],['32 mm：露出 12，夹住 8',''],['38 mm：露出 18，夹住 2','只夹住 2 毫米，太少了，切的时候工件会飞出来。']],'选出夹得住、又切得到的垫铁'),enter(){setTool('')}},
 sort('夹紧工件','Clamp the part','先擦干净，铁屑垫在下面工件就歪了。然后先轻夹，用胶锤把工件敲实，再夹紧。最后推一推垫铁：推不动，说明工件坐实了。',
  'Clean everything first. A single chip under the part will tilt it. Snug the vise, tap the part down with a soft hammer, then tighten. Finally, try to move the parallels. If they do not move, the part is seated.',
  ['擦干净钳口、垫铁和工件','放上垫铁和工件','轻轻夹住','用胶锤敲实','夹紧虎钳','推一推垫铁，确认不动'],[4,1,3,0,5,2],'按正确顺序夹好工件'),
 quiz('扳手放哪','Where does the wrench go?','虎钳扳手忘在上面是很常见的事故。主轴一转或者工作台一动，扳手就会被打飞。','Leaving the wrench on the vise is a common accident. When the machine moves, the wrench can be thrown out.','夹紧以后，虎钳扳手怎么办？',
  [['留在虎钳上，下次还要用','工作台一动，扳手会撞上去或者飞出来。'],['马上拿下来，放回工具架',''],['放在工作台角上','工作台上不能放任何东西，移动时会撞。']])
 ]},
{id:'edge',name:'分中棒找 X、Y · G54',en:'Edge Finder',brief:'换上分中棒，找出工件左边和前边，设好 G54 的 X、Y 零点。',map:1,
 zh:'机床通了电，只知道自己走到哪，不知道你的工件放在哪。找零，就是告诉它工件左前角在什么位置。程序里的 X0 Y0，就是从这个角算起。这个位置存在一个叫 G54 的格子里。找边用的工具叫分中棒。',
 say:'The machine knows where its own axes are, but it does not know where you put the part. Setting work zero tells it where the front left corner of the part is. That position is stored in G 54. The tool we use to find the edges is called an edge finder.',
 sum:['分中棒突然跳开，才是刚好碰到边。','记下中心以后，要加半径 5。','换边之前，先抬 Z。'],init(){},steps:[
 {zh:'装上分中棒',en:'Load the edge finder',goal:'主轴里装的是分中棒',
  why:'要找工件的边，得用一根又直又圆、直径准确的棒去碰它。钻头头是尖的，铣刀有刀刃，碰上去既不准，又会划伤工件。分中棒就是专门干这个的：下面那节测头能左右滑动，直径正好 10 毫米。<br><b>装上主轴有两种情况：</b><br><b>① 手动装：</b>主轴停着，一只手托住刀柄，另一只手按住 TOOL RELEASE，把刀柄推到底，再松开按钮，就夹紧了。这个按钮有两个，主轴头正面一个，操作面板上一个，作用一样。这一课练的就是这种。<br><b>② 已经放在刀库里：</b>不用手装。按 MDI，输入刀号和换刀指令，比如放在 5 号位就输入 T5M06，按 INSERT，再按 CYCLE START，机床会自己换上来。',
  say:'To find an edge, we need a round, accurate tool. A drill has a pointed tip, and an end mill has cutting edges, so neither works. An edge finder has a sliding tip that is exactly ten millimeters across. Pick the edge finder. There are two ways to get it into the spindle. One, load it by hand. With the spindle stopped, support the holder with one hand and hold TOOL RELEASE with the other. Push the holder all the way up, then let go of the button to clamp it. There are two TOOL RELEASE buttons, one on the front of the spindle head and one on the control panel. They do the same job. This is what you practice in this lesson. Two, if it is already in the tool changer, you do not load it by hand. Press MDI, type the tool number and the tool change code, for example T 5 M 06, press INSERT, then CYCLE START. The machine loads it for you.',
  tray:1,tip:()=>load('finder',2),check:()=>s.tool==='finder'?'':!s.tool?'主轴里还是空的。先在下面选一把，再按住主轴头上的 TOOL RELEASE 装上去。':s.tool==='drill'?'这是麻花钻。头是尖的，碰边时没有准确的尺寸可用。换一把。':'这是立铣刀。侧面是刀刃，会切到工件，不适合拿来找边。换一把。'},
 {zh:'让它低速转起来',en:'Spin at 400 to 1000 RPM',goal:'主轴正转，400 到 1000 转之间',
  why:'测头一转就会左右晃。等会儿就靠看这个晃动来判断碰没碰到边。转太慢看不清，转太快测头会被甩坏，一般几百转就够，以分中棒的说明书为准。S600 是每分钟 600 转，M03 是主轴正转。',
  say:'When the spindle turns, the loose tip wobbles. We watch that wobble to find the edge. S 600 means 600 R P M, and M zero 3 means spindle forward. Press MDI, type S 600 M 03, press INSERT, then CYCLE START.',
  tip:()=>s.rpm?['STOP','先停下来，重新给转速']:mdi('S600M03','600 转，正转'),check:()=>s.tool!=='finder'?'主轴里没有分中棒，先装上。':!s.rpm?'主轴还没有转。用 MDI 输入 S600M03，按 INSERT，再按 CYCLE START。':s.rpm<0?'转反了。M03 才是正转。':s.rpm<400?'太慢了，晃动看不清楚。':s.rpm>1000?'太快了，测头可能被甩坏。':''},
 edgeStep(0,{why:'看左上角的放大图。没碰到时测头乱晃；碰到以后，越靠近晃得越小；最后几乎不晃了，再走一点点，会突然往旁边跳开。跳开的那一下，就是刚好碰到边。',say:'Watch the close-up picture. The tip wobbles freely at first. As it touches the part, the wobble gets smaller. When it runs true and then suddenly kicks to the side, stop. That is the edge.'}),
 zeroStep(0,{why:'机床只知道主轴中心在哪，不知道边在哪。分中棒直径 10，所以中心离边还有 5 毫米。先按 PART ZERO SET 记下中心的位置，再输入 5 按 ENTER 加上去，得到的才是边的位置。记完光标会自动跳到 Y 栏，要按左箭头回来。',say:'The machine knows where the spindle center is, not where the edge is. The tip is ten millimeters wide, so the center is five millimeters from the edge. Press PART ZERO SET to record the center. Move the cursor back to X, type 5, and press ENTER to add the radius.'}),
 edgeStep(1,{why:'方法和刚才一样，只是这次沿 Y 方向靠近工件前边。换边之前一定先把 Z 抬高，再横着移动，不然会撞到工件或虎钳。「快速到前边」会替你先抬起来。',say:'Do the same thing on the front edge, moving in Y. Before you change sides, always raise Z first, so the tool does not hit the part or the vise.'}),
 zeroStep(1,{why:'和 X 一样：先记中心，再加半径 5。注意看光标，只能写在 Y 栏。如果多按一次 PART ZERO SET，会写进 Z 栏，真机上这样可能撞刀。Z 的事留给后面量刀长的课，这里保持 0。',say:'Same as X. Record the center, then add five. Watch the cursor. If you press PART ZERO SET one more time, it writes into Z, and on a real machine that can cause a crash. Leave Z at zero in this lesson.'}),
 liftStep,verifyStep()]},
{id:'tools',name:'装刀、换刀和刀库',en:'Tools and Tool Changer',brief:'把刀装进刀库，弄清刀号，再叫出来核对。',
 zh:'一个零件常常要用好几把刀。刀放在刀库里，每个位置有一个号码。程序写 T1，机床就去拿 1 号刀。它只认号码，不认刀。放错位置，它照样拿错的刀去切。',
 say:'One part often needs several tools. They sit in the tool changer, and each one has a number. The program calls tool one, and the machine picks up tool one. It knows the number, not the tool. Put a tool in the wrong place, and it will cut with the wrong tool.',
 sum:['先叫刀号，再装刀。','换刀前主轴要停，Z 要抬高。','装完再叫一遍，用眼睛核对。'],init(){setTool('');s.rack={};s.tn=0;s.p[2]=0},
 steps:[
 quiz('刀伸出多长','Tool stick-out','刀从刀柄里伸出来的那一段，越长越容易抖，加工面会有振纹。但太短了，刀柄会碰到工件。原则是够用就好。这次槽深 3 毫米，旁边的工件和虎钳都比较矮。','The longer a tool sticks out, the more it vibrates. But if it is too short, the holder hits the part. Use the shortest length that clears.','Ø10 立铣刀应该伸出多长？',
  [['5 mm','太短了，刀柄几乎贴着工件，铁屑也排不出来。'],['30 mm',''],['80 mm','伸出太长，会抖，加工面有振纹，刀也容易断。']]),
 {zh:'叫 1 号位',en:'Call tool 1',goal:'主轴现在是 T1 的位置',why:'要先用 T1 M06 叫 1 号位，再往主轴里装刀。这样这把刀就归 1 号。M06 是换刀指令。',say:'Call T 1 M zero 6 first, then load the tool into the spindle. Now that tool belongs to number one. M zero 6 means tool change.',check:()=>s.path.length?'还在换刀，等一下。':s.tn===1?'':'现在主轴不是 1 号位。用 MDI 输入 T1M06。',tip:()=>mdi('T1M06','换到 1 号刀')},
 loadStep('mill',1,{goal:'1 号刀是 Ø10 立铣刀',why:'一只手托住刀柄，再按 TOOL RELEASE 松刀，把刀柄推上去，松开按键就夹住了。装之前把刀柄锥面擦干净。',say:'Hold the tool holder with one hand, then press TOOL RELEASE and push the holder up into the spindle. Wipe the taper clean before you load it.'}),
 {zh:'叫 2 号位，装麻花钻',en:'Call tool 2 and load the drill',tray:1,goal:'2 号刀是 Ø6 麻花钻',why:'叫 T2 的时候，机床会自己把 1 号刀放回刀库，再转到 2 号位。2 号位现在是空的，等着你装麻花钻。',say:'When you call tool 2, the machine puts tool 1 away and turns to pocket 2. It is empty, so load the drill now.',
  check:()=>s.path.length?'还在换刀，等一下。':s.tn!==2?'现在还不是 2 号位。用 MDI 输入 T2M06。':s.tool!=='drill'?'2 号位里应该装 Ø6 麻花钻。':s.rack[1]!=='mill'?'1 号刀不对，点「重做本步」。':'',tip:()=>s.tn!==2?mdi('T2M06','换到 2 号刀'):load('drill',0)},
 {zh:'叫回 1 号刀核对',en:'Check tool 1 again',goal:'重新叫出 T1，亲眼看到是立铣刀',why:'装完以后再叫一遍，用眼睛看主轴上是不是你要的那把刀。这一步只要十几秒，能避免拿错刀去切。',say:'Call tool 1 again and look at the spindle. Is it the end mill? This takes ten seconds and prevents cutting with the wrong tool.',
  check:()=>s.path.length?'还在换刀，等一下。':s.tn===1&&s.tool==='mill'?'':'主轴里现在不是 1 号立铣刀。用 MDI 输入 T1M06。',tip:()=>mdi('T1M06','叫回 1 号刀')}
 ]},
{id:'length',name:'量刀长 · H01 H02',en:'Tool Length Offsets',brief:'每把刀隔着一张纸碰工件顶面，记下刀长。',
 zh:'每把刀长短不一样，机床不知道刀尖在哪。所以每把刀都要去碰一下工件顶面，把那时候的 Z 位置记下来，叫刀长，也叫 H 值。这样 Z0 就是工件顶面。用这种方法时，G54 的 Z 要保持 0。',
 say:'Every tool has a different length, so the machine does not know where the tip is. Touch each tool to the top of the part and record that Z position. This is the tool length offset, or H value. With this method, keep Z in G 54 at zero.',
 sum:['主轴停着，隔一张纸碰。','看清行号，再按 TOOL OFFSET MEASURE。','G54 的 Z 保持 0。'],init(){setTool('mill');s.rack={1:'mill',2:'drill'};zeroed();s.rackMax=2},
 steps:[paperStep(1),measureStep(1),
 {zh:'换到 T2',en:'Next tool',goal:'主轴换成 T2 麻花钻',why:'按 NEXT TOOL，机床会先快速抬起 Z，再换成下一把刀。按之前手要离开，因为 Z 动得很快。',say:'Press NEXT TOOL. The machine raises Z quickly and changes to the next tool. Keep your hands away, because Z moves fast.',check:()=>s.path.length?'还在换刀，等一下。':s.tn===2?'':'主轴里还不是 T2。按 NEXT TOOL。',tip:()=>['NEXT TOOL','抬刀并换下一把']},
 paperStep(2,{why:'换了一把刀，长度不一样，要重新碰一次。做法和 T1 一样。钻头比较长，下来的时候会更早碰到。'}),
 measureStep(2,{why:'这次光标要移到 T2 那一行。如果还停在 T1，就会把 1 号刀的数盖掉，下次用 1 号刀就会撞。'}),
 quiz('看懂这个数','Read the numbers','两把刀的 H 值不一样，差多少，就是两把刀差多长。数值是负的，是因为从机床原点往下走，Z 是负方向。','The two H values are different. The difference is the difference in tool length. The numbers are negative because Z goes down from machine home.','T2 比 T1 长，它的 H 值会怎样？',
  [['负得更多，比如从 -174 变成 -190','刀长的话，不用走那么低就碰到了，所以负得更少。'],['负得更少，比如从 -174 变成 -159',''],['一样，因为工件没动','工件没动，但是刀尖的位置变了，H 值也会变。']])
 ]},
{id:'g55',name:'第二工位 · G55',en:'Second Work Offset',brief:'台面上有两个虎钳时，怎么给第二个设零点。',base:1,
 zh:'工作台上常常装两个虎钳，一次做两件。第一个工件的零点存在 G54，第二个就存在 G55。同一个程序，换个零点就能再做一件。',
 say:'Shops often run two vises on one table to make two parts at a time. The first part uses G 54. The second part uses G 55. The same program works for both. Only the zero changes.',
 sum:['一个工件，一个零点。','写之前看清是 G54 还是 G55。','程序里写 G55，才会用第二个零点。'],
 init(){zeroed();setTool('finder');s.rpm=s.speed0=600},
 steps:[
 quiz('写在哪一行','Which row?','第一个虎钳的零点已经在 G54 里了。如果把第二个也写进 G54，第一个就被盖掉了。','The first vise already uses G 54. If you write the second one there too, you lose the first.','第二个虎钳的零点写在哪里？',
  [['G54 那一行','这样会把第一个工件的零点盖掉。'],['G55 那一行',''],['T2 那一行','T 是刀具，这里要写的是工件位置。']]),
 edgeStep(0,{why:'方法和找 G54 时一样。分中棒已经装好，也在转了。',say:'Same method as G 54. The edge finder is already loaded and spinning.'}),
 zeroStep(0,{why:'这次光标要移到 G55 这一行，再按 PART ZERO SET，然后加半径 5。最容易犯的错就是忘了换行，写进了 G54。',say:'This time, move the cursor to the G 55 row first. Then press PART ZERO SET and add five. The most common mistake is writing into G 54.'}),
 edgeStep(1,{why:'换到前边，还是先抬高再横移。',say:'Now the front edge. Again, raise Z before moving across.'}),
 zeroStep(1,{why:'还是 G55 这一行，这次是 Y 栏。',say:'Still the G 55 row, now the Y column.'}),liftStep,
 {...verifyStep(),why:'先在 MDI 里执行 G55，告诉机床现在用第二个零点，再走到 X0 Y0。如果忘了 G55，它会跑到第一个虎钳那边去。',say:'First run G 55 in M D I, so the machine uses the second zero. Then go to X zero, Y zero. If you forget G 55, it will go to the first vise.'}
 ]},
{id:'usb',name:'用 U 盘导入程序',en:'Load a Program from USB',brief:'从 U 盘里挑对文件，复制到机床内存，再选中它。',
 zh:'程序多半是编程员在电脑上做好的，用 U 盘或者网络送到机床。要做的事就三件：挑对文件，复制到 Memory，再选中它。最容易出错的是挑错文件，因为名字常常很像。',
 say:'Programs are usually made on a computer, then sent to the machine on a USB stick or over the network. You do three things. Pick the right file, copy it to Memory, and select it. The most common mistake is picking the wrong file, because the names often look alike.',
 sum:['U 盘插好了，才会出现 USB 这一栏。','只有 .nc 文件能复制到 Memory，程序号要一位一位对。','选中的要是 Memory 里的那一份，再拔 U 盘。'],
 init(){zeroed();setTool('mill');s.tools[0]=[-174620,0];s.usb={in:false,tab:'Memory',list:false,r:0,pop:null,mem:['O1055.nc','O1056.nc','O1057.nc'],data:[],src:''}},
 steps:[
 {zh:'插上 U 盘',en:'Plug in the USB stick',goal:'U 盘插在控制面板上',usb:1,why:'USB 口在操作面板上，具体在哪一边，看你那台机床。只用车间允许的 U 盘，来路不明的不要插。点下面的按钮插上。',say:'The USB port is on the control pendant. The exact place depends on the machine. Use only a stick that your shop allows. Tap the button below to plug it in.',
  check:()=>s.usb.in?'':'U 盘还没插上。',tip:()=>['@usb','插上 U 盘']},
 {zh:'打开 USB 这一栏',en:'Open the USB tab',goal:'屏幕上打开了 U 盘的文件列表',why:'按 LIST PROGRAM。最上面一排是存放程序的地方：Memory 是机床内存，USB 是你的 U 盘。用左右键移到 USB，再按 ↓ 进入文件列表。没插 U 盘的时候，是看不到 USB 这一栏的。',say:'Press LIST PROGRAM. The tabs at the top are the places where files are stored. Memory is the machine. USB is your stick. Move to USB with the left and right arrows, then press the down arrow to enter the list. If no stick is plugged in, there is no USB tab.',
  check:()=>!s.usb.in?'U 盘还没插上。':s.page!=='DIR'?'还没打开程序列表。按 LIST PROGRAM。':s.usb.tab!=='USB'?'现在不在 USB 这一栏。用左右键移到 USB。':s.usb.list?'':'已经到 USB 这一栏了，再按 ↓ 进入文件列表。',tip:()=>usbTab('USB')||['OK','']},
 {zh:'挑对文件，复制到 Memory',en:'Copy the right file to Memory',goal:'O1054 已经在 Memory 里',job:1,why:'程序单上写的是 O1054。用上下键移到 O1054.nc，按 F2 复制，选 Memory，再按 ENTER。小心两个地方：O1045 只是数字换了位置；O1054.mcam 是电脑上编程用的文件，机床不认。只有 .nc 文件能放进 Memory。一次要复制好几个，真机上可以先用 ENTER 一个一个勾选，再按 F2。',say:'The setup sheet says O 1 0 5 4. Move to that .nc file with the up and down arrows. Press F 2 to copy, choose Memory, then press ENTER. Watch out for two things. O 1 0 4 5 has the same digits in a different order. The .mcam file is for the computer, and the machine cannot use it. Only .nc files can go into Memory. On a real machine, to copy several files, mark each one with ENTER first, then press F 2.',
  check:()=>s.usb.mem.includes('O1054.nc')?'':s.usb.mem.includes('O1045.nc')?'复制错了。O1045 和 O1054 只差两个数字的顺序。程序单上写的是 O1054，回到 USB 栏重新复制。':s.usb.data.length?'复制到 User Data 里了。要放到 Memory，再复制一次。':'O1054 还没复制到 Memory。',
  tip:()=>!s.usb.in?['@usb','插上 U 盘']:s.page==='DIR'&&s.usb.pop!==null?s.usb.pop?['↑','选 Memory']:['ENTER','复制到 Memory']:usbTab('USB')||usbFile()||['F2','复制这个文件']},
 {zh:'回到 Memory，选中程序',en:'Select it in Memory',goal:'当前程序是 Memory 里的 O1054',job:1,why:'复制进来，还不等于选中。按 ↑ 回到最上面那一排，移到 Memory，再进入列表，光标停在 O1054 上，按 SELECT PROGRAM。在 USB 栏里直接选中也行得通，但是用的就是 U 盘里那一份，拔了就没了。',say:'Copying the program does not select it. Press the up arrow to go back to the tabs, move to Memory, and enter the list. Move to O 1 0 5 4 and press SELECT PROGRAM. You could select it on the USB tab, but then the machine uses the copy on the stick, and it is gone when you unplug it.',
  check:()=>!s.program?'还没有选程序。光标停在 O1054 上，按 SELECT PROGRAM。':s.program!==54?'选错了，程序单上写的是 O1054。':s.usb.src!=='Memory'?'选中的是 U 盘里的那一份，拔了 U 盘就没了。回到 Memory 栏，选内存里的 O1054。':'',
  tip:()=>s.page==='DIR'&&s.usb.pop!==null?['CAN','关掉复制窗口']:usbTab('Memory')||usbFile()||['SELECT','选中这个程序']},
 quiz('进来了，先别启动','Check before you run','文件名对了，里面的内容也可能是旧版本。屏幕上能看到程序开头，先和程序单对一遍。下一课会练怎么核对。','Even with the right name, the file may be an old version. The start of the program is on the screen. Compare it with the setup sheet first. You practice this in the next lesson.','复制进来以后，下一步做什么？',
  [['直接按 CYCLE START','还不知道里面的内容对不对，直接启动可能撞机。'],['核对程序号、刀具、零点和版本，再跑图形模拟',''],['把 Memory 里别的程序都删掉','那些可能是别人正在用的，不能随便删。']],'知道导入以后先核对，再运行'),
 {zh:'拔出 U 盘',en:'Unplug the USB stick',goal:'U 盘拔掉了，O1054 还是当前程序',usb:1,why:'复制完了再拔，正在复制的时候不要拔。程序已经在 Memory 里，拔掉也不影响。U 盘带走，别留在机床上。',say:'Unplug the stick only after the copy is finished. The program is in Memory now, so it stays. Take the stick with you.',
  check:()=>s.usb.in?'U 盘还插着。':s.program===54&&s.usb.src==='Memory'?'':'当前程序不是内存里的 O1054 了，先选回来。',tip:()=>s.usb.in?['@usb','拔出 U 盘']:usbTab('Memory')||usbFile()||['SELECT','选中这个程序']}
 ]},
{id:'prog',name:'调程序、看图形模拟',en:'Load and Prove the Program',brief:'选对程序，核对刀具和刀长，先在屏幕上走一遍。',
 zh:'程序选错、刀长输错，是撞机最常见的原因。所以按启动之前，要先核对，再让机床在屏幕上空跑一遍，看走的路线对不对。这时候刀是不动的。',
 say:'The wrong program and the wrong tool length are two common causes of a crash. So before you cut, check the setup, then run the program in graphics. The tool path is drawn on the screen, and nothing moves.',
 sum:['程序号、刀号、刀长，三样都要对。','先看图形，再动机床。','程序单上没写清楚的，去问，不要猜。'],
 init(){zeroed();setTool('mill');s.tools[0]=[-147620,0]},
 steps:[
 {zh:'找到程序',en:'Select the program',goal:'当前程序是 O1054',job:1,why:'程序单上写的是 O1054，铣槽。按 LIST PROGRAM 打开列表，用上下键找到它，再按 SELECT PROGRAM。名字像的程序很多，一定要对准号码。',say:'The setup sheet says O 1 0 5 4. Press LIST PROGRAM, move to it with the arrow keys, then press SELECT PROGRAM. Many programs have similar names, so match the number exactly.',check:()=>!s.program?'还没有选程序。':s.program===54?'':'选成了 '+prog(s.program)+'。程序单上写的是 O1054。',tip:()=>selectProgram()||['OK','']},
 quiz('核对刀具','Check the tool','程序第二段写着 G43 H01，意思是用 1 号刀的刀长。所以主轴里必须是 1 号刀，而且要和程序单上写的一样。','Line two has G 43 H zero 1. That means use the length of tool one. So the spindle must hold tool one, and it must match the setup sheet.','这个程序要用哪把刀？（看下面的程序单）',
  [['T1，Ø10 立铣刀',''],['T2，Ø6 麻花钻','程序里是 H01，不是 H02。'],['随便哪把，程序会自己认','机床只认号码，不会认刀。']],'说出程序用的是哪把刀'),
 {zh:'核对刀长',en:'Check the tool length',goal:'刀具表 H01 和程序单一致',job:1,why:'打开刀具表，和程序单上的数字一位一位对。上一班的人把两个数字输反了。差的这 27 毫米，会让刀直接扎进工件。改法有两种，用哪种都可以。<br><b>方法一</b>：输入正确的数，按 F1，直接覆盖。<br><b>方法二</b>：不用 F1。按 ORIGIN，选 Clear Cell，按 ENTER，再按 Y，这一格就变成 0。然后输入正确的数，按 ENTER 加上去。注意不要选 Clear All，那会把整张表都清掉。',say:'Open the tool offset page and compare every digit with the setup sheet. Someone on the last shift swapped two digits. Twenty seven millimeters of error would drive the tool into the part. There are two ways to fix it, and both are fine. One: type the correct number and press F 1 to replace the old one. Two: press ORIGIN, choose Clear Cell, press ENTER, then press Y. The cell is now zero. Type the correct number and press ENTER to add it. Do not choose Clear All, because it erases the whole table.',
  check:()=>s.tools[0][0]===-174620?s.tools[0][1]?'磨损栏被改动了，应该是 0。':'':s.tools[0][0]===-147620?'程序单上是 -174.620，表里是 -147.620。再仔细看一遍。':!s.tools[0][0]?'已经清零了，还要输入 -174.620，再按 ENTER。':s.tools[0][0]===-322240?'没有清零就按了 ENTER，两个数加在一起了。先按 ORIGIN 清零，或者用 F1 覆盖。':'还是不对，程序单上是 -174.620。',tip:lengthTip},
 {zh:'图形模拟',en:'Run graphics',goal:'在图形画面里把程序跑一遍',why:'按 MEMORY，再按 GRAPHICS 打开图形画面，然后按 CYCLE START。屏幕会画出刀走的路线：绿线是快速移动，黑线是切削。机床本身不动。',say:'Press MEMORY, then GRAPHICS, then CYCLE START. The screen draws the tool path. Green lines are rapid moves, and black lines are cutting moves. The machine itself does not move.',check:()=>s.simmed?'':'还没有跑图形模拟。打开 GRAPHICS，再按 CYCLE START。',tip:()=>selectProgram()||(!s.mem?['MEM','进入自动模式']:s.page!=='GRAPH'?['GRAPHICS','打开图形画面']:['START','在屏幕上跑一遍']),enter(){s.simmed=false}},
 quiz('看懂图形','Read the graphics','图上是从上往下看的工件。看刀从哪里开始、走到哪里，和图纸对一对。','The picture shows the part from above. See where the tool starts and stops, and compare it with the drawing.','图纸上的槽是从 X10 到 X50，在 Y20。图形画得对吗？',
  [['对，从左边 X10 走到右边 X50',''],['不对，它走到工件外面去了','再看一遍，路线两头都在工件里面。'],['看不看都行，反正会切','图形不对还启动，就会撞或者做废。']])
 ]},
{id:'first',name:'首件试切',en:'First Part',brief:'单段、低倍率，手放在暂停键上，切出第一件。',job:1,
 zh:'新程序第一次切，叫首件。哪怕模拟过，也要当它有错来防：调慢，一段一段走，手放在暂停键上，眼睛看刀，不看屏幕。',
 say:'The first time a program cuts a real part is called the first article. Even after graphics, assume something may be wrong. Slow it down, run one block at a time, and keep your hand on FEED HOLD.',
 sum:['单段打开，快移调低。','下刀之前停一下，量一量高度。','不对劲就按 FEED HOLD，不用犹豫。'],
 init(){zeroed();setTool('mill');s.tools[0]=[-174620,0];s.rapid=100;s.program=54;s.mode='EDIT'},
 steps:[
 {zh:'启动前准备',en:'Get ready to run',goal:'MEMORY 模式，单段打开，快移不超过 25%',job:1,why:'快移 100% 的时候，你根本来不及按停。先调到 25% 或 5%。再打开 SINGLE BLOCK，这样按一次只走一段。',say:'At one hundred percent rapid, you cannot react in time. Set rapid to twenty five or five percent. Then turn on SINGLE BLOCK, so each press runs only one line.',check:()=>!s.mem?'还没有进入 MEMORY 模式。':s.page!=='PROG'?'打开 PROGRAM 画面，这样才看得到走到哪一段。':!s.sbk?'单段还没有打开。':s.rapid>25?'快移还是 '+s.rapid+'%，太快了。':s.line?'先不要启动，点「重做本步」。':'',tip:()=>ready(true)||['OK','']},
 {zh:'走到工件上方 10 mm',en:'Stop at Z10',goal:'走完前两段，刀停在工件上方 10 mm',why:'按两次 CYCLE START。第二段会用刀长补偿下到 Z10，然后停住。',say:'Press CYCLE START twice. The second line uses the tool length offset, moves down to Z ten, and stops.',check:()=>s.path.length?'还在走，等它停下来。':s.line===2?'':s.line<2?'还没有走到 Z10。':'走过头了，点「重做本步」再来。',tip:()=>go(true)},
 quiz('停下来看一眼','Look before you cut','屏幕说刀尖离工件 10 毫米。这时候用眼睛看，或者拿一个 10 毫米的量块去比一下。','The screen says the tool is ten millimeters above the part. Look at it, or check with a ten millimeter gauge block.','如果看上去只剩 2 毫米，怎么办？',
  [['继续，可能是看错了','刀长可能差了 8 毫米，继续走就会撞进工件。'],['按 RESET，回去检查刀长',''],['把进给调慢继续','调慢了还是会撞，只是撞得慢一点。']]),
 {zh:'下刀，练习暂停',en:'Plunge and use FEED HOLD',goal:'下刀过程中按过一次 FEED HOLD，再继续，刀到槽底',why:'继续一段一段走。刀往下切的时候，按一次 FEED HOLD，体会一下它停下来的感觉。然后按 CYCLE START 继续。暂停时主轴还在转，门不能开。',say:'Keep stepping through the program. While the tool is feeding down, press FEED HOLD once and see how it stops. Then press CYCLE START to continue. The spindle is still turning during feed hold, so keep the door closed.',
  enter(){s.held=false},check:()=>s.path.length?'还在走。暂停以后要按 CYCLE START 继续。':!s.held?'这次没有按过 FEED HOLD。点「重做本步」，在刀往下切的时候按一次。':s.line===5?'':s.line<5?'还没有切到槽底，继续。':'走过头了，点「重做本步」再来。',
  tip:()=>s.hold?['START','继续走']:s.path.length?s.line===4&&!s.held?['HOLD','现在按暂停']:['','正在走，看着刀']:s.line>4&&!s.held?['retry','没有按到暂停，重做这一步']:['START','走下一段 · '+(blocks(54)[s.line]||'')]},
 runStep({why:'看着铁屑，听着声音。正常的声音是均匀的，出现尖叫或者闷响就马上停。走到 M30，程序结束。',say:'Watch the chips and listen. A normal cut sounds even. If you hear squealing or banging, stop at once. M thirty is the end of the program.',enter(){},goal:'把剩下的段走完，到 M30'}),
 sort('切完以后','After the cut','主轴停稳之前不能开门。铁屑很烫也很锋利，要用刷子，不能用手。','Never open the door until the spindle has stopped. Chips are hot and sharp. Use a brush, not your hands.',['等主轴完全停下来','打开防护门','用刷子清掉铁屑','去毛刺','测量尺寸'],[2,0,4,1,3],'按正确顺序取件测量')
 ]},
{id:'wear',name:'量首件、改磨损',en:'Measure and Adjust Wear',brief:'尺寸不对时，不改程序，改磨损值。',job:1,
 zh:'首件切完，要量一量。尺寸差一点点很正常，因为刀长是隔着纸碰出来的。这时不改程序，也不改刀长，而是在旁边的 Wear 磨损栏里补上差的那一点。',
 say:'After the first part, measure it. A small error is normal, because the tool length was set with paper. Do not change the program. Add the small correction in the Wear column.',
 sum:['槽浅了，磨损加负数，刀往下走。','ENTER 是累加，F1 是覆盖。','改完要再切一次，再量一次。'],
 init(){zeroed();setTool('mill');setDiff(50);s.rapid=25;s.length=40000;inMem()},
 vary(){let d;do d=30+10*Math.floor(Math.random()*13);while(d===lastDiff);lastDiff=d;setDiff(d);s.rot=Math.floor(Math.random()*3)},
 steps:[
 gauge({job:1,why:'图纸要求槽深 3.00，公差正负 0.02。用深度尺量，尺身贴平工件顶面，再把测杆推到槽底。量之前先擦掉毛刺和铁屑，不然量不准。',say:'The drawing says the slot is three millimeters deep, plus or minus zero point zero two. Use a depth gauge. Hold the base flat on the top of the part and push the rod to the bottom. Clean off burrs and chips first.'}),
 live(quiz('差多少，往哪边改','How much, and which way?','量出来 2.95，要的是 3.00，还差 0.05，槽浅了。要让刀再往下走一点。Z 往下是负方向。','It measures two point nine five. We need three. The slot is zero point zero five too shallow, so the tool must go lower. Down is the negative direction in Z.','T1 的磨损应该加多少？',
  [['+0.05','正数会让刀抬高，槽会更浅。'],['-0.05',''],['-3.00','差的只有 0.05，加 -3.00 刀会多扎 3 毫米。']],'算出要补多少、什么方向'),{opts:wearOpts,
  why:()=>'量出来 '+mm(3000-D())+'，要的是 3.00，还差 '+mm(D())+'，槽浅了。要让刀再往下走一点。Z 往下是负方向。',
  say:()=>'It measures '+spoken(3000-D())+'. We need three. The slot is '+spoken(D())+' too shallow, so the tool must go lower. Down is the negative direction in Z.'}),
 live(wearStep(()=>-D(),{why:'打开刀具表，光标移到 T1 的 Wear 栏，不是 Length 栏。输入 -0.05，按 ENTER 累加。',say:'Open the tool offset page. Move to the Wear column of tool one, not the Length column. Type minus zero point zero five, and press ENTER to add it.'}),{
  why:()=>'打开刀具表，光标移到 T1 的 Wear 栏，不是 Length 栏。输入 -'+mm(D())+'，按 ENTER 累加。',
  say:()=>'Open the tool offset page. Move to the Wear column of tool one, not the Length column. Type minus '+spoken(D())+', and press ENTER to add it.'}),
 live(runStep({why:'再切一遍，刀会多往下走 0.05。已经验证过的程序，可以关掉单段连续跑，不过手还是要放在暂停键旁边。',say:'Run it again. The tool will go zero point zero five deeper. The program is already proven, so you can run it without single block. Keep your hand near FEED HOLD.',tip:()=>go(false)}),{
  why:()=>'再切一遍，刀会多往下走 '+mm(D())+'。已经验证过的程序，可以关掉单段连续跑，不过手还是要放在暂停键旁边。',
  say:()=>'Run it again. The tool will go '+spoken(D())+' deeper. The program is already proven, so you can run it without single block. Keep your hand near FEED HOLD.'}),
 gauge({zh:'再量一次',en:'Measure again',goal:'槽深在 2.98 到 3.02 之间',why:'改完一定要再量，确认真的对了，才能接着做下一件。',say:'Always measure again after a change. Only then can you go on to the next part.',check:()=>s.meas===null?'还没有量。点「用深度尺量」。':near(s.meas,3000)?'':'还是不合格，回去检查磨损值。'})
 ]},
{id:'alarm',name:'报警、断刀、重新开始',en:'Alarms and Recovery',brief:'出问题时怎么停、怎么查、怎么安全地重新开始。',
 zh:'机器总会出问题。报警不可怕，怕的是没看清楚就按 RESET 接着干。记住顺序：先停，看清楚，找到原因，解决了，再从头开始。',
 say:'Every machine has problems. An alarm is not the danger. The danger is pressing RESET without reading it. Remember the order. Stop, read, find the cause, fix it, then restart from the top.',
 sum:['先读报警，再按 RESET。','断刀以后，新刀要重新量刀长。','从程序头重新开始，不要从中间接着切。'],
 init(){zeroed();setTool('mill');s.tools[0]=[-174620,0];s.rapid=25},
 steps:[
 {zh:'读报警',en:'Read the alarm',goal:'打开了 ALARMS 画面，看清楚报警内容',enter(){s.alarm='LOW AIR PRESSURE · 气压过低';s.fixed=false},why:'屏幕下面出现了红色报警 120。先不要按 RESET，按 ALARMS 看它写的是什么。看不懂的英文和号码，拍下来去查或者问师傅。',say:'There is a red alarm at the bottom of the screen, number 120. Do not press RESET yet. Press ALARMS and read it. If you do not understand it, take a photo and ask.',check:()=>!s.alarm?'报警被清掉了，但是你还没看清楚是什么。':s.page==='MESSAGE'?'':'还没有打开 ALARMS 画面。',tip:()=>['MESSAGE','看看报警写了什么']},
 {zh:'找到原因，再复位',en:'Fix the cause, then reset',air:1,goal:'原因已经排除，报警已经清除',why:'报警说气压太低。换刀和松刀都靠气压，气不够，刀可能夹不牢。去看一下气管，解决了再按 RESET。原因没解决就按，它马上又会报警。',say:'It says low air pressure. The machine uses air to clamp and release tools. Check the air line first. If you press RESET before fixing it, the alarm comes right back.',check:()=>!s.fixed?'原因还没有解决。先去检查气管。':s.alarm?'气压恢复了，按 RESET 清除报警，看红条消失。':'',tip:()=>s.fixed?['RESET','清除报警']:['@air','检查气管']},
 {zh:'切到一半，声音不对',en:'Stop the machine',scene:1,goal:'进给停下，主轴停下',enter(){at(10,20,-3);inMem();s.sbk=false;s.auto=true;s.line=5;s.trace=blocks(54)[5];s.rpm=1200;s.cool=true;s.feed=50;s.depth=3000;s.length=0;s.ran=false;setTool('broken');s.tl=LEN.mill;const e=s.p.slice();e[0]+=40000;if(queue([e],'feed',true))s.pending=true},
  why:'刀断了，还在往前走！先按 FEED HOLD，停住进给，再按 RESET，停主轴。如果情况更紧急，直接拍红色的急停。',say:'The tool just broke, and the machine is still moving. Press FEED HOLD to stop the feed, then RESET to stop the spindle. In a real emergency, hit the red emergency stop.',
  check:()=>s.ran?'太晚了，它已经自己走完了。点「重做本步」，动作快一点。':s.path.length?s.hold?'进给停了，但是主轴还在转。按 RESET。':'它还在走！':s.rpm?'主轴还在转，按 RESET。':s.emergency||s.alarm?'急停按得对。现在松开急停，再按 RESET。':'',tip:()=>s.emergency?['E-STOP','松开急停']:s.alarm?['RESET','清除报警']:s.ran?['retry','动作慢了，重做这一步']:s.path.length&&!s.hold?['HOLD','先停住进给']:['RESET','停主轴']},
 {zh:'抬刀，换一把新的',en:'Retract and replace the tool',tray:1,goal:'Z 抬高 20 mm 以上，装上新的立铣刀',enter(){s.tl=LEN.broken;s.newLen=122380;s.pick='';s.feed=100},why:'先把 Z 直直抬上来，不要横着走，断掉的刀可能还卡在槽里。然后把碎片清干净，看看工件伤了没有，再换上新刀。',say:'Raise Z straight up first. Do not move sideways. The broken piece may still be in the slot. Clean out the fragments, check the part, then load a new tool.',
  check:()=>local()[2]<20000?'Z 还不够高，再抬一点。':s.tool!=='mill'?'还没有换上新的立铣刀。':'',tip:()=>load('mill',1)},
 quiz('刀长还能用吗','Is the old length still good?','新刀装进刀柄，伸出来的长度和原来不可能一模一样。','A new tool never sticks out exactly as much as the old one did.','换了新的 T1，原来的 H01 怎么办？',
  [['不用管，还是 1 号刀','刀号没变，但长度变了。照旧值走，会切深或者撞上。'],['重新碰纸，重新量刀长',''],['在磨损栏里随便加一点','差多少你并不知道，不能猜。']]),
 paperStep(1,{why:'和量刀长那一课一样：主轴停着，隔着纸往下碰。要碰在没有切过的顶面上，不要对着槽。',say:'Same as before. Spindle off, paper between the tool and the part. Touch a spot that has not been cut, not the slot.'}),
 measureStep(1,{enter(){s.oldH=s.tools[0][0]},why:'记到 H01 的长度栏。原来的磨损值也要清成 0，因为那是旧刀的。这次它本来就是 0。',say:'Record it in H zero 1. Also set the old wear value back to zero, because it belonged to the old tool. Here it is already zero.'}),
 quiz('从哪里重新开始','Where to restart','程序开头写着用哪个零点、哪个刀长、多少转速。从中间直接启动，这些都可能没生效。','The top of the program sets the work offset, the tool length, and the spindle speed. If you start in the middle, these may not be active.','从哪里重新启动最安全？',
  [['光标停在断刀那一行，直接启动','主轴可能没转，刀长也可能没生效，会撞刀。'],['回到程序头，从头开始',''],['跳到最后一段','这样工件没切完。']]),
 runStep({why:'按 PROGRAM 和 MEMORY，打开单段，从头再走一遍。新刀第一次用，要和首件一样小心。切过的地方会空走，这很正常。',say:'Go back to the program and memory, turn on single block, and run from the top. Treat a new tool like a first part. It will cut air where the slot is already done. That is normal.'})
 ]},
{id:'batch',name:'批量生产',en:'Production Run',brief:'换件、抽检、看尺寸变化、清铁屑、交班。',
 zh:'首件合格以后，就开始一件一件地做。这时候最怕的是大意：毛坯没放到位，刀磨钝了没发现。操作工大部分时间做的就是这些事。',
 say:'Once the first part is good, production begins. Now the danger is getting careless. A part is not seated, or a tool wears out and nobody notices. This is what operators do most of the day.',
 sum:['每一件都要靠紧定位块。','看尺寸往哪边变，超差之前就调。','铁屑用刷子和钩子，不用手。'],
 init(){zeroed();setTool('mill');s.tools[0]=[-174570,-50];s.rapid=25;s.depth=3000;s.length=40000;inMem()},
 steps:[
 sort('换一件','Change the part','每次换件的顺序都一样，做成习惯就不会漏。毛坯要靠紧定位块，这样每件的位置都一样，零点就不用重找。','Use the same order every time, and you will not forget anything. Push the new part against the stop, so every part sits in the same place and the zero stays good.',
  ['确认主轴停了、刀抬高了','开门，松开虎钳，取下工件','刷干净钳口和垫铁','放上毛坯，靠紧定位块','夹紧，拿走扳手','关好门'],[3,0,5,2,1,4],'按正确顺序换好一件'),
 runStep({zh:'做一件',en:'Run one part',enter(){s.depth=0;s.length=0;s.ran=false;s.sbk=false},why:'程序和刀都验证过了，关掉单段，按一次 CYCLE START 连续做完。前几秒还是要看着，确认下刀正常。',say:'The program and tools are proven. Turn off single block and press CYCLE START once. Still watch the first few seconds and make sure it enters the part normally.',tip:()=>s.sbk?['SBK','关掉单段']:go(false)}),
 {...quiz('看尺寸的变化','Watch the trend','刀会慢慢磨短，所以尺寸会往一个方向变。还没超差就要动手，等量出不合格，前面几件可能已经废了。','Tools wear down slowly, so the size drifts in one direction. Act before it goes out of tolerance. If you wait for a bad part, you may already have several.','槽深要求 3.00 ± 0.05。现在该怎么办？',
  [['还在公差里，不用管','再做十来件就超差了，现在就该调。'],['磨损加 -0.04，下一件再量',''],['马上停机换零点','零点没有动，变的是刀的长度。']],'看出变化趋势，决定怎么调'),drift:1},
 wearStep(()=>-90,{why:'现在的磨损是 -0.05，再加 -0.04，就是 -0.09。用 ENTER 累加，不要用 F1，用 F1 会变成 -0.04，反而更浅。',say:'The wear value is minus zero point zero five. Add minus zero point zero four, and it becomes minus zero point zero nine. Use ENTER to add. If you press F 1, it will replace the value instead.'}),
 quiz('铁屑缠在刀上','Chips on the tool','长铁屑像刀片一样锋利，而且很烫。手套会被转动的刀卷进去，所以主轴转着的时候，手和手套都不能靠近。','Long chips are as sharp as a blade, and they are hot. A glove can be pulled into a spinning tool, so keep your hands away while the spindle turns.','铁屑缠在刀上了，怎么清？',
  [['戴上手套，趁它转的时候扯掉','手套会被卷进去，这是很严重的事故。'],['停主轴，再用钩子或刷子清',''],['用气枪对着吹','铁屑会乱飞，伤到眼睛，还会吹进导轨。']]),
 quiz('交班','Shift handover','下一班的人不知道你改过什么。不写清楚，他可能照着旧数再改一遍。','The next shift does not know what you changed. If you do not write it down, they may change it again.','交班时最该写下来的是什么？',
  [['今天的天气','这和加工没有关系。'],['做了几件、改过哪些磨损、刀用了多久、有什么问题',''],['什么都不用写，机器里都有','机器里只有现在的数，看不出为什么改、什么时候改的。']])
 ]},
{id:'exam',name:'综合考核',en:'Final Check',brief:'从空机床到合格的零件，自己做一遍。',job:1,
 zh:'把前面学的连起来。毛坯已经夹好，零点和刀长都没有设。照着程序单，做出一件槽深合格的零件。建议先用「跟我学」走一遍，再用「自己练」考自己。',
 say:'Now put it all together. The part is clamped, but nothing is set. Follow the setup sheet and make one good part. Try it with guidance first, then on your own.',
 sum:['零点、刀长、程序，三样都要核对。','首件慢慢来。','量了才算完。'],init(){},
 steps:[
 {zh:'装分中棒，转起来',en:'Load and spin the edge finder',tray:1,goal:'分中棒装好，400 到 1000 转正转',why:'先装分中棒，再用 MDI 给 S600M03。',say:'Load the edge finder, then run S 600 M zero 3 in M D I.',check:()=>s.tool!=='finder'?'主轴里没有分中棒。':s.rpm<400||s.rpm>1000?'转速不对，要在 400 到 1000 之间正转。':'',tip:()=>s.tool!=='finder'?load('finder',2):s.rpm?['STOP','先停，重新给转速']:mdi('S600M03','600 转，正转')},
 {...zeroStep(0),zh:'设 G54 的 X',en:'Set G54 X',radius:0,why:'碰左边，跳开就停，记下中心，加半径 5。',say:'Touch the left edge. Stop at the kick. Record the center and add five.'},
 {...zeroStep(1),zh:'设 G54 的 Y',en:'Set G54 Y',radius:0,why:'碰前边，同样的做法。Z 栏保持 0。',say:'Touch the front edge the same way. Keep Z at zero.'},
 {...liftStep,why:'抬到 20 毫米以上，再停主轴。',say:'Raise Z above twenty millimeters, then stop the spindle.'},
 loadStep('mill',1,{why:'程序用 T1，Ø10 立铣刀。主轴停了、Z 高了，才能换。',say:'The program uses tool one, a ten millimeter end mill. The spindle must be stopped and Z must be high.',enter(){s.tn=1}}),
 {...paperStep(1),why:'隔着纸碰工件顶面，纸有点涩就停。',say:'Touch the top of the part through the paper. Stop when it drags.'},
 {...measureStep(1),why:'光标放在 T1 的 Length 栏，按 TOOL OFFSET MEASURE。',say:'Cursor on tool one, Length. Press TOOL OFFSET MEASURE.'},
 {zh:'选程序，准备启动',en:'Select the program and get ready',goal:'O1054，MEMORY 模式，单段打开，快移不超过 25%',job:1,why:'程序号对准 O1054，单段打开，快移调低。',say:'Select O 1 0 5 4. Turn on single block and lower the rapid.',check:()=>s.program!==54?'程序不是 O1054。':!s.mem||s.page!=='PROG'?'要在 MEMORY 模式，打开 PROGRAM 画面。':!s.sbk?'单段没有打开。':s.rapid>25?'快移太快了。':'',tip:()=>ready(true)||['OK','']},
 runStep({why:'一段一段走，看着刀，直到 M30。',say:'Step through to M thirty, and watch the tool.'}),
 gauge({why:'量槽深，和 3.00 比一比，差多少记下来。',say:'Measure the slot and compare it with three millimeters.'}),
 wearStep(()=>s.wear0-(3000-s.meas),{why:'槽浅了多少，就在 T1 磨损栏里加多少负数，用 ENTER 累加。',say:'If the slot is too shallow, add that amount as a negative wear value on tool one, with ENTER.'}),
 runStep({zh:'再切一次，再量',en:'Cut and measure again',gauge:1,goal:'最后槽深在 2.98 到 3.02 之间',why:'再跑一遍，再量一次。合格了，这个零件才算做完。',say:'Run it again and measure again. When it is in tolerance, the part is done.',enter(){s.ran=false;s.meas=null},check:()=>s.path.length||s.line?'程序还没走完。':!s.ran?'还没有重新切。':s.meas===null?'切完了，再量一次。':near(s.meas,3000)?'':'量出来 '+fmt(s.meas)+'，还不合格。点「重做本步」，检查磨损值。',tip:()=>s.ran&&!s.line?['@meas','量槽深']:go(true)})
 ]},
{id:'fanuc',name:'哈斯和法那科对比',en:'Haas vs Fanuc',brief:'换到法那科的机床，哪些一样，哪些不一样。',vs:1,
 zh:'哈斯用自己的 NGC 系统，很多别的牌子用法那科。G 代码大部分一样，做事的顺序也一样，主要是按键的名字和位置不同。下面我说法那科的键，你在哈斯面板上找对应的键。不同机床厂的法那科面板也会有差别，以实际机床为准。',
 say:'Haas machines use their own control, called N G C. Many other brands use Fanuc. Most G codes are the same, and so is the workflow. The main difference is the names and places of the keys. I will name the Fanuc key, and you find the same key on the Haas panel.',
 sum:['顺序一样：零点、刀长、程序、首件。','法那科：INPUT 覆盖，+INPUT 累加。','哈斯：F1 覆盖，ENTER 累加。'],init(){zeroed();setTool('mill');s.program=54;s.tools[0]=[-174620,-20]},
 steps:[
 ['PROG 加 DIR，看程序列表','LIST PROGRAM',['DIR'],'法那科按 PROG，再按 DIR 软键看列表。哈斯有一个专门的键。','On Fanuc, press PROG, then the DIR soft key. Haas has one key for the program list.'],
 ['OFS/SET，看零点和刀补','OFFSET',['OFFSET'],'法那科的键叫 OFS/SET，或者 OFFSET SETTING，工件零点和刀补都在里面。哈斯叫 OFFSET。','On Fanuc, it is called offset setting. On Haas, it is OFFSET.'],
 ['MEM 或 AUTO，自动运行模式','MEMORY',['MEM'],'法那科的机床常用一个旋钮或者按键选 MEM 或 AUTO。哈斯按 MEMORY。','Many Fanuc machines use a mode switch marked M E M or AUTO. On Haas, press MEMORY.'],
 ['输入 X0，按 MEASURE（测量）软键，设零点','PART ZERO SET',['ZERO'],'法那科是输入 X0，再按测量软键。哈斯是光标放到位，按 PART ZERO SET，不用输数字。注意，按之前光标在哪一栏，就写进哪一栏。','On Fanuc, type X zero and press the measure soft key. On Haas, put the cursor in place and press PART ZERO SET.'],
 ['+INPUT，在原来的数上累加','ENTER',['ENTER'],'这个最容易出错。法那科的 INPUT 是覆盖，+INPUT 是累加。哈斯的 ENTER 是累加，F1 才是覆盖。搞反了，尺寸就错了。','This is the easy one to get wrong. On Fanuc, INPUT replaces and plus INPUT adds. On Haas, ENTER adds and F 1 replaces.'],
 ['INPUT，把原来的数覆盖掉','F1',['F1'],'反过来，要覆盖的时候，哈斯按 F1。','To replace a value on Haas, press F 1.'],
 ['MESSAGE，看报警','ALARMS',['MESSAGE'],'法那科按 MESSAGE 看报警，哈斯按 ALARMS。两边都一样：先看清楚，再按 RESET。','On Fanuc, press MESSAGE. On Haas, press ALARMS. On both, read it before you press RESET.']
 ].map(([f,h,keys,why,say])=>({zh:'找对应的键',en:'Find the same key on Haas',ask:'法那科：'+f+'。在哈斯上按哪个键？',goal:'法那科：'+f,why:'在下面的哈斯面板上找到作用一样的键，按一下，再点确定。',say:'Find the key that does the same job on the Haas panel. Press it, then confirm.',after:why,afterEn:say,enter(){s.lk='';s.buf='';s.mem=false;s.mode='ZERO';s.page=s.main='POS';s.tabFocus=false;if(keys[0]==='ZERO')Object.assign(s,{page:'WORK',r:0,c:0});if(['ENTER','F1'].includes(keys[0]))Object.assign(s,{page:'TOOL',t:0,w:1,buf:'-0.05'})},keys,
  check:()=>!s.lk?'还没有按键。':keys.includes(s.lk)?'':'你按的是 '+(names[s.lk]||s.lk)+'，不是这个。',tip:()=>[keys[0],h]}))
 .concat([quiz('小数点','Decimal points','两边都要养成写小数点的习惯。有的机床上，X10 不写小数点，会被当成 0.010 毫米。写成 X10. 就不会错。','On either control, always type the decimal point. On some machines, X 10 without a decimal is read as zero point zero one zero millimeters.','走到 X 10 毫米，怎么写最稳妥？',[['X10','有的机床会当成 0.010 毫米。'],['X10.',''],['X1000','这样可能会走 1000 毫米。']])])}
];

// ---------- 引擎 ----------
let cur=LESSONS[0],misses=0,shown='',lastKey='';
const step=()=>s.started&&!s.done?cur.steps[s.step]:null;
function change(n){
 if(!s.rack)return fail('这一课不用换刀');
 s.rpm=0;s.cool=false;const p=s.p.slice();p[2]=0;s.swap=n;queue([p],'rapid')
}
function arrive(){if(!s.swap)return;s.rack[s.tn]=s.tool;s.tn=s.swap;s.swap=0;setTool(s.rack[s.tn]||'');notice='换到 T'+s.tn+' · '+label(s.tool)}
function moved(){
 if(s.tool!=='dial')return;
 const x=local()[0];s.dir=s.lastX===undefined||x===s.lastX?s.dir:Math.sign(x-s.lastX);if(x>=65000)s.dir=-1;if(x<=-5000)s.dir=1;s.lastX=x;
 s.span=s.span?[Math.min(s.span[0],x),Math.max(s.span[1],x)]:[x,x]
}
const dialRead=()=>Math.round(s.tilt*local()[0]/100000)-s.dz;
// 卡片上的按钮。
function widget(k){
 const v=k[1],i=+k.slice(2),busy=s.path.length;
 if(v==='q')s.q=i;
 else if(k==='@clr')s.seq=[];
 else if(v==='s'){if(!s.seq.includes(i))s.seq.push(i)}
 else if(v==='i'){const it=step().list[i];s.seen[i]=Math.min((s.seen[i]||0)+1,it[2]?2:1)}
 else if(k==='@wait'){if(s.rpm<=0)fail('主轴没有转。先用 MDI 输入 S500M03');else if(s.rpm>1000)fail('热机要用低速，1000 转以下');else{s.warm=true;notice='10 分钟过去了，主轴热好了'}}
 else if(k==='@ff'){if(busy)s.ff=true}
 else if(k==='@usb'){if(s.usb)plug()}
 else if(k==='@air'){s.fixed=true;notice='气管接头松了，已经插紧，气压恢复正常'}
 else if(k==='@dz'){s.dz+=dialRead();s.dialed=true;notice='表盘归零了，沿钳口走一遍'}
 else if(k==='@cw'||k==='@ccw'){s.tilt+=k==='@cw'?-20:20;s.dz=0;s.span=null;s.dialed=false;notice='敲了一下，先归零，再沿钳口走一遍'}
 else if(k==='@meas'){
  if(busy||s.rpm||s.line)fail('等主轴停下来再量');else if(!s.depth)fail('还没有切槽，没有东西可以量');else{s.meas=s.depth;notice='槽深 '+fmt(s.meas)}
 }
 else if(k==='@top'){
  if(busy)return;if(s.rpm)return fail('先停主轴');if(!s.tool||s.tool==='finder')return fail('先装上要量的刀');
  if(s.emergency||s.alarm||s.off)return fail('先清除报警');
  const q=offsetPt(30000,34000,5000),z=Math.max(s.p[2],offsetPt(0,0,20000)[2]);s.mem=false;if(s.mode!=='HANDLE')s.mode='ZERO';s.line=0;
  queue([[s.p[0],s.p[1],z],[q[0],q[1],z],q],'rapid')
 }
}
// 返回 true 表示这个键已经处理完。pre 在急停、报警、断电检查之前。
function pre(k){
 if(k==='OK'){confirmStep();return true}
 const ask=unanswered(k);if(ask){fail(ask);return true}
 if(k[0]==='@'&&k.length>1){widget(k);return true}
 if(k.length>1||!/[A-Z0-9.\-]/.test(k))s.lk=k;
 if(step()?.after&&!step().keys.includes(k)&&!['DIR','OFFSET','MEM','MESSAGE','POS','PROG','CURRENT','CAN','E-STOP','RESET','ON','OFF'].includes(k)){notice='按了 '+(names[k]||k);return true}
 if(k==='HOLD'&&s.path.length&&!s.hold&&s.line===4)s.held=true;
 if(k==='RESET'){s.swap=0;if(s.alarm.startsWith('LOW AIR')&&!s.fixed){fail('原因还没解决，按了 RESET 又马上报警');return true}}
 return false
}
function key(k){
 if(s.usb&&usbKey(k))return true;
 if(clearKey(k))return true;
 if(/^PICK\d$/.test(k)){s.pick=picks[+k[4]][0];notice='选了'+label(s.pick)+'，按住 TOOL RELEASE 装进主轴';$('scene').scrollIntoView?.({block:'nearest',behavior:'smooth'});return true}
 if(k==='POWER UP'){const [x,y]=s.p;s.ff=false;queue([[x,y,0],[0,0,0]],'rapid');return true}
 if(k==='NEXT TOOL'){if(s.rackMax)change(s.tn%s.rackMax+1);else fail('这一课不用换刀');return true}
 if(k==='TOOL RELEASE'){
  if(s.rpm)fail('主轴在转，先按 STOP。转着的时候绝对不能松刀');
  else if(local()[2]<20000)fail('先把 Z 抬高再换刀');
  else if(!s.pick)fail('先选一把要装的刀');
  else if(s.rack&&!s.tn)fail('先用 MDI 输入 T1M06，叫 1 号位');
  else{setTool(s.pick);if(s.rack)s.rack[s.tn]=s.tool;notice='已装上'+label(s.tool)}
  return true
 }
 if(k==='TOOL OFFSET MEASURE'){
  if(s.page!=='TOOL')fail('先按 OFFSET，打开 Tool 表');
  else if(s.tabFocus)fail('按 ↓ 进入表格再写入');
  else if(s.rpm)fail('先停主轴');
  else{s.tools[s.t][0]=s.p[2];s.buf='';notice='H0'+(s.t+1)+' 记下了 '+fmt(s.p[2])}
  return true
 }
 if(k==='GRAPHICS'){s.page='GRAPH';s.tab=0;s.buf='';return true}
 if(k==='START'&&s.page==='GRAPH'){
  if(!s.mem||!s.program)fail('先选好程序，再按 MEMORY');else{s.simmed=true;notice='图形模拟完成，机床没有动'}
  return true
 }
 if(k==='CW'||k==='CCW'){
  if(!s.speed0)fail('还没给过转速。先用 MDI 输入 S600M03');
  else if(!s.tool)fail('主轴里没有刀');
  else s.rpm=k==='CW'?s.speed0:-s.speed0;
  return true
 }
 if(k===faces[2]){widget('@top');return true}
 if(faces.includes(k)&&s.tool!=='finder'){fail('先装上分中棒');return true}
 if(k==='ZERO'){
  if(s.page!=='WORK')fail('先按 OFFSET，打开 Work 表');
  else if(s.tabFocus)fail('按 ↓ 进入表格再写入');
  else{
   const c=s.c;s.work[groups[s.r]][c]=machine(c);s.buf='';s.c=Math.min(2,c+1);
   if(c===2)fail('Z 栏也被写了数。真机上这样可能撞刀，输入 0 按 F1 改回来');
   else notice='G'+groups[s.r]+' '+axes[c]+' 记下了主轴中心 '+fmt(machine(c))
  }
  return true
 }
 if(s.mode==='MDI'&&s.page==='PROG'){
  if('SMT'.includes(k)){if(s.buf.length<44)s.buf+=k;return true}
  if((k==='INSERT'||k==='INPUT')&&/[SMT]/.test(s.buf)){
   if(/^(S\d{1,5})?(M0?[345])?$/.test(s.buf)||/^T\d{1,2}M0?6$/.test(s.buf)){s.mdi=s.buf;s.buf=''}
   else fail('格式不对。转速像 S600M03，换刀像 T1M06');
   return true
  }
 }
 return false
}
// MDI 里的主轴和换刀指令。
function run(cmd){
 if(!/^[SMT]/.test(cmd))return false;
 s.mdi='';
 if(cmd[0]==='T'){const n=parseInt(cmd.slice(1));if(!s.rack)fail('这一课不用换刀');else if(n<1||n>6)fail('刀库只有 1 到 6 号');else change(n);return true}
 const v=cmd.match(/S(\d+)/),m=cmd.match(/M0?([345])/);
 if(v)s.speed0=+v[1];
 if(m&&m[1]!=='5'&&!s.tool){fail('主轴里没有刀');return true}
 if(m&&m[1]!=='5'&&!s.speed0){fail('没有转速，前面要加 S600');return true}
 if(m)s.rpm=m[1]==='5'?0:m[1]==='3'?s.speed0:-s.speed0;
 else if(s.rpm)s.rpm=Math.sign(s.rpm)*s.speed0;
 notice='MDI · '+cmd;return true
}
// 程序启动前拦住会撞刀的情况。
function unsafe(){
 if(s.program!==54)return '程序不是 O1054';
 if(s.tool!=='mill')return '程序要用 T1 Ø10 立铣刀，现在主轴里是「'+label(s.tool)+'」';
 if(!near(off(0),0,50)||!near(off(1),0,50))return 'G54 的 X 或 Y 不对，真机上会切错位置，模拟器先拦住了';
 if(err()>1000||err()<-150)return '刀长差得太多，真机上会撞刀，模拟器先拦住了';
 return ''
}
function enter(st=step()){s.q=null;s.seq=[];st?.enter?.()}
// ---------- 自己练：边做边记 ----------
// 可以一口气做好几步再点「确定」。s.hit 是已经做对的步数，s.slip 是做错的那一步和当时的原因。
// 选择题和排序：选对以后接着操作机床，也算这一步做完。百分表和找键要一步一步点。
// scene 是突发情况（切到一半断刀），点了「确定」才会出现。
const flow=st=>!!st&&!(st.quiz||st.items||st.dial||st.after||st.scene&&st!==step());
// 碰边和碰纸，走过去的时候也会路过正确的位置，所以等你按键记录的那一刻才判断。
const isTouch=st=>!!st.paper||st.axis!==undefined&&st.radius===undefined;
const following=()=>!guided&&s.started&&!s.done&&!(s.alarm&&!['start','alarm'].includes(cur.id));
function hit(){
 s.hit++;s.slip=null;
 const nx=cur.steps[s.hit];if(flow(nx))nx.enter?.();
 checkpoint=copy(s);checkpoint.verdict=null
}
// 每次操作之后：接下来的步骤做对了就记下来。
function track(k=''){
 if(!following()||s.path.length||s.pending)return;
 s.hit=Math.max(s.hit||0,s.step);
 for(let st;flow(st=cur.steps[s.hit]);hit()){
  if(!isTouch(st)){if(st.check())return}
  else if(s.slip?.i===s.hit&&s.slip.mine||!['ZERO','ENTER','F1','TOOL OFFSET MEASURE'].includes(k)||cur.steps[s.hit+1]?.check())return
 }
}
// 按键执行之前：这一按说明你认为前面那步已经做完了，就按这一刻的状态判断。
function commit(k){
 if(!following()||s.path.length)return;
 const i=s.hit=Math.max(s.hit||0,s.step),st=cur.steps[i];
 if(i===s.step&&(st.quiz||st.items)&&!/^@(q|s|clr)/.test(k)&&!st.check()){hit();return}
 if(!flow(st))return;
 const zero=k==='ZERO'&&s.page==='WORK'&&!s.tabFocus,len=k==='TOOL OFFSET MEASURE'&&s.page==='TOOL'&&!s.tabFocus;
 let mine=false,past;
 if(isTouch(st)){past=st.paper?len:zero;mine=past&&(st.paper||s.c===st.axis)}
 else if(st.radius!==undefined)past=zero&&s.c!==st.axis||faces.slice(0,2).includes(k)&&k!==faces[st.axis]||(k==='STOP'||k==='START'&&s.mode==='MDI')&&!!row()[st.axis];
 else past=zero||len;
 if(!past)return;
 const bad=st.check();
 if(bad){if(mine||s.slip?.i!==i)s.slip={i,bad,mine}}
 else if(mine)hit()
}
// 自己练：前面的题还没答对就去操作后面的步骤，当场提醒，免得做完了又要重做。
// 急停、暂停、停主轴和手动移动不拦。
function unanswered(k){
 if(!following()||s.path.length)return '';
 const i=Math.max(s.hit||0,s.step),st=cur.steps[i];
 if(!(st?.quiz||st?.items)||/^@(q|s|clr|meas|ff|i)/.test(k)||/^([XYZ][+−-]|INC\d+|M[PM]|HANDLE|HOLD|E-STOP|RESET|STOP|ON|OFF|CAN|POS|LIGHT)$/.test(k)||!st.check())return '';
 return i>s.step?'前面做对了。先点「确定」，再答第 '+(i+1)+' 步的题，答对了才能往下做':'先答第 '+(i+1)+' 步的题：选好答案，点「确定」，答对了再往下做'
}
function confirmAhead(){
 const from=s.step,to=s.hit,slip=s.slip?.i===to?s.slip:null,names=cur.steps.slice(from,to);
 s.step=to;s.slip=null;s.buf='';showHint=false;
 if(checkpoint)checkpoint.step=to;
 const ok=names.map(x=>'「'+x.zh+'」').join('')+'通过',okEn=names.map(x=>x.en).join('; ')+': passed';
 if(to===cur.steps.length){sound(true);s.verdict=['ok',ok+'<small class="en" lang="en">'+okEn+'</small>'];finish();return}
 if(!flow(step())||step().scene){enter();checkpoint=copy(s)}
 if(slip){slipped(to,slip.bad,names.length?ok+'。':'',names.length?okEn+'. ':'');return}
 sound(true);s.verdict=['ok',ok+'<small class="en" lang="en">'+okEn+'</small>']
}
function slipped(i,bad,zh='',en=''){
 const st=cur.steps[i];misses++;sound(false);
 s.verdict=['bad',bad,zh+'第 '+(i+1)+' 步「'+st.zh+'」刚才没做对：',en+'Step '+(i+1)+', '+st.en+', was not right: ']
}
function finish(){
 s.done=true;(passed[cur.id]??={})[usedGuide||guided?'guide':'free']=1;
 try{localStorage.setItem('haasCourse',JSON.stringify(passed))}catch{}
}
function confirmStep(){
 const st=step();if(!st)return;
 if(!guided&&s.hit>s.step){confirmAhead();if(globalThis.scrollTo)scrollTo({top:0,behavior:'smooth'});return}
 const bad=st.check(),slip=!guided&&s.slip?.i===s.step?s.slip:null;
 if(bad&&slip){s.slip=null;slipped(s.step,slip.bad);return}
 if(bad){s.verdict=['bad',bad];misses++;sound(false);return}
 s.slip=null;
 sound(true);s.step++;s.hit=s.step;s.verdict=['ok',(st.after||'「'+st.zh+'」通过')+'<small class="en" lang="en">'+(st.after?written(st.afterEn):st.en+': passed')+'</small>'];showHint=false;s.buf='';
 if(s.step===cur.steps.length){
  finish()
 }else{enter();if(!guided){checkpoint=copy(s);track()}}
 if(globalThis.scrollTo)scrollTo({top:0,behavior:'smooth'});
 if(guided)globalThis.setTimeout?.(()=>speak('en'),350)
}
function advice(){
 const st=step();if(!st)return [];
 if(!guided&&s.hit>s.step||!st.check())return ['OK','你觉得做好了，就点确定'];
 const tip=st.tip();
 return s.path.length&&!s.hold&&!['HOLD','E-STOP','RESET'].includes(tip[0])?['',tip[0]?(st.home?'正在回零，看着它走。不想等就点「快进」':'正在移动，等它停下来'):tip[1]]:tip
}

let audio;
function sound(ok){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;audio=audio||new AC();audio.resume?.();
  (ok?[660,880]:[440,290]).forEach((hz,i)=>{
   const t=audio.currentTime+i*.12,o=audio.createOscillator(),g=audio.createGain();
   o.frequency.value=hz;g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13)
  })
 }catch{}
}
function voice(lang){
 const vs=speechSynthesis.getVoices().filter(v=>{
  const l=(v.lang||'').replace('_','-').toLowerCase();
  return lang==='zh'?(/cn|hans/.test(l)||l==='zh')&&!/hk|tw|yue|粤|台|港/i.test(l+v.name):l.startsWith('en')
 });
 let pref={};try{pref=JSON.parse(localStorage.getItem('cnc_voice')||'{}')}catch{}
 return vs.find(v=>v.name===pref[lang])||vs.find(v=>(lang==='zh'?/xiaoxiao|xiaoyi|ting-?ting|lili|huihui|普通话|婷婷|晓晓|晓伊/i:/samantha|aria|jenny|zira|google us english/i).test(v.name))||vs[0]
}
const outro={zh:'这一课完成了。',en:'Well done. You finished this lesson.'};
function speak(lang,text){
 try{
  const st=step(),u=new SpeechSynthesisUtterance(text||(!s.started?(lang==='zh'?cur.zh:cur.say):!st?outro[lang]+(lang==='zh'?cur.sum.join(''):''):lang==='zh'?st.zh+'。'+st.why.replace(/<[^>]+>/g,'')+(st.ask||''):st.say+(st.after?' '+ENGLISH[st.ask]:'')));
  speechSynthesis.cancel();u.lang=lang==='zh'?'zh-CN':'en-US';u.rate=lang==='zh'?1:.9;
  const v=voice(lang);if(v)u.voice=v;speechSynthesis.speak(u)
 }catch{}
}
const hush=()=>{try{speechSynthesis.cancel()}catch{}};
const map='<svg viewBox="0 0 300 130" role="img" aria-label="俯视图：工件左前角是零点"><rect x="1" y="1" width="298" height="128" rx="6" fill="#0c1720" stroke="#3b5264"/><text x="10" y="18" fill="#8fa9bb" font-size="11">机床工作台（从上往下看）</text><rect x="120" y="32" width="120" height="72" fill="#d9a653"/><text x="180" y="72" fill="#3a2705" font-size="13" text-anchor="middle">工件</text><path d="M120 104H262m-7-4 7 4-7 4M120 104V22m-4 7 4-7 4 7" stroke="#70dfba" stroke-width="2" fill="none"/><text x="266" y="108" fill="#70dfba" font-size="12">X+</text><text x="100" y="30" fill="#70dfba" font-size="12">Y+</text><circle cx="120" cy="104" r="5" fill="#ff6a4d"/><text x="14" y="100" fill="#ffb09f" font-size="12">左前角 X0 Y0</text><text x="14" y="116" fill="#ffb09f" font-size="12">存进 G54</text></svg>';
const radius='<svg viewBox="0 0 300 96" role="img" aria-label="分中棒中心离工件边 5 毫米"><rect x="1" y="1" width="298" height="94" rx="6" fill="#0c1720" stroke="#3b5264"/><rect x="170" y="14" width="120" height="68" fill="#d9a653"/><text x="230" y="52" fill="#3a2705" font-size="13" text-anchor="middle">工件</text><circle cx="140" cy="48" r="30" fill="#218e9b"/><circle cx="140" cy="48" r="3" fill="#fff"/><path d="M140 48H170" stroke="#fff" stroke-width="2"/><text x="146" y="42" fill="#fff" font-size="12">5</text><text x="10" y="44" fill="#cfe2ee" font-size="12">机床记的是中心</text><text x="10" y="62" fill="#ffd27a" font-size="12">中心 + 5 = 边</text></svg>';
const sheet='<table class="esheet"><tr><th colspan="2">程序单 Setup sheet</th></tr><tr><td>程序</td><td>O1054 · 铣槽</td></tr><tr><td>零点</td><td>G54 · 工件左前角，顶面 Z0</td></tr><tr><td>刀具</td><td>T1 / H01 · Ø10 立铣刀 @H@</td></tr><tr><td>槽</td><td>X10 到 X50，Y20，深 3.00 ± 0.02</td></tr></table>';
const vs='<table class="esheet"><tr><th>要做的事</th><th>法那科</th><th>哈斯</th></tr>'+[['程序列表','PROG → DIR','LIST PROGRAM'],['零点、刀补','OFS/SET','OFFSET'],['设工件零点','X0 → 测量','PART ZERO SET'],['覆盖数值','INPUT','F1'],['累加数值','+INPUT','ENTER'],['自动运行','MEM / AUTO','MEMORY'],['看报警','MESSAGE','ALARMS']].map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</table>';
const drift='<table class="esheet"><tr><th>第几件</th><td>1</td><td>10</td><td>20</td><td>30</td></tr><tr><th>槽深</th><td>3.00</td><td>2.99</td><td>2.97</td><td>2.96</td></tr></table>';
// 第 1 课的示意图：左边正常，右边不正常。
const pair=(name,ok,bad,okText,badText,where)=>'<figure class="epic"><svg viewBox="0 0 320 170" role="img" aria-label="'+name+'：左边正常，'+okText+'；右边不正常，'+badText+'"><rect x="1" y="1" width="156" height="168" rx="8" fill="#10241f" stroke="#3fd6a2"/><rect x="163" y="1" width="156" height="168" rx="8" fill="#2a1815" stroke="#ff8a73"/><g transform="translate(79 0)">'+ok+'</g><g transform="translate(241 0)">'+bad+'</g><g font-size="13" font-weight="600" text-anchor="middle"><text x="79" y="160" fill="#8df0c4">✓ '+okText+'</text><text x="241" y="160" fill="#ffb5a5">✗ '+badText+'</text></g></svg><figcaption>'+where+(ENGLISH[where]?'<span class="en" lang="en">'+ENGLISH[where]+'</span>':'')+'</figcaption></figure>';
const dialPic=psi=>{
 const at=(v,q)=>{const a=(-135+v*270/160)*Math.PI/180;return (q*Math.sin(a)).toFixed(1)+' '+(58-q*Math.cos(a)).toFixed(1)};
 return '<path d="M-62 118H62" stroke="#8fa0aa" stroke-width="9"/><rect x="-7" y="96" width="14" height="20" fill="#b58d3c"/><rect x="28" y="112" width="24" height="28" rx="5" fill="#a9cddd" opacity=".8"/><rect x="25" y="104" width="30" height="12" rx="2" fill="#5b6b75"/><circle cy="58" r="44" fill="#f7f4e8" stroke="#6d7c86" stroke-width="5"/><path d="M'+at(85,33)+'A33 33 0 0 1 '+at(90,33)+'" stroke="#18a058" stroke-width="8" fill="none"/>'+[0,40,80,120,160].map(v=>'<path d="M'+at(v,38)+'L'+at(v,31)+'" stroke="#222" stroke-width="2"/><text x="'+at(v,22).split(' ')[0]+'" y="'+(+at(v,22).split(' ')[1]+3)+'" font-size="9" text-anchor="middle" fill="#222">'+v+'</text>').join('')+'<path d="M0 58L'+at(psi,32)+'" stroke="#d0261c" stroke-width="3" stroke-linecap="round"/><circle cy="58" r="4" fill="#222"/><text y="85" font-size="9" text-anchor="middle" fill="#222">psi</text>'
};
const oilPic=y=>'<rect x="-16" y="8" width="32" height="13" rx="3" fill="#39464f"/><rect x="-46" y="20" width="92" height="116" rx="9" fill="#e6ecea" opacity=".9"/><path d="M-43 '+y+'H43V127Q43 133 37 133H-37Q-43 133 -43 127Z" fill="#d99a26"/><path d="M-43 '+y+'H43" stroke="#a56c0c" stroke-width="2"/><g stroke="#b3261e" stroke-width="2"><path d="M14 42H43M14 108H43"/></g><g font-size="10" font-weight="700" fill="#222"><text x="-34" y="46">MAX 上线</text><text x="-34" y="112">MIN 下线</text></g>';
const coolPic=y=>'<rect x="-70" y="40" width="140" height="94" rx="4" fill="#566975"/><rect x="-70" y="34" width="140" height="10" rx="2" fill="#3b4a54"/><rect x="-12" y="52" width="24" height="74" rx="4" fill="#dfe8ec"/><path d="M-10 '+y+'H10V121Q10 124 7 124H-7Q-10 124 -10 121Z" fill="#7fc6bd"/><g stroke="#ff5a45" stroke-width="2"><path d="M-18 64H18M-18 108H18"/></g><g font-size="10" fill="#fff"><text x="22" y="68">高</text><text x="22" y="112">低</text></g><path d="M-52 34V16H-30V24" stroke="#9fb0ba" stroke-width="6" fill="none"/><text x="-64" y="126" font-size="9" fill="#d5e2e9">水箱</text>';
const pics=[
 pair('气压表',dialPic(87),dialPic(45),'指针在绿色区','气压太低','在哪：哈斯立式铣床多在机床背面。绿色是 85 到 90 psi，大约 6 bar，具体以你那台的手册为准。太低：先别开机，查气管和气源。'),
 pair('润滑油',oilPic(62),oilPic(118),'在两条线之间','低于下线','在哪：多在机床背面或侧面，半透明的小油箱。太低：按标签上的型号加，不能随便换别的油。'),
 pair('冷却液',coolPic(74),coolPic(115),'液位够','液位太低','在哪：机床底部的大水箱，看液位窗或浮标。太低、发臭、漂着一层油，都要告诉师傅。不要和润滑油加错。')
];
const btn=(k,zh,sub='',cls='')=>'<button data-key="'+k+'" class="'+cls+'">'+zh+(sub?'<small>'+sub+'</small>':'')+'</button>';
const tray=(...b)=>'<div class="etray">'+b.join('')+'</div>';
// 中文下面的英文小字。
const en=zh=>ENGLISH[zh]?'<small class="en" lang="en">'+ENGLISH[zh]+'</small>':'';
const enP=text=>'<p class="en" lang="en">'+written(text)+'</p>';
// 自己练可以往后做，后面几步要用的按钮先放出来。
function later(st){
 const next=[];for(let i=s.step+1;flow(cur.steps[i]);i++)next.push(cur.steps[i]);
 const face=[0,1].filter(a=>st.axis!==a&&next.some(x=>x.axis===a)).map(a=>btn(faces[a],'快速到'+side(a),'教学快进：抬高 → 横移 → 下降'));
 if(!st.paper&&next.some(x=>x.paper))face.push(btn('@top','快速到工件上方','教学快进：抬高 → 横移 → 下降'));
 if(!st.usb&&next.some(x=>x.usb))face.push(usbBtn());
 if(next.some(x=>x.air))face.push(btn('@air',s.fixed?'气管已接好':'检查气管'));
 if(!st.gauge&&next.some(x=>x.gauge))face.push(btn('@meas',s.meas===null?'用深度尺量':'槽深 '+fmt(s.meas)+' mm','深度尺 Depth gauge'));
 return (!st.tray&&next.some(x=>x.tray)?tray(...toolBtns()):'')+(face.length?tray(...face):'')
}
const usbBtn=()=>btn('@usb',s.usb.in?'拔出 U 盘':'插上 U 盘',s.usb.in?'Unplug':'Plug in');
const usbPic=()=>'<svg viewBox="0 0 320 110" role="img" aria-label="操作面板和 U 盘，U 盘'+(s.usb.in?'已插上':'还没插上')+'" style="display:block;width:100%;max-width:360px;margin:8px auto"><rect x="12" y="8" width="150" height="94" rx="8" fill="#d9d9d2"/><rect x="24" y="18" width="84" height="44" rx="3" fill="#26305e"/><g fill="#a9a9a2"><rect x="24" y="70" width="84" height="8" rx="2"/><rect x="24" y="84" width="84" height="8" rx="2"/></g><circle cx="136" cy="34" r="12" fill="#c92a2a"/><rect x="152" y="58" width="12" height="22" rx="2" fill="#20252b"/><g transform="translate('+(s.usb.in?0:58)+' 0)"><rect x="'+(s.usb.in?158:164)+'" y="62" width="18" height="14" fill="#c9d1d8"/><rect x="176" y="57" width="56" height="24" rx="4" fill="#2f6fb5"/><text x="204" y="73" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">USB</text></g></svg>';
const toolBtns=()=>picks.map(([id,zh,en],i)=>'<button data-key="PICK'+i+'" aria-pressed="'+(s.pick===id)+'">'+zh+'<small>'+en+'</small></button>');
function extras(st){
 let h='';
 if(st.job||(st.ask&&cur.id==='prog'))h+=sheet.replace('@H@',cur.id==='prog'?'· 刀长 -174.620':'');
 if(st.radius)h+=radius;
 if(st.drift)h+=drift;
 if(st.ask)h+='<p class="eask">'+st.ask+en(st.ask)+'</p>';
 if(st.opts)h+='<div class="eopts">'+st.opts.map((o,i)=>'<button data-key="@q'+i+'" aria-pressed="'+(s.q===i)+'">'+o[0]+en(o[0])+'</button>').join('')+'</div>';
 if(st.items)h+='<div class="eopts">'+st.show.map(i=>{const n=s.seq.indexOf(i);return '<button data-key="@s'+i+'" aria-pressed="'+(n>=0)+'">'+(n>=0?'<b>'+(n+1)+'</b> ':'')+st.items[i]+en(st.items[i])+'</button>'}).join('')+'</div>'+tray(btn('@clr','重新排'));
 if(st.list)h+='<div class="eopts">'+st.list.map((o,i)=>{
  const en=st.listEn[i],n=s.seen[i],full=en[0]+(n?': '+en[n>1?2:1]:'');
  return '<div class="eitem"><button data-key="@i'+i+'" aria-pressed="'+!!n+'">'+o[0]+(n?'：'+o[n>1?2:1]:'')+'<small lang="en">'+full+'</small></button><button data-say="en" data-text="'+full+'" aria-label="听英文：'+en[0]+'">🔊</button></div>'+(n&&pics[i]||'')
 }).join('')+'</div>';
 if(st.tray)h+=tray(...picks.map(([id,zh,en],i)=>'<button data-key="PICK'+i+'" aria-pressed="'+(s.pick===id)+'">'+zh+'<small>'+en+'</small></button>'));
 if(st.axis!==undefined)h+=tray(btn(faces[st.axis],'快速到'+side(st.axis),'教学快进：抬高 → 横移 → 下降'));
 if(st.paper)h+=tray(btn('@top','快速到工件上方','教学快进：抬高 → 横移 → 下降'));
 if(st.wait)h+=tray(btn('@wait','快进 10 分钟','主轴低速空转'));
 if(st.usb)h+=usbPic()+tray(usbBtn());
 if(st.air)h+=tray(btn('@air',s.fixed?'气管已接好':'检查气管'));
 if(!guided&&(flow(st)||st.quiz||st.items))h+=later(st);
 if(st.dial)h+=tray(btn('@ccw','↺ 敲一下','逆时针 0.02'),btn('@dz','表盘归零'),btn('@cw','↻ 敲一下','顺时针 0.02'));
 if(st.gauge)h+=tray(btn('@meas',s.meas===null?'用深度尺量':'槽深 '+fmt(s.meas)+' mm','深度尺 Depth gauge'));
 return h
}
function card(){
 const st=step(),n=cur.steps.length,verdict=s.verdict?'<p class="ev '+s.verdict[0]+'">'+(s.verdict[0]==='ok'?'✓ ':'✗ '+(s.verdict[2]||'这次没通过。'))+s.verdict[1]+(s.verdict[0]==='bad'?'<small class="en" lang="en">'+(s.verdict[3]||'Not yet. ')+wrongEn(s.verdict[1])+'</small>'+(s.verdict[2]?'<br>可以接着改，也可以点「重做本步」，回到这一步开始的时候。<small class="en" lang="en">Fix it from here, or tap "Redo step" to go back to the start of this step.</small>':''):'')+'</p>':'';
 const say='<span class="es"><button data-say="en">🔊 EN</button><button data-say="zh">🔊 中文</button><button data-say="">停</button></span>';
 if(!s.started)return '<div class="eh"><b>这节课要解决什么？</b>'+say+'</div>'+(cur.map?map:'')+'<p>'+cur.zh+'</p>'+enP(cur.say)+(cur.vs?vs:'')+(cur.job?sheet.replace('@H@',''):'')+'<button class="ego" id="edgeStart">'+(guided?'开始跟我学':'开始自己练')+' · 共 '+n+' 步</button>';
 if(!st){const more=LESSONS.indexOf(cur)<LESSONS.length-1;return '<div class="eh"><b>✓ 这一课完成了</b>'+say+'</div>'+verdict+'<p>点「确定」没通过 '+misses+' 次'+(hints?'，看提示 '+hints+' 次':'')+'。</p><ol class="esum">'+cur.sum.map(x=>'<li>'+x+en(x)+'</li>').join('')+'</ol><button class="ego" id="edgeNext">'+(guided?'接着自己练一遍':'再练一遍')+'</button>'+(more?'<button class="ego alt" id="edgeAfter">下一课</button>':'')}
 if(!guided)return '<div class="eh"><b>自己练：可以一步一点「确定」，也可以连着做几步再点</b></div>'+verdict+'<ol class="egoals">'+cur.steps.map((x,i)=>'<li class="'+(i<s.step?'ok':i===s.step?'now':'')+'">'+(i<s.step?'✓ ':'')+x.goal+'<small class="en" lang="en">'+x.en+'</small></li>').join('')+'</ol>'+extras(st);
 return '<div class="eh"><b><i>'+(s.step+1)+' / '+n+'</i>'+st.zh+'</b>'+say+'</div><small>'+st.en+'</small>'+verdict+'<p>'+st.why+'</p>'+enP(st.say)+extras(st)
}
function open(i,solo){hush();$('mode').selectedIndex=i;if(solo)preferences[i]=false;reset();document.body.scrollIntoView?.()}
function render(){
 const html=card(),box=$('edgeCard'),st=step();
 if(html!==shown){
  box.innerHTML=shown=html;
  const on=(id,fn)=>{const b=box.querySelector?.(id);if(b)b.onclick=fn};
  on('#edgeStart',begin);on('#edgeNext',()=>open(LESSONS.indexOf(cur),true));on('#edgeAfter',()=>open(LESSONS.indexOf(cur)+1))
 }
 $('edgeBar').hidden=!st;
 const ask=st&&(st.quiz||st.items)&&guided&&!showHint&&st.check(),[k,tip]=coaching()&&st&&!ask?advice():[];
 $('edgeTip').textContent=s.verdict?.[0]==='bad'?'✗ '+(s.verdict[2]||'')+s.verdict[1]:notice.startsWith('⚠')?notice:ask?(st.quiz?'想一想，选一个，再点确定':'按先后顺序一个一个点，再点确定'):k?(k[0]==='@'?'':(names[k]||k)+' · ')+tip:tip||notice||(st?'目标：'+st.goal:'');
 const oops=s.verdict?.[0]==='bad'?s.verdict[1]:notice.startsWith('⚠ ')?notice.slice(2):'';
 $('edgeTipEn').textContent=oops?wrongEn(oops):'';
 $('edgeOK').classList.toggle('mark',k==='OK');
 if(k&&k!==lastKey&&k!=='OK'){lastKey=k;if(document.body.classList.contains?.('big'))setTimeout(()=>document.querySelector('#pendant .mark')?.scrollIntoView({block:'nearest',inline:'center'}),0)}
 // 看机床在做什么，不看在第几步：自己练时常常还没点「确定」就先回零、先热机了。
 const end=s.path[s.path.length-1],start=st&&cur.id==='start';
 $('edgeFast').hidden=!(st&&end&&!end.some(Boolean)&&!s.hold&&!s.ff);
 $('edgeWarm').hidden=!(start&&!s.warm&&!end&&!s.p.some(Boolean)&&s.rpm>0&&s.rpm<=1000);
 // 移动时本来就不能退一步，把位置让给快进，按钮不挤。
 $('edgeUndo').hidden=!$('edgeFast').hidden||!$('edgeWarm').hidden;
 $('edgeHint').hidden=guided;$('edgeUndo').disabled=!historyLog.length;
 zoom()
}
function begin(){if(!guided)cur.vary?.();s.started=true;enter();checkpoint=copy(s);globalThis.render();if(guided)speak('en')}

// 测头相对主轴中心的偏移（微米）。
function offset(phase){
 if(s.tool!=='finder'||s.face<0||s.face>1&&!s.rpm)return s.rpm&&s.tool==='finder'?[Math.cos(phase)*WOBBLE,Math.sin(phase)*WOBBLE]:[0,0];
 const g=s.face===2?WOBBLE:s.gap;
 if(!s.rpm)return g<0&&s.face<2?(s.face?[0,g]:[g,0]):[0,0];
 if(g<=0)return s.face?[0,-WOBBLE*1.6]:[-WOBBLE*1.6,0];
 const r=Math.min(WOBBLE,g);return [Math.cos(phase)*r,Math.sin(phase)*r]
}
// 画面左上角的放大图：分中棒、纸、百分表。
function zoom(phase=0){
 const st=step(),box=$('edgeZoom'),fin=s.tool==='finder'&&(s.face===0||s.face===1)&&s.gap<3000,paper=st?.paper&&s.face===2&&s.gap<=6000,dial=s.tool==='dial';
 box.hidden=!(fin||paper||dial);if(box.hidden)return;
 let svg,text;
 if(fin){
  const px=v=>v*.02,cx=88-22-px(clamp(s.gap,-1000,3000)),o=px(offset(phase)[s.face])*1.2;
  svg='<rect x="'+(cx-22)+'" y="-4" width="44" height="42" fill="#c3d0d5"/><rect x="'+(cx-22+o)+'" y="41" width="44" height="40" rx="2" fill="#1fa3b3"/><rect x="88" y="36" width="50" height="60" fill="#d9a653"/><path d="M88 36V92" stroke="#ff6a4d" stroke-width="1.5"/>';text='放大 · '+side(s.face)
 }else if(paper){
  const y=66-(s.gap>200?6+Math.min(40,s.gap/150):Math.max(0,s.gap-60)*.04);
  svg='<rect x="50" y="-10" width="30" height="'+(y+10)+'" fill="#c3d0d5"/><rect x="0" y="70" width="130" height="30" fill="#d9a653"/><rect x="'+(s.gap<40?14:14+Math.sin(phase*.12)*(s.gap>90?10:3))+'" y="66" width="100" height="4" fill="#fff"/>';text=s.gap>90?'纸：随便动':s.gap<40?'纸：抽不动':'纸：有点涩'
 }else{
  const v=dialRead(),a=v*3.6*Math.PI/180;
  svg='<circle cx="65" cy="46" r="42" fill="#f4f1e4" stroke="#8fa0aa" stroke-width="3"/>'+Array.from({length:20},(_,i)=>{const t=i*Math.PI/10,r=i%5?37:33;return '<path d="M'+(65+r*Math.sin(t))+' '+(46-r*Math.cos(t))+'L'+(65+40*Math.sin(t))+' '+(46-40*Math.cos(t))+'" stroke="#333"/>'}).join('')+'<path d="M65 46L'+(65+34*Math.sin(a))+' '+(46-34*Math.cos(a))+'" stroke="#c0261d" stroke-width="2.5"/>';text='表 '+(v>0?'+':'')+fmt(v)+' · X '+(local()[0]/1000).toFixed(0)
 }
 $('edgeSvg').innerHTML=svg;$('edgeSide').textContent=text
}
function draw(cyl,phase,tool=s.tool){
 const steel=0xbac8cd,brass=0xd8b04c;
 if(tool==='drill'){cyl.flutes(0,3,28,2,phase,1.8,0xf0c765);cyl(0,0,28,3,7,brass,phase,20)}
 if(tool==='broken'){cyl(1,0,11.5,2,3,0x4d5e69,phase,5,3);cyl.flutes(13.4,5,8.6,4,phase);cyl(0,0,22,5,13,steel,phase)}
 // 磁力表座吸在主轴端面，表头贴着固定钳口（后钳口）内侧面。主轴在 Y51，钳口面在 Y40。
 if(tool==='dial'){
  const n=[.36,-.8,.48],c=[0,-19,8],at3=(p,k)=>p.map((v,i)=>v+n[i]*k),up=[-.197,.438,.877],rt=[.912,.41,0],a=dialRead()*3.6*Math.PI/180;
  const on=(r,t,k)=>at3(c.map((v,i)=>v+r*(rt[i]*Math.sin(t)+up[i]*Math.cos(t))),k);
  cyl.box(-13,-11,50,26,22,16,0x2f6fb5);cyl.rod([13,0,58],[17,0,58],4,0xe24838);
  cyl.rod([0,-4,50],[15,-8,33],1.7,steel);cyl.rod([15,-11,33],[15,-5,33],3.4,0x33434e);cyl.rod([15,-8,33],[0,-15,12],1.7,steel);
  cyl.rod([0,-16,14],[0,-16,-6],3,0x4d5e69);
  cyl.rod(at3(c,-2),at3(c,3),11.5,0x4d5e69,28);cyl.rod(at3(c,3),at3(c,3.4),10,0xf4f1e4,28);
  for(let i=0;i<12;i++)cyl.rod(on(7.8,i*Math.PI/6,3.7),on(9.3,i*Math.PI/6,3.7),.25,0x22303a,4);
  cyl.rod(at3(c,4),on(8,a,4),.5,0xc0261d,6);
  cyl.rod([0,-16,-6],[0,-12.6,-19],.8,steel);
  cyl(0,-12.6,-20.6,.6,1.6,0xe24838,0,12,1.6);cyl(0,-12.6,-19,1.6,1.6,0xe24838,0,12,.6)
 }
 if(tool==='finder'){
  const [x,y]=offset(phase*1.7).map(v=>v/700);
  cyl(x,y,0,5,10,0x1fa3b3,phase);cyl(0,0,10,3,1,0x14202a,phase);cyl(0,0,11,5,24,steel,phase)
 }
 return tool
}
// 哈斯图形画面：进给走黑线，快移走绿线。
const graph=()=>'<div class="nxGraph"><svg viewBox="-8 -5 76 50"><rect width="60" height="40" fill="#f3ecd9" stroke="#777" stroke-width=".4"/><path d="M0 40h7M0 40v-7" stroke="#c22" stroke-width=".6"/><text x="1" y="38.6" font-size="2.6">X0 Y0</text>'+(s.simmed?'<path d="M60 -3L10 20" stroke="#0a9a3c" stroke-width=".7"/><path d="M10 20H50" stroke="#000" stroke-width=".9"/><text x="7" y="17" font-size="3">X10</text><text x="47" y="17" font-size="3">X50</text>':'')+'</svg><div class="nxDir">1 = G17 (XY)　2 = G18　3 = G19　'+(s.simmed?'Program Complete':'Press CYCLE START')+'</div></div>';
function init(i){
 cur=LESSONS[i];misses=0;shown=lastKey='';
 Object.assign(s,{step:0,started:false,pick:'',speed0:0,verdict:null,q:null,seq:[],seen:[],meas:null,tn:1,rack:null,rackMax:0,swap:0,newLen:0,ran:false,held:false,simmed:false,warm:false,fixed:false,tilt:0,dz:0,span:null,dir:1,wear0:0,diff:50,rot:undefined,lk:'',h:false});
 setTool('');cur.init()
}
// 装夹这一课，毛坯放上去之前虎钳是空的。
const empty=()=>cur.id==='clamp'&&s.step<3&&!s.done;
return {usbPage,clearPop,track,commit,empty,LESSONS,step,task:()=>s.done?['练习完成 ✓','Complete',99]:[step()?.zh||cur.name,step()?.en||cur.en,s.step],advice,pre,key,run,arrive,moved,unsafe,render,zoom,draw,graph,hush,speak,begin,init,CRUSH,
 files:FILES}
})();
