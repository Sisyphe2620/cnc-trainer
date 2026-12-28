// Haas mill simulator. Menu selection (depth 0/1) is distinct from data focus (2).
const NGC=(()=>{
const pages={
 OFFSET:{'Tool Offsets':Array.from({length:6},(_,i)=>'T'+(i+1)+'     H0'+(i+1)+'       0.000        0.000'),'Work Offsets':Array.from({length:6},(_,i)=>'G'+(54+i)+'       0.000       0.000       0.000')},
 CURRENT:{
 Devices:{Mechanisms:['Main Spindle    STOP','Coolant         OFF'],Workholding:['No device connected']},
 Timers:['Power On Time','Cycle Start Time','Feed Time','M30 Counter #1','M30 Counter #2'],
 Macros:['#10000     —','#10001     —','#10002     —'],'Active Codes':['G90   G17   G40','G54   G49','M05   M09'],
 Tools:{'Tool Table':['T1     Pocket 1','T2     Pocket 2'],ATM:['Tool Group','Tool Life','Load Limit'],'Tool Usage':['Tool     Feed Time    Total Time','No recorded cycle']},
 Calculator:{Standard:['0'],Milling:['Diameter','Cutting Speed','RPM','Feed'],Tapping:['Pitch','RPM','Feed']},Media:['No media selected']},
 DIAG:{Diagnostics:{Gauges:['Air Pressure      —','Spindle Load     —','DC Bus            —'],System:['Software Version     —  Unknown','Model                —','Serial Number        —'],'I/O':['Inputs      —','Outputs     —'],MOCON:['Axis   Command   Actual','X        —        —','Y        —        —','Z        —        —'],'Keyboard I/O':['Key Code     —']},
 Maintenance:{Maintenance:['Maintenance Schedule','Lubrication'],Lubrication:['Axis Lubrication','Spindle Lubrication']},Parameters:{Factory:['Service access required'],Features:['Installed Options     —'],Compensation:['Service access required']}},
 MESSAGE:{'Active Alarm':['No active alarms'],Messages:['No messages'],'Alarm History':['No alarm history'],'Alarm Viewer':['Alarm Search','Alarm Description']},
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
return {fresh,read,move,menu,positions,names,pages,escape}
})();
