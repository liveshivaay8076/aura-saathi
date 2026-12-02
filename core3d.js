// AURA v7.8 · Shizuka avatar (video jaisa): neeli chamakti lines ka sar-kandhe, chehre mein sunehri-orange roshni, gale mein sunehri nasein, seene par gol lehrein, sar se udte kan, peeche neele-sunehri pahaad
// 2D glow engine: bhaari cheezein ek baar banti hain (cache), har frame sirf halki cheezein -> tez
const holder=document.querySelector('.holoIn');const cvs=document.createElement('canvas');cvs.id='core3d';holder.insertBefore(cvs,holder.firstChild);
const X=cvs.getContext('2d');
if(!X){window.CORE3D_FAIL='no 2d';document.body.classList.add('no3d')}else{
const DEMO=/[?&]demo=1/.test(location.search);
const EM={calm:{c:'#ff9a2e',c2:'#ffe08a',amp:.12,spd:1,scale:1},
 joy:{c:'#ffae2e',c2:'#fff3b0',amp:.2,spd:1.6,scale:1.02},
 excitement:{c:'#ff8a1e',c2:'#ffe46a',amp:.3,spd:2.4,scale:1.04},
 sadness:{c:'#4f86ff',c2:'#a8c8ff',amp:.06,spd:.5,scale:.97},
 cry:{c:'#3f74ff',c2:'#9fe0ff',amp:.08,spd:.6,scale:.96},
 anger:{c:'#ff3a1e',c2:'#ff9a4a',amp:.24,spd:2.8,scale:1.02},
 fear:{c:'#9b7bff',c2:'#d4c8ff',amp:.1,spd:3,scale:.97},
 surprise:{c:'#ffc23a',c2:'#ffffff',amp:.18,spd:1.8,scale:1.05},
 affection:{c:'#ff5f96',c2:'#ffc8dc',amp:.16,spd:1.1,scale:1.01},
 shy:{c:'#ff86b0',c2:'#ffd6e4',amp:.08,spd:.8,scale:.98},
 worry:{c:'#e09a48',c2:'#c8d8ff',amp:.1,spd:1.3,scale:.98},
 sleepy:{c:'#c0783a',c2:'#8f9cff',amp:.05,spd:.35,scale:.98},
 think:{c:'#ffb84a',c2:'#ffffff',amp:.14,spd:1.4,scale:1}};
window.CORE_EM=EM;window.CORE_DEMO_LIST=['calm','joy','excitement','affection','shy','surprise','think','worry','fear','sadness','cry','anger','sleepy'];
const rnd=(a,b)=>a+Math.random()*(b-a);
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);const rgb=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
let W=0,H=0,DPR=1,S=1,CX=0,G={};let LOW=false;
function mk(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w*DPR);c.height=Math.ceil(h*DPR);const x=c.getContext('2d');x.scale(DPR,DPR);return[c,x]}
// ---------- shape (sab S ke hisaab se) ----------
function geo(){S=Math.min(W*1.05,H*.8);CX=W/2;
 const hy=H*.37,rx=S*.168,ry=S*.215;const chin=hy+ry;const nw=S*.072,neckB=chin+S*.085;const shY=neckB,shX=S*.42;
 G={hy,rx,ry,chin,nw,neckB,shY,shX,base:H+S*.1}}
