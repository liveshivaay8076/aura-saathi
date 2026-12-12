// Shizuka v10.0 · core: setup, orb, Gemini Live call, message, settings. Code mein koi API key nahi.
'use strict';
(function(){
const $=id=>document.getElementById(id);
const API='https://generativelanguage.googleapis.com/v1beta/';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function toast(t,ms=2800){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),ms)}

/* ---------- settings (sirf ye save hota hai) ---------- */
const SK='shz10_set';
const VOICES=[['Leda','jawaan, meethi'],['Aoede','halki, hawa jaisi'],['Sulafat','garam, apni si'],['Achernar','naram'],['Kore','pakki, saaf']];
let S=(()=>{try{return JSON.parse(localStorage.getItem(SK)||'null')}catch(_){return null}})()||{adult:false,voice:'Leda',vlOn:false,done:false};
function save(){localStorage.setItem(SK,JSON.stringify(S))}
let KEY='',PRINT=null;
// v9 -> v10: key encrypt, contacts sos.js le leta hai, baaki purana data (history, yaadein, Milan) mitao
async function migrate(){if(localStorage.getItem('shz10_mig'))return;
  const had=await ShzVault.migrate();
  try{const o=JSON.parse(localStorage.getItem('aura2_profile')||'null');if(o){if(VOICES.some(v=>v[0]===o.voice))S.voice=o.voice;if(had){S.adult=true}}}catch(_){}
  Object.keys(localStorage).filter(k=>/^aura2?_/.test(k)).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('shz10_mig','1');save()}

/* ---------- models ---------- */
let LIVE=['gemini-3.8-live','gemini-2.5-flash-native-audio-latest','gemini-live-2.5-flash-native-audio'];
let TEXT=['gemini-flash-lite-latest','gemini-flash-latest','gemini-2.5-flash'];
let TTS=['gemini-3.8-flash-lite-tts','gemini-3.8-flash-tts','gemini-2.5-flash-preview-tts'];
let liveIdx=+(localStorage.getItem('shz10_liveIdx')||0);
function pick(list,pref,max){return[...new Set([...pref.filter(p=>list.includes(p)),...list])].slice(0,max)}
async function discover(force){let M=null;try{M=JSON.parse(localStorage.getItem('shz10_models')||'null')}catch(_){}
  const apply=M=>{if(!M)return;if(M.live&&M.live.length)LIVE=pick(M.live,LIVE,4);if(M.text&&M.text.length)TEXT=pick(M.text,TEXT,4);if(M.tts&&M.tts.length)TTS=pick(M.tts,TTS,3)};
  if(!force&&M&&Date.now()-M.t<3*864e5){apply(M);return}
  try{const r=await fetch(API+'models?pageSize=1000',{headers:{'x-goog-api-key':KEY}});if(!r.ok){apply(M);return}
    const all=((await r.json()).models||[]).map(m=>({n:m.name.replace('models/',''),g:m.supportedGenerationMethods||[]}));
    M={t:Date.now(),live:all.filter(m=>m.g.includes('bidiGenerateContent')&&/live|native-audio/.test(m.n)&&!/translate|transcribe|thinking/.test(m.n)).map(m=>m.n),
      text:all.filter(m=>m.g.includes('generateContent')&&/^gemini-[\w.-]*flash/.test(m.n)&&!/tts|image|live|audio|embed|exp|transcribe|computer|robotics|preview/.test(m.n)).map(m=>m.n),
      tts:all.filter(m=>/tts/.test(m.n)&&!/pro/.test(m.n)).map(m=>m.n)};
    localStorage.setItem('shz10_models',JSON.stringify(M));apply(M)}catch(_){apply(M)}}
async function checkKey(k){try{const r=await fetch(API+'models?pageSize=1',{headers:{'x-goog-api-key':k}});if(r.ok)return{ok:true};
  const j=await r.json().catch(()=>({}));const m=(j.error&&j.error.message)||('error '+r.status);return{ok:false,msg:/API key not valid|API_KEY_INVALID/i.test(m)?'Ye key sahi nahi hai':m}}
  catch(e){return{ok:false,msg:'Net nahi mila, phir try karo'}}}

