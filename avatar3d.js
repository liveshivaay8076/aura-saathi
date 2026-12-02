// Shizuka v8.3 · asli 3D anime avatar (VRM). Model: pixiv "Vita" (CC0) ko Shizuka ke liye naye rang diye gaye.
// Aankh jhapakna, bolte waqt honth (awaaz se), chehre par bhaav (emoState), saans, sar halka hilna, camera ki taraf dekhna.
import * as THREE from 'three';
import {GLTFLoader} from './lib/GLTFLoader.js';
import {VRMLoaderPlugin,VRMUtils} from './lib/three-vrm.module.min.js';
const holder=document.querySelector('.holoIn');
if(holder){
const cvs=document.createElement('canvas');cvs.id='av3d';holder.insertBefore(cvs,holder.firstChild);
const load=document.createElement('div');load.id='avLoad';load.innerHTML='<i></i><span>Shizuka aa rahi hai... <b>0%</b></span>';holder.appendChild(load);
let R;try{R=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){fail('webgl nahi')}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,.1,20);
if(R){R.outputColorSpace=THREE.SRGBColorSpace;R.setClearColor(0,0);
 const key=new THREE.DirectionalLight(0xffe6dc,2.3);key.position.set(.6,1.6,2.2);scene.add(key);
 const rimP=new THREE.DirectionalLight(0xff2f5f,2.0);rimP.position.set(-1.6,1.4,-1.2);scene.add(rimP);
 const rimA=new THREE.DirectionalLight(0xffc46b,1.8);rimA.position.set(1.6,1.2,-1.4);scene.add(rimA);
 scene.add(new THREE.AmbientLight(0xd8d0ff,.75));
 // peeche chamakte sakura-kan
 const N=70,g=new THREE.BufferGeometry(),pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*1.4;pos[i*3+1]=.9+Math.random()*1.0;pos[i*3+2]=-.4-Math.random()*.5}
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const dot=document.createElement('canvas');dot.width=dot.height=32;const dx=dot.getContext('2d');const rg=dx.createRadialGradient(16,16,0,16,16,16);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.35,'rgba(255,170,205,.7)');rg.addColorStop(1,'rgba(255,122,168,0)');dx.fillStyle=rg;dx.fillRect(0,0,32,32);
 var motes=new THREE.Points(g,new THREE.PointsMaterial({size:.035,map:new THREE.CanvasTexture(dot),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(motes);
}
let winkAt=6,winkT=-1,vrm=null,head=null,t0=performance.now(),blinkAt=2,blinkT=-1,cur={},lookT=new THREE.Object3D();scene.add(lookT);
const EXP={joy:{happy:.85},excitement:{happy:1,surprised:.25},affection:{happy:.45,relaxed:.4,blink:.2},shy:{happy:.35,relaxed:.35},calm:{relaxed:.42,happy:.12,blink:.16},think:{relaxed:.15},
 sadness:{sad:.75},cry:{sad:1},worry:{sad:.45,surprised:.1},anger:{angry:.85},fear:{surprised:.55,sad:.3},surprise:{surprised:.9},sleepy:{relaxed:.6,blink:.45}};
function fail(why){window.CORE3D_FAIL=why;document.body.classList.add('no3d');load.innerHTML='<span>Shizuka</span>';load.classList.add('img')}
function size(){if(!R)return;const w=holder.clientWidth,h=holder.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,window.CORE_LOW?1.25:1.75));R.setSize(w,h,false);cam.aspect=w/h;frame();cam.updateProjectionMatrix()}
function frame(){if(!head)return;const hp=head.getWorldPosition(new THREE.Vector3());const tall=cam.aspect<.85;
 cam.fov=20;const d=tall?1.32:1.2;cam.position.set(0,hp.y+.03,d);cam.lookAt(0,hp.y-(tall?.04:.02),0);lookT.position.set(0,hp.y+.02,1.6)}
addEventListener('resize',size);if('ResizeObserver' in window)new ResizeObserver(size).observe(holder);
if(R){const L=new GLTFLoader();L.register(p=>new VRMLoaderPlugin(p));
 L.load('shizuka.vrm',gl=>{vrm=gl.userData.vrm;VRMUtils.removeUnnecessaryVertices(gl.scene);VRMUtils.rotateVRM0(vrm);
  vrm.scene.traverse(o=>{o.frustumCulled=false;const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{const n=(m.name||'');
   // Shizuka ka apna rang: chaandi baalon mein halki lavender-sakura chhaya
   if(/HAIR/.test(n)){if(m.color)m.color.multiply(new THREE.Color('#4a3644'));if(m.shadeColorFactor)m.shadeColorFactor.set('#1d0f1e');if(m.parametricRimColorFactor)m.parametricRimColorFactor.set('#5a0f24');if(m.rimLightingMixFactor!==undefined)m.rimLightingMixFactor=.15}
   if(/Tops|Shoes/.test(n)&&m.shadeColorFactor)m.shadeColorFactor.set('#2a0a18');if(/Eyeline|Eyelash/.test(n)&&m.color)m.color.set('#1a0a14')})});
  scene.add(vrm.scene);const H=vrm.humanoid;head=H.getNormalizedBoneNode('head');
  const set=(b,x,y,z)=>{const n=H.getNormalizedBoneNode(b);if(n)n.rotation.set(x,y,z)};
  const hd=H.getNormalizedBoneNode('head');if(hd){const raw=H.getRawBoneNode('head');if(raw)raw.scale.setScalar(.9)}const nk=H.getRawBoneNode('neck');if(nk)nk.scale.set(1,1.12,1);set('leftUpperArm',0,0,1.22);set('rightUpperArm',0,0,-1.22);set('leftLowerArm',0,-.25,0);set('rightLowerArm',0,.25,0);set('leftHand',0,0,.1);set('rightHand',0,0,-.1);
  if(vrm.lookAt)vrm.lookAt.target=lookT;vrm.update(0);if(vrm.springBoneManager){vrm.springBoneManager.setInitState&&vrm.springBoneManager.setInitState();vrm.springBoneManager.reset&&vrm.springBoneManager.reset()}for(let k=0;k<30;k++)vrm.update(1/60);size();window.CORE3D_OK=true;load.classList.add('gone');setTimeout(()=>load.remove(),900)},
  e=>{if(e.total){const b=load.querySelector('b');if(b)b.textContent=Math.round(e.loaded/e.total*100)+'%'}},
  e=>{console.warn('vrm',e);fail('model load nahi hua')})}