// head half-width at y (ears bhi)
function headX(y){const {hy,rx,ry}=G;const t=(y-hy)/ry;if(t<-1||t>1)return 0;let r=Math.sqrt(1-t*t);if(t>.15)r*=1-Math.pow((t-.15)/.85,1.6)*.38;let w=rx*r;const e=(t-.02)/.2;w+=S*.011*Math.exp(-e*e);return w}
function headPath(x){const {hy,ry}=G;x.beginPath();const N=90;for(let i=0;i<=N;i++){const y=hy-ry+i/N*2*ry;x.lineTo(CX+headX(y),y)}for(let i=N;i>=0;i--){const y=hy-ry+i/N*2*ry;x.lineTo(CX-headX(y),y)}x.closePath()}
// body outline: neck -> trapezius slope -> shoulder -> arm down
function bodyX(y){const {chin,nw,neckB,shX}=G;if(y<chin-S*.02)return 0;if(y<neckB)return nw+Math.pow(Math.max(0,(y-chin)/(neckB-chin)),3)*S*.025;const D=S*.2;const q=(y-neckB)/D;if(q<1){const s=q*q*(3-2*q);return nw+S*.025+(shX-nw-S*.025)*Math.pow(Math.sin(Math.min(1,q)*Math.PI/2),.55)*(.35+.65*s+.0)*(1/(.35+.65))}return shX+S*.07*(1-Math.exp(-(y-neckB-D)/(S*.07)))+(y-neckB-D)*.04}
function bodyPath(x){const {chin,base}=G;x.beginPath();const y0=chin-S*.02,N=80;for(let i=0;i<=N;i++){const y=y0+i/N*(base-y0);x.lineTo(CX+bodyX(y),y)}for(let i=N;i>=0;i--){const y=y0+i/N*(base-y0);x.lineTo(CX-bodyX(y),y)}x.closePath()}
// ---------- cached layers ----------
let L={};
function glowStroke(x,path,w1,c1,w2,c2){x.save();path(x);x.strokeStyle=c1;x.lineWidth=w1;x.shadowColor=c1;x.shadowBlur=w1*2.2;x.stroke();x.restore();x.save();path(x);x.strokeStyle=c2;x.lineWidth=w2;x.shadowColor=c2;x.shadowBlur=w2*3;x.stroke();x.restore()}
function buildMountains(){const[c,x]=mk(W,H);x.globalCompositeOperation='lighter';const top=G.hy+S*.02;
 const pk=v=>1-Math.abs(Math.sin(v));const ridge=(xx,sd)=>{const u=xx/W;return top+S*.2-S*.16*pk(u*5.5+sd)*(.6+.4*pk(u*13+sd*2))-S*.03*pk(u*31+sd)+Math.abs(u-.5)*S*.06};
 for(let layer=0;layer<3;layer++){const sd=layer*1.7,off=layer*S*.06;const dens=LOW?.6:1.2;
  for(let px=0;px<W;px+=1.6){const ry=ridge(px,sd)+off;const n=Math.floor(rnd(4,14)*dens);for(let k=0;k<n;k++){const d=Math.pow(Math.random(),1.8)*S*.42;const y=ry+d;const a=(1-d/(S*.42))*(.55-layer*.12);x.fillStyle=`rgba(${60+Math.random()*60|0},${150+Math.random()*80|0},255,${a})`;const z=Math.random()<.06?1.8:1;x.fillRect(px+rnd(-.8,.8),y,z,z)}}
  // ridge highlight
  x.beginPath();for(let px=0;px<=W;px+=3)x.lineTo(px,ridge(px,sd)+off);x.strokeStyle=`rgba(120,210,255,${.5-layer*.12})`;x.lineWidth=1.1;x.shadowColor='#4fc0ff';x.shadowBlur=8;x.stroke();x.shadowBlur=0}
 // sunehri bijli jaisi nasein pahaadon par
 for(let i=0;i<(LOW?5:9);i++){const left=i%2===0;let px=left?rnd(0,W*.3):rnd(W*.7,W),py=ridge(px,0)+rnd(S*.03,S*.22);x.beginPath();x.moveTo(px,py);for(let k=0;k<14;k++){px+=(left?1:-1)*rnd(2,9);py+=rnd(-5,4);x.lineTo(px,py)}x.strokeStyle='rgba(255,180,70,.75)';x.lineWidth=1.1;x.shadowColor='#ffb347';x.shadowBlur=7;x.stroke()}
 x.shadowBlur=0;for(let i=0;i<70;i++){const px=Math.random()<.5?rnd(0,W*.35):rnd(W*.65,W);const py=ridge(px,0)+rnd(0,S*.3);x.fillStyle='rgba(255,200,110,.9)';x.fillRect(px,py,1.4,1.4)}
 // body ke peeche pahaad mat dikhao
 x.globalCompositeOperation='destination-out';x.fillStyle='#000';bodyPath(x);x.fill();headPath(x);x.fill();L.mtn=c}
