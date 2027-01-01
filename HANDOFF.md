# CNC 入门教练 · 交接文档

给接手的 AI / 开发者。用户:hejun(中文使用者,手机浏览器使用,iPhone)。目的:为求职(温尼伯 VAW Systems 等数控岗位)学习 CNC。

## 1. 现在有两份代码(重要)

| | 位置 | 内容 | 用户在用吗 |
|---|---|---|---|
| **A. GitHub 线上版** | 仓库 `Sisyphe2620/cnc-trainer` 根目录的单文件 `index.html`(main 分支),网址 https://sisyphe2620.github.io/cnc-trainer/ | 33 关(车床 15 + 铣床 18)、**EN/中文双语讲解**、理论卡片中英对照、暂停键、所有弹窗右上角 ✕、词汇本、G/M 代码表 | **是,这是用户手机上实际在用的** |
| **B. Claude 内发布版(artifact)** | 仓库里的 `artifact-version/`(分模块源码 `parts/` + `assemble.sh` + 构建好的 `index_built.html`) | 同样的教学内容骨架,但**只有中文讲解**;额外有:精细 3D 机床模型(`p9b_models.js`)、3D 标签显示/隐藏按钮、X 直径动画、自己练目标清单 | 否(只在 Claude 对话里) |

两份是**分叉**的:A 有 EN/中文、暂停、理论英文对照、弹窗 ✕;B 有精细 3D 模型和标签开关。**默认以 A 为准继续开发**。如果用户要合并,需要把 B 的 `p9b_models.js` + 渲染优化(`staticProj`/`rasterPT`)和 `#lblBtn` 标签开关移植到 A。

## 2. 架构(A 与 B 通用)

- 纯前端单文件 HTML,无依赖、无构建(A 直接编辑 `index.html`;B 用 `parts/assemble.sh` 把模块拼成 `index_new.html`)。脚本是 `'use strict'`,最后调用 `boot();`。
- 3D:自写软件光栅化(canvas、z-buffer、逐顶点 Gouraud、无背面剔除)。车床世界坐标:x=Z(沿床身)、y=X/2(向上)、z 朝观察者;铣床:x=X、y=Z(向上)、z=-Y;工件为高度场(1mm 网格)。
- 教学系统:课程 `COURSE`/`COURSE_BY_KEY`,每课 `kind` 为 sim(模拟操作)/prog(编程)/theory(理论卡片+小测验)。步骤 `steps` 有 `info`/`do` 两种;`activeStep()`、`enterStep()`、`coachStep()`;`GOALS`(自己练目标清单)、`CONFIRM`(需点「确定」的调数值步骤)在 `GOALS`/`CONFIRM` 常量处。
- 讲解语音:`speakQueue()` / `sayStep(st,lang)`;暂停:`togglePause()` + `pauseUi()`(所有 `.pbtn` 按钮同步图标)。理论卡片英文在 `THEN` 对象(按中文标题为 key)。
- 弹窗:`modal(html)`,自动在右上角加粘性 `#mX` ✕;`closeModal()`。
- 车床隐藏偏移:`XOFF=83.2`、`ZOFF=321.5`(机床 X = 程序/显示 X + 83.2);对刀前 ABS 数字无意义,提示里用「机床 X」。工件 Ø40。
- localStorage 键:`cnc_prog`(学习进度)、`cnc_mach`、`cnc_voice`、`cnc_codes`(G/M 代码收藏)、`cnc_labels`(仅 B)。

- **3D 实验室(量具与刀具)**:`index.html` 末尾(`boot();` 之前)的 `LABMOD` 模块,入口是课程表菜单里的「🔬 3D 实验室」。内含通用小型 3D 查看器 `makeV3`(软件 z-buffer、单击热点、拖动旋转、双指缩放、可拖动的滑块)和游标卡尺 `showCaliper`(① 认识 7 个部件 ② 动手:合拢→拉开→轻夹→歪夹选择题→锁紧 ③ 读数练习,0.02 mm 精度,答对 5 题完成,进度存 localStorage `cnc_lab`)。**刀具选择 `showTools`**(同一模块内,菜单第二个按钮):① 认识刀具(刀片 8 种形状 C/D/V/T/W/S/R/G、整把车刀、立铣刀 2/3/4/6 刃,各有热点讲解)② 材料涂层(材料 / 涂层 / ISO 工件分类,3D 刀片随选择变色)③ 选刀题(13 题随机,答对 5 题完成,存 `cnc_lab.tool`);数据在 `TL_*` 常量,模型函数 `tlPoly/tlInsert/tlTurn/tlMill`。**千分尺 `showMicrometer`**(菜单第三个按钮,0–25 mm、0.01 精度:认识 6 部件 / 动手 / 读数,微分筒刻度随开口实时重建 `micThimble(n)`,存 `cnc_lab.mic`)。后续新实验室复用 `makeV3` / `MB`(网格构造)/ `digitsQ`(7 段数字)。

