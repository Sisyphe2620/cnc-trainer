/* ================= 精致设备模型(车床 + 铣床) =================
   通用图元: addCone(任意方向圆台/圆柱) addCBox(倒角盒子) addFloor(地砖)
   世界坐标 —— 车床: x=Z(沿床身) y=X/2(上) z=朝向观察者
              铣床: x=X y=Z(上) z=-Y                                   */
const C={
  paint:[78,96,120], paint2:[106,126,150], paint3:[60,74,94], dark:[44,52,64], dark2:[28,34,44],
  steel:[180,194,210], steel2:[130,144,160], orange:[238,150,30], yel:[246,200,30],
  blue:[44,92,138], blue2:[66,120,172], white:[238,242,248], rubber:[34,38,46],
  f1:[21,27,37], f2:[27,34,45]
};
function addCone(L,p0,p1,r0,r1,col,spc,seg,cap0,cap1){
  seg=seg||20;
  let dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2];const len=Math.hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len;
  let ux,uy,uz;
  if(Math.abs(dy)<.9){ux=-dz;uy=0;uz=dx}else{ux=0;uy=dz;uz=-dy}
  const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
  const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
  const dr=r0-r1, nl=Math.hypot(len,dr);
  const ring=[];
  for(let k=0;k<=seg;k++){
    const a=k/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
    const rx=ux*ca+vx*sa,ry=uy*ca+vy*sa,rz=uz*ca+vz*sa;
    ring.push({A:[p0[0]+rx*r0,p0[1]+ry*r0,p0[2]+rz*r0],B:[p1[0]+rx*r1,p1[1]+ry*r1,p1[2]+rz*r1],
      n:[(rx*len+dx*dr)/nl,(ry*len+dy*dr)/nl,(rz*len+dz*dr)/nl]});
  }
  const nd=[-dx,-dy,-dz],pd=[dx,dy,dz];
  for(let k=0;k<seg;k++){
    const a=ring[k],b=ring[k+1];
    L.push(mkTri(a.A,a.B,b.B,a.n,a.n,b.n,col,spc));
    L.push(mkTri(a.A,b.B,b.A,a.n,b.n,b.n,col,spc));
    if(cap0&&r0>0) L.push(mkTri(p0,b.A,a.A,nd,nd,nd,col,spc));
    if(cap1&&r1>0) L.push(mkTri(p1,a.B,b.B,pd,pd,pd,col,spc));
  }
}
const cylX=(L,x0,x1,cy,cz,r,col,spc,seg,c0,c1)=>addCone(L,[x0,cy,cz],[x1,cy,cz],r,r,col,spc,seg,c0,c1);
const cylY=(L,cx,cz,y0,y1,r,col,spc,seg,c0,c1)=>addCone(L,[cx,y0,cz],[cx,y1,cz],r,r,col,spc,seg,c0,c1);
const cylZ=(L,cx,cy,z0,z1,r,col,spc,seg,c0,c1)=>addCone(L,[cx,cy,z0],[cx,cy,z1],r,r,col,spc,seg,c0,c1);
const tube=(L,a,b,r,col,spc)=>addCone(L,a,b,r,r,col,spc,8,false,false);
function addCBox(L,x0,x1,y0,y1,z0,z1,b,col,col2,spc){
  addBox(L,x0,x1,y0,y1-b,z0,z1,col,spc);
  const y=y1-b,s=Math.SQRT1_2;
  addQuad(L,[x0,y,z1],[x1,y,z1],[x1-b,y1,z1-b],[x0+b,y1,z1-b],[0,s,s],col2,spc);
  addQuad(L,[x1,y,z0],[x0,y,z0],[x0+b,y1,z0+b],[x1-b,y1,z0+b],[0,s,-s],col2,spc);
  addQuad(L,[x1,y,z1],[x1,y,z0],[x1-b,y1,z0+b],[x1-b,y1,z1-b],[s,s,0],col2,spc);
  addQuad(L,[x0,y,z0],[x0,y,z1],[x0+b,y1,z1-b],[x0+b,y1,z0+b],[-s,s,0],col2,spc);
  addQuad(L,[x0+b,y1,z1-b],[x1-b,y1,z1-b],[x1-b,y1,z0+b],[x0+b,y1,z0+b],[0,1,0],col2,spc);
}
function addFloor(L,y,x0,x1,z0,z1,st){
  let ix=0;
  for(let x=x0;x<x1;x+=st,ix++){let iz=0;for(let z=z0;z<z1;z+=st,iz++){
    addQuad(L,[x,y,z+st],[x+st,y,z+st],[x+st,y,z],[x,y,z],[0,1,0],((ix+iz)&1)?C.f1:C.f2,0)}}
}
const topQ=(L,x0,x1,y,z0,z1,col,spc)=>addQuad(L,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],col,spc||0);
const frontQ=(L,x0,x1,y0,y1,z,col,spc)=>addQuad(L,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],[0,0,1],col,spc||0);

