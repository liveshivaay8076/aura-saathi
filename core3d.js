// AURA v7.7 · fast mode · Shizuka avatar: neeli roshni ki lines se bana chehra + kandhe, andar sunehri-orange dil ki roshni, sar se udte kan, peeche chamakte pahaad
import * as THREE from './three.min.js';
const holder=document.querySelector('.holoIn');const cvs=document.createElement('canvas');cvs.id='core3d';holder.insertBefore(cvs,holder.firstChild);
let R;try{R=new THREE.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){window.CORE3D_FAIL=String(e);document.body.classList.add('no3d')}
if(R){
let PR=Math.min(1.5,devicePixelRatio||1);R.setPixelRatio(PR);let FR=0,FT=performance.now(),LOW=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,100);cam.position.set(0,0,7.2);
const DEMO=/[?&]demo=1/.test(location.search);
// ---------- emotion table: core (andar ki roshni) colour + motion ----------
const EM={calm:{c:'#ff9a2e',c2:'#ffd27a',amp:.12,spd:1,scale:1},
 joy:{c:'#ffb12e',c2:'#fff0a0',amp:.2,spd:1.6,scale:1.03},
 excitement:{c:'#ff8a1e',c2:'#ffe46a',amp:.3,spd:2.4,scale:1.06},
 sadness:{c:'#5a8cff',c2:'#9fc4ff',amp:.06,spd:.5,scale:.96},
 cry:{c:'#4f7dff',c2:'#9fe0ff',amp:.08,spd:.6,scale:.94},
 anger:{c:'#ff3a22',c2:'#ff8a3c',amp:.24,spd:2.8,scale:1.04},
 fear:{c:'#9b7bff',c2:'#c9b8ff',amp:.1,spd:3,scale:.94},
 surprise:{c:'#ffc23a',c2:'#ffffff',amp:.18,spd:1.8,scale:1.08},
 affection:{c:'#ff6f9e',c2:'#ffc0d6',amp:.16,spd:1.1,scale:1.02},
 shy:{c:'#ff8fb8',c2:'#ffd0e0',amp:.08,spd:.8,scale:.96},
 worry:{c:'#e0a050',c2:'#b0c8ff',amp:.1,spd:1.3,scale:.97},
 sleepy:{c:'#c07a3a',c2:'#6f7cff',amp:.05,spd:.35,scale:.97},
 think:{c:'#ffb84a',c2:'#ffffff',amp:.14,spd:1.4,scale:1}};