function buildBody(){const[c,x]=mk(W,H);const {hy,ry,chin,nw,neckB,shY,base}=G;
 const bg=x.createRadialGradient(CX,hy,0,CX,hy,S*.9);bg.addColorStop(0,'rgba(20,60,140,.35)');bg.addColorStop(1,'rgba(5,10,30,0)');x.fillStyle=bg;x.fillRect(0,0,W,H);x.drawImage(L.mtn,0,0,W,H);
 // andar gehra neela (video jaisa)
 x.save();headPath(x);x.fillStyle='rgba(4,10,26,.92)';x.fill();bodyPath(x);x.fill();x.restore();
 x.globalCompositeOperation='lighter';
 // HEAD: ghani aadi lines
 x.save();headPath(x);x.clip();const n=LOW?34:46;for(let i=0;i<n;i++){const y=hy-ry+(i+.5)/n*2*ry;const w=headX(y);if(w<2)continue;x.beginPath();for(let k=0;k<=40;k++){const u=k/40;const xx=CX-w+u*2*w;x.lineTo(xx,y+Math.sin(u*Math.PI)*-S*.006+Math.sin(u*14+i)*.6)}const edge=.35+.3*Math.abs((y-hy)/ry);x.strokeStyle=`rgba(90,190,255,${edge})`;x.lineWidth=1.05;x.stroke()}x.restore();
 // NECK + SHOULDERS: neeche behti lines (gale se kandhon tak)
 x.save();bodyPath(x);x.clip();const fl=LOW?18:28;for(let i=0;i<fl;i++){const f=(i/(fl-1))*2-1;x.beginPath();for(let k=0;k<=60;k++){const y=chin-S*.02+k/60*(G.neckB+S*.3-chin);const bw=bodyX(y);const sp=Math.pow(Math.abs(f),1.1)*Math.sign(f);x.lineTo(CX+sp*bw*.96,y)}x.strokeStyle=`rgba(80,180,255,${.22+.25*Math.abs(f)})`;x.lineWidth=1;x.stroke()}
 // seene par gol lehrein (sternum ke neeche centre)
 const ccy=G.base-S*.06;for(let r=S*.05;r<S*.95;r+=S*(LOW?.034:.024)){x.beginPath();x.arc(CX,ccy,r,Math.PI*1.03,Math.PI*1.97);x.strokeStyle=`rgba(110,200,255,${.5-r/S*.35})`;x.lineWidth=1.05;x.stroke()}x.restore();
 x.globalCompositeOperation='source-over';
 // chamakti baahri kinaari (rim)
 x.globalCompositeOperation='lighter';glowStroke(x,headPath,S*.022,'rgba(40,150,255,.55)',S*.007,'rgba(190,245,255,.95)');
 const shoulderEdge=xx=>{xx.beginPath();const y0=chin-S*.01;for(let i=0;i<=70;i++){const y=y0+i/70*(base-y0);xx.lineTo(CX+bodyX(y),y)}xx.moveTo(CX-bodyX(y0),y0);for(let i=0;i<=70;i++){const y=y0+i/70*(base-y0);xx.lineTo(CX-bodyX(y),y)}};
 glowStroke(x,shoulderEdge,S*.02,'rgba(40,150,255,.5)',S*.006,'rgba(180,240,255,.9)');
 // kinaari par kan (sparkle fringe)
 const fr=LOW?500:1100;for(let i=0;i<fr;i++){let px,py;if(i%3){const y=hy-ry+Math.random()*2*ry;const s=Math.random()<.5?-1:1;px=CX+s*(headX(y)+Math.pow(Math.random(),2)*S*.06);py=y-(y<hy?Math.random()*S*.03:0)}else{const y=chin+Math.random()*(base-chin)*.7;const s=Math.random()<.5?-1:1;px=CX+s*(bodyX(y)+Math.pow(Math.random(),2)*S*.05);py=y-Math.random()*S*.03}
  const a=rnd(.3,.95);x.fillStyle=Math.random()<.85?`rgba(120,220,255,${a})`:`rgba(230,250,255,${a})`;const z=Math.random()<.1?2:1.2;x.fillRect(px,py,z,z)}
 // sar ke upar ghana chamakta dhuaan
 for(let i=0;i<(LOW?250:600);i++){const a=rnd(-1,1);const px=CX+a*G.rx*1.05+rnd(-4,4);const py=hy-ry*Math.sqrt(1-a*a*.8)-Math.pow(Math.random(),1.8)*S*.12;x.fillStyle=`rgba(110,210,255,${rnd(.2,.8)})`;x.fillRect(px,py,1.2,1.2)}
 // seene ka chhota neela dil-bindu
 const g=x.createRadialGradient(CX,G.base-S*.08,0,CX,G.base-S*.08,S*.05);g.addColorStop(0,'rgba(200,250,255,.9)');g.addColorStop(1,'rgba(60,170,255,0)');x.fillStyle=g;x.fillRect(CX-S*.06,G.base-S*.14,S*.12,S*.12);
 L.body=c}
