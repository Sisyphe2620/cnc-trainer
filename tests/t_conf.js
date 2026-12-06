const log=(...a)=>console.log('TLOG',...a);
function adv(n){for(let i=0;i<n;i++){T+=0.05;tick(0.05)}}
let nbad=0; const ok=(c,m)=>{log(c?'PASS':'FAIL',m); if(!c)nbad++};
startLevel('lathe-2','guide');closeModal();adv(2);lastCoachSig='';enterStep();adv(2);
const info=()=>{const st=activeStep(); if(st&&st.t==='info'){ if($('#exOk')) $('#exOk').click(); else {G.idx++;enterStep()} adv(2)}};
info();
press('m-JOG');adv(15);
ok(activeStep().confirm,'ovr step has confirm');
ok($('#cOk').style.display!=='none','ok btn visible on ovr step');
// wrong confirm
confirmStep();ok(/不对/.test($('#cFail').textContent),'fail msg: '+$('#cFail').textContent);
const i0=G.idx;ok(activeStep().confirm,'still on ovr step');
for(let i=0;i<5;i++){press('ovr-');adv(3)}
adv(30);ok(G.idx===i0,'no auto advance when value reached');
confirmStep();adv(2);ok(G.idx===i0+1,'advanced after confirm');
ok($('#cOk').style.display==='none','ok btn hidden on non-value step (axis select)');
press('ax-X');adv(30);ok(G.idx===i0+2,'axis select auto-advances: '+G.idx);
startHold('jog-');let k=0;while(k++<900&&!(S.xm<=138))adv(1);
confirmStep();ok(/松手/.test($('#cFail').textContent),'fail while still pressing: '+$('#cFail').textContent);
endHold();adv(15);confirmStep();adv(2);ok(G.idx===i0+3,'confirm after release passes');
// free mode goals
startLevel('lathe-1','free');closeModal();adv(2);
ok($('#goals').style.display==='block','goals bar visible in free');
log($('#gCur').textContent);
press('power');adv(40);press('estop');press('reset');adv(5);
log($('#gCur').textContent);ok(/4\/8/.test($('#gCur').textContent),'3 goals done -> 4/8');
$('#gTog').click();adv(2);ok($('#gList').style.display==='block'&&$('#gList').children.length===8,'list expanded 8 rows');
setMode('guide');adv(3);ok($('#goals').style.display==='none','goals hidden in guide');
log('RESULT nbad='+nbad);document.body.setAttribute('data-done','1');
