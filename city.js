// ===== city helpers: grid, textures, roads, lamps =====
const UP=new THREE.Vector3(0,1,0),EMPTY=[];
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
class Grid{
 constructor(cs){this.cs=cs;this.m=new Map();}
 add(b){const cs=this.cs,e=3;
  for(let i=Math.floor((b.x-b.hw-e)/cs);i<=Math.floor((b.x+b.hw+e)/cs);i++)for(let j=Math.floor((b.z-b.hd-e)/cs);j<=Math.floor((b.z+b.hd+e)/cs);j++){
   const k=i+','+j;let a=this.m.get(k);if(!a)this.m.set(k,a=[]);a.push(b);}}
 near(x,z){return this.m.get(Math.floor(x/this.cs)+','+Math.floor(z/this.cs))||EMPTY;}
}
function inst(geo,mat,arr){
 const m=new THREE.InstancedMesh(geo,mat,arr.length),d=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
 arr.forEach((a,i)=>{q.setFromAxisAngle(UP,a.ry||0);p.set(a.x,a.y||0,a.z);s.set(a.sx||1,a.sy||1,a.sz||1);d.compose(p,q,s);m.setMatrixAt(i,d);if(a.c!=null)m.setColorAt(i,new THREE.Color(a.c));});
 m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;return m;
}
// merged-box builder with window UVs
function BB(){return{p:[],n:[],uv:[],c:[],i:[]};}
const WINW=3.4*8,WINH=3.6*8;
function addBox(b,x,z,w,d,h,y0,col,rng){
 const hx=w/2,hz=d/2,y1=y0+h,o0=rng()*1,v0=rng()*1,u1=w/WINW,u2=d/WINW,vh=h/WINH;
 function face(v,nx,ny,nz,uw,top){
  const o=b.p.length/3;
  v.forEach((q,k)=>{b.p.push(q[0]+x,q[1],q[2]+z);b.n.push(nx,ny,nz);b.c.push(col.r,col.g,col.b);
   if(top)b.uv.push(.992,.992);else b.uv.push(o0+[0,uw,uw,0][k],v0+[0,0,vh,vh][k]);});
  b.i.push(o,o+1,o+2,o,o+2,o+3);
 }
 face([[-hx,y0,hz],[hx,y0,hz],[hx,y1,hz],[-hx,y1,hz]],0,0,1,u1);
 face([[hx,y0,-hz],[-hx,y0,-hz],[-hx,y1,-hz],[hx,y1,-hz]],0,0,-1,u1);
 face([[hx,y0,hz],[hx,y0,-hz],[hx,y1,-hz],[hx,y1,hz]],1,0,0,u2);
 face([[-hx,y0,-hz],[-hx,y0,hz],[-hx,y1,hz],[-hx,y1,-hz]],-1,0,0,u2);
 face([[-hx,y1,hz],[hx,y1,hz],[hx,y1,-hz],[-hx,y1,-hz]],0,1,0,1,true);
}
function bbMesh(b,mat){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
 const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m;
}
// neon sign quad on a building face (side 0:+z 1:-z 2:+x 3:-x)
function addSign(b,x,z,w,d,y,sw,sh,side,col){
 const e=.35,hx=w/2,hz=d/2,a=sw/2;let v;
 if(side===0)v=[[x-a,y,z+hz+e],[x+a,y,z+hz+e],[x+a,y+sh,z+hz+e],[x-a,y+sh,z+hz+e]];
 else if(side===1)v=[[x+a,y,z-hz-e],[x-a,y,z-hz-e],[x-a,y+sh,z-hz-e],[x+a,y+sh,z-hz-e]];
 else if(side===2)v=[[x+hx+e,y,z+a],[x+hx+e,y,z-a],[x+hx+e,y+sh,z-a],[x+hx+e,y+sh,z+a]];
 else v=[[x-hx-e,y,z-a],[x-hx-e,y,z+a],[x-hx-e,y+sh,z+a],[x-hx-e,y+sh,z-a]];
 const o=b.p.length/3;v.forEach(q=>{b.p.push(q[0],q[1],q[2]);b.n.push(0,1,0);b.uv.push(0,0);b.c.push(col.r*1.8,col.g*1.8,col.b*1.8);});
 b.i.push(o,o+1,o+2,o,o+2,o+3);
}
function winTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);
 const cols=['#ffd9a0','#ffe9c4','#a8dcff','#ffb0e8','#c8ffd8'];
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)if(Math.random()<.5){x.fillStyle=cols[(Math.random()<.7?0:(Math.random()*5))|0];x.globalAlpha=.5+Math.random()*.5;x.fillRect(i*32+6,j*32+7,20,16);}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function roadTexture(kind){
 const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');
 x.fillStyle='#23252b';x.fillRect(0,0,128,128);
 for(let i=0;i<900;i++){x.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'0,0,0')+','+Math.random()*.07+')';x.fillRect(Math.random()*128,Math.random()*128,2,2);}
 const line=(u,w,col,dash)=>{x.fillStyle=col;const px=u*128-w/2;if(dash)x.fillRect(px,0,w,56);else x.fillRect(px,0,w,128);};
 if(kind==='hw'){line(.02,3,'#e8e8e8');line(.98,3,'#e8e8e8');line(.49,2.5,'#f2c230');line(.51,2.5,'#f2c230');[1/6,2/6,4/6,5/6].forEach(u=>line(u,2.5,'#e8e8e8',1));}
 else{line(.04,3,'#cfcfcf');line(.96,3,'#cfcfcf');line(.5,3,'#f2c230',1);}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
