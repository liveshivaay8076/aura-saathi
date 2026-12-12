// Shizuka v10.0 · Voice Lock: phone par hi halka speaker check (MFCC + doori ka score). Gemini ko audio jaane se pehle gate karta hai.
// Awaaz ka "print" sirf numbers hai (24 ankde), asli recording kabhi save nahi hoti.
(function(){
const SR=16000,N=512,NM=24,NC=13,WIN=8;
// ---- FFT + mel filterbank (ek baar banao)
const ham=new Float32Array(N);for(let i=0;i<N;i++)ham[i]=0.54-0.46*Math.cos(2*Math.PI*i/(N-1));
const rev=new Uint16Array(N);for(let i=0,b=Math.log2(N);i<N;i++){let r=0;for(let k=0;k<b;k++)r|=((i>>k)&1)<<(b-1-k);rev[i]=r}
function fft(re,im){for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let s=2;s<=N;s<<=1){const h=s>>1,a=-2*Math.PI/s;for(let i=0;i<N;i+=s)for(let k=0;k<h;k++){const c=Math.cos(a*k),d=Math.sin(a*k),xr=re[i+k+h]*c-im[i+k+h]*d,xi=re[i+k+h]*d+im[i+k+h]*c;re[i+k+h]=re[i+k]-xr;im[i+k+h]=im[i+k]-xi;re[i+k]+=xr;im[i+k]+=xi}}}
const mel=f=>2595*Math.log10(1+f/700),imel=m=>700*(Math.pow(10,m/2595)-1);
const lo=mel(100),hi=mel(4000),pts=[];for(let i=0;i<NM+2;i++)pts.push(Math.floor((N+1)*imel(lo+(hi-lo)*i/(NM+1))/SR));
const fb=[];for(let m=1;m<=NM;m++){const w=new Float32Array(N/2+1);for(let k=pts[m-1];k<pts[m];k++)w[k]=(k-pts[m-1])/Math.max(1,pts[m]-pts[m-1]);for(let k=pts[m];k<pts[m+1];k++)w[k]=(pts[m+1]-k)/Math.max(1,pts[m+1]-pts[m]);fb.push(w)}
const lift=[];for(let c=0;c<NC;c++)lift.push(1+11*Math.sin(Math.PI*c/22));
let noise=0.004;
// ek 40ms chunk (Int16, 16k) -> {mf: c1..c12, voiced}
function frame(i16){const n=Math.min(N,i16.length),re=new Float32Array(N),im=new Float32Array(N);let e=0;
 for(let i=0;i<n;i++){const v=i16[i]/32768;e+=v*v;re[i]=v*ham[i]}const rms=Math.sqrt(e/Math.max(1,n));
 const voiced=rms>Math.max(0.012,noise*3);if(!voiced)noise=noise*0.95+rms*0.05;
 if(!voiced)return{voiced,rms};fft(re,im);const p=new Float32Array(N/2+1);for(let k=0;k<=N/2;k++)p[k]=re[k]*re[k]+im[k]*im[k];
 const lm=new Float32Array(NM);for(let m=0;m<NM;m++){let s=0;const w=fb[m];for(let k=0;k<w.length;k++)if(w[k])s+=w[k]*p[k];lm[m]=Math.log(s+1e-10)}
 const mf=new Float32Array(NC-1);for(let c=1;c<NC;c++){let s=0;for(let m=0;m<NM;m++)s+=lm[m]*Math.cos(Math.PI*c*(m+.5)/NM);mf[c-1]=s*lift[c]}
 return{voiced,rms,mf}}
// print = har MFCC ka mean + spread. Score = window ka mean print se kitna door hai (chhota = wahi insaan)
function stats(list){const d=NC-1,mu=new Array(d).fill(0),sd=new Array(d).fill(0);for(const f of list)for(let i=0;i<d;i++)mu[i]+=f[i]/list.length;
 for(const f of list)for(let i=0;i<d;i++)sd[i]+=(f[i]-mu[i])**2/list.length;for(let i=0;i<d;i++)sd[i]=Math.sqrt(sd[i])+1e-3;return{mu,sd}}
function score(win,p){const d=NC-1,m=new Array(d).fill(0);for(const f of win)for(let i=0;i<d;i++)m[i]+=f[i]/win.length;let s=0;for(let i=0;i<d;i++)s+=((m[i]-p.mu[i])/p.sd[i])**2;return s/d}
const VL={print:null,on:false,open:0,buf:[],win:[],lw:[],
 load(p,on){if(p&&!p.mu)p=null;VL.print=p||null;VL.on=!!(p&&on)},
 // enrollment: Int16 chunks ki list (10 sec) -> print
 enroll(chunks){noise=0.004;const fr=[];for(const c of chunks){const f=frame(c);if(f.voiced)fr.push(f.mf)}
  if(fr.length<60)return{ok:false,why:'awaaz kam thi'};const st=stats(fr),sc=[];
  for(let i=0;i+WIN<=fr.length;i+=WIN)sc.push(score(fr.slice(i,i+WIN),st));sc.sort((a,b)=>a-b);
  const p95=sc[Math.floor(.95*(sc.length-1))],sl=[];for(let i=0;i+24<=fr.length;i+=6)sl.push(score(fr.slice(i,i+24),st));sl.sort((a,b)=>a-b);
  const l50=sl[Math.floor(.5*(sl.length-1))]||0.2;return{ok:true,print:{mu:st.mu,sd:st.sd,thr:Math.max(0.9,p95*1.15),thrL:Math.min(1,Math.max(0.4,l50*2.5)),n:fr.length,at:Date.now()}}},
 reset(){VL.ok=0;VL.open=0;VL.buf=[];VL.win=[];VL.lw=[]},
 // har mic chunk par: kya Gemini ko bhejna hai? Lautata hai chunks ki list jo abhi bhejne hain.
 gate(i16){if(!VL.on||!VL.print)return[i16];const now=performance.now(),f=frame(i16);
  if(f.voiced){VL.win.push(f.mf);if(VL.win.length>WIN)VL.win.shift();VL.lw.push(f.mf);if(VL.lw.length>32)VL.lw.shift()}
  if(now<VL.open){ // khula hai: bina rukawat bhejo, beech beech mein dobara check
   if(f.voiced){VL._c=(VL._c||0)+1;if(VL._c>=12){VL._c=0;if(VL.lw.length>=24&&score(VL.lw.slice(-24),VL.print)>(VL.print.thrL||0.5)){VL.open=0;VL.ok=0}else VL.open=now+8000}}
   return[i16]}
  // band hai: thoda pre-roll rakho, pehchaan ho to khol do
  VL.buf.push(i16);if(VL.buf.length>10)VL.buf.shift();
  if(f.voiced&&VL.win.length>=WIN){const s=score(VL.win,VL.print);VL.last=s;
   VL.ok=s<=VL.print.thr?(VL.ok||0)+1:0;
   if(VL.ok>=2){VL.open=now+8000;VL._c=0;const out=VL.buf;VL.buf=[];return out}}
  return[]},
 _test:{frame,stats,score}};
window.ShzVoiceLock=VL;
})();