function buildVeins(){const vx0=CX-S*.15,vy0=G.chin-S*.03,vw=S*.3,vh=G.base-vy0;const[c,x]=mk(vw,vh);x.translate(-vx0,-vy0);L.vb=[vx0,vy0,vw,vh];x.globalCompositeOperation='lighter';const {chin}=G;for(let i=0;i<(LOW?5:8);i++){let px=CX+rnd(-G.nw*.55,G.nw*.55),py=chin-S*.01;x.beginPath();x.moveTo(px,py);const end=G.neckB+S*rnd(.12,.28);while(py<end){py+=rnd(3,7);px+=rnd(-2.2,2.2)+(px-CX)*.05;x.lineTo(px,py);if(Math.random()<.08){x.moveTo(px,py)}}x.strokeStyle='rgba(255,170,55,.7)';x.lineWidth=1;x.shadowColor='#ffae3a';x.shadowBlur=8;x.stroke()}L.vein=c}
// face glow: rang badalne par dobara banta hai
let faceCol='';
function buildFace(c1,c2){const key=c1.map(v=>v|0).join()+c2.map(v=>v|0).join();if(key===faceCol&&L.face)return;faceCol=key;
 const {hy,rx,ry}=G;const w=rx*2.2,h=ry*2.1;const[c,x]=mk(w,h);const ox=w/2,oy=h*.5;
 x.save();x.translate(-CX+ox,-hy+oy);headPath(x);x.clip();x.translate(CX-ox,hy-oy);
 const g=x.createRadialGradient(ox,oy+ry*.08,0,ox,oy+ry*.08,rx*1.05);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.22,rgb(c2,1));g.addColorStop(.55,rgb(c1,1));g.addColorStop(.88,rgb(c1,.35));g.addColorStop(1,rgb(c1,0));x.fillStyle=g;x.fillRect(0,0,w,h);
 // chehre par lehrati sunehri lines
 x.globalCompositeOperation='lighter';const n=LOW?22:32;for(let i=0;i<n;i++){const y=oy-ry*.62+i/n*ry*1.45;x.beginPath();for(let k=0;k<=40;k++){const u=k/40;x.lineTo(ox-rx*.95+u*rx*1.9,y+Math.sin(u*9+i*.7)*2.2)}const d=Math.abs(y-oy-ry*.08)/(ry*.75);x.strokeStyle=rgb(mix(c1,c2,.4),Math.max(0,.75-d*.6));x.lineWidth=1.3;x.stroke()}
 x.restore();L.face=c}