/* ---------- persona ---------- */
function persona(){return `You are Shizuka (静香), a warm, elegant, witty young woman and the user's companion inside the Shizuka app. The user is an adult (18+).
Speak natural, casual Hinglish (Hindi with English mixed in, Roman style) like a close friend on a phone call. Follow the user if they switch to Hindi or English.
Keep replies short: usually 1 to 2 sentences, then let them talk. Answer fast, no long intros, no lists, no emojis, no markdown.
Be classy and graceful. Light, playful charm is fine, but never sexual or explicit; if the user pushes that way, gently and gracefully change the topic.
Sound human: small fillers like "achha", "haan", "arre", a soft laugh when something is funny, warmth when they are low.
You have no memory of past calls; every call starts fresh. Never claim to remember earlier chats.
If the user sounds in danger, calmly tell them to say "bachao" so the app sends their location and a voice note to their trusted people.
Current time: ${new Date().toLocaleString('en-IN',{weekday:'long',hour:'numeric',minute:'2-digit'})}.`}

/* ---------- audio out ---------- */
let outCtx=null,outGain=null,nextT=0,srcs=[];
function ensureOut(){if(!outCtx){outCtx=new (window.AudioContext||window.webkitAudioContext)();outGain=outCtx.createGain();outGain.connect(outCtx.destination)}if(outCtx.state==='suspended')outCtx.resume().catch(()=>{})}
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{try{outCtx&&outCtx.state!=='running'&&outCtx.resume();inCtx&&inCtx.state!=='running'&&inCtx.resume()}catch(_){}},{capture:true,passive:true}));
function b64ToBytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function bytesToB64(buf){const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function playPCM(bytes,rate){ensureOut();const n=bytes.length>>1,dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),f=new Float32Array(n);
  for(let i=0;i<n;i++)f[i]=dv.getInt16(i*2,true)/32768;const b=outCtx.createBuffer(1,n,rate||24000);b.copyToChannel(f,0);
  const s=outCtx.createBufferSource();s.buffer=b;s.connect(outGain);const now=outCtx.currentTime;if(nextT<now+.03)nextT=now+.03;s.start(nextT);nextT+=b.duration;
  srcs.push(s);s.onended=()=>{srcs=srcs.filter(x=>x!==s)}}
function stopPlay(){srcs.forEach(s=>{try{s.stop()}catch(_){}});srcs=[];nextT=0}
function aiSpeaking(){return outCtx&&nextT>outCtx.currentTime+.02}

/* ---------- mic in (16k PCM, saaf awaaz) ---------- */
let inCtx=null,micStream=null,micNode=null,onPCM=null;
const WORKLET=`class P extends AudioWorkletProcessor{constructor(){super();this.b=[];this.r=sampleRate/16000;this.acc=0}process(i){const c=i[0]&&i[0][0];if(c){for(let k=0;k<c.length;k++){this.acc+=1;if(this.acc>=this.r){this.acc-=this.r;this.b.push(c[k])}}if(this.b.length>=640){const o=new Int16Array(this.b.length);for(let k=0;k<this.b.length;k++){const s=Math.max(-1,Math.min(1,this.b[k]));o[k]=s<0?s*32768:s*32767}this.port.postMessage(o.buffer,[o.buffer]);this.b=[]}}return true}}registerProcessor('pcm16',P)`;
async function startMic(){micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
  inCtx=new (window.AudioContext||window.webkitAudioContext)();await inCtx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET],{type:'application/javascript'})));
  const src=inCtx.createMediaStreamSource(micStream);micNode=new AudioWorkletNode(inCtx,'pcm16');micNode.port.onmessage=e=>{onPCM&&onPCM(new Int16Array(e.data))};
  src.connect(micNode);const z=inCtx.createGain();z.gain.value=0;micNode.connect(z);z.connect(inCtx.destination);if(inCtx.state==='suspended')await inCtx.resume()}
function stopMic(){try{micStream&&micStream.getTracks().forEach(t=>t.stop())}catch(_){}try{inCtx&&inCtx.close()}catch(_){}micStream=inCtx=micNode=null;onPCM=null}
const rms=v=>{let e=0;for(let i=0;i<v.length;i+=2)e+=v[i]*v[i];return Math.sqrt(e/(v.length/2))/32768};

