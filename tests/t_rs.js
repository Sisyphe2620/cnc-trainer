window.onerror=m=>console.log('TLOG ERR',m);
setTimeout(()=>{const b=document.querySelector('#vResize'),r=b.getBoundingClientRect();const f=(t,y)=>b.dispatchEvent(new PointerEvent(t,{clientX:r.left+50,clientY:y,pointerId:1,bubbles:true}));
const h0=document.querySelector('#view').offsetHeight;f('pointerdown',r.top+10);f('pointermove',r.top+130);f('pointerup',r.top+130);
const h1=document.querySelector('#view').offsetHeight;f('pointerdown',r.top+140);f('pointermove',r.top-300);f('pointerup',r.top-300);
console.log('TLOG',h0,h1,document.querySelector('#view').offsetHeight,document.querySelector('#cv').height);
setTimeout(()=>document.body.setAttribute('data-done','1'),600)},800);