/* ---------------- 车床:静态部分 ---------------- */
(function(){
  const L=STATIC;L.length=0;
  const FY=-124;
  addFloor(L,FY,-330,420,-300,260,75);
  // 地面黄色安全线
  [[-175,275,-137,-133],[-175,275,64,68]].forEach(r=>topQ(L,r[0],r[1],FY+.2,r[2],r[3],C.yel,.2));
  [[-179,-175,-137,68],[271,275,-137,68]].forEach(r=>topQ(L,r[0],r[1],FY+.2,r[2],r[3],C.yel,.2));
  // 底柜
  addBox(L,-146,-138,FY,FY+8,-100,36,C.dark2,.1);                       // 左脚
  addCBox(L,-150,242,FY+8,-84,-112,48,3,C.paint3,C.paint2,.15);
  addBox(L,-148,240,FY,FY+8,-108,44,C.dark2,.1);                         // 踢脚板
  [[-138,-58],[-48,32],[42,122],[132,214]].forEach((r,i)=>{              // 前门板 + 拉手
    frontQ(L,r[0],r[1],-112,-92,48.4,[66,80,100],.2);
    addBox(L,r[0]+2,r[0]+4,-112,-92,48,49,C.dark,.2);
    addBox(L,r[1]-8,r[1]-5,-106,-96,48.4,52,C.steel2,.6);
  });
  for(let k=0;k<7;k++) addBox(L,-151.5,-150,-110+k*3.2,-108.4+k*3.2,-80,-30,C.dark2,.1);   // 侧面散热槽
  // 床身
  addCBox(L,-140,244,-84,-52,-108,44,4,C.paint,C.paint2,.2);
  addBox(L,-140,244,-84,-76,36,50,C.paint3,.15);                          // 床身前裙边
  [[-96,-80],[-20,-4]].forEach(r=>{                                       // 导轨
    addBox(L,-140,244,-52,-47,r[0],r[1],C.steel2,.55);
    topQ(L,-140,244,-46.9,r[0]+1,r[1]-1,C.steel,.8);
  });
  cylX(L,-108,238,-49.5,-50,2.4,C.steel,.8,8,false,false);                // 丝杆
  addBox(L,-108,-100,-54,-46,-56,-44,C.dark,.3);addBox(L,230,238,-54,-46,-56,-44,C.dark,.3);
  for(let k=0;k<24;k++) addBox(L,-100+k*14.5,-98+k*14.5,-53.5,-52,42,44,C.steel2,.3);       // 齿条
  // 前排屑盘(不锈钢)
  addBox(L,-112,244,-66,-60,44,74,C.steel2,.6);
  addBox(L,-112,244,-60,-54,72,76,C.steel,.7);
  topQ(L,-112,244,-59.9,46,72,[150,164,180],.7);
  // 后挡板
  addBox(L,-112,244,-52,60,-120,-112,C.paint3,.2);
  for(let k=0;k<5;k++) addBox(L,-70+k*66,-68+k*66,-52,60,-112,-111.2,C.dark2,.1);
  addBox(L,-112,244,60,64,-122,-110,C.steel2,.6);
  // 床头箱
  addCBox(L,-152,-112,-52,64,-66,66,4,C.paint2,[120,142,168],.25);
  addCBox(L,-157,-107,64,72,-70,70,2,C.paint,C.paint2,.3);
  addBox(L,-112,-110.6,52,60,-66,66,C.orange,.4);                          // 橙色装饰带
  addBox(L,-112,-110.4,-50,50,-52,52,C.dark,.3);                           // 前面板底
  [[44,44],[44,-44],[-44,44],[-44,-44]].forEach(p=>cylX(L,-110.4,-108.8,p[0],p[1],3.6,C.steel,.7,8,false,true));
  addBox(L,-111,-109.8,-46,-36,-18,18,C.yel,.5);                           // 铭牌
  addCBox(L,-154,-116,-40,52,-100,-66,3,C.paint,C.paint2,.2);              // 电机/皮带罩
  for(let k=0;k<6;k++) addBox(L,-152+k*6,-150+k*6,-36,48,-101,-100,C.dark2,.1);
  cylZ(L,-135,6,-112,-100,10,C.dark,.3,10,false,true);                      // 电机端盖
  // 工作灯
  cylY(L,-140,-52,72,122,2.5,C.steel2,.6,8,false,false);
  addBox(L,-140,-98,119,122,-54,-50,C.steel2,.6);
  addCone(L,[-98,121,-52],[-98,108,-52],7,15,C.dark,.3,12,true,false);
  addCone(L,[-98,108.2,-52],[-98,107,-52],12,12,[255,248,190],0,12,true,true);
  // 主轴法兰 + 卡盘
  cylX(L,-112,-105,0,0,55,C.dark,.4,32,false,true);
  cylX(L,-105,-95,0,0,49,C.dark2,.3,32,false,true);
  cylX(L,-95,-72,0,0,46,C.steel,.75,36,false,false);
  cylX(L,-91,-88,0,0,47.2,C.dark,.3,36,false,false);                       // 凹槽
  addCone(L,[-72,0,0],[-70,0,0],46,43,[200,212,226],.8,36,false,true);       // 前缘倒角
  addRing(L,-69.9,14,43,1,[88,102,118],.3);
  cylX(L,-70,-69.6,0,0,14,C.dark2,.2,24,false,true);                      // 中心孔
  // 尾座(收回状态)
  const d=12;
  addBox(L,174+d,238+d-8,-52,-38,-100,30,C.paint3,.2);
  addCBox(L,182+d,232+d-6,-38,24,-30,30,4,C.paint,C.paint2,.2);
  cylX(L,148+d,184+d,0,0,10.5,C.steel,.85,16,false,false);
  addCone(L,[132+d,0,0],[148+d,0,0],1.6,7,[90,100,112],.6,12,true,false);       // 死顶尖
  addBox(L,172+d,184+d,-8,8,-14,14,C.dark,.3);
  cylX(L,226+d,230+d,0,0,6,C.dark,.3,12,false,true);
  cylX(L,230+d,233+d,0,0,19,C.steel2,.6,20,false,true);                       // 手轮
  cylX(L,233+d,240+d,0,0,5,C.steel,.6,10,false,true);
  cylX(L,233+d,246+d,13,0,2,C.steel,.6,8,false,true);cylX(L,246+d,252+d,13,0,3.4,C.orange,.5,10,false,true);
  cylZ(L,208+d,24,-8,8,2.5,C.steel,.6,8,true,true);                          // 锁紧手柄
  cylY(L,208+d,0,24,36,2.2,C.steel,.6,8,false,false);cylY(L,208+d,0,36,38,3.6,C.orange,.5,10,true,true);
})();

