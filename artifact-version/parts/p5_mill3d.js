/* ================= 铣床 3D 场景 (世界坐标: x=X, y=Z(上), z=-Y) ================= */
function addCylY(L,cx,cz,y0,y1,r,col,spc,capT,capB){
  for(let k=0;k<24;k++){
    const a0=k/24*Math.PI*2,a1=(k+1)/24*Math.PI*2,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const p00=[cx+r*c0,y0,cz+r*s0],p10=[cx+r*c0,y1,cz+r*s0],p11=[cx+r*c1,y1,cz+r*s1],p01=[cx+r*c1,y0,cz+r*s1];
    const n0=[c0,0,s0],n1=[c1,0,s1];
    L.push(mkTri(p00,p11,p10,n0,n1,n0,col,spc));L.push(mkTri(p00,p01,p11,n0,n1,n1,col,spc));
    if(capT) L.push(mkTri([cx,y1,cz],p10,p11,[0,1,0],[0,1,0],[0,1,0],col,spc));
    if(capB) L.push(mkTri([cx,y0,cz],p01,p00,[0,-1,0],[0,-1,0],[0,-1,0],col,spc));
  }
}
const STATICM=[]; // 几何在 p9b_models.js 里生成
let mhCache={hv:-1,tris:[]};
function millStock(){
  if(mhCache.hv===S.hv) return mhCache.tris;
  const L=[], nx=MILL.nx, ny=MILL.ny, c=MILL.cell, hf=S.hf, B=-20;
  const H=(i,j)=>(i<0||j<0||i>=nx||j>=ny)?B:hf[j*nx+i];
  const colTop=h=>{const d=Math.min(1,-h/4);return [200-105*d,214-100*d,230-90*d]};
  for(let j=0;j<ny;j++){
    let i=0;
    while(i<nx){
      const h=hf[j*nx+i]; let e=i+1;
      while(e<nx&&Math.abs(hf[j*nx+e]-h)<1e-4) e++;
      const x0=i*c,x1=e*c,z0=-(j+1)*c,z1=-j*c;
      addQuad(L,[x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],[0,1,0],colTop(h),.5);
      i=e;
    }
  }
  const wc=[150,164,180];
  for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){ // 竖向墙: 在 x=(i+1)c, 在 (i,j) 与 (i+1,j) 之间
    const a=H(i,j),b=H(i+1,j); if(Math.abs(a-b)<1e-4) continue;
    const x=(i+1)*c,z0=-(j+1)*c,z1=-j*c,hi=Math.max(a,b),lo=Math.min(a,b);
    addQuad(L,[x,lo,z1],[x,lo,z0],[x,hi,z0],[x,hi,z1],[a>b?1:-1,0,0],wc,.3);
  }
  for(let i=0;i<nx;i++)for(let j=-1;j<ny;j++){ // 横向墙: 在 z=-(j+1)c... 位于 (i,j) 与 (i,j+1) 之间
    const a=H(i,j),b=H(i,j+1); if(Math.abs(a-b)<1e-4) continue;
    const z=-(j+1)*c,x0=i*c,x1=(i+1)*c,hi=Math.max(a,b),lo=Math.min(a,b);
    addQuad(L,[x1,lo,z],[x0,lo,z],[x0,hi,z],[x1,hi,z],[0,0,a>b?-1:1],wc,.3);
  }
  mhCache={hv:S.hv,tris:L};return L;
}
function overlayMill(){
  const t=TOOLS[S.tool], o=OFFS.mill, px=S.xm-o.x, py=S.ym-o.y, pz=S.zm-o.z;
  label('虎钳 Vise',proj(100,-8,-8));
  label('工件 Workpiece',proj(30,2,-62));
  label('主轴 Spindle',proj(px+28,pz+88,-py));
  label('刀具 Tool',proj(px+10,pz+6,-py+8),'#ffd44d');
  const tp=proj(px,pz,-py);g.strokeStyle='#ffd44d';g.lineWidth=1.5;g.beginPath();g.arc(tp[0],tp[1],5,0,Math.PI*2);g.stroke();
  if(T-S.cutT<0.12){for(let k=0;k<3;k++)S.chips.push({x:px,y:pz,z:-py,vx:-30+Math.random()*60,vy:20+Math.random()*50,vz:-30+Math.random()*60,l:.5})}
  for(let k=S.chips.length-1;k>=0;k--){const c=S.chips[k];c.l-=1/60;c.x+=c.vx/60;c.y+=c.vy/60;c.z+=c.vz/60;c.vy-=170/60;if(c.l<=0){S.chips.splice(k,1);continue}
    const p=proj(c.x,c.y,c.z);g.fillStyle=`rgba(255,${150+Math.random()*90|0},60,${Math.min(1,c.l*2)})`;g.fillRect(p[0],p[1],2.6,2.6)}
  if(labelsOn&&S.spindle&&S.power){g.fillStyle='#3ddc84';g.font='bold 11px system-ui';g.fillText('S'+S.rpm+' ↻ 主轴转',W/2-30,H-8)}
  const gx=W-40,gy=H-34,len=24;
  [[[1,0,0],'X 左右','#6aa8ff'],[[0,0,-1],'Y 前后','#ff9b6a'],[[0,1,0],'Z 上下','#6fe39a']].forEach(([v,lb,cl])=>{
    const sx_=v[0]*CB.rx+v[1]*CB.ry+v[2]*CB.rz, sy_=-(v[0]*CB.ux+v[1]*CB.uy+v[2]*CB.uz);
    g.strokeStyle=cl;g.lineWidth=2.5;g.beginPath();g.moveTo(gx,gy);g.lineTo(gx+sx_*len,gy+sy_*len);g.stroke();
    if(labelsOn){g.fillStyle=cl;g.font='bold 10px system-ui';g.fillText('+'+lb,gx+sx_*(len+3)-(sx_<0?32:0),gy+sy_*(len+3)+4)}
  });
  drawPlan(px,py,t.r);
  if(S.alarm&&Math.floor(T*3)%2===0){g.fillStyle='rgba(255,40,40,.16)';g.fillRect(0,0,W,H)}
}
let planCv=null,planSig='';
function drawPlan(px,py,R){
  const ix=6,iy=6,sz=100, lo=-14, span=88, k=sz/span;
  if(!planCv){planCv=document.createElement('canvas');planCv.width=MILL.nx;planCv.height=MILL.ny}
  const sg=S.hv+'|'+S.hf.length;
  if(sg!==planSig){
    planSig=sg;const pc=planCv.getContext('2d'),im=pc.createImageData(MILL.nx,MILL.ny);
    for(let j=0;j<MILL.ny;j++)for(let i=0;i<MILL.nx;i++){
      const h=S.hf[j*MILL.nx+i], v=Math.max(34,Math.min(214,214+h*8.5)), p=((MILL.ny-1-j)*MILL.nx+i)*4;
      im.data[p]=v;im.data[p+1]=v+6;im.data[p+2]=v+14;im.data[p+3]=255;
    }
    pc.putImageData(im,0,0);
  }
  g.save();g.beginPath();g.rect(ix,iy,sz,sz);g.clip();
  g.fillStyle='#0a1118';g.fillRect(ix,iy,sz,sz);
  const X=x=>ix+(x-lo)*k, Y=y=>iy+sz-(y-lo)*k;
  g.fillStyle='#3a4656';g.fillRect(X(-30),Y(68),30*k,76*k);g.fillRect(X(60),Y(68),30*k,76*k);
  g.imageSmoothingEnabled=false;g.drawImage(planCv,X(0),Y(60),60*k,60*k);g.imageSmoothingEnabled=true;
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.strokeRect(X(0),Y(60),60*k,60*k);
  // 原点标记
  g.fillStyle='#ffb020';g.beginPath();g.arc(X(0),Y(0),2.5,0,Math.PI*2);g.fill();
  g.strokeStyle='#ffd44d';g.lineWidth=1.5;g.beginPath();g.arc(X(px),Y(py),R*k,0,Math.PI*2);g.stroke();
  g.beginPath();g.moveTo(X(px)-3,Y(py));g.lineTo(X(px)+3,Y(py));g.moveTo(X(px),Y(py)-3);g.lineTo(X(px),Y(py)+3);g.stroke();
  g.restore();
  g.strokeStyle='#ffb020';g.lineWidth=2;g.strokeRect(ix,iy,sz,sz);
  g.fillStyle='#ffb020';g.font='bold 10px system-ui';g.fillText('俯视 Top view',ix+4,iy+sz-4);
}