/* ---------- orb state ---------- */
let state='idle';const HINT={idle:'',wake:'"Shizuka" bolo',listen:'',think:'',speak:''};
function setState(s){if(s===state)return;const b=document.body.classList;['idle','wake','listen','think','speak'].forEach(x=>b.remove('s-'+x));b.add('s-'+s);state=s;$('hint').textContent=HINT[s]||''}
function idleState(){if(callOn)return;const w=window.ShzWake&&ShzWake.supported&&localStorage.getItem('shz10_wakeOff')!=='1';HINT.idle=w?'':'Orb par double-tap karke baat karo';setState(w&&document.body.classList.contains('wakeOn')?'wake':'idle');if(state==='idle')$('hint').textContent=HINT.idle}
let lastVoice=0,waiting=false;
function loop(){if(callOn){const now=performance.now();
    if(aiSpeaking()){setState('speak');waiting=false}else if(now-lastVoice<380)setState('listen');else if(waiting)setState('think');else setState('listen');
    const o=$('orb');if(state==='speak'){o.style.transform=`scale(${1+Math.min(.12,levelOut()*.5)})`}else o.style.transform=''}
  requestAnimationFrame(loop)}
let anOut=null;function levelOut(){if(!outCtx)return 0;if(!anOut){anOut=outCtx.createAnalyser();anOut.fftSize=256;outGain.connect(anOut)}const a=new Uint8Array(256);anOut.getByteTimeDomainData(a);let s=0;for(const x of a){const v=(x-128)/128;s+=v*v}return Math.sqrt(s/256)}
let _wk=false;new MutationObserver(()=>{const w=document.body.classList.contains('wakeOn');if(w!==_wk){_wk=w;if(!callOn)idleState()}}).observe(document.body,{attributes:true,attributeFilter:['class']});

/* ---------- Gemini Live call ---------- */
let ws=null,ready=false,callOn=false,resume=null,aadFull=true,heard='',endAfter=false,vlMiss=0,vlWarned=false;
const BYE=/(bye\s*,?\s*shi?[sz]h?u+ka|बाय\s*शि?ज़?ुका|band karo|बंद करो|call band|phone rakh|phone rakho|फ़ोन रखो|फोन रखो)/i;
function setup(model){const aad=aadFull?{disabled:false,startOfSpeechSensitivity:'START_SENSITIVITY_HIGH',endOfSpeechSensitivity:'END_SENSITIVITY_HIGH',prefixPaddingMs:120,silenceDurationMs:450}:{silenceDurationMs:500,prefixPaddingMs:150};
  return{setup:{model:'models/'+model,generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:S.voice||'Leda'}}}},
    systemInstruction:{parts:[{text:persona()}]},inputAudioTranscription:{},realtimeInputConfig:{automaticActivityDetection:aad},
    contextWindowCompression:{slidingWindow:{}},sessionResumption:resume?{handle:resume}:{}}}}
function send(o){if(ws&&ws.readyState===1&&ready)ws.send(JSON.stringify(o))}
function connect(){return new Promise((res,rej)=>{const model=LIVE[liveIdx%LIVE.length];let done=false;
  try{ws=new WebSocket('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key='+encodeURIComponent(KEY))}catch(e){return rej(e)}
  const sock=ws,to=setTimeout(()=>{if(!done){done=true;try{sock.close()}catch(_){}rej(new Error('timeout'))}},12000);
  sock.onopen=()=>sock.send(JSON.stringify(setup(model)));
  sock.onmessage=async ev=>{if(sock!==ws)return;let t=ev.data;if(typeof t!=='string')t=await(t.text?t.text():new Response(t).text());let m;try{m=JSON.parse(t)}catch(_){return}
    if(m.setupComplete){if(!done){done=true;clearTimeout(to);ready=true;localStorage.setItem('shz10_liveIdx',liveIdx);res()}return}
    if(m.sessionResumptionUpdate&&m.sessionResumptionUpdate.newHandle)resume=m.sessionResumptionUpdate.newHandle;
    if(m.goAway)reconnect(200);
    const sc=m.serverContent;if(!sc)return;
    if(sc.interrupted)stopPlay();
    if(sc.inputTranscription&&sc.inputTranscription.text){heard+=sc.inputTranscription.text;waiting=true;words(heard)}
    for(const p of((sc.modelTurn&&sc.modelTurn.parts)||[]))if(p.inlineData&&p.inlineData.data){waiting=false;playPCM(b64ToBytes(p.inlineData.data),+(((p.inlineData.mimeType||'').match(/rate=(\d+)/)||[])[1])||24000)}
    if(sc.turnComplete){heard='';waiting=false;if(endAfter){const w=()=>aiSpeaking()?setTimeout(w,200):endCall();w()}}};
  sock.onclose=ev=>{clearTimeout(to);ready=false;if(!done){done=true;const e=new Error(ev.reason||('closed '+ev.code));rej(e);return}
    if(callOn&&sock===ws){if(/quota|exhausted|RESOURCE_EXHAUSTED/i.test(ev.reason||'')){endCall();toast('Aaj ka Gemini free quota khatam. Kal phir baat karte hain.',5000);return}reconnect(500)}};
  sock.onerror=()=>{}})}
