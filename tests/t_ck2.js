window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showClamp();
setTimeout(()=>{document.querySelector('[data-ct]').click();setTimeout(()=>document.body.setAttribute('data-done','1'),1200)},400);
