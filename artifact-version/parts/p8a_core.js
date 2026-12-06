/* ================= 课程注册 / 工厂 ================= */
const COURSE={lathe:[],mill:[]}, COURSE_BY_KEY={};
function reg(L){ COURSE[L.machine].push(L); COURSE_BY_KEY[L.key]=L; return L }
function powerReady(){S.power=true;S.booted=true;S.estop=false;S.msg='READY'}
function homeAll(){AXN[S.type].forEach(a=>{S.homed[a]=true;S[a+'m']=HOMES[S.type][a]})}
function baseProgInit(){
  powerReady();homeAll();S.ovr=100;S.page='pos';S.mode=null;S.axis=null;
  if(S.type==='lathe'){S.off.x=XOFF;S.off.z=ZOFF;S.offOK.x=S.offOK.z=true;S.xm=XOFF+100;S.zm=ZOFF+30}
  else{S.off={...OFFS.mill};S.offOK={x:true,y:true,z:true};S.xm=OFFS.mill.x-20;S.ym=OFFS.mill.y-20;S.zm=OFFS.mill.z+50}
}
function preTurn(dia,zLen){ // 车床:把棒料预先车到某直径
  const n=Math.round(zLen/RES);
  for(let i=NS-1;i>=NS-1-n;i--) S.prof[i]=dia; S.pv++;
}
const hfH=(x,y)=>S.hf[clamp(Math.floor(y/MILL.cell),0,MILL.nx-1)*MILL.nx+clamp(Math.floor(x/MILL.cell),0,MILL.nx-1)];
const near=(a,b,t)=>Math.abs(a-b)<=t;
const latheD=z=>S.prof[pidx(z)];
const ranOK=()=>S.runDone&&!S.alarm;

/* 程序课(车床/铣床共用): o={key,machine,title,en,intro,goal,code:[[行,说明]...],done,learn,terms,after,init,pre:[steps],sbk}
   sampleFn: 可选, 返回当前应载入的范例(排错课用) */
function codeHtml(o){
  return `<h2>${o.title}</h2><p>${o.goal}</p>${o.svgPre?SVG[o.svgPre]():''}<p class="sub">下面是本课的程序。左边是机器看的代码,右边是人话:</p><div class="code">`+
    o.code.map(r=>r[1]===undefined?'':`<div class="cr"><code>${esc(r[0])}</code><span>${r[1]}</span></div>`).join('')+`</div>`+(o.note?`<p class="sub" style="margin-top:8px">${o.note}</p>`:'');
}
function progLesson(o){
  const sample=o.code.map(r=>r[0]).join('\n');
  const allowAll=A('cycle','hold','ovr-','ovr+','pos','prog','sbk','dry','m-EDIT','m-AUTO','m-MDI','prog-edit','offset','m-JOG','m-HANDLE');
  const head=[
    {t:'info',target:A('view'),text:o.intro2||('这一课:'+o.goal),why:o.why1||'',terms:o.terms||[],explain:()=>codeHtml(o),say:()=>(o.say||o.goal)},
    {t:'do',target:A('prog'),text:'按 <b>PROG</b> 键,打开程序页面。',why:'PROG 是“程序”页面,程序写在这里、也在这里看着它一行行执行。机床已经替你开机、回零、对好刀了(前面几课学过)。',terms:['prog','program'],check:()=>S.page==='prog'},
    {t:'do',target:A('m-EDIT'),text:'选 <b>EDIT</b> 模式(编辑)。',why:'只有在 EDIT 模式下才能改程序。运行程序时锁住它,是为了防止误碰把程序改乱。',terms:['edit'],check:()=>S.mode==='EDIT'},
    {t:'do',target:A('prog-edit'),ids:A('prog-edit'),text:'点屏幕里的 <b>✎ 编辑程序</b>,在弹出的窗口点 <b>载入范例</b>,最后点 <b>保存程序</b>。',why:'真机上用键盘一行行敲。这里为了在手机上方便,可以直接载入范例。你也可以在文本框里自己改一改。',terms:['program','block'],check:()=>S.progSaved&&S.prog.trim().length>8},
    {t:'do',target:A('m-AUTO'),text:'选 <b>AUTO</b> 模式(自动)。',why:'AUTO 模式是让机床自己一行一行执行程序。',terms:['auto'],check:()=>S.mode==='AUTO'}
  ];
  const mid=o.pre||[];
  const tail=[
    {t:'do',target:A('cycle'),ids:allowAll,text:o.runText||'按 <b>CYCLE START</b>(循环启动),机床开始自己运行程序。看上面的 3D 画面,再看屏幕上亮着的那一行。',why:'CYCLE START 就是“开始”。真机上要站在安全位置,手放在急停旁边。程序运行中随时可以按 FEED HOLD 暂停。',terms:['cycle','hold'],
      check:()=>ranOK()&&S.runStarts>0,dyn:()=>S.run&&S.run.on?'运行中…第 '+((S.run.cur||0)+1)+' 行':(S.runDone?'✔ 程序运行完了':'')}
  ];
  const steps=head.concat(mid,tail);
  return reg(Object.assign({kind:'prog',prog:true,steps,sample,en:o.en||'',learn:o.learn||[]},o,{sample:o.sampleFn?'':sample,
     init(){baseProgInit();if(o.init)o.init();}}));
}

function theory(o){ return reg(Object.assign({kind:'theory',learn:[]},o)); }
