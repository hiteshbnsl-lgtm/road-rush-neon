// ===== arcade vehicle physics, collisions, drift scoring, tyre smoke =====
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angDiff=(a,b)=>((a-b+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
const keys={},tch={};
function inp(){return{up:keys.w||keys.arrowup||tch.gas,down:keys.s||keys.arrowdown||tch.brake,left:keys.a||keys.arrowleft||tch.left,right:keys.d||keys.arrowright||tch.right,nitro:keys.shift||keys.n||tch.nitro,hb:keys[' ']||tch.hb};}
const P={mesh:null,car:CARS[0],st:effStats(CARS[0],{}),pos:new THREE.Vector3(),h:0,v:0,vel:new THREE.Vector2(),steer:0,nitro:1,camH:0,nit:false,
 drift:{ang:0,on:false,score:0,combo:1,t:0,best:0},lock:0,crash:0};
function setPlayerCar(c,up,scene){
 if(P.mesh&&P.mesh.parent)P.mesh.parent.remove(P.mesh);
 P.car=c;P.st=effStats(c,up);P.mesh=buildCar(c,up,{glow:0x22d3ee});scene.add(P.mesh);
 const l=new THREE.SpotLight(0xdfeaff,2,170,.5,.7,1.3);l.position.set(0,1,2);P.mesh.add(l);l.target.position.set(0,0,40);P.mesh.add(l.target);P.light=l;
}
function stepPlayer(dt,locked,grid){
 const c=P.car,s=P.st,I=locked?{}:inp(),max=s.top/3.6;
 const nit=!!I.nitro&&P.nitro>.02&&P.v>5;P.nit=nit;
 const mx=max*(nit?1.2:1),ac=s.acc*(nit?2:1);
 P.nitro=nit?Math.max(0,P.nitro-dt*s.nitDrain):Math.min(1,P.nitro+dt*.035);
 if(P.lock>0){P.lock-=dt;I.up=false;}
 if(I.up){P.v+=P.v<-.5?50*dt:ac*Math.max(0,1-P.v/mx)*dt*1.15;}
 else if(I.down){P.v=P.v>.5?P.v-48*dt:Math.max(-14,P.v-ac*.7*dt);}
 else P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),(2+Math.abs(P.v)*.05)*dt);
 if(P.v>mx)P.v-=(P.v-mx)*.8*dt;
 if(I.hb)P.v*=1-.5*dt;
 const st=(I.left?1:0)-(I.right?1:0);P.steer+=(st-P.steer)*Math.min(1,dt*8);
 const av=Math.abs(P.v),tr=1.95*Math.min(1,av/7)/(1+av/(26+s.grip*5));
 P.h+=P.steer*tr*dt*(P.v>=0?1:-1)*(I.hb?1.5:1);
 const dx=Math.sin(P.h)*P.v,dz=Math.cos(P.h)*P.v,k=1-Math.exp(-s.grip*(I.hb?.22:1)*dt);
 const slip=Math.hypot(dx-P.vel.x,dz-P.vel.y);
 P.vel.x+=(dx-P.vel.x)*k;P.vel.y+=(dz-P.vel.y)*k;
 if(slip>8)P.v*=1-.1*dt*(slip/20);
 P.pos.x+=P.vel.x*dt;P.pos.z+=P.vel.y*dt;
 // collisions
 if(grid){
  const r=2.3;
  for(const b of grid.near(P.pos.x,P.pos.z)){
   const qx=clamp(P.pos.x,b.x-b.hw,b.x+b.hw),qz=clamp(P.pos.z,b.z-b.hd,b.z+b.hd);
   let ex=P.pos.x-qx,ez=P.pos.z-qz,d=Math.hypot(ex,ez);
   if(d<r){if(d<1e-4){ex=1;ez=0;d=1;}const nx=ex/d,nz=ez/d;P.pos.x+=nx*(r-d);P.pos.z+=nz*(r-d);
    const vn=P.vel.x*nx+P.vel.y*nz;if(vn<0){P.vel.x-=1.35*vn*nx;P.vel.y-=1.35*vn*nz;P.v*=vn<-4?.5:.97;if(vn<-6){P.crash=.35;P.drift.combo=1;P.drift.score=Math.max(0,P.drift.score-0);}}}
  }
 }
 P.pos.x=clamp(P.pos.x,-1950,1950);P.pos.z=clamp(P.pos.z,HZ-40,900);
 // drift tracking
 const sp=Math.hypot(P.vel.x,P.vel.y),D=P.drift;
 if(sp>9){D.ang=Math.abs(angDiff(P.h,Math.atan2(P.vel.x,P.vel.y)));D.on=D.ang>.22&&D.ang<1.4&&P.v>5;}else{D.on=false;D.ang=0;}
 if(D.on){D.t+=dt;D.combo=Math.min(8,1+D.t*.8);D.gain=sp*D.ang*dt*2.2*D.combo;}
 else{D.t=Math.max(0,D.t-dt*2);D.gain=0;if(D.t===0)D.combo=1;}
 if(P.crash>0)P.crash-=dt;
}
function syncCar(dt){
 const m=P.mesh,sp=Math.hypot(P.vel.x,P.vel.y)*(P.v<0?-1:1);
 m.position.set(P.pos.x,0,P.pos.z);m.rotation.y=P.h;
 m.rotation.z=-P.steer*clamp(sp/60,0,1)*.045;m.rotation.x=0;
 m.userData.wheels.forEach(w=>w.rotation.x+=sp*dt/.36);m.userData.flame.visible=P.nit;
 if(P.nit)m.userData.flame.children.forEach(f=>f.scale.set(1+Math.random()*.2,1,1+Math.random()*.2));
}
function updateCam(dt,fast){
 P.camH+=angDiff(P.h,P.camH)*Math.min(1,dt*4);
 const d=7.4+Math.min(3.5,Math.abs(P.v)*.03);
 camera.position.set(P.pos.x-Math.sin(P.camH)*d,2.6+Math.abs(P.v)*.006,P.pos.z-Math.cos(P.camH)*d);
 camera.lookAt(P.pos.x+Math.sin(P.camH)*7,1.2,P.pos.z+Math.cos(P.camH)*7);
 const tf=64+Math.abs(P.v)*.14+(P.nit?14:0);camera.fov+=(tf-camera.fov)*Math.min(1,dt*3);camera.updateProjectionMatrix();
}
// tyre smoke
const SMK={n:90,i:0,pts:null,life:null,vel:null};
function initSmoke(scene){
 const g=new THREE.BufferGeometry(),pos=new Float32Array(SMK.n*3).fill(-9999);
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 SMK.life=new Float32Array(SMK.n);SMK.vel=new Float32Array(SMK.n*3);
 SMK.pts=new THREE.Points(g,new THREE.PointsMaterial({size:5,map:glowTex(),color:0xbfc6d6,transparent:true,opacity:.28,depthWrite:false,sizeAttenuation:true}));
 SMK.pts.frustumCulled=false;scene.add(SMK.pts);
}
function updateSmoke(dt){
 if(!SMK.pts)return;const pa=SMK.pts.geometry.attributes.position;
 if((P.drift.on&&Math.hypot(P.vel.x,P.vel.y)>10)||(keys[' ']&&P.v>10)){
  for(let w=0;w<2;w++){const i=SMK.i=(SMK.i+1)%SMK.n,b=P.car?BODY[P.car.body]:BODY.hatch,s=w?1:-1;
   pa.setXYZ(i,P.pos.x-Math.sin(P.h)*b.L*.3+Math.cos(P.h)*s*b.W*.45,.4,P.pos.z-Math.cos(P.h)*b.L*.3-Math.sin(P.h)*s*b.W*.45);
   SMK.life[i]=1;SMK.vel[i*3]=(Math.random()-.5)*2;SMK.vel[i*3+1]=1+Math.random();SMK.vel[i*3+2]=(Math.random()-.5)*2;}
 }
 for(let i=0;i<SMK.n;i++){if(SMK.life[i]>0){SMK.life[i]-=dt*.9;pa.setXYZ(i,pa.getX(i)+SMK.vel[i*3]*dt,pa.getY(i)+SMK.vel[i*3+1]*dt,pa.getZ(i)+SMK.vel[i*3+2]*dt);if(SMK.life[i]<=0)pa.setXYZ(i,0,-9999,0);}}
 pa.needsUpdate=true;
}
// engine audio
let AC=null,osc=null,gainN=null,osc2=null;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();osc=AC.createOscillator();osc.type='sawtooth';osc2=AC.createOscillator();osc2.type='square';
 const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=700;gainN=AC.createGain();gainN.gain.value=0;osc.connect(f);osc2.connect(f);f.connect(gainN);gainN.connect(AC.destination);osc.start();osc2.start();}catch(e){AC=null;}}
function engineSound(on,thr){if(!AC)return;try{const sp=clamp(Math.abs(P.v)/(P.st.top/3.6),0,1.3),g=Math.min(5,Math.floor(sp*6)),r=sp*6-g,f=48+r*95+g*12;
 osc.frequency.setTargetAtTime(f,AC.currentTime,.05);osc2.frequency.setTargetAtTime(f*.5,AC.currentTime,.05);gainN.gain.setTargetAtTime(on?.04+(thr?.035:0):0,AC.currentTime,.1);}catch(e){}}
