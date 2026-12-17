LABMOD.showDrawing();
setTimeout(()=>{const d=window.__dr;document.querySelector('[data-h="4"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
setTimeout(()=>document.body.setAttribute('data-done','1'),500)},300);
