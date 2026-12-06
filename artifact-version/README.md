# artifact-version(Claude 内发布版源码)

这是在 Claude 对话里发布的那一版的**分模块源码**,和仓库根目录的 `index.html`(GitHub Pages 线上版)是**两条分叉**。

- 比线上版多:精细 3D 机床模型(`parts/p9b_models.js`)、渲染优化(扫描线光栅化 + 投影缓存,在 `p9_render.js`)、3D 视图「🏷 标签」显示/隐藏按钮、「X 为什么是直径」动画(`p8c_anim.js`)、自己练目标清单(`p7b_goals.js`)。
- 比线上版少:EN/中文双语讲解、理论卡片中英对照、朗读暂停键、弹窗 ✕。
- 构建:`bash assemble.sh` → 生成 `index_built.html`(单文件,可直接用浏览器打开)。
- 它**不会**被部署到网页;改了这里不影响线上。要合并进线上版,需要手动移植。详见仓库根目录 `HANDOFF.md`。
