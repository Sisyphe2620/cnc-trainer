const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('mill.html','utf8');
const nodes={},document={body:{classList:{toggle(){}}},getElementById(id){assert(html.includes('id="'+id+'"'));return nodes[id]??={setAttribute(){},classList:{toggle(){}},style:{},options:[],selectedIndex:0}},querySelectorAll(){return []},addEventListener(){},querySelector(){return null}};
vm.runInNewContext(fs.readFileSync('ngc.js','utf8')+'\n'+fs.readFileSync('english.js','utf8')+'\n'+fs.readFileSync('course.js','utf8')+'\n'+html.split('<script>')[1].split('</script>')[0]+
`
function go(i,solo=true){preferences[i]=!solo;$('mode').selectedIndex=i;reset();COURSE.begin()}
function drain(){let n=0;while(s.path.length&&!s.hold&&n++<9000)travel(.04);assert(n<9000);render()}
function seq(...keys){keys.forEach(k=>{press(k);drain()})}
const id=x=>COURSE.LESSONS.findIndex(l=>l.id===x);
// 每一课都能照提示走完，两种模式都不出错
for(let i=0;i<COURSE.LESSONS.length;i++)for(const solo of [false,true]){
 go(i,solo);press('OK');assert.equal(s.step,0,'第一步不能直接通过 '+i);reset();COURSE.begin();
 let n=0;for(;n<9000&&!s.done;n++){
  const [k]=COURSE.advice();if(!k){travel(.04);continue}
  press(k)
 }
 assert(s.done,COURSE.LESSONS[i].id+' '+s.step+' '+notice);assert(passed[COURSE.LESSONS[i].id][solo?'free':'guide']);assert.equal(errors.length,0,errors.join());
}
// 选择题只有一个正确答案
for(const l of COURSE.LESSONS)for(const x of l.steps){assert(x.zh&&x.why&&x.say&&x.goal,l.id+' '+x.zh);if(x.opts)assert.equal(x.opts.filter(o=>!o[1]).length,1,x.zh);if(x.items)assert.deepEqual([...x.show].sort(),x.items.map((_,i)=>i))}
// 说明、题目、选项、总结都要有英文；显示的英文里不能留下语音写法
for(const l of COURSE.LESSONS){
 for(const z of [...l.sum,...l.steps.flatMap(x=>[x.ask,...(x.opts||[]).map(o=>o[0]),...(x.items||[])]).filter(Boolean)])assert(z in ENGLISH,'缺英文 '+z);
 for(const t of [l.say,...l.steps.map(x=>x.say)])assert(!/ [GTMSXYZF] \d| point (zero|one|two|nine)|[GTMXYH] zero/.test(written(t)),written(t));
}
// 点错时的提示都要有英文
for(const l of COURSE.LESSONS)for(const x of l.steps)for(const o of x.opts||[])if(o[1])assert(wrongEn(o[1]),'缺英文 '+o[1]);
{let seed=7;const rnd=n=>(seed=seed*1103515245+12345&0x7fffffff)%n,keys=[...'STMGXYZ0135.-↑↓←→',...['MDI','INSERT','START','RESET','OFFSET','F1','F4','ENTER','ORIGIN','Y','N','ZERO','HANDLE','INC1000','INC100','X+','Y+','Z+','Z−','X−','STOP','CW','MEM','PROG','DIR','SELECT','SBK','TOOL RELEASE','PICK0','PICK1','PICK2','TOOL OFFSET MEASURE','NEXT TOOL','左侧','前侧','@top','@q0','@q1','@q2','@s0','@s2','@meas','@wait','HOLD','E-STOP','GRAPHICS','retry']];
 const miss=new Set();
 for(let i=0;i<COURSE.LESSONS.length;i++)for(let n=0;n<40;n++){
  go(i);const depth=rnd(COURSE.LESSONS[i].steps.length);
  for(let j=0;j<3000&&s.step<depth&&!s.done;j++){const [k]=COURSE.advice();if(!k){travel(.1);continue}press(k)}
  for(let j=0;j<25&&!s.done;j++){press(keys[rnd(keys.length)]);if(notice.startsWith('⚠ ')&&!wrongEn(notice.slice(2)))miss.add(notice);for(let q=0;q<6;q++)travel(.1);
   press('OK');if(s.verdict?.[0]==='bad'&&!wrongEn(s.verdict[1]))miss.add(s.verdict[1])}
 }
 assert.deepEqual([...miss],[],'缺英文');
}
// 分中棒：选错刀、转速太快、过头、顶弯
go(id('edge'));seq('PICK0','TOOL RELEASE','OK');assert.equal(s.step,0);seq('左侧');assert(notice.includes('分中棒'));
seq('PICK2','TOOL RELEASE','OK','MDI',...'S5000M03','INSERT','START','OK');assert.equal(s.step,1);
seq('STOP','MDI',...'S600M03','INSERT','START','OK','左侧','HANDLE','INC100');for(let i=0;i<21;i++)seq('X+');assert.equal(s.gap,-100);seq('OK');assert.equal(s.step,2);
for(let i=0;i<12;i++)seq('X+');assert(s.alarm);
// 自己练：一口气做完再点一次确定，按过程判断，不按最后的状态判断
const jog=(k,n)=>{for(let i=0;i<n;i++)seq(k)},spin=()=>seq('MDI',...'S600M03','INSERT','START');
const edgeRun=({over=0,radius=true,stopped=false,rpm='S600M03'}={})=>{
 go(id('edge'));seq('PICK2','TOOL RELEASE','MDI',...rpm,'INSERT','START');
 if(stopped)seq('STOP');
 seq('左侧','HANDLE','INC100');jog('X+',19);seq('INC10');jog('X+',10+over);
 for(let i=0;i<6&&(s.page!=='WORK'||s.tabFocus);i++)seq(!s.tabFocus?'OFFSET':s.page!=='WORK'?'→':'↓');assert(s.page==='WORK'&&!s.tabFocus,JSON.stringify([s.page,s.tabFocus,s.alarm,s.gap,notice]));
 seq('ZERO');if(radius)seq('←','5','ENTER','→');
 if(stopped)spin();
 seq('前侧','HANDLE','INC100');jog('Y+',19);seq('INC10');jog('Y+',10);
 if(s.page!=='WORK')seq('OFFSET');seq('ZERO','←','5','ENTER');
 seq('HANDLE','INC1000');jog('Z+',45);seq('STOP','MDI',...'G00X0Y0','INSERT','START');
};
edgeRun();assert.equal(s.step,0);assert.equal(s.hit,8,JSON.stringify([s.hit,s.slip,s.work[54]]));seq('OK');assert(s.done);assert.equal(s.verdict[0],'ok');
edgeRun({over:5});seq('OK');assert.equal(s.step,2);assert(s.verdict[0]==='bad'&&s.verdict[1].startsWith('过头了')&&s.verdict[2].includes('第 3 步'),JSON.stringify(s.verdict));
seq('retry');assert.equal(s.step,2);assert(s.rpm===600&&!s.work[54][0]);
edgeRun({radius:false});seq('OK');assert.equal(s.step,3);assert(s.verdict[1].includes('还差半径'),JSON.stringify(s.verdict));
edgeRun({stopped:true});seq('OK');assert.equal(s.step,2);assert(s.verdict[1].includes('没有转'),JSON.stringify(s.verdict));
edgeRun({rpm:'S5000M03'});seq('OK');assert.equal(s.step,1);assert(s.verdict[1].includes('太快'),JSON.stringify(s.verdict));
// 只改错的那一步：后面做对的不用重做
edgeRun({radius:false});seq('OK');for(let i=0;i<6&&(s.page!=='WORK'||s.tabFocus);i++)seq(!s.tabFocus?'OFFSET':s.page!=='WORK'?'→':'↓');seq('←','←','5','ENTER','OK');assert(s.step>=7,JSON.stringify([s.step,s.hit,s.verdict,s.work[54]]));
// 退一步以后，记录也跟着退
go(id('edge'));seq('PICK2','TOOL RELEASE');assert.equal(s.hit,1);seq('undo');assert(!s.hit);seq('OK');assert.equal(s.step,0);
// 刚才转过又停了，照样算这一步做到
go(id('edge'));seq('PICK2','TOOL RELEASE');spin();seq('STOP','OK');assert.equal(s.step,2);
// 每一课：能连着做的都连着做，不点确定，最后才点；一次都不能误判
const oks={};
for(let i=0;i<COURSE.LESSONS.length;i++){
 const L=COURSE.LESSONS[i].steps;go(i);let n=0,ok=0;
 for(;n<9000&&!s.done;n++){
  if(s.path.length&&!s.hold&&!L[s.hit||0]?.scene&&!(L[s.hit||0]?.tip()[0]==='HOLD')){travel(.04);continue}
  const at=Math.max(s.hit||0,s.step),x=L[at],y=L[at+1],stay=!x||(x.quiz||x.items||x.dial||x.after||x.scene)&&at>s.step;
  let k='OK';
  if(!stay){k=x.tip()[0];if(!x.check()){const wall=!y||y.quiz||y.items||y.dial||y.after||y.scene;k=wall||x.dial||x.after?'OK':y.tip()[0]}}
  if(!k){travel(.04);continue}
  if(k==='OK')ok++;press(k);assert(s.verdict?.[0]!=='bad',COURSE.LESSONS[i].id+' '+at+' '+s.verdict);
 }
 assert(s.done,COURSE.LESSONS[i].id+' 卡在 '+s.step+'/'+s.hit+' '+notice);oks[COURSE.LESSONS[i].id]=ok+'/'+L.length
}
console.log('连着做时点确定的次数',JSON.stringify(oks));
// 量刀长：两把刀都量完再点一次确定
go(id('length'));
const measure=n=>{seq('@top','HANDLE','INC100');while(s.gap>200)seq('Z−');seq('INC10');while(s.gap>80)seq('Z−');for(let i=0;i<9&&(s.page!=='TOOL'||s.tabFocus||s.t!==n-1);i++)seq(s.page!=='TOOL'?'OFFSET':'↓');seq('TOOL OFFSET MEASURE')};
measure(1);seq('NEXT TOOL');measure(2);assert.equal(s.step,0);assert.equal(s.tn,2);seq('OK');assert.equal(s.step,5,JSON.stringify([s.hit,s.slip,s.tools,s.verdict]));assert.equal(s.verdict[0],'ok');
// U 盘课：每种做错都要认得出来
const usb=()=>{go(id('usb'));seq('@usb','DIR')},toUSB=()=>seq('→','→','↓');
go(id('usb'));seq('DIR','→','→','→');assert(s.usb.tab==='Net Share');assert(!COURSE.usbPage(g=>'O'+g).includes('>USB<'));
usb();toUSB();assert(s.usb.tab==='USB'&&s.usb.list);seq('F2','ENTER','OK');assert(s.verdict[0]==='ok');seq('OK');assert(s.verdict[1].startsWith('复制错了'));
usb();toUSB();seq('↓','F2','ENTER');assert(notice.includes('.nc'));assert.equal(s.usb.mem.length,3);
usb();toUSB();seq('↓','↓','F2','↓','ENTER','OK','OK');assert(s.verdict[1].includes('User Data'));
usb();toUSB();seq('↓','↓','F2','ENTER','SELECT','OK','OK');assert(s.verdict[1].startsWith('选中的是 U 盘'),JSON.stringify(s.verdict));seq('@usb');assert(!s.program);
usb();toUSB();seq('↓','↓','F2','ENTER','↑','↑','↑','←','←','↓','SELECT');assert(s.program===54&&s.usb.src==='Memory',JSON.stringify([s.usb,s.program]));
seq('@q1','@usb');assert(s.program===54);seq('START');assert(!s.path.length);
// 刀长不对、刀不对，启动时拦住
go(id('prog'));seq('DIR','SELECT','OK');seq(COURSE.step().tip()[0],'OK','MEM','PROG','START');assert(notice.includes('刀长'),notice);assert(!s.line);
// 改刀长：F1 覆盖和 ORIGIN 清零再累加，两种都要通过；提示会跟着走
const N='-174.62',fix=solo=>{go(id('prog'),solo);while(s.step<2){const [k]=COURSE.advice();press(k)}seq('OFFSET');if(s.tabFocus)seq('↓');assert(s.page==='TOOL'&&s.tools[0][0]===-147620)};
for(const solo of [true,false]){
 fix(solo);seq(...N,'F1','OK');assert.equal(s.step,3);
 fix(solo);seq('ORIGIN');assert($('screen').innerHTML.includes('Clear Cell'));seq('ENTER','Y');assert.equal(s.tools[0][0],0);seq(...N,'ENTER','OK');assert.equal(s.step,3);
 fix(solo);seq('ORIGIN','↓');for(let i=0;i<20&&s.step<3;i++)seq(COURSE.advice()[0]);assert.equal(s.step,3);
}
fix();seq('ORIGIN','ENTER','N');assert(!s.clr&&s.tools[0][0]===-147620);seq('ORIGIN','CAN');assert(!s.clr);
seq(...N,'ENTER','OK');assert(s.verdict[1].startsWith('没有清零'));seq('ORIGIN','ENTER','Y','OK');assert(s.verdict[1].startsWith('已经清零'));
fix();s.tools[0][1]=-20;s.tools[1]=[5,6];seq('ORIGIN','↓','ENTER','Y');assert.deepEqual(copy(s.tools.slice(0,2)),[[0,-20],[0,6]]);seq('ORIGIN','↓','↓','↓','ENTER','Y');assert(s.tools.every(v=>!v[0]&&!v[1]));
// 量首件自己练：每次换一个数，每个数都能做完；补错、不答题就往下做都要当场指出来
{const seen=new Set(),rand=Math.random;let prev=50;
 for(let n=0;n<13;n++)for(const r of [0,.4,.9]){
  Math.random=()=>{const v=n/13+.001;Math.random=()=>{Math.random=rand;return r};return v};
  go(id('wear'));Math.random=rand;const d=s.diff;seen.add(d);assert(d>=30&&d<=150&&d!==prev);prev=d;
  assert.equal(s.depth,3000-d);
  const q=COURSE.LESSONS[id('wear')].steps[1],W='-'+(d/1000).toFixed(2);
  assert.equal(q.opts.filter(o=>!o[1]).length,1);assert.equal(q.opts.find(o=>!o[1])[0],W);assert(q.opts.every(o=>!o[1]||wrongEn(o[1])));
  assert(!/point|minus/.test(written(q.say)),written(q.say));
  seq('@meas','OFFSET');assert(notice.includes('先点「确定」')&&s.page==='PROG',notice);
  seq('OK','OFFSET');assert(notice.includes('先答第 2 步')&&s.page==='PROG',notice);
  seq('@q'+q.opts.findIndex(o=>o[1]),'START');assert(notice.includes('先答第 2 步')&&!s.line);
  seq('@q'+q.opts.findIndex(o=>!o[1]),'OK');assert.equal(s.step,2);
  for(let i=0;i<9&&(s.page!=='TOOL'||s.tabFocus||s.w!==1);i++)seq(s.page!=='TOOL'?'OFFSET':s.tabFocus?'↓':'→');
  seq(...W,'ENTER');assert.equal(s.tools[0][1],-d);seq('MEM','PROG');if(s.sbk)seq('SBK');seq('START','@meas');
  assert.equal(s.meas,3000);seq('OK');assert(s.done,JSON.stringify([s.step,s.hit,s.verdict,notice]))
 }
 assert(seen.size>=12);go(id('wear'),false);assert.equal(s.diff,50)
}
// 急停、暂停
go(id('batch'));press('START');assert(notice.includes('先答第 1 步')&&!s.path.length);while(s.step<1)press(COURSE.advice()[0]);press('START');travel(.1);assert(s.path.length);press('HOLD');const pos=copy(s.p);travel(1);assert.deepEqual(s.p,pos);press('START');drain();assert(s.ran);assert(!s.rpm&&!s.cool);
press('START');travel(.1);press('E-STOP');const frozen=copy(s.p);press('START');travel(.2);assert(s.emergency);assert.deepEqual(s.p,frozen);seq('E-STOP','RESET');assert(!s.alarm);
// 报警原因没解决，RESET 清不掉
go(id('alarm'));seq('RESET');assert(s.alarm);seq('@air','RESET');assert(!s.alarm);
assert.equal(viewportHeight(80,800),145);assert.equal(viewportHeight(900,800),600);
const memory=new Map(),localStore={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
globalThis.localStorage=localStore;globalThis.innerHeight=768;globalThis.window={addEventListener(){}};
const grip=$('grip'),canvas={clientHeight:260,style:{}};grip.setPointerCapture=()=>{};
bindView(canvas);
function drag(from,to){grip.onpointerdown({clientY:from});grip.onpointermove({clientY:to});grip.onpointerup({clientY:to})}
drag(40,180);assert.equal(canvas.style.height,'400px');
canvas.style.height='';bindView(canvas);assert.equal(canvas.style.height,'400px');
drag(45,45);drag(45,45);assert.equal(canvas.style.height,'');
$('projection').onclick();assert(!perspective);$('projection').onclick();assert(perspective);
for(const [width,height] of [[1024,768],[1180,820],[1366,1024]]){
 const available=width-32,left=.42*available,right=.58*available;
 assert(left+right<=available+1);assert(right>495);assert(left>390);
 assert(viewportHeight(9999,height)<=height*.75);
}
let verts=0;
const gl=new Proxy({bufferData(_,data){assert.equal(data.length%21,0);assert(data.every(Number.isFinite));verts=data.length/7},drawArrays(_,start,n){assert.equal(verts,n);assert(n>100)}},{get:(o,k)=>o[k]||(()=>true)});
globalThis.devicePixelRatio=2;
const draw=createScene({clientWidth:460,clientHeight:310,getContext:()=>gl});draw(.05);perspective=false;draw(.05);
console.log('passed')
`,{document,assert,console,html})

