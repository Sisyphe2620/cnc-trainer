LABMOD.showCaliper();
setTimeout(()=>{
 const C=window.__cal;C.setTab(3);
 let bad=0;for(let i=0;i<300;i++){C.newQ();const q=C.L.q;if(Math.abs(C.L.open-q.val)>1e-9||Math.abs((C.L.open+q.n*.98)-(q.main+q.n))>1e-9)bad++}
 console.log('TLOG newQ sync bad',bad);
 C.L.q={main:24,n:18,val:24.36,done:false};C.L.locked=false;C.L.quiet=true;C.setOpen(24.36);C.L.quiet=false;C.L.locked=true;C.L.hint=false;
 C.setMag(true);C.magDraw();
 setTimeout(()=>{console.log('TLOG default open',C.L.open);
  document.querySelector('#lvHint').click();
  setTimeout(()=>{console.log('TLOG hint');document.body.setAttribute('data-done','1')},900)},300);
},300);
