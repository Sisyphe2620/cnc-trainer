function adv(n){for(let i=0;i<n;i++){T+=0.05;tick(0.05)}}
startLevel('lathe-3','free');closeModal();adv(3);
const c=()=>{drawView();return labRects.length};
const a=c();$('#lblBtn').click();adv(2);const b=labRects.length;$('#lblBtn').click();adv(2);
console.log('TLOG on',a,'off',b,'on again',labRects.length,'hint',$('#camHint').style.display);
$('#lblBtn').click();adv(2);
setTimeout(()=>document.body.setAttribute('data-done','1'),400);