const E=(n,v)=>{const em=vrm.expressionManager;if(em&&em.getExpression(n))em.setValue(n,v)};
let last=performance.now(),fpsN=0,fpsT=0;
function tick(now){requestAnimationFrame(tick);if(!vrm||document.hidden)return;const pc=document.getElementById('pCall');if(pc&&pc.classList.contains('off')&&!(typeof isDesk==='function'&&isDesk()))return;
 const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
 fpsN++;fpsT+=dt;if(fpsT>3){const f=fpsN/fpsT;if(f<28&&!window.CORE_LOW){window.CORE_LOW=true;size()}window.CORE_FPS=Math.round(f);fpsN=0;fpsT=0}
 let emo='calm';try{emo=window.FORCE_EMO||(typeof emoState==='function'?emoState().emo:'calm')}catch(_){}
 let lA=0,lU=0,sp=false;try{lA=lvA;lU=lvU;sp=typeof aiSpeaking==='function'&&aiSpeaking()}catch(_){}
 // bhaav (smooth)
 const want=EXP[emo]||EXP.calm;for(const k of ['happy','sad','angry','surprised','relaxed']){const tv=(want[k]||0)*(sp?.75:1);cur[k]=(cur[k]||0)+(tv-(cur[k]||0))*Math.min(1,dt*4);E(k,cur[k])}
 // honth: awaaz ke hisaab se
 const m=sp?Math.min(1,lA*3.2):0;const ph=t*9;cur.aa=(cur.aa||0)+(m*(.65+.35*Math.sin(ph))-(cur.aa||0))*Math.min(1,dt*18);
 E('aa',cur.aa);E('ih',m*.25*Math.max(0,Math.sin(ph*.7+1)));E('ou',m*.3*Math.max(0,Math.sin(ph*.53+2)));
 // aankh jhapakna
 if(t>blinkAt&&blinkT<0){blinkT=0}if(blinkT>=0){blinkT+=dt;const b=blinkT<.07?blinkT/.07:blinkT<.16?1-(blinkT-.07)/.09:0;E('blink',Math.max(b,want.blink||0));if(blinkT>.16){blinkT=-1;blinkAt=t+2+Math.random()*4}}else E('blink',want.blink||0);
 // kabhi kabhi aankh maarna (wink)
 if(!sp&&t>winkAt&&/calm|joy|affection|excitement/.test(emo)){winkT=0;winkAt=t+10+Math.random()*12}if(winkT>=0){winkT+=dt;const w=winkT<.12?winkT/.12:winkT<.5?1:winkT<.65?1-(winkT-.5)/.15:0;E('blinkLeft',w);if(winkT>.65){winkT=-1;E('blinkLeft',0)}}
 // saans + sar + kandhe
 const H=vrm.humanoid,br=Math.sin(t*1.6);const sad=(cur.sad||0),hap=(cur.happy||0);
 const n=(b)=>H.getNormalizedBoneNode(b);
 if(n('chest'))n('chest').rotation.x=br*.012;if(n('spine'))n('spine').rotation.set(-sad*.06+br*.008-.03,.06,.035);if(n('hips'))n('hips').rotation.z=-.03;
 if(n('neck'))n('neck').rotation.set(sad*.12-hap*.03+Math.sin(t*.7)*.02,Math.sin(t*.45)*.05,Math.sin(t*.6)*.025+(emo==='shy'?.08:0));
 if(n('head'))n('head').rotation.set(.06+(sp?Math.sin(t*5.3)*.025*Math.min(1,lA*3):0)+(emo==='shy'?.1:0),-.05+Math.sin(t*.37)*.06+(lU>.1?.04:0),-.07+Math.sin(t*.5)*.03+(emo==='think'?.09:0));
 if(n('leftShoulder'))n('leftShoulder').rotation.z=br*.012;if(n('rightShoulder'))n('rightShoulder').rotation.z=-br*.012;
 if(motes){const a=motes.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*.04;if(y<.85)y=1.95;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.01)}a.needsUpdate=true}
 vrm.update(dt);R.render(scene,cam)}
requestAnimationFrame(tick);
}