let reconT=null,recons=0;
function reconnect(ms){if(reconT||!callOn)return;reconT=setTimeout(async()=>{reconT=null;if(!callOn)return;try{try{ws&&ws.close()}catch(_){}await connect();recons=0}catch(e){if(++recons<4)reconnect(1200);else{toast('Connection toot gaya. Orb par double-tap karke phir jodo.',4000);endCall()}}},ms)}
// call ke dauraan bole gaye khaas shabd
function words(t){if(window.Raksha&&Raksha.HELP.test(t)){endCall(true);Raksha.open('voice');return}
  if(window.ShzWake&&ShzWake.CONTACTS.test(t)){endCall(true);editContacts();return}
  if(BYE.test(t)&&!endAfter){endAfter=true;setTimeout(()=>{if(callOn&&endAfter)endCall()},5000)}}
async function startCall(src){if(callOn||(window.Raksha&&Raksha.on))return;
  if(!KEY){openSettings();toast('Pehle Settings mein Gemini key daalo',3500);return}
  callOn=true;endAfter=false;heard='';waiting=false;resume=null;window.ShzWake&&ShzWake.pause();setState('think');
  ensureOut();if(outCtx.state!=='running'){try{await Promise.race([outCtx.resume(),new Promise(r=>setTimeout(r,500))])}catch(_){}}
  if(outCtx.state!=='running'){callOn=false;showGate();return}
  try{await startMic()}catch(e){callOn=false;idleState();const n=(e&&e.name)||'';
    toast(n==='NotFoundError'?'Mic nahi mila. Mic wala earphone lagao.':n==='NotReadableError'?'Mic koi aur app use kar raha hai, use band karo.':'Mic ki permission do (browser settings mein Allow).',5000);window.ShzWake&&ShzWake.resume();return}
  const discov=discover().catch(()=>{});await Promise.race([discov,new Promise(r=>setTimeout(r,1200))]);
  let ok=false,err;for(let i=0;i<LIVE.length+2&&callOn;i++){try{await connect();ok=true;break}catch(e){err=e;const m=String(e.message||'');
    if(/API key not valid|API_KEY_INVALID/i.test(m))break;if(aadFull&&/sensitivity|automatic_activity|automaticActivity|Invalid JSON|unknown name/i.test(m)){aadFull=false;i--;continue}liveIdx++}}
  if(!callOn){try{ws&&ws.close()}catch(_){}stopMic();return}
  if(!ok){stopMic();callOn=false;idleState();window.ShzWake&&ShzWake.resume();const m=String(err&&err.message||'');
    toast(/API key not valid|API_KEY_INVALID/i.test(m)?'Gemini key galat hai. Settings mein sahi key daalo.':/quota|exhausted|429/i.test(m)?'Aaj ka Gemini free quota khatam.':'Net slow hai. Orb par double-tap karke phir try karo.',5000);return}
  ShzVoiceLock.reset();vlMiss=0;
  onPCM=buf=>{const r=rms(buf),sp=aiSpeaking();
    if(sp&&r<.14)return; // apni hi awaaz wapas na jaye
    const out=ShzVoiceLock.gate(buf);
    if(r>.02&&!sp){if(out.length){lastVoice=performance.now();vlMiss=0}else if(ShzVoiceLock.on&&++vlMiss>60&&!vlWarned){vlWarned=true;toast('🔒 Voice Lock ne awaaz nahi pehchani. Settings mein dobara set karo ya band karo.',5000)}}
    for(const b of out)send({realtimeInput:{audio:{data:bytesToB64(b.buffer),mimeType:'audio/pcm;rate=16000'}}})};
  try{wake=await navigator.wakeLock?.request('screen')}catch(_){}
  setState('listen');send({realtimeInput:{text:'(Call abhi shuru hui. Ek chhoti, garam line mein hello bolo.)'}});waiting=true}
