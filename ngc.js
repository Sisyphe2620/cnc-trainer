// Haas mill simulator. Menu selection (depth 0/1) is distinct from data focus (2).
const NGC=(()=>{
const pages={
 OFFSET:{Tool:Array.from({length:6},(_,i)=>'T'+(i+1)+'     H0'+(i+1)+'       0.000        0.000'),Work:Array.from({length:6},(_,i)=>'G'+(54+i)+'       0.000       0.000       0.000')},
 CURRENT:{
 Devices:{Mechanisms:['Main Spindle    STOP','Coolant         OFF'],Workholding:['No device connected']},
 Timers:['Power On Time','Cycle Start Time','Feed Time','M30 Counter #1','M30 Counter #2'],
 Macros:['#10000     —','#10001     —','#10002     —'],'Active Codes':['G90   G17   G40','G54   G49','M05   M09'],
 Tools:{'Tool Table':['T1     Pocket 1','T2     Pocket 2'],ATM:['Tool Group','Tool Life','Load Limit'],'Tool Usage':['Tool     Feed Time    Total Time','No recorded cycle']},
 Calculator:{Standard:['0'],Milling:['Diameter','Cutting Speed','RPM','Feed'],Tapping:['Pitch','RPM','Feed']},Media:['No media selected']},
 DIAG:{Diagnostics:{Gauges:['Air Pressure      —','Spindle Load     —','DC Bus            —'],System:['Software Version     —  Unknown','Model                —','Serial Number        —'],'I/O':['Inputs      —','Outputs     —'],MOCON:['Axis   Command   Actual','X        —        —','Y        —        —','Z        —        —'],'Keyboard I/O':['Key Code     —']},
 Maintenance:{Maintenance:['Maintenance Schedule','Lubrication'],Lubrication:['Axis Lubrication','Spindle Lubrication']},Parameters:{Factory:['Service access required'],Features:['Installed Options     —'],Compensation:['Service access required']}},
 MESSAGE:{'Active Alarm':['No active alarms'],Messages:['No messages'],'Alarm History':['No alarm history'],'Alarm Viewer':['Alarm Search','Alarm Description'],'Key History':['No key history']},
 SETTINGS:{Settings:['1   Auto Power Off Timer','2   Power Off At M30','9   Dimensioning     MM'],Network:{'Wired Connection':['Status     Offline','IP Address    —'],'Wireless Connection':['Status     Offline'],MyHaas:['Register      —','Connected     No'],'Net Share':['Status     Offline']},Rotary:['Axis   A      —','Axis   B      —'],'User Positions':['Second Home','Tool Change Mid Position']},
 DIR:{Memory:['O01001   DEMO','O01002   SLOT'],USB:['No device'], 'Net Share':['Offline']},
 EDIT:{Editor:['O01001','G90 G54','M30'],VPS:{VPS:['Drilling','Milling'],Probing:['Option dependent']}},
 HELP:{Manual:['Mill Operator’s Manual'], 'Active Icon':['No active icons'],'Active Window':['Control Display']}
};
const names={POS:'POSITION',PROG:'PROGRAM',CURRENT:'CURRENT COMMANDS',DIAG:'DIAGNOSTIC',MESSAGE:'ALARMS',SETTINGS:'SETTING',DIR:'LIST PROGRAM'};
const pos=['Work','Distance To Go','Machine','Operator','All'];
const fresh=(p='POS',t=0,u=0,r=0,d=2)=>({p,t,u,r,d});
function read(n){
 const menu=pages[n.p],tabs=menu?Object.keys(menu):n.p==='POS'?pos:[],item=menu?.[tabs[n.t]],subs=item&&!Array.isArray(item)?Object.keys(item):[];
 return {tabs,subs,rows:(subs.length?item[subs[n.u]]:item)||[],tab:tabs[n.t],sub:subs[n.u]}
}
const clamp=(v,len)=>Math.max(0,Math.min(len-1,v));
function move(n,k){
 const {tabs,subs,rows}=read(n);
 if(pages[k]||['POS','PROG'].includes(k)){
 if(n.p!==k||!pages[k])Object.assign(n,fresh(k));
 else n.d=n.d===1?0:subs.length?1:0;
 return true
 }
 if(n.p==='POS'&&['←','→'].includes(k)){n.t=(n.t+(k==='→'?1:4))%5;return true}
 if(!pages[n.p])return false;
 if(['HOME','END','PAGE UP','PAGE DOWN'].includes(k)&&n.d===2){n.r=clamp(({HOME:0,END:rows.length-1,'PAGE UP':n.r-6,'PAGE DOWN':n.r+6})[k],rows.length);return true}
 if(!['←','→','↑','↓'].includes(k))return false;
 if(k==='↑'){
 if(n.d===2&&n.r)n.r--;else n.d=n.d===2&&subs.length?1:0
 }else if(k==='↓'){
 if(n.d===2)n.r=clamp(n.r+1,rows.length);else n.d=n.d===0&&subs.length?1:2
 }else if(n.d!==2){
 const delta=k==='→'?1:-1;
 if(n.d===0){n.t=clamp(n.t+delta,tabs.length);n.u=0}
 else n.u=clamp(n.u+delta,subs.length);
 n.r=0
 }else return false;
 return true
}
function bar(labels,i,focus){return '<div class="ngTabs">'+labels.map((v,j)=>'<div class="'+(j===i?(focus?'focus':'active'):'')+'">'+v+'</div>').join('')+'</div>'}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function menu(n,custom,body){
 const {tabs,subs,rows,tab,sub}=read(n),data=custom?.[sub||tab]||rows;
 return '<div class="ngMenu">'+bar(tabs,n.t,n.d===0)+(subs.length?bar(subs,n.u,n.d===1):'')+
 (body||data.map((v,j)=>'<div class="ngRow '+(j===n.r&&n.d===2?'focus':'')+'">'+escape(v)+'</div>').join(''))+'</div>'
}
function positions(t=0,values=['X','Y','Z','A','B'].map(a=>[a,0,0,0,0]),program='MDI<br>T38',rpm=0,feed=100,rapid=100,g=54,inc='0.001',axis=0){
 const f=v=>(v/1000).toFixed(3);
 const compact='<table><tr><th></th><th>Work G'+g+'</th><th>To Go</th><th>Machine</th><th>Operator</th></tr>'+values.map(([a,...v],i)=>'<tr class="'+(i===axis?'focus':'')+'"><td>'+a+'</td>'+v.map(x=>'<td>'+f(x)+'</td>').join('')+'</tr>').join('')+'</table>';
 return '<div class="ngPos"><div class="ngProg">'+program+'</div><div><div class="ngHead">Positions</div>'+bar(pos,t,false)+(t===4?compact:'<table class="large"><tr><th>Axis</th><th>Position (MM)</th><th>Load</th></tr>'+values.map((v,i)=>'<tr><td>'+v[0]+'</td><td class="'+(i===axis?'focus':'')+'">'+f(v[t+1])+'</td><td>—</td></tr>').join('')+'</table>')+'</div><div><div class="ngHead">Main Spindle</div><div class="ngSpeed">'+(rpm?'RUN':'STOP')+'　 '+rpm+' RPM<br>Feed　'+feed+'%　 Rapid　'+rapid+'%</div></div><div><div class="ngHead">Hand Jog　 ·　 '+inc+' mm</div>'+compact+'</div></div>'
}
// 整块屏幕，窗格按 Haas NGC 手册的 Control Display：左上模式栏，左边程序，右边主显示区，
// 下面一排主轴、位置、计时计数，最下面输入栏、图标栏；有报警时底部出现红条。
function screen(o={}){
 const f=v=>(v/1000).toFixed(3),pos=o.pos||['X','Y','Z'].map(a=>[a,0,0,0,0]),head=(t,on)=>'<div class="nxHead'+(on?' on':'')+'">'+t+'</div>';
 const kv=rows=>rows.map(([a,b])=>'<div class="nxKv"><span>'+a+'</span><b>'+b+'</b></div>').join('');
 const alarms=o.alarms||[],prog=!!o.progActive;
 return '<div class="nx"><div class="nxTop"><b>'+(o.mode||'SETUP: ZERO')+'</b><span>'+(o.time||'')+'</span></div>'+
 '<div class="nxMid"><div class="nxPane'+(prog?' on':'')+'">'+head(o.progTitle||'Program',prog)+'<div class="nxBody nxProg">'+(o.program||'')+'</div><div class="nxCodes">'+(o.codes||'G00 G17 G90 G21 G40 G49 G54')+'</div></div>'+
 '<div class="nxPane'+(prog?'':' on')+'">'+head(o.title||'',!prog)+'<div class="nxBody nxMain">'+(o.main||'')+'</div>'+(o.legend?'<div class="nxLegend">'+o.legend.map(([k,t])=>'<span><b>'+k+'</b> '+t+'</span>').join('')+'</div>':'')+'</div></div>'+
 '<div class="nxLow"><div class="nxPane">'+head('Main Spindle')+'<div class="nxState">'+(o.rpm?(o.rpm>0?'FWD':'REV'):'STOP')+'</div>'+kv([['Spindle Speed',Math.abs(o.rpm||0)+' RPM'],['Feed',(o.feed??100)+'%'],['Spindle',(o.spin??100)+'%'],['Rapid',(o.rapid??100)+'%']])+'</div>'+
 '<div class="nxPane">'+head('Positions')+'<table><tr><th>(MM)</th><th>Work G'+(o.g||54)+'</th><th>Dist To Go</th><th>Machine</th></tr>'+pos.slice(0,3).map((v,i)=>'<tr class="'+(i===o.axis?'jog':'')+'"><td>'+v[0]+'</td><td>'+f(v[1])+'</td><td>'+f(v[2])+'</td><td>'+f(v[3])+'</td></tr>').join('')+'</table></div>'+
 '<div class="nxPane">'+head('Tool / Timers')+kv([['Active Tool',o.tool||'—'],['Coolant',o.cool?'ON':'OFF'],['This Cycle',o.cycle||'0:00:00'],['M30 Counter #1',o.m30||0]])+'</div></div>'+
 (alarms.length?'<div class="nxAlarm"><b>ALARM</b><span>'+alarms.map(a=>a[0]+' '+escape(a[1])).join('　')+'</span></div>':'')+
 '<div class="nxBar"><div class="nxInput">Input: '+escape(o.input||'')+'▮</div><div class="nxIcons">'+(o.icons||[]).map(([t,c])=>'<i class="'+(c||'')+'">'+t+'</i>').join('')+'</div></div></div>'
}
const cells=(head,rows,r=-1,c=-1)=>'<table class="nxTable"><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr>'+rows.map((row,i)=>'<tr class="'+(i===r?'row':'')+'">'+row.map((v,j)=>'<td class="'+(i===r&&(c<0||j===c)?'cur':'')+'">'+v+'</td>').join('')+'</tr>').join('')+'</table>';
const bigPos=(t,values,axis=-1,g=54)=>bar(['Work G'+g,'Dist To Go','Machine','Operator','All'],t,false)+(t===4?cells(['(MM)','Work','Dist To Go','Machine','Operator'],values.map(v=>[v[0],...v.slice(1).map(x=>(x/1000).toFixed(3))]),axis):'<table class="nxBig"><tr><th>(MM)</th><th></th><th>Load</th></tr>'+values.map((v,i)=>'<tr class="'+(i===axis?'jog':'')+'"><td>'+v[0]+'</td><td>'+(v[t+1]/1000).toFixed(3)+'</td><td>0%</td></tr>').join('')+'</table>');
return {bar,screen,cells,bigPos,fresh,read,move,menu,positions,names,pages,escape}
})();
