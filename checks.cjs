const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('mill.html','utf8');
const nodes={},document={getElementById(id){assert(html.includes('id="'+id+'"'));return nodes[id]??={setAttribute(){},classList:{toggle(){}},style:{},options:[],selectedIndex:0}},querySelectorAll(){return []},addEventListener(){},querySelector(){return null}};
vm.runInNewContext(fs.readFileSync('ngc.js','utf8')+'\n'+html.split('<script>')[1].split('</script>')[0]+
`
function go(i){preferences[i]=false;$('mode').selectedIndex=i;reset()}
function drain(){let n=0;while(s.path.length&&n++<5000)travel(.04);assert(n<5000);render()}
function seq(...keys){keys.forEach(k=>{press(k);drain()})}
go(0);seq('左侧','X+','X+','OFFSET','F4','↓','ZERO');assert(!row(55)[0]);seq('↑','ZERO','←','5','ENTER');assert.equal(row(54)[0],-420000);press('undo');assert.equal(row(54)[0],-425000);press('ENTER');seq('前侧','Y+','retry');assert.equal(s.face,0);assert.equal(row(54)[0],-420000);
go(3);seq('OFFSET','F4','↓','↓',...'-270','F1',...'-210','→','F1','→',...'-300','F1','F4',...'125.4','F1','→',...'-0.02','F1','DIR','↓','↓','SELECT','MEM','SBK','START','START','START','START');
assert(!s.done);assert(report.includes('-10.000'));
go(3);seq('OFFSET','F4');for(let i=0;i<6;i++)seq(String(i+1),'F1','↓');groups.forEach((g,i)=>assert.equal(row(g)[0],(i+1)*1000));
assert.equal(viewportHeight(80,800),145);assert.equal(viewportHeight(900,800),600);
function projected(z){const p=cameraPoint(30,0,z,460,350,6);return p[0]/p[3]}
assert(projected(-25)>projected(25));perspective=false;assert.equal(projected(-25),projected(25));perspective=true;
go(4);seq('DIR','SELECT','MEM');press('START');travel(.1);
assert(s.path.length);press('HOLD');const pos=copy(s.p);travel(1);assert.deepEqual(s.p,pos);press('START');drain();assert(s.done,notice);assert.equal(s.depth,3000);assert.equal(s.length,40000);assert(!s.rpm&&!s.cool);
go(0);press('左侧');travel(.2);press('E-STOP');const frozen=copy(s.p);press('RESET');press('START');travel(.2);assert(s.emergency);assert.deepEqual(s.p,frozen);seq('E-STOP','RESET','左侧','X+','X+');assert.equal(s.gap,0);press('X+');assert(s.alarm);assert.equal(local()[0],-5000);
go(0);seq('HANDLE','MP','INC100','MM');assert.equal(local()[0],29910);seq('REF','Z+','X+','Y+');assert.deepEqual(s.p,[0,0,0]);seq('JOG','Z+');assert(s.alarm);
go(4);seq('DIR','SELECT','MEM','SBK');for(let i=0;i<9;i++)seq('START');assert(s.done,notice);
go(0);seq('MDI',...'G55','INSERT','START');assert.equal(s.active,55);const start=copy(s.p);
seq(...'G91','INSERT','START',...'G01X1.5Y-2F200','INSERT','START');assert.deepEqual(s.p,[start[0]+1500,start[1]-2000,start[2]]);
seq(...'G01X2X3','INSERT');assert(errors.length);assert(!s.mdi);
go(0);$('demo').onclick();s.rapid=25;drain();assert(s.done);assert.equal(s.length,40000);
go(0);press('顶面');travel(.1);press('HOLD');assert(s.hold);press('RESET');assert(!s.path.length);
go(4);$('demo').onclick();while(s.line<4)travel(.05);s.feed=0;const stopped=copy(s.p);travel(.04);assert.deepEqual(s.p,stopped);s.feed=50;drain();assert(s.done);
for(let i=0;i<5;i++){
 for(const isGuided of [true,false]){
  go(i);setTraining(isGuided);
  assert.equal(!!$('tip').textContent,isGuided);
  for(let j=0;j<150&&!s.done;j++){
   if(!isGuided){assert(!$('tip').textContent);press('hint')}
   const key=advice()[0];assert($('tip').textContent.startsWith((names[key]||key)+' · '));
   assert(key==='START'||html.includes('data-key="'+key+'"')||['pad','station','modes','move','aux','functions','display','digits','cursor','mpg'].some(id=>$(id).innerHTML?.includes('data-key="'+key+'"')),key);
   seq(key)
  }
  assert(s.done,notice);assert(passed[(isGuided?'guide':'free')+i]);assert.equal(errors.length,0);
  assert.equal(hints===0,isGuided)
 }
}
go(0);seq('左侧','X+');const saved=copy(s);
$('guideMode').onclick();assert.deepEqual(saved,s);assert($('tip').textContent);
$('freeMode').onclick();assert.deepEqual(saved,s);assert(!$('tip').textContent);
go(4);const beforeDemo=copy(passed);$('demo').onclick();drain();assert.deepEqual(beforeDemo,passed);
go(0);seq('POS','→','→');assert.equal(s.tab,2);assert($('screen').innerHTML.includes('active">Machine'));
seq('CURRENT','↑','↑','→','→','→','→','↓','↓');assert($('screen').innerHTML.includes('T1'));
seq('OFF');const lock=copy(s.p);seq('X+');assert.deepEqual(s.p,lock);seq('ON','HANDLE','INC1','X+');assert.equal(s.p[0],lock[0]+1);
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
 const doc={querySelector:s=>els[s]??={style:{}},querySelectorAll:s=>s==='.machine button'?btns:[]};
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
 `,{document:doc,location:{search:'?lesson='+lesson+'&practice='+practice},URLSearchParams,assert});
}
console.log('Panel and menu lessons passed')
