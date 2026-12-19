window.onerror=m=>console.log('TLOG ERR',m);
setTimeout(()=>{closeModal();
 const L=COURSE.lathe.find(l=>l.quiz)||COURSE.lathe[0];console.log('TLOG',L&&L.key);
 showTheory(L.key);TH.phase='quiz';TH.qi=2;renderTheory();
 setTimeout(()=>{const b=document.querySelector('#ovCard .opt[data-opt="1"]');b&&b.click();setTimeout(()=>document.body.setAttribute('data-done','1'),400)},300)},400);