function build(){geo();buildMountains();buildBody();buildVeins();faceCol='';buildFace(hex(EM.calm.c),hex(EM.calm.c2))}
function size(){const r=holder.getBoundingClientRect();const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));const d=Math.min(LOW?1.25:2,devicePixelRatio||1);if(w===W&&h===H&&d===DPR)return;W=w;H=h;DPR=d;cvs.width=w*d;cvs.height=h*d;X.setTransform(d,0,0,d,0,0);build();initParts()}
// ---------- live particles ----------
let P1=[],TW=[];
function initParts(){P1=[];const n=LOW?140:320;for(let i=0;i<n;i++)P1.push(seed({}));TW=[];for(let i=0;i<(LOW?50:120);i++)TW.push({x:Math.random()<.5?rnd(0,W*.33):rnd(W*.67,W),y:G.chin+rnd(S*.05,S*.4),p:Math.random()*6.3,g:Math.random()<.25})}
function seed(d){const top=Math.random()<.7;if(top){const a=rnd(-1,1);d.x=CX+a*G.rx*1.05;d.y=G.hy-G.ry*Math.sqrt(1-a*a*.8)}else{const y=G.hy-G.ry*.6+Math.random()*G.ry*1.5;const s=Math.random()<.5?-1:1;d.x=CX+s*headX(y);d.y=y}d.vx=(d.x-CX)/S*rnd(4,14)+rnd(-3,3);d.vy=-rnd(6,24);d.l=0;d.m=rnd(1.2,3.6);d.g=Math.random()<.07;return d}
// ---------- emotion FX ----------
const FX=[];const GL={tear:'💧',heart:'❤',star:'✦',spark:'•',z:'z',q:'?',bang:'!'};
const RATE={cry:[['tear',10]],sadness:[['tear',2.2]],affection:[['heart',2.2]],shy:[['heart',.6]],joy:[['star',3]],excitement:[['star',6],['spark',4]],anger:[['spark',14]],sleepy:[['z',.7]],think:[['q',.5]],surprise:[['bang',.8]],fear:[['spark',1.5]],worry:[['tear',.5]]};
function spawn(k,col){const p={k,col,l:0,m:1.6,g:0,sz:S*.05};
 if(k==='tear'){const s=Math.random()<.5?-1:1;p.x=CX+s*G.rx*.38;p.y=G.hy+G.ry*.05;p.vx=s*4;p.vy=8;p.g=180;p.sz=S*.04;p.m=1.3}
 else if(k==='heart'){p.x=CX+rnd(-W*.45,W*.45);p.y=H*.9;p.vx=rnd(-8,8);p.vy=-rnd(50,80);p.m=2.4;p.sz=S*rnd(.05,.08)}
 else if(k==='star'||k==='spark'){const a=Math.random()*6.28,r=S*.3;p.x=CX+Math.cos(a)*r;p.y=G.hy+Math.sin(a)*r;const v=k==='spark'?S*.9:S*.3;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.m=k==='spark'?.6:1.1;p.sz=S*(k==='spark'?.035:.05)}
 else if(k==='z'){p.x=CX+G.rx*1.3;p.y=G.hy-G.ry*.6;p.vx=12;p.vy=-18;p.m=2.6;p.sz=S*.07}
 else if(k==='q'){p.x=CX+G.rx*1.5;p.y=G.hy-G.ry*.9;p.vx=0;p.vy=-10;p.sz=S*.09}
 else if(k==='bang'){p.x=CX-G.rx*1.5;p.y=G.hy-G.ry*.9;p.vx=0;p.vy=-12;p.m=1;p.sz=S*.1}
 FX.push(p)}
