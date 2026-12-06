#!/bin/bash
# 把 parts/ 里的模块拼成单文件 index_built.html(在 artifact-version/ 目录下运行: bash assemble.sh)
cd "$(dirname "$0")/parts"
{
cat head.html
echo "<script>"
for f in p1_tools p1b_vocab p3_snd p2_physics p6_lathe_levels p7_coach p4_ui p9_render p5_mill3d p9b_models p8a_core p6a_svgs p6b_lathe p6c_mill p7b_goals p8c_anim p8b_menu p10_input; do cat $f.js; echo; done
echo "boot();"
echo "</script>"
cat tail.html
} > ../index_built.html
python3 - <<'PY'
s=open('../index_built.html',encoding='utf-8').read()
a=s.index('<script>')+8; b=s.index('</script>')
open('/tmp/cnc_check.js','w',encoding='utf-8').write(s[a:b])
PY
node --check /tmp/cnc_check.js && echo SYNTAX_OK
