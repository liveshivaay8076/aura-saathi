// AURA v8.1 · Shizuka Video Studio: phone ki video ya record ki hui video ko bol ke clip/edit karo
// Sab phone ke andar hota hai (koi server nahi). "Best part dhundo" Gemini se (user ki apni key).
(function(){
const $=id=>document.getElementById(id);
const ED={url:'',name:'',dur:0,clips:[],speed:1,filter:'none',text:'',textPos:'bottom',mute:false,fade:true,hist:[],file:null};
window.VED=ED;
const FILTERS={none:'none',warm:'sepia(.25) saturate(1.35) hue-rotate(-8deg) brightness(1.05)',cool:'saturate(1.1) hue-rotate(14deg) brightness(1.02)',bw:'grayscale(1) contrast(1.15)',vintage:'sepia(.55) contrast(1.05) brightness(.95) saturate(.85)',dreamy:'brightness(1.12) saturate(1.3) contrast(.9) blur(.4px)',romantic:'sepia(.2) saturate(1.4) hue-rotate(-18deg) brightness(1.06)',bright:'brightness(1.2) contrast(1.08)'};
const FNAME={none:'Normal',warm:'Garam',cool:'Thanda',bw:'Black & white',vintage:'Purana',dreamy:'Sapna',romantic:'Romantic',bright:'Roshan'};
const fmt=s=>{s=Math.max(0,s||0);const m=Math.floor(s/60),x=(s%60).toFixed(1);return m+':'+String(x).padStart(4,'0')};
function push(){ED.hist.push(JSON.stringify({clips:ED.clips,speed:ED.speed,filter:ED.filter,text:ED.text,textPos:ED.textPos,mute:ED.mute}));if(ED.hist.length>30)ED.hist.shift()}
function say(t){const e=$('vsSay');if(e){e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),4000)}}
function open(){ $('vstudio').classList.remove('hidden');render();return{ok:true,has_video:!!ED.url,duration:+ED.dur.toFixed(1)} }
function close(){const v=$('vsV');try{v.pause()}catch(_){}$('vstudio').classList.add('hidden');stopRec();return{ok:true}}
function load(file){if(!file)return;if(ED.url)URL.revokeObjectURL(ED.url);ED.file=file;ED.url=URL.createObjectURL(file);ED.name=file.name||'video';ED.clips=[];ED.hist=[];ED.text='';ED.filter='none';ED.speed=1;ED.mute=false;
 const v=$('vsV');v.src=ED.url;v.onloadedmetadata=()=>{ED.dur=isFinite(v.duration)?v.duration:0;if(!ED.dur){v.currentTime=1e7;v.ontimeupdate=()=>{v.ontimeupdate=null;ED.dur=v.duration;v.currentTime=0;render()}}ED.clips=[{s:0,e:ED.dur}];render();tellAI('[Video Studio] User ne video daali: '+fmt(ED.dur)+' lambi. Pyaar se poocho kya banana hai (best part dhundu? clip? filter? text?).')};}
function tellAI(t){try{if(typeof callOn!=='undefined'&&callOn&&typeof liveReady!=='undefined'&&liveReady&&!classicOn)sendLive({realtimeInput:{text:t}})}catch(_){}}
function total(){return ED.clips.reduce((a,c)=>a+(c.e-c.s),0)/ED.speed}
function render(){const has=!!ED.url;$('vsEmpty').style.display=has?'none':'flex';$('vsWork').style.display=has?'flex':'none';if(!has)return;
 const v=$('vsV');v.style.filter=FILTERS[ED.filter]||'none';v.playbackRate=ED.speed;v.muted=ED.mute;
 const tl=$('vsTL');const d=ED.dur||1;tl.innerHTML=ED.clips.map((c,i)=>`<div class="vsSeg" style="left:${c.s/d*100}%;width:${Math.max(.6,(c.e-c.s)/d*100)}%"><span>${i+1}</span></div>`).join('')+'<div id="vsHead"></div>';
 $('vsInfo').textContent=`${ED.clips.length} clip · ${fmt(total())} · ${ED.speed}x · ${FNAME[ED.filter]||ED.filter}${ED.text?' · "'+ED.text.slice(0,18)+'"':''}${ED.mute?' · mute':''}`;
 $('vsTxt').textContent=ED.text;$('vsTxt').className='vsTxt '+ED.textPos;$('vsTxt').style.display=ED.text?'block':'none';
 document.querySelectorAll('#vsFil button').forEach(b=>b.classList.toggle('on',b.dataset.f===ED.filter));document.querySelectorAll('#vsSpd button').forEach(b=>b.classList.toggle('on',+b.dataset.s===ED.speed))}
