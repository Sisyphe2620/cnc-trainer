const log=(...a)=>console.log('TLOG',...a);
function adv(n){for(let i=0;i<n;i++){T+=0.05;tick(0.05);const a=G.mode==='guide'&&activeStep();if(a&&needOk(a)&&a.check())confirmStep()}}
let FAILS=0;
function P(id){ if(!gate(id)){log('  GATE BLOCKED',id,'at step',G.idx,'|',(activeStep()&&String(stepText(activeStep())).replace(/<[^>]+>/g,'').slice(0,50))); FAILS++; return false} press(id); adv(12); return true }
function hold(id,pred,max){ if(!gate(id)){log('  GATE BLOCKED',id,'step',G.idx);FAILS++;return} startHold(id); let k=0; while(k++<(max||800)&&!pred()) adv(1); endHold(); adv(12); if(k>=(max||800)){log('  HOLD TIMEOUT',id);FAILS++} }
function wheel(dir,pred,max,id){ if(!gate('wheel')){log('  GATE BLOCKED wheel step',G.idx,activeStep()&&String(stepText(activeStep())).slice(0,40));FAILS++;return} let k=0; while(k++<(max||1500)&&!pred()){ pulse(dir); adv(1);} adv(12); if(k>=(max||1500)){log('  WHEEL TIMEOUT');FAILS++} }
function nxt(){ if(!$('#cNext').offsetParent&&activeStep()&&activeStep().t!=='info') return; G.idx++; enterStep(); adv(2) }
function info(){ const st=activeStep(); if(st&&st.t==='info'){ if($('#exOk')) $('#exOk').click(); else {G.idx++;enterStep()} adv(2)} }
function typeStr(s){ for(const ch of s){ const id='k-'+(ch==='.'?'DOT':ch==='-'?'NEG':ch); P(id) } }
function state(tag){ log(tag,'idx',G.idx,'/',LV.steps.length,'done',!!LV.done(),'alarm',S.alarm&&S.alarm.text,'modal',$('#ov').classList.contains('show')&&$('#ovCard').innerText.slice(0,18).replace(/\n/g,' ')) }
function finish(key){ adv(40); const fin=$('#ov').classList.contains('show')&&/完成/.test($('#ovCard').innerText); log('RESULT',key,'steps',G.idx,'/',LV.steps.length,'levelDone modal:',fin,'doneLv',!!doneLv[key],'fails',FAILS); closeModal(); }
function begin(key){ FAILS=0; startLevel(key,'guide'); closeModal(); adv(2); lastCoachSig=''; enterStep(); adv(2); }
try{
 /* lathe-1 */
 begin('lathe-1'); info();info();
 P('power');adv(40);P('estop');P('reset');P('m-REF');P('ax-X');hold('jog+',()=>S.homed.x);P('ax-Z');hold('jog+',()=>S.homed.z);adv(15);finish('lathe-1');
 /* lathe-2 */
 begin('lathe-2'); info();
 P('m-JOG');for(let i=0;i<5;i++)P('ovr-');P('ax-X');hold('jog-',()=>S.xm<=138);P('ax-Z');hold('jog-',()=>S.zm<=334);
 P('m-HANDLE');P('st-100');wheel(-1,()=>S.zm<=327.9);P('st-10');wheel(-1,()=>S.zm<=326.5+0.001);
 if(S.zm<326.495) wheel(1,()=>S.zm>=326.495); 
 adv(15);finish('lathe-2');
 /* lathe-3 */
 begin('lathe-3'); info();info();
 P('m-HANDLE');P('ax-Z');P('sp-cw');P('st-100');wheel(-1,()=>zp()-S.faceZ<1);P('st-10');wheel(-1,()=>S.contact,600);
 P('m-JOG');P('ax-X');hold('jog+',()=>xp()>45&&xp()<60);P('sp-stop');P('offset');typeStr('Z0');P('k-MEAS');P('pos');
 P('sp-cw');P('m-HANDLE');P('ax-Z');wheel(1,()=>(S.zm-S.off.z)>=2);
 P('m-JOG');P('ax-X');hold('jog-',()=>xp()<=46);P('m-HANDLE');
 P('st-100');
 wheel(-1,()=>xp()<=39.8,800);
 P('ax-Z');wheel(-1,()=>S.turned>=32,800);
 wheel(1,()=>(S.zm-S.off.z)>1.5,800);
 P('sp-stop');P('caliper');closeModal();adv(2);P('offset');typeStr('X'+S.measured);P('k-MEAS');adv(30);
 finish('lathe-3');
}catch(e){ log('EXC',e.message,e.stack.split('\n').slice(0,3).join('|')) }
document.body.setAttribute('data-done','1');