/* ---------------- 车床:卡爪(随主轴转动) ---------------- */
function jawBox(L,ca,sa,r0,r1,o0,o1,x0,x1,col,spc){
  const P=(r,o,x)=>[x,r*ca-o*sa,r*sa+o*ca];
  const nr=[0,ca,sa],no=[0,-sa,ca],nx=[1,0,0],ng=v=>[-v[0],-v[1],-v[2]];
  addQuad(L,P(r0,o0,x1),P(r1,o0,x1),P(r1,o1,x1),P(r0,o1,x1),nx,col,spc);
  addQuad(L,P(r0,o1,x0),P(r1,o1,x0),P(r1,o0,x0),P(r0,o0,x0),ng(nx),col,spc);
  addQuad(L,P(r1,o0,x0),P(r1,o1,x0),P(r1,o1,x1),P(r1,o0,x1),nr,col,spc);
  addQuad(L,P(r0,o1,x0),P(r0,o0,x0),P(r0,o0,x1),P(r0,o1,x1),ng(nr),col,spc);
  addQuad(L,P(r0,o1,x0),P(r0,o1,x1),P(r1,o1,x1),P(r1,o1,x0),no,col,spc);
  addQuad(L,P(r0,o0,x1),P(r0,o0,x0),P(r1,o0,x0),P(r1,o0,x1),ng(no),col,spc);
}
function jawsTris(L){
  const ph=S.spindle&&S.power?T*6:0;
  for(let j=0;j<3;j++){
    const a=ph+j*Math.PI*2/3, ca=Math.cos(a), sa=Math.sin(a);
    jawBox(L,ca,sa,20.2,44,-6.8,6.8,-70,-62,[50,60,74],.3);      // 卡爪底座(滑块)
    jawBox(L,ca,sa,20.2,31,-5.6,5.6,-62,-52,[76,88,104],.5);     // 卡爪夹持台阶
    // 滑槽 + 螺栓 + 钥匙孔
    const P=(r,o,x)=>[x,r*ca-o*sa,r*sa+o*ca];
    addQuad(L,P(32,-1.2,-69.7),P(46,-1.2,-69.7),P(46,1.2,-69.7),P(32,1.2,-69.7),[1,0,0],[24,30,38],.1);
    [34,41].forEach(r=>{const c=P(r,0,-62);cylX(L,-62,-60.6,c[1],c[2],2.1,C.steel,.7,8,false,true)});
    const k=P(38,13,-70);cylX(L,-70,-67.8,k[1],k[2],3,C.dark2,.1,8,false,true);
  }
  // 卡盘外缘白色旋转标记
  const A=ph+0.6, A1=A+.14, rr=46.5;
  const Q=(x,a)=>[x,rr*Math.cos(a),rr*Math.sin(a)];
  addQuad(L,Q(-94,A),Q(-76,A),Q(-76,A1),Q(-94,A1),[0,Math.cos(A),Math.sin(A)],C.white,.4);
}

