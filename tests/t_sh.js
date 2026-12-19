window.onerror=m=>console.log('TLOG ERR',m);
LABMOD.showSheet();
setTimeout(()=>{const c=n=>document.querySelector(n).dispatchEvent(new MouseEvent('click',{bubbles:true}));
 c('[data-h="6"]');
 const seen=[];for(let i=0;i<9;i++)c(`[data-h="${i}"]`);
 c('[data-sht="2"]');for(let i=0;i<7;i++)c('#shNext');c('#shGo3');
 const i0=document.querySelector('#shIn');i0.value='0.75';i0.dispatchEvent(new Event('input'));console.log('TLOG mm',document.querySelector('#shMm').value);
 c('#shGo4');
 for(let k=0;k<12;k++){const q=window.__sh.L.q;if(!q)break;const ok=q.ok;if(q.pick<0)c(`[data-qo="${ok}"]`);else c('#shQn')}
 console.log('TLOG prog',localStorage.getItem('cnc_lab'));
 setTimeout(()=>document.body.setAttribute('data-done','1'),500)},400);