function roadMat(kind,order){
 const m=new THREE.MeshStandardMaterial({map:roadTexture(kind),roughness:.3,metalness:.25,envMap:ENV.tex,envMapIntensity:.9});
 m.polygonOffset=true;m.polygonOffsetFactor=-order;m.polygonOffsetUnits=-order;return m;
}
function roadStrip(scene,mat,cx,cz,len,wid,alongX,vlen){
 const g=new THREE.PlaneGeometry(wid,len);g.rotateX(-Math.PI/2);
 const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len/vlen);
 if(alongX)g.rotateY(Math.PI/2);
 const m=new THREE.Mesh(g,mat);m.position.set(cx,.02,cz);m.receiveShadow=true;scene.add(m);return m;
}
// family of grid roads; returns intersection list
function roadFamily(scene,order,kind,xs,zs,xr,zr,wid){
 const mat=roadMat(kind,order),vl=kind==='hw'?24:16;
 xs.forEach(x=>roadStrip(scene,mat,x,(zr[0]+zr[1])/2,zr[1]-zr[0],wid,false,vl));
 zs.forEach(z=>roadStrip(scene,mat,(xr[0]+xr[1])/2,z,xr[1]-xr[0],wid,true,vl));
 const pm=new THREE.MeshStandardMaterial({color:0x23252b,roughness:.3,metalness:.25,envMap:ENV.tex,envMapIntensity:.9});
 pm.polygonOffset=true;pm.polygonOffsetFactor=-order-1;pm.polygonOffsetUnits=-order-1;
 const pg=new THREE.PlaneGeometry(wid,wid);pg.rotateX(-Math.PI/2);const arr=[];
 xs.forEach(x=>zs.forEach(z=>arr.push({x,y:.025,z})));
 if(arr.length){const m=inst(pg,pm,arr);m.receiveShadow=true;scene.add(m);}
}
// lamps along a road line. out: C.lamps
function lampLine(C,fixed,from,to,alongX,off,step,skip){
 for(let t=from;t<=to;t+=step){
  if(skip&&skip(t))continue;
  [-1,1].forEach(s=>C.lamps.push(alongX?{x:t,z:fixed+s*off,rot:s>0?Math.PI:0}:{x:fixed+s*off,z:t,rot:s>0?-Math.PI/2:Math.PI/2}));
 }
}
function buildLamps(scene,C,col){
 const poles=C.lamps.map(l=>({x:l.x,y:4.6,z:l.z})),heads=C.lamps.map(l=>({x:l.x+Math.cos(l.rot)*0,y:9.1,z:l.z}));
 const pm=new THREE.MeshStandardMaterial({color:0x14161b,roughness:.6,metalness:.5});
 const pg=new THREE.CylinderGeometry(.13,.18,9.2,6);scene.add(inst(pg,pm,poles));
 const hm=new THREE.MeshBasicMaterial({color:col});const hg=new THREE.BoxGeometry(1.4,.2,.6);scene.add(inst(hg,hm,heads));
 // volumetric light cones (fake god-rays), downtown/ind lamps only on every 2nd lamp for speed
 const cg=new THREE.ConeGeometry(3.2,9,10,1,true);cg.translate(0,-4.5,0);
 const cm=new THREE.MeshBasicMaterial({map:beamTex(),color:col,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 scene.add(inst(cg,cm,C.lamps.filter((l,i)=>i%2===0).map(l=>({x:l.x,y:9,z:l.z}))));
}
