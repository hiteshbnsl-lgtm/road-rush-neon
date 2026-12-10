// ===== the city: downtown, industrial, suburbs, highway =====
function buildCity(scene){
 const rng=mulberry(77),rr=(a,b)=>a+rng()*(b-a);
 const C={grid:new Grid(60),lamps:[],lampLights:[]};
 const sky=skyTexture();scene.background=sky;scene.fog=new THREE.FogExp2(0x1a1236,.0011);
 scene.add(new THREE.HemisphereLight(0x5a6cc8,0x1a1226,.3));
 // ground
 const gm=new THREE.Mesh(new THREE.PlaneGeometry(8000,8000),new THREE.MeshStandardMaterial({color:0x0a0c11,roughness:.95}));
 gm.rotation.x=-Math.PI/2;gm.receiveShadow=true;scene.add(gm);
 const win=winTexture();
 const bmat=new THREE.MeshStandardMaterial({vertexColors:true,emissiveMap:win,emissive:0xffffff,emissiveIntensity:.9,roughness:.5,metalness:.4,envMap:ENV.tex,envMapIntensity:.6});
 const B=new BB(),N=new BB();   // buildings, neon
 const neon=[0x22e5ff,0xff2bd6,0xff8a1f,0x7dff3a,0xa855ff,0xff3355];
 const box=(x,z,w,d,h,col,sign)=>{
  addBox(B,x,z,w,d,h,0,col,rng);C.grid.add({x,z,hw:w/2,hd:d/2});
  if(sign&&h>50){const n=1+(rng()*3|0);for(let k=0;k<n;k++){const s=rng()*4|0,c=new THREE.Color(neon[rng()*6|0]);
   const sw=rr(8,Math.min(w,d)*.8),sh=rr(2,5);addSign(N,x,z,w,d,rr(14,h-8),sw,sh,s,c);}}
 };
 const dcol=()=>new THREE.Color().setHSL(.58+rng()*.15,.25,.05+rng()*.06);
 // ---- roads ----
 const dtx=[],dtz=[];for(let i=-DTN;i<=DTN;i++){dtx.push(i*DT);dtz.push(i*DT);}
 roadFamily(scene,1,'city',dtx,dtz,[-660,660],[-660,660],22);
 const subx=[],subz=[];for(let k=0;k<7;k++)subx.push(-1725+k*150);for(let k=-3;k<=3;k++)subz.push(k*150+(k>=0?75:-75)*(k===0?0:1));
 const sz2=[-525,-375,-225,-75,75,225,375,525];
 roadFamily(scene,2,'city',subx,sz2,[-1800,-600],[-675,675],20);
 const indx=[800,1000,1200,1400,1600,1800],indz=[-500,-300,-100,100,300,500];
 roadFamily(scene,3,'city',indx,indz,[650,1850],[-650,650],26);
 const av=roadMat('city',4);
 roadStrip(scene,av,-1230,0,1140,28,true,16);roadStrip(scene,av,1260,0,1200,28,true,16);
 roadStrip(scene,av,0,(HZ+18-660)/2,-660-(HZ+18),28,false,16);
 roadStrip(scene,roadMat('hw',5),0,HZ,3800,36,true,24);
 LINES.dt={xs:dtx,zs:dtz};LINES.sub={xs:subx,zs:sz2};LINES.ind={xs:indx,zs:indz};
 // ---- downtown ----
 for(let i=-DTN;i<DTN;i++)for(let j=-DTN;j<DTN;j++){
  const cx=(i+.5)*DT,cz=(j+.5)*DT,dist=Math.hypot(cx,cz);
  for(let q=0;q<4;q++){
   if(rng()<.1)continue;
   const w=rr(26,40),d=rr(26,40),x=cx+(q%2?1:-1)*rr(22,26),z=cz+(q<2?1:-1)*rr(22,26);
   const h=(25+Math.max(0,1-dist/720)*200*rr(.35,1.15))*(rng()<.12?1.6:1);
   box(x,z,w,d,h,dcol(),true);
  }
 }
 // ---- suburbs ----
 const sxb=subx.concat([-600]),trees=[];
 for(let i=0;i<sxb.length-1;i++)for(let j=0;j<sz2.length-1;j++){
  const cx=(sxb[i]+sxb[i+1])/2,cz=(sz2[j]+sz2[j+1])/2,wx=Math.abs(sxb[i+1]-sxb[i]);
  for(let a=-1;a<=1;a+=2)for(let b2=-1;b2<=1;b2+=2){
   if(rng()<.15)continue;
   const w=rr(13,19),d=rr(10,14),h=rr(5,8),x=cx+a*(wx/2-30),z=cz+b2*40+rr(-5,5);
   const c=new THREE.Color().setHSL(rng(),.15,.1+rng()*.06);box(x,z,w,d,h,c,false);
   addBox(B,x,z,w*.9,d*.9,2.6,h,new THREE.Color(.03,.03,.04),rng);
  }
  for(let k=0;k<10;k++)trees.push({x:cx+rr(-60,60),z:cz+rr(-60,60),sx:rr(.8,1.4),sy:rr(.9,1.5),sz:rr(.8,1.4)});
 }
 // ---- industrial ----
 const tanks=[],chim=[],cont=[];
 const ix=[650].concat(indx),iz=[-650].concat(indz,[650]);
 for(let i=0;i<ix.length-1;i++)for(let j=0;j<iz.length-1;j++){
  const cx=(ix[i]+ix[i+1])/2,cz=(iz[j]+iz[j+1])/2;
  if(Math.hypot(cx-DRIFT_PLAZA.x,cz-DRIFT_PLAZA.z)<DRIFT_PLAZA.r+60)continue;
  const t=rng();
  if(t<.55){const w=rr(60,100),d=rr(45,75);box(cx,cz,w,d,rr(11,20),new THREE.Color().setHSL(.07+rng()*.05,.2,.08),false);
   if(rng()<.5)chim.push({x:cx+w/2-6,z:cz-d/2+6,sy:rr(.8,1.3)});}
  else if(t<.8){for(let k=0;k<3;k++){const r=rr(7,11),x=cx+(k-1)*30,z=cz+rr(-20,20);tanks.push({x,y:9,z,sx:r,sy:1,sz:r});C.grid.add({x,z,hw:r,hd:r});}}
  else{for(let k=0;k<9;k++){const x=cx+(k%3-1)*28,z=cz+((k/3|0)-1)*14,col=new THREE.Color().setHSL(rng(),.6,.3);
   for(let l=0;l<(1+rng()*2|0);l++)cont.push({x,y:1.3+l*2.6,z,sx:12,sy:2.5,sz:2.6,c:col.getHex()});C.grid.add({x,z,hw:6,hd:1.5});}}
 }
 scene.add(bbMesh(B,bmat));
 const nm=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true}));
 const ng=nm.geometry;ng.setAttribute('position',new THREE.Float32BufferAttribute(N.p,3));ng.setAttribute('color',new THREE.Float32BufferAttribute(N.c,3));ng.setIndex(N.i);scene.add(nm);
 const cone=new THREE.ConeGeometry(4,16,6);cone.translate(0,8,0);
 const tm=inst(cone,new THREE.MeshStandardMaterial({color:0x102a1a,roughness:.9}),trees.map(t=>({x:t.x,y:0,z:t.z,sx:t.sx,sy:t.sy,sz:t.sz})));tm.castShadow=true;scene.add(tm);
 const tk=inst(new THREE.CylinderGeometry(1,1,18,14),new THREE.MeshStandardMaterial({color:0x6b7380,metalness:.8,roughness:.35,envMap:ENV.tex}),tanks);tk.castShadow=true;scene.add(tk);
 const ch=inst(new THREE.CylinderGeometry(2,3,50,10),new THREE.MeshStandardMaterial({color:0x2a2c33,roughness:.8}),chim.map(c=>({x:c.x,y:25*c.sy,z:c.z,sy:c.sy})));scene.add(ch);
 scene.add(inst(new THREE.SphereGeometry(.9,8,6),new THREE.MeshBasicMaterial({color:0xff2222}),chim.map(c=>({x:c.x,y:50*c.sy+1,z:c.z}))));
 const cm=inst(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.55,metalness:.4,envMap:ENV.tex}),cont);cm.castShadow=true;scene.add(cm);
 // ---- highway: barriers + lamps ----
 const bar=[];for(let x=-1898;x<=1898;x+=4)[-1,1].forEach(s=>bar.push({x,y:.5,z:HZ+s*19.5}));
 scene.add(inst(new THREE.BoxGeometry(4,1,.7),new THREE.MeshStandardMaterial({color:0x777a82,roughness:.8}),bar));
 // drift plaza
 const pl=new THREE.Mesh(new THREE.CircleGeometry(DRIFT_PLAZA.r,48),new THREE.MeshStandardMaterial({color:0x1c1e24,roughness:.22,metalness:.3,envMap:ENV.tex,envMapIntensity:1}));
 pl.rotation.x=-Math.PI/2;pl.position.set(DRIFT_PLAZA.x,.04,DRIFT_PLAZA.z);pl.material.polygonOffset=true;pl.material.polygonOffsetFactor=-8;pl.material.polygonOffsetUnits=-8;pl.receiveShadow=true;scene.add(pl);
 const ring=new THREE.Mesh(new THREE.RingGeometry(DRIFT_PLAZA.r-2,DRIFT_PLAZA.r,64),new THREE.MeshBasicMaterial({color:0xff2bd6}));
 ring.rotation.x=-Math.PI/2;ring.position.set(DRIFT_PLAZA.x,.08,DRIFT_PLAZA.z);scene.add(ring);
 // ---- lamps ----
 const nearX=(arr,t,r)=>arr.some(v=>Math.abs(v-t)<r);
 dtx.forEach(x=>lampLine(C,x,-648,648,false,13,60,t=>nearX(dtz,t,16)));
 dtz.forEach(z=>lampLine(C,z,-648,648,true,13,60,t=>nearX(dtx,t,16)));
 subx.forEach(x=>lampLine(C,x,-660,660,false,12,90,t=>nearX(sz2,t,16)));
 indx.forEach(x=>lampLine(C,x,-640,640,false,15,100,t=>nearX(indz,t,18)));
 lampLine(C,HZ,-1880,1880,true,20.5,60);
 buildLamps(scene,C,0xffc27a);
 for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffb870,1.0,55,2);scene.add(l);C.lampLights.push(l);}
 makeSun(scene);
 C.updateLamps=function(p){
  const a=C.lamps.map((l,i)=>({i,d:(l.x-p.x)*(l.x-p.x)+(l.z-p.z)*(l.z-p.z)})).sort((u,v)=>u.d-v.d);
  C.lampLights.forEach((L,k)=>{const l=C.lamps[a[k].i];L.position.set(l.x,8.5,l.z);});
 };
 return C;
}
