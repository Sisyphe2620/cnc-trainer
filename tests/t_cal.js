LABMOD.showCaliper();
setTimeout(()=>{
 const C=window.__cal;C.setTab(3);
 // 数值验证:多种开口,找出与主尺刻线最接近的游标刻线
 let bad=0,tot=0;
 for(let i=0;i<400;i++){const main=5+Math.floor(Math.random()*90),n=Math.floor(Math.random()*50),val=Math.round((main+n*.02)*100)/100;
   let best=-1,bd=9;for(let k=0;k<=50;k++){const x=val+k*.98,d=Math.abs(x-Math.round(x));if(d<bd-1e-9){bd=d;best=k}}
   tot++;if(best!==n||bd>1e-6){bad++}}
 console.log('TLOG align check total',tot,'bad',bad);
 // 24.36 的放大截图
 C.L.q={main:24,n:18,val:24.36,done:false};C.L.hint=false;C.L.locked=false;C.L.quiet=true;C.setOpen(24.36);C.L.quiet=false;
 C.setMag(true);C.mg.cx=24.36+18*.98;C.mg.ppm=150;C.magDraw();
 setTimeout(()=>{window.__s1=1;console.log('TLOG shot1');document.body.setAttribute('data-done','1')},300);
},300);
