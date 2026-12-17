LABMOD.showMicrometer();
setTimeout(()=>{const m=window.__mic;m.V.view({yaw:.5,pitch:.3,dist:170,tx:20,ty:2,tz:0},0);m.V.sel=2;m.V.dirty=true;
setTimeout(()=>document.body.setAttribute('data-done','1'),900)},300);
