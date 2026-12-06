/* ================= 机床物理参数 =================
   机床坐标 = 刀尖实际位置 + 隐藏偏移(玩家要靠“对刀”把它找出来) */
const XOFF=83.2, ZOFF=321.5;
const OFFS={lathe:{x:XOFF,z:ZOFF},mill:{x:-238.6,y:-198.2,z:-148.7}};
const HOMES={lathe:{x:250,z:400},mill:{x:0,y:0,z:0}};
const LIMS={lathe:{x:[80,250],z:[255,400]},mill:{x:[-290,0],y:[-240,0],z:[-200,0]}};
const AXN={lathe:['x','z'],mill:['x','y','z']};
const BAR={z0:-70,dia:40}, CHUCK={z0:-110,z1:-70,dia:90};
const RES=0.1, NS=Math.round(70/RES)+1;
const SPEED_JOG=60, SPEED_HOME=90, DETENT=14, TIME_SCALE=6;
const xp=()=>S.xm-XOFF, zp=()=>S.zm-ZOFF;
const ph=ax=>S[ax+'m']-OFFS[S.type][ax];
const pidx=z=>clamp(Math.round((z-BAR.z0)/RES),0,NS-1);
/* 铣床毛坯: 60x60x20 的方块,放在虎钳里,用高度图记录被铣掉的部分 */
const MILL={cell:1,nx:60,ny:60,top:0,bot:-20,jawTop:-8};
const TOOLS={1:{name:'Ø10 立铣刀 End mill',r:5,kind:'mill'},2:{name:'Ø6 钻头 Drill',r:3,kind:'drill'}};
const hAt=(x,y)=>{const i=clamp(Math.floor(x/MILL.cell),0,MILL.nx-1),j=clamp(Math.floor(y/MILL.cell),0,MILL.ny-1);return S.hf[j*MILL.nx+i]};

/* ================= 状态 ================= */
let S=null, LV=null, G={mode:'guide',idx:0,okSince:0,hint:false,stepKey:'',lastSpeak:''};
let LEVEL=0, T=0, ctxAudio=null, voiceOn=true;
let seen={}, doneLv={};
try{ const p=JSON.parse(localStorage.getItem('cnc_prog')||'{}'); seen=p.seen||{}; doneLv=p.done||{}; }catch(e){}
function saveProg(){ try{localStorage.setItem('cnc_prog',JSON.stringify({seen,done:doneLv}))}catch(e){} }

function freshState(type){
  type=type||'lathe';
  const st={type,power:false,booted:false,bootAt:0,estop:true,mode:null,axis:null,step:10,ovr:100,spindle:false,
    xm:180,ym:0,zm:330,homed:{x:false,y:false,z:false},homing:{x:false,y:false,z:false},alarm:null,userAlarm:false,page:'pos',
    off:{x:0,y:0,z:0},offOK:{x:false,y:false,z:false},faceZ:0,prof:new Float32Array(NS).fill(BAR.dia),
    input:'',msg:'',contact:false,turned:0,lastTurnD:null,xCut:null,measured:null,jog:null,wheelAngle:0,
    pv:0,cutT:-9,l2:{jog:false,wheel:false},chips:[],doneAt:0,
    prog:'',progSaved:false,mdi:'',run:null,runDone:false,runCount:0,runStarts:0,sbk:false,dry:false,tool:1,rpm:0,rpmSet:0,rapid:false,
    coolant:false,hf:null,hv:0,sbkStops:0,mdiRuns:0,maxDepth:0};
  if(type==='mill'){st.xm=-120.5;st.ym=-90.3;st.zm=-60;st.hf=new Float32Array(MILL.nx*MILL.ny)}
  return st;
}

