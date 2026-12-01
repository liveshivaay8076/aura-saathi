// AURA v7.2 · ek hi avatar: roshni wali ladki (spirit), red-black theme
import * as THREE from './three.min.js';
const holder=document.querySelector('.holoIn');const cvs=document.createElement('canvas');cvs.id='core3d';holder.insertBefore(cvs,holder.firstChild);
let R;try{R=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){window.CORE3D_FAIL=String(e);document.body.classList.add('no3d')}
if(R){
R.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,100);cam.position.set(0,0,7.2);
const DEMO=/[?&]demo=1/.test(location.search);
// ---------- emotion table: colour + motion personality ----------
const EM={calm:{c:'#4fe3ff',c2:'#8a6bff',amp:.12,spd:1,spike:0,scale:1},
 joy:{c:'#ffd54a',c2:'#ff8a2e',amp:.2,spd:1.6,spike:0,scale:1.04},
 excitement:{c:'#ff9a2e',c2:'#ff3f9e',amp:.3,spd:2.4,spike:.05,scale:1.08},
 sadness:{c:'#3d6bff',c2:'#5a3dff',amp:.06,spd:.5,spike:0,scale:.94},
 cry:{c:'#2f5bff',c2:'#3fd0ff',amp:.08,spd:.6,spike:0,scale:.9},
 anger:{c:'#ff2d3d',c2:'#ff7a1a',amp:.24,spd:2.8,spike:.32,scale:1.05},
 fear:{c:'#9b6bff',c2:'#3d2dff',amp:.1,spd:3,spike:.04,scale:.9},
 surprise:{c:'#26f0e0',c2:'#7affc8',amp:.18,spd:1.8,spike:0,scale:1.14},
 affection:{c:'#ff5fa2',c2:'#c06bff',amp:.16,spd:1.1,spike:0,scale:1.02},
 shy:{c:'#ff8fc8',c2:'#ffb0d0',amp:.08,spd:.8,spike:0,scale:.92},
 worry:{c:'#8fb0d8',c2:'#5b6cff',amp:.1,spd:1.3,spike:0,scale:.96},
 sleepy:{c:'#6f7cff',c2:'#3a2f8a',amp:.05,spd:.35,spike:0,scale:.95},
 think:{c:'#5ee7ff',c2:'#ffffff',amp:.14,spd:1.4,spike:0,scale:1}};