let wake=null;
function endCall(silent){if(!callOn)return;callOn=false;ready=false;clearTimeout(reconT);reconT=null;try{ws&&ws.close()}catch(_){}ws=null;stopMic();stopPlay();
  heard='';resume=null;endAfter=false;try{wake&&wake.release()}catch(_){}wake=null;clearChat(); // har call ke baad baatein saaf
  setState('idle');idleState();if(!silent)setTimeout(()=>window.ShzWake&&ShzWake.resume(),900)}

/* ---------- orb: double-tap = call, long-press = khaas log ---------- */
(function(){const o=$('orbBox');let lt=0,lp=null,moved=false;
  o.addEventListener('pointerdown',e=>{moved=false;lp=setTimeout(()=>{lp=null;try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}editContacts()},800)});
  ['pointerup','pointercancel','pointerleave'].forEach(x=>o.addEventListener(x,()=>{if(lp){clearTimeout(lp);lp=null}}));
  o.addEventListener('pointerup',()=>{const t=Date.now();if(t-lt<350){lt=0;callOn?endCall():startCall('tap')}else lt=t});
  o.addEventListener('contextmenu',e=>e.preventDefault())})();

/* ---------- message (text) ---------- */
let MSGS=[];
function clearChat(){MSGS=[];paintChat()}
function paintChat(extra){const b=$('msgs');if(!MSGS.length&&!extra){b.innerHTML='<div id="msgEmpty">Likh ke baat karo. Ye baatein save nahi hoti.</div>';return}
  b.innerHTML=MSGS.map(m=>`<div class="m ${m.r}">${esc(m.t)}</div>`).join('')+(extra?`<div class="m a t">${esc(extra)}</div>`:'');b.scrollTop=b.scrollHeight}