function clamp(x){return Math.max(0,Math.min(ED.dur,+x||0))}
// ---------- actions ----------
function clip(s,e){if(!ED.url)return{error:'pehle video chuno'};s=clamp(s);e=clamp(e);if(e<=s)e=Math.min(ED.dur,s+5);push();ED.clips=[{s,e}];render();preview();return{ok:true,clip:[+s.toFixed(1),+e.toFixed(1)],length:+(e-s).toFixed(1)}}
function addClip(s,e){if(!ED.url)return{error:'pehle video chuno'};s=clamp(s);e=clamp(e);if(e<=s)return{error:'galat time'};push();if(ED.clips.length===1&&ED.clips[0].s===0&&Math.abs(ED.clips[0].e-ED.dur)<.05)ED.clips=[];ED.clips.push({s,e});ED.clips.sort((a,b)=>a.s-b.s);render();return{ok:true,clips:ED.clips.length,total:+total().toFixed(1)}}
function cut(s,e){if(!ED.url)return{error:'pehle video chuno'};s=clamp(s);e=clamp(e);if(e<=s)return{error:'galat time'};push();const out=[];for(const c of ED.clips){if(e<=c.s||s>=c.e){out.push(c);continue}if(s>c.s)out.push({s:c.s,e:s});if(e<c.e)out.push({s:e,e:c.e})}ED.clips=out.filter(c=>c.e-c.s>.2);render();return{ok:true,total:+total().toFixed(1)}}
function setSpeed(x){x=Math.max(.25,Math.min(4,+x||1));push();ED.speed=x;render();return{ok:true,speed:x}}
function setFilter(f){f=String(f||'none').toLowerCase();const map={normal:'none',garam:'warm',thanda:'cool','black':'bw','b&w':'bw',purana:'vintage',old:'vintage',sapna:'dreamy',love:'romantic',pyaar:'romantic',roshan:'bright'};f=map[f]||f;if(!FILTERS[f])return{error:'filter',options:Object.keys(FILTERS)};push();ED.filter=f;render();return{ok:true,filter:f}}
function setText(t,pos){push();ED.text=String(t||'').slice(0,80);ED.textPos=['top','middle','bottom'].includes(pos)?pos:'bottom';render();return{ok:true}}
function undo(){const h=ED.hist.pop();if(!h)return{error:'kuch undo karne ko nahi'};Object.assign(ED,JSON.parse(h));render();return{ok:true}}
function reset(){if(!ED.url)return{error:'no video'};push();ED.clips=[{s:0,e:ED.dur}];ED.speed=1;ED.filter='none';ED.text='';ED.mute=false;render();return{ok:true}}
let pv=null;
function preview(){const v=$('vsV');if(!ED.clips.length)return;let i=0;clearInterval(pv);v.currentTime=ED.clips[0].s;v.play().catch(()=>{});pv=setInterval(()=>{const c=ED.clips[i];if(!c){clearInterval(pv);v.pause();return}if(v.currentTime>=c.e-.05){i++;if(ED.clips[i])v.currentTime=ED.clips[i].s;else{clearInterval(pv);v.pause()}}upHead()},60)}
function upHead(){const h=$('vsHead');if(h&&ED.dur)h.style.left=($('vsV').currentTime/ED.dur*100)+'%'}
// ---------- AI: best part dhundo ----------
async function grabFrames(n){const v=document.createElement('video');v.muted=true;v.src=ED.url;v.playsInline=true;await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,4000)});
 const c=document.createElement('canvas');const sc=320/Math.max(1,v.videoWidth||320);c.width=Math.round((v.videoWidth||320)*sc);c.height=Math.round((v.videoHeight||180)*sc);const x=c.getContext('2d');const out=[];
 for(let i=0;i<n;i++){const t=ED.dur*(i+.5)/n;await new Promise(r=>{v.onseeked=r;v.currentTime=t;setTimeout(r,1500)});x.drawImage(v,0,0,c.width,c.height);out.push({t,b64:c.toDataURL('image/jpeg',.6).split(',')[1]})}return out}
