'use strict';
/* ================= 基础工具 ================= */
const $=(s,r)=> (r||document).querySelector(s);
const $$=(s,r)=> Array.from((r||document).querySelectorAll(s));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const f3=v=>{const s=(Math.round(v*1000)/1000).toFixed(3);return s==='-0.000'?'0.000':s};
const pad=(s,n)=>String(s).padStart(n,' ');

/* ================= 词汇表 (English for work) ================= */
const V={
 power:['Power On','通电开机','/ˈpaʊər ɑːn/'],
 estop:['Emergency Stop (E-Stop)','急停按钮','/ɪˈmɜːrdʒənsi stɑːp/'],
 reset:['Reset','复位(清除报警)','/ˌriːˈset/'],
 alarm:['Alarm','报警','/əˈlɑːrm/'],
 mode:['Mode','工作模式','/moʊd/'],
 ref:['Reference Return (Home)','回参考点(回零)','/ˈrefrəns rɪˈtɜːrn/'],
 axis:['Axis','轴','/ˈæksɪs/'],
 xaxis:['X-axis','X轴(径向,管直径)','/eks ˈæksɪs/'],
 zaxis:['Z-axis','Z轴(沿工件长度方向)','/zed ˈæksɪs/'],
 chuck:['Chuck','卡盘(夹工件)','/tʃʌk/'],
 workpiece:['Workpiece','工件','/ˈwɜːrkpiːs/'],
 barstock:['Bar stock','棒料(圆钢棒)','/bɑːr stɑːk/'],
 tool:['Cutting tool','车刀','/ˈkʌtɪŋ tuːl/'],
 turret:['Turret','刀架','/ˈtɜːrɪt/'],
 spindle:['Spindle','主轴','/ˈspɪndl/'],
 cw:['Spindle CW (clockwise)','主轴正转','/ˈklɑːkwaɪz/'],
 spstop:['Spindle Stop','主轴停止','/ˈspɪndl stɑːp/'],
 jog:['Jog','点动','/dʒɑːɡ/'],
 handwheel:['Handwheel (MPG)','手轮(手摇脉冲发生器)','/ˈhændwiːl/'],
 increment:['Increment','增量(每格走多远)','/ˈɪnkrəmənt/'],
 override:['Feed override','进给倍率(速度旋钮)','/fiːd ˈoʊvərraɪd/'],
 machinecoord:['Machine coordinates','机床坐标','/məˈʃiːn koʊˈɔːrdnəts/'],
 abscoord:['Absolute coordinates','绝对(工件)坐标','/ˈæbsəluːt/'],
 workzero:['Work zero','工件零点','/wɜːrk ˈzɪroʊ/'],
 offset:['Offset','偏置/刀补','/ˈɔːfset/'],
 measure:['Measure','测量(记录)键','/ˈmeʒər/'],
 touchoff:['Touch off (tool setting)','对刀','/tʌtʃ ɔːf/'],
 facing:['Facing','车端面','/ˈfeɪsɪŋ/'],
 turning:['Turning','车外圆','/ˈtɜːrnɪŋ/'],
 diameter:['Diameter','直径','/daɪˈæmɪtər/'],
 caliper:['Caliper','游标卡尺','/ˈkælɪpər/'],
 overtravel:['Overtravel','超程','/ˌoʊvərˈtrævl/'],
 crash:['Crash / Collision','撞刀(碰撞)','/kræʃ/'],
 cycle:['Cycle Start','循环启动','/ˈsaɪkl stɑːrt/'],
 hold:['Feed Hold','进给保持','/fiːd hoʊld/'],
 auto:['Auto mode','自动运行模式','/ˈɔːtoʊ/'],
 edit:['Edit mode','程序编辑模式','/ˈedɪt/'],
 mdi:['MDI (Manual Data Input)','手动输入指令模式','/em di aɪ/'],
 pos:['Position page','位置页面','/pəˈzɪʃn/']
};

