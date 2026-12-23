const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('mill.html','utf8');
const nodes={},document={getElementById(id){assert(html.includes('id="'+id+'"'));return nodes[id]??={setAttribute(){},classList:{toggle(){}},style:{},options:[],selectedIndex:0}},querySelectorAll(){return []},addEventListener(){},querySelector(){return null}};
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+
`
function go(i){preferences[i]=false;$('mode').selectedIndex=i;reset()}
function drain(){let n=0;while(s.path.length&&n++<5000)travel(.04);assert(n<5000);render()}
function seq(...keys){keys.forEach(k=>{press(k);drain()})}
function run(g){seq('EDIT','PROG','EDIT',...prog(g),'O SRH','MEM','SBK','START','START','START','START')}
for(let i=0;i<3;i++){
 go(i);
 for(let j=0;j<100&&!s.done;j++){
 press('hint');const k=advice()[0];assert(['pad','station','modes','move','aux','soft','run'].some(id=>$(id).innerHTML.includes('data-key="'+k+'"')),k);seq(k)
 }
 assert(s.done,notice);assert.equal(errors.length,0);assert.equal(s.active,target());assert.deepEqual(row(54),origin(54))
}
go(0);seq('左侧','X+','X+','OFS/SET','WORK','X','-','5','↓','MEASUR');assert(!row(55)[0]);seq('↑','MEASUR');assert.equal(row(54)[0],-420000);press('undo');assert.equal(row(54)[0],0);press('MEASUR');seq('前侧','Y+','retry');assert.equal(s.face,0);assert.equal(row(54)[0],-420000);
function exam(x){
go(3);seq('OFS/SET','WORK','↓','↓','左侧','X+','X+','X',...x,'MEASUR','前侧','Y+','Y+','→','Y','-','5','MEASUR','顶面','Z−','Z−','→','Z','0','MEASUR','OFFSET',...'125.400','INPUT','WEAR',...'-0.020','INPUT');assert.equal(s.active,54);run(56)}
exam('5');assert(!s.done);assert(report.includes('-10.000'));exam('-5');assert(s.done);assert.equal(hints,0);
go(3);for(let i=0;i<6;i++){seq('OFS/SET','WORK','左侧','X+','X+','X',String(i),'MEASUR','↓')}
groups.forEach((g,i)=>assert.equal(row(g)[0],-265000-i*1000));
go(4);seq('EDIT','PROG',...'O1054','O SRH','MEM');press('START');travel(.1);
assert(s.path.length);press('HOLD');const pos=copy(s.p);travel(1);assert.deepEqual(s.p,pos);press('START');drain();assert(s.done,notice);assert.equal(s.depth,3000);assert.equal(s.length,40000);assert(!s.rpm&&!s.cool);
go(0);press('左侧');travel(.2);press('E-STOP');const frozen=copy(s.p);press('RESET');press('START');travel(.2);assert(s.emergency);assert.deepEqual(s.p,frozen);seq('E-STOP','RESET','左侧','X+','X+');assert.equal(s.gap,0);press('X+');assert(s.alarm);assert.equal(local()[0],-5000);
go(0);seq('HANDLE','MPG+','STEP','MPG−');assert.equal(local()[0],29910);seq('REF','Z+','X+','Y+');assert.deepEqual(s.p,[0,0,0]);seq('JOG','Z+');assert(s.alarm);
go(4);seq('EDIT','PROG',...'O1054','O SRH','MEM','SBK');for(let i=0;i<9;i++)seq('START');assert(s.done,notice);
go(0);seq('MDI',...'G55','INPUT','START');assert.equal(s.active,55);const start=copy(s.p);
seq(...'G91','INPUT','START',...'G01X1.5Y-2F200','INPUT','START');assert.deepEqual(s.p,[start[0]+1500,start[1]-2000,start[2]]);
seq(...'G01X2X3','INPUT');assert(errors.length);assert(!s.mdi);
go(0);$('demo').onclick();s.rapid=25;drain();assert(s.done);assert.equal(s.length,40000);
go(0);press('顶面');travel(.1);press('HOLD');assert(s.hold);press('RESET');assert(!s.path.length);
go(4);$('demo').onclick();while(s.line<4)travel(.05);s.feed=0;const stopped=copy(s.p);travel(.04);assert.deepEqual(s.p,stopped);s.feed=50;drain();assert(s.done);
for(let i=0;i<5;i++){
 for(const isGuided of [true,false]){
  go(i);setTraining(isGuided);
  assert.equal(!!$('tip').textContent,isGuided);
  for(let j=0;j<110&&!s.done;j++){
   if(!isGuided){assert(!$('tip').textContent);press('hint')}
   const key=advice()[0];assert($('tip').textContent.startsWith(key+' · '));
   assert(['pad','station','modes','move','aux','soft','run'].some(id=>$(id).innerHTML.includes('data-key="'+key+'"')),key);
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
console.log('passed')
`,{document,assert,console})