window.CORE_EM=EM;
// ---------- SPIRIT: faceless 3D light-being (flowing hair + shawl of light strands) ----------
function radTex(stops){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const dotT=radTex([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']]);
const body=new THREE.Group();scene.add(body);const head=new THREE.Group();body.add(head);
const STR=[];const SEG=36;
function rnd(a,b){return a+Math.random()*(b-a)}
// strand builder: base path fn(t)->[x,y,z], parent group, brightness, wind weight
function strand(fn,parent,br,wind){const base=new Float32Array((SEG+1)*3),pos=new Float32Array((SEG+1)*3),col=new Float32Array((SEG+1)*3);
 for(let k=0;k<=SEG;k++){const p=fn(k/SEG);base.set(p,k*3);pos.set(p,k*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const l=new THREE.Line(g,lineMat);parent.add(l);STR.push({l,g,base,pos,col,br,wind,ph:Math.random()*6.28,f:rnd(.7,1.4)});}
const lineMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
const HC=[0,.62,0],HR=[.56,.72,.6];
// 1) head volume: latitude rings + a few meridians (soft, gives the 3D head/face shape)
for(let i=0;i<11;i++){const yy=-.85+i*.17;const rr=Math.sqrt(Math.max(0,1-yy*yy));strand(t=>{const a=t*Math.PI*2;return[HC[0]+Math.sin(a)*HR[0]*rr,HC[1]+yy*HR[1],HC[2]+Math.cos(a)*HR[2]*rr]},head,.32,0)}
for(let i=0;i<8;i++){const th=-.9+i*.26;strand(t=>{const el=-1.25+t*2.5;return[HC[0]+Math.sin(th)*Math.cos(el)*HR[0],HC[1]+Math.sin(el)*HR[1],HC[2]+Math.cos(th)*Math.cos(el)*HR[2]]},head,.28,0)}
// 2) hair: hugs the skull from the crown, then falls past the shoulders, blown to her left
for(let i=0;i<150;i++){const th=Math.PI+(Math.random()<.5?1:-1)*rnd(0,.72)*Math.PI,el0=rnd(.55,1.45),drift=rnd(.25,1.1),len=rnd(1.4,2.6),out=rnd(1.04,1.16);
 strand(t=>{const t1=Math.min(1,t/.45),t2=Math.max(0,(t-.45)/.55);const el=el0+( -.15-el0)*t1;const ce=Math.cos(el);
  let x=HC[0]+Math.sin(th)*ce*HR[0]*out,y=HC[1]+Math.sin(el)*HR[1]*out,z=HC[2]+Math.cos(th)*ce*HR[2]*out;
  x+=Math.sign(Math.sin(th)||1)*t2*.25+drift*t2*t2*1.1;y-=len*t2;z-=t2*.35;return[x,y,z]},head,rnd(.55,1.05),1)}
// 3) veil strands sweeping across (partly over the face, like the reference)
for(let i=0;i<22;i++){const y0=rnd(.75,1.35);strand(t=>[-.75+t*1.75,y0-t*1.25+Math.sin(t*Math.PI)*.3,.5+Math.sin(t*Math.PI)*.28],head,rnd(.3,.6),.8)}
// 4) neck
for(let i=0;i<10;i++){const a=i/10*Math.PI*2;strand(t=>[Math.sin(a)*.24,.05-t*.55,Math.cos(a)*.2],body,.3,0)}
// 5) shoulders + chest drape
for(let i=0;i<56;i++){const side=i%2?1:-1,o=rnd(0,1);strand(t=>{const x=side*(.2+t*(1.35+o*.35));const y=-.45-o*.35-t*.3-Math.pow(Math.max(0,t-.55),2)*3.2;const z=-.1+Math.sin(t*Math.PI)*.25*(1-o);return[x,y,z]},body,rnd(.35,.75),.3)}
for(let i=0;i<26;i++){const y0=rnd(-.75,-1.6);strand(t=>{const a=-1+t*2;return[a*(1.05+(-y0-.7)*.5),y0+Math.cos(a*1.4)*.18-Math.abs(a)*.25,.3*Math.cos(a*1.5)]},body,rnd(.22,.5),.25)}
// glow dust riding the strands
const DN=900,dg=new THREE.BufferGeometry(),dp=new Float32Array(DN*3),dd=[];for(let i=0;i<DN;i++)dd.push({s:Math.floor(Math.random()*STR.length),u:Math.random(),v:rnd(.03,.12)});
dg.setAttribute('position',new THREE.BufferAttribute(dp,3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.045,map:dotT,color:'#bff8ff',transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(dust);
// face glow (inner light that brightens when she speaks)
const faceGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex([[0,'rgba(255,255,255,.9)'],[.3,'rgba(255,255,255,.25)'],[1,'rgba(255,255,255,0)']]),color:'#4fe3ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));faceGlow.scale.set(1.5,1.9,1);faceGlow.position.set(0,.55,.62);head.add(faceGlow);
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex([[0,'rgba(255,255,255,.45)'],[.4,'rgba(255,255,255,.12)'],[1,'rgba(255,255,255,0)']]),color:'#4fe3ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));halo.scale.set(7,7,1);halo.position.set(0,.1,-1.5);scene.add(halo);
// floor ring (hologram projector)
const base=new THREE.Mesh(new THREE.RingGeometry(1.4,1.47,96),new THREE.MeshBasicMaterial({color:'#4fe3ff',transparent:true,opacity:.35,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));base.rotation.x=-Math.PI/2.2;base.position.y=-2.25;
const N=380,pg=new THREE.BufferGeometry(),pp=new Float32Array(N*3),pd=[];for(let i=0;i<N;i++)pd.push({x:rnd(-2.4,2.4),y:rnd(-2.4,2.6),z:rnd(-1,1),s:rnd(.1,.5)});
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));const aura=new THREE.Points(pg,new THREE.PointsMaterial({size:.035,map:dotT,color:'#8af2ff',transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(aura);
// ---------- emotion FX particles: tears, hearts, sparkles, sparks, Zz, sweat ----------
function glyphTex(fn){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.shadowColor='#fff';x.shadowBlur=10;x.fillStyle='#fff';fn(x);return new THREE.CanvasTexture(c)}
const TX={tear:glyphTex(x=>{x.beginPath();x.moveTo(32,6);x.bezierCurveTo(32,6,14,34,14,42);x.arc(32,42,18,Math.PI,0,true);x.bezierCurveTo(50,34,32,6,32,6);x.fill()}),
 heart:glyphTex(x=>{x.beginPath();x.moveTo(32,54);x.bezierCurveTo(4,34,14,6,32,22);x.bezierCurveTo(50,6,60,34,32,54);x.fill()}),
 star:glyphTex(x=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?8:30;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.fill()}),
 spark:dotT,
 z:glyphTex(x=>{x.font='bold 44px sans-serif';x.textAlign='center';x.fillText('z',32,48)}),
 q:glyphTex(x=>{x.font='bold 46px sans-serif';x.textAlign='center';x.fillText('?',32,50)}),
 bang:glyphTex(x=>{x.font='bold 50px sans-serif';x.textAlign='center';x.fillText('!',32,52)})};

const fxs=[];const fxGroup=new THREE.Group();scene.add(fxGroup);
function spawn(kind,col){const m=new THREE.SpriteMaterial({map:TX[kind],color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const s=new THREE.Sprite(m);let p={s,kind,life:0,max:1.6};
 if(kind==='tear'){const side=Math.random()<.5?-1:1;s.position.set(side*.2+body.position.x,.55+body.position.y+head.position.y,.95);p.v=new THREE.Vector3(side*.04,-.15,.05);p.g=-2;p.sz=.13;p.max=1.4}
 else if(kind==='heart'){s.position.set((Math.random()-.5)*2.6,-1.2,.8+Math.random()*.5);p.v=new THREE.Vector3((Math.random()-.5)*.2,.9,0);p.g=0;p.sz=.22+Math.random()*.15;p.max=2.4}
 else if(kind==='star'){const a=Math.random()*6.28;s.position.set(Math.cos(a)*1.7,Math.sin(a)*1.7,1);p.v=new THREE.Vector3(Math.cos(a)*.8,Math.sin(a)*.8,0);p.g=0;p.sz=.18;p.max=1.1}
 else if(kind==='spark'){const a=Math.random()*6.28;s.position.set(Math.cos(a)*1.3,Math.sin(a)*1.3,.8);p.v=new THREE.Vector3(Math.cos(a)*2.4,Math.sin(a)*2.4,0);p.g=0;p.sz=.12;p.max=.6}
 else if(kind==='z'){s.position.set(1+Math.random()*.3,1,1);p.v=new THREE.Vector3(.25,.45,0);p.g=0;p.sz=.25;p.max=2.6}
 else if(kind==='q'){s.position.set(1.3,1.3,1);p.v=new THREE.Vector3(0,.25,0);p.g=0;p.sz=.35;p.max=1.6}
 else if(kind==='bang'){s.position.set(-1.3,1.4,1);p.v=new THREE.Vector3(0,.3,0);p.g=0;p.sz=.38;p.max=1}
 s.scale.setScalar(p.sz);fxGroup.add(s);fxs.push(p)}
const RATE={cry:[['tear',10]],sadness:[['tear',2.2]],affection:[['heart',2.2]],shy:[['heart',.6]],joy:[['star',3]],excitement:[['star',6],['spark',4]],anger:[['spark',14]],sleepy:[['z',.7]],think:[['q',.5]],surprise:[['bang',.8]],fear:[['spark',1.5]],worry:[['tear',.5]]};
// ---------- loop ----------
let last=performance.now(),cur='calm',burstAt=0,shake=0,vo=0,amp=.12;const C1=new THREE.Color('#ff2b45'),C2=new THREE.Color('#ff7a3c');const cA=new THREE.Color(),cB=new THREE.Color();let lbl='';
function size(){const r=holder.getBoundingClientRect();const w=Math.max(1,r.width),h=Math.max(1,r.height);if(cvs._w===w&&cvs._h===h)return;cvs._w=w;cvs._h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,-.2,w/h<.85?7.6:6.8);cam.lookAt(0,-.2,0);cam.updateProjectionMatrix()}
window.CORE_DEMO_LIST=['calm','joy','excitement','affection','shy','surprise','think','worry','fear','sadness','cry','anger','sleepy'];
function curEmo(t){if(window.FORCE_EMO)return window.FORCE_EMO;if(DEMO)return CORE_DEMO_LIST[Math.floor(t/2600)%CORE_DEMO_LIST.length];
 try{if(typeof P==='undefined'||!P)return 'calm';if(typeof classicBusy!=='undefined'&&classicBusy)return 'think';
  const s=emoState();let e=s.emo;if(e==='sadness'&&s.v>.62)e='cry';if(typeof laughUntil!=='undefined'&&performance.now()<laughUntil)e='excitement';
  if(!callOn&&e==='calm'){const h=new Date().getHours();if(h>=0&&h<5)e='sleepy'}return e}catch(_){return 'calm'}}
function loop(t){requestAnimationFrame(loop);if(document.hidden)return;size();const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;
 const e=curEmo(t),k=EM[e]||EM.calm;if(e!==cur){cur=e;burstAt=t;if(e==='surprise'||e==='anger')shake=1}
 let va=0,vu=0;try{va=lvA;vu=lvU}catch(_){};const talk=DEMO?Math.max(0,Math.sin(t/95))*Math.max(0,Math.sin(t/700))*.9:Math.min(1,va*3.2);
 const ts=t/1000;const tgt=new THREE.Color(k.c),tg2=new THREE.Color(k.c2);if(!['sadness','cry','fear','sleepy'].includes(e)){tgt.lerp(new THREE.Color('#ff1f3d'),.55);tg2.lerp(new THREE.Color('#ff7a3c'),.5)}else{tgt.lerp(new THREE.Color('#ff1f3d'),.18)}C1.lerp(tgt,.09);C2.lerp(tg2,.09);const col='#'+C1.getHexString();
 vo+=(Math.min(1,talk+vu*1.2)-vo)*.3;amp+=(k.amp-amp)*.05;
 const sinceB=(t-burstAt)/1000;
 // posture per emotion
 let tiltX=0,tiltZ=Math.sin(ts*.5)*.04,turn=Math.sin(ts*.3)*.22,py=Math.sin(ts*1.1)*.04,px=0,sc=k.scale;
 if(e==='sadness'||e==='cry'){tiltX=.32;py-=.12;turn*=.3}if(e==='cry'){px=Math.sin(ts*16)*.012;py+=Math.abs(Math.sin(ts*2.2))*-.04}
 if(e==='shy'){turn=-.6;tiltX=.18;tiltZ=.12}if(e==='joy'||e==='excitement'){py+=Math.abs(Math.sin(ts*(e==='joy'?2.6:5)))*.12;tiltX=-.08}
 if(e==='anger'){px=Math.sin(ts*60)*.02*(.4+shake);tiltX=.1}if(e==='fear'){px=Math.sin(ts*50)*.02;py+=Math.cos(ts*43)*.012;sc*=.95}
 if(e==='surprise'){tiltX=-.18;if(sinceB<.6)sc*=1+.12*Math.sin(sinceB*Math.PI/.6)}if(e==='sleepy'){tiltX=.3+Math.sin(ts*.7)*.15;py-=.08}if(e==='think'){tiltZ=.14;turn=.35}if(e==='affection'){tiltZ=-.1}
 shake*=.95;body.position.set(px,py-.05,0);body.scale.setScalar(sc*(1+vo*.02));body.rotation.y+=(turn-body.rotation.y)*.04;
 head.rotation.x+=(tiltX-head.rotation.x)*.05;head.rotation.z+=(tiltZ-head.rotation.z)*.05;
 // strands: wind + voice ripple + emotion
 const wind=k.spd*(e==='anger'?1.6:1),A=.1+amp*.9+vo*.12;const bright=(e==='sleepy'?.55:e==='sadness'||e==='cry'?.75:1)*(1+vo*.6);
 for(const S of STR){const {base,pos,col:cc}=S;for(let j=0;j<=SEG;j++){const u=j/SEG,w=S.wind*u*u;const ph=S.ph+ts*wind*1.8*S.f;
   pos[j*3]=base[j*3]+w*A*(Math.sin(ph+u*4)*.6+Math.sin(ph*.7+u*9)*.25)+(e==='anger'?Math.sin(ts*40+j)*.015*u:0);
   pos[j*3+1]=base[j*3+1]+w*A*Math.cos(ph*.8+u*3)*.35;pos[j*3+2]=base[j*3+2]+w*A*Math.sin(ph*.6+u*5)*.4;
   const f=S.br*bright*(1-u*.75)*(.75+.25*Math.sin(ts*3+S.ph+u*6));const m=u*.9;cc[j*3]=(C1.r*(1-m)+C2.r*m)*f;cc[j*3+1]=(C1.g*(1-m)+C2.g*m)*f;cc[j*3+2]=(C1.b*(1-m)+C2.b*m)*f}
  S.g.attributes.position.needsUpdate=true;S.g.attributes.color.needsUpdate=true}
 const v3=new THREE.Vector3();for(let i=0;i<DN;i++){const d=dd[i];d.u=((d.u+dt*d.v*wind)%1+1)%1;const S=STR[d.s];const j=Math.min(SEG,Math.floor(d.u*SEG));v3.set(S.pos[j*3],S.pos[j*3+1],S.pos[j*3+2]);v3.applyMatrix4(S.l.matrixWorld);dp[i*3]=v3.x;dp[i*3+1]=v3.y;dp[i*3+2]=v3.z}
 dg.attributes.position.needsUpdate=true;
 faceGlow.material.color.copy(C1);faceGlow.material.opacity=.35+vo*.65+(e==='affection'?.15:0);faceGlow.scale.set(1.4+vo*.5,1.8+vo*.5,1);
 halo.material.color.copy(C1);halo.material.opacity=.5+vo*.3+(e==='anger'?.2:0);base.material.color.copy(C1);dust.material.color.copy(C1).lerp(new THREE.Color('#fff'),.5);aura.material.color.copy(C1);
 for(let i=0;i<N;i++){const d=pd[i];d.y+=dt*d.s*.25*wind;if(d.y>2.6)d.y=-2.4;pp[i*3]=d.x+Math.sin(ts*.5+i)*.05;pp[i*3+1]=d.y;pp[i*3+2]=d.z}pg.attributes.position.needsUpdate=true;
 // fx
 (RATE[e]||[]).forEach(([kind,r])=>{if(Math.random()<r*dt)spawn(kind,kind==='tear'?'#9fe0ff':kind==='heart'?'#ff6fae':kind==='spark'&&e==='anger'?'#ff5a3a':col)});
 for(let i=fxs.length-1;i>=0;i--){const p=fxs[i];p.life+=dt;p.v.y+=p.g*dt;p.s.position.addScaledVector(p.v,dt);const a=1-p.life/p.max;p.s.material.opacity=Math.max(0,a);if(p.kind==='heart')p.s.position.x+=Math.sin(p.life*4)*.004;if(p.life>=p.max){fxGroup.remove(p.s);p.s.material.dispose();fxs.splice(i,1)}}
 
 R.render(scene,cam);
 const L=document.getElementById('emoChip');if(L){const nm={calm:'shaant',joy:'khush',excitement:'masti',affection:'pyaar',shy:'sharma rahi',surprise:'hairaan',think:'soch rahi',worry:'fikr',fear:'darr',sadness:'udaas',cry:'ro rahi',anger:'gussa',sleepy:'neend'}[e]||e;const tx=(e==='cry'?'😢 ':e==='anger'?'😤 ':e==='affection'?'💗 ':e==='joy'?'😊 ':e==='excitement'?'🤩 ':e==='shy'?'☺️ ':e==='sleepy'?'😴 ':e==='surprise'?'😮 ':e==='fear'?'😨 ':e==='sadness'?'😔 ':e==='worry'?'😟 ':e==='think'?'🤔 ':'✨ ')+nm.toUpperCase();if(L.textContent!==tx){L.textContent=tx;L.style.color=col;L.style.borderColor=col}}
 window.CORE_EMO_NOW=e}
requestAnimationFrame(loop);window.CORE3D_OK=true;document.body.classList.add('has3d')}