window.CORE_EM=EM;
const BLUE=new THREE.Color('#2fa8ff'),CYAN=new THREE.Color('#8ff0ff'),GOLD=new THREE.Color('#ffb347');
function radTex(stops){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
const dotT=radTex([[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']]);
const glowT=radTex([[0,'rgba(255,255,255,.95)'],[.35,'rgba(255,255,255,.3)'],[1,'rgba(255,255,255,0)']]);
function rnd(a,b){return a+Math.random()*(b-a)}
const body=new THREE.Group();scene.add(body);const head=new THREE.Group();body.add(head);
const lineMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
const LINES=[];
// contour line builder: points[] -> closed/open line; kind: head|neck|bust|vein|edge
function line(pts,parent,kind,closed){const n=pts.length;const base=new Float32Array(n*3),pos=new Float32Array(n*3),col=new Float32Array(n*3);pts.forEach((p,i)=>{base.set(p,i*3);pos.set(p,i*3)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const l=closed?new THREE.LineLoop(g,lineMat):new THREE.Line(g,lineMat);parent.add(l);LINES.push({g,base,pos,col,kind,n,ph:Math.random()*6.28});return l}
const HC=[0,.64,0],HR=[.54,.72,.58];
// head radius profile: thoda pointed chin, gol sar
function headR(y){const yy=Math.max(-1,Math.min(1,y));let r=Math.sqrt(Math.max(0,1-yy*yy));if(yy<-.15)r*=1-Math.pow((-.15-yy)/.85,1.4)*.32;return r}
// 1) HEAD: horizontal topographic contours (video jaisi aadi lines)
const HS=34,SEG=110;
for(let i=0;i<HS;i++){const y=-.97+i*(1.94/(HS-1));const r=headR(y);const pts=[];for(let k=0;k<SEG;k++){const a=k/SEG*Math.PI*2;const fz=Math.cos(a)>0?.92:1;pts.push([HC[0]+Math.sin(a)*HR[0]*r,HC[1]+y*HR[1],HC[2]+Math.cos(a)*HR[2]*r*fz])}line(pts,head,'head',true)}
// head silhouette edge (bright outline)
{const pts=[];for(let k=0;k<=160;k++){const el=-Math.PI/2+k/160*Math.PI*2;const y=Math.sin(el);const r=headR(y);pts.push([HC[0]+(Math.cos(el)>=0?1:-1)*HR[0]*r,HC[1]+y*HR[1],0])}line(pts,head,'edge',false)}
// 2) NECK
for(let i=0;i<5;i++){const y=.0-i*.08;const rr=.2+i*.012;const pts=[];for(let k=0;k<64;k++){const a=k/64*Math.PI*2;pts.push([Math.sin(a)*rr,y,Math.cos(a)*rr*.85])}line(pts,body,'neck',true)}
// gold veins (gale se seene tak sunehri dhaage)
for(let i=0;i<7;i++){const x0=(i-3)*.035,sw=rnd(-.08,.08);const pts=[];for(let k=0;k<=40;k++){const t=k/40;pts.push([x0+Math.sin(t*9+i)*.025+sw*t*t,.12-t*1.2,.24+t*.08])}line(pts,body,'vein',false)}
// 3) SHOULDERS + CHEST: kandhon ki nested gol lines (video jaisi)
function shY(ax){if(ax<.24)return -.36-ax*ax*.4;if(ax<1.0){const t=(ax-.24)/.76;return -.38-.42*(t*t*(3-2*t))}const t=Math.min(1,(ax-1.0)/.55);return -.8-Math.pow(t,1.6)*1.7}
for(let i=0;i<26;i++){const off=i*.055,wMax=Math.max(.3,1.55-i*.012);const pts=[];const M=120;
 for(let k=0;k<=M;k++){const x=-wMax+k/M*wMax*2,ax=Math.abs(x);let y=shY(ax)-off;if(y<-2.5)continue;const z=.36*Math.sqrt(Math.max(0,1-Math.pow(ax/1.6,2)))*(1-i*.012);pts.push([x,y,z])}
 if(pts.length>4)line(pts,body,'bust',false)}
// shoulder outline edge
{const pts=[];for(let k=0;k<=120;k++){const x=-1.55+k/120*3.1;pts.push([x,shY(Math.abs(x))+.01,.05])}line(pts,body,'edge',false)}
// chest node (seene par chhoti neeli roshni)
const node=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:'#7fe8ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));node.scale.set(.32,.32,1);node.position.set(0,-1.15,.4);body.add(node);
// 4) FACE CORE: andar ki sunehri-orange roshni (bolte waqt dhadakti hai)
const core=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:'#ff9a2e',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));core.scale.set(.95,1.05,1);core.position.set(0,.5,.42);head.add(core);
const core2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:'#fff0b0',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));core2.scale.set(.32,.36,1);core2.position.set(0,.5,.48);head.add(core2);
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex([[0,'rgba(255,255,255,.4)'],[.45,'rgba(255,255,255,.1)'],[1,'rgba(255,255,255,0)']]),color:'#2f8cff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));halo.scale.set(5.5,5.5,1);halo.position.set(0,.3,-1.2);scene.add(halo);
// 5) ripple rings behind head (awaaz ki lehrein)
const RINGS=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.98,1,96),new THREE.MeshBasicMaterial({color:'#4fb8ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(0,.66,-.6);scene.add(m);RINGS.push({m,p:i/5})}
// 6) HAIR / AURA particles: sar se upar udte neele kan
const HN=1500,hg=new THREE.BufferGeometry(),hp=new Float32Array(HN*3),hc=new Float32Array(HN*3),hd=[];
function hairSeed(d){const th=rnd(-Math.PI*.95,Math.PI*.95),el=rnd(.15,1.4);d.x=HC[0]+Math.sin(th)*Math.cos(el)*HR[0]*1.02;d.y=HC[1]+Math.sin(el)*HR[1]*1.02;d.z=HC[2]+Math.cos(th)*Math.cos(el)*HR[2]*.9-.05;d.vx=Math.sin(th)*rnd(.02,.12);d.vy=rnd(.1,.42);d.vz=rnd(-.03,.03);d.life=0;d.max=rnd(1.5,4.5);d.gold=Math.random()<.06}
for(let i=0;i<HN;i++){const d={};hairSeed(d);d.life=Math.random()*d.max;hd.push(d)}
hg.setAttribute('position',new THREE.BufferAttribute(hp,3));hg.setAttribute('color',new THREE.BufferAttribute(hc,3));
const hair=new THREE.Points(hg,new THREE.PointsMaterial({size:.055,map:dotT,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));head.add(hair);
// 7) MOUNTAINS: peeche neele chamakte pahaad (particle terrain) + sunehri chamak
function noise(x,z){return Math.sin(x*1.3+z*.7)*.5+Math.sin(x*2.9-z*1.7)*.25+Math.sin(x*5.3+z*3.1)*.12+Math.sin(x*.6-z*.4)*.6}
const GX=110,GZ=26,MN=GX*GZ,mg=new THREE.BufferGeometry(),mp=new Float32Array(MN*3),mc=new Float32Array(MN*3),mseed=[];
for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const k=j*GX+i;const x=-6+i*(12/(GX-1)),z=-2.2-j*.16;mseed.push({x,z,g:Math.random()<.05,tw:Math.random()*6.28});mp[k*3]=x;mp[k*3+2]=z}
mg.setAttribute('position',new THREE.BufferAttribute(mp,3));mg.setAttribute('color',new THREE.BufferAttribute(mc,3));
const mtn=new THREE.Points(mg,new THREE.PointsMaterial({size:.05,map:dotT,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(mtn);
// floating dust
const N=260,pg=new THREE.BufferGeometry(),pp=new Float32Array(N*3),pd=[];for(let i=0;i<N;i++)pd.push({x:rnd(-2.6,2.6),y:rnd(-2.4,2.8),z:rnd(-1.5,1),s:rnd(.1,.5)});
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));const aura=new THREE.Points(pg,new THREE.PointsMaterial({size:.03,map:dotT,color:'#8ad8ff',transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(aura);
// ---------- emotion FX particles: tears, hearts, sparkles, sparks, Zz ----------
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
 if(kind==='tear'){const side=Math.random()<.5?-1:1;s.position.set(side*.18+body.position.x,.6+body.position.y,.9);p.v=new THREE.Vector3(side*.04,-.15,.05);p.g=-2;p.sz=.12;p.max=1.4}
 else if(kind==='heart'){s.position.set((Math.random()-.5)*2.6,-1.2,.8+Math.random()*.5);p.v=new THREE.Vector3((Math.random()-.5)*.2,.9,0);p.g=0;p.sz=.22+Math.random()*.15;p.max=2.4}
 else if(kind==='star'){const a=Math.random()*6.28;s.position.set(Math.cos(a)*1.6,.5+Math.sin(a)*1.6,1);p.v=new THREE.Vector3(Math.cos(a)*.8,Math.sin(a)*.8,0);p.g=0;p.sz=.16;p.max=1.1}
 else if(kind==='spark'){const a=Math.random()*6.28;s.position.set(Math.cos(a)*1.2,.5+Math.sin(a)*1.2,.8);p.v=new THREE.Vector3(Math.cos(a)*2.4,Math.sin(a)*2.4,0);p.g=0;p.sz=.11;p.max=.6}
 else if(kind==='z'){s.position.set(.9+Math.random()*.3,1.1,1);p.v=new THREE.Vector3(.25,.45,0);p.g=0;p.sz=.24;p.max=2.6}
 else if(kind==='q'){s.position.set(1.1,1.4,1);p.v=new THREE.Vector3(0,.25,0);p.g=0;p.sz=.32;p.max=1.6}
 else if(kind==='bang'){s.position.set(-1.1,1.5,1);p.v=new THREE.Vector3(0,.3,0);p.g=0;p.sz=.36;p.max=1}
 s.scale.setScalar(p.sz);fxGroup.add(s);fxs.push(p)}
const RATE={cry:[['tear',10]],sadness:[['tear',2.2]],affection:[['heart',2.2]],shy:[['heart',.6]],joy:[['star',3]],excitement:[['star',6],['spark',4]],anger:[['spark',14]],sleepy:[['z',.7]],think:[['q',.5]],surprise:[['bang',.8]],fear:[['spark',1.5]],worry:[['tear',.5]]};
// ---------- loop ----------
let last=performance.now(),cur='calm',burstAt=0,shake=0,vo=0,amp=.12;const CC=new THREE.Color('#ff9a2e'),CC2=new THREE.Color('#ffd27a');const tmp=new THREE.Color();
function size(){const r=holder.getBoundingClientRect();const w=Math.max(1,r.width),h=Math.max(1,r.height);if(cvs._w===w&&cvs._h===h)return;cvs._w=w;cvs._h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,-.1,w/h<.85?7.4:6.6);cam.lookAt(0,-.1,0);cam.updateProjectionMatrix()}
window.CORE_DEMO_LIST=['calm','joy','excitement','affection','shy','surprise','think','worry','fear','sadness','cry','anger','sleepy'];
function curEmo(t){if(window.FORCE_EMO)return window.FORCE_EMO;if(DEMO)return CORE_DEMO_LIST[Math.floor(t/2600)%CORE_DEMO_LIST.length];
 try{if(typeof P==='undefined'||!P)return 'calm';if(typeof classicBusy!=='undefined'&&classicBusy)return 'think';
  const s=emoState();let e=s.emo;if(e==='sadness'&&s.v>.62)e='cry';if(typeof laughUntil!=='undefined'&&performance.now()<laughUntil)e='excitement';
  if(!callOn&&e==='calm'){const h=new Date().getHours();if(h>=0&&h<5)e='sleepy'}return e}catch(_){return 'calm'}}
function loop(t){requestAnimationFrame(loop);if(document.hidden)return;
 if(!LOW&&FR===180){const fps=120/((t-FT)/1000);if(fps<40){LOW=true;PR=1;R.setPixelRatio(1);cvs._w=0;mtn.visible=false;aura.visible=false}window.CORE_FPS=Math.round(fps)}if(FR===60)FT=t;
 size();const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;
 const e=curEmo(t),k=EM[e]||EM.calm;if(e!==cur){cur=e;burstAt=t;if(e==='surprise'||e==='anger')shake=1}
 let va=0,vu=0;try{va=lvA;vu=lvU}catch(_){};const talk=DEMO?Math.max(0,Math.sin(t/95))*Math.max(0,Math.sin(t/700))*.9:Math.min(1,va*3.2);
 const ts=t/1000;CC.lerp(tmp.set(k.c),.08);CC2.lerp(tmp.set(k.c2),.08);const col='#'+CC.getHexString();
 vo+=(Math.min(1,talk+vu*1.2)-vo)*.3;amp+=(k.amp-amp)*.05;const sinceB=(t-burstAt)/1000;
 // posture per emotion
 let tiltX=0,tiltZ=Math.sin(ts*.5)*.03,turn=Math.sin(ts*.3)*.16,py=Math.sin(ts*1.1)*.03,px=0,sc=k.scale;
 if(e==='sadness'||e==='cry'){tiltX=.28;py-=.1;turn*=.3}if(e==='cry'){px=Math.sin(ts*16)*.01}
 if(e==='shy'){turn=-.5;tiltX=.16;tiltZ=.1}if(e==='joy'||e==='excitement'){py+=Math.abs(Math.sin(ts*(e==='joy'?2.6:5)))*.08;tiltX=-.06}
 if(e==='anger'){px=Math.sin(ts*60)*.02*(.4+shake);tiltX=.08}if(e==='fear'){px=Math.sin(ts*50)*.018;sc*=.96}
 if(e==='surprise'){tiltX=-.15;if(sinceB<.6)sc*=1+.1*Math.sin(sinceB*Math.PI/.6)}if(e==='sleepy'){tiltX=.26+Math.sin(ts*.7)*.12;py-=.06}if(e==='think'){tiltZ=.12;turn=.3}if(e==='affection'){tiltZ=-.08}
 shake*=.95;body.position.set(px,py-.05,0);body.scale.setScalar(sc*(1+vo*.015));body.rotation.y+=(turn-body.rotation.y)*.04;
 head.rotation.x+=(tiltX-head.rotation.x)*.05;head.rotation.z+=(tiltZ-head.rotation.z)*.05;
 const bright=(e==='sleepy'?.6:e==='sadness'||e==='cry'?.8:1);const coreI=1.15+vo*.7+.08*Math.sin(ts*2.2);
 // contour lines: halki saans + bolte waqt lehar; chehre ke beech orange roshni
 FR++;for(let li=FR&1;li<LINES.length;li+=2){const L=LINES[li];const {base,pos,col:cc,n,kind}=L;
  for(let j=0;j<n;j++){const x=base[j*3],y=base[j*3+1],z=base[j*3+2];
   let dx=0,dy=0;if(kind==='head'||kind==='bust'||kind==='neck'){const w=Math.sin(ts*2*k.spd+y*9+L.ph*.2)*(.004+amp*.01)+Math.sin(ts*14+y*30)*vo*.012;dx=x*w*2;dy=w*.6}
   pos[j*3]=x+dx;pos[j*3+1]=y+dy;pos[j*3+2]=z;
   let r,g,b;
   if(kind==='vein'){const f=(.55+.45*Math.sin(ts*3-y*6+L.ph))*bright*(.7+vo*.5);r=GOLD.r*f;g=GOLD.g*f;b=GOLD.b*f}
   else{const front=Math.max(0,z)/.56;let face=0;if(kind==='head'){const fx=x/.48,fy=(y-.52)/.52;face=Math.exp(-(fx*fx+fy*fy))*Math.pow(front,.9)*coreI}
    const rim=kind==='edge'?1.3:kind==='head'?(.35+.65*(1-front)+Math.min(1,face*1.7)*.6):(.45+.4*(1-Math.abs(z)/.5));const shimmer=.8+.2*Math.sin(ts*2.5+j*.15+L.ph);
    const f=rim*shimmer*bright*(kind==='bust'?.85:kind==='neck'?.5:1);const m=Math.min(1,face*1.7);
    const br=BLUE.r*(1-m)+CC.r*m,bg=BLUE.g*(1-m)+CC.g*m,bb=BLUE.b*(1-m)+CC.b*m;const hot=Math.max(0,m-.75)*1.2;
    const boost=1+m*1.1;r=(br+(CC2.r-br)*hot)*f*boost;g=(bg+(CC2.g-bg)*hot)*f*boost;b=(bb+(CC2.b-bb)*hot)*f*boost;if(kind==='edge'){r=r*.6+CYAN.r*.5;g=g*.6+CYAN.g*.5;b=b*.6+CYAN.b*.5}}
   cc[j*3]=r;cc[j*3+1]=g;cc[j*3+2]=b}
  L.g.attributes.position.needsUpdate=true;L.g.attributes.color.needsUpdate=true}
 core.material.color.copy(CC);core.material.opacity=Math.min(.95,.55+vo*.4);core.scale.set(.9+vo*.3,1+vo*.3,1);core2.material.color.copy(CC2);core2.material.opacity=.18+vo*.45;
 node.material.opacity=.6+.4*Math.sin(ts*3);halo.material.opacity=.45+vo*.25;
 // ripples
 for(const Rg of RINGS){Rg.p+=dt*(.12+vo*.35);if(Rg.p>1)Rg.p-=1;const s=.75+Rg.p*1.9;Rg.m.scale.set(s,s,1);Rg.m.material.opacity=(1-Rg.p)*(.1+vo*.35)*bright}
 // hair particles
 const wind=k.spd;const HU=LOW?(HN>>1):HN;for(let i=0;i<HU;i++){const d=hd[i];d.life+=dt*wind;if(d.life>d.max)hairSeed(d);const u=d.life/d.max;
  hp[i*3]=d.x+d.vx*d.life*1.6+Math.sin(ts*1.3+i)*.03*u;hp[i*3+1]=d.y+d.vy*d.life*(1+vo*.6);hp[i*3+2]=d.z+d.vz*d.life;
  const f=(1-u)*(.7+.5*Math.sin(ts*4+i))*bright*1.6;const c=d.gold?GOLD:(i%3?BLUE:CYAN);hc[i*3]=c.r*f;hc[i*3+1]=c.g*f;hc[i*3+2]=c.b*f}
 if(LOW&&FR===121){for(let i=HU;i<HN;i++){hc[i*3]=hc[i*3+1]=hc[i*3+2]=0}}hg.attributes.position.needsUpdate=true;hg.attributes.color.needsUpdate=true;
 // mountains (dheere behte hue)
 const flow=ts*.05;if(FR%3===0){for(let q=0;q<MN;q++){const s=mseed[q];const h=noise(s.x*.55+flow,s.z*.9)*.55+.15;const y=-1.05+h*(1.1+(-2.2-s.z)*.3);mp[q*3+1]=y;
  const depth=1-((-2.2-s.z)/5.5);const tw=.55+.45*Math.sin(ts*2+s.tw);const top=Math.max(0,h)*.9;
  if(s.g){const f=tw*depth*1.8;mc[q*3]=GOLD.r*f;mc[q*3+1]=GOLD.g*f;mc[q*3+2]=GOLD.b*f}else{const f=(.45+top*1.4)*depth*tw*bright*1.6;mc[q*3]=BLUE.r*f*.8;mc[q*3+1]=BLUE.g*f;mc[q*3+2]=BLUE.b*f*1.1}}
 mg.attributes.position.needsUpdate=true;mg.attributes.color.needsUpdate=true}
 for(let i=0;i<N;i++){const d=pd[i];d.y+=dt*d.s*.25*wind;if(d.y>2.8)d.y=-2.4;pp[i*3]=d.x+Math.sin(ts*.5+i)*.05;pp[i*3+1]=d.y;pp[i*3+2]=d.z}pg.attributes.position.needsUpdate=true;
 // fx
 (RATE[e]||[]).forEach(([kind,r])=>{if(Math.random()<r*dt)spawn(kind,kind==='tear'?'#9fe0ff':kind==='heart'?'#ff6fae':kind==='spark'&&e==='anger'?'#ff5a3a':col)});
 for(let i=fxs.length-1;i>=0;i--){const p=fxs[i];p.life+=dt;p.v.y+=p.g*dt;p.s.position.addScaledVector(p.v,dt);const a=1-p.life/p.max;p.s.material.opacity=Math.max(0,a);if(p.kind==='heart')p.s.position.x+=Math.sin(p.life*4)*.004;if(p.life>=p.max){fxGroup.remove(p.s);p.s.material.dispose();fxs.splice(i,1)}}
 R.render(scene,cam);
 const L=document.getElementById('emoChip');if(L){const nm={calm:'shaant',joy:'khush',excitement:'masti',affection:'pyaar',shy:'sharma rahi',surprise:'hairaan',think:'soch rahi',worry:'fikr',fear:'darr',sadness:'udaas',cry:'ro rahi',anger:'gussa',sleepy:'neend'}[e]||e;const tx=(e==='cry'?'😢 ':e==='anger'?'😤 ':e==='affection'?'💗 ':e==='joy'?'😊 ':e==='excitement'?'🤩 ':e==='shy'?'☺️ ':e==='sleepy'?'😴 ':e==='surprise'?'😮 ':e==='fear'?'😨 ':e==='sadness'?'😔 ':e==='worry'?'😟 ':e==='think'?'🤔 ':'✨ ')+nm.toUpperCase();if(L.textContent!==tx){L.textContent=tx;L.style.color=col;L.style.borderColor=col}}
 window.CORE_EMO_NOW=e;window.CORE_LOW=LOW}
requestAnimationFrame(loop);window.CORE3D_OK=true;document.body.classList.add('has3d')}