async function find(query){if(!ED.url)return{error:'pehle video chuno'};if(typeof KEY!=='function'||!KEY())return{error:'Gemini key chahiye (Setting mein)'};
 say('🔎 Shizuka video dekh rahi hai...');const q=String(query||'sabse best, mazedaar ya pyaara hissa');
 const ask=`Ye ek video hai (${ED.dur.toFixed(1)} second). User chahta hai: "${q}". Sabse sahi 1 se 3 hisse dhundo. Sirf JSON do: {"parts":[{"start":sec,"end":sec,"why":"chhota Hinglish kaaran"}]}. Har hissa 3-60 second ka, start<end<=${ED.dur.toFixed(1)}.`;
 let parts=[];try{let body;
  if(ED.file&&ED.file.size<14e6){const b64=await new Promise((r,j)=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.onerror=j;fr.readAsDataURL(ED.file)});body={contents:[{role:'user',parts:[{inline_data:{mime_type:ED.file.type||'video/mp4',data:b64}},{text:ask}]}],generationConfig:{responseMimeType:'application/json',temperature:.3}}}
  else{const fr=await grabFrames(Math.min(40,Math.max(8,Math.round(ED.dur/2))));const ps=[];fr.forEach(f=>{ps.push({text:'t='+f.t.toFixed(1)+'s'});ps.push({inline_data:{mime_type:'image/jpeg',data:f.b64}})});ps.push({text:ask+' (Upar video ke frames hain, har frame ke saath uska time likha hai.)'});body={contents:[{role:'user',parts:ps}],generationConfig:{responseMimeType:'application/json',temperature:.3}}}
  const j=await gen(body);const t=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');const m=t.match(/\{[\s\S]*\}/);parts=(JSON.parse(m?m[0]:t).parts||[])}catch(e){say('😔 Dhundh nahi payi: '+String(e.message||e).slice(0,60));return{error:String(e.message||e).slice(0,120)}}
 parts=parts.map(p=>({s:clamp(p.start),e:clamp(p.end),why:String(p.why||'').slice(0,80)})).filter(p=>p.e-p.s>=1).slice(0,3);if(!parts.length){say('Kuch khaas nahi mila');return{error:'nothing found'}}
 push();ED.clips=parts.map(p=>({s:p.s,e:p.e}));ED.clips.sort((a,b)=>a.s-b.s);render();preview();say('✨ '+parts.length+' best hisse mil gaye');
 return{ok:true,found:parts.map(p=>({start:+p.s.toFixed(1),end:+p.e.toFixed(1),why:p.why})),note:'clips set ho gaye; export bolne pe video banegi'}}
// ---------- export v8.1: dikhne wala canvas + pakka frame loop + ek hi AudioContext (0-byte bug fix) ----------
let busy=false,AX=null;
function audioFor(v){ // har video element ka sirf EK MediaElementSource ban sakta hai; isliye ek baar bana ke dobara use karo, kabhi close mat karo
 try{if(!AX){const C=window.AudioContext||window.webkitAudioContext;const ctx=new C();const src=ctx.createMediaElementSource(v);const g=ctx.createGain();src.connect(g);g.connect(ctx.destination);AX={ctx,src,g}}
  AX.ctx.resume&&AX.ctx.resume().catch(()=>{});return AX}catch(e){window.VS_AUDERR=String(e);return null}}
