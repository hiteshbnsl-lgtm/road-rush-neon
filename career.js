// ===== career events: street race (city route), drag race, drift challenge =====
const RC={active:false,group:null,ai:[],target:new THREE.Vector3(),rev:0};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function eventOpen(i){return S.rep>=EVENTS[i].rep;}
function buildRoute(ev){
 let W=[];
 if(ev.t==='highway')W=[V3(-1800,0,HZ+9),V3(1800,0,HZ+9)];
 else{
  const L=LINES[ev.zone],xs=L.xs,zs=L.zs,rng=mulberry(ev.seed);
  let ix=rng()*xs.length|0,iz=rng()*zs.length|0,hz=rng()<.5;W=[V3(xs[ix],0,zs[iz])];
  for(let k=0;k<ev.legs;k++){
   if(hz){let n,g=0;do{n=rng()*xs.length|0;}while((n===ix||Math.abs(n-ix)>4)&&g++<50);ix=n;}
   else{let n,g=0;do{n=rng()*zs.length|0;}while((n===iz||Math.abs(n-iz)>4)&&g++<50);iz=n;}
   W.push(V3(xs[ix],0,zs[iz]));hz=!hz;
  }
  W=W.filter((p,i)=>i===0||p.distanceTo(W[i-1])>1);
 }
 const pts=[],r=18;
 const step=(a,b)=>{const n=Math.max(1,Math.round(a.distanceTo(b)/4));for(let k=0;k<n;k++)pts.push(a.clone().lerp(b,k/n));};
 let cur=W[0];
 for(let k=1;k<W.length;k++){
  if(k<W.length-1){
   const din=W[k].clone().sub(W[k-1]).normalize(),dout=W[k+1].clone().sub(W[k]).normalize();
   const A=W[k].clone().addScaledVector(din,-r),Bp=W[k].clone().addScaledVector(dout,r);
   step(cur,A);for(let s=0;s<6;s++){const t=s/6,u=1-t;pts.push(A.clone().multiplyScalar(u*u).addScaledVector(W[k],2*u*t).addScaledVector(Bp,t*t));}
   cur=Bp;
  }else{step(cur,W[k]);pts.push(W[k].clone());}
 }
 const N=pts.length,T=pts.map((p,i)=>pts[Math.min(N-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).setY(0).normalize());
 const raw=T.map((t,i)=>Math.acos(clamp(t.dot(T[Math.min(N-1,i+6)]),-1,1)));
 const slow=raw.map((x,i)=>{let m=1;for(let k=0;k<12;k++)m=Math.min(m,Math.max(.4,1-raw[Math.min(N-1,i+k)]*2.3));return m;});
 return{P:pts,T,N,slow,seg:4};
}
function aiCar(top,col){
 const sorted=CARS.slice().sort((a,b)=>Math.abs(a.top-top)-Math.abs(b.top-top)),base=sorted[(Math.random()*3)|0];
 const c=Object.assign({},base,{color:new THREE.Color().setHSL(Math.random(),.75,.5).getHex()});
 const m=buildCar(c,{},{glow:new THREE.Color().setHSL(Math.random(),1,.5).getHex()});scene.add(m);return m;
}
function startEvent(i){
 cancelEvent(true);const ev=EVENTS[i];
 Object.assign(RC,{active:true,i,ev,state:'count',cd:3.99,t:0,ai:[],endT:0,fin:false,rev:0,result:null});
 const grp=RC.group=new THREE.Group();scene.add(grp);
 P.v=0;P.vel.set(0,0);P.nitro=1;P.steer=0;P.lock=0;
 if(ev.t==='street'||ev.t==='highway'){
  const R=RC.route=buildRoute(ev),N=R.N;RC.idx=3;
  const t=R.T[3],p=R.P[3],lat=-4;P.pos.set(p.x+t.z*lat,0,p.z-t.x*lat);P.h=Math.atan2(t.x,t.z);P.camH=P.h;
  [4,-8.5,8.5].forEach(l=>RC.ai.push({mesh:aiCar(ev.ai*(.94+Math.random()*.1)),s:3,lat:l,v:0,top:ev.ai*(.94+Math.random()*.1),fin:false}));
  const gm=new THREE.MeshBasicMaterial({color:0x22e5ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});
  RC.guide=inst(new THREE.BoxGeometry(.7,.05,3),gm,Array.from({length:36},()=>({x:0,y:.12,z:0})));grp.add(RC.guide);RC.guide.frustumCulled=false;
  const bg=new THREE.CylinderGeometry(3,3,160,16,1,true);bg.translate(0,80,0);
  RC.beam=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({map:beamTex(),color:0x22e5ff,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));grp.add(RC.beam);
 }else if(ev.t==='drag'){
  const x0=-1500;RC.x0=x0;RC.len=402;const z=HZ+3;P.pos.set(x0,0,z);P.h=Math.PI/2;P.camH=P.h;
  const top=ev.ai,ac=9+(top-150)*.08;
  RC.ai.push({mesh:aiCar(top),x:x0,v:0,top:top/3.6,ac,delay:.2+Math.random()*.25,ft:0});
  RC.ai[0].mesh.position.set(x0,0,HZ+9);RC.ai[0].mesh.rotation.y=Math.PI/2;
  [x0,x0+RC.len].forEach((x,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,18),new THREE.MeshBasicMaterial({color:k?0xff2bd6:0xffffff,transparent:true,opacity:.9}));
   m.rotation.x=-Math.PI/2;m.position.set(x+(k?0:5),.1,HZ+6);grp.add(m);
   if(k){const b=new THREE.Mesh(new THREE.CylinderGeometry(1,1,60,8,1,true),new THREE.MeshBasicMaterial({color:0xff2bd6,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));b.position.set(x,30,HZ+6);grp.add(b);}});
 }else{ // drift
  const D=DRIFT_PLAZA;P.pos.set(D.x,0,D.z+D.r*.55);P.h=Math.PI;P.camH=P.h;RC.score=0;RC.timeLeft=ev.time;RC.hit=false;
 }
 syncCar(0);updateCam(1);camera.fov=64;
}
function cancelEvent(silent){
 if(RC.group){scene.remove(RC.group);RC.group=null;}
 RC.ai.forEach(a=>scene.remove(a.mesh));RC.ai=[];RC.active=false;
}
function payout(ev,i,mult,repMult,win){
 const first=!S.done[i];let cash=Math.round(ev.cash*1.5*mult*(first?1:.4)/50)*50,rep=Math.round(ev.gain*repMult*(first?1:.25));
 if(win)S.done[i]=true;S.cash+=cash;S.rep+=rep;save();return{cash,rep};
}
function endEvent(title,sub,pay,win,lines){
 RC.active=false;RC.fin=true;
 showResult({title,sub,cash:pay.cash,rep:pay.rep,win,lines:lines||[],i:RC.i});
}
function updateEvent(dt){
 const ev=RC.ev;
 if(RC.state==='count'){
  RC.cd-=dt;const n=Math.ceil(RC.cd);
  if(ev.t==='drag'){const I=inp();RC.rev=clamp(RC.rev+(I.up?dt*.7:-dt*1.3),0,1.05);}
  if(RC.cd<=0){RC.state='go';
   if(ev.t==='drag'){if(RC.rev>=.72&&RC.rev<=.95){P.v=9;toast('PERFECT LAUNCH!');}else if(RC.rev>.97){P.lock=.55;toast('WHEELSPIN!');}}
   setCount('GO!',700);}
  else setCount(n);
 }else RC.t+=dt;
 const locked=RC.state==='count'||RC.fin;
 stepPlayer(dt,locked,ev.t==='drag'?null:CITY.grid);
 if(ev.t==='street'||ev.t==='highway')updateStreet(dt,locked);
 else if(ev.t==='drag')updateDrag(dt);
 else updateDrift(dt);
}
function updateStreet(dt){
 const R=RC.route,N=R.N,ev=RC.ev;
 let best=1e18,bi=RC.idx;
 for(let d=-10;d<=80;d++){const i=clamp(RC.idx+d,0,N-1),dx=P.pos.x-R.P[i].x,dz=P.pos.z-R.P[i].z,q=dx*dx+dz*dz;if(q<best){best=q;bi=i;}}
 RC.idx=bi;
 RC.ai.forEach(a=>{
  const i=Math.min(N-2,Math.floor(a.s)),f=a.s-i,p0=R.P[i],p1=R.P[i+1],t=R.T[i];
  const d=(a.s-RC.idx)*R.seg,rub=1-clamp(d/300,-1,1)*.09;
  const tg=RC.state==='go'&&!a.fin?a.top/3.6*R.slow[i]*rub:0;
  a.v+=clamp(tg-a.v,-30*dt,14*dt);a.s=Math.min(N-1,a.s+a.v*dt/R.seg);
  a.mesh.position.set(p0.x+(p1.x-p0.x)*f+t.z*a.lat,0,p0.z+(p1.z-p0.z)*f-t.x*a.lat);
  const yaw=Math.atan2(t.x,t.z);a.mesh.rotation.y+=angDiff(yaw,a.mesh.rotation.y)*Math.min(1,dt*6);
  a.mesh.userData.wheels.forEach(w=>w.rotation.x+=a.v*dt/.36);
  if(a.s>=N-2)a.fin=true;
  const ex=P.pos.x-a.mesh.position.x,ez=P.pos.z-a.mesh.position.z,dd=Math.hypot(ex,ez);
  if(dd<3.7&&dd>.01){const o=3.7-dd;P.pos.x+=ex/dd*o;P.pos.z+=ez/dd*o;P.v*=.985;}
 });
 // guide line + beam
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s1=new THREE.Vector3(1,1,1),pp=new THREE.Vector3();
 for(let k=0;k<36;k++){const i=Math.min(N-1,RC.idx+4+k*2),t=R.T[i];q.setFromAxisAngle(UP,Math.atan2(t.x,t.z));pp.set(R.P[i].x,.12,R.P[i].z);m.compose(pp,q,s1);RC.guide.setMatrixAt(k,m);}
 RC.guide.instanceMatrix.needsUpdate=true;
 const bi2=Math.min(N-1,RC.idx+50);RC.beam.position.set(R.P[bi2].x,0,R.P[bi2].z);RC.target.copy(R.P[bi2]);
 RC.beam.material.color.set(bi2>=N-1?0xff2bd6:0x22e5ff);
 const rank=1+RC.ai.filter(a=>a.s>RC.idx).length;RC.rank=rank;
 setRaceHud(rank+'/'+(RC.ai.length+1),Math.round(RC.idx/N*100)+'%',fmtT(RC.t));
 if(!RC.fin&&(RC.idx>=N-3)){RC.fin=true;RC.pos=1+RC.ai.filter(a=>a.fin).length;RC.endT=0;}
 if(RC.fin){RC.endT+=dt;if(RC.endT>1.8&&!RC.result){RC.result=1;
  const pos=RC.pos,mult=[1,.5,.25,.05][pos-1],pay=payout(ev,RC.i,mult,[1,.4,.1,0][pos-1],pos===1);
  endEvent(pos===1?'🏆 जीत गए!':pos+'वीं पोज़िशन',ev.n,pay,pos===1,['समय '+fmtT(RC.t)]);}}
}
function updateDrag(dt){
 const ev=RC.ev,a=RC.ai[0],lane=HZ+3;
 if(RC.state==='go'&&RC.t>a.delay){a.v+=a.ac*Math.max(0,1-a.v/a.top)*dt*1.15;a.x+=a.v*dt;}
 a.mesh.position.x=a.x;a.mesh.userData.wheels.forEach(w=>w.rotation.x+=a.v*dt/.36);
 if(!a.ft&&a.x>=RC.x0+RC.len)a.ft=RC.t;
 P.pos.z=clamp(P.pos.z,lane-4.5,lane+4.5);
 const dist=clamp(P.pos.x-RC.x0,0,RC.len);
 setRaceHud(Math.round(dist)+'m',(RC.state==='count'?'REV '+Math.round(RC.rev*100)+'%':Math.round(P.v*3.6)+' km/h'),fmtT(RC.t));
 if(!RC.fin&&(P.pos.x>=RC.x0+RC.len||(a.ft&&RC.t>a.ft+2.5))){RC.fin=true;RC.pt=RC.t;RC.endT=0;RC.pwin=!a.ft||RC.pt<a.ft;}
 if(RC.fin){RC.endT+=dt;if(RC.endT>1.8&&!RC.result){RC.result=1;
  const w=RC.pwin,pay=payout(ev,RC.i,w?1:.1,w?1:0,w);
  endEvent(w?'🏆 ड्रैग जीत!':'हार गए',ev.n,pay,w,['तुम्हारा समय '+fmtT(RC.pt||RC.t),'AI '+(a.ft?fmtT(a.ft):'—')]);}}
}
function updateDrift(dt){
 const ev=RC.ev,D=DRIFT_PLAZA,inside=Math.hypot(P.pos.x-D.x,P.pos.z-D.z)<D.r-2;
 if(RC.state==='go'&&!RC.fin){
  RC.timeLeft-=dt;if(inside&&P.drift.on)RC.score+=P.drift.gain||0;
  if(RC.score>=ev.target||RC.timeLeft<=0){RC.fin=true;RC.endT=0;}
 }
 setRaceHud(Math.round(RC.score)+' / '+ev.target,(inside?'x'+P.drift.combo.toFixed(1):'⚠ रिंग में आओ'),Math.max(0,RC.timeLeft).toFixed(0)+'s');
 if(RC.fin){RC.endT+=dt;if(RC.endT>1.5&&!RC.result){RC.result=1;const w=RC.score>=ev.target,
  pay=payout(ev,RC.i,w?1:.1,w?1:0,w);endEvent(w?'🏆 ड्रिफ्ट मास्टर!':'टाइम खत्म',ev.n,pay,w,['स्कोर '+Math.round(RC.score)+' / '+ev.target]);}}
}
function fmtT(t){const m=Math.floor(t/60);return m+':'+(t-m*60).toFixed(1).padStart(4,'0');}
