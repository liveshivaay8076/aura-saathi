// Shizuka v8.8 · Particle Hologram Core (video jaisa): sunehre-laal kano ka jaal, ghoomti orbit rings, awaaz pe dhadakta
import * as THREE from 'three';
import {EffectComposer} from './lib/pp/EffectComposer.js';import {RenderPass} from './lib/pp/RenderPass.js';import {UnrealBloomPass} from './lib/pp/UnrealBloomPass.js';import {OutputPass} from './lib/pp/OutputPass.js';
const LOWDEV=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2;
const holder=document.querySelector('.holoIn');
if(holder){
const cvs=document.createElement('canvas');cvs.id='av3d';holder.insertBefore(cvs,holder.firstChild);
const name=document.createElement('div');name.id='holoName';name.textContent='SHIZUKA';holder.appendChild(name);
let R;try{R=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){window.CORE3D_FAIL='webgl';document.body.classList.add('no3d')}
if(R){
R.setClearColor(0,1);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,50);cam.position.set(0,0,9.5);
const root=new THREE.Group();scene.add(root);
// ---- kano ka jaal (plexus sphere)
const N=LOWDEV?520:900,base=new Float32Array(N*3),pos=new Float32Array(N*3),col=new Float32Array(N*3),seed=new Float32Array(N);
for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.399963;const k=1.25+(Math.random()-.5)*.55*(i%3?1:1.6);
 base[i*3]=Math.cos(th)*r*k;base[i*3+1]=y*k;base[i*3+2]=Math.sin(th)*r*k;seed[i]=Math.random()*6.28}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));