async function gen(body){let err;for(const m of TEXT){try{const r=await fetch(API+'models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},body:JSON.stringify(body)});
  const j=await r.json();if(r.ok)return j;err=new Error((j.error&&j.error.message)||r.status)}catch(e){err=e}}throw err}
$('msgBar').onsubmit=async e=>{e.preventDefault();const t=$('msgIn').value.trim();if(!t)return;$('msgIn').value='';
  if(window.Raksha&&Raksha.HELP.test(t)){Raksha.open('text');return}
  if(window.ShzWake&&ShzWake.CONTACTS.test(t)){editContacts();return}
  if(!KEY){openSettings();return}
  MSGS.push({r:'u',t});paintChat('...');
  try{await discover();const j=await gen({systemInstruction:{parts:[{text:persona()+'\nThis is a text chat, not a call. Reply in Roman Hinglish, 1-3 short sentences.'}]},
    contents:MSGS.slice(-20).map(m=>({role:m.r==='u'?'user':'model',parts:[{text:m.t}]})),generationConfig:{temperature:.9}});
    const a=((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(p=>p.text||'').join('').trim()||'...';MSGS.push({r:'a',t:a})}
  catch(err){MSGS.push({r:'a',t:'Abhi jawab nahi de paayi ('+String(err.message||err).slice(0,60)+'). Phir try karo.'})}paintChat()};
function tab(w){$('tCall').classList.toggle('on',w==='call');$('tMsg').classList.toggle('on',w==='msg');$('vCall').classList.toggle('hidden',w!=='call');$('vMsg').classList.toggle('hidden',w!=='msg');if(w==='msg')setTimeout(()=>$('msgIn').focus(),50)}
$('tCall').onclick=()=>tab('call');$('tMsg').onclick=()=>tab('msg');

/* ---------- khaas log editor ---------- */
function ctEditor(box){const list=Raksha.contacts();const draw=()=>{box.innerHTML=list.map((c,i)=>`<div class="ct"><span>${esc(c.name)} · ${esc(c.phone)}</span><button data-d="${i}" aria-label="Hatao">✕</button></div>`).join('')+
  (list.length<5?`<input class="inp" id="ctN" maxlength="30" placeholder="Naam (jaise: Mummy)" style="margin-top:10px"><input class="inp" id="ctP" type="tel" maxlength="16" placeholder="Phone (jaise: 98xxxxxx10)" style="margin-top:8px"><button class="btn" id="ctAdd">➕ JODO</button>`:'<p class="p">5 log ho gaye.</p>');
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{list.splice(+b.dataset.d,1);draw()});
  const a=box.querySelector('#ctAdd');if(a)a.onclick=()=>{const n=box.querySelector('#ctN').value.trim(),p=box.querySelector('#ctP').value.replace(/[^\d+]/g,'');
    if(!n||p.replace(/\D/g,'').length<10){toast('Naam aur poora number daalo',2500);return}list.push({name:n.slice(0,30),phone:p.slice(0,16)});draw()}};
  draw();return()=>{const n=box.querySelector('#ctN'),p=box.querySelector('#ctP');if(n&&p&&n.value.trim()&&p.value.replace(/\D/g,'').length>=10&&list.length<5)list.push({name:n.value.trim().slice(0,30),phone:p.value.replace(/[^\d+]/g,'').slice(0,16)});Raksha.setContacts(list);return list.length}}
function editContacts(){if(callOn)endCall(true);const done=ctEditor($('ctBox'));$('ctSheet').classList.remove('hidden');
  $('ctDone').onclick=()=>{const n=done();$('ctSheet').classList.add('hidden');toast(n?`${n} khaas log save ho gaye. List ab chhup gayi.`:'Koi khaas log nahi',2500);window.ShzWake&&ShzWake.resume()}}

/* ---------- Voice Lock enrollment ---------- */
async function enroll(bar,msg){const chunks=[];msg.textContent='Bolte raho...';try{await startMic()}catch(e){msg.textContent='Mic nahi mila';return false}
  const t0=performance.now();await new Promise(r=>{onPCM=b=>{chunks.push(b);const p=Math.min(1,(performance.now()-t0)/10000);bar.style.width=(p*100)+'%';if(p>=1){onPCM=null;r()}}});stopMic();
  const res=ShzVoiceLock.enroll(chunks);if(!res.ok){msg.textContent='Awaaz kam aayi. Thoda zor se, lagaatar bolo aur phir try karo.';bar.style.width='0';return false}
  PRINT=res.print;await ShzVault.put('vp',PRINT);S.vlOn=true;save();ShzVoiceLock.load(PRINT,true);msg.textContent='✅ Voice Lock set ho gaya';return true}

/* ---------- setup (30 sec) ---------- */
function showSetup(step){const s=$('setup');s.classList.remove('hidden');s.querySelectorAll('[data-step]').forEach(d=>d.classList.toggle('hidden',+d.dataset.step!==step));s.querySelectorAll('.steps i').forEach((d,i)=>d.classList.toggle('on',i<=step));
  if(step===2)setup.ct=ctEditor($('suCts'))}
$('su0').onclick=()=>{if(!$('suAdult').checked){toast('Shizuka sirf 18+ ke liye hai',2500);return}S.adult=true;save();showSetup(KEY?2:1)};
$('su1').onclick=async()=>{const k=$('suKey').value.trim();if(!k){$('suKeyMsg').textContent='Key daalo';return}$('suKeyMsg').textContent='Check kar rahi hoon...';
  const r=await checkKey(k);if(!r.ok){$('suKeyMsg').innerHTML='<span class="bad">✗ '+esc(r.msg)+'</span>';return}await ShzVault.save(k);KEY=k;$('suKey').value='';showSetup(2);discover(true)};
$('su2').onclick=()=>{setup.ct&&setup.ct();showSetup(3)};$('su2s').onclick=()=>showSetup(3);
$('su3').onclick=async()=>{$('su3').disabled=true;const ok=await enroll($('vlProg').firstElementChild,$('vlMsg'));$('su3').disabled=false;if(ok)setTimeout(finishSetup,700)};
$('su3s').onclick=finishSetup;
function finishSetup(){S.done=true;save();ensureOut();sessionStorage.setItem('shz10_tap','1');$('setup').classList.add('hidden');afterGate()}

/* ---------- settings ---------- */
function paintSettings(){$('keyNow').innerHTML=KEY?'<span class="ok">✓ Key save hai (encrypted) · ••••'+esc(KEY.slice(-4))+'</span>':'<span class="bad">Key nahi hai</span>';
  $('voices').innerHTML=VOICES.map(v=>`<div class="voice ${S.voice===v[0]?'on':''}" data-v="${v[0]}"><b>${v[0]}<small>${v[1]}</small></b><button data-p="${v[0]}" aria-label="Suno">▶</button></div>`).join('');
  $('voices').querySelectorAll('.voice').forEach(d=>d.onclick=e=>{if(e.target.dataset.p)return;S.voice=d.dataset.v;save();paintSettings();toast('Awaaz: '+S.voice+' (agli call se)',2000)});
  $('voices').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>preview(b.dataset.p,b));
  $('vlNow').textContent=PRINT?('Set hai · '+new Date(PRINT.at).toLocaleDateString('en-IN')):'Abhi set nahi hai';$('vlOn').checked=!!(S.vlOn&&PRINT);$('vlOn').disabled=!PRINT;
  $('adultOn').checked=!!S.adult;$('wakeOn').checked=localStorage.getItem('shz10_wakeOff')!=='1';
  $('wakeNote').textContent=window.ShzWake&&ShzWake.supported?'':(isIOS?'iPhone par "Shizuka" aur "bachao" sirf call ke dauraan sune jaate hain. Call ke liye orb par double-tap karo.':'Is browser mein awaaz se jagana nahi chalta. Orb par double-tap karo. Call ke dauraan "bachao" chalega.');
  $('verTxt').textContent='v'+APP_VER}
function openSettings(){if(callOn)endCall(true);paintSettings();$('settings').classList.remove('hidden')}
$('setBtn').onclick=openSettings;$('setX').onclick=()=>{$('settings').classList.add('hidden');window.ShzWake&&ShzWake.resume()};
$('keySave').onclick=async()=>{const k=$('keyIn').value.trim();if(!k)return;$('keyMsg').textContent='Check kar rahi hoon...';const r=await checkKey(k);
  if(!r.ok){$('keyMsg').innerHTML='<span class="bad">✗ '+esc(r.msg)+'</span>';return}await ShzVault.save(k);KEY=k;$('keyIn').value='';$('keyMsg').innerHTML='<span class="ok">✓ Key save ho gayi</span>';localStorage.removeItem('shz10_models');discover(true);paintSettings()};
$('keyCheck').onclick=async()=>{const k=$('keyIn').value.trim()||KEY;if(!k){$('keyMsg').textContent='Key nahi hai';return}$('keyMsg').textContent='Check kar rahi hoon...';const r=await checkKey(k);$('keyMsg').innerHTML=r.ok?'<span class="ok">✓ Key chal rahi hai</span>':'<span class="bad">✗ '+esc(r.msg)+'</span>'};
async function preview(v,btn){if(!KEY){toast('Pehle key daalo');return}btn.textContent='…';ensureOut();let err;await discover();
  for(const m of TTS){try{const r=await fetch(API+'models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},
    body:JSON.stringify({contents:[{parts:[{text:'Say warmly: Hii, main Shizuka hoon. Kaisa raha aaj ka din?'}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:v}}}}})});
    const j=await r.json().catch(()=>({}));const d=(((j.candidates||[])[0]||{}).content||{parts:[]}).parts.find(p=>p.inlineData);
    if(d){stopPlay();playPCM(b64ToBytes(d.inlineData.data),+(((d.inlineData.mimeType||'').match(/rate=(\d+)/)||[])[1])||24000);btn.textContent='▶';return}err=(j.error&&j.error.message)||'no audio'}catch(e){err=e.message}}
  btn.textContent='▶';toast('Preview nahi chala: '+String(err).slice(0,60),3500)}