/* ================= 物理: 移动 / 碰撞 / 切削 ================= */
function raise(code,text,kind){
  S.alarm={code,text,kind};S.userAlarm=true;S.alarmN=(S.alarmN||0)+1;S.jog=null;S.homing={x:false,y:false,z:false};
  if(S.run) S.run.on=false;
  sndBad();
}
function crashInfo(kind){
  const M={
   chuck:['撞到卡盘了!','刀尖钻进了卡盘的位置。X 太小的时候,Z 方向千万不能往卡盘那边走。','先把 X 往外退(变大)再动 Z。'],
   nospindle:['主轴没转就去碰工件,崩刀了!','不转的工件(或刀)是“硬碰硬”,刀尖会直接崩掉。只有主轴转起来,刀才是在“切”。','切削和对刀前,先开主轴(SPINDLE CW 或程序里的 M03)。'],
   deep:['一次吃得太深,崩刀了!','靠近工件时,一次走太多,刀吃得太深就会崩。','靠近时用小增量的手轮,或者把切削分几刀。'],
   rapid:['快速定位(G00)撞进了工件!','G00 是以最快速度走,不会减速,也不会切削。刀尖如果走到材料里,就是撞车。','G00 只用来在材料外面快速移动;进入材料要用 G01 并给 F。'],
   table:['刀具扎到工作台了!','Z 走得太深,刀穿过了毛坯底部撞到垫铁/工作台。','检查 Z 的深度,毛坯厚 20 毫米,不要超过。'],
   vise:['刀具撞到虎钳了!','虎钳钳口比毛坯上表面低 8 毫米。刀具下到比这更低、又靠近钳口,就会撞上。','靠近钳口时 Z 不要低于 -8,或者让刀具离钳口远一点。'],
   drillside:['钻头横向走刀,折断了!','钻头只能沿 Z 方向上下钻,不能像立铣刀那样横着切。','钻孔时只动 Z;换位置前,先把钻头抬出工件。']
  };
  return M[kind]||M.deep;
}
function showCrash(kind){
  const c=crashInfo(kind);
  modal(`<h2>💥 ${c[0]}</h2><p>${c[1]}</p><p><b>怎么办:</b>${c[2]} 先按 <span class="tag">RESET</span> 清除报警。</p>
   <p>${chipHtml('crash')}${chipHtml('alarm')}${chipHtml('reset')}</p>
   <div class="btnrow"><button class="btn" id="mOk">我知道了</button></div>`);
  $('#mOk').onclick=closeModal;
}
/* —— 车床: 刀尖(物理坐标 X=直径, Z) 与工件的关系 —— */
function probeLathe(X,Z,ax){
  if(Z>=CHUCK.z0&&Z<=CHUCK.z1&&X<CHUCK.dia) return 'chuck';
  if(Z>S.faceZ-1e-6||Z<BAR.z0) return 'ok';
  const i=pidx(Z), pd=S.prof[i];
  if(X>=pd) return 'ok';
  const axial=S.faceZ-Z, radial=(pd-X)/2, depth=Math.min(axial,radial);
  if(S.rapid&&depth>0.05) return 'rapid';
  if(!S.spindle) return depth>0.05?'nospindle':'ok';
  if(depth>3) return 'deep';
  if(ax==='x'&&axial<=3){ /* 横向走刀: 车端面 */
    if(axial>1e-6){ S.faceZ=Z; S.pv++; S.contact=true; S.cutT=T; }
    return 'ok';
  }
  if(ax==='d'&&radial>3&&radial<=4) { if(S.prof[i]>X+1e-6){ S.prof[i]=X; S.pv++; S.turned++; S.lastTurnD=X; S.xCut=X+XOFF; } S.cutT=T; return 'ok'; }
  if(radial<=3){ /* 车外圆 */
    if(S.prof[i]>X+1e-6){ S.prof[i]=X; S.pv++; S.turned++; S.lastTurnD=X; S.xCut=X+XOFF; }
    S.cutT=T;
  }else{ /* Z 向扎进端面 */
    if(Z<-2) return 'deep';
    if(axial>1e-6){ S.faceZ=Z; S.pv++; S.contact=true; S.cutT=T; }
  }
  return 'ok';
}
/* —— 铣床: 刀具(圆柱, 半径 R, 平底)与毛坯/虎钳 —— */
function probeMill(px,py,pz,ax){
  const t=TOOLS[S.tool], R=t.r;
  if(pz<MILL.jawTop-1e-6){
    if(px>-30-R&&px<R&&py>-8-R&&py<68+R) return 'vise';
    if(px>60-R&&px<90+R&&py>-8-R&&py<68+R) return 'vise';
  }
  if(pz<MILL.bot-1e-6) return 'table';
  const nx=MILL.nx, ny=MILL.ny, c=MILL.cell, hf=S.hf, R2=R*R;
  const i0=Math.max(0,Math.floor((px-R)/c)), i1=Math.min(nx-1,Math.floor((px+R)/c));
  const j0=Math.max(0,Math.floor((py-R)/c)), j1=Math.min(ny-1,Math.floor((py+R)/c));
  if(px+R<0||py+R<0||px-R>nx*c||py-R>ny*c) return 'ok';
  let maxd=0;
  for(let j=j0;j<=j1;j++){ const dy=Math.max(j*c-py,0,py-(j+1)*c);
    for(let i=i0;i<=i1;i++){ const dx=Math.max(i*c-px,0,px-(i+1)*c);
      if(dx*dx+dy*dy<R2){ const d=hf[j*nx+i]-pz; if(d>maxd) maxd=d; } } }
  if(maxd<=1e-6) return 'ok';
  if(S.rapid&&maxd>0.05) return 'rapid';
  if(!S.spindle) return maxd>0.05?'nospindle':'ok';
  if(t.kind==='drill'&&ax!=='z'&&maxd>0.05) return 'drillside';
  if(t.kind==='mill'&&maxd>6) return 'deep';
  for(let j=j0;j<=j1;j++){ const dy=Math.max(j*c-py,0,py-(j+1)*c);
    for(let i=i0;i<=i1;i++){ const dx=Math.max(i*c-px,0,px-(i+1)*c);
      if(dx*dx+dy*dy<R2&&hf[j*nx+i]>pz){ hf[j*nx+i]=pz; S.hv++; } } }
  S.contact=true;S.cutT=T;S.maxDepth=Math.max(S.maxDepth,-pz);
  return 'ok';
}
function moveAxis(ax,d,fine,tag){
  const lim=LIMS[S.type][ax];
  const n=Math.max(1,Math.ceil(Math.abs(d)/0.05)), sd=d/n;
  for(let i=0;i<n;i++){
    const q={x:S.xm,y:S.ym,z:S.zm}; q[ax]+=sd;
    if(q[ax]>lim[1]+1e-9||q[ax]<lim[0]-1e-9){
      raise('OT','OVERTRAVEL '+ax.toUpperCase()+(sd>0?'+':'-')+' 超程','ot');
      toast('到行程尽头了(超程 Overtravel)。按 RESET,再往回走',3000);
      return false;
    }
    let r;
    if(S.type==='lathe') r=probeLathe(q.x-XOFF,q.z-ZOFF,tag||ax);
    else{ const o=OFFS.mill; r=probeMill(q.x-o.x,q.y-o.y,q.z-o.z,ax); }
    if(r!=='ok'){ raise('CRASH','COLLISION 撞刀',r); showCrash(r); return false; }
    S[ax+'m']=q[ax];
  }
  const k=fine?10000:1000;
  S[ax+'m']=Math.round(S[ax+'m']*k)/k;
  return true;
}