const dot=document.createElement('canvas');dot.width=dot.height=64;const dx=dot.getContext('2d');const rg=dx.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.25,'rgba(255,255,255,.85)');rg.addColorStop(1,'rgba(255,255,255,0)');dx.fillStyle=rg;dx.fillRect(0,0,64,64);
const pm=new THREE.PointsMaterial({size:.07,map:new THREE.CanvasTexture(dot),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
root.add(new THREE.Points(pg,pm));
// lines between near neighbours
const pairs=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const dx_=base[i*3]-base[j*3],dy=base[i*3+1]-base[j*3+1],dz=base[i*3+2]-base[j*3+2];if(dx_*dx_+dy*dy+dz*dz<(LOWDEV?.075:.045))pairs.push(i,j)}
const lp=new Float32Array(pairs.length*3),lc=new Float32Array(pairs.length*3);
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setAttribute('color',new THREE.BufferAttribute(lc,3));
const lm=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending});root.add(new THREE.LineSegments(lg,lm));
// andar ki ghani kano wali shell
const N2=LOWDEV?300:700,ip=new Float32Array(N2*3);for(let i=0;i<N2;i++){const u=Math.random()*2-1,a=Math.random()*6.28,rr=Math.cbrt(Math.random())*.85,q=Math.sqrt(1-u*u);ip[i*3]=Math.cos(a)*q*rr;ip[i*3+1]=u*rr;ip[i*3+2]=Math.sin(a)*q*rr}
const ig=new THREE.BufferGeometry();ig.setAttribute('position',new THREE.BufferAttribute(ip,3));
const inner=new THREE.Points(ig,new THREE.PointsMaterial({size:.04,color:0xffc070,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));inner.material.map=null;root.add(inner);
// andar ki garam chamak
const glowT=new THREE.CanvasTexture(dot);
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xff5a2a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(3.4,3.4,1);scene.add(glow);
const core=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffd27a,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));core.scale.set(1.3,1.3,1);scene.add(core);
// ---- orbit rings (laal, tirchhe)
function ring(rad,tilt,rotz,c,w){const g=new THREE.TorusGeometry(rad,w,8,160);const m=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});const r=new THREE.Mesh(g,m);r.rotation.x=tilt;r.rotation.z=rotz;scene.add(r);return r}
const o1=ring(2.25,1.28,-.22,0xff2d55,.018),o2=ring(2.05,1.12,.35,0xffb547,.008);
const runner=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));runner.scale.set(.32,.32,1);scene.add(runner);
const runner2=runner.clone();runner2.material=runner.material.clone();runner2.material.color.set(0xff6a3d);scene.add(runner2);
// ---- bahar ki tairti chingariyan
const M=90,mp=new Float32Array(M*3);for(let i=0;i<M;i++){const a=Math.random()*6.28,r=1.9+Math.random()*1.6;mp[i*3]=Math.cos(a)*r;mp[i*3+1]=(Math.random()-.5)*3.6;mp[i*3+2]=Math.sin(a)*r*.4}
const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
const motes=new THREE.Points(mg,new THREE.PointsMaterial({size:.05,map:glowT,color:0xff7a5a,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(motes);
// ---- rang bhaav ke hisaab se
const PAL={calm:['#ffb347','#ff5a2a'],joy:['#ffd36b','#ff7a2a'],excitement:['#ffe07a','#ff4d2a'],affection:['#ff9ec0','#ff2d75'],shy:['#ffb3c8','#ff5a8a'],
 sadness:['#8fb8ff','#5a6bff'],cry:['#8fb8ff','#4a5bff'],worry:['#ffc58a','#c96bff'],anger:['#ff5a3a','#ff0022'],fear:['#c8a8ff','#7a3dff'],surprise:['#fff2a8','#ffb000'],sleepy:['#d9b38a','#8a5a3a'],think:['#a8fff0','#2ad1ff']};
const cA=new THREE.Color('#ffb347'),cB=new THREE.Color('#ff5a2a'),tA=new THREE.Color(),tB=new THREE.Color(),tmp=new THREE.Color();
function size(){const w=cvs.clientWidth||holder.clientWidth,h=cvs.clientHeight||holder.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,window.CORE_LOW?1.25:2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',size);if('ResizeObserver' in window)new ResizeObserver(size).observe(holder);size();
let comp=null,bloom=null;
try{comp=new EffectComposer(R);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.55,.35,.35);comp.addPass(bloom);comp.addPass(new OutputPass())}catch(e){comp=null}
function csize(){if(!comp)return;const w=cvs.clientWidth||holder.clientWidth,h=cvs.clientHeight||holder.clientHeight;if(w&&h){comp.setPixelRatio(R.getPixelRatio());comp.setSize(w,h)}}
addEventListener('resize',csize);csize();setTimeout(csize,600);
window.CORE3D_OK=true;window.CORE_BLOOM=!!comp;
let last=performance.now(),t0=last,amp=0,spin=0,fpsN=0,fpsT=0;
function tick(now){requestAnimationFrame(tick);if(document.hidden)return;
 const pc=document.getElementById('pCall');if(pc&&pc.classList.contains('off')&&!(typeof isDesk==='function'&&isDesk()))return;
 const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
 fpsN++;fpsT+=dt;if(fpsT>3){const f=fpsN/fpsT;if(f<28&&!window.CORE_LOW){window.CORE_LOW=true;size();csize()}else if(f<22&&comp){comp=null;window.CORE_BLOOM=false}window.CORE_FPS=Math.round(f);fpsN=0;fpsT=0}
 let emo='calm',lA=0,lU=0,sp=false,on=false;
 try{emo=window.FORCE_EMO||emoState().emo}catch(_){}
 try{lA=lvA;lU=lvU;sp=aiSpeaking();on=callOn}catch(_){}
 const lv=sp?Math.min(1,lA*3.2):Math.min(1,lU*2.2)*.6;amp+=(lv-amp)*Math.min(1,dt*(lv>amp?14:5));
 const p=PAL[emo]||PAL.calm;tA.set(p[0]);tB.set(p[1]);cA.lerp(tA,dt*2);cB.lerp(tB,dt*2);
 spin+=dt*((on?.35:.12)+amp*1.4);root.rotation.y=spin;root.rotation.x=Math.sin(t*.3)*.25;
 const breathe=1+Math.sin(t*1.4)*.025;
 for(let i=0;i<N;i++){const s=seed[i],w=1+amp*(.35*Math.sin(t*9+s*3)+.25)+Math.sin(t*1.7+s)*.03;const k=breathe*w;
  pos[i*3]=base[i*3]*k;pos[i*3+1]=base[i*3+1]*k;pos[i*3+2]=base[i*3+2]*k;
  const m=.5+.5*Math.sin(s*5+t*.8);tmp.copy(cB).lerp(cA,m);const b=.42+amp*.45+(.2*Math.sin(t*3+s*7));col[i*3]=tmp.r*b;col[i*3+1]=tmp.g*b;col[i*3+2]=tmp.b*b}
 pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true;
 for(let q=0;q<pairs.length;q+=2){const i=pairs[q],j=pairs[q+1];for(let c=0;c<3;c++){lp[q*3+c]=pos[i*3+c];lp[q*3+3+c]=pos[j*3+c]}
  tmp.copy(cB).lerp(cA,.4);lc[q*3]=lc[q*3+3]=tmp.r;lc[q*3+1]=lc[q*3+4]=tmp.g;lc[q*3+2]=lc[q*3+5]=tmp.b}
 lg.attributes.position.needsUpdate=true;lg.attributes.color.needsUpdate=true;lm.opacity=.22+amp*.4;
 pm.size=(.065+amp*.05)*(window.CORE_LOW?1.15:1);inner.rotation.y=-t*.4;inner.rotation.z=t*.17;inner.scale.setScalar(breathe*(1+amp*.45));inner.material.color.copy(cA);if(bloom)bloom.strength=.5+amp*.6;
 glow.material.color.copy(cB);glow.material.opacity=.18+amp*.4;glow.scale.setScalar(3+amp*1.3);
 core.material.color.copy(cA);core.material.opacity=.3+amp*.45;core.scale.setScalar(1.1+amp*.9+Math.sin(t*2)*.05);
 o1.rotation.z=-.22+Math.sin(t*.4)*.05;o2.rotation.z=.35+Math.sin(t*.33)*.06;o1.material.opacity=.7+amp*.3;
 const a1=t*(on?1.6:.7),a2=-t*(on?1.1:.5)+2;
 const v=new THREE.Vector3(Math.cos(a1)*2.25,Math.sin(a1)*2.25,0).applyEuler(o1.rotation);runner.position.copy(v);
 const v2=new THREE.Vector3(Math.cos(a2)*2.05,Math.sin(a2)*2.05,0).applyEuler(o2.rotation);runner2.position.copy(v2);
 const ma=mg.attributes.position;for(let i=0;i<M;i++){let y=ma.getY(i)+dt*(.12+amp*.6);if(y>1.9)y=-1.9;ma.setY(i,y)}ma.needsUpdate=true;
 name.style.setProperty('--amp',amp.toFixed(3));name.style.color='#'+cB.getHexString();
 if(comp)comp.render();else R.render(scene,cam)}
requestAnimationFrame(tick);
}}
