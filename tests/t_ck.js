window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showClamp();
setTimeout(()=>{const c=window.__ck;c.L.len=30;c.build(0);c.V.view({yaw:1.15,pitch:.3,dist:190,tx:0,ty:0,tz:0},0);c.V.dirty=true;setTimeout(()=>{document.body.setAttribute('data-done','1')},500)},400);