/* ---------------- 车床:拖板 / 刀架 / 刀具(随 X、Z 移动) ---------------- */
function toolTris(L){
  const tx=zp(), ty=xp()/2;
  // 大拖板 + 刮屑板
  addCBox(L,tx+14,tx+92,-52,-34,-104,16,3,C.blue,C.blue2,.35);
  addBox(L,tx+10,tx+14,-52,-36,-104,16,C.dark,.2);addBox(L,tx+92,tx+95,-52,-36,-104,16,C.dark,.2);
  // 溜板箱(挂在前面) + Z 向手轮
  addCBox(L,tx+26,tx+88,-84,-34,16,26,2,C.blue,C.blue2,.3);
  const hx=tx+57,hy=-60,th=tx*0.32;
  cylZ(L,hx,hy,26,29,15,C.steel2,.6,20,false,true);
  cylZ(L,hx,hy,29,34,5,C.steel,.7,10,false,true);
  for(let k=0;k<3;k++){const a=th+k*Math.PI*2/3;tube(L,[hx,hy,30],[hx+12*Math.cos(a),hy+12*Math.sin(a),30],1.6,C.steel2,.5)}
  cylZ(L,hx+11*Math.cos(th),hy+11*Math.sin(th),30,40,1.9,C.steel,.6,8,false,false);
  cylZ(L,hx+11*Math.cos(th),hy+11*Math.sin(th),40,46,3.4,C.orange,.5,10,false,true);
  // 中滑板:固定座 + 滑动立柱(X 轴上下)
  addCBox(L,tx+32,tx+72,-34,-8,-82,-34,3,C.paint3,C.paint,.3);
  addBox(L,tx+38,tx+66,-8,ty+4,-76,-40,C.steel2,.5);
  [tx+44,tx+60].forEach(x=>addBox(L,x,x+2,-8,ty+4,-40.2,-39,C.dark2,.1));
  addBox(L,tx+36,tx+68,-12,-8,-80,-36,C.dark,.3);
  // 刀架(圆盘形) + 压紧螺栓
  cylY(L,tx+48,-58,ty+4,ty+30,25,C.paint2,.45,16,false,true);
  cylY(L,tx+48,-58,ty+30,ty+34,19,C.steel2,.6,16,false,true);
  cylY(L,tx+48,-58,ty+34,ty+40,6.5,C.dark,.4,6,false,true);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;cylY(L,tx+48+16*Math.cos(a),-58+16*Math.sin(a),ty+34,ty+37,2.4,C.steel,.7,6,false,true)}
  // 刀杆 + 压板 + 螺钉 + 刀片
  addBox(L,tx,tx+62,ty+4,ty+16,-48,5,C.steel2,.6);
  addBox(L,tx+22,tx+58,ty+16,ty+22,-48,-6,C.steel,.6);
  [tx+30,tx+50].forEach(x=>cylY(L,x,-27,ty+22,ty+27,3.2,C.dark,.4,6,false,true));
  addBox(L,tx,tx+9,ty,ty+4.2,-3,3,[246,200,30],.8);                         // 刀片(刀尖在 tx,ty)
  addBox(L,tx+9,tx+14,ty+1,ty+4.2,-3,3,[200,160,20],.5);
  addBox(L,tx+4,tx+14,ty+4.2,ty+6.4,-2.6,2.6,C.orange,.5);                  // 刀片压块
  // 冷却液软管
  const H=[[tx+52,ty+40,-26],[tx+56,ty+54,-16],[tx+46,ty+64,-8],[tx+32,ty+64,-3],[tx+18,ty+54,0],[tx+10,ty+42,0]];
  for(let k=0;k<H.length-1;k++) tube(L,H[k],H[k+1],2.1,C.rubber,.35);
  addCone(L,H[H.length-1],[tx+4,ty+30,0],2.8,1.1,C.steel,.7,8,false,true);
}

