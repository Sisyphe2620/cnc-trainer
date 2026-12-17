window.onerror=m=>console.log('TLOG ERR',m);
setTimeout(()=>{
 console.log('TLOG menu back btn',!!document.getElementById('mBk'));
 document.querySelector('[data-acc="calc"]').click();document.querySelector('[data-lab="showCutting"]').click();
 console.log('TLOG lab back btn',!!document.getElementById('mBk'));
 document.getElementById('mBk').click();
 console.log('TLOG back to menu',!!document.querySelector('[data-acc]'),document.querySelector('.acc.open [data-acc]').dataset.acc);
 document.querySelector('#mVoc').click();console.log('TLOG vocab back',!!document.getElementById('mBk'));
 document.body.setAttribute('data-done','1')},400);