## 3. 部署

A:改 `index.html` → `git commit` → `git push origin main`,GitHub Pages 一两分钟后更新(用户需刷新)。B:在 `artifact-version/` 下 `bash assemble.sh` → 产出 `index_built.html`(不会部署到网页);在 Claude 里用 Artifact 工具发布(slug `377e3a31-2149-4a1d-827f-d0673262f96c`,需要 base_version)。

## 4. 测试方法(无头 Chrome)

仓库里的 `tests/`(详见 `tests/README.md`):`run.mjs`(用 CDP 驱动 google-chrome,端口 9333;参数:`file:///路径.html 超时ms [截图.png]`,页面设置 `body[data-done=1]` 表示测完;控制台以 `TLOG` 开头的输出会被打印)、`mk_artifact.py`(B 用)/`mk_live.py`(A 用,把测试脚本注入到 `boot();` 之后生成测试页:`python3 mk_live.py 测试.js 输出.html false`,第三参数 `false`=开启绘制)。示例:`t_pz.js`(暂停键,用假的 speechSynthesis)、`t_th.js`(理论卡片英文覆盖检查)。**没有真机测试**:iPhone 上的触摸手感、TTS 声音、3D 性能都只能让用户反馈。

## 5. 已知坑 / 注意

- iPhone 的 emoji 是立体图标,配色与按钮风格不一致 → 暂停键用的是 CSS 画的平面图标。
- 用户偏好:**只用中文回复**;改一处就只改那一处、少花 token;经常连续提多个要求,**等他说完再一次性改**;汇报要短。
- 用户中途**撤回过**一个要求:「关闭弹窗后回到弹出前的那一页」(想让从课程表进入的讲解/理论弹窗,点 ✕ 回到课程表)。**该改动没有做**,当前 ✕ 只是关闭弹窗。如用户再提,可加一个 `backMenu` 标志:从课程表点课程时置真,弹窗 ✕ 时 `showMenu()`,进入第 2 步后清除。
- 修改后一定先用无头浏览器截图确认布局(手机宽度约 400px)。

## 6. 可能的后续(用户未要求)

合并 A/B 两份;给理论小测验题目加英文;低画质模式(手机 3D 慢时);让左上角放大小窗口也跟标签开关隐藏。

---

# 交接提示词(复制给其他 AI)

```
你要接手一个叫「CNC 入门教练」的手机网页小游戏项目。用户 hejun 在学数控(车床 + 三轴铣床)准备求职,只用中文交流,请全程用中文回复。

【材料】全部都在 GitHub 公开仓库 https://github.com/Sisyphe2620/cnc-trainer (请先 clone):
- index.html:用户正在线上用的版本(GitHub Pages 部署),单文件 HTML,有 EN/中文双语讲解、理论卡片中英对照、朗读暂停键、弹窗 ✕。默认在它上面继续开发。
- artifact-version/:另一条分支(分模块源码),有更精细的 3D 机床模型和标签开关,但只有中文讲解,不会被部署。
- HANDOFF.md(仓库根目录):架构、部署、测试方法、已知坑。请先完整读它。
- tests/:无头 Chrome 测试脚本。

【工作方式】
1. 用户说一处改一处,只改被要求的部分,不要顺手重构。用户常连续发多个要求:等他说完再一次性改。汇报简短。
2. 改完先用无头 Chrome 在手机宽度(约 400px)截图确认,再提交推送(git push origin main),并告诉用户「一两分钟后刷新页面」。
3. 无法在真机测试的东西(iPhone TTS 声音、触摸手感、3D 性能),直接说明没测过。
4. 用户撤回的要求(见 HANDOFF.md 第 5 节)不要擅自做。
5. 不要把 A、B 两份代码混着改;要合并先问用户。

先读 HANDOFF.md,然后回复「已读完,当前版本是 A(GitHub 线上版),等你的要求」。
```