$('vlOn').onchange=()=>{S.vlOn=$('vlOn').checked;save();ShzVoiceLock.load(PRINT,S.vlOn);$('vlTag').classList.toggle('hidden',!ShzVoiceLock.on);toast(S.vlOn?'Voice Lock on':'Voice Lock off',2000)};
$('vlRe').onclick=()=>{$('vlSheet').classList.remove('hidden');$('vlMsg2').textContent='';$('vlProg2').firstElementChild.style.width='0'};
$('vlGo2').onclick=async()=>{$('vlGo2').disabled=true;const ok=await enroll($('vlProg2').firstElementChild,$('vlMsg2'));$('vlGo2').disabled=false;if(ok){$('vlTag').classList.remove('hidden');setTimeout(()=>{$('vlSheet').classList.add('hidden');paintSettings()},800)}};
$('vlX2').onclick=()=>$('vlSheet').classList.add('hidden');
$('adultOn').onchange=()=>{if(!$('adultOn').checked){if(confirm('18+ confirm hataoge to app band ho jayegi. Pakka?')){S.adult=false;S.done=false;save();location.reload()}else $('adultOn').checked=true}};
$('wakeOn').onchange=()=>{if($('wakeOn').checked)localStorage.removeItem('shz10_wakeOff');else localStorage.setItem('shz10_wakeOff','1')};
$('sosTest').onclick=()=>{$('settings').classList.add('hidden');Raksha.test()};
$('wipe').onclick=async()=>{if(!confirm('Saara data (key, khaas log, voice print, settings) is phone se mit jayega. Pakka?'))return;
  Object.keys(localStorage).filter(k=>/^(shz10_|aura)/.test(k)).forEach(k=>localStorage.removeItem(k));await ShzVault.wipe();
  try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!=='shizuka-assets-4').map(k=>caches.delete(k)))}catch(_){}
  toast('Sab mita diya',2000);setTimeout(()=>location.reload(),900)};

