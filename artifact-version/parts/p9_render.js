/* ================= 机床画面 (程序生成的 3D, 自带软件渲染器) ================= */
const cv=$('#cv'), g=cv.getContext('2d'); let W=360,H=220;
const R3={w:0,h:0,off:null,octx:null,img:null,px:null,zb:null,rs:1};
function resizeCv(){
  const r=$('#view').getBoundingClientRect(); W=Math.max(300,Math.round(r.width-2));
  cv.width=W;cv.height=H;cv.style.width=W+'px';cv.style.height=H+'px';
  R3.rs=W<=460?1.5:1.2; R3.w=Math.round(W*R3.rs);R3.h=Math.round(H*R3.rs);
  R3.off=document.createElement('canvas');R3.off.width=R3.w;R3.off.height=R3.h;R3.octx=R3.off.getContext('2d');
  R3.img=R3.octx.createImageData(R3.w,R3.h);R3.px=new Uint32Array(R3.img.data.buffer);R3.zb=new Float32Array(R3.w*R3.h);
  viewSig='';
}
function metal(x0,y0,y1,c0,c1,c2){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,c0);gr.addColorStop(.5,c1);gr.addColorStop(1,c2);return gr}

/* ---- 相机 ---- */
const CAMS={lathe:{yaw:0.34,pitch:0.26,dist:320,t:[-15,8,-8]},mill:{yaw:0.45,pitch:0.55,dist:255,t:[32,-6,-26]}};
let CAM0={yaw:0.34,pitch:0.26,dist:320}, CAM_T=[-15,8,-8];
let cam={yaw:CAM0.yaw,pitch:CAM0.pitch,dist:CAM0.dist}, camAnim=false, camTouched=false;
function camSetFor(type){const c=CAMS[type];CAM0={yaw:c.yaw,pitch:c.pitch,dist:c.dist};CAM_T=c.t.slice();cam={yaw:c.yaw,pitch:c.pitch,dist:c.dist};camAnim=false;viewSig=''}
let CB={px:0,py:0,pz:0,rx:0,ry:0,rz:0,ux:0,uy:0,uz:0,fx:0,fy:0,fz:0,f:300};
function camBasis(){
  const cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
  CB.px=CAM_T[0]+cam.dist*cp*Math.sin(cam.yaw);CB.py=CAM_T[1]+cam.dist*sp;CB.pz=CAM_T[2]+cam.dist*cp*Math.cos(cam.yaw);
  let fx=CAM_T[0]-CB.px,fy=CAM_T[1]-CB.py,fz=CAM_T[2]-CB.pz;const fl=Math.hypot(fx,fy,fz);fx/=fl;fy/=fl;fz/=fl;
  let rx=-fz,ry=0,rz=fx;const rl=Math.hypot(rx,rz);rx/=rl;rz/=rl;
  CB.fx=fx;CB.fy=fy;CB.fz=fz;CB.rx=rx;CB.ry=ry;CB.rz=rz;
  CB.ux=ry*fz-rz*fy;CB.uy=rz*fx-rx*fz;CB.uz=rx*fy-ry*fx;
  CB.f=(R3.h/2)/Math.tan(0.36);  // 垂直视角约 41°
}
function proj(x,y,z){ // 返回屏幕(CSS 像素)坐标,供标签/小图标用
  const dx=x-CB.px,dy=y-CB.py,dz=z-CB.pz;
  const xc=dx*CB.rx+dy*CB.ry+dz*CB.rz, yc=dx*CB.ux+dy*CB.uy+dz*CB.uz, zc=dx*CB.fx+dy*CB.fy+dz*CB.fz;
  const k=CB.f/zc/R3.rs; return [W/2+xc*k,H/2-yc*k,zc];
}
/* ---- 几何生成 ---- */
const mkTri=(a,b,c,na,nb,nc,col,spc,ga,gb,gc)=>({a,b,c,na,nb,nc,col,spc:spc||0,ga,gb,gc});
function addQuad(L,p0,p1,p2,p3,n,col,spc){L.push(mkTri(p0,p1,p2,n,n,n,col,spc));L.push(mkTri(p0,p2,p3,n,n,n,col,spc))}
function addBox(L,x0,x1,y0,y1,z0,z1,col,spc){
  const v=(x,y,z)=>[x,y,z];
  addQuad(L,v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1),[0,0,1],col,spc);
  addQuad(L,v(x1,y0,z0),v(x0,y0,z0),v(x0,y1,z0),v(x1,y1,z0),[0,0,-1],col,spc);
  addQuad(L,v(x0,y1,z1),v(x1,y1,z1),v(x1,y1,z0),v(x0,y1,z0),[0,1,0],col,spc);
  addQuad(L,v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1),[0,-1,0],col,spc);
  addQuad(L,v(x1,y0,z1),v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),[1,0,0],col,spc);
  addQuad(L,v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0),[-1,0,0],col,spc);
}
const SEG=32;
function addCylX(L,x0,x1,r,col,spc,capL,capR,glint){
  for(let k=0;k<SEG;k++){
    const a0=k/SEG*Math.PI*2,a1=(k+1)/SEG*Math.PI*2;
    const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const p00=[x0,r*c0,r*s0],p10=[x1,r*c0,r*s0],p11=[x1,r*c1,r*s1],p01=[x0,r*c1,r*s1];
    const n0=[0,c0,s0],n1=[0,c1,s1];
    const A=glint?a0:null,B=glint?a1:null;
    L.push(mkTri(p00,p10,p11,n0,n0,n1,col,spc,A,A,B));
    L.push(mkTri(p00,p11,p01,n0,n1,n1,col,spc,A,B,B));
    if(capL) L.push(mkTri([x0,0,0],p01,p00,[-1,0,0],[-1,0,0],[-1,0,0],col,spc));
    if(capR) L.push(mkTri([x1,0,0],p10,p11,[1,0,0],[1,0,0],[1,0,0],col,spc));
  }
}
function addRing(L,x,ra,rb,nx,col,spc){ // 圆环(轴肩), 轴线沿 x
  for(let k=0;k<SEG;k++){
    const a0=k/SEG*Math.PI*2,a1=(k+1)/SEG*Math.PI*2;
    const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const n=[nx,0,0];
    addQuad(L,[x,ra*c0,ra*s0],[x,rb*c0,rb*s0],[x,rb*c1,rb*s1],[x,ra*c1,ra*s1],n,col,spc);
  }
}
const STATIC=[]; // 几何在 p9b_models.js 里生成
/* 工件: 按当前轮廓(半径随 Z 变化)旋转生成 */
let barCache={pv:-1,tris:[]};
function barTris(){
  if(barCache.pv===S.pv) return barCache.tris;
  const L=[], col=[196,210,226], iEnd=pidx(S.faceZ), runs=[];
  let st=0,d=S.prof[0];
  for(let i=1;i<=iEnd;i++){ if(Math.abs(S.prof[i]-d)>1e-4){runs.push([st===0?BAR.z0:BAR.z0+(st-.5)*RES,BAR.z0+(i-.5)*RES,d]);st=i;d=S.prof[i]} }
  runs.push([st===0?BAR.z0:BAR.z0+(st-.5)*RES,S.faceZ,d]);
  runs.forEach((r,k)=>{
    addCylX(L,r[0],r[1],r[2]/2,col,.7,false,false,true);
    if(k<runs.length-1){const n=runs[k+1][2]/2,m=r[2]/2; if(n<m-1e-6) addRing(L,r[1],n,m,1,[214,226,240],.6); else if(n>m+1e-6) addRing(L,r[1],m,n,-1,[170,184,200],.4)}
  });
  const last=runs[runs.length-1];
  for(let k=0;k<SEG;k++){const a0=k/SEG*Math.PI*2,a1=(k+1)/SEG*Math.PI*2,r=last[2]/2;
    L.push(mkTri([S.faceZ,0,0],[S.faceZ,r*Math.cos(a0),r*Math.sin(a0)],[S.faceZ,r*Math.cos(a1),r*Math.sin(a1)],[1,0,0],[1,0,0],[1,0,0],[225,235,246],.8))}
  barCache={pv:S.pv,tris:L};return L;
}
/* ---- 软件光栅化 ---- */
const LIGHT=(()=>{const l=Math.hypot(.45,.85,.55);return[.45/l,.85/l,.55/l]})();
let SV={x:0,y:0,z:0,i:0,s:0};
function shadeV(P,N,spc,ga){
  const vx=CB.px-P[0],vy=CB.py-P[1],vz=CB.pz-P[2],vl=Math.hypot(vx,vy,vz)||1;
  let nx=N[0],ny=N[1],nz=N[2];
  const dv=(nx*vx+ny*vy+nz*vz)/vl; if(dv<0){nx=-nx;ny=-ny;nz=-nz}
  const dl=Math.max(0,nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2]);
  const dh=Math.max(0,Math.abs(dv));
  let I=.32+.5*dl+.32*dh;
  let S_=0;
  if(spc>0){
    let hx=LIGHT[0]+vx/vl,hy=LIGHT[1]+vy/vl,hz=LIGHT[2]+vz/vl;const hl=Math.hypot(hx,hy,hz)||1;
    const nh=Math.max(0,(nx*hx+ny*hy+nz*hz)/hl);S_=spc*Math.pow(nh,22)*.55;
  }
  if(ga!=null&&ga!==undefined&&S.spindle&&S.power){const w=Math.max(0,Math.cos(ga-T*7));I+=.28*w*w*w*w}
  SV.i=I;SV.s=S_;
  // 屏幕坐标
  const dx=P[0]-CB.px,dy=P[1]-CB.py,dz=P[2]-CB.pz;
  const zc=dx*CB.fx+dy*CB.fy+dz*CB.fz;
  SV.z=zc;
  if(zc<4){SV.x=NaN;return}
  const k=CB.f/zc;
  SV.x=R3.w/2+(dx*CB.rx+dy*CB.ry+dz*CB.rz)*k;
  SV.y=R3.h/2-(dx*CB.ux+dy*CB.uy+dz*CB.uz)*k;
}
function projTri(t){
  shadeV(t.a,t.na,t.spc,t.ga);const x0=SV.x,y0=SV.y,z0=1/SV.z,i0=SV.i,s0=SV.s;if(x0!==x0)return null;
  shadeV(t.b,t.nb,t.spc,t.gb);const x1=SV.x,y1=SV.y,z1=1/SV.z,i1=SV.i,s1=SV.s;if(x1!==x1)return null;
  shadeV(t.c,t.nc,t.spc,t.gc);const x2=SV.x,y2=SV.y,z2=1/SV.z,i2=SV.i,s2=SV.s;if(x2!==x2)return null;
  const w=R3.w,h=R3.h;
  let minx=Math.floor(Math.min(x0,x1,x2)),maxx=Math.ceil(Math.max(x0,x1,x2)),miny=Math.floor(Math.min(y0,y1,y2)),maxy=Math.ceil(Math.max(y0,y1,y2));
  if(maxx<0||maxy<0||minx>=w||miny>=h) return null;
  const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0); if(Math.abs(area)<1e-7) return null;
  return {x0,y0,z0,i0,s0,x1,y1,z1,i1,s1,x2,y2,z2,i2,s2,minx,maxx,miny,maxy,inv:1/area,col:t.col};
}
function rasterPT(p){
  const w=R3.w,h=R3.h;
  const miny=Math.max(0,p.miny),maxy=Math.min(h-1,p.maxy);
  const {x0,y0,z0,i0,s0,x1,y1,z1,i1,s1,x2,y2,z2,i2,s2,inv}=p;
  const cr=p.col[0],cg=p.col[1],cb=p.col[2], px=R3.px, zb=R3.zb;
  const dw0=(y1-y2)*inv, dw1=(y2-y0)*inv;
  const dz=dw0*z0+dw1*z1-(dw0+dw1)*z2, dI=dw0*i0+dw1*i1-(dw0+dw1)*i2, dS=dw0*s0+dw1*s1-(dw0+dw1)*s2;
  for(let y=miny;y<=maxy;y++){
    const py=y+.5;
    // 与三条边求交,只扫描三角形实际覆盖的区间
    let xl=1e9,xr=-1e9,t;
    if((y0<=py)!==(y1<=py)){t=x0+(py-y0)*(x1-x0)/(y1-y0);if(t<xl)xl=t;if(t>xr)xr=t}
    if((y1<=py)!==(y2<=py)){t=x1+(py-y1)*(x2-x1)/(y2-y1);if(t<xl)xl=t;if(t>xr)xr=t}
    if((y2<=py)!==(y0<=py)){t=x2+(py-y2)*(x0-x2)/(y0-y2);if(t<xl)xl=t;if(t>xr)xr=t}
    if(xl>xr) continue;
    let xa=Math.ceil(xl-.5-1e-4),xb=Math.floor(xr-.5+1e-4);
    if(xa<0)xa=0; if(xb>w-1)xb=w-1; if(xa>xb) continue;
    const qx=xa+.5;
    const w0=((x1-qx)*(y2-py)-(x2-qx)*(y1-py))*inv;
    const w1=((x2-qx)*(y0-py)-(x0-qx)*(y2-py))*inv;
    let z=w0*z0+w1*z1+(1-w0-w1)*z2, I=w0*i0+w1*i1+(1-w0-w1)*i2, Sp=w0*s0+w1*s1+(1-w0-w1)*s2;
    let idx=y*w+xa;
    for(let x=xa;x<=xb;x++,idx++,z+=dz,I+=dI,Sp+=dS){
      if(z<=zb[idx]) continue;
      zb[idx]=z;
      const sp=Sp*255;
      let r=cr*I+sp,gg=cg*I+sp,b=cb*I+sp;
      r=r>255?255:r;gg=gg>255?255:gg;b=b>255?255:b;
      px[idx]=0xff000000|((b|0)<<16)|((gg|0)<<8)|(r|0);
    }
  }
}
function rasterTri(t){const p=projTri(t); if(p) rasterPT(p)}
/* 静态几何的投影结果按相机缓存:相机不动时(比如主轴转动)不用重算 */
let projCache={key:'',lathe:[],mill:[]};
function staticProj(kind){
  const key=[cam.yaw.toFixed(4),cam.pitch.toFixed(4),cam.dist.toFixed(2),CAM_T[0],CAM_T[1],CAM_T[2],R3.w,R3.h,STATIC.length,STATICM.length].join('|');
  if(projCache.key!==key){projCache={key,lathe:null,mill:null}}
  if(!projCache[kind]){const src=kind==='mill'?STATICM:STATIC,out=[];for(const t of src){const p=projTri(t);if(p)out.push(p)}projCache[kind]=out}
  return projCache[kind];
}
function r3Clear(){
  const w=R3.w,h=R3.h,px=R3.px;
  for(let y=0;y<h;y++){
    const t=y/h, r=(16+10*t)|0, gg=(24+12*t)|0, b=(34+16*t)|0, c=0xff000000|(b<<16)|(gg<<8)|r;
    px.fill(c,y*w,(y+1)*w);
  }
  R3.zb.fill(0);
}
/* ---- 画面绘制 ---- */
let viewSig='';
function drawView(){
  if(camAnim){
    const k=0.18;cam.yaw+=(CAM0.yaw-cam.yaw)*k;cam.pitch+=(CAM0.pitch-cam.pitch)*k;cam.dist+=(CAM0.dist-cam.dist)*k;
    if(Math.abs(cam.yaw-CAM0.yaw)<.002&&Math.abs(cam.pitch-CAM0.pitch)<.002&&Math.abs(cam.dist-CAM0.dist)<.5){cam.yaw=CAM0.yaw;cam.pitch=CAM0.pitch;cam.dist=CAM0.dist;camAnim=false}
  }
  const animating=(S.spindle&&S.power)||S.alarm||S.chips.length||(T-S.cutT<.4)||camAnim||(S.run&&S.run.on);
  const sig=[S.type,S.xm,S.ym,S.zm,S.pv,S.hv,S.tool,cam.yaw.toFixed(3),cam.pitch.toFixed(3),cam.dist.toFixed(1),S.power,LV&&LV.key].join('|');
  if(!animating&&sig===viewSig) return;
  viewSig=sig;
  camBasis();
  r3Clear();
  const L=[];
  if(S.type==='mill'){ millTools(L); staticProj('mill').forEach(rasterPT); millStock().forEach(rasterTri); L.forEach(rasterTri); }
  else { jawsTris(L);toolTris(L); staticProj('lathe').forEach(rasterPT);barTris().forEach(rasterTri);L.forEach(rasterTri); }
  R3.octx.putImageData(R3.img,0,0);
  g.imageSmoothingEnabled=true;g.drawImage(R3.off,0,0,W,H);
  overlay();
}
function dashLine(a,b,col){g.strokeStyle=col;g.lineWidth=1;g.setLineDash([8,3,2,3]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([])}
let labRects=[];
let labelsOn=true;try{labelsOn=localStorage.getItem('cnc_labels')!=='0'}catch(e){}
function label(txt,p,col){ if(!labelsOn) return; g.font='11px system-ui,sans-serif';const w=g.measureText(txt).width+6;let x=p[0]-3,y=p[1]-11;
  for(let t=0;t<6;t++){ const hit=labRects.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+15>r[1]); if(!hit)break; y+=16; }
  x=clamp(x,2,W-w-2);y=clamp(y,2,H-17);labRects.push([x,y,w,15]);
  g.fillStyle='rgba(8,12,18,.7)';g.fillRect(x,y,w,15);g.fillStyle=col||'#d3deea';g.fillText(txt,x+3,y+11) }
