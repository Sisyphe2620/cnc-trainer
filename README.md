# CNC 入门教练 · 车床与铣床 / CNC Starter Coach · Lathe & Mill

一个在手机浏览器里运行的 CNC 练习软件：模拟数控车床和三轴铣床的操作面板，一步步带你学会操作。
A phone-friendly web trainer that simulates the control panel of a CNC lathe and a 3-axis mill, with step-by-step coaching.

**在线使用 / Play online:** https://sisyphe2620.github.io/cnc-trainer/

## 功能 / Features

- **车床 / 铣床切换** — Switch between lathe (X/Z axes) and 3-axis mill (X/Y/Z).
- **3D 机床视图** — 拖动旋转视角 / Drag to rotate the 3D machine view.
- **教学模式** — 气泡指向要按的按钮，逐步讲解原因；调到目标后点「确定 / Confirm」由软件判断对错。
  **Guide mode** — A speech bubble points to the exact button and explains why; adjust to the target, then tap Confirm to be checked.
- **自己练** — 只给目标清单（例如 "X 在 130–140 之间"），按钮自己找。
  **Free practice** — Goal checklist only; figure out the buttons yourself.
- **中文讲解 + 英文术语发音** — Chinese narration, with English terms and pronunciation audio for buttons and common words.

## 使用方法 / How to use

1. 用手机浏览器打开上面的网址（可"添加到主屏幕"）。
   Open the link above on your phone (you can "Add to Home Screen").
2. 选择车床或铣床，从第一关开始。
   Pick lathe or mill and start from level 1.
3. 点 🔊 听讲解；声音取决于手机系统自带的语音。
   Tap 🔊 for audio; voice quality depends on your phone's built-in text-to-speech voices.

## 本地运行 / Run locally

整个软件就是一个 `index.html` 文件，直接用浏览器打开即可，无需安装。
The whole app is a single `index.html` — just open it in a browser. No install needed.

## 开发与交接 / Development & handoff

见 [HANDOFF.md](HANDOFF.md)(架构、部署、测试、给其他 AI 的交接提示词)。`artifact-version/` 是 Claude 内发布版的分模块源码(另一条分支,不部署);`tests/` 是无头浏览器测试脚本。
