// ===== renderer, post-processing (bloom + motion blur + CA + vignette), reflections, shadows =====
const FX={q:2,r:null,composer:null,bloom:null,pass:null,sun:null,cube:null,cubeCam:null,frame:0,blur:0,ab:0};
const FinalShader={
 uniforms:{tDiffuse:{value:null},uBlur:{value:0},uAb:{value:0},uVig:{value:.55},uN:{value:6}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
 'uniform sampler2D tDiffuse;uniform float uBlur,uAb,uVig,uN;varying vec2 vUv;',
 'vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}',
 'void main(){vec2 d=vUv-vec2(.5,.5);vec3 col=vec3(0.);float tot=0.;',
 'for(int i=0;i<10;i++){if(float(i)>=uN)break;float t=float(i)/9.;float w=1.-t*.55;vec2 uv=vUv-d*uBlur*t;',
 'vec3 s;s.r=texture2D(tDiffuse,uv-d*uAb).r;s.g=texture2D(tDiffuse,uv).g;s.b=texture2D(tDiffuse,uv+d*uAb).b;col+=s*w;tot+=w;}',
 'col/=tot;col*=1.-uVig*dot(d,d)*2.4;col=aces(col*1.15);gl_FragColor=linearToOutputTexel(vec4(col,1.));}'].join('\n')
};
function initFX(canvas,q){
 const r=FX.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 r.setPixelRatio(Math.min(devicePixelRatio||1,q>=2?2:1.5));
 r.outputEncoding=THREE.sRGBEncoding;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const mk=()=>new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 FX.cubes=[mk(),mk()];FX.front=0;FX.cubeCam=new THREE.CubeCamera(1,2500,FX.cubes[1]);ENV.tex=FX.cubes[0].texture;FX.scenes=[];
 setQuality(q);
}
function setQuality(q){
 FX.q=q;const r=FX.r,w=innerWidth,h=innerHeight;
 r.toneMapping=q===0?THREE.ACESFilmicToneMapping:THREE.NoToneMapping;r.toneMappingExposure=1.1;
 r.shadowMap.enabled=q>0;
 if(FX.sun){FX.sun.castShadow=q>0;FX.sun.shadow.mapSize.set(q>=2?2048:1024,q>=2?2048:1024);if(FX.sun.shadow.map){FX.sun.shadow.map.dispose();FX.sun.shadow.map=null;}}
 if(FX.composer){FX.composer=null;}
 if(q>0){
  const rt=new THREE.WebGLRenderTarget(w,h,{type:q>=2?THREE.HalfFloatType:THREE.UnsignedByteType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,samples:r.capabilities.isWebGL2?4:0});
  const c=FX.composer=new THREE.EffectComposer(r,rt);c.setPixelRatio(r.getPixelRatio());c.setSize(w,h);
  c.addPass(new THREE.RenderPass(new THREE.Scene(),new THREE.PerspectiveCamera()));
  FX.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(w/(q>=2?2:3),h/(q>=2?2:3)),q>=2?.6:.5,.45,.8);c.addPass(FX.bloom);
  FX.pass=new THREE.ShaderPass(FinalShader);FX.pass.uniforms.uN.value=q>=2?10:6;c.addPass(FX.pass);
 }
}
function fxResize(){const w=innerWidth,h=innerHeight;FX.r.setSize(w,h);if(FX.composer){FX.composer.setSize(w,h);}}
function makeSun(scene){
 const s=new THREE.DirectionalLight(0x8aa6ff,.55);s.position.set(60,120,40);
 s.shadow.camera.left=-70;s.shadow.camera.right=70;s.shadow.camera.top=70;s.shadow.camera.bottom=-70;s.shadow.camera.near=10;s.shadow.camera.far=400;s.shadow.bias=-.0004;
 scene.add(s,s.target);FX.sun=s;s.castShadow=FX.q>0;s.shadow.mapSize.set(FX.q>=2?2048:1024,FX.q>=2?2048:1024);return s;
}
function updateEnv(scene,pos,hide){
 const iv=FX.q>=2?3:FX.q===1?14:0;FX.frame++;
 if(iv===0&&FX.frame>2)return;
 if(iv&&FX.frame%iv)return;
 const r=FX.r,sa=r.shadowMap.autoUpdate,back=1-FX.front;if(hide)hide.visible=false;
 r.shadowMap.autoUpdate=false;FX.cubeCam.renderTarget=FX.cubes[back];FX.cubeCam.position.set(pos.x,2.2,pos.z);FX.cubeCam.update(r,scene);
 r.shadowMap.autoUpdate=sa;if(hide)hide.visible=true;
 // ping-pong: materials now sample the freshly rendered cube, next update writes the other one
 const oldT=FX.cubes[FX.front].texture,newT=FX.cubes[back].texture;FX.front=back;ENV.tex=newT;
 FX.scenes.forEach(sc=>sc.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(mm=>{if(mm.envMap===oldT)mm.envMap=newT;});}));
}
function followSun(p){
 if(!FX.sun)return;const s=FX.sun,sx=Math.round(p.x/4)*4,sz=Math.round(p.z/4)*4;
 s.target.position.set(sx,0,sz);s.position.set(sx+55,120,sz+35);
}
function fxFrame(scene,cam,dt,speed01,nitro){
 const b=FX.blur+((Math.max(0,speed01-.25)*.34+(nitro?.12:0))*(FX.q>0?1:0)-FX.blur)*Math.min(1,dt*4);FX.blur=b;
 if(FX.q===0){FX.r.render(scene,cam);return;}
 FX.pass.uniforms.uBlur.value=b;FX.pass.uniforms.uAb.value=b*.06;FX.pass.uniforms.uN.value=b<.01?1:(FX.q>=2?10:6);
 const rp=FX.composer.passes[0];rp.scene=scene;rp.camera=cam;FX.composer.render(dt);
}
function skyTexture(){
 const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#03030c');g.addColorStop(.55,'#150b2e');g.addColorStop(.85,'#3a1450');g.addColorStop(1,'#1a2a55');
 x.fillStyle=g;x.fillRect(0,0,4,256);return new THREE.CanvasTexture(c);
}
