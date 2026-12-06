/* ================= 声音 / 语音 ================= */
function beep(f,d,type,vol){
  try{
    if(!ctxAudio) ctxAudio=new (window.AudioContext||window.webkitAudioContext)();
    if(ctxAudio.state==='suspended') ctxAudio.resume();
    const o=ctxAudio.createOscillator(),g=ctxAudio.createGain();
    o.type=type||'sine';o.frequency.value=f;g.gain.value=vol||0.04;
    o.connect(g);g.connect(ctxAudio.destination);o.start();
    g.gain.exponentialRampToValueAtTime(0.0001,ctxAudio.currentTime+d);o.stop(ctxAudio.currentTime+d+0.02);
  }catch(e){}
}
const sndClick=()=>beep(900,.05,'square',.025);
const sndOk=()=>{beep(660,.12,'sine',.05);setTimeout(()=>beep(990,.18,'sine',.05),110)};
const sndBad=()=>{beep(220,.25,'sawtooth',.05);setTimeout(()=>beep(170,.3,'sawtooth',.05),180)};
const sndTick=()=>beep(1400,.02,'square',.015);

let _voices=[];
function loadVoices(){try{_voices=speechSynthesis.getVoices()||[]}catch(e){}}
if('speechSynthesis' in window){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices)}catch(e){}}
let voicePref={};try{voicePref=JSON.parse(localStorage.getItem('cnc_voice')||'{}')}catch(e){}
const PREF_ZH=/xiaoxiao|xiaoyi|tingting|ting-ting|lili|yaoyao|huihui|google.*(普通话|mandarin|chinese)|mandarin|普通话|婷婷|晓晓|晓伊/i;
function voicesFor(lang){
  const p=lang.slice(0,2).toLowerCase();
  return _voices.filter(v=>{const l=(v.lang||'').replace('_','-').toLowerCase(); if(!l.startsWith(p)) return false;
    if(p==='zh'){ if(/hk|tw|yue|cantonese|粤|國語|台|港/i.test(l+v.name)) return false; return /cn|hans/.test(l)||l==='zh' }
    return true});
}
function pickVoice(lang){
  const key=lang.slice(0,2), vs=voicesFor(lang);
  if(voicePref[key]){const v=vs.find(x=>x.name===voicePref[key]); if(v) return v}
  if(key==='zh') return vs.find(v=>PREF_ZH.test(v.name))||vs.find(v=>/female|女/i.test(v.name))||vs.find(v=>!/compact/i.test(v.voiceURI||''))||vs[0]||null;
  return vs.find(v=>/samantha|aria|jenny|zira|google us english/i.test(v.name))||vs.find(v=>(v.lang||'').replace('_','-')==='en-US')||vs[0]||null;
}
function showVoicePicker(){
  loadVoices();
  const zh=voicesFor('zh-CN'), en=voicesFor('en-US');
  const row=(v,k)=>`<div class="vrow"><div class="e"><b>${v.name}</b><i>${v.lang}</i></div><button data-pv="${k}|${v.name}">▶ 试听</button><button data-uv="${k}|${v.name}">${(voicePref[k]===v.name||(!voicePref[k]&&pickVoice(k==='zh'?'zh-CN':'en-US')===v))?'✔ 使用中':'选用'}</button></div>`;
  modal(`<h2>🎙 选择声音</h2><p class="sub">列表是你手机里已有的声音。先试听,再点「选用」。想要更自然的普通话:手机 设置 → 辅助功能 → 朗读内容 → 声音 → 中文,下载「增强版」后回来刷新。</p>
   <h3 style="margin:8px 0 0;font-size:14px">中文</h3>${zh.length?zh.map(v=>row(v,'zh')).join(''):'<p class="sub">没有找到中文声音(该浏览器可能不支持)</p>'}
   <h3 style="margin:8px 0 0;font-size:14px">English</h3>${en.slice(0,12).map(v=>row(v,'en')).join('')}
   <div class="btnrow"><button class="btn" id="vpClose">关闭</button></div>`);
  $$('#ovCard [data-pv]').forEach(b=>b.onclick=()=>{const [k,n]=b.dataset.pv.split('|');const v=_voices.find(x=>x.name===n);try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(k==='zh'?'你好,这是教学语音。先开机,再回零。':'Hello, this is the training voice.');u.lang=v.lang;u.voice=v;speechSynthesis.speak(u)}catch(e){}});
  $$('#ovCard [data-uv]').forEach(b=>b.onclick=()=>{const [k,n]=b.dataset.uv.split('|');voicePref[k]=n;try{localStorage.setItem('cnc_voice',JSON.stringify(voicePref))}catch(e){}showVoicePicker()});
  $('#vpClose').onclick=()=>{closeModal();showMenu()};
}
let _spkWarn=0;
function pauseUi(p){const b=document.getElementById('cPause');if(b)b.textContent=p?'▶ 继续':'⏸ 暂停'}
function speakQueue(items){
  if(!voiceOn||!('speechSynthesis' in window)) return;
  try{
    const ss=speechSynthesis;
    if(ss.speaking||ss.pending){ss.cancel()}
    if(ss.paused) ss.resume();
    pauseUi(false);
    loadVoices();
    let started=false;
    items.forEach(([txt,lang,rate],i)=>{
      const u=new SpeechSynthesisUtterance(txt);u.lang=lang;u.rate=rate||1;u.volume=1;
      const v=pickVoice(lang); if(v) u.voice=v;
      if(i===0) u.onstart=()=>{started=true};
      if(i===items.length-1){u.onend=u.onerror=()=>pauseUi(false)}
      ss.speak(u);
    });
    setTimeout(()=>{ if(!started&&Date.now()-_spkWarn>20000){ _spkWarn=Date.now(); toast('没有听到声音?请检查:手机侧面静音开关、音量,或在 Safari 浏览器里打开本页再试',5000) } },1800);
  }catch(e){}
}
function sayEn(t){ const wasOn=voiceOn; voiceOn=true; speakQueue([[t,'en-US',.8]]); voiceOn=wasOn; }

/* ================= 提示条 / 弹窗 ================= */
let toastT=0;
function toast(t,ms){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>el.style.display='none',ms||2200)}
function modal(html){
  const cid=html.includes('id="mClose"')?'mClose':(html.includes('id="vpClose"')?'vpClose':null);
  $('#ovCard').innerHTML=(cid?'<button class="mx" id="mX" aria-label="关闭">✕</button>':'')+html;
  if(cid) $('#mX').onclick=()=>{const b=document.getElementById(cid); if(b) b.click()};
  $('#ov').classList.add('show'); $('#ovCard').scrollTop=0;
}
function closeModal(){ $('#ov').classList.remove('show'); }
function chipHtml(k){const v=V[k];return v?`<span class="tag">${v[0]}</span>`:''}

