// ===== boot, save, modes, HUD, main loop =====
const S={cash:0,rep:0,owned:[0],car:0,wcar:0,up:{},done:{},q:null};
try{Object.assign(S,JSON.parse(localStorage.getItem('rr_neon_save')||'{}'));}catch(e){}
function save(){try{localStorage.setItem('rr_neon_save',JSON.stringify(S));}catch(e){}}
const G={mode:'menu',career:false};
let scene,world,garage,camera,CITY,last=0,fno=0,zoneT='',driftHold=0;
function buildGarageScene(){
 const sc=new THREE.Scene();sc.background=skyTexture();sc.fog=new THREE.FogExp2(0x120a24,.02);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0x0d0f16,metalness:.9,roughness:.18,envMap:ENV.tex,envMapIntensity:1}));
 fl.rotation.x=-Math.PI/2;sc.add(fl);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(4.6,.06,8,64),new THREE.MeshBasicMaterial({color:0x22e5ff}));ring.rotation.x=Math.PI/2;ring.position.y=.05;sc.add(ring);
 [[-16,0xff2bd6],[0,0x22e5ff],[16,0xff8a1f]].forEach(a=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.5,14,.5),new THREE.MeshBasicMaterial({color:a[1]}));b.position.set(a[0],7,-18);sc.add(b);
  const l=new THREE.PointLight(a[1],1.5,40,1.6);l.position.set(a[0]*.7,5,-10);sc.add(l);});
 const t=new THREE.Mesh(new THREE.BoxGeometry(40,.4,.4),new THREE.MeshBasicMaterial({color:0xa855ff}));t.position.set(0,14,-18);sc.add(t);
 sc.add(new THREE.HemisphereLight(0x8899ee,0x110a20,.6));
 const k=new THREE.SpotLight(0xffffff,2.2,60,.6,.5);k.position.set(8,14,10);sc.add(k);
 const st=new THREE.Group();sc.add(st);sc.userData.stage=st;return sc;
}
function showStage(c,up){const st=garage.userData.stage;while(st.children.length)st.remove(st.children[0]);st.add(buildCar(c,up||{},{glow:0xff2bd6}));FX.frame=0;}
function applyCar(){
 const c=CARS[G.career?S.car:S.wcar],sv=P.pos.clone(),h=P.h,v=P.v,vel=P.vel.clone(),ch=P.camH,nt=P.nitro;
 setPlayerCar(c,G.career?upOf(c.id):{},world);P.pos.copy(sv);P.h=h;P.v=v;P.vel.copy(vel);P.camH=ch;P.nitro=nt;FX.frame=0;syncCar(0);
}
function enterWorld(){
 if(RC.active)cancelEvent();
 scene=world;G.mode='world';P.pos.set(0,0,-420);P.h=0;P.camH=0;P.v=0;P.vel.set(0,0);P.nitro=1;P.steer=0;
 applyCar();updateCam(1);camera.fov=64;FX.frame=0;hudShow(true);show(null);
}
function cycleCar(d){S.wcar=(S.wcar+d+CARS.length)%CARS.length;save();applyCar();toast(CARS[S.wcar].name+' · '+CARS[S.wcar].top+' km/h');}
function beginEvent(i){
 G.mode='event';scene=world;if(P.car.id!==S.car||true)applyCar();startEvent(i);FX.frame=0;hudShow(true);
}
// ---- minimap ----
const MM={cv:null,base:null};
const mmX=x=>(x+1900)*300/3800,mmY=z=>(z-(HZ-40))*180/2240;
function initMini(){
 const b=MM.base=document.createElement('canvas');b.width=300;b.height=180;const x=b.getContext('2d');
 x.fillStyle='#0a0c14';x.fillRect(0,0,300,180);
 x.fillStyle='rgba(34,229,255,.16)';x.fillRect(mmX(-670),mmY(-670),mmX(670)-mmX(-670),mmY(670)-mmY(-670));
 x.fillStyle='rgba(255,138,31,.16)';x.fillRect(mmX(670),mmY(-650),mmX(1900)-mmX(670),mmY(650)-mmY(-650));
 x.fillStyle='rgba(125,255,58,.12)';x.fillRect(mmX(-1900),mmY(-675),mmX(-670)-mmX(-1900),mmY(675)-mmY(-675));
 x.strokeStyle='#5b6578';x.lineWidth=1;
 const L=(a,b2,c,d)=>{x.beginPath();x.moveTo(mmX(a),mmY(b2));x.lineTo(mmX(c),mmY(d));x.stroke();};
 for(const k in LINES){LINES[k].xs.forEach(v=>L(v,LINES[k].zs[0],v,LINES[k].zs[LINES[k].zs.length-1]));LINES[k].zs.forEach(v=>L(LINES[k].xs[0],v,LINES[k].xs[LINES[k].xs.length-1],v));}
 x.strokeStyle='#e8e8e8';x.lineWidth=2;L(-1900,HZ,1900,HZ);L(0,HZ,0,-660);L(-1800,0,1800,0);
 x.strokeStyle='#ff2bd6';x.beginPath();x.arc(mmX(DRIFT_PLAZA.x),mmY(DRIFT_PLAZA.z),DRIFT_PLAZA.r*300/3800,0,7);x.stroke();
 MM.cv=$('mini').getContext('2d');
}
function drawMini(){
 const c=MM.cv;c.drawImage(MM.base,0,0);
 if(RC.active){c.fillStyle='#ff4455';RC.ai.forEach(a=>{const p=a.mesh.position;c.fillRect(mmX(p.x)-2,mmY(p.z)-2,4,4);});
  c.fillStyle='#ff2bd6';c.beginPath();c.arc(mmX(RC.target.x),mmY(RC.target.z),4,0,7);c.fill();}
 c.save();c.translate(mmX(P.pos.x),mmY(P.pos.z));c.rotate(-P.h+Math.PI);c.fillStyle='#22e5ff';c.beginPath();c.moveTo(0,-7);c.lineTo(5,6);c.lineTo(-5,6);c.fill();c.restore();
}
function hud(dt){
 fno++;$('kmh').textContent=Math.round(Math.abs(P.v)*3.6);$('nitroFill').style.width=(P.nitro*100)+'%';
 if(fno%3===0)drawMini();
 if(fno%20===0){const z=ZONE_NAMES[zoneAt(P.pos.x,P.pos.z)];if(z!==zoneT){zoneT=z;$('zone').textContent=z;}}
 const D=P.drift;if(D.on&&D.gain){D.score+=D.gain;driftHold=1.2;}else driftHold-=dt;
 const dt2=$('driftTxt');
 if(driftHold>0&&D.score>20){dt2.classList.remove('hide');dt2.innerHTML='DRIFT '+Math.round(D.score)+'<small>x'+D.combo.toFixed(1)+'</small>';}
 else{dt2.classList.add('hide');if(driftHold<=0)D.score=0;}
 if(RC.active){const t=RC.ev.t==='drift'?DRIFT_PLAZA:(RC.ev.t==='drag'?{x:RC.x0+RC.len,z:HZ+6}:RC.target);
  const a=Math.atan2(t.x-P.pos.x,t.z-P.pos.z),rel=angDiff(a,P.camH);$('arrow').style.transform='rotate('+(-rel)+'rad)';}
}
function loop(now){
 const dt=Math.min(.05,(now-last)/1000||.016);last=now;
 let sp=0,nit=false;
 if(G.mode==='world'||G.mode==='event'){
  if(G.mode==='event'&&RC.active)updateEvent(dt);else stepPlayer(dt,G.mode==='event',CITY.grid);
  if(camera.view&&camera.view.enabled)camera.clearViewOffset();
  syncCar(dt);updateCam(dt);updateSmoke(dt);followSun(P.pos);
  if(fno%24===0)CITY.updateLamps(P.pos);
  P.light.intensity=2;P.mesh.userData.tail.color.setHex(inp().down?0xff6070:0xc01828);
  hud(dt);engineSound(true,inp().up);updateEnv(world,P.pos,P.mesh);sp=Math.abs(P.v)/(P.st.top/3.6);nit=P.nit;
 }else{
  const st=garage.userData.stage;st.rotation.y+=dt*.5;camera.position.set(6.8,1.9,8.8);camera.lookAt(0,-.55,0);camera.fov=42;if(innerWidth/innerHeight>1.5)camera.setViewOffset(innerWidth,innerHeight,innerWidth*.17,0,innerWidth,innerHeight);else camera.clearViewOffset();camera.updateProjectionMatrix();
  engineSound(false);updateEnv(garage,{x:0,z:0},st);
 }
 fxFrame(scene,camera,dt,sp,nit);
 requestAnimationFrame(loop);
}
function boot(){
 const mobile=/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent),q=S.q!=null?S.q:(mobile?1:2);
 initFX($('c'),q);fxResize();
 camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,1,2600);
 addEventListener('resize',()=>{fxResize();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
 world=new THREE.Scene();CITY=buildCity(world);initSmoke(world);garage=buildGarageScene();initMini();
 setPlayerCar(CARS[S.wcar],{},world);FX.scenes=[world,garage];
 $('loader').classList.add('hide');toMenu();last=performance.now();requestAnimationFrame(loop);
}
setTimeout(boot,60);
