(function(){startLevel('lathe-4','guide');TH.ci=2;renderTheory();
 const errs=[];['lathe-4','lathe-5','lathe-8','lathe-11','mill-1','mill-4','mill-6','mill-9','mill-14'].forEach(k=>{const L=COURSE_BY_KEY[k];L.cards.forEach(c=>{if(!THEN[c.h])errs.push(k+':'+c.h);else if(c.t.split('<br>').length!==THEN[c.h].l.length)errs.push('len '+c.h)})});
 console.log('TLOG missing '+JSON.stringify(errs));
 setTimeout(()=>document.body.setAttribute('data-done','1'),600);})();
