window.onerror=m=>console.log('TLOG ERR',m);
setTimeout(()=>{
 const hd=()=>[...document.querySelectorAll('[data-acc]')].map(b=>b.dataset.acc+(b.parentElement.classList.contains('open')?'*':'')).join(' ');
 console.log('TLOG init',hd());
 document.querySelector('[data-acc="mill"]').click();console.log('TLOG after mill',hd(),document.querySelectorAll('.lv').length);
 document.querySelector('[data-acc="gauge"]').click();console.log('TLOG after gauge',hd(),document.querySelectorAll('[data-lab]').length);
 document.querySelector('[data-acc="gauge"]').click();console.log('TLOG collapse',hd());
 document.querySelector('[data-acc="calc"]').click();
 document.querySelector('[data-lab="showDrawing"]').click();console.log('TLOG lab title',document.querySelector('#ovCard h2').textContent);
 document.body.setAttribute('data-done','1')},400);
