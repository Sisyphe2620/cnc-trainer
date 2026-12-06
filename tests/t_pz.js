(function(){
 const L=m=>console.log('TLOG '+m);
 let st={speaking:false,pending:false,paused:false,log:[]};
 const fake={get speaking(){return st.speaking},get pending(){return st.pending},get paused(){return st.paused},
  speak(u){st.speaking=true;st.log.push('speak')},cancel(){st.speaking=false;st.paused=false;st.log.push('cancel')},
  pause(){st.paused=true;st.log.push('pause')},resume(){st.paused=false;st.log.push('resume')},
  getVoices(){return []},addEventListener(){}};
 Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
 window.SpeechSynthesisUtterance=function(t){this.text=t};
 voiceOn=true;
 startLevel('lathe-1','guide');closeModal();for(let i=0;i<3;i++){T+=0.05;tick(0.05)}
 const b=document.getElementById('cPause');
 L('btn exists '+!!b+' text '+b.textContent);
 document.getElementById('cSpeakEn').onclick();
 L('after speak speaking='+st.speaking);
 b.onclick(); L('paused='+st.paused+' text='+b.textContent);
 b.onclick(); L('paused='+st.paused+' text='+b.textContent);
 b.onclick(); b.onclick();
 st.paused=true;b.textContent='▶ 继续';
 document.getElementById('cSpeakEn').onclick(); L('re-speak text='+b.textContent+' paused='+st.paused);
 L('log '+st.log.join(','));
})();
setTimeout(()=>document.body.setAttribute('data-done','1'),300);
setTimeout(()=>document.body.setAttribute('data-done','1'),1200);
