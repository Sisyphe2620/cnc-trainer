window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showCutting();
setTimeout(()=>{const C=window.__cp;console.log('TLOG gs',C.L.gs);
 for(let i=0;i<4;i++)document.querySelector('[data-gs="next"]').click();
 console.log('TLOG gs',C.L.gs,document.querySelectorAll('.cprow.hl').length);
 setTimeout(()=>{console.log('TLOG shot');},50);
 setTimeout(()=>{for(let i=0;i<5;i++)document.querySelector('[data-gs="next"]').click();console.log('TLOG gs',C.L.gs);document.querySelector('[data-gs="done"]').click();console.log('TLOG after',C.L.gs,localStorage.getItem('cnc_lab'));document.body.setAttribute('data-done','1')},500)},300);