function pickType(){const types=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];return types.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(_){return false}})||''}
async function recordPass(mode){ // mode 'canvas' (filter+text ke saath) ya 'direct' (video.captureStream, backup)
 const v=$('vsV');const W0=v.videoWidth||720,H0=v.videoHeight||1280;const sc=Math.min(1,1280/Math.max(W0,H0));
 let stream,c=null,x=null,trk=null;const tot=total();
 if(mode==='canvas'){c=document.createElement('canvas');c.id='vsCanvas';c.width=Math.max(2,Math.round(W0*sc/2)*2);c.height=Math.max(2,Math.round(H0*sc/2)*2);
  c.style.cssText='position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;width:auto;height:auto;z-index:3;background:#000';
  $('vsV').parentNode.appendChild(c);x=c.getContext('2d');stream=c.captureStream(30);trk=stream.getVideoTracks()[0]}
 else{const cs=v.captureStream||v.mozCaptureStream;if(!cs)return null;stream=new MediaStream(cs.call(v).getVideoTracks())}
 if(!ED.mute){const A=audioFor(v);if(A){if(!A.dest)A.dest=A.ctx.createMediaStreamDestination();try{A.src.connect(A.dest)}catch(_){}A.dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t))}}
 const mt=pickType();let rec;try{rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:4e6}:{})}catch(e){rec=new MediaRecorder(stream)}
 const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};rec.onerror=e=>{window.VS_RECERR=String(e.error||e)};
 const done=new Promise(r=>{rec.onstop=r;});
 if(AX)AX.g.gain.value=1;v.muted=!!ED.mute;v.playbackRate=ED.speed;
 let drawing=true;const draw=()=>{if(!drawing||!x)return;try{x.filter=FILTERS[ED.filter]||'none';x.drawImage(v,0,0,c.width,c.height);x.filter='none';
  if(ED.text){const fs=Math.round(c.width*.065);x.font=`bold ${fs}px sans-serif`;x.textAlign='center';x.lineWidth=fs*.18;x.strokeStyle='rgba(0,0,0,.7)';x.fillStyle='#fff';const y=ED.textPos==='top'?fs*1.6:ED.textPos==='middle'?c.height/2:c.height-fs*1.4;x.strokeText(ED.text,c.width/2,y);x.fillText(ED.text,c.width/2,y)}
  const fsm=Math.round(c.width*.03);x.font=`${fsm}px sans-serif`;x.textAlign='right';x.fillStyle='rgba(255,215,160,.6)';x.fillText('Shizuka · AURA',c.width-fsm,c.height-fsm);if(trk&&trk.requestFrame)trk.requestFrame()}catch(_){}};
 // rAF + setInterval dono: phone pe koi ek ruk jaye to bhi frame bante rahein
 const raf=()=>{if(!drawing)return;draw();requestAnimationFrame(raf)};const iv=x?setInterval(draw,33):0;
 await new Promise(r=>{v.onseeked=r;v.currentTime=ED.clips[0].s;setTimeout(r,2000)});if(x){draw();raf()}
 rec.start(500);let elapsed=0;
 for(const cl of ED.clips){await new Promise(r=>{v.onseeked=r;v.currentTime=cl.s;setTimeout(r,2000)});await v.play().catch(e=>{window.VS_PLAYERR=String(e)});
  const lim=Date.now()+((cl.e-cl.s)/ED.speed+6)*1000; // kabhi atke nahi
  await new Promise(r=>{const t=setInterval(()=>{const p=Math.min(1,(elapsed+(v.currentTime-cl.s)/ED.speed)/tot);$('vsBar').style.width=(p*100)+'%';if(v.currentTime>=cl.e-.04||v.ended||Date.now()>lim){clearInterval(t);r()}},40)});
  v.pause();elapsed+=(cl.e-cl.s)/ED.speed}
 try{rec.requestData()}catch(_){}await new Promise(r=>setTimeout(r,300));drawing=false;clearInterval(iv);rec.stop();await Promise.race([done,new Promise(r=>setTimeout(r,4000))]);
 try{AX&&AX.dest&&AX.src.disconnect(AX.dest)}catch(_){}try{c&&c.remove()}catch(_){}stream.getVideoTracks().forEach(t=>{try{t.stop()}catch(_){}});
 const type=(rec.mimeType||mt||'video/webm').split(';')[0];return{blob:new Blob(chunks,{type}),type,chunks:chunks.length}}
async function exportVid(){if(!ED.url||!ED.clips.length)return{error:'pehle video aur clip'};if(busy)return{error:'already banaa rahi hoon'};if(typeof MediaRecorder==='undefined')return{error:'is phone pe video banana support nahi'};
 busy=true;clearInterval(pv);const v=$('vsV');v.pause();$('vsProg').style.display='block';$('vsBar').style.width='0';say('🎬 Video ban rahi hai, screen khuli rakho...');window.VS_RECERR=null;
 let out=null;try{out=await recordPass('canvas');if(!out||out.blob.size<2000){window.VS_FALLBACK=1;say('Dusre tareeke se bana rahi hoon...');out=await recordPass('direct')}}catch(e){window.VS_RECERR=String(e)}
 $('vsProg').style.display='none';busy=false;v.muted=ED.mute;render();
 if(!out||out.blob.size<2000){say('😔 Video nahi ban payi. Chrome update karke dobara try karo.');return{error:'video khaali bani',detail:window.VS_RECERR||''}}
 const blob=out.blob;window.VS_SIZE=[blob.size,out.chunks];window.VS_MT=out.type;const ext=/mp4/.test(out.type)?'mp4':'webm';const fn='shizuka-'+new Date().toISOString().slice(0,10)+'-'+Date.now()%100000+'.'+ext;
 const a=$('vsDl');if(a._u)URL.revokeObjectURL(a._u);a._u=a.href=URL.createObjectURL(blob);a.download=fn;a.style.display='inline-flex';a.click();
 const f=new File([blob],fn,{type:blob.type});$('vsShare').style.display=(navigator.canShare&&navigator.canShare({files:[f]}))?'inline-flex':'none';$('vsShare').onclick=()=>navigator.share({files:[f],title:'Shizuka video'}).catch(()=>{});
 say('🎉 Video ban gayi ('+(blob.size/1e6).toFixed(1)+' MB), phone mein save ho rahi hai');return{ok:true,file:fn,seconds:+total().toFixed(1),size_mb:+(blob.size/1e6).toFixed(2)}}
