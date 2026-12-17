window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showClamp();
setTimeout(()=>{document.querySelector('[data-lt="2"]').click();for(const v of [0,38]){const s=document.querySelector('#vsH');s.value=v;s.dispatchEvent(new Event('input'))}console.log('TLOG ok');document.body.setAttribute('data-done','1')},400);