/* ---------------- 铣床:静态部分 ---------------- */
(function(){
  const L=STATICM;L.length=0;
  const FY=-132;
  addFloor(L,FY,-380,420,-360,300,80);
  // 地面黄色安全线
  topQ(L,-210,230,FY+.2,100,104,C.yel,.2);topQ(L,-210,-206,FY+.2,-200,104,C.yel,.2);topQ(L,226,230,FY+.2,-200,104,C.yel,.2);
  // 底座柜体(带前门与散热槽)
  addCBox(L,-162,202,FY,-72,-156,84,3,C.paint3,C.paint2,.15);
  [[-150,-60],[-48,42],[54,144]].forEach(r=>{frontQ(L,r[0],r[1],FY+10,-84,84.4,[64,78,98],.2);addBox(L,r[1]-8,r[1]-5,-116,-100,84.4,88,C.steel2,.6)});
  for(let k=0;k<6;k++) addBox(L,202,203.4,FY+16+k*3.4,FY+18.4+k*3.4,-80,-20,C.dark2,.1);
  // Y 向鞍座 + X 向工作台
  addCBox(L,-154,194,-72,-46,-140,68,3,C.paint,C.paint2,.2);
  addBox(L,-154,194,-60,-52,68,80,C.paint3,.2);                              // 鞍座前护板
  [-120,0].forEach(z=>{addBox(L,-154,194,-46,-42,z,z+14,C.steel2,.55)});     // X 向导轨
  addCBox(L,-150,190,-42,-28,-122,52,2,C.steel2,[150,164,180],.5);            // 工作台
  [-100,-68,-36,-4,28].forEach(z=>topQ(L,-150,190,-27.85,z-4,z+4,C.dark2,.1));  // T 型槽
  [-100,-68,-36,-4,28].forEach(z=>{topQ(L,-150,190,-27.8,z-5.2,z-4,[170,184,200],.7);topQ(L,-150,190,-27.8,z+4,z+5.2,[170,184,200],.7)});
  // 手轮: X 向(工作台右端)与 Y 向(鞍座前面)
  const hw=(cx,cy,cz,axis)=>{
    if(axis==='x'){cylX(L,cx,cx+4,cy,cz,16,C.steel2,.6,20,false,true);cylX(L,cx+4,cx+9,cy,cz,5,C.steel,.7,10,false,true);cylX(L,cx+4,cx+16,cy+11,cz,2,C.steel,.6,8,false,false);cylX(L,cx+16,cx+22,cy+11,cz,3.4,C.orange,.5,10,false,true)}
    else{cylZ(L,cx,cy,cz,cz+4,16,C.steel2,.6,20,false,true);cylZ(L,cx,cy,cz+4,cz+9,5,C.steel,.7,10,false,true);cylZ(L,cx+11,cy,cz+4,cz+16,2,C.steel,.6,8,false,false);cylZ(L,cx+11,cy,cz+16,cz+22,3.4,C.orange,.5,10,false,true)}
  };
  hw(190,-35,-30,'x'); hw(30,-62,80,'z');
  // 立柱(背后) + 底座 + 导轨 + 筋板
  addCBox(L,-95,165,FY,-92,-176,-96,3,C.paint3,C.paint,.15);
  addCBox(L,-60,130,-92,184,-160,-108,4,[88,108,134],[116,138,164],.25);
  addBox(L,-30,100,-62,164,-108,-106,[52,62,78],.25);
  [-14,86].forEach(x=>addBox(L,x,x+5,-62,164,-106,-103.5,C.steel2,.6));
  [[-62,-60],[128,130]].forEach(r=>addBox(L,r[0]-10,r[1]+10,-80,150,-160,-110,C.paint3,.2));
  addCBox(L,-64,134,184,196,-164,-104,2,C.paint3,C.paint,.3);
  // 虎钳(几何位置与碰撞一致)
  addCBox(L,-36,96,-28,-20,-72,12,1.5,C.paint,C.paint2,.4);
  addBox(L,-32,0,-20,-8,-72,12,[60,72,88],.35);                              // 固定钳口
  addBox(L,60,92,-20,-8,-72,12,[60,72,88],.35);                              // 活动钳口
  addBox(L,-2,0,-18,-8,-72,12,C.steel,.7);addBox(L,60,62,-18,-8,-72,12,C.steel,.7);   // 钳口护板
  for(let k=0;k<5;k++){addBox(L,-2.4,-2,-17.5+k*2,-16.5+k*2,-72,12,C.dark2,.1);addBox(L,62,62.4,-17.5+k*2,-16.5+k*2,-72,12,C.dark2,.1)}
  [-72,2].forEach(z=>addBox(L,0,60,-20,-16,z,z+10,C.steel2,.55));            // 导轨
  [[-30,-66],[-30,6],[88,-66],[88,6]].forEach(p=>cylY(L,p[0],p[1],-20,-17,3.6,C.steel,.7,6,false,true));  // 压紧螺栓
  cylX(L,92,132,-14,-30,4.4,C.steel,.8,10,false,false);                        // 丝杆
  cylZ(L,132,-14,-52,-8,2,C.steel,.7,8,true,true);                            // 手柄杆
  cylZ(L,132,-14,-56,-52,4,C.orange,.5,10,true,true);cylZ(L,132,-14,-8,-4,4,C.orange,.5,10,true,true);
})();

