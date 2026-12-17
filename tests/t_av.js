window.onerror=(m)=>console.log('TLOG ERR',m);
LABMOD.showAdv();
setTimeout(()=>{const A=window.__av,L=A.L;
 for(let i=0;i<4;i++){A.setTab(1);document.querySelector('[data-op="'+i+'"]').click();document.querySelector('[data-oq="0"]').click()}
 console.log('TLOG opq',JSON.stringify(L.opq));
 A.setTab(2);for(let i=0;i<3;i++){const q=L.wq;document.querySelector('#avAns').value=String(q.old+(q.t-q.meas));document.querySelector('#avChk').click();document.querySelector('#avNext').click()}
 console.log('TLOG wOk',L.wOk);
 for(let p=0;p<2;p++){A.setTab(3);document.querySelector('[data-pi="'+p+'"]').click();for(let s=0;s<7;s++)document.querySelector('[data-ps="'+s+'"]').click()}
 console.log('TLOG pdone',JSON.stringify(L.pdone));
 A.setTab(4);for(let i=0;i<5;i++)document.querySelector('#avNx').click();document.querySelector('#avFin').click();
 console.log('TLOG saved',localStorage.getItem('cnc_lab'));
 A.setTab(2);setTimeout(()=>document.body.setAttribute('data-done','1'),400)},300);
