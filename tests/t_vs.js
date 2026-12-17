window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showClamp();
setTimeout(()=>{document.querySelector('[data-lt="2"]').click();setTimeout(()=>document.body.setAttribute('data-done','1'),1200)},400);