// ---------- record new video ----------
let mrec=null,mstream=null;
async function startRec(){try{mstream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true})}catch(e){return{error:'camera nahi mila'}}const v=$('vsV');$('vsEmpty').style.display='none';$('vsWork').style.display='flex';v.srcObject=mstream;v.muted=true;v.play().catch(()=>{});
 const ch=[];mrec=new MediaRecorder(mstream);mrec.ondataavailable=e=>e.data.size&&ch.push(e.data);mrec.onstop=()=>{v.srcObject=null;mstream.getTracks().forEach(t=>t.stop());const b=new Blob(ch,{type:mrec.mimeType||'video/webm'});load(new File([b],'record.webm',{type:b.type}));$('vsRec').textContent='⏺ Record'};mrec.start(500);$('vsRec').textContent='⏹ Rok do';say('🔴 Recording...');return{ok:true,note:'recording shuru; "recording band karo" bolo'}}
function stopRec(){if(mrec&&mrec.state!=='inactive'){mrec.stop();return{ok:true}}return{error:'recording nahi chal rahi'}}
// ---------- tool (voice se) ----------
window.videoTool=async function(a){a=a||{};const act=String(a.action||'open');
 if(act!=='close'&&act!=='open'&&$('vstudio').classList.contains('hidden'))open();
 switch(act){case 'open':return open();case 'close':return close();
  case 'pick':$('vsFile').click();return{ok:true,note:'gallery khul gayi, user video chunega'};
  case 'record':return startRec();case 'stop_record':return stopRec();
  case 'find':return find(a.query);case 'clip':return clip(a.start,a.end);case 'add_clip':return addClip(a.start,a.end);case 'cut':return cut(a.start,a.end);
  case 'speed':return setSpeed(a.value);case 'filter':return setFilter(a.value);case 'text':return setText(a.value,a.position);
  case 'mute':push();ED.mute=String(a.value||'on')!=='off';render();return{ok:true,mute:ED.mute};
  case 'play':preview();return{ok:true};case 'undo':return undo();case 'reset':return reset();
  case 'export':return exportVid();
  case 'status':return{has_video:!!ED.url,duration:+(ED.dur||0).toFixed(1),clips:ED.clips.map(c=>[+c.s.toFixed(1),+c.e.toFixed(1)]),speed:ED.speed,filter:ED.filter,text:ED.text,final_length:+total().toFixed(1)}}
 return{error:'action?'}};
window.vstudioOpen=open;
// ---------- UI wiring ----------
function wire(){if(!$('vstudio'))return;$('vsX').onclick=close;$('vsPick').onclick=$('vsPick2').onclick=()=>$('vsFile').click();$('vsFile').onchange=e=>{load(e.target.files[0]);e.target.value=''};
 $('vsRec').onclick=$('vsRec2').onclick=()=>{if(mrec&&mrec.state==='recording')stopRec();else startRec()};
 $('vsFil').innerHTML=Object.keys(FILTERS).map(f=>`<button data-f="${f}">${FNAME[f]}</button>`).join('');$('vsFil').onclick=e=>{const b=e.target.closest('button');if(b)setFilter(b.dataset.f)};
 $('vsSpd').innerHTML=[.5,1,1.5,2].map(s=>`<button data-s="${s}">${s}x</button>`).join('');$('vsSpd').onclick=e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)};
 $('vsAI').onclick=()=>find($('vsQ').value);$('vsExp').onclick=()=>exportVid();$('vsUndo').onclick=undo;$('vsPlay').onclick=preview;
 $('vsTxtB').onclick=()=>{const t=prompt('Video pe kya likhna hai?',ED.text||'');if(t!==null)setText(t,ED.textPos)};
 $('vsTL').onclick=e=>{if(!ED.dur)return;const r=$('vsTL').getBoundingClientRect();$('vsV').currentTime=(e.clientX-r.left)/r.width*ED.dur;upHead()};
 $('vsV').ontimeupdate=upHead;
 $('vsMark').onclick=()=>{const v=$('vsV');if(ED._m==null){ED._m=v.currentTime;$('vsMark').textContent='✂ Yahan tak';say('Start: '+fmt(ED._m))}else{addClip(Math.min(ED._m,v.currentTime),Math.max(ED._m,v.currentTime));ED._m=null;$('vsMark').textContent='✂ Yahan se'}};
 render()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
})();
