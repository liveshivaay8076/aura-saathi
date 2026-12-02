// AURA v8.0 · Shizuka asli 3D avatar: GPU par ray-march kiya hua sar-gala-kandhe (3D shape), chamakti contour lines, andar sunehri roshni, gale mein sunehri nasein
// 3 parat: peeche 2D (pahaad, lehrein) -> beech mein WebGL 3D sharir -> aage 2D (udte kan, aansu, dil)
(function(){
const holder=document.querySelector('.holoIn');if(!holder)return;
const mkC=(id,z)=>{const c=document.createElement('canvas');c.id=id;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:'+z;holder.insertBefore(c,holder.firstChild);return c};
const front=mkC('coreFx',1),cvs=mkC('core3d',1),back=mkC('coreBg',1);
holder.insertBefore(back,holder.firstChild);holder.insertBefore(cvs,back.nextSibling);holder.insertBefore(front,cvs.nextSibling);
const B=back.getContext('2d'),F=front.getContext('2d');
let gl=null,isGL2=false;try{gl=cvs.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});isGL2=!!gl;if(!gl)gl=cvs.getContext('webgl',{premultipliedAlpha:true,alpha:true})}catch(e){}
if(!gl){window.CORE3D_FAIL='webgl nahi';document.body.classList.add('no3d')}
const DEMO=/[?&]demo=1/.test(location.search);
const EM={calm:{c:'#ff8a24',c2:'#ffe39a',amp:.12,spd:1,scale:1},joy:{c:'#ffa424',c2:'#fff4b8',amp:.2,spd:1.6,scale:1.02},excitement:{c:'#ff7a14',c2:'#ffe46a',amp:.3,spd:2.4,scale:1.04},
 sadness:{c:'#4f86ff',c2:'#b8d4ff',amp:.06,spd:.5,scale:.97},cry:{c:'#3f74ff',c2:'#a8e8ff',amp:.08,spd:.6,scale:.96},anger:{c:'#ff3216',c2:'#ff9a4a',amp:.24,spd:2.8,scale:1.02},
 fear:{c:'#9b7bff',c2:'#ddd2ff',amp:.1,spd:3,scale:.97},surprise:{c:'#ffbe30',c2:'#ffffff',amp:.18,spd:1.8,scale:1.05},affection:{c:'#ff4f8e',c2:'#ffcfe0',amp:.16,spd:1.1,scale:1.01},
 shy:{c:'#ff7aa8',c2:'#ffdbe8',amp:.08,spd:.8,scale:.98},worry:{c:'#e0943e',c2:'#cfdcff',amp:.1,spd:1.3,scale:.98},sleepy:{c:'#b8702e',c2:'#97a3ff',amp:.05,spd:.35,scale:.98},think:{c:'#ffae40',c2:'#ffffff',amp:.14,spd:1.4,scale:1}};
window.CORE_EM=EM;window.CORE_DEMO_LIST=['calm','joy','excitement','affection','shy','surprise','think','worry','fear','sadness','cry','anger','sleepy'];
const rnd=(a,b)=>a+Math.random()*(b-a);const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// ---------- camera (JS aur shader dono mein same) ----------
const CAM={y:.12,z:4.1,f:2.15};
let W=0,H=0,DPR=1,LOW=false,RS=.7;
function proj(x,y,z){const d=CAM.z-z,k=CAM.f/d*(H/2);return[W/2+x*k,H/2-(y-CAM.y)*k,k]}
// ---------- shader ----------
const VS=isGL2?`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`:`attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=(isGL2?`#version 300 es
precision highp float;out vec4 O;
#define FW(x) fwidth(x)
`:`#extension GL_OES_standard_derivatives : enable
precision highp float;
#define O gl_FragColor
#define FW(x) fwidth(x)
`)+`
uniform vec2 R;uniform float T,TALK,AMP,DIM,STEPS;uniform vec3 C1,C2,ROT;uniform vec2 OFF;uniform float SC;
const vec3 CAMP=vec3(0.,${CAM.y.toFixed(3)},${CAM.z.toFixed(3)});
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdE(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdC(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat3 rot(vec3 a){float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y),cz=cos(a.z),sz=sin(a.z);
 return mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx)*mat3(cz,sz,0.,-sz,cz,0.,0.,0.,1.);}
vec3 headP(vec3 p){vec3 q=p-vec3(0.,.12,0.);q=rot(ROT)*q;return q+vec3(0.,.12,0.);}
float headD(vec3 p){vec3 q=headP(p)-vec3(0.,.64,0.);
 float jaw=clamp(-q.y,0.,1.);vec3 s=q;s.x*=1.+jaw*jaw*1.25;s.z*=1.+jaw*.35;s.z-=jaw*.04;
 float d=sdE(s,vec3(.47,.64,.55));
 vec3 e=vec3(abs(q.x),q.y,q.z)-vec3(.455,.0,-.02);d=smin(d,sdE(e,vec3(.06,.13,.07)),.05);
 return d;}
float bodyD(vec3 p){float n=sdC(p,vec3(0.,.2,-.04),vec3(0.,-.5,0.),.205);
 vec3 sp=p;sp.z*=1.45;float sh=sdC(sp,vec3(-.98,-.76,-.02),vec3(.98,-.76,-.02),.27);
 float t=sdB(p-vec3(0.,-1.8,0.),vec3(.8,.82,.28),.38);
 float b=smin(sh,t,.3);return smin(n,b,.46);}
float map(vec3 p){p=(p-vec3(OFF,0.))/SC;return smin(headD(p),bodyD(p),.11)*SC;}
vec3 nrm(vec3 p){const vec2 k=vec2(1.,-1.)*.0015;return normalize(k.xyy*map(p+k.xyy)+k.yyx*map(p+k.yyx)+k.yxy*map(p+k.yxy)+k.xxx*map(p+k.xxx));}
float ln(float v,float w){float f=fract(v);float d=min(f,1.-f);return 1.-smoothstep(0.,w,d);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/(.5*R.y);
 vec3 ro=CAMP,rd=normalize(vec3(uv,-${CAM.f.toFixed(3)}));
 float t=1.2,md=1e3;bool hit=false;
 for(int i=0;i<80;i++){if(float(i)>=STEPS)break;vec3 p=ro+rd*t;float d=map(p);md=min(md,d);if(d<.0016){hit=true;break;}t+=d*.92;if(t>7.)break;}
 vec3 cyan=vec3(.22,.66,1.),ice=vec3(.75,.95,1.);
 if(!hit){float g=exp(-md*10.)*.75+exp(-md*3.5)*.12;vec3 col=mix(cyan,ice,exp(-md*30.))*g*DIM;O=vec4(col,clamp(g,0.,1.));return;}
 vec3 p=ro+rd*t;vec3 n=nrm(p);float fres=pow(1.-clamp(dot(n,-rd),0.,1.),2.2);
 vec3 lp=(p-vec3(OFF,0.))/SC;
 float hd=headD(lp),bd=bodyD(lp);float hm=smoothstep(.06,-.06,hd-bd);
 vec3 hq=headP(lp);
 // contour lines
 float wv=sin(hq.x*16.+T*2.)*.004*(1.+AMP*4.)+sin(hq.x*34.-T*9.)*.006*TALK;
 float hy=(hq.y+wv)*30.;float lh=ln(hy,FW(hy)*1.3+.07);
 float rr=length((lp-vec3(0.,-1.95,.55))*vec3(1.,1.,.6))*26.;float lb=ln(rr,FW(rr)*1.3+.06);
 float fl=(lp.x/(.25+max(0.,-.2-lp.y)*.9))*9.;float lf=ln(fl,FW(fl)*1.3+.06)*smoothstep(-.1,-.45,lp.y)*smoothstep(-1.5,-.7,lp.y)*.6;
 float L=mix(max(lb,lf),lh,hm);
 vec3 base=vec3(.012,.03,.075);
 vec3 col=base+cyan*L*(.32+1.25*fres)+cyan*pow(fres,2.6)*1.25+ice*pow(fres,7.)*1.3;
 // chehre ki andar ki roshni
 vec3 fq=hq-vec3(0.,.58,0.);float fm=exp(-(fq.x*fq.x/.085+fq.y*fq.y/.13))*smoothstep(-.05,.35,fq.z)*hm;
 float inten=(.95+TALK*.9+.06*sin(T*2.3))*DIM;
 vec3 fc=mix(C1,C2,clamp(fm*fm*1.4,0.,1.));
 col=mix(col,fc*(.55+L*.9)*1.6,clamp(fm*1.25,0.,1.)*inten);
 col+=fc*fm*fm*inten*.9+vec3(1.,.98,.9)*pow(fm,4.)*(.22+TALK*1.1)*DIM;
 // gale ki sunehri nasein
 float nm=(1.-hm)*smoothstep(.2,.0,abs(lp.x))*smoothstep(-1.25,-.6,lp.y)*smoothstep(.15,-.05,lp.y)*smoothstep(-.1,.15,n.z);
 float vv=abs(sin(lp.x*58.+sin(lp.y*13.+lp.x*21.)*1.7+sin(lp.y*31.)*.4));float vein=smoothstep(.24,.0,vv)*nm;
 col+=vec3(1.,.62,.2)*vein*(.9+.5*sin(T*3.-lp.y*9.))*DIM*1.5;
 // seene ka chhota bindu
 vec3 cq=lp-vec3(0.,-1.12,.42);col+=ice*exp(-dot(cq,cq)*260.)*(.7+.3*sin(T*3.))*DIM;
 col*=DIM;O=vec4(col,1.);}`;
let prog,U={},buf;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
if(gl){try{if(!isGL2)gl.getExtension('OES_standard_derivatives');prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(prog,0,'a');gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 ['R','T','TALK','AMP','DIM','STEPS','C1','C2','ROT','OFF','SC'].forEach(k=>U[k]=gl.getUniformLocation(prog,k));gl.clearColor(0,0,0,0)}catch(e){window.CORE3D_FAIL=String(e.message||e).slice(0,200);gl=null;document.body.classList.add('no3d')}}
// ---------- peeche ki parat: pahaad ----------
let MT=null,G={};
function geo(){const h=proj(0,.64,0),c=proj(0,.0,0),s=proj(1.0,-.76,0);G={hx:h[0],hy:h[1],hr:.62*h[2],chinY:c[1],shY:s[1],shX:s[0]-W/2,k:h[2]}}
function buildBack(){const c=document.createElement('canvas');c.width=W*DPR;c.height=H*DPR;const x=c.getContext('2d');x.scale(DPR,DPR);x.globalCompositeOperation='lighter';
 const top=G.hy+G.hr*.15,S=G.k;const pk=v=>1-Math.abs(Math.sin(v));const ridge=(px,sd)=>{const u=px/W;return top+S*.5-S*.42*pk(u*5.3+sd)*(.6+.4*pk(u*12.7+sd*2))-S*.07*pk(u*29+sd)+Math.abs(u-.5)*S*.2};
 for(let L=0;L<3;L++){const sd=L*1.9,off=L*S*.13,dens=LOW?.7:1.3;for(let px=0;px<W;px+=1.5){const ry=ridge(px,sd)+off;const n=Math.floor(rnd(4,13)*dens);for(let k=0;k<n;k++){const d=Math.pow(Math.random(),1.8)*S*1.1;const a=(1-d/(S*1.1))*(.5-L*.12);x.fillStyle=`rgba(${60+Math.random()*70|0},${150+Math.random()*85|0},255,${a})`;const z=Math.random()<.06?1.8:1;x.fillRect(px+rnd(-.7,.7),ry+d,z,z)}}
  x.beginPath();for(let px=0;px<=W;px+=3)x.lineTo(px,ridge(px,sd)+off);x.strokeStyle=`rgba(140,220,255,${.45-L*.12})`;x.lineWidth=1;x.shadowColor='#59c8ff';x.shadowBlur=8;x.stroke();x.shadowBlur=0}
 for(let i=0;i<(LOW?6:10);i++){const left=i%2===0;let px=left?rnd(0,W*.3):rnd(W*.7,W),py=ridge(px,0)+rnd(S*.05,S*.5);x.beginPath();x.moveTo(px,py);for(let k=0;k<14;k++){px+=(left?1:-1)*rnd(2,9);py+=rnd(-5,4);x.lineTo(px,py)}x.strokeStyle='rgba(255,182,72,.75)';x.lineWidth=1.1;x.shadowColor='#ffb347';x.shadowBlur=7;x.stroke()}
 x.shadowBlur=0;for(let i=0;i<80;i++){const px=Math.random()<.5?rnd(0,W*.35):rnd(W*.65,W);x.fillStyle='rgba(255,205,120,.9)';x.fillRect(px,ridge(px,0)+rnd(0,S*.7),1.4,1.4)}
 const bg=x.createRadialGradient(G.hx,G.hy,0,G.hx,G.hy,G.k*2.2);x.globalCompositeOperation='destination-over';bg.addColorStop(0,'rgba(24,60,150,.38)');bg.addColorStop(1,'rgba(4,8,26,0)');x.fillStyle=bg;x.fillRect(0,0,W,H);MT=c}
let P1=[],TW=[];
function seed(d){const a=rnd(-1,1);d.x=G.hx+a*G.hr*.78;d.y=G.hy-G.hr*Math.sqrt(Math.max(0,1-a*a*.85))+rnd(0,G.hr*.15);d.vx=a*rnd(5,16);d.vy=-rnd(8,28);d.l=0;d.m=rnd(1.2,3.8);d.g=Math.random()<.07;return d}
function initParts(){P1=[];for(let i=0;i<(LOW?160:380);i++){const d=seed({});d.l=Math.random()*d.m;P1.push(d)}TW=[];for(let i=0;i<(LOW?50:120);i++)TW.push({x:Math.random()<.5?rnd(0,W*.33):rnd(W*.67,W),y:G.hy+rnd(0,G.k*1.2),p:Math.random()*6.3,g:Math.random()<.25})}
function size(){const r=holder.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));const d=Math.min(2,devicePixelRatio||1);if(w===W&&h===H&&d===DPR&&cvs._rs===RS)return;W=w;H=h;DPR=d;
 [back,front].forEach(c=>{c.width=w*d;c.height=h*d});B.setTransform(d,0,0,d,0,0);F.setTransform(d,0,0,d,0,0);
 const gs=Math.min(d,1.5)*RS;cvs.width=Math.max(2,Math.round(w*gs));cvs.height=Math.max(2,Math.round(h*gs));cvs._rs=RS;if(gl)gl.viewport(0,0,cvs.width,cvs.height);geo();buildBack();initParts()}
// ---------- FX ----------
const FX=[];const GL={tear:'💧',heart:'❤',star:'✦',spark:'•',z:'z',q:'?',bang:'!'};
const RATE={cry:[['tear',10]],sadness:[['tear',2.2]],affection:[['heart',2.2]],shy:[['heart',.6]],joy:[['star',3]],excitement:[['star',6],['spark',4]],anger:[['spark',14]],sleepy:[['z',.7]],think:[['q',.5]],surprise:[['bang',.8]],fear:[['spark',1.5]],worry:[['tear',.5]]};
function spawn(k,col){const S=G.k;const p={k,col,l:0,m:1.6,g:0,sz:S*.12};
 if(k==='tear'){const s=Math.random()<.5?-1:1;p.x=G.hx+s*G.hr*.32;p.y=G.hy+G.hr*.05;p.vx=s*4;p.vy=8;p.g=180;p.sz=S*.09;p.m=1.3}
 else if(k==='heart'){p.x=W/2+rnd(-W*.45,W*.45);p.y=H*.9;p.vx=rnd(-8,8);p.vy=-rnd(50,80);p.m=2.4;p.sz=S*rnd(.12,.18)}
 else if(k==='star'||k==='spark'){const a=Math.random()*6.28,r=G.hr*1.4;p.x=G.hx+Math.cos(a)*r;p.y=G.hy+Math.sin(a)*r;const v=k==='spark'?S*2:S*.7;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.m=k==='spark'?.6:1.1;p.sz=S*(k==='spark'?.08:.12)}
 else if(k==='z'){p.x=G.hx+G.hr*1.2;p.y=G.hy-G.hr*.6;p.vx=12;p.vy=-18;p.m=2.6;p.sz=S*.16}
 else if(k==='q'){p.x=G.hx+G.hr*1.35;p.y=G.hy-G.hr*.9;p.vx=0;p.vy=-10;p.sz=S*.2}
 else if(k==='bang'){p.x=G.hx-G.hr*1.35;p.y=G.hy-G.hr*.9;p.vx=0;p.vy=-12;p.m=1;p.sz=S*.22}
 FX.push(p)}
function curEmo(t){if(window.FORCE_EMO)return window.FORCE_EMO;if(DEMO)return CORE_DEMO_LIST[Math.floor(t/2600)%CORE_DEMO_LIST.length];
 try{if(typeof P==='undefined'||!P)return 'calm';if(typeof classicBusy!=='undefined'&&classicBusy)return 'think';
  const s=emoState();let e=s.emo;if(e==='sadness'&&s.v>.62)e='cry';if(typeof laughUntil!=='undefined'&&performance.now()<laughUntil)e='excitement';
  if(!callOn&&e==='calm'){const h=new Date().getHours();if(h>=0&&h<5)e='sleepy'}return e}catch(_){return 'calm'}}
let last=performance.now(),cur='calm',burst=0,vo=0,amp=.12,C1=hex(EM.calm.c),C2=hex(EM.calm.c2),FR=0,FT=0;const RINGS=[0,.2,.4,.6,.8];let rx=0,ry=0,rz=0,ox=0,oy=0;
function loop(t){requestAnimationFrame(loop);if(document.hidden)return;size();FR++;
 if(FR===60)FT=t;if(!LOW&&FR===180){const fps=120/((t-FT)/1000);window.CORE_FPS=Math.round(fps);if(fps<32){LOW=true;RS=.5;W=0;size()}}
 const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;const ts=t/1000;
 const e=curEmo(t),k=EM[e]||EM.calm;if(e!==cur){cur=e;burst=t}
 let va=0,vu=0;try{va=lvA;vu=lvU}catch(_){};const talk=DEMO?Math.max(0,Math.sin(t/95))*Math.max(0,Math.sin(t/700))*.9:Math.min(1,va*3.2);
 vo+=(Math.min(1,talk+vu*1.2)-vo)*.3;amp+=(k.amp-amp)*.05;C1=mix(C1,hex(k.c),.08);C2=mix(C2,hex(k.c2),.08);
 // 3D mudra: halka sa sar ghumana + mood ke hisaab se
 const sb=(t-burst)/1000;let tx=Math.sin(ts*.45)*.05,ty=Math.sin(ts*.31)*.22,tz=Math.sin(ts*.5)*.03,py=Math.sin(ts*1.1)*.012,px=0,sc=k.scale;
 if(e==='sadness'||e==='cry'){tx=.28;ty*=.3;py-=.05}if(e==='cry')px=Math.sin(ts*16)*.006;if(e==='joy'||e==='excitement'){py+=Math.abs(Math.sin(ts*(e==='joy'?2.6:5)))*.05;tx=-.08}
 if(e==='anger'){px=Math.sin(ts*60)*.01;tx=.1}if(e==='fear')px=Math.sin(ts*50)*.008;if(e==='shy'){ty=-.5;tx=.18;tz=.1}if(e==='think'){tz=.13;ty=.32;tx=-.06}if(e==='sleepy'){tx=.3+Math.sin(ts*.7)*.12;py-=.04}if(e==='affection')tz=-.09;if(e==='surprise'){tx=-.15;if(sb<.6)sc*=1+.06*Math.sin(sb*Math.PI/.6)}
 rx+=(tx-rx)*.05;ry+=(ty-ry)*.04;rz+=(tz-rz)*.05;ox+=(px-ox)*.5;oy+=(py-oy)*.2;
 const dim=e==='sleepy'?.65:(e==='sadness'||e==='cry')?.82:1;
 // back
 B.setTransform(DPR,0,0,DPR,0,0);B.clearRect(0,0,W,H);B.globalAlpha=dim;B.drawImage(MT,0,0,W,H);B.globalAlpha=1;B.globalCompositeOperation='lighter';
 for(const s of TW){const a=(.5+.5*Math.sin(ts*2.2+s.p))*dim;B.fillStyle=s.g?`rgba(255,200,110,${a})`:`rgba(150,225,255,${a})`;B.fillRect(s.x,s.y,1.8,1.8)}
 for(let i=0;i<RINGS.length;i++){RINGS[i]=(RINGS[i]+dt*(.1+vo*.35))%1;const p=RINGS[i];const a=(1-p)*(.06+vo*.3)*dim;if(a<.01)continue;B.beginPath();B.arc(G.hx,G.hy,G.hr*(1.1+p*1.8),0,6.283);B.strokeStyle=`rgba(100,190,255,${a})`;B.lineWidth=1.2;B.stroke()}
 B.globalCompositeOperation='source-over';
 // 3D
 if(gl){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.R,cvs.width,cvs.height);gl.uniform1f(U.T,ts);gl.uniform1f(U.TALK,vo);gl.uniform1f(U.AMP,amp);gl.uniform1f(U.DIM,dim);gl.uniform1f(U.STEPS,LOW?44:72);
  gl.uniform3f(U.C1,C1[0],C1[1],C1[2]);gl.uniform3f(U.C2,C2[0],C2[1],C2[2]);gl.uniform3f(U.ROT,rx,ry,rz);gl.uniform2f(U.OFF,ox,oy);gl.uniform1f(U.SC,sc*(1+vo*.006));gl.drawArrays(gl.TRIANGLES,0,3)}
 // front: udte kan + fx
 F.setTransform(DPR,0,0,DPR,0,0);F.clearRect(0,0,W,H);F.globalCompositeOperation='lighter';const wind=k.spd;
 for(const d of P1){d.l+=dt*wind;if(d.l>d.m)seed(d);const u=d.l/d.m;const a=(1-u)*dim*(.55+.45*Math.sin(ts*5+d.m*9));d.x+=d.vx*dt*wind;d.y+=d.vy*dt*wind*(1+vo*.8);F.fillStyle=d.g?`rgba(255,195,100,${a})`:`rgba(130,220,255,${a})`;F.fillRect(d.x,d.y,1.6,1.6)}
 F.globalCompositeOperation='source-over';const col='#'+C1.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
 (RATE[e]||[]).forEach(([kk,r])=>{if(Math.random()<r*dt&&FX.length<60)spawn(kk,kk==='tear'?'#9fe0ff':kk==='heart'?'#ff6fae':kk==='spark'&&e==='anger'?'#ff5a3a':col)});
 F.textAlign='center';F.textBaseline='middle';for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='heart')p.x+=Math.sin(p.l*4)*.6;F.globalAlpha=Math.max(0,1-p.l/p.m);F.fillStyle=p.col;F.font=`bold ${p.sz|0}px sans-serif`;F.fillText(GL[p.k],p.x,p.y);if(p.l>=p.m)FX.splice(i,1)}F.globalAlpha=1;
 const Lc=document.getElementById('emoChip');if(Lc){const nm={calm:'shaant',joy:'khush',excitement:'masti',affection:'pyaar',shy:'sharma rahi',surprise:'hairaan',think:'soch rahi',worry:'fikr',fear:'darr',sadness:'udaas',cry:'ro rahi',anger:'gussa',sleepy:'neend'}[e]||e;const tx2=(e==='cry'?'😢 ':e==='anger'?'😤 ':e==='affection'?'💗 ':e==='joy'?'😊 ':e==='excitement'?'🤩 ':e==='shy'?'☺️ ':e==='sleepy'?'😴 ':e==='surprise'?'😮 ':e==='fear'?'😨 ':e==='sadness'?'😔 ':e==='worry'?'😟 ':e==='think'?'🤔 ':'✨ ')+nm.toUpperCase();if(Lc.textContent!==tx2){Lc.textContent=tx2;Lc.style.color=col;Lc.style.borderColor=col}}
 window.CORE_EMO_NOW=e;window.CORE_LOW=LOW}
requestAnimationFrame(loop);if(gl){window.CORE3D_OK=true;document.body.classList.add('has3d')}
})();