/* ================= G 代码解释器 ================= */
function parseProgram(text){
  const lines=text.split(/\r?\n/), blocks=[];
  for(let li=0;li<lines.length;li++){
    const raw=lines[li];
    const s=raw.toUpperCase().replace(/\(.*?\)/g,'').replace(/;.*$/,'').trim();
    if(!s||s[0]==='%'||/^O\d+$/.test(s)) continue;
    const b={line:li,raw:raw.trim(),g:[],m:[],w:{}};
    const re=/([A-Z])\s*([-+]?(?:\d+\.?\d*|\.\d+))/y;
    let pos=0;
    while(pos<s.length){
      if(s[pos]===' '||s[pos]==='\t'){pos++;continue}
      re.lastIndex=pos; const m=re.exec(s);
      if(!m) return {err:{line:li,msg:'无法识别「'+s.slice(pos,pos+6)+'」:每个字母后面必须跟一个数字',raw:raw.trim()}};
      pos=re.lastIndex; const L=m[1], v=parseFloat(m[2]);
      if(L==='N') continue;
      if(L==='G') b.g.push(Math.round(v*10)/10);
      else if(L==='M') b.m.push(Math.round(v));
      else b.w[L]=v;
    }
    blocks.push(b);
  }
  return {blocks};
}
const PE=msg=>({pe:msg});
const workPos=()=>({x:S.xm-S.off.x,y:S.ym-S.off.y,z:S.zm-S.off.z});
const toMach=w=>({x:w.x+S.off.x,y:w.y+S.off.y,z:w.z+S.off.z});
function feedVelocity(M,rapid){
  if(rapid) return SPEED_HOME;
  if(S.dry) return 30;
  if(!(M.F>0)) throw PE('没有给进给速度 F。G01/G02/G03 必须先指定 F');
  const fm=M.fmode==='rev'?M.F*(M.S||S.rpm||0):M.F;
  if(!(fm>0)) throw PE('进给速度算出来是 0(每转进给 G99 需要先给主轴转速 S)');
  return fm/60*TIME_SCALE;
}
function mkLine(a,b,rapid,v){
  const ax=AXN[S.type]; let d2=0;
  ax.forEach(k=>{let d=b[k]-a[k]; if(S.type==='lathe'&&k==='x') d/=2; d2+=d*d});
  let tag='d'; if(S.type==='lathe'){ const dz=Math.abs(b.z-a.z), dx=Math.abs(b.x-a.x); tag=dz<1e-9?'x':(dx<1e-9?'z':'d'); }
  return {kind:'line',a:{...a},b:{...b},rapid,v,len:Math.sqrt(d2),t:0,tag};
}
function mkArc(a,b,M,w,cw,v){
  const lathe=S.type==='lathe';
  const cur=workPos(), tgt=targetWork(M,w,cur);
  const h0=lathe?cur.z:cur.x, v0=lathe?cur.x/2:cur.y, h1=lathe?tgt.z:tgt.x, v1=lathe?tgt.x/2:tgt.y;
  let ch,cv;
  if('R' in w){
    const R=w.R, dh=h1-h0, dv=v1-v0, d=Math.hypot(dh,dv);
    if(d<1e-9) throw PE('圆弧起点和终点重合,整圆请改用 I、J(车床用 I、K)');
    if(Math.abs(R)<d/2-1e-6) throw PE('圆弧半径 R 太小,连起点到终点的直线都够不着');
    const hh=Math.sqrt(Math.max(0,R*R-d*d/4)), nh=-dv/d, nv=dh/d;
    const sgn=(cw?-1:1)*(R>0?1:-1);
    ch=(h0+h1)/2+sgn*hh*nh; cv=(v0+v1)/2+sgn*hh*nv;
  }else{
    const I=w.I||0, J=w.J||0, K=w.K||0;
    if(lathe){ if(!('I' in w)&&!('K' in w)) throw PE('圆弧需要给半径 R,或圆心偏移 I、K'); ch=h0+K; cv=v0+I; }
    else { if(!('I' in w)&&!('J' in w)) throw PE('圆弧需要给半径 R,或圆心偏移 I、J'); ch=h0+I; cv=v0+J; }
  }
  const r0=Math.hypot(h0-ch,v0-cv), r1=Math.hypot(h1-ch,v1-cv);
  if(Math.abs(r0-r1)>0.02) throw PE('圆弧起点和终点到圆心的距离不相等('+r0.toFixed(2)+' 对 '+r1.toFixed(2)+'),检查 R 或 I/J/K');
  const a0=Math.atan2(v0-cv,h0-ch), a1=Math.atan2(v1-cv,h1-ch);
  let sw=a1-a0;
  if(cw){ while(sw>=-1e-9) sw-=Math.PI*2; } else { while(sw<=1e-9) sw+=Math.PI*2; }
  return {kind:'arc',lathe,ch,cv,r:r0,a0,sw,zA:a.z,zB:b.z,len:Math.abs(sw)*r0,v,rapid:false,t:0,a:{...a},b:{...b},tag:'d'};
}
function targetWork(M,w,cur){
  const t={...cur}, lathe=S.type==='lathe', inc=!lathe&&M.dist===91;
  const set=(k,key)=>{ if(key in w) t[k]=inc?cur[k]+w[key]:w[key]; };
  if(lathe){
    if('Y' in w) throw PE('车床没有 Y 轴');
    set('x','X'); set('z','Z');
    if('U' in w) t.x=cur.x+w.U; if('W' in w) t.z=cur.z+w.W;
  }else{
    if('U' in w||'W' in w) throw PE('U、W 是车床的增量地址,铣床请用 G91 加 X、Y、Z');
    set('x','X'); set('y','Y'); set('z','Z');
  }
  return t;
}
function execBlock(b){
  const R=S.run, M=R.mod, w=b.w, lathe=S.type==='lathe';
  let dwell=false, cycOn=false, lathe90=false;
  if('S' in w){ M.S=w.S; S.rpmSet=w.S; if(S.spindle) S.rpm=w.S; }
  if('F' in w) M.F=w.F;
  if('T' in w){
    const t=lathe?Math.floor(w.T/100):w.T;
    if(!lathe){ if(!TOOLS[t]) throw PE('T'+w.T+' 不存在(本机只有 T1 立铣刀、T2 钻头)'); S.tool=t; }
  }
  for(const g of b.g){
    switch(g){
      case 0:case 1:case 2:case 3: M.motion=g; if(M.cycle===90) M.cycle=null; break;
      case 4: dwell=true; break;
      case 17:case 18:case 19:case 21:case 40:case 49:case 43:case 54:case 55:case 56:case 57:case 58:case 59: break;
      case 20: throw PE('本模拟器使用公制毫米,请用 G21');
      case 41:case 42: throw PE('刀具半径补偿 G41/G42 本模拟器不执行,请先手动算好刀心路径');
      case 80: M.cycle=null; M.cyc={}; break;
      case 81: if(lathe) throw PE('G81 是铣床的钻孔循环'); M.cycle=81; cycOn=true; M.cyc.init=workPos().z; break;
      case 90: if(lathe){ M.cycle=90; M.cyc={}; lathe90=true; } else M.dist=90; break;
      case 91: if(lathe) throw PE('车床没有 G91,增量请用 U、W'); M.dist=91; break;
      case 94: M.fmode='min'; break;
      case 95: M.fmode='rev'; break;
      case 98: if(lathe) M.fmode='min'; break;
      case 99: if(lathe) M.fmode='rev'; break;
      default: throw PE('G'+(g<10?'0':'')+g+' 不是本模拟器支持的指令');
    }
  }
  let endAfter=false;
  for(const m of b.m){
    if(m===3||m===4){ if(!(M.S>0)) throw PE('开主轴 M03 之前必须先给转速 S,例如 M03 S800'); S.spindle=true; S.rpm=M.S; }
    else if(m===5){ S.spindle=false; S.rpm=0; }
    else if(m===6){ }
    else if(m===8) S.coolant=true;
    else if(m===9) S.coolant=false;
    else if(m===2||m===30) endAfter=true;
    else if(m===0||m===1){ }
    else throw PE('M'+(m<10?'0':'')+m+' 不是本模拟器支持的指令');
  }
  const hasAx=['X','Y','Z','U','W'].some(k=>k in w);
  const cur=workPos();
  let segs=[];
  if(dwell){ const dur='P' in w?w.P/1000:('X' in w?w.X:1); segs.push({kind:'dwell',dur,t:0,len:0}); }
  else if(lathe&&M.cycle===90&&hasAx){
    const tg=targetWork(M,w,cur);
    if('Z' in w||'W' in w) M.cyc.z=tg.z;
    if(!('z' in M.cyc)) throw PE('G90 切削循环第一次必须同时给 X 和 Z(之后可以只改 X)');
    tg.z=M.cyc.z;
    if(tg.x>=cur.x) throw PE('G90 外圆循环的 X 必须比当前位置小(往里吃刀)');
    const fv=feedVelocity(M,false);
    const A_=toMach(cur), B_=toMach({...cur,x:tg.x}), C_=toMach({x:tg.x,y:cur.y,z:tg.z}), D_=toMach({x:cur.x,y:cur.y,z:tg.z});
    segs=[mkLine(A_,B_,true,SPEED_HOME),mkLine(B_,C_,false,fv),mkLine(C_,D_,false,fv),mkLine(D_,A_,true,SPEED_HOME)];
  }
  else if(M.cycle===81&&(hasAx||cycOn)){
    if('Z' in w) M.cyc.z=w.Z; if('R' in w) M.cyc.r=w.R;
    if(!('z' in M.cyc)||!('r' in M.cyc)) throw PE('G81 钻孔循环需要给孔底 Z 和安全平面 R');
    if(M.cyc.z>=M.cyc.r) throw PE('孔底 Z 必须比 R 平面低');
    const w2={}; if('X' in w) w2.X=w.X; if('Y' in w) w2.Y=w.Y;
    const tg=targetWork(M,w2,cur);
    const init=M.cyc.init, fv=feedVelocity(M,false);
    const p0=toMach({x:cur.x,y:cur.y,z:cur.z}), p1=toMach({x:tg.x,y:tg.y,z:cur.z}), p2=toMach({x:tg.x,y:tg.y,z:M.cyc.r}), p3=toMach({x:tg.x,y:tg.y,z:M.cyc.z}), p4=toMach({x:tg.x,y:tg.y,z:init});
    segs=[mkLine(p0,p1,true,SPEED_HOME),mkLine(p1,p2,true,SPEED_HOME),mkLine(p2,p3,false,fv),mkLine(p3,p4,true,SPEED_HOME)];
  }
  else if(hasAx){
    const tg=targetWork(M,w,cur), a=toMach(cur), bb=toMach(tg);
    if(M.motion===0) segs.push(mkLine(a,bb,true,SPEED_HOME));
    else if(M.motion===1) segs.push(mkLine(a,bb,false,feedVelocity(M,false)));
    else{
      const v=feedVelocity(M,false);
      segs.push(mkArc(a,bb,M,w,M.motion===2,v));
    }
  }
  if(endAfter){ if(segs.length) segs[segs.length-1].endAfter=true; else R.ended=true; }
  if(segs.length){ segs[segs.length-1].blockEnd=true; R.queue=segs.slice(1); return segs[0]; }
  return null;
}
function progAlarm(msg,b){
  raise('PS','PS ALARM 第'+(b.line+1)+'行 '+msg,'prog');
  modal(`<h2>⚠ 程序报警 Program Alarm</h2><p>第 <b>${b.line+1}</b> 行:<code style="background:#26323f;padding:1px 6px;border-radius:5px">${(b.raw||'').replace(/</g,'&lt;')}</code></p><p>${msg}</p><p><b>怎么办:</b>按 RESET 清除报警,回到 EDIT 模式改程序,再重新运行。</p><div class="btnrow"><button class="btn" id="mOk">我知道了</button></div>`);
  $('#mOk').onclick=closeModal;
}
function nextSeg(){
  const R=S.run;
  if(R.queue.length) return R.queue.shift();
  while(R.bi<R.blocks.length){
    const b=R.blocks[R.bi++]; R.cur=b.line;
    let seg=null;
    try{ seg=execBlock(b); }catch(e){ if(e&&e.pe){ progAlarm(e.pe,b); return 'err'; } throw e; }
    if(R.ended) return 'end';
    if(seg) return seg;
  }
  return 'end';
}
function endRun(){
  const R=S.run; R.on=false; R.bi=0; R.seg=null; R.queue=[]; S.runDone=true; S.runCount++;
  if(R.mode==='MDI') S.mdiRuns++;
  S.rapid=false;
}
function applyPos(sg,s){
  const axes=AXN[S.type], tgt={};
  if(sg.kind==='line'){ axes.forEach(k=>tgt[k]=sg.a[k]+(sg.b[k]-sg.a[k])*s); }
  else{
    const ang=sg.a0+sg.sw*s, hh=sg.ch+sg.r*Math.cos(ang), vv=sg.cv+sg.r*Math.sin(ang);
    const off=S.off;
    if(sg.lathe){ tgt.z=hh+off.z; tgt.x=vv*2+off.x; }
    else{ tgt.x=hh+off.x; tgt.y=vv+off.y; tgt.z=sg.zA+(sg.zB-sg.zA)*s; }
  }
  for(const k of axes){ const d=tgt[k]-S[k+'m']; if(Math.abs(d)>1e-9){ if(!moveAxis(k,d,true,sg.tag)) return false; } }
  return true;
}
function runStep(dt){
  const R=S.run; if(!R||!R.on||R.hold) return;
  if(S.alarm){R.on=false;return}
  let tb=dt, guard=0;
  while(tb>1e-7&&guard++<60){
    if(!R.seg){
      const r=nextSeg();
      if(r==='end'){endRun();return}
      if(r==='err') return;
      R.seg=r;
    }
    const sg=R.seg;
    if(sg.kind==='dwell'){
      const use=Math.min(tb,sg.dur-sg.t); sg.t+=use; tb-=use;
      if(sg.t>=sg.dur-1e-9){ R.seg=null; if(sg.blockEnd&&S.sbk){R.hold=true;S.sbkStops++;return} }
      continue;
    }
    const fac=(sg.rapid?Math.min(S.ovr,100):S.ovr)/100;
    const v=sg.v*fac;
    if(v<=1e-9) return;
    if(sg.len<1e-9){ R.seg=null; continue; }
    const step=Math.min(v*tb,sg.len-sg.t,0.12);
    sg.t+=step; tb-=step/v;
    S.rapid=sg.rapid;
    const ok=applyPos(sg,Math.min(1,sg.t/sg.len));
    S.rapid=false;
    if(!ok){ R.on=false; return; }
    if(sg.t>=sg.len-1e-9){
      R.seg=null;
      if(sg.endAfter){ endRun(); return; }
      if(sg.blockEnd&&S.sbk){ R.hold=true; S.sbkStops++; return; }
    }
  }
}
function cycleStart(){
  if(!ready()){toast(S.alarm?'有报警,先按 RESET':'机床没有准备好');return}
  if(S.mode!=='AUTO'&&S.mode!=='MDI'){toast('运行程序要先选 AUTO(自动)或 MDI 模式');return}
  const R=S.run;
  if(R&&R.on&&R.hold){R.hold=false;return}
  if(R&&R.on) return;
  if(!AXN[S.type].every(a=>S.homed[a])){
    modal(`<h2>还没回零</h2><p>机床开机后必须先<b>回参考点(回零)</b>,才能自动运行程序。否则机床不知道自己在哪,程序里的坐标就没有意义。</p><div class="btnrow"><button class="btn" id="mOk">知道了</button></div>`);$('#mOk').onclick=closeModal;return;
  }
  const text=S.mode==='AUTO'?S.prog:S.mdi;
  if(!text.trim()){toast(S.mode==='AUTO'?'程序是空的。先到 PROG 页面点「编辑」输入程序':'MDI 里没有指令。点屏幕下方「输入指令」',2600);return}
  const P=parseProgram(text);
  if(P.err){progAlarm(P.err.msg,{line:P.err.line,raw:P.err.raw});return}
  if(!P.blocks.length){toast('程序里没有可执行的内容');return}
  S.run={on:true,hold:false,blocks:P.blocks,bi:0,seg:null,queue:[],mod:{motion:0,dist:90,fmode:'min',F:0,S:S.rpmSet||0,cycle:null,cyc:{}},cur:P.blocks[0].line,mode:S.mode,ended:false};
  S.runDone=false;S.runStarts++;
}

