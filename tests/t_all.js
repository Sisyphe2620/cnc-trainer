const names=['showCaliper','showTools','showMicrometer','showDial','showSetting','showClamp','showCutting','showTol','showDrawing','showHub'];
let i=0;window.onerror=(m)=>console.log('TLOG ERR',m);
function nx(){if(i>=names.length){document.body.setAttribute('data-done','1');return}
 const n=names[i++];try{LABMOD[n]();const tabs=document.querySelectorAll('.labtabs button');tabs.forEach(b=>{try{b.click()}catch(e){console.log('TLOG ERR tab',n,e.message)}});
 if(n==='showMicrometer'){document.querySelector('#lvZoom').click()}
 console.log('TLOG ok',n,tabs.length)}catch(e){console.log('TLOG ERR',n,e.message)}
 closeModal();setTimeout(nx,120)}
setTimeout(nx,300);
