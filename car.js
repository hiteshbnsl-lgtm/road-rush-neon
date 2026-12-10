// ===== car models: extruded profile body, clearcoat paint + live reflections =====
const _geo={};
function _poly(pts,W,bevel){
 const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.closePath();
 const g=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:!!bevel,bevelThickness:bevel||0,bevelSize:bevel||0,bevelSegments:2,steps:1});
 g.rotateY(-Math.PI/2);g.translate(W/2,0,0);g.computeVertexNormals();return g;
}
function bodyGeos(k){
 if(_geo[k])return _geo[k];const b=BODY[k],h=b.L/2;
 const prof=[[h,b.lift+.05],[h,b.hood-.14],[b.ws,b.hood],[b.rf,b.H],[b.rr,b.H],[b.rg,b.deck],[-h,b.deck-.04],[-h,b.lift+.05]];
 const cab=[[b.ws,b.hood],[b.rf,b.H],[b.rr,b.H],[b.rg,b.deck]];
 let cz=0,cy=0;cab.forEach(p=>{cz+=p[0]/4;cy+=p[1]/4;});
 const gl=cab.map(p=>[cz+(p[0]-cz)*1.02,cy+(p[1]-cy)*1.02-.01]);
 return _geo[k]={body:_poly(prof,b.W-.1,.05),glass:_poly(gl,b.W*.97,0)};
}
let _glow=null;
function glowTex(){
 if(_glow)return _glow;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,64,64);return _glow=new THREE.CanvasTexture(c);
}
let _beamTex=null;
function beamTex(){
 if(_beamTex)return _beamTex;const c=document.createElement('canvas');c.width=8;c.height=64;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');
 x.fillStyle=g;x.fillRect(0,0,8,64);return _beamTex=new THREE.CanvasTexture(c);
}
function buildCar(c,up,o){
 o=o||{};up=up||{};
 const b=BODY[c.body],g=new THREE.Group(),G=bodyGeos(c.body);
 const paint=new THREE.MeshPhysicalMaterial({color:c.color,metalness:.85,roughness:.28,clearcoat:1,clearcoatRoughness:.04,envMap:ENV.tex,envMapIntensity:1.4});
 const glass=new THREE.MeshStandardMaterial({color:0x05080d,metalness:1,roughness:.04,envMap:ENV.tex,envMapIntensity:1.6});
 const dark=new THREE.MeshStandardMaterial({color:0x0c0d10,roughness:.8,metalness:.1});
 const body=new THREE.Mesh(G.body,paint);body.castShadow=true;g.add(body);
 g.add(new THREE.Mesh(G.glass,glass));
 const roof=new THREE.Mesh(new THREE.BoxGeometry(b.W*.82,.04,(b.rf-b.rr)*.82),paint);roof.position.set(0,b.H+.012,(b.rf+b.rr)/2);g.add(roof);
 const skirt=new THREE.Mesh(new THREE.BoxGeometry(b.W*1.0,.12,b.L*.96),dark);skirt.position.y=b.lift+.04;g.add(skirt);
 // wheels
 const wheels=[];
 const tg=new THREE.CylinderGeometry(b.r,b.r,.3,22);tg.rotateZ(Math.PI/2);
 const rg=new THREE.CylinderGeometry(b.r*.68,b.r*.68,.32,16);rg.rotateZ(Math.PI/2);
 const rim=new THREE.MeshStandardMaterial({color:0xd5dbe5,metalness:1,roughness:.18,envMap:ENV.tex});
 const spk=new THREE.BoxGeometry(.34,.06,b.r*1.2);
 [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(p=>{
  const w=new THREE.Group();w.add(new THREE.Mesh(tg,dark),new THREE.Mesh(rg,rim));
  for(let i=0;i<5;i++){const s=new THREE.Mesh(spk,dark);s.rotation.x=i*Math.PI*2/5;s.scale.set(1,1,.6);w.add(s);}
  w.position.set(p[0]*(b.W/2-.02),b.r,p[1]*b.L*.31);g.add(w);wheels.push(w);
 });
 // lights
 const hl=new THREE.MeshBasicMaterial({color:0xe8f4ff}),tl=new THREE.MeshBasicMaterial({color:0xff2030});
 [-1,1].forEach(s=>{
  const h=new THREE.Mesh(new THREE.BoxGeometry(.46,.1,.08),hl);h.position.set(s*b.W*.3,b.hood-.2,b.L/2+.02);g.add(h);
  const t=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.06),tl);t.position.set(s*b.W*.3,b.deck-.12,-b.L/2-.03);g.add(t);
 });
 const bar=new THREE.Mesh(new THREE.BoxGeometry(b.W*.7,.04,.05),tl);bar.position.set(0,b.deck-.1,-b.L/2-.035);g.add(bar);
 // upgrade kit
 const kit=(up.eng||0)+(up.tire||0)+(up.nit||0);
 if(c.body==='super'||c.body==='muscle'||kit>=3){
  const sp=new THREE.Mesh(new THREE.BoxGeometry(b.W*.96,.05,.42),paint);sp.position.set(0,b.deck+.34+(kit>=6?.1:0),-b.L/2+.35);sp.castShadow=true;g.add(sp);
  [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.3,.12),dark);p.position.set(s*b.W*.3,b.deck+.17,-b.L/2+.35);g.add(p);});
 }
 if((up.eng||0)>=2){const sc=new THREE.Mesh(new THREE.BoxGeometry(.5,.07,.7),dark);sc.position.set(0,b.hood+.04,b.ws+.5);g.add(sc);}
 // neon underglow
 const ug=new THREE.Mesh(new THREE.PlaneGeometry(b.W*2.1,b.L*1.35),new THREE.MeshBasicMaterial({map:glowTex(),color:o.glow||0x22d3ee,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));
 ug.rotation.x=-Math.PI/2;ug.position.y=.05;g.add(ug);
 // volumetric headlight cones
 const bm=new THREE.MeshBasicMaterial({map:beamTex(),color:0x9fc8ff,transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 const beams=[];
 [-1,1].forEach(s=>{
  const cg=new THREE.ConeGeometry(2.6,16,14,1,true);cg.translate(0,-8,0);cg.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(cg,bm);m.position.set(s*b.W*.3,b.hood-.2,b.L/2);m.rotation.x=0.06;g.add(m);beams.push(m);
 });
 // nitro flames
 const flame=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending});
 [-1,1].forEach(s=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.16,2.2,8),fm);f.rotation.x=-Math.PI/2;f.position.set(s*b.W*.25,b.lift+.2,-b.L/2-1.1);flame.add(f);});
 flame.visible=false;g.add(flame);
 g.userData={wheels,flame,b,beams,tail:tl,ug};
 return g;
}