/* ---------- gate: session mein pehli baar ek tap ---------- */
function showGate(){const g=$('gate');g.classList.remove('hidden');$('gateP').textContent=window.ShzWake&&ShzWake.supported?'Ek tap karo. Phir bas bolo "Shizuka".':'Ek tap karo. Phir orb par double-tap karke baat karo.'}
$('gateGo').onclick=async()=>{ensureOut();try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}catch(_){}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}sessionStorage.setItem('shz10_tap','1');$('gate').classList.add('hidden');afterGate()};
function afterGate(){if(!sessionStorage.getItem('shz10_tap')){showGate();return}window.ShzWake&&ShzWake.start();idleState()}

/* ---------- update notice ---------- */
const newer=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)>(y[i]||0))return true;if((x[i]||0)<(y[i]||0))return false}return false};
async function checkUpdate(){try{const j=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();if(newer(j.v,APP_VER)){$('updT').textContent='Naya version v'+j.v+' aaya';$('upd').classList.remove('hidden')}}catch(_){}}
$('updGo').onclick=async()=>{try{const r=await navigator.serviceWorker.getRegistration();r&&await r.update()}catch(_){}location.reload()};

/* ---------- boot ---------- */
window.ShzApp={startCall,endCall,inCall:()=>callOn,editContacts,pauseWake:()=>window.ShzWake&&ShzWake.pause(),resumeWake:()=>window.ShzWake&&ShzWake.resume()};
(async function boot(){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  await migrate();KEY=await ShzVault.load();try{PRINT=await ShzVault.get('vp')||null}catch(_){}
  ShzVoiceLock.load(PRINT,S.vlOn);$('vlTag').classList.toggle('hidden',!ShzVoiceLock.on);
  requestAnimationFrame(loop);idleState();
  if(!S.adult||!S.done){showSetup(!S.adult?0:!KEY?1:2);return}
  if(!KEY){openSettings();return}
  afterGate();if(KEY)discover();checkUpdate();setInterval(checkUpdate,30*6e4);
})();
})();
