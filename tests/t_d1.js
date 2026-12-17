LABMOD.showDial();
setTimeout(()=>{const m=window.__dl;m.V.view({yaw:.5,pitch:.25,dist:300,tx:-20,ty:10,tz:0},0);m.V.sel=5;m.V.dirty=true;
setTimeout(()=>document.body.setAttribute('data-done','1'),900)},300);