function overlay(){
  labRects=[];
  if(S.type==='mill') return overlayMill();
  // 中心线
  dashLine(proj(-135,0,0),proj(150,0,0),'rgba(255,200,80,.6)');
  // 文字标注
  label('卡盘 Chuck',proj(-92,50,0));
  label('工件 Workpiece',proj(-38,24,0));
  const tx=zp(),ty=xp()/2;
  label('刀架 Turret',proj(tx+48,ty+32,-58));
  label('刀尖 Tip',proj(tx-2,ty-3,6),'#ffd44d');
  // 刀尖标记
  const tp=proj(tx,ty,0);g.strokeStyle='#ffd44d';g.lineWidth=1.5;g.beginPath();g.arc(tp[0],tp[1],5,0,Math.PI*2);g.stroke();
  // 切屑
  const cutting=T-S.cutT<0.12;
  if(cutting){for(let k=0;k<3;k++)S.chips.push({x:tx,y:ty,z:2,vx:-10+Math.random()*50,vy:20+Math.random()*50,vz:Math.random()*30,l:.5})}
  for(let k=S.chips.length-1;k>=0;k--){const c=S.chips[k];c.l-=1/60;c.x+=c.vx/60;c.y+=c.vy/60;c.z+=c.vz/60;c.vy-=170/60;if(c.l<=0){S.chips.splice(k,1);continue}
    const p=proj(c.x,c.y,c.z);g.fillStyle=`rgba(255,${150+Math.random()*90|0},60,${Math.min(1,c.l*2)})`;g.fillRect(p[0],p[1],2.6,2.6)}
  // 主轴转动提示
  if(S.spindle&&S.power){if(labelsOn){g.fillStyle='#3ddc84';g.font='bold 11px system-ui';g.fillText('S500 ↻ 主轴转',W/2-30,H-8)}}
  // 坐标轴小图标(跟随视角)
  const gx=34,gy=H-34,len=24;
  const axes=[[[1,0,0],'Z 长度','#6aa8ff'],[[0,1,0],'X 直径','#6fe39a'],[[0,0,1],'',' #888']];
  axes.slice(0,2).forEach(([v,lb,cl])=>{
    const sx_=v[0]*CB.rx+v[1]*CB.ry+v[2]*CB.rz, sy_=-(v[0]*CB.ux+v[1]*CB.uy+v[2]*CB.uz);
    g.strokeStyle=cl;g.lineWidth=2.5;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+sx_*len,gy+sy_*len);g.stroke();
    if(labelsOn){g.fillStyle=cl;g.font='bold 11px system-ui';g.fillText('+'+lb,gx+sx_*(len+4)-(sx_<0?26:0),gy+sy_*(len+4)+4)}
  });
  drawInset();
  if(S.alarm&&Math.floor(T*3)%2===0){g.fillStyle='rgba(255,40,40,.16)';g.fillRect(0,0,W,H)}
}
function drawInset(){
  const Z=zp(), X=xp();
  const iw=132, ih=96, ix=6, iy=6, IS=16;
  const near=Z>S.faceZ-10&&Z<S.faceZ+8&&Math.abs(X/2-S.prof[pidx(clamp(Z,BAR.z0,S.faceZ))]/2)<8;
  if(!near) return;
  g.save();
  g.beginPath();g.roundRect?g.roundRect(ix,iy,iw,ih,8):g.rect(ix,iy,iw,ih);g.clip();
  g.fillStyle='#05080c';g.fillRect(ix,iy,iw,ih);
  const cx=ix+iw/2, cy=iy+ih/2;
  g.beginPath();
  let started=false;
  const z0=Z-iw/2/IS, z1=Z+iw/2/IS;
  const zs=Math.max(BAR.z0,z0), ze=Math.min(S.faceZ,z1);
  if(ze>zs){
    for(let z=zs;z<=ze+1e-9;z+=0.1){const px=cx+(z-Z)*IS, py=cy+(X/2-S.prof[pidx(z)]/2)*IS; if(!started){g.moveTo(px,iy+ih+2);g.lineTo(px,py);started=true}else g.lineTo(px,py)}
    g.lineTo(cx+(ze-Z)*IS,iy+ih+2);g.closePath();
    g.fillStyle=metal(0,iy,iy+ih,'#e0e8f0','#8fa1b4','#4d5a68');g.fill();
    g.strokeStyle='#fff';g.lineWidth=1;g.stroke();
  }
  g.fillStyle='#f1c40f';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+30,cy-6);g.lineTo(cx+22,cy-30);g.closePath();g.fill();
  g.fillStyle='#8a97a6';g.fillRect(cx+12,cy-52,60,26);
  if(T-S.cutT<.15){ g.fillStyle='rgba(255,200,80,.9)';for(let k=0;k<7;k++)g.fillRect(cx+Math.random()*24-6,cy-Math.random()*22,3,3) }
  g.restore();
  g.strokeStyle=T-S.cutT<.15?'#ff7a3d':'#ffb020';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(ix,iy,iw,ih,8):g.rect(ix,iy,iw,ih);g.stroke();
  g.fillStyle='#ffb020';g.font='bold 10px system-ui';g.fillText('🔍 放大 ×10 (侧面)',ix+6,iy+ih-6);
}
/* ---- 触摸/鼠标 拖动旋转 + 双指缩放 + 复位 ---- */
(function(){
  const ptrs=new Map(); let pd=0;
  cv.addEventListener('pointerdown',e=>{
    ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(ptrs.size===2){const a=[...ptrs.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}
    camAnim=false;
  });
  cv.addEventListener('pointermove',e=>{
    const p=ptrs.get(e.pointerId); if(!p) return;
    const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX;p.y=e.clientY;
    if(ptrs.size===1){ cam.yaw-=dx*0.009; cam.pitch=clamp(cam.pitch+dy*0.009,0.02,1.5); markCam(); }
    else if(ptrs.size===2){ const a=[...ptrs.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); if(pd>0){cam.dist=clamp(cam.dist*pd/d,170,560)} pd=d; markCam(); }
  });
  const up=e=>{ptrs.delete(e.pointerId);pd=0};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*(1+e.deltaY*0.001),170,560);markCam()},{passive:false});
  cv.addEventListener('dblclick',()=>resetCam());
  function markCam(){ if(!camTouched){camTouched=true;$('#camHint').style.opacity=0} }
  window.resetCam=function(){camAnim=true};
})();
function syncLbl(){const b=$('#lblBtn');b.classList.toggle('off',!labelsOn);b.textContent=labelsOn?'🏷 标签':'🏷 标签 关';$('#camHint').style.display=labelsOn?'':'none';viewSig=''}
$('#lblBtn').onclick=()=>{labelsOn=!labelsOn;try{localStorage.setItem('cnc_labels',labelsOn?'1':'0')}catch(e){}syncLbl();toast(labelsOn?'文字说明已显示':'文字说明已隐藏,再点一次可显示',1200)};
syncLbl();
$('#camReset').onclick=()=>{ resetCam(); toast('视角已复位',900) };

