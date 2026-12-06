/* ===== 每步"目标"(只写结果,不教按键) + 需要点「确定」的调数值步骤 ===== */
const PROG_HEAD=['程序页面已打开','处于 EDIT 模式','程序已载入并保存','处于 AUTO 模式'];
const GOALS={
 'lathe-1':['机床已通电','急停已松开','报警已清除','处于 REF 模式','选中 X 轴','X 轴已回零','选中 Z 轴','Z 轴已回零'],
 'lathe-2':['处于 JOG 模式','Feed Override ≤ 50%','选中 X 轴','X 到 130~140 之间(松手停住)','选中 Z 轴','Z 到 330~336 之间(松手停住)','处于 HANDLE 模式','增量选 ×100','Z 到 326~328 之间','增量选 ×10','Z 精确到 326.500(±0.005)'],
 'lathe-3':['HANDLE 模式 + 选中 Z 轴','主轴正转','刀尖刚好碰到端面(切屑飞出)','JOG 模式 + 选中 X 轴','刀尖往上退到高出工件上沿 1~15 mm(Z 不动)','主轴停转','进入刀补页面','输入框里是 Z0','Z 对刀完成(零点已记录)','回到位置页,ABS Z = 0','主轴正转','HANDLE 模式 + 选中 Z 轴','ABS Z 在 1.5~4.5 之间','JOG 模式 + 选中 X 轴','刀尖高出工件上沿 1~5 mm(松手停住)','处于 HANDLE 模式','刀尖比工件上沿低约 0.2 mm','选中 Z 轴','车出 3 mm 以上的一小段外圆','ABS Z 大于 1,X 保持不动','主轴停转','用卡尺量出外圆直径','进入刀补页面','输入框里是 X+卡尺读数','X 对刀完成'],
 'lathe-6':PROG_HEAD.concat('程序运行完成,无报警'),
 'lathe-7':PROG_HEAD.concat('程序运行完成,无报警'),
 'lathe-9':PROG_HEAD.concat('程序运行完成,无报警'),
 'lathe-10':PROG_HEAD.concat('程序运行完成,无报警'),
 'lathe-12':PROG_HEAD.concat('SBK 单段已开启','Override ≤ 50%','单段运行:至少暂停 3 次,并把程序跑完'),
 'lathe-13':PROG_HEAD.concat('程序运行完成,无报警'),
 'lathe-14':PROG_HEAD.concat('读懂报警、修好程序,并成功跑完'),
 'lathe-15':PROG_HEAD.concat('程序运行完成,零件尺寸合格'),
 'mill-2':['机床已通电','急停已松开','报警已清除','处于 REF 模式','选中 Z 轴','Z 已回零','选中 X 轴','X 已回零','选中 Y 轴','Y 已回零'],
 'mill-3':['处于 JOG 模式','OVR ≤ 50%','选中 X 轴','X 到 -215~-200 之间(松手停住)','选中 Y 轴','Y 到 -175~-160 之间(松手停住)','选中 Z 轴','Z 到 -130~-115 之间(松手停住)','处于 HANDLE 模式','增量选 ×100','Z 到 -122~-120 之间','增量选 ×10','Z 精确到 -120.000(±0.005)'],
 'mill-5':['HANDLE 模式 + 选中 Z 轴','主轴正转','刀尖刚碰到工件上表面(切屑飞出)','主轴停转','进入刀补页面','输入框里是 Z0','Z 对刀完成','回到位置页,ABS Z = 0','ABS Z 大于 10(刀已抬高)','JOG 模式 + 选中 X 轴','刀在 X0 黄点左边约 8~15 mm','主轴正转','HANDLE 模式 + 选中 Z 轴','ABS Z 在 -4 ~ -2 之间','选中 X 轴','刀侧面刚碰到工件左边(切屑飞出)','主轴停转','进入刀补页面','输入框里是 X-5','X 对刀完成','回到位置页','HANDLE 模式 + 选中 Z 轴','ABS Z 大于 10','JOG + X 轴,ABS X 在 20~40 之间','选中 Y 轴','刀在工件前面外侧约 8~15 mm','主轴正转','HANDLE 模式 + 选中 Z 轴','ABS Z 在 -4 ~ -2 之间','选中 Y 轴','刀侧面刚碰到工件前面(切屑飞出)','主轴停转','进入刀补页面','输入框里是 Y-5','Y 对刀完成,G54 设好'],
 'mill-7':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-8':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-10':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-11':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-12':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-13':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-15':PROG_HEAD.concat('SBK 单段已开启','Override ≤ 50%','单段运行:至少暂停 3 次,并把程序跑完'),
 'mill-16':PROG_HEAD.concat('程序运行完成,无报警'),
 'mill-17':PROG_HEAD.concat('改对程序,成功铣出槽'),
 'mill-18':PROG_HEAD.concat('程序运行完成,无报警')
};
/* 调数值类步骤(do 步骤的序号):达到后不自动跳,要点「确定」 */
const CONFIRM={'lathe-2':[1,3,5,8,10],'lathe-3':[4,12,14,16,19],'mill-3':[1,3,5,7,10,12],'mill-5':[8,10,13,22,23,25,28],'lathe-12':[5],'mill-15':[5]};
Object.keys(GOALS).forEach(k=>{
  const L=COURSE_BY_KEY[k]; if(!L||!L.steps) return;
  const ds=L.steps.filter(s=>s.t==='do');
  ds.forEach((s,i)=>{ if(GOALS[k][i]) s.goal=GOALS[k][i]; });
  (CONFIRM[k]||[]).forEach(i=>{ const s=ds[i]; if(!s) return; s.confirm=true;
    if(!s.dyn&&/Override|OVR/.test(s.goal||'')) s.dyn=()=>'Override 现在是 '+S.ovr+'%'; });
});
