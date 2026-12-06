import {spawn} from 'node:child_process';
const chrome=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=9333','--window-size=420,900','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let targets;
for(let i=0;i<40;i++){ try{ targets=await (await fetch('http://127.0.0.1:9333/json')).json(); if(targets.length) break }catch(e){} await sleep(250) }
const page=targets.find(t=>t.type==='page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0; const pend=new Map();
const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}))});
ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d.result);pend.delete(d.id)} else if(d.method==='Runtime.consoleAPICalled'){const t=d.params.args.map(a=>a.value).join(' ');if(t.startsWith('TLOG')||d.params.type==='error')console.log(t)} else if(d.method==='Runtime.exceptionThrown'){console.log('EXC',JSON.stringify(d.params.exceptionDetails.exception&&d.params.exceptionDetails.exception.description||d.params.exceptionDetails.text))}};
await send('Runtime.enable');await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',{width:400,height:850,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url:process.argv[2]});
const t0=Date.now();
while(Date.now()-t0<(+process.argv[3]||170000)){
  await sleep(1000);
  const r=await send('Runtime.evaluate',{expression:"document.body.getAttribute('data-done')"});
  if(r&&r.result&&r.result.value==='1') break;
}
if(process.argv[4]){ const shot=await send('Page.captureScreenshot',{format:'png'}); (await import('node:fs')).writeFileSync(process.argv[4],Buffer.from(shot.data,'base64')); }
chrome.kill();process.exit(0);