const intro=fs.readFileSync('haas-intro.html','utf8');
const script=fs.readFileSync('ngc.js','utf8')+'\n'+intro.split('<script>')[1].split('</script>')[0];
const list=h=>[...h.matchAll(/<button [^>]*data-key="([^"]+)"([^>]*)>([^<]*)/g)].map(([,key,attrs,textContent])=>({dataset:{key,label:attrs.match(/data-label="([^"]+)"/)?.[1]},textContent,classList:{toggle(){}}}));
const btns=list(intro);
assert.equal(btns.length,137);
assert.deepEqual(btns.map(b=>b.dataset.key),list(html.split('id="pendant"')[1]).slice(0,137).map(b=>b.dataset.key));
for(const lesson of ['keys','menus'])for(const practice of ['guide','solo']){
 const els={};
 const doc={querySelector:s=>els[s]??={style:{},classList:{toggle(){}}},querySelectorAll:s=>s==='.machine button'?btns:[]};
 vm.runInNewContext(script+`
 for(let j=0;j<tasks.length;j++){
  if(menus){
   const original=JSON.stringify(n);
   press('MESSAGE');$('#undo').onclick();assert.equal(JSON.stringify(n),original);
   press('SETTINGS');press('↑');press('→');press('↓');
  }
  for(let i=0;i<25&&!done;i++){
   const k=nextKey(),button=buttons.find(b=>b.dataset.key===k);
   assert(button,k);button.onclick()
  }
  assert(done,JSON.stringify([q,n]));
  if(j<tasks.length-1)$('#next').onclick()
 }
 start(0);press('DIAG');press('↑');press('→');press('↓');
 assert.equal(read(n).sub,'System');assert.equal(n.d,2);
 press('CURRENT');press('↑');press('↑');for(let i=0;i<4;i++)press('→');
 press('↓');press('→');press('→');press('↓');
 assert.equal(read(n).sub,'Tool Usage');assert.equal(n.d,2);
 `,{window:{},localStorage:{getItem(){},setItem(){}},setTimeout(){},clearTimeout(){},document:doc,location:{search:'?lesson='+lesson+'&practice='+practice},URLSearchParams,assert});
}
console.log('Panel and menu lessons passed')