/* ---------------- 铣床:主轴头 / 刀具(随 X、Y、Z 移动) ---------------- */
function millTools(L){
  const t=TOOLS[S.tool], o=OFFS.mill, px=S.xm-o.x, py=S.ym-o.y, pz=S.zm-o.z, cz=-py, R=t.r;
  const spin=S.spindle&&S.power, ph=spin?T*9:0, len=t.kind==='drill'?34:26;
  // 刀具:螺旋刃(高光随转动流动)
  const n=t.kind==='drill'?2:4, sl=12, hh=len/4;
  for(let s=0;s<4;s++){
    const y0=pz+s*hh, y1=y0+hh, tw0=s*.35+ph, tw1=(s+1)*.35+ph;
    for(let k=0;k<sl;k++){
      const a0=k/sl*Math.PI*2, a1=(k+1)/sl*Math.PI*2;
      const col=(k%(sl/n*1)<(sl/n)/2)?(t.kind==='drill'?[130,180,220]:[232,198,76]):(t.kind==='drill'?[84,120,152]:[150,126,48]);
      const A0=a0+tw0,A1=a1+tw0,B0=a0+tw1,B1=a1+tw1;
      const p00=[px+R*Math.cos(A0),y0,cz+R*Math.sin(A0)],p01=[px+R*Math.cos(A1),y0,cz+R*Math.sin(A1)];
      const p10=[px+R*Math.cos(B0),y1,cz+R*Math.sin(B0)],p11=[px+R*Math.cos(B1),y1,cz+R*Math.sin(B1)];
      const n0=[Math.cos(A0),0,Math.sin(A0)],n1=[Math.cos(A1),0,Math.sin(A1)],m0=[Math.cos(B0),0,Math.sin(B0)],m1=[Math.cos(B1),0,Math.sin(B1)];
      L.push(mkTri(p00,p10,p11,n0,m0,m1,col,.8));L.push(mkTri(p00,p11,p01,n0,m1,n1,col,.8));
    }
  }
  const e=[px,pz,cz];cylY(L,px,cz,pz-.01,pz,R,[255,230,120],.8,12,false,true);   // 刀底面
  // 刀柄(BT 锥柄)+ 夹头螺母 + 法兰 + 拉钉
  addCone(L,[px,pz+len-2,cz],[px,pz+len+8,cz],R+1,R+5,C.steel2,.7,16,false,false);   // 夹头螺母(锥形)
  addCone(L,[px,pz+len+8,cz],[px,pz+len+26,cz],11,19,[56,64,76],.6,20,false,false);   // 锥柄
  cylY(L,px,cz,pz+len+26,pz+len+34,24,C.dark,.5,24,false,true);                       // 法兰
  [-1,1].forEach(sg=>addBox(L,px+sg*22,px+sg*26,pz+len+27,pz+len+33,cz-5,cz+5,C.dark2,.2));
  // 主轴头
  cylY(L,px,cz,pz+len+34,pz+66,22,C.steel,.7,24,false,false);
  addCBox(L,px-30,px+30,pz+66,pz+112,cz-28,cz+28,3,C.blue,C.blue2,.35);
  addBox(L,px-31,px+31,pz+100,pz+104,cz-29,cz+29,C.orange,.4);                       // 橙色装饰带
  frontQ(L,px-20,px+20,pz+72,pz+94,cz+28.3,C.dark,.2);                                // 前面板
  // 电机 + 散热片 + 风扇罩
  cylY(L,px,cz,pz+112,pz+150,22,C.paint3,.4,24,false,false);
  for(let k=0;k<4;k++) cylY(L,px,cz,pz+116+k*8,pz+118+k*8,23.8,C.paint,.4,24,false,false);
  cylY(L,px,cz,pz+150,pz+160,19,C.dark,.3,24,false,true);
  // 横梁连到立柱
  addCBox(L,px-20,px+20,pz+82,pz+108,-110,cz-28,2,C.blue,C.blue2,.3);
  // 冷却喷嘴
  tube(L,[px+R+9,pz+len+26,cz+18],[px+R+9,pz+len+6,cz+22],1.8,C.rubber,.35);
  addCone(L,[px+R+9,pz+len+6,cz+22],[px+R+2,pz+4,cz+9],2.4,1.1,C.steel,.7,8,false,true);
}
