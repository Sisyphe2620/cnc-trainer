# tests(无头 Chrome 测试脚本,没有真机测试)

需要 `google-chrome` 和 `node`(用 CDP 驱动,端口 9333)。在本目录下运行:

```
python3 mk_live.py t_pz.js /tmp/out.html false      # 线上版 index.html + 测试脚本(第3参数 false=开启绘制)
node run.mjs file:///tmp/out.html 20000 /tmp/out.png # 运行并截图;控制台 TLOG 开头的输出会被打印
```

- 测试脚本运行完要执行 `document.body.setAttribute('data-done','1')`,run.mjs 才会结束。
- `mk_artifact.py` 用于 `artifact-version/` 那一版(需先 `bash ../artifact-version/assemble.sh`)。
- `t_pz.js`:暂停键(用假的 speechSynthesis);`t_th.js`:理论卡片英文覆盖;其余是 artifact 版的回归测试,按需参考。
- iPhone 上的 TTS 声音、触摸手感、3D 性能无法在这里测,只能让用户反馈。
