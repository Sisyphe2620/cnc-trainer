import sys
src=open('../artifact-version/index_built.html',encoding='utf-8').read()
test=open(sys.argv[1],encoding='utf-8').read()
out=sys.argv[2]
pre='<script>window.__manual=true;window.__nodraw='+('true' if len(sys.argv)<4 else sys.argv[3])+';window.addEventListener("error",e=>console.log("TLOG JSERR "+e.message+" @"+e.lineno));</script>\n'
src=src.replace('<body>','<body>\n'+pre,1)
src=src.replace('boot();\n</script>','boot();\n'+test+'\n</script>')
open(out,'w',encoding='utf-8').write(src)
