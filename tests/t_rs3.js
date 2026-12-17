window.onerror=m=>console.log('TLOG ERR',m);
setTimeout(()=>{closeModal();startLevel(0);tick(.016);setTimeout(()=>{const b=document.querySelector('#vResize'),r=b.getBoundingClientRect();const f=(t,y)=>b.dispatchEvent(new PointerEvent(t,{clientX:r.left+50,clientY:y,pointerId:1,bubbles:true}));
if(location.search.includes('big')||true){f('pointerdown',r.top+10);f('pointermove',r.top+150);f('pointerup',r.top+150)}
tick(.016);tick(.016);setTimeout(()=>document.body.setAttribute('data-done','1'),500)},500)},500);
