const fs=require('fs'),assert=require('assert'),vm=require('vm');
const html=fs.readFileSync('mill.html','utf8');
const nodes={},document={getElementById(id){assert(html.includes('id="'+id+'"'));return nodes[id]??={style:{},options:[],selectedIndex:0}},querySelectorAll(){return []},addEventListener(){},querySelector(){return null}};
vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+
`
function go(i){$('mode').selectedIndex=i;reset()}
function seq(...keys){keys.forEach(press)}
function run(g){seq('PROG','EDIT',...prog(g),'O SRH','MEM','SBK','START','START','START','START')}
for(let i=0;i<3;i++){
 go(i);
 for(let j=0;j<100&&!s.done;j++){
 press('hint');const k=advice()[0];assert(['pad','station','soft','run'].some(id=>$(id).innerHTML.includes('data-key="'+k+'"')),k);press(k)
 }
 assert(s.done,notice);assert.equal(errors.length,0);assert.equal(s.active,target());assert.deepEqual(row(54),origin(54))
}
go(0);seq('左侧','X+','X+','OFS/SET','WORK','X','-','5','↓','MEASUR');assert(!row(55)[0]);seq('↑','MEASUR');assert.equal(row(54)[0],-420000);press('undo');assert.equal(row(54)[0],0);press('MEASUR');seq('前侧','Y+','retry');assert.equal(s.face,0);assert.equal(row(54)[0],-420000);
function exam(x){
go(3);seq('OFS/SET','WORK','↓','↓','左侧','X+','X+','X',...x,'MEASUR','前侧','Y+','Y+','→','Y','-','5','MEASUR','顶面','Z−','Z−','→','Z','0','MEASUR','OFFSET',...'125.400','INPUT','WEAR',...'-0.020','INPUT');assert.equal(s.active,54);run(56)}
exam('5');assert(!s.done);assert(report.includes('-10.000'));exam('-5');assert(s.done);assert.equal(hints,0);
go(3);for(let i=0;i<6;i++){seq('OFS/SET','WORK','左侧','X+','X+','X',String(i),'MEASUR','↓')}
groups.forEach((g,i)=>assert.equal(row(g)[0],-265000-i*1000));
console.log('passed')
`,{document,assert,console})