/* ================= 按键逻辑 ================= */
const MODES=['AUTO','EDIT','MDI','JOG','HANDLE','REF'];
function ready(){return S.power&&S.booted&&!S.estop&&!S.alarm}
function needPower(){ if(!S.power){toast('机床还没通电,先按 POWER');return true} if(!S.booted){toast('系统启动中,稍等…');return true} return false }
function resetHome(){S.homing={x:false,y:false,z:false}}

function press(id){
  sndClick();
  if(id==='power'){
    if(!S.power){ S.power=true;S.booted=false;S.bootAt=T+1.4; S.msg=''; }
    else{ S.power=false;S.booted=false;S.spindle=false;S.mode=null;S.axis=null;S.alarm=null;S.userAlarm=false;S.homed={x:false,y:false,z:false};resetHome();S.jog=null;S.page='pos';S.input='';S.run=null;toast('已关机。机床会“忘记”位置,下次开机要重新回零'); }
    return;
  }
  if(id==='estop'){
    S.estop=!S.estop;
    if(S.estop){ S.spindle=false;S.jog=null;resetHome(); if(S.run) S.run.on=false; if(S.power&&S.booted){S.alarm={code:'EMG',text:'EMERGENCY STOP 急停'};S.userAlarm=true;} toast('急停按下:所有动作立即停止'); sndBad(); }
    else toast('急停已松开,按 RESET 清除报警');
    return;
  }
  if(needPower()) return;
  if(id==='reset'){
    if(S.estop){toast('急停还按着,先松开红色 E-STOP');return}
    S.alarm=null;S.userAlarm=false;resetHome();S.jog=null;S.run=null;S.msg='RESET';return;
  }
  if(S.estop){toast('急停还按着,先松开红色 E-STOP');return}
  if(id==='pos'){S.page='pos';return}
  if(id==='offset'){S.page='offset';return}
  if(id==='prog'){S.page='prog';return}
  if(id.startsWith('m-')){
    if(S.run&&S.run.on){toast('程序还在运行。先按 FEED HOLD 暂停,或 RESET 停止');return}
    S.mode=id.slice(2);S.jog=null;resetHome();return;
  }
  if(id==='ax-X'||id==='ax-Y'||id==='ax-Z'){S.axis=id.slice(3);return}
  if(id.startsWith('st-')){S.step=+id.slice(3);return}
  if(id==='ovr-'){S.ovr=clamp(S.ovr-10,0,150);return}
  if(id==='ovr+'){S.ovr=clamp(S.ovr+10,0,150);return}
  if(id==='sp-cw'){
    if(!ready()){toast('有报警,先按 RESET');return}
    if(S.mode!=='JOG'&&S.mode!=='HANDLE'){toast('手动开主轴要在 JOG 或 HANDLE 模式下');return}
    S.spindle=true;S.rpm=S.rpmSet||500;S.msg='S'+S.rpm+' M03';return;
  }
  if(id==='sp-stop'){S.spindle=false;S.rpm=0;S.msg='M05';return}
  if(id==='sbk'){S.sbk=!S.sbk;toast(S.sbk?'单段 SBK 开:每执行完一句程序就暂停,按 CYCLE START 继续':'单段 SBK 关',2400);return}
  if(id==='dry'){S.dry=!S.dry;toast(S.dry?'空运行 DRY 开:不管程序里的 F,用固定的慢速走。试程序时用':'空运行 DRY 关',2600);return}
  if(id==='cycle'){cycleStart();return}
  if(id==='hold'){ if(S.run&&S.run.on){S.run.hold=true;toast('进给保持:暂停。按 CYCLE START 继续',2200)} else toast('Feed Hold 进给保持:自动运行时暂停用的'); return }
  if(id==='prog-edit'){openEditor();return}
  if(id==='caliper'){caliper();return}
  if(id==='wheel-'||id==='wheel+'){pulse(id==='wheel+'?1:-1);return}
  if(id.startsWith('k-')){key(id.slice(2));return}
}
function startHold(id){
  if(needPower()) return;
  if(S.estop){toast('急停还按着,先松开红色 E-STOP');return}
  if(!ready()){toast('有报警,先按 RESET');return}
  if(!S.axis){toast('先选一个轴:'+(S.type==='mill'?'X、Y 或 Z':'X 或 Z'));return}
  sndClick();
  const dir=id==='jog+'?'+':'-';
  if(S.mode==='REF'){
    if(dir==='-'){toast('回零方向必须按 + 键(往参考点走)');return}
    const a=S.axis.toLowerCase();
    S.homing[a]=true;S.homed[a]=false;S.msg='REF '+S.axis+' ...';return;
  }
  if(S.mode!=='JOG'){toast('点动要先选 JOG 模式');return}
  if(!AXN[S.type].every(a=>S.homed[a])) toast('提醒:还没回零,坐标不可靠!',2000);
  S.jog=dir;
}
function endHold(){S.jog=null}
function pulse(dir){
  if(!ready()){toast(S.alarm?'有报警,先按 RESET':'机床未就绪');return}
  if(S.mode!=='HANDLE'){toast('手轮要先选 HANDLE 模式');return}
  if(!S.axis){toast('先选一个轴');return}
  sndTick();
  moveAxis(S.axis.toLowerCase(),dir*S.step*0.001);
}
function key(k){
  if(S.page!=='offset') return;
  if(k==='DEL'){S.input=S.input.slice(0,-1);return}
  if(k==='MEAS'){doMeasure();return}
  const ch=k==='DOT'?'.':k==='NEG'?'-':k;
  if(S.input.length>=9) return;
  if(ch==='X'||ch==='Y'||ch==='Z'){ if(ch==='Y'&&S.type==='lathe')return; S.input=ch;return}
  S.input+=ch;
}
function caliper(){
  if(S.spindle){toast('先停主轴再测量!(SPINDLE STOP)');return}
  if(S.lastTurnD===null){toast('还没车出外圆,没有可量的地方');return}
  if(zp()<S.faceZ+0.5){toast('刀还挡着,先把 Z 往外退一点再量');return}
  S.measured=S.lastTurnD.toFixed(2);
  modal(`<h2>📏 游标卡尺读数</h2><p style="font-size:34px;text-align:center;margin:10px 0;font-family:ui-monospace,monospace;color:var(--amber)">${S.measured} mm</p>
   <p>这是刚车出来那一小段外圆的<b>直径</b>。记住这个数,待会儿要输入到机床里。</p><p>${chipHtml('caliper')}${chipHtml('diameter')}</p>
   <div class="btnrow"><button class="btn sec" id="mEn">🔊 Caliper</button><button class="btn" id="mOk">记住了</button></div>`);
  $('#mOk').onclick=closeModal;$('#mEn').onclick=()=>sayEn('Caliper. The diameter is '+S.measured.replace('.',' point ')+' millimeters.');
}
function bad(title,body,btn){sndBad();modal(`<h2>${title}</h2><p>${body}</p><div class="btnrow"><button class="btn" id="mOk">${btn||'再试一次'}</button></div>`);$('#mOk').onclick=closeModal}
function doMeasure(){
  const inp=S.input;
  if(!inp){toast('先输入,例如 Z0 或 X39.62');return}
  const ax=inp[0].toLowerCase(), val=parseFloat(inp.slice(1));
  if(!AXN[S.type].includes(ax)||isNaN(val)){toast('格式不对,例如 Z0 或 X39.62');S.input='';return}
  S.input='';
  if(S.type==='lathe') measureLathe(ax,val); else measureMill(ax,val);
}
function measureLathe(ax,val){
  if(ax==='z'){
    if(Math.abs(val)>1e-9){toast('Z 对刀时输入 Z0(端面就是零点)');return}
    const gap=zp()-S.faceZ;
    S.off.z=S.zm;
    if(Math.abs(gap)<=0.02){S.offOK.z=true;sndOk();S.msg='Z OFFSET SET';toast('Z 对刀完成 ✔',2000)}
    else{S.offOK.z=false;bad('Z 对刀不准',`你按 MEASURE 的时候,刀尖离工件端面还有 <b>${gap.toFixed(2)} mm</b>,机床把这个位置当成了 Z0,后面加工长度会全错。</p><p><b>怎么办:</b>开主轴,用手轮慢慢让刀尖碰到端面(出屑)后,退 X 再测一次。`)}
  }else{
    if(S.xCut===null||S.lastTurnD===null){S.offOK.x=false;bad('还没车外圆','X 对刀需要先让刀在转动的工件上车出一小段外圆,再量直径。','好的');return}
    const moved=Math.abs(S.xm-S.xCut)>0.002;
    S.off.x=S.xm-val;
    if(moved){S.offOK.x=false;bad('X 轴被动过了','车完外圆以后,你又动了 X 轴,刀尖已经不在刚才切的那个直径上了,所以记下的数就不准。</p><p><b>记住:</b>车完只能退 Z,不能动 X!重新车一段再测。','明白了')}
    else if(Math.abs(val-S.lastTurnD)>0.015){S.offOK.x=false;bad('读数对不上',`你输入的是 ${val},卡尺量出来的是 <b>${S.lastTurnD.toFixed(2)}</b>。输入必须和卡尺读数一致。`,'再输入一次')}
    else{S.offOK.x=true;sndOk();S.msg='X OFFSET SET';toast('X 对刀完成 ✔',2000)}
  }
}
function measureMill(ax,val){
  const truth=OFFS.mill[ax];
  if(ax==='z'){
    if(Math.abs(val)>1e-9){toast('Z 对刀时输入 Z0(工件上表面是零点)');return}
    const o=OFFS.mill, gap=ph('z')-hAt(S.xm-o.x,S.ym-o.y);
    S.off.z=S.zm;
    if(Math.abs(gap)<=0.02){S.offOK.z=true;sndOk();S.msg='Z OFFSET SET';toast('Z 对刀完成 ✔',2000)}
    else{S.offOK.z=false;bad('Z 对刀不准',`你按 MEASURE 的时候,刀尖离工件上表面还有 <b>${gap.toFixed(2)} mm</b>。机床把这个位置当成了 Z0,后面铣的深度会全错。</p><p><b>怎么办:</b>开主轴,用手轮让刀尖慢慢碰到上表面(出屑),再抬刀测一次。`)}
  }else{
    S.off[ax]=S[ax+'m']-val;
    const err=S.off[ax]-truth;
    if(Math.abs(err)<=0.03){S.offOK[ax]=true;sndOk();S.msg=ax.toUpperCase()+' OFFSET SET';toast(ax.toUpperCase()+' 对刀完成 ✔',2000)}
    else{S.offOK[ax]=false;bad(ax.toUpperCase()+' 对刀不准',`你输入的是 <b>${ax.toUpperCase()}${val}</b>,但刀具中心实际在 <b>${(val-err).toFixed(2)}</b>,差了 ${Math.abs(err).toFixed(2)} mm。</p><p><b>提示:</b>刀具碰到工件左边/前边时,刀心在边缘外侧一个刀具半径(Ø10 刀具半径是 5),所以输入 -5;碰到右边/后边时,输入 工件边长 + 5。刀要真的碰到边(出屑)再测。`)}
  }
}