// ---------- loop ----------
function curEmo(t){if(window.FORCE_EMO)return window.FORCE_EMO;if(DEMO)return CORE_DEMO_LIST[Math.floor(t/2600)%CORE_DEMO_LIST.length];
 try{if(typeof P==='undefined'||!P)return 'calm';if(typeof classicBusy!=='undefined'&&classicBusy)return 'think';
  const s=emoState();let e=s.emo;if(e==='sadness'&&s.v>.62)e='cry';if(typeof laughUntil!=='undefined'&&performance.now()<laughUntil)e='excitement';
  if(!callOn&&e==='calm'){const h=new Date().getHours();if(h>=0&&h<5)e='sleepy'}return e}catch(_){return 'calm'}}
let last=performance.now(),cur='calm',burst=0,vo=0,amp=.12,C1=hex(EM.calm.c),C2=hex(EM.calm.c2),FR=0,FT=0,colT=0;const RINGS=[0,.2,.4,.6,.8];
function loop(t){requestAnimationFrame(loop);if(document.hidden)return;size();if(!L.body)return;FR++;
 if(FR===60)FT=t;if(!LOW&&FR===180){const fps=120/((t-FT)/1000);window.CORE_FPS=Math.round(fps);if(fps<35){LOW=true;W=0;size()}}
 const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;const ts=t/1000;
 const e=curEmo(t),k=EM[e]||EM.calm;if(e!==cur){cur=e;burst=t}
 let va=0,vu=0;try{va=lvA;vu=lvU}catch(_){};const talk=DEMO?Math.max(0,Math.sin(t/95))*Math.max(0,Math.sin(t/700))*.9:Math.min(1,va*3.2);
 vo+=(Math.min(1,talk+vu*1.2)-vo)*.3;amp+=(k.amp-amp)*.05;
 C1=mix(C1,hex(k.c),.08);C2=mix(C2,hex(k.c2),.08);if(t-colT>120){colT=t;buildFace(C1,C2)}
 const sb=(t-burst)/1000;let sc=k.scale,py=Math.sin(ts*1.1)*S*.006,px=0,rot=Math.sin(ts*.5)*.012;
 if(e==='sadness'||e==='cry'){py+=S*.025}if(e==='cry')px=Math.sin(ts*16)*1.2;if(e==='joy'||e==='excitement')py-=Math.abs(Math.sin(ts*(e==='joy'?2.6:5)))*S*.02;
 if(e==='anger')px=Math.sin(ts*60)*1.6;if(e==='fear')px=Math.sin(ts*50)*1.4;if(e==='shy')rot=-.04;if(e==='think')rot=.04;if(e==='sleepy'){py+=S*.02;rot=.03*Math.sin(ts*.7)}if(e==='surprise'&&sb<.6)sc*=1+.06*Math.sin(sb*Math.PI/.6);
 const dim=e==='sleepy'?.65:(e==='sadness'||e==='cry')?.8:1;
 X.setTransform(DPR,0,0,DPR,0,0);X.clearRect(0,0,W,H);
 // halka neela aasmaan
 X.globalCompositeOperation='lighter';
 for(const s of TW){const a=(.5+.5*Math.sin(ts*2.2+s.p))*dim;X.fillStyle=s.g?`rgba(255,200,110,${a})`:`rgba(150,225,255,${a})`;X.fillRect(s.x,s.y,1.8,1.8)}
 // awaaz ki lehrein
 for(let i=0;i<RINGS.length;i++){RINGS[i]=(RINGS[i]+dt*(.1+vo*.35))%1;const p=RINGS[i];const a=(1-p)*(.06+vo*.3)*dim;if(a<.01)continue;X.beginPath();X.arc(CX,G.hy,G.ry*(1.05+p*1.6),0,6.283);X.strokeStyle=`rgba(90,180,255,${a})`;X.lineWidth=1.2;X.stroke()}
 X.globalCompositeOperation='source-over';
 // body (saans + mood posture)
 X.save();X.translate(CX+px,G.neckB+py);X.rotate(rot);const br=sc*(1+Math.sin(ts*1.6)*.004+vo*.006);X.scale(br,br);X.translate(-CX,-G.neckB);
 X.globalAlpha=dim;X.drawImage(L.body,0,0,W,H);
 X.globalCompositeOperation='lighter';X.globalAlpha=(.55+.45*Math.sin(ts*3))*dim*(.8+vo*.4);X.drawImage(L.vein,L.vb[0],L.vb[1],L.vb[2],L.vb[3]);
 // chehre ki roshni: bolte waqt tez + lehar
 const fc=L.face,fw=G.rx*2.2,fh=G.ry*2.1;const inten=Math.min(1,(.72+vo*.35+.05*Math.sin(ts*2.3))*dim);const strips=LOW?4:8;const ox=CX-fw/2,oy=G.hy-fh/2;
 for(let i=0;i<strips;i++){const sy=i/strips*fc.height,sh=fc.height/strips;const dx=Math.sin(ts*(6+k.spd*4)+i*1.3)*vo*S*.012+Math.sin(ts*1.5+i)*amp*2;X.globalAlpha=inten;X.drawImage(fc,0,sy,fc.width,sh,ox+dx,oy+i/strips*fh,fw,fh/strips)}
 X.globalAlpha=inten*.3;X.drawImage(fc,ox,oy,fw,fh);if(vo>.05){X.globalAlpha=vo*.5*dim;const g=X.createRadialGradient(CX,G.hy+G.ry*.08,0,CX,G.hy+G.ry*.08,G.rx*.7);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fillRect(CX-G.rx,G.hy-G.ry*.7,G.rx*2,G.ry*1.6)}
 // udte kan
 X.globalAlpha=1;const wind=k.spd;for(const d of P1){d.l+=dt*wind;if(d.l>d.m)seed(d);const u=d.l/d.m;const a=(1-u)*dim*(.6+.4*Math.sin(ts*5+d.m*9));d.x+=d.vx*dt*wind;d.y+=d.vy*dt*wind*(1+vo*.8);X.fillStyle=d.g?`rgba(255,195,100,${a})`:`rgba(130,220,255,${a})`;X.fillRect(d.x,d.y,1.6,1.6)}
 X.restore();X.globalAlpha=1;X.globalCompositeOperation='source-over';
 // fx
 const col='#'+C1.map(v=>(v|0).toString(16).padStart(2,'0')).join('');
 (RATE[e]||[]).forEach(([kk,r])=>{if(Math.random()<r*dt&&FX.length<60)spawn(kk,kk==='tear'?'#9fe0ff':kk==='heart'?'#ff6fae':kk==='spark'&&e==='anger'?'#ff5a3a':col)});
 X.textAlign='center';X.textBaseline='middle';for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='heart')p.x+=Math.sin(p.l*4)*.6;const a=Math.max(0,1-p.l/p.m);X.globalAlpha=a;X.fillStyle=p.col;X.font=`bold ${p.sz|0}px sans-serif`;X.fillText(GL[p.k],p.x,p.y);if(p.l>=p.m)FX.splice(i,1)}X.globalAlpha=1;
 const Lc=document.getElementById('emoChip');if(Lc){const nm={calm:'shaant',joy:'khush',excitement:'masti',affection:'pyaar',shy:'sharma rahi',surprise:'hairaan',think:'soch rahi',worry:'fikr',fear:'darr',sadness:'udaas',cry:'ro rahi',anger:'gussa',sleepy:'neend'}[e]||e;const tx=(e==='cry'?'😢 ':e==='anger'?'😤 ':e==='affection'?'💗 ':e==='joy'?'😊 ':e==='excitement'?'🤩 ':e==='shy'?'☺️ ':e==='sleepy'?'😴 ':e==='surprise'?'😮 ':e==='fear'?'😨 ':e==='sadness'?'😔 ':e==='worry'?'😟 ':e==='think'?'🤔 ':'✨ ')+nm.toUpperCase();if(Lc.textContent!==tx){Lc.textContent=tx;Lc.style.color=col;Lc.style.borderColor=col}}
 window.CORE_EMO_NOW=e;window.CORE_LOW=LOW}
requestAnimationFrame(loop);window.CORE3D_OK=true;document.body.classList.add('has3d')}