## 3D 实验室总览(菜单 ☰ →「🔬 3D 实验室与工具」= `LABMOD.showHub()`)
全部在 `index.html` 的 `LABMOD` 模块内,共用 `makeV3`(软件 3D)、`MB`(网格构建)、`digitsQ`(七段数字),进度存 `localStorage.cnc_lab`。
- 量具:游标卡尺 `showCaliper`(cal)、千分尺 `showMicrometer`(mic)、百分表与找正 `showDial`(dial)
- 刀具:刀具选择 `showTools`(tool)
- 操作:对刀 `showSetting`(set,车床碰端面/外圆 + 铣床寻边器)、装夹 `showClamp`(clamp,三爪卡盘/虎钳)
- 工具(无 3D):切削参数 `showCutting`(cut)、公差与图纸 `showTol`(tol)、如何看图纸 `showDrawing`(draw,SVG 零件图+8 个引线标注+读图步骤+练习)
- 进阶工艺 `showAdv`(adv):车床钻孔/镗孔/切槽/螺纹示例、磨损补偿计算练习、工艺顺序排序、图纸到程序六步(纯文字交互,无 3D)
- 热点标注:`makeV3` 用引线+数字(标签排在画面上/下两行,锚点小圆点),不再用圆点遮挡模型
- 游标卡尺「放大刻度」:2D 矢量正视图 `#calMag`(`mg`/`magDraw`),主尺 1 mm/格、游标 50 格=49 mm,与 `L.open` 同步,单指平移+双指缩放;「读数提示」才高亮对齐线
新增实验室:写 `showXxx()`,用 `modal()`、`#ovCard` 事件委托,通关时 `labSave('key')`,并把 key 加进 `hubDone()`/`showHub()` 的列表。


## 课程表(showMenu)
6 个大类从上到下排列:车床课程、铣床课程、量具、刀具、操作、工具与工艺;一次只展开一个,点另一个会收拢前一个,记住上次展开的(localStorage `cnc_menu`)。车床/铣床展开时会切换机床。实验室入口来自 `LABMOD.groups()`,新增实验室只需加进 `LAB_GROUPS` 和 `LAB_FN`。
- 切削参数小工具:首次打开自动进入「新手引导」10 步(`CG` 数组,高亮对应控件 `.cprow.hl`),完成后 `cutGuide` 写入 cnc_lab;计算页顶部随时可重新开始。

- 如何看程序单(`showSheet`, key `sheet`/`sheetSeen`):加拿大/北美英寸制 setup sheet(SVG `shSvg`,9 个标注 `SH_ITEMS`),四页:认识 / 上机前 8 步 `SH_STEPS` / 术语·单位(`SH_TERMS`、in⇄mm 换算、第三角投影) / 练习 `SH_QZ`(答对 3 题打勾)。在 LAB_GROUPS 的「工具与工艺」,`hubDone` 现为 11 项。

## 铣床实操 · Haas NGC(14 课)
- 课程和引擎都在 `course.js`(`COURSE`),由 `mill.html` 在主脚本前加载。面板、三维画面、程序执行在 `mill.html`。课程表里的名字和 id 在 `index.html` 的 `haasLessons`,要和 `COURSE.LESSONS` 顺序一致。
- 每课:`zh/say` 开场讲解,`sum` 总结,`init()` 起始状态,`steps`。每步:`why` 中文讲解,`say` 英文语音,`goal` 自己练目标,`check()` 点「确定」时判断(空字符串=通过,否则是错在哪),`tip()` 下一个键。常用步骤有现成的函数:`quiz` `sort` `edgeStep` `zeroStep` `paperStep` `measureStep` `runStep` `gauge` `wearStep`。
- 刀长用 Haas 手册的做法:隔纸碰顶面,按 TOOL OFFSET MEASURE 记进 H,G54 的 Z 保持 0。纸厚按 0.1 mm,所以首件会浅 0.04~0.09,用磨损补。
- 进度存 `localStorage.haasCourse`:`{课程id:{guide:1,free:1}}`。
- 改完运行 `node checks.cjs`:会把每一课两种模式都走一遍。
- 第 10 课(`wear`)自己练每次开始由 `vary()` 随机换一个槽深(浅 0.03~0.15),跟我学固定 0.05。随数值变的文字用 `live()` 写成 getter。
- 自己练时选择题、排序题还没答对就去操作后面的步骤,由 `unanswered()` 当场拦住并提示;急停、暂停、停主轴、手动移动不拦。
- 菜单课在 `haas-intro.html` 的 `tasks`。

## 液晶屏(Haas NGC)
- 整块屏幕由 `ngc.js` 的 `NGC.screen()` 画,样式在 `ngc.css` 末尾;`mill.html` 的 `drawLCD()` 和 `haas-intro.html` 共用。自由加工仍用旧样式。
- 依据:Haas NGC 手册 Control Display 和经销商 Productivity 2026 版铣床培训手册。模式栏只用 SETUP: ZERO / SETUP: JOG / EDIT: EDIT / EDIT: MDI / OPERATION: MEM。
- 报警在 `alarmList()`:急停 107+102,低气压 120。模拟器自己的拦截标 SIM,不要写成哈斯报警。
- RESET 不改模式和页面(和真机一样)。

## 中英对照
- 说明下面的英文直接用每步的 `say`(语音稿),由 `english.js` 的 `written()` 还原成书面写法。题目、选项、总结的英文在 `ENGLISH` 表,加新题时要补上,`checks.cjs` 会检查。
