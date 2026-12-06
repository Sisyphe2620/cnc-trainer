const log=(...a)=>console.log('TLOG',...a);
function adv(n){for(let i=0;i<n;i++){T+=0.05;tick(0.05)}}
function runUntilIdle(max){ let k=0; while(k++<max){ adv(1); if(S.run&&S.run.hold){ cycleStart(); } if(!S.run||!S.run.on&&!S.run.hold) break; } return k; }
function setup(key,sample){
  startLevel(key,'free'); closeModal();
  if(typeof sample==='function') sample=sample();
  S.prog=sample.toUpperCase(); S.progSaved=true; S.mode='AUTO'; S.page='prog'; S.runDone=false;
}
function go(key,opts){
  opts=opts||{};
  const L=COURSE_BY_KEY[key];
  setup(key, opts.text||(L.sampleFn?L.sampleFn:L.sample));
  if(opts.sbk){S.sbk=true}
  cycleStart();
  const k=runUntilIdle(6000);
  return {k,alarm:S.alarm&&S.alarm.text,done:!!L.done(),runDone:S.runDone,sbk:S.sbkStops};
}
try{
 const keys=Object.keys(COURSE_BY_KEY).filter(k=>COURSE_BY_KEY[k].kind==='prog');
 log('prog lessons:',keys.join(','));
 for(const key of keys){
   if(key==='lathe-14'||key==='mill-17') continue;
   const sbk=(key==='lathe-12'||key==='mill-15');
   const r=go(key,{sbk});
   log(key, JSON.stringify(r), 'faceZ',S.faceZ);
 }
 // debug lessons
 for(const key of ['lathe-14','mill-17']){
   const L=COURSE_BY_KEY[key];
   setup(key,L.sampleFn); cycleStart(); runUntilIdle(6000);
   log(key,'stage0 alarm:',S.alarm&&S.alarm.text, 'N',S.alarmN);
   closeModal(); press('reset'); S.mode='AUTO';
   S.prog=L.sampleFn().toUpperCase(); cycleStart(); runUntilIdle(6000);
   log(key,'stage1 alarm:',S.alarm&&S.alarm.text, 'N',S.alarmN,'done',!!L.done());
   if(S.alarm){ closeModal(); press('reset'); S.mode='AUTO'; S.prog=L.sampleFn().toUpperCase(); cycleStart(); runUntilIdle(6000); log(key,'stage2 alarm:',S.alarm&&S.alarm.text,'N',S.alarmN,'done',!!L.done()); }
 }
}catch(e){ log('EXC',e.message,e.stack.split('\n').slice(0,4).join(' | ')) }
document.body.setAttribute('data-done','1');