/* ================= 仿真循环 ================= */
function sim(dt){
  if(S.power&&!S.booted&&T>=S.bootAt){
    S.booted=true;
    if(S.estop){S.alarm={code:'EMG',text:'EMERGENCY STOP 急停'};sndBad();}
    S.msg=S.estop?'':'READY';
  }
  if(!(S.power&&S.booted)) return;
  if(S.estop){S.jog=null;return}
  if(S.alarm) return;
  for(const a of AXN[S.type]){
    if(!S.homing[a]) continue;
    const tgt=HOMES[S.type][a], pos=S[a+'m'], d=tgt-pos;
    const stp=Math.min(Math.abs(d),SPEED_HOME*dt)*Math.sign(d);
    if(Math.abs(d)<1e-6||!moveAxis(a,stp)){ if(!S.alarm){S[a+'m']=tgt;} }
    if(S.alarm){S.homing[a]=false;continue}
    if(Math.abs(tgt-S[a+'m'])<1e-6){S[a+'m']=tgt;S.homing[a]=false;S.homed[a]=true;S.msg=a.toUpperCase()+' AXIS AT REFERENCE';sndOk()}
  }
  if(S.jog&&S.mode==='JOG'&&S.axis){
    const sp=SPEED_JOG*S.ovr/100*dt*(S.jog==='+'?1:-1);
    if(sp!==0) moveAxis(S.axis.toLowerCase(),sp);
  }
  runStep(dt);
}

